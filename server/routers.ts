import { COOKIE_NAME } from "@shared/const";
import {
  extractRegistrationCode,
  PAID_NOTICE_PENDING_MARKER,
  paidNoticePendingNote,
} from "@shared/paidNotice";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { adminProcedure, publicProcedure, router } from "./_core/trpc";
import { syncLeadToApollo } from "./apollo";
import { createStrategicLead, findPaidNoticeLead, listStrategicLeads } from "./db";
import { markLeadEmailSent } from "./teamCrm";

const strategicLeadInput = z.object({
  name: z.string().min(2).max(160),
  company: z.string().max(180).optional(),
  email: z.string().email().max(320).optional().or(z.literal("")),
  phone: z.string().min(8).max(40),
  profile: z.string().min(2).max(80),
  pains: z.array(z.string().min(1).max(120)).min(1).max(10),
  interests: z.array(z.string().min(1).max(120)).min(1).max(10),
  timing: z.string().max(80).optional(),
  notes: z.string().max(2000).optional(),
  source: z.enum(["site-triage", "conta-pf", "conta-pf-pago", "consultoria", "consultoria-pago"]).optional(),
});

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),
  leads: router({
    submit: publicProcedure.input(strategicLeadInput).mutation(async ({ input }) => {
      const source = input.source ?? "site-triage";
      const registrationCode = source === "conta-pf-pago" ? extractRegistrationCode(input.notes) : null;

      // Clique repetido no "Já paguei": se já existe registro para o código,
      // não grava de novo.
      if (registrationCode) {
        const existing = await findPaidNoticeLead(registrationCode);
        if (existing) return { success: true, persisted: true, duplicate: true } as const;
      }

      // Sem e-mail automático: o lead conta-pf-pago nasce com a pendência de
      // envio manual + texto aprovado nas notas, para a Flávia enviar pelo
      // CRM de leads (/leads) via Gmail.
      let notes = input.notes || null;
      if (source === "conta-pf-pago" && registrationCode && !(notes ?? "").includes(PAID_NOTICE_PENDING_MARKER)) {
        const pending = paidNoticePendingNote({
          name: input.name,
          email: input.email ?? "",
          code: registrationCode,
        });
        notes = `${notes ?? ""} ${pending}`.trim().slice(0, 4000);
      }

      const result = await createStrategicLead({
        ...input,
        email: input.email || null,
        company: input.company || null,
        timing: input.timing || null,
        notes,
        source,
      });

      // O CRM é sincronizado em segundo plano para não atrasar a resposta ao cliente.
      // O lead já está preservado no banco local mesmo se o Apollo estiver indisponível.
      // Pré-cadastros da página de abertura de contas ficam só no banco/painel de leads.
      if (source === "site-triage") void syncLeadToApollo(input).then(apollo => {
        if (!apollo.synced && apollo.error) {
          console.warn("[Leads] Triagem registrada localmente; sincronização com o Apollo pendente.");
        }
      });

      return { success: true, persisted: result.persisted } as const;
    }),
    list: adminProcedure.query(async () => listStrategicLeads()),
    // Marca o e-mail pós-"Já paguei" como enviado manualmente pela Flávia no
    // CRM. Idempotente: se já marcado, não acrescenta de novo.
    markEmailSent: adminProcedure
      .input(z.object({ id: z.number().int().positive() }))
      .mutation(async ({ input }) => {
        const result = await markLeadEmailSent(input.id);
        if (!result.ok) {
          if (result.reason === "not_found") throw new TRPCError({ code: "NOT_FOUND", message: "Lead não encontrado." });
          if (result.reason === "not_paid_notice") {
            throw new TRPCError({ code: "BAD_REQUEST", message: "Este lead não é um aviso de pagamento da página de contas." });
          }
          throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Não consegui atualizar o lead." });
        }
        return { success: true, alreadySent: result.alreadySent } as const;
      }),
  }),
});

export type AppRouter = typeof appRouter;
