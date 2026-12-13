import { useMemo, useState } from "react";
import { LockKeyhole, Mail, MessageCircle, Search, ShieldCheck } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { startLogin } from "@/const";

function asList(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String);
  if (typeof value === "string" && value.trim()) {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed.map(String);
    } catch { /* texto puro */ }
    return [value];
  }
  return [];
}

function whatsappLink(phone: string) {
  let digits = phone.replace(/\D/g, "");
  if (digits.length <= 11) digits = `55${digits}`;
  return `https://wa.me/${digits}`;
}

function formatDate(value: string | Date) {
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(new Date(value));
}

export default function Leads() {
  const [search, setSearch] = useState("");
  const me = trpc.auth.me.useQuery();
  const leads = trpc.leads.list.useQuery(undefined, { enabled: !!me.data, retry: false });

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    const all = leads.data ?? [];
    if (!term) return all;
    return all.filter(lead =>
      [lead.name, lead.company ?? "", lead.phone, lead.email ?? ""].join(" ").toLowerCase().includes(term),
    );
  }, [leads.data, search]);

  return (
    <main className="c-leads-page">
      <div className="c-wrap">
        <header className="c-leads-head">
          <a href="/" className="c-brand" aria-label="Cadach Consultoria DeFi">
            <img src="/CADACH01.png" alt="Cadach Consultoria DeFi" />
            <span>CONSULTORIA DEFI</span>
          </a>
          <span className="c-badge"><ShieldCheck size={13} /> ÁREA DA EQUIPE</span>
        </header>

        <h1>Leads da triagem</h1>
        <p className="c-leads-sub">Registros enviados pelo formulário de triagem estratégica do site.</p>

        {me.isLoading && <p className="c-leads-empty">Verificando acesso…</p>}

        {!me.isLoading && !me.data && (
          <section className="c-leads-card c-leads-gate">
            <LockKeyhole size={28} />
            <h2>Área restrita</h2>
            <p>Entre com a conta da equipe para ver os leads da triagem.</p>
            <button className="c-btn c-btn-primary c-btn-lg" onClick={() => startLogin()}>Entrar</button>
          </section>
        )}

        {me.data && leads.isLoading && <p className="c-leads-empty">Carregando leads…</p>}

        {me.data && leads.isError && (
          <section className="c-leads-card c-leads-gate">
            <LockKeyhole size={28} />
            <h2>Sem acesso</h2>
            <p>Sua conta ({me.data.email ?? me.data.name ?? "sem e-mail"}) não tem permissão de administradora para ver os leads. Peça para a dona do projeto liberar seu acesso.</p>
          </section>
        )}

        {me.data && leads.data && (
          <>
            <div className="c-leads-tools">
              <label className="c-leads-search">
                <Search size={16} />
                <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Buscar por nome, empresa ou telefone" />
              </label>
              <strong>{filtered.length} de {leads.data.length} leads</strong>
            </div>

            {filtered.length === 0 && (
              <p className="c-leads-empty">{leads.data.length === 0 ? "Nenhuma triagem registrada ainda. Assim que alguém concluir a triagem no site, o lead aparece aqui." : "Nenhum lead encontrado para essa busca."}</p>
            )}

            <div className="c-leads-grid">
              {filtered.map(lead => (
                <article className="c-leads-card" key={lead.id}>
                  <div className="c-leads-card-top">
                    <div>
                      <h3>{lead.name}</h3>
                      <small>{lead.company || "Sem empresa informada"} · {lead.profile}</small>
                    </div>
                    <time>{formatDate(lead.createdAt)}</time>
                  </div>
                  <div className="c-leads-actions">
                    <a className="c-btn c-btn-primary" href={whatsappLink(lead.phone)} target="_blank" rel="noreferrer"><MessageCircle size={15} /> {lead.phone}</a>
                    {lead.email && <a className="c-btn c-btn-outline" href={`mailto:${lead.email}`}><Mail size={15} /> {lead.email}</a>}
                  </div>
                  {asList(lead.pains).length > 0 && <p><b>Dores:</b> {asList(lead.pains).join(", ")}</p>}
                  {asList(lead.interests).length > 0 && <p><b>Interesses:</b> {asList(lead.interests).join(", ")}</p>}
                  {lead.timing && <p><b>Melhor horário:</b> {lead.timing}</p>}
                  {lead.notes && <p><b>Notas:</b> {lead.notes}</p>}
                  <small className="c-leads-source">Origem: {lead.source}</small>
                </article>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
