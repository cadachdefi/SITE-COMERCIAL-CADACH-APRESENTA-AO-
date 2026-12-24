import { describe, expect, it, vi } from "vitest";
import type { StrategicLead } from "../drizzle/schema";
import { checkTeamAuthorization, markLeadEmailSent, serializeTeamLead } from "./teamCrm";

const TOKEN = "token-de-teste-longo";

function lead(overrides: Partial<StrategicLead> = {}): StrategicLead {
  return {
    id: 7,
    name: "Ana Paula Souza",
    company: null,
    email: "ana@example.com",
    phone: "37999999999",
    profile: "PF",
    pains: ["Pix"],
    interests: ["Conta protegida"],
    timing: null,
    notes: "Código do pré-cadastro: CAD-ABC123. Status: aguardando conferência.",
    source: "conta-pf-pago",
    createdAt: new Date("2026-12-24T15:00:00.000Z"),
    ...overrides,
  } as StrategicLead;
}

describe("team CRM authorization", () => {
  it("is not_configured without a configured token, whatever the header", () => {
    expect(checkTeamAuthorization(undefined, undefined)).toBe("not_configured");
    expect(checkTeamAuthorization(`Bearer ${TOKEN}`, "")).toBe("not_configured");
    expect(checkTeamAuthorization(`Bearer ${TOKEN}`, "   ")).toBe("not_configured");
  });

  it("rejects missing, malformed and wrong tokens", () => {
    expect(checkTeamAuthorization(undefined, TOKEN)).toBe("unauthorized");
    expect(checkTeamAuthorization(TOKEN, TOKEN)).toBe("unauthorized");
    expect(checkTeamAuthorization("Bearer curto", TOKEN)).toBe("unauthorized");
    expect(checkTeamAuthorization("Bearer token-de-teste-longx", TOKEN)).toBe("unauthorized");
  });

  it("accepts the exact bearer token", () => {
    expect(checkTeamAuthorization(`Bearer ${TOKEN}`, TOKEN)).toBe("ok");
  });
});

describe("team CRM lead serialization", () => {
  it("derives code, pending state and approved email for conta-pf-pago", () => {
    const out = serializeTeamLead(lead()) as Record<string, unknown>;
    expect(out.codigo).toBe("CAD-ABC123");
    expect(out.aguardandoConferencia).toBe(true);
    expect(out.emailPendente).toBe(true);
    expect(out.emailEnviado).toBe(false);
    expect(out.emailAssunto).toBe("Recebemos seu aviso de pagamento — Cadach");
    expect(String(out.emailTexto)).toContain("Olá, Ana.");
    expect(String(out.emailTexto)).toContain("Seu código de pré-cadastro: CAD-ABC123");
    expect(String(out.emailTexto)).not.toContain("Nossa equipe confere o seu Pix.");
    expect(String(out.gmailComposeUrl)).toContain("mail.google.com");
    expect(JSON.stringify(out).toLowerCase()).not.toContain("dexkey");
  });

  it("marks sent state from notes", () => {
    const out = serializeTeamLead(
      lead({ notes: "CAD-ABC123 E-MAIL PÓS-PAGO ENVIADO MANUALMENTE em 24/12/2026." }),
    ) as Record<string, unknown>;
    expect(out.emailEnviado).toBe(true);
    expect(out.emailPendente).toBe(false);
  });

  it("keeps triage leads plain, without paid-notice fields", () => {
    const out = serializeTeamLead(lead({ source: "site-triage", notes: "Triagem." })) as Record<string, unknown>;
    expect(out.nome).toBe("Ana Paula Souza");
    expect(out.dores).toEqual(["Pix"]);
    expect(out.codigo).toBeUndefined();
    expect(out.emailTexto).toBeUndefined();
  });
});

describe("markLeadEmailSent", () => {
  it("marks once and is idempotent afterwards", async () => {
    let current = lead();
    const updateNotes = vi.fn(async (_id: number, notes: string) => {
      current = { ...current, notes };
      return true;
    });
    const deps = { getLead: async () => current, updateNotes };
    const first = await markLeadEmailSent(7, deps);
    expect(first.ok && first.alreadySent).toBe(false);
    const second = await markLeadEmailSent(7, deps);
    expect(second.ok && second.alreadySent).toBe(true);
    expect(updateNotes).toHaveBeenCalledTimes(1);
  });

  it("refuses unknown and non-paid leads", async () => {
    const missing = await markLeadEmailSent(99, {
      getLead: async () => null,
      updateNotes: async () => true,
    });
    expect(missing).toEqual({ ok: false, reason: "not_found" });
    const triage = await markLeadEmailSent(7, {
      getLead: async () => lead({ source: "site-triage" }),
      updateNotes: async () => true,
    });
    expect(triage).toEqual({ ok: false, reason: "not_paid_notice" });
  });
});
