import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  Clock3,
  Copy,
  Landmark,
  Mail,
  QrCode,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

// Página de consultoria DeFi sob medida (PF e PJ).
// Diagnóstico pago de R$ 297 (60 min + plano por escrito), abatível
// integralmente na contratação da implementação em até 30 dias.
// A implementação é orçada à parte, depois do diagnóstico.

const PIX_COPIA_E_COLA =
  "00020126580014br.gov.bcb.pix013647304285-82d1-4d7d-9f74-67572d9fc5245204000053039865406297.005802BR5925Capital Global Assets Ltd6008Curitiba62290525pixstaticf771057b0331123d6304194B";
const SUPPORT_EMAIL = "cadach.defi@gmail.com";

const FRENTES = [
  "Conta em blockchain e operação",
  "Tesouraria e caixa em stablecoin",
  "Recebimento internacional",
  "Autocustódia e segurança",
  "Renda em DeFi sem custódia",
  "Ainda não sei, preciso do diagnóstico",
];

function generateCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return `CAD-${Array.from(bytes, b => chars[b % chars.length]).join("")}`;
}

const pageStyles = `
.cns-page { background: linear-gradient(180deg, #f4f9fa 0%, #ffffff 420px); min-height: 100vh; }
.cns-wrap { max-width: 680px; margin: 0 auto; padding: 0 20px 64px; }
.cns-header { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 20px 0 8px; }
.cns-header img { height: 34px; width: auto; max-width: 190px; object-fit: contain; object-position: left center; }
.cns-hero { padding: 28px 0 8px; }
.cns-hero h1 { margin: 18px 0 0; font-size: clamp(34px, 8.5vw, 50px); line-height: 1.08; letter-spacing: -.02em; font-weight: 800; color: var(--c-navy); }
.cns-hero h1 em { font-style: normal; color: var(--c-teal-dark); }
.cns-hero > p { margin: 18px 0 0; font-size: 17.5px; line-height: 1.65; color: var(--c-muted); }
.cns-points { list-style: none; margin: 24px 0 0; padding: 0; display: grid; gap: 12px; }
.cns-points li { display: flex; gap: 11px; align-items: flex-start; font-size: 15.5px; line-height: 1.55; color: var(--c-navy-soft); font-weight: 600; }
.cns-points svg { flex: none; margin-top: 2px; color: var(--c-teal); }
.cns-price { margin-top: 30px; border: 1px solid var(--c-border); border-radius: 20px; padding: 22px; background: #fff; box-shadow: var(--c-shadow-sm); display: flex; flex-wrap: wrap; align-items: center; gap: 14px 26px; }
.cns-price small { display: block; color: var(--c-muted); font-size: 12px; font-weight: 800; letter-spacing: .14em; }
.cns-price strong { display: block; margin-top: 4px; font-size: 40px; line-height: 1; letter-spacing: -.02em; color: var(--c-navy); }
.cns-price .cns-after { color: var(--c-muted); font-size: 14.5px; line-height: 1.55; font-weight: 600; }
.cns-price .cns-after b { color: var(--c-navy); }
.cns-card { margin-top: 22px; border: 1px solid var(--c-border); border-radius: 20px; padding: 26px 22px; background: #fff; box-shadow: var(--c-shadow); }
.cns-card h2 { margin: 0; font-size: 23px; letter-spacing: -.01em; color: var(--c-navy); }
.cns-card > p { margin: 10px 0 0; color: var(--c-muted); font-size: 15px; line-height: 1.6; }
.cns-form { margin-top: 22px; }
.cns-check { display: flex !important; grid-template-columns: none; gap: 11px !important; align-items: flex-start; font-weight: 600 !important; line-height: 1.55; cursor: pointer; }
.cns-check input { width: 20px; height: 20px; flex: none; margin-top: 1px; accent-color: var(--c-teal); }
.cns-steps { list-style: none; margin: 26px 0 0; padding: 0; display: grid; gap: 16px; counter-reset: cns-step; }
.cns-steps li { display: flex; gap: 14px; align-items: flex-start; }
.cns-steps li::before { counter-increment: cns-step; content: counter(cns-step); flex: none; width: 30px; height: 30px; border-radius: 50%; background: var(--c-teal-soft); color: var(--c-teal-dark); font-weight: 800; font-size: 14px; display: flex; align-items: center; justify-content: center; }
.cns-steps b { display: block; color: var(--c-navy); font-size: 15.5px; }
.cns-steps span { display: block; margin-top: 3px; color: var(--c-muted); font-size: 14.5px; line-height: 1.6; }
.cns-alert { margin-top: 22px; border: 1px solid #f2d492; background: #fff8e6; border-radius: 16px; padding: 18px; color: #6b5310; font-size: 15px; line-height: 1.65; }
.cns-alert b { color: #4d3a05; }
.cns-qr { margin: 24px auto 0; max-width: 300px; text-align: center; }
.cns-qr img { width: 100%; height: auto; border: 1px solid var(--c-border); border-radius: 18px; background: #fff; }
.cns-qr figcaption { margin-top: 12px; color: var(--c-muted); font-size: 13.5px; line-height: 1.55; font-weight: 600; }
.cns-code { margin-top: 22px; border: 1px dashed var(--c-border); border-radius: 16px; padding: 16px 18px; background: var(--c-bg-alt); }
.cns-code small { display: block; color: var(--c-muted); font-size: 11.5px; font-weight: 800; letter-spacing: .14em; }
.cns-code strong { display: block; margin-top: 6px; font-size: 22px; letter-spacing: .04em; color: var(--c-navy); }
.cns-copy { margin-top: 18px; width: 100%; }
.cns-pix-text { margin-top: 14px; word-break: break-all; color: var(--c-muted); font-size: 12px; line-height: 1.6; background: var(--c-bg-alt); border: 1px solid var(--c-border); border-radius: 12px; padding: 12px 14px; }
.cns-section { margin-top: 34px; }
.cns-section h2 { margin: 0; font-size: 24px; letter-spacing: -.01em; color: var(--c-navy); }
.cns-section > p { margin: 12px 0 0; color: var(--c-muted); font-size: 15.5px; line-height: 1.7; }
.cns-frentes { margin-top: 20px; display: grid; gap: 14px; }
.cns-frentes article { border: 1px solid var(--c-border); border-radius: 16px; padding: 18px; background: #fff; }
.cns-frentes b { color: var(--c-navy); font-size: 15.5px; }
.cns-frentes p { margin: 8px 0 0; color: var(--c-muted); font-size: 14.5px; line-height: 1.65; }
.cns-faq { margin-top: 34px; display: grid; gap: 18px; }
.cns-faq h2 { margin: 0; font-size: 22px; letter-spacing: -.01em; color: var(--c-navy); }
.cns-faq article { border-top: 1px solid var(--c-border); padding-top: 16px; }
.cns-faq b { color: var(--c-navy); font-size: 15.5px; }
.cns-faq p { margin: 7px 0 0; color: var(--c-muted); font-size: 14.5px; line-height: 1.65; }
.cns-legal { margin-top: 36px; color: var(--c-muted); font-size: 12.5px; line-height: 1.7; }
.cns-type { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.cns-type button { border: 1px solid var(--c-border); border-radius: 14px; padding: 14px 12px; background: #fff; color: var(--c-navy); font-weight: 700; font-size: 15px; cursor: pointer; }
.cns-type button[aria-pressed="true"] { border-color: var(--c-teal); background: var(--c-teal-soft); color: var(--c-teal-dark); }
.cns-support { margin-top: 22px; text-align: center; color: var(--c-muted); font-size: 14.5px; line-height: 1.65; }
.cns-support a { color: var(--c-teal-dark); font-weight: 800; }
`;

export default function Consultoria() {
  const [step, setStep] = useState<"form" | "payment" | "done">("form");
  const [reportingPaid, setReportingPaid] = useState(false);
  const [clientType, setClientType] = useState<"PF" | "PJ">("PF");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [frente, setFrente] = useState(FRENTES[0]);
  const [demanda, setDemanda] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [code, setCode] = useState("");
  const [copied, setCopied] = useState(false);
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
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) return toast.error("Informe um e-mail válido. É nele que você recebe o agendamento.");
    if (phoneDigits.length < 10) return toast.error("Informe seu telefone/WhatsApp com DDD.");
    if (demanda.trim().length < 10) return toast.error("Conte em poucas linhas qual é a sua demanda.");
    if (!accepted) return toast.error("Aceite o uso dos seus dados para continuar.");

    const registrationCode = generateCode();
    try {
      const result = await leadMutation.mutateAsync({
        name: cleanName,
        company: clientType === "PJ" ? company.trim() : "",
        email: cleanEmail,
        phone: phone.trim(),
        profile: `Página de consultoria — cliente ${clientType}`,
        pains: [frente],
        interests: ["Diagnóstico de consultoria DeFi — R$ 297"],
        timing: "Diagnóstico abatível em 30 dias",
        source: "consultoria",
        notes: [
          "Origem: página de consultoria /consultoria.",
          `Tipo de cliente: ${clientType === "PF" ? "pessoa física" : "pessoa jurídica"}.`,
          `Frente de interesse: ${frente}.`,
          `Demanda relatada: ${demanda.trim()}`,
          `Código do cadastro: ${registrationCode}.`,
          "Aceite LGPD registrado na página: autoriza a Cadach a usar os dados para agendar o diagnóstico e enviar o plano.",
          "Diagnóstico de R$ 297 (60 min + plano por escrito), abatível integralmente na contratação da implementação em até 30 dias. Implementação orçada à parte.",
          "Status: aguardando Pix (ainda não clicou em Já paguei).",
        ].join(" ").slice(0, 2000),
      });
      if (!result.persisted) throw new Error("lead-not-persisted");
    } catch {
      toast.error(`Não consegui registrar seu cadastro agora. Não pague ainda: fale com o suporte em ${SUPPORT_EMAIL}.`);
      return;
    }
    setCode(registrationCode);
    setStep("payment");
  };

  const copyPix = async () => {
    try {
      await navigator.clipboard.writeText(PIX_COPIA_E_COLA);
      setCopied(true);
      toast.success("Código Pix copiado.");
    } catch {
      toast.error("Não consegui copiar automaticamente. Copie o código que aparece na tela.");
    }
  };

  const reportPaid = async () => {
    if (reportingPaid) return;
    setReportingPaid(true);
    const clickedAt = new Date();
    try {
      const result = await leadMutation.mutateAsync({
        name: name.trim(),
        company: clientType === "PJ" ? company.trim() : "",
        email: email.trim(),
        phone: phone.trim(),
        profile: `Página de consultoria — cliente ${clientType}`,
        pains: [frente],
        interests: ["Diagnóstico de consultoria DeFi — R$ 297"],
        timing: "Diagnóstico abatível em 30 dias",
        source: "consultoria-pago",
        notes: [
          "Origem: página de consultoria /consultoria.",
          `Código do cadastro: ${code}.`,
          `Frente de interesse: ${frente}.`,
          `Demanda relatada: ${demanda.trim()}`,
          `Status: aguardando conferência do Pix de R$ 297. Clique em Já paguei em ${clickedAt.toISOString()} (horário de Brasília: ${clickedAt.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })}).`,
          "Conferir o depósito pelo nome/valor/horário e agendar o diagnóstico de 60 minutos.",
        ].join(" ").slice(0, 2000),
      });
      if (!result.persisted) throw new Error("lead-not-persisted");
    } catch {
      setReportingPaid(false);
      toast.error(`Não consegui registrar seu aviso agora. Tente de novo ou fale com o suporte em ${SUPPORT_EMAIL}.`);
      return;
    }
    setStep("done");
  };

  return (
    <main className="c-site cns-page">
      <style>{pageStyles}</style>
      <div className="cns-wrap">
        <header className="cns-header">
          <a href="/" aria-label="Cadach Consultoria DeFi">
            <img src="/cadach-logo-horizontal-gray.png" alt="Cadach Consultoria DeFi" />
          </a>
        </header>

        <section className="cns-hero">
          <span className="c-badge">CONSULTORIA DEFI SOB MEDIDA</span>
          <h1>
            Cada operação tem uma demanda.
            <br />
            <em>A consultoria também.</em>
          </h1>
          <p>
            A Cadach desenha, com você, a estrutura em blockchain que a sua pessoa física ou
            empresa precisa: conta, caixa, recebimento e renda, sem entregar a custódia do seu
            dinheiro e sem promessa de rendimento.
          </p>
          <ul className="cns-points">
            <li>
              <Wallet size={19} /> Sem pacote engessado: o desenho nasce da sua demanda, não de
              uma prateleira.
            </li>
            <li>
              <ShieldCheck size={19} /> Não-custodial: o dinheiro e as chaves ficam com você.
              Privacidade não é crime, é direito.
            </li>
            <li>
              <Clock3 size={19} /> Diagnóstico de 60 minutos com plano por escrito, para você
              decidir com custo e risco na mesa.
            </li>
          </ul>

          <div className="cns-price">
            <div>
              <small>DIAGNÓSTICO · 60 MIN + PLANO POR ESCRITO</small>
              <strong>R$ 297</strong>
            </div>
            <p className="cns-after">
              Contratando a implementação em até <b>30 dias</b>, os R$ 297 são{" "}
              <b>abatidos integralmente</b>.
              <br />
              A implementação é orçada à parte, sob medida.
              <br />
              Mesmo valor para <b>pessoa física e jurídica</b>.
            </p>
          </div>
        </section>

        <section className="cns-section" aria-label="Dores">
          <h2>Você se reconhece aqui?</h2>
          <ul className="cns-points">
            <li><Check size={19} /> O Pix está cada vez mais regulado e o seu caixa depende de uma estrutura só.</li>
            <li><Check size={19} /> Receber ou pagar o exterior custa caro e demora.</li>
            <li><Check size={19} /> O dinheiro parado da empresa não rende nada entre receber e pagar.</li>
            <li><Check size={19} /> Você quer entrar em DeFi, mas não quer entregar suas chaves nem cair em promessa milagrosa.</li>
            <li><Check size={19} /> Já tem cripto e não sabe se a custódia está segura.</li>
          </ul>
        </section>

        <section className="cns-section" aria-label="Frentes de trabalho">
          <h2>Frentes de trabalho</h2>
          <p>Não são pacotes. São os terrenos onde a Cadach atua — o diagnóstico diz quais fazem sentido para você, e em que ordem.</p>
          <div className="cns-frentes">
            <article>
              <b>Conta em blockchain e operação</b>
              <p>Abertura acompanhada de conta PF/PJ para movimentar com Pix, QR Code e cartão, com privacidade e controle.</p>
            </article>
            <article>
              <b>Tesouraria e caixa em stablecoin</b>
              <p>Organizar o caixa parado entre receber e pagar, com limites, alçadas e registro.</p>
            </article>
            <article>
              <b>Recebimento internacional</b>
              <p>Rotas para receber do exterior e pagar fornecedores com custo e prazo sob controle.</p>
            </article>
            <article>
              <b>Autocustódia e segurança</b>
              <p>Arquitetura de carteiras, multiassinatura, backup e recuperação, sem a Cadach tocar nas suas chaves.</p>
            </article>
            <article>
              <b>Renda em DeFi sem custódia</b>
              <p>Estratégias acompanhadas em tempo real, com o dinheiro sempre no seu poder e o risco explicado antes.</p>
            </article>
          </div>
        </section>

        {step === "form" ? (
          <section ref={cardRef} className="cns-card" aria-label="Cadastro para o diagnóstico" style={{ scrollMarginTop: 16 }}>
            <h2>Primeiro, conte sua demanda</h2>
            <p>
              Preencha seus dados e o que você precisa resolver. Na tela seguinte aparece o Pix de
              R$ 297,00 do diagnóstico. Confirmado o pagamento, a Cadach agenda sua sessão de 60
              minutos.
            </p>
            <form className="c-form-body cns-form" onSubmit={submit}>
              <div>
                <span style={{ display: "block", marginBottom: 10, fontWeight: 700, color: "var(--c-navy)" }}>
                  A consultoria é para
                </span>
                <div className="cns-type" role="group" aria-label="Tipo de cliente">
                  <button type="button" aria-pressed={clientType === "PF"} onClick={() => setClientType("PF")}>
                    Pessoa física
                  </button>
                  <button type="button" aria-pressed={clientType === "PJ"} onClick={() => setClientType("PJ")}>
                    Pessoa jurídica
                  </button>
                </div>
              </div>
              <label>
                Nome completo
                <input value={name} onChange={event => setName(event.target.value)} placeholder="Seu nome completo" autoComplete="name" required />
              </label>
              {clientType === "PJ" && (
                <label>
                  Empresa <em>(nome da pessoa jurídica)</em>
                  <input value={company} onChange={event => setCompany(event.target.value)} placeholder="Nome da empresa" autoComplete="organization" />
                </label>
              )}
              <label>
                E-mail <em>(é nele que chega o agendamento)</em>
                <input type="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="voce@email.com" autoComplete="email" required />
              </label>
              <label>
                Telefone / WhatsApp com DDD
                <input type="tel" value={phone} onChange={event => setPhone(event.target.value)} placeholder="(00) 00000-0000" autoComplete="tel" required />
              </label>
              <label>
                Frente de interesse
                <select value={frente} onChange={event => setFrente(event.target.value)}>
                  {FRENTES.map(item => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </label>
              <label>
                Qual é a sua demanda?
                <textarea
                  value={demanda}
                  onChange={event => setDemanda(event.target.value)}
                  placeholder="Conte em poucas linhas: o que você movimenta hoje, onde trava e o que quer resolver."
                  rows={4}
                  required
                />
              </label>
              <label className="cns-check">
                <input type="checkbox" checked={accepted} onChange={event => setAccepted(event.target.checked)} />
                <span>
                  Autorizo a Cadach a usar meus dados para agendar o diagnóstico e enviar o plano,
                  conforme a LGPD. Sei que o diagnóstico custa R$ 297 (60 minutos + plano por
                  escrito), que esse valor é abatido integralmente se eu contratar a implementação
                  em até 30 dias e que a implementação é orçada à parte, sob medida.
                </span>
              </label>
              <button className="c-btn c-btn-primary c-btn-full" type="submit" disabled={leadMutation.isPending}>
                {leadMutation.isPending ? "Registrando…" : "Quero meu diagnóstico — R$ 297"}
                <ArrowRight size={16} />
              </button>
            </form>

            <ol className="cns-steps">
              <li>
                <div>
                  <b>Diagnóstico</b>
                  <span>60 minutos por vídeo para entender sua operação, seu momento e o que você quer resolver.</span>
                </div>
              </li>
              <li>
                <div>
                  <b>Plano por escrito</b>
                  <span>O desenho da estrutura recomendada, custos, riscos e próximos passos. Sem letra miúda.</span>
                </div>
              </li>
              <li>
                <div>
                  <b>Implementação acompanhada</b>
                  <span>Se fizer sentido, a Cadach implementa com você, passo a passo — com os R$ 297 abatidos em até 30 dias.</span>
                </div>
              </li>
              <li>
                <div>
                  <b>Acompanhamento</b>
                  <span>Revisão periódica da estrutura conforme a regra e a sua operação mudam.</span>
                </div>
              </li>
            </ol>
          </section>
        ) : step === "done" ? (
          <section ref={cardRef} className="cns-card" aria-label="Aviso registrado" style={{ textAlign: "center", scrollMarginTop: 16 }}>
            <h2>Obrigado! Entraremos em contato para agendar.</h2>
            <p className="cns-support">
              Suporte da Cadach: <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
            </p>
          </section>
        ) : (
          <section ref={cardRef} className="cns-card" aria-label="Pagamento via Pix" style={{ scrollMarginTop: 16 }}>
            <h2>Agora, o Pix de R$ 297,00</h2>
            <p>
              Cadastro registrado para <b>{name.trim()}</b>. Pague com o mesmo nome do cadastro, se
              possível. Depois aperte o botão “Já paguei”: não precisa enviar comprovante.
            </p>

            <div className="cns-alert" role="note">
              <Landmark size={18} style={{ verticalAlign: "-3px", marginRight: 7 }} />
              No seu banco, o recebedor aparece como <b>Capital Global Assets Ltd</b>, parceira da
              operação — não aparece Cadach nem Flávia. Confira o valor de <b>R$ 297,00</b> antes
              de confirmar o pagamento.
            </div>

            <figure className="cns-qr">
              <img src="/pix-diagnostico-consultoria-297.svg" alt="QR Code Pix de R$ 297,00 para Capital Global Assets Ltd" />
              <figcaption>
                <QrCode size={15} style={{ verticalAlign: "-2px", marginRight: 6 }} />
                Aponte a câmera do seu banco ou use o Pix copia e cola abaixo.
              </figcaption>
            </figure>

            <button className="c-btn c-btn-outline c-btn-full cns-copy" type="button" onClick={copyPix}>
              {copied ? <Check size={16} /> : <Copy size={16} />}
              {copied ? "Código Pix copiado" : "Copiar código Pix"}
            </button>
            <p className="cns-pix-text">{PIX_COPIA_E_COLA}</p>

            <div className="cns-code">
              <small>SEU CÓDIGO DE CADASTRO</small>
              <strong>{code}</strong>
            </div>

            <p style={{ marginTop: 22 }}>
              <button className="c-btn c-btn-primary c-btn-full" type="button" onClick={reportPaid} disabled={reportingPaid}>
                <Check size={17} /> {reportingPaid ? "Registrando…" : "Já paguei"}
              </button>
            </p>

            <ol className="cns-steps">
              <li>
                <div>
                  <b>Aperte “Já paguei”</b>
                  <span>Não precisa enviar comprovante. Seu cadastro fica aguardando conferência.</span>
                </div>
              </li>
              <li>
                <div>
                  <b>Agendamento em até 24 horas</b>
                  <span>Confirmado o pagamento, a Cadach entra em contato para agendar seu diagnóstico de 60 minutos.</span>
                </div>
              </li>
              <li>
                <div>
                  <b>Plano por escrito</b>
                  <span>
                    <Mail size={14} style={{ verticalAlign: "-2px", marginRight: 5 }} />
                    Depois da sessão, você recebe em {email.trim()} o plano com estrutura, custos,
                    riscos e próximos passos.
                  </span>
                </div>
              </li>
            </ol>
          </section>
        )}

        <section className="cns-section" aria-label="Para quem é">
          <h2>Para quem é — e para quem não é</h2>
          <p>
            É para pessoa física com patrimônio ou renda para organizar, empresa que movimenta,
            recebe do exterior ou tem caixa parado, e quem quer controle do próprio dinheiro sem
            virar especialista.
          </p>
          <p>
            Não é para quem procura sinal de trade, promessa de rendimento garantido ou atalho
            para fugir de imposto e fiscalização. Privacidade não é crime, é direito — e a
            declaração continua por conta do cliente.
          </p>
        </section>

        <section className="cns-faq" aria-label="Perguntas frequentes">
          <h2>Antes de contratar, sem letra miúda</h2>
          <article>
            <b>A Cadach fica com meu dinheiro ou minhas chaves?</b>
            <p>Não. A consultoria é não-custodial: o dinheiro e as chaves ficam com você. A Cadach desenha a estrutura e acompanha a implementação.</p>
          </article>
          <article>
            <b>Vocês garantem rendimento?</b>
            <p>Não. Nenhuma estrutura séria garante. Você recebe custo, risco e cenário explicados antes de decidir.</p>
          </article>
          <article>
            <b>Serve para pessoa jurídica?</b>
            <p>Serve. PF e PJ têm demandas diferentes, e o diagnóstico é desenhado para a sua operação, não para um pacote pronto.</p>
          </article>
          <article>
            <b>E se eu só quiser a conta em blockchain?</b>
            <p>A abertura acompanhada de conta PF/PJ tem página própria. A consultoria é para quem precisa desenhar a estrutura inteira antes.</p>
          </article>
          <article>
            <b>Como funciona o abatimento?</b>
            <p>Os R$ 297 do diagnóstico são abatidos integralmente do valor da implementação, se você contratar em até 30 dias. A implementação é orçada à parte, depois do diagnóstico.</p>
          </article>
          <article>
            <b>Por que o recebedor do Pix não é a Cadach?</b>
            <p>O Pix do diagnóstico é emitido pela parceira da operação e aparece no seu banco como Capital Global Assets Ltd, de Curitiba, no valor fixo de R$ 297,00. Confira nome e valor antes de confirmar.</p>
          </article>
        </section>

        <p className="cns-support">
          Suporte da Cadach: <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
        </p>

        <p className="cns-legal">
          Cadach Consultoria DeFi. Suporte: {SUPPORT_EMAIL}. Consultoria educacional e de
          estruturação, sem custódia de ativos, sem recomendação personalizada de investimento e
          sem promessa de rendimento. Criptoativos envolvem risco, inclusive perda de capital. A
          declaração tributária é responsabilidade do cliente. Nunca compartilhe senha nem código
          de verificação com ninguém, nem com a Cadach. Seus dados de cadastro são usados para o
          agendamento do diagnóstico e suporte, conforme a LGPD.
        </p>
      </div>
    </main>
  );
}
