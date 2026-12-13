import { afterEach, describe, expect, it, vi } from "vitest";
import { buildApolloPayload, normalizePhone, splitName, syncLeadToApollo, type ApolloLead } from "./apollo";

const lead: ApolloLead = {
  name: "Ana Paula Souza",
  company: "Empresa Exemplo",
  email: "ana@example.com",
  phone: "(37) 99999-2758",
  profile: "Empresa",
  pains: ["Bitributação", "Operação global"],
  interests: ["Conta global / IBAN / SWIFT", "Home Equity"],
  timing: "Próximos 90 dias",
  notes: "Prefere contato por WhatsApp.",
};

afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe("Apollo lead sync", () => {
  it("normalizes Brazilian phone numbers", () => {
    expect(normalizePhone("(37) 99999-2758")).toBe("+5537999992758");
    expect(normalizePhone("37 3333-1000")).toBe("+553733331000");
    expect(normalizePhone("+55 37 99999-2758")).toBe("+5537999992758");
    expect(normalizePhone("+1 415 555 0100")).toBe("+14155550100");
  });

  it("splits the full name without losing compound surnames", () => {
    expect(splitName("Ana Paula Souza")).toEqual({ firstName: "Ana", lastName: "Paula Souza" });
    expect(splitName("Ana")).toEqual({ firstName: "Ana", lastName: undefined });
  });

  it("builds the contact payload and optional triage custom field", () => {
    vi.stubEnv("APOLLO_TRIAGE_FIELD_ID", "field-123");
    vi.stubEnv("APOLLO_CONTACT_LABEL", "Site Cadach");
    const payload = buildApolloPayload(lead);
    expect(payload).toMatchObject({
      first_name: "Ana",
      last_name: "Paula Souza",
      email: "ana@example.com",
      organization_name: "Empresa Exemplo",
      direct_phone: "+5537999992758",
      run_dedupe: true,
      label_names: ["Site Cadach"],
    });
    const summary = (payload.typed_custom_fields as Record<string, string>)["field-123"];
    expect(summary).toContain("Perfil: Empresa");
    expect(summary).toContain("Dores: Bitributação, Operação global");
    expect(summary).toContain("Interesses: Conta global / IBAN / SWIFT, Home Equity");
    expect(summary).toContain("Origem: triagem do site cadach.xyz");
  });

  it("skips the CRM when no API key is configured", async () => {
    vi.stubEnv("APOLLO_API_KEY", "");
    const request = vi.fn();
    vi.stubGlobal("fetch", request);
    await expect(syncLeadToApollo(lead)).resolves.toEqual({ synced: false, skipped: "missing_key" });
    expect(request).not.toHaveBeenCalled();
  });

  it("creates or deduplicates the contact with the expected request", async () => {
    vi.stubEnv("APOLLO_API_KEY", "test-key");
    const request = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ contact: { id: "contact-1", owner_id: "user-1" } }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ task: { id: "task-1" } }), { status: 200 }));
    vi.stubGlobal("fetch", request);

    await expect(syncLeadToApollo(lead)).resolves.toEqual({ synced: true, contactId: "contact-1", taskCreated: true });
    expect(request).toHaveBeenCalledTimes(2);
    const [url, init] = request.mock.calls[0];
    expect(url).toBe("https://api.apollo.io/api/v1/contacts");
    expect(init.headers["x-api-key"]).toBe("test-key");
    expect(JSON.parse(init.body).run_dedupe).toBe(true);

    const [taskUrl, taskInit] = request.mock.calls[1];
    expect(taskUrl).toBe("https://api.apollo.io/api/v1/tasks");
    const taskBody = JSON.parse(taskInit.body);
    expect(taskBody).toMatchObject({ contact_id: "contact-1", user_id: "user-1", type: "action_item", status: "scheduled", priority: "high" });
    expect(taskBody.title).toBe("Triagem estratégica — Ana Paula Souza");
    expect(taskBody.note).toContain("Dores: Bitributação, Operação global");
  });

  it("retries a transient server error once", async () => {
    vi.stubEnv("APOLLO_API_KEY", "test-key");
    const request = vi.fn()
      .mockResolvedValueOnce(new Response("", { status: 503 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ contact: { id: "contact-2", owner_id: "user-1" } }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ task: { id: "task-2" } }), { status: 200 }));
    vi.stubGlobal("fetch", request);

    await expect(syncLeadToApollo(lead)).resolves.toEqual({ synced: true, contactId: "contact-2", taskCreated: true });
    expect(request).toHaveBeenCalledTimes(3);
  });

  it("does not throw or leak client data when Apollo rejects the key", async () => {
    vi.stubEnv("APOLLO_API_KEY", "invalid");
    const errorLog = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("", { status: 401 })));

    await expect(syncLeadToApollo(lead)).resolves.toEqual({ synced: false, error: "request_failed" });
    expect(errorLog).toHaveBeenCalledWith("[Apollo] Falha ao sincronizar lead:", "Apollo HTTP 401");
    expect(JSON.stringify(errorLog.mock.calls)).not.toContain("ana@example.com");
  });
});
