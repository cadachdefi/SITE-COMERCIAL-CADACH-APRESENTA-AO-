import { COOKIE_NAME } from "@shared/const";
import { z } from "zod";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { adminProcedure, publicProcedure, router } from "./_core/trpc";
import { syncLeadToApollo } from "./apollo";
import { createStrategicLead, listStrategicLeads } from "./db";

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
      const result = await createStrategicLead({
        ...input,
        email: input.email || null,
        company: input.company || null,
        timing: input.timing || null,
        notes: input.notes || null,
        source: "site-triage",
      });

      // O CRM é sincronizado em segundo plano para não atrasar a resposta ao cliente.
      // O lead já está preservado no banco local mesmo se o Apollo estiver indisponível.
      void syncLeadToApollo(input).then(apollo => {
        if (!apollo.synced && apollo.error) {
          console.warn("[Leads] Triagem registrada localmente; sincronização com o Apollo pendente.");
        }
      });

      return { success: true, persisted: result.persisted } as const;
    }),
    list: adminProcedure.query(async () => listStrategicLeads()),
  }),
});

export type AppRouter = typeof appRouter;
