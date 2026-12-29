import { timingSafeEqual } from "crypto";
import type { Express, NextFunction, Request, Response } from "express";
import {
  buildPaidNoticeText,
  extractRegistrationCode,
  gmailComposeUrl,
  isPaidNoticeSent,
  markPaidNoticeSentInNotes,
  PAID_NOTICE_SUBJECT,
} from "@shared/paidNotice";
import type { StrategicLead } from "../drizzle/schema";
import { deleteStrategicLead, getStrategicLeadById, listStrategicLeads, updateStrategicLeadNotes } from "./db";

/**
 * Ponte segura site -> CRM da Área da equipe (cadach.manus.space).
 *
 * A Área da equipe é outro projeto Manus, com banco próprio e sem acesso aos
 * leads do site. O servidor dela lê estes endpoints com o segredo
 * TEAM_CRM_TOKEN (variável de ambiente/Secrets nos dois projetos, nunca no
 * navegador). Sem token configurado a ponte fica desligada (503).
 */

export const TEAM_CRM_ORIGIN = "https://cadach.manus.space";

export type TeamAuthResult = "ok" | "not_configured" | "unauthorized";

export function checkTeamAuthorization(
  authorizationHeader: string | undefined,
  configuredToken: string | undefined,
): TeamAuthResult {
  const expected = (configuredToken ?? "").trim();
  if (!expected) return "not_configured";
  const match = /^Bearer\s+(.+)$/i.exec((authorizationHeader ?? "").trim());
  if (!match) return "unauthorized";
  const provided = Buffer.from(match[1].trim());
  const wanted = Buffer.from(expected);
  if (provided.length !== wanted.length) return "unauthorized";
  return timingSafeEqual(provided, wanted) ? "ok" : "unauthorized";
}

function asStringArray(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(item => String(item));
  if (typeof value === "string" && value.trim()) {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed.map(item => String(item));
    } catch {
      return [value];
    }
    return [value];
  }
  return [];
}

export type TeamLead = ReturnType<typeof serializeTeamLead>;

/** Lead no formato que o CRM da Área da equipe consome. Sem segredos. */
export function serializeTeamLead(lead: StrategicLead) {
  const base = {
    id: lead.id,
    nome: lead.name,
    empresa: lead.company,
    email: lead.email,
    telefone: lead.phone,
    whatsapp: lead.phone,
    perfil: lead.profile,
    dores: asStringArray(lead.pains),
    interesses: asStringArray(lead.interests),
    timing: lead.timing,
    source: lead.source,
    notes: lead.notes,
    createdAt: lead.createdAt instanceof Date ? lead.createdAt.toISOString() : lead.createdAt,
  };
  if (lead.source !== "conta-pf-pago") return base;

  const codigo = extractRegistrationCode(lead.notes);
  const emailEnviado = isPaidNoticeSent(lead.notes);
  const canCompose = !!codigo && !!lead.email;
  return {
    ...base,
    codigo,
    aguardandoConferencia: true,
    emailPendente: !emailEnviado,
    emailEnviado,
    emailAssunto: PAID_NOTICE_SUBJECT,
    emailTexto: canCompose
      ? buildPaidNoticeText({ name: lead.name, email: lead.email ?? "", code: codigo })
      : null,
    gmailComposeUrl: canCompose
      ? gmailComposeUrl({ name: lead.name, email: lead.email ?? "", code: codigo })
      : null,
  };
}

export type MarkEmailSentResult =
  | { ok: true; alreadySent: boolean; lead: StrategicLead }
  | { ok: false; reason: "not_found" | "not_paid_notice" | "update_failed" };

type MarkEmailSentDeps = {
  getLead: (id: number) => Promise<StrategicLead | null>;
  updateNotes: (id: number, notes: string) => Promise<boolean>;
};

/** Marca o e-mail pós-"Já paguei" como enviado. Idempotente. */
export async function markLeadEmailSent(
  id: number,
  deps: MarkEmailSentDeps = { getLead: getStrategicLeadById, updateNotes: updateStrategicLeadNotes },
): Promise<MarkEmailSentResult> {
  const lead = await deps.getLead(id);
  if (!lead) return { ok: false, reason: "not_found" };
  if (lead.source !== "conta-pf-pago") return { ok: false, reason: "not_paid_notice" };
  if (isPaidNoticeSent(lead.notes)) return { ok: true, alreadySent: true, lead };
  const notes = markPaidNoticeSentInNotes(lead.notes).slice(0, 4000);
  const updated = await deps.updateNotes(lead.id, notes);
  if (!updated) return { ok: false, reason: "update_failed" };
  return { ok: true, alreadySent: false, lead: { ...lead, notes } };
}

function teamCors(req: Request, res: Response, next: NextFunction) {
  if (req.headers.origin === TEAM_CRM_ORIGIN) {
    res.set("Access-Control-Allow-Origin", TEAM_CRM_ORIGIN);
    res.set("Vary", "Origin");
    res.set("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");
    res.set("Access-Control-Allow-Headers", "Authorization, Content-Type");
    res.set("Access-Control-Max-Age", "86400");
  }
  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }
  next();
}

function teamAuth(req: Request, res: Response, next: NextFunction) {
  res.set("Cache-Control", "no-store");
  const result = checkTeamAuthorization(req.headers.authorization, process.env.TEAM_CRM_TOKEN);
  if (result === "not_configured") {
    res.status(503).json({ error: "Ponte com a Área da equipe não configurada." });
    return;
  }
  if (result === "unauthorized") {
    res.status(401).json({ error: "Não autorizado." });
    return;
  }
  next();
}

export function registerTeamCrmRoutes(app: Express) {
  app.use("/api/team", teamCors, teamAuth);

  app.get("/api/team/leads", async (req, res) => {
    const requested = Number(req.query.limit);
    const limit = Number.isInteger(requested) && requested > 0 ? Math.min(requested, 200) : 200;
    const leads = await listStrategicLeads(limit);
    res.json({ leads: leads.map(serializeTeamLead) });
  });

  app.delete("/api/team/leads/:id", async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: "Id de lead inválido." });
      return;
    }
    const lead = await getStrategicLeadById(id);
    if (!lead) {
      res.status(404).json({ error: "Lead não encontrado." });
      return;
    }
    const deleted = await deleteStrategicLead(id);
    if (!deleted) {
      res.status(500).json({ error: "Não consegui excluir o lead." });
      return;
    }
    res.json({ success: true, deletedId: id });
  });

  app.post("/api/team/leads/:id/mark-email-sent", async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: "Id de lead inválido." });
      return;
    }
    const result = await markLeadEmailSent(id);
    if (!result.ok) {
      if (result.reason === "not_found") res.status(404).json({ error: "Lead não encontrado." });
      else if (result.reason === "not_paid_notice")
        res.status(400).json({ error: "Este lead não é um aviso de pagamento da página de contas." });
      else res.status(500).json({ error: "Não consegui atualizar o lead." });
      return;
    }
    res.json({
      success: true,
      alreadySent: result.alreadySent,
      emailEnviado: true,
      lead: serializeTeamLead(result.lead),
    });
  });
}
