/**
 * Integração server-side com o Apollo.io.
 *
 * Cada triagem concluída no site é criada (ou atualizada, via run_dedupe)
 * como contato no CRM. Falhas do Apollo nunca impedem o registro local do
 * lead nem a devolução do resumo ao cliente.
 */

export type ApolloLead = {
  name: string;
  company?: string | null;
  email?: string | null;
  phone: string;
  profile: string;
  pains: string[];
  interests: string[];
  timing?: string | null;
  notes?: string | null;
};

export type ApolloResult = {
  synced: boolean;
  contactId?: string;
  taskCreated?: boolean;
  skipped?: "missing_key";
  error?: "request_failed" | "invalid_response";
};

const APOLLO_CONTACTS_URL = "https://api.apollo.io/api/v1/contacts";
const APOLLO_TASKS_URL = "https://api.apollo.io/api/v1/tasks";

export function normalizePhone(raw: string): string {
  const hasCountryCode = raw.trim().startsWith("+");
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("55") && digits.length >= 12) return `+${digits}`;
  if (!hasCountryCode && (digits.length === 10 || digits.length === 11)) return `+55${digits}`;
  return `+${digits}`;
}

export function splitName(fullName: string): { firstName: string; lastName?: string } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  const [firstName = "", ...rest] = parts;
  return { firstName, lastName: rest.length ? rest.join(" ") : undefined };
}

export function buildTriageSummary(lead: ApolloLead): string {
  const lines = [
    `Perfil: ${lead.profile}`,
    `Dores: ${lead.pains.join(", ")}`,
    `Interesses: ${lead.interests.join(", ")}`,
    lead.timing ? `Prazo: ${lead.timing}` : null,
    lead.notes ? `Observações: ${lead.notes}` : null,
    "Origem: triagem do site cadach.xyz",
  ];
  return lines.filter(Boolean).join("\n");
}

export function buildApolloPayload(lead: ApolloLead): Record<string, unknown> {
  const { firstName, lastName } = splitName(lead.name);
  const payload: Record<string, unknown> = {
    first_name: firstName,
    last_name: lastName,
    email: lead.email || undefined,
    organization_name: lead.company || undefined,
    direct_phone: normalizePhone(lead.phone) || undefined,
    run_dedupe: true,
  };

  const fieldId = process.env.APOLLO_TRIAGE_FIELD_ID?.trim();
  if (fieldId) {
    payload.typed_custom_fields = { [fieldId]: buildTriageSummary(lead) };
  }

  const label = process.env.APOLLO_CONTACT_LABEL?.trim();
  if (label) payload.label_names = [label];

  return payload;
}

async function requestContact(payload: Record<string, unknown>, apiKey: string): Promise<Response> {
  return fetch(APOLLO_CONTACTS_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(10_000),
  });
}

async function createTriageTask(contactId: string, ownerId: string, lead: ApolloLead, apiKey: string): Promise<boolean> {
  if (process.env.APOLLO_CREATE_TASK === "false") return false;

  try {
    const response = await fetch(APOLLO_TASKS_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-key": apiKey },
      body: JSON.stringify({
        user_id: ownerId,
        contact_id: contactId,
        type: "action_item",
        status: "scheduled",
        priority: "high",
        due_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        title: `Triagem estratégica — ${lead.name}`,
        note: buildTriageSummary(lead),
      }),
      signal: AbortSignal.timeout(8_000),
    });
    return response.ok;
  } catch {
    return false;
  }
}

export async function syncLeadToApollo(lead: ApolloLead): Promise<ApolloResult> {
  const apiKey = process.env.APOLLO_API_KEY?.trim();
  if (!apiKey) {
    console.warn("[Apollo] APOLLO_API_KEY não configurada; lead mantido apenas no banco local.");
    return { synced: false, skipped: "missing_key" };
  }

  const payload = buildApolloPayload(lead);
  let lastError: unknown;

  // Uma retentativa cobre falhas transitórias de rede/5xx sem atrasar a resposta ao cliente.
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      const response = await requestContact(payload, apiKey);
      if (!response.ok) {
        lastError = new Error(`Apollo HTTP ${response.status}`);
        if (response.status >= 500 && attempt === 1) continue;
        break;
      }
      const body = (await response.json().catch(() => null)) as { contact?: { id?: string; owner_id?: string } } | null;
      if (!body?.contact?.id) {
        console.error("[Apollo] Resposta sem contato válido ao sincronizar lead.");
        return { synced: false, error: "invalid_response" };
      }
      const ownerId = body.contact.owner_id;
      if (!ownerId) {
        console.warn("[Apollo] Contato sincronizado sem responsável; tarefa com o resumo da triagem não foi criada.");
        return { synced: true, contactId: body.contact.id, taskCreated: false };
      }
      const taskCreated = await createTriageTask(body.contact.id, ownerId, lead, apiKey);
      if (!taskCreated) {
        console.warn("[Apollo] Contato sincronizado, mas a tarefa com o resumo da triagem não foi criada.");
      }
      return { synced: true, contactId: body.contact.id, taskCreated };
    } catch (error) {
      lastError = error;
      if (attempt === 1) continue;
    }
  }

  console.error("[Apollo] Falha ao sincronizar lead:", lastError instanceof Error ? lastError.message : "erro desconhecido");
  return { synced: false, error: "request_failed" };
}
