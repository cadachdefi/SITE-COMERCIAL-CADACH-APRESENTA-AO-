import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Handshake, Mail, ShieldCheck, Wallet } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

// Página da conta assessorada (roteiro renovado e aprovado pela Flávia em
// 02/01/2027): R$ 129, abertura acompanhada, pagamento pelo link externo.

const PAYMENT_LINK = "https://links.btgpactual.com/trI0hdcewfTZ_v0";
const SUPPORT_EMAIL = "cadach.defi@gmail.com";

const pageStyles = `
.cpf-page { background: linear-gradient(180deg, #f4f9fa 0%, #ffffff 420px); min-height: 100vh; }
.cpf-wrap { max-width: 680px; margin: 0 auto; padding: 0 20px 64px; }
.cpf-header { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 20px 0 8px; }
.cpf-header img { height: 34px; width: auto; max-width: 190px; object-fit: contain; object-position: left center; }
.cpf-hero { padding: 28px 0 8px; }
.cpf-hero h1 { margin: 18px 0 0; font-size: clamp(34px, 8.5vw, 50px); line-height: 1.08; letter-spacing: -.02em; font-weight: 800; color: var(--c-navy); }
.cpf-hero h1 em { font-style: normal; color: var(--c-teal-dark); }
.cpf-hero > p { margin: 18px 0 0; font-size: 17.5px; line-height: 1.65; color: var(--c-muted); }
.cpf-points { list-style: none; margin: 24px 0 0; padding: 0; display: grid; gap: 12px; }
.cpf-points li { display: flex; gap: 11px; align-items: flex-start; font-size: 15.5px; line-height: 1.55; color: var(--c-navy-soft); font-weight: 600; }
.cpf-points svg { flex: none; margin-top: 2px; color: var(--c-teal); }
.cpf-price { margin-top: 30px; border: 1px solid var(--c-border); border-radius: 20px; padding: 22px; background: #fff; box-shadow: var(--c-shadow-sm); display: flex; flex-wrap: wrap; align-items: center; gap: 14px 26px; }
.cpf-price small { display: block; color: var(--c-muted); font-size: 12px; font-weight: 800; letter-spacing: .14em; }
.cpf-price strong { display: block; margin-top: 4px; font-size: 40px; line-height: 1; letter-spacing: -.02em; color: var(--c-navy); }
.cpf-price .cpf-after { color: var(--c-muted); font-size: 14.5px; line-height: 1.55; font-weight: 600; }
.cpf-price .cpf-after b { color: var(--c-navy); }
.cpf-card { margin-top: 22px; border: 1px solid var(--c-border); border-radius: 20px; padding: 26px 22px; background: #fff; box-shadow: var(--c-shadow); }
.cpf-card h2 { margin: 0; font-size: 23px; letter-spacing: -.01em; color: var(--c-navy); }
.cpf-alert { margin-top: 22px; border: 1px solid var(--c-border); background: var(--c-teal-soft); border-radius: 16px; padding: 18px; color: var(--c-navy-soft); font-size: 15px; line-height: 1.65; }
.cpf-alert b { color: var(--c-navy); }
.cpf-support { margin-top: 22px; text-align: center; color: var(--c-muted); font-size: 14.5px; line-height: 1.65; }
.cpf-support a { color: var(--c-teal-dark); font-weight: 800; }
.cpf-video { margin-top: 26px; }
.cpf-video-frame { position: relative; aspect-ratio: 16 / 9; border-radius: 20px; overflow: hidden; border: 1px solid var(--c-border); background: #0b1220; box-shadow: var(--c-shadow-sm); }
.cpf-video-frame iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; }
.cpf-video figcaption { margin-top: 12px; color: var(--c-muted); font-size: 13.5px; line-height: 1.55; font-weight: 600; text-align: center; }
.cpf-form { margin-top: 22px; display: grid; gap: 14px; }
.cpf-form label { display: grid; gap: 7px; font-weight: 700; font-size: 14.5px; color: var(--c-navy); }
.cpf-form input { border: 1px solid var(--c-border); border-radius: 12px; padding: 13px 14px; font-size: 16px; color: var(--c-navy); background: #fff; width: 100%; box-sizing: border-box; }
.cpf-type { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.cpf-type button { border: 1px solid var(--c-border); border-radius: 14px; padding: 14px 12px; background: #fff; color: var(--c-navy); font-weight: 700; font-size: 15px; cursor: pointer; }
.cpf-type button[aria-pressed="true"] { border-color: var(--c-teal); background: var(--c-teal-soft); }
.cpf-check { display: flex !important; grid-template-columns: none; gap: 11px !important; align-items: flex-start; font-weight: 600 !important; line-height: 1.55; cursor: pointer; }
.cpf-check input { width: 20px; height: 20px; flex: none; margin-top: 1px; accent-color: var(--c-teal); }
.cpf-legal { margin-top: 36px; color: var(--c-muted); font-size: 12.5px; line-height: 1.7; }
`;

export default function ContaPf() {
  const [step, setStep] = useState<"form" | "payment">("form");
  const [clientType, setClientType] = useState<"PF" | "PJ">("PF");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [sending, setSending] = useState(false);
  const leadMutation = trpc.leads.submit.useMutation();
  const cardRef = useRef<HTMLElement | null>(null);
  const previousStep = useRef(step);
  useEffect(() => {
    if (previousStep.current === step) return;
    previousStep.current = step;
    cardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [step]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const phoneDigits = phone.replace(/\D/g, "");
    if (cleanName.split(/\s+/).length < 2) return toast.error("Informe seu nome completo.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) return toast.error("Informe um e-mail válido. É nele que você recebe o link de abertura.");
    if (phoneDigits.length < 10) return toast.error("Informe seu telefone/WhatsApp com DDD.");
    if (!accepted) return toast.error("Aceite o uso dos seus dados para continuar.");
    setSending(true);
    try {
      const result = await leadMutation.mutateAsync({
        name: cleanName,
        company: clientType === "PJ" ? company.trim() : "",
        email: cleanEmail,
        phone: phone.trim(),
        profile: `Página conta assessorada — cliente ${clientType}`,
        pains: ["Abertura de conta assessorada"],
        interests: ["Conta assessorada — R$ 129"],
        timing: "Abertura assessorada acompanhada",
        source: "conta-pf",
        notes: [
          "Origem: página da conta assessorada /conta-pf.",
          `Tipo de cliente: ${clientType === "PF" ? "pessoa física" : "pessoa jurídica"}.`,
          "Aceite LGPD registrado na página: autoriza a Cadach a usar os dados para entrar em contato e conduzir a abertura assessorada.",
          "Conta assessorada de R$ 129, pagamento pelo link externo após o cadastro.",
          "Status: cadastro feito, encaminhado ao link de pagamento.",
        ].join(" ").slice(0, 2000),
      });
      if (!result.persisted) throw new Error("lead-not-persisted");
    } catch {
      toast.error(`Não consegui registrar seu cadastro agora. Não pague ainda: fale com o suporte em ${SUPPORT_EMAIL}.`);
      setSending(false);
      return;
    }
    setSending(false);
    setStep("payment");
  };

  return (
    <main className="c-site cpf-page">
      <style>{pageStyles}</style>
      <div className="cpf-wrap">
        <header className="cpf-header">
          <a href="/" aria-label="Cadach Consultoria DeFi">
            <img src="/cadach-logo-horizontal-gray.png" alt="Cadach Consultoria DeFi" />
          </a>
        </header>

        <section className="cpf-hero">
          <span className="c-badge">CONTA ASSESSORADA · ACOMPANHAMENTO CADACH</span>
          <h1>
            Você não entra num banco novo <em>sozinho.</em>
          </h1>
          <p>
            Estrutura blockchain é caminho novo — e caminho novo sem guia vira porta fechada. Na
            conta assessorada, você paga pela facilidade de abertura de caminhos: uma gerente ao
            seu lado desde entender onde é a sua dor até a solução, abrindo as portas dentro da
            estrutura para você.
          </p>

          <div className="cpf-price">
            <div>
              <small>ABERTURA ASSESSORADA</small>
              <strong>R$ 129</strong>
            </div>
            <p className="cpf-after">
              Pagamento único de <b>R$ 129,00</b>.
              <br />
              Abertura acompanhada do início ao fim.
            </p>
          </div>
          <figure className="cpf-video">
            <div className="cpf-video-frame">
              <iframe
                src="https://www.youtube-nocookie.com/embed/ndG5t4MyxGI?rel=0"
                title="Vídeo da estrutura da conta"
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <figcaption>Veja como funciona a estrutura da conta.</figcaption>
          </figure>
        </section>

        <section className="cpf-card" aria-label="O que você recebe">
          <h2>O que você recebe</h2>
          <ul className="cpf-points">
            <li>
              <Wallet size={19} /> Uma especialista ao seu lado na abertura da conta, passo a
              passo
            </li>
            <li>
              <Check size={19} /> Diagnóstico da sua dor e desenho da solução dentro da estrutura
            </li>
            <li>
              <Check size={19} /> Abertura de portas: os caminhos certos para o que você precisa
              movimentar
            </li>
            <li>
              <Check size={19} /> Consultoria ativa sobre as operações que você vai executar na
              conta
            </li>
          </ul>

          <div className="cpf-alert" role="note">
            <ShieldCheck size={18} style={{ verticalAlign: "-3px", marginRight: 7 }} />
            Você não entra em um banco novo, numa estrutura blockchain, sem uma especialista ao
            lado. <b>Privacidade não é crime, é direito.</b>
          </div>

          <div className="cpf-alert" role="note">
            <Handshake size={18} style={{ verticalAlign: "-3px", marginRight: 7 }} />
            <b>Trabalhamos em parceria com quem decide dentro da estrutura.</b> Isso facilita
            ainda mais as tomadas de decisão que atendem ao cliente.
          </div>

          {step === "form" ? (
            <form className="cpf-form" onSubmit={submit}>
              <div className="cpf-type" role="group" aria-label="Tipo de cliente">
                <button type="button" aria-pressed={clientType === "PF"} onClick={() => setClientType("PF")}>Pessoa física</button>
                <button type="button" aria-pressed={clientType === "PJ"} onClick={() => setClientType("PJ")}>Pessoa jurídica</button>
              </div>
              <label>Nome completo<input value={name} onChange={e => setName(e.target.value)} autoComplete="name" placeholder="Seu nome completo" /></label>
              {clientType === "PJ" && (
                <label>Empresa<input value={company} onChange={e => setCompany(e.target.value)} autoComplete="organization" placeholder="Nome da empresa" /></label>
              )}
              <label>E-mail<input type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" placeholder="voce@empresa.com" /></label>
              <label>Telefone / WhatsApp<input value={phone} onChange={e => setPhone(e.target.value)} autoComplete="tel" inputMode="tel" placeholder="(37) 99999-9999" /></label>
              <label className="cpf-check">
                <input type="checkbox" checked={accepted} onChange={e => setAccepted(e.target.checked)} />
                <span>Autorizo a Cadach a usar meus dados para entrar em contato e conduzir minha abertura assessorada.</span>
              </label>
              <button className="c-btn c-btn-primary c-btn-full" type="submit" disabled={sending}>
                {sending ? "Registrando..." : <>Continuar para o pagamento — R$ 129 <ArrowRight size={16} /></>}
              </button>
            </form>
          ) : (
            <div ref={cardRef as any} style={{ scrollMarginTop: 16 }}>
              <div className="cpf-alert" role="note">
                <Mail size={18} style={{ verticalAlign: "-3px", marginRight: 7 }} />
                <b>Cadastro recebido.</b> Enviaremos o link de abertura de conta no seu e-mail e
                alguém da equipe entrará em contato com você. Agora conclua o pagamento de
                R$ 129 pelo botão abaixo.
              </div>
              <p style={{ marginTop: 22 }}>
                <a className="c-btn c-btn-primary c-btn-full" href={PAYMENT_LINK} target="_blank" rel="noreferrer">
                  Pagar R$ 129 e abrir minha conta assessorada <ArrowRight size={16} />
                </a>
              </p>
            </div>
          )}
        </section>

        <p className="cpf-support">
          Suporte da Cadach: <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
        </p>

        <p className="cpf-legal">
          Cadach Consultoria DeFi. Suporte: {SUPPORT_EMAIL}. A abertura da conta é feita na
          estrutura parceira, com acompanhamento da Cadach. Nunca compartilhe senha nem código de
          verificação com ninguém, nem com a Cadach. A declaração tributária é responsabilidade
          do cliente.
        </p>
      </div>
    </main>
  );
}
