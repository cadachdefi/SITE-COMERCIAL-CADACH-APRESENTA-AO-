import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  Clock3,
  Copy,
  Landmark,
  Mail,
  MessageCircle,
  QrCode,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

// Página de abertura de contas: pré-cadastro da conta PF e PJ em blockchain.
// O link de abertura da conta NÃO fica nesta página. Ele só é enviado por
// e-mail/mensagem depois da confirmação manual do pagamento do Pix.

const PIX_COPIA_E_COLA =
  "00020126580014br.gov.bcb.pix013647304285-82d1-4d7d-9f74-67572d9fc524520400005303986540554.005802BR5925Capital Global Assets Ltd6008Curitiba62290525pixstaticf771057b0331123d63041C0E";
const SUPPORT_EMAIL = "cadach.defi@gmail.com";
// Promoção válida até 31/12/2026 (horário de Brasília). A partir de
// 01/01/2027 a página para de vender a R$ 54 com este QR.
const PROMO_END = new Date("2027-01-01T00:00:00-03:00");

function generateCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return `CAD-${Array.from(bytes, b => chars[b % chars.length]).join("")}`;
}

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
.cpf-card > p { margin: 10px 0 0; color: var(--c-muted); font-size: 15px; line-height: 1.6; }
.cpf-form { margin-top: 22px; }
.cpf-check { display: flex !important; grid-template-columns: none; gap: 11px !important; align-items: flex-start; font-weight: 600 !important; line-height: 1.55; cursor: pointer; }
.cpf-check input { width: 20px; height: 20px; flex: none; margin-top: 1px; accent-color: var(--c-teal); }
.cpf-steps { list-style: none; margin: 26px 0 0; padding: 0; display: grid; gap: 16px; counter-reset: cpf-step; }
.cpf-steps li { display: flex; gap: 14px; align-items: flex-start; }
.cpf-steps li::before { counter-increment: cpf-step; content: counter(cpf-step); flex: none; width: 30px; height: 30px; border-radius: 50%; background: var(--c-teal-soft); color: var(--c-teal-dark); font-weight: 800; font-size: 14px; display: flex; align-items: center; justify-content: center; }
.cpf-steps b { display: block; color: var(--c-navy); font-size: 15.5px; }
.cpf-steps span { display: block; margin-top: 3px; color: var(--c-muted); font-size: 14.5px; line-height: 1.6; }
.cpf-alert { margin-top: 22px; border: 1px solid #f2d492; background: #fff8e6; border-radius: 16px; padding: 18px; color: #6b5310; font-size: 15px; line-height: 1.65; }
.cpf-alert b { color: #4d3a05; }
.cpf-qr { margin: 24px auto 0; max-width: 300px; text-align: center; }
.cpf-qr img { width: 100%; height: auto; border: 1px solid var(--c-border); border-radius: 18px; background: #fff; }
.cpf-qr figcaption { margin-top: 12px; color: var(--c-muted); font-size: 13.5px; line-height: 1.55; font-weight: 600; }
.cpf-code { margin-top: 22px; border: 1px dashed var(--c-border); border-radius: 16px; padding: 16px 18px; background: var(--c-bg-alt); }
.cpf-code small { display: block; color: var(--c-muted); font-size: 11.5px; font-weight: 800; letter-spacing: .14em; }
.cpf-code strong { display: block; margin-top: 6px; font-size: 22px; letter-spacing: .04em; color: var(--c-navy); }
.cpf-copy { margin-top: 18px; width: 100%; }
.cpf-pix-text { margin-top: 14px; word-break: break-all; color: var(--c-muted); font-size: 12px; line-height: 1.6; background: var(--c-bg-alt); border: 1px solid var(--c-border); border-radius: 12px; padding: 12px 14px; }
.cpf-faq { margin-top: 34px; display: grid; gap: 18px; }
.cpf-faq h2 { margin: 0; font-size: 22px; letter-spacing: -.01em; color: var(--c-navy); }
.cpf-faq article { border-top: 1px solid var(--c-border); padding-top: 16px; }
.cpf-faq b { color: var(--c-navy); font-size: 15.5px; }
.cpf-faq p { margin: 7px 0 0; color: var(--c-muted); font-size: 14.5px; line-height: 1.65; }
.cpf-legal { margin-top: 36px; color: var(--c-muted); font-size: 12.5px; line-height: 1.7; }
.cpf-ended { margin-top: 30px; border: 1px solid var(--c-border); border-radius: 20px; padding: 28px 24px; background: #fff; box-shadow: var(--c-shadow-sm); }
.cpf-ended h2 { margin: 0; font-size: 26px; letter-spacing: -.01em; color: var(--c-navy); }
.cpf-ended p { margin: 12px 0 0; color: var(--c-muted); font-size: 15.5px; line-height: 1.65; }
.cpf-video { margin-top: 26px; }
.cpf-video-frame { position: relative; aspect-ratio: 16 / 9; border-radius: 20px; overflow: hidden; border: 1px solid var(--c-border); background: #0b1220; box-shadow: var(--c-shadow-sm); }
.cpf-video-frame iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; }
.cpf-video figcaption { margin-top: 12px; color: var(--c-muted); font-size: 13.5px; line-height: 1.55; font-weight: 600; text-align: center; }
.cpf-about { margin-top: 34px; }
.cpf-about h2 { margin: 0; font-size: 24px; letter-spacing: -.01em; color: var(--c-navy); }
.cpf-about > p { margin: 12px 0 0; color: var(--c-muted); font-size: 15.5px; line-height: 1.7; }
.cpf-pillars { margin-top: 20px; display: grid; gap: 14px; }
@media (min-width: 640px) { .cpf-pillars { grid-template-columns: repeat(3, 1fr); } }
.cpf-pillars article { border: 1px solid var(--c-border); border-radius: 16px; padding: 18px; background: #fff; }
.cpf-pillars b { color: var(--c-teal-dark); font-size: 12px; font-weight: 800; letter-spacing: .14em; }
.cpf-pillars p { margin: 8px 0 0; color: var(--c-muted); font-size: 14px; line-height: 1.65; }
.cpf-type { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.cpf-type button { border: 1px solid var(--c-border); border-radius: 14px; padding: 14px 12px; background: #fff; color: var(--c-navy); font-weight: 700; font-size: 15px; cursor: pointer; }
.cpf-type button[aria-pressed="true"] { border-color: var(--c-teal); background: var(--c-teal-soft); color: var(--c-teal-dark); }
.cpf-policy { margin-top: 18px; border: 1px solid var(--c-border); background: var(--c-bg-alt); border-radius: 16px; padding: 16px 18px; color: var(--c-navy-soft); font-size: 14.5px; line-height: 1.65; }
.cpf-policy b { color: var(--c-navy); }
.cpf-support { margin-top: 22px; text-align: center; color: var(--c-muted); font-size: 14.5px; line-height: 1.65; }
.cpf-support a { color: var(--c-teal-dark); font-weight: 800; }

`;

export default function ContaPf() {
  const [step, setStep] = useState<"form" | "payment" | "done">("form");
  const [reportingPaid, setReportingPaid] = useState(false);
  const [accountType, setAccountType] = useState<"PF" | "PJ">("PF");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [code, setCode] = useState("");
  const [copied, setCopied] = useState(false);
  const leadMutation = trpc.leads.submit.useMutation();
  const cardRef = useRef<HTMLElement | null>(null);
  const previousStep = useRef(step);

  // Ao avançar de etapa, fica no cartão da etapa nova (Pix / Obrigado),
  // sem voltar para o início da página.
  useEffect(() => {
    if (previousStep.current === step) return;
    previousStep.current = step;
    cardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [step]);

  const promoActive = useMemo(() => new Date() < PROMO_END, []);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const phoneDigits = phone.replace(/\D/g, "");
    if (cleanName.split(/\s+/).length < 2) return toast.error("Informe seu nome completo.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) return toast.error("Informe um e-mail válido. É nele que você recebe o link da conta.");
    if (phoneDigits.length < 10) return toast.error("Informe seu telefone/WhatsApp com DDD.");
    if (!accepted) return toast.error("Aceite o uso dos seus dados para continuar.");

    const registrationCode = generateCode();
    try {
      const result = await leadMutation.mutateAsync({
        name: cleanName,
        company: accountType === "PJ" ? company.trim() : "",
        email: cleanEmail,
        phone: phone.trim(),
        profile: `Página de abertura de contas — conta ${accountType}`,
        pains: ["Pix regulado e tributação mudando"],
        interests: [`Conta ${accountType} em blockchain — ativação R$ 54`],
        timing: "Promoção até 31/12/2026",
        source: "conta-pf",
        notes: [
          "Origem: página de abertura de contas /conta-pf.",
          `Tipo de conta: ${accountType === "PF" ? "pessoa física" : "pessoa jurídica"}.`,
          `Código do pré-cadastro: ${registrationCode}.`,
          "Aceite LGPD registrado na página: autoriza a Cadach a usar os dados para enviar as instruções de ativação e o link de abertura da conta.",
          "Ativação promocional de R$ 54 até 31/12/2026; a partir de 01/01/2027, R$ 108.",
          "Ciência registrada: taxa de ativação acompanhada sem devolução, com auxílio da Cadach até a aprovação da verificação (até 48 horas úteis).",
          "Status: aguardando Pix (ainda não clicou em Já paguei).",
        ].join(" "),
      });
      if (!result.persisted) throw new Error("lead-not-persisted");
    } catch {
      toast.error(`Não consegui registrar seu pré-cadastro agora. Não pague ainda: fale com o suporte em ${SUPPORT_EMAIL}.`);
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
        company: accountType === "PJ" ? company.trim() : "",
        email: email.trim(),
        phone: phone.trim(),
        profile: `Página de abertura de contas — conta ${accountType}`,
        pains: ["Pix regulado e tributação mudando"],
        interests: [`Conta ${accountType} em blockchain — ativação R$ 54`],
        timing: "Promoção até 31/12/2026",
        source: "conta-pf-pago",
        notes: [
          "Origem: página de abertura de contas /conta-pf.",
          `Código do pré-cadastro: ${code}.`,
          `Status: aguardando conferência. Clique em Já paguei em ${clickedAt.toISOString()} (horário de Brasília: ${clickedAt.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })}).`,
          "Conferir depósito de R$ 54 na Dex pelo nome/valor/horário antes de confirmar e enviar o link de abertura.",
          "E-mail pós-pago pendente de envio manual pela equipe no CRM de leads.",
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
    <main className="c-site cpf-page">
      <style>{pageStyles}</style>
      <div className="cpf-wrap">
        <header className="cpf-header">
          <a href="/" aria-label="Cadach Consultoria DeFi">
            <img src="/cadach-logo-horizontal-gray.png" alt="Cadach Consultoria DeFi" />
          </a>
                  </header>

        <section className="cpf-hero">
          <span className="c-badge">CONTA PF E PJ EM BLOCKCHAIN</span>
          <h1>
            Seu Pix sob nova regra.
            <br />
            <em>Seu dinheiro sob seu controle.</em>
          </h1>
          <p>
            O Pix está cada vez mais regulado e a tributação está mudando. Quem depende de uma
            estrutura só sente no caixa. Aqui você ativa, com acompanhamento da Cadach, uma conta
            em blockchain para pessoa física ou jurídica, para movimentar com Pix, QR Code e
            cartão. Tudo que entra na conta vira ativo digital protegido pela blockchain.
          </p>
          <ul className="cpf-points">
            <li>
              <Wallet size={19} /> Pix, QR Code e cartão na mesma conta, acompanhando tudo na tela.
            </li>
            <li>
              <ShieldCheck size={19} /> Não é esconder dinheiro: privacidade não é crime, é direito.
            </li>
            <li>
              <Clock3 size={19} /> Depois de abrir a conta, você completa a verificação em
              “Completar cadastro”, na tela inicial. A aprovação sai em até 48 horas úteis.
            </li>
          </ul>

          <div className="cpf-price">
            <div>
              <small>ATIVAÇÃO ACOMPANHADA · ATÉ 31/12/2026</small>
              <strong>R$ 54</strong>
            </div>
            <p className="cpf-after">
              Em <b>01/01/2027</b> a ativação dobra para <b>R$ 108</b>.
              <br />
              Quem entra agora paga metade pelo mesmo caminho.
              <br />
              Mesmo valor para <b>pessoa física e jurídica</b>.
            </p>
          </div>
        </section>


        <figure className="cpf-video">
          <div className="cpf-video-frame">
            <iframe
              src="https://www.youtube-nocookie.com/embed/ndG5t4MyxGI?rel=0"
              title="Vídeo de apresentação da conta em blockchain da Cadach"
              loading="lazy"
              allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
          <figcaption>Assista antes de ativar: como a conta funciona, em poucos minutos.</figcaption>
        </figure>

        <section className="cpf-about" aria-label="O que é uma conta em blockchain">
          <h2>O que é uma conta em blockchain</h2>
          <p>
            É uma conta numa plataforma tecnológica de pagamentos digitais, criada para conectar
            pessoas, empresas, participantes, bancos, ativos digitais, stablecoins e estruturas
            locais dentro de uma mesma lógica de operação. Na prática, a ideia é tirar o ativo
            digital do campo da teoria e colocá-lo para trabalhar no dia a dia: receber, converter,
            pagar e circular valor com registro e acompanhamento na tela.
          </p>
          <div className="cpf-pillars">
            <article>
              <b>CONEXÃO</b>
              <p>Usuários e empresas ligados a bancos, parceiros e estruturas locais numa plataforma só.</p>
            </article>
            <article>
              <b>OPERAÇÃO</b>
              <p>Pix, QR Code, cartão e ativos digitais conversando na mesma conta, sem improviso.</p>
            </article>
            <article>
              <b>CIRCULAÇÃO</b>
              <p>Tudo que entra na conta vira ativo digital protegido pela blockchain, e se move com histórico. A declaração fica por conta do cliente, não da conta nem da estrutura.</p>
            </article>
          </div>
          <p>
            Não é atalho para fugir de imposto, fiscalização ou bloqueio — nenhuma conta séria
            promete isso. É controle, alternativa e organização para você não depender de uma
            estrutura só enquanto a regra do Pix e a tributação mudam.
          </p>
        </section>

        {!promoActive ? (

          <section className="cpf-ended">
            <h2>Promoção encerrada</h2>
            <p>
              O valor promocional de R$ 54 valeu até 31/12/2026. A partir de 01/01/2027, a
              ativação acompanhada da conta em blockchain, para pessoa física ou jurídica, é R$ 108. Fale com a Cadach para
              receber as instruções atualizadas — não pague pelo QR Code antigo.
            </p>
            <p>
              <a
                className="c-btn c-btn-primary c-btn-lg"
                href={`mailto:cadach.defi@gmail.com?subject=${encodeURIComponent("Quero ativar a conta em blockchain")}&body=${encodeURIComponent("Olá, equipe Cadach. Quero ativar a conta em blockchain. Pode me passar as instruções?")}`}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle size={17} /> Falar com a Cadach
              </a>
            </p>
          </section>
        ) : step === "form" ? (
          <section ref={cardRef} className="cpf-card" aria-label="Pré-cadastro" style={{ scrollMarginTop: 16 }}>
            <h2>Primeiro, seu pré-cadastro</h2>
            <p>
              Preencha nome, e-mail e telefone. Na tela seguinte aparece o Pix de R$ 54,00. Com o
              pagamento confirmado, você recebe por e-mail o link para abrir sua conta.
            </p>
            <form className="c-form-body cpf-form" onSubmit={submit}>
              <div>
                <span style={{ display: "block", marginBottom: 10, fontWeight: 700, color: "var(--c-navy)" }}>
                  A conta é para
                </span>
                <div className="cpf-type" role="group" aria-label="Tipo de conta">
                  <button type="button" aria-pressed={accountType === "PF"} onClick={() => setAccountType("PF")}>
                    Pessoa física
                  </button>
                  <button type="button" aria-pressed={accountType === "PJ"} onClick={() => setAccountType("PJ")}>
                    Pessoa jurídica
                  </button>
                </div>
                <p style={{ margin: "10px 0 0", color: "var(--c-muted)", fontSize: 13.5, lineHeight: 1.55 }}>
                  Mesmo valor promocional para PF e PJ: R$ 54 até 31/12/2026. Depois, R$ 108.
                </p>
              </div>
              <label>
                Nome completo
                <input
                  value={name}
                  onChange={event => setName(event.target.value)}
                  placeholder="Seu nome completo"
                  autoComplete="name"
                  required
                />
              </label>
              {accountType === "PJ" && (
                <label>
                  Empresa <em>(nome da pessoa jurídica)</em>
                  <input
                    value={company}
                    onChange={event => setCompany(event.target.value)}
                    placeholder="Nome da empresa"
                    autoComplete="organization"
                  />
                </label>
              )}
              <label>
                E-mail <em>(é nele que chega o link da conta)</em>
                <input
                  type="email"
                  value={email}
                  onChange={event => setEmail(event.target.value)}
                  placeholder="voce@email.com"
                  autoComplete="email"
                  required
                />
              </label>
              <label>
                Telefone / WhatsApp com DDD
                <input
                  type="tel"
                  value={phone}
                  onChange={event => setPhone(event.target.value)}
                  placeholder="(00) 00000-0000"
                  autoComplete="tel"
                  required
                />
              </label>
              <label className="cpf-check">
                <input
                  type="checkbox"
                  checked={accepted}
                  onChange={event => setAccepted(event.target.checked)}
                />
                <span>
                  Autorizo a Cadach a usar meus dados para enviar as instruções de ativação e o
                  link de abertura da conta, conforme a LGPD. Sei que a ativação promocional é de
                  R$ 54 até 31/12/2026, para pessoa física ou jurídica, que depois o valor é
                  R$ 108 e que a abertura da conta depende de aprovação do provedor, em até 48
                  horas úteis após a verificação. Sei também que os R$ 54 são pela ativação
                  acompanhada, que a Cadach me auxilia até a aprovação da verificação e que, por
                  esse motivo, não há devolução do valor da ativação.
                </span>
              </label>
              <button className="c-btn c-btn-primary c-btn-full" type="submit" disabled={leadMutation.isPending}>
                {leadMutation.isPending ? "Registrando…" : "Quero ativar por R$ 54"}
                <ArrowRight size={16} />
              </button>
            </form>
            <div className="cpf-policy" role="note">
              <b>Sem letra miúda:</b> os R$ 54 são a taxa da ativação acompanhada. A Cadach auxilia
              você até a aprovação da verificação, que leva até 48 horas úteis. Por esse motivo,{" "}
              <b>não há devolução do valor da ativação</b>. Dúvida antes de pagar? Suporte:{" "}
              <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
            </div>

            <ol className="cpf-steps">
              <li>
                <div>
                  <b>Pré-cadastro</b>
                  <span>Nome, e-mail e telefone, em menos de um minuto.</span>
                </div>
              </li>
              <li>
                <div>
                  <b>Pagamento no Pix</b>
                  <span>R$ 54,00 no QR Code da tela seguinte. Depois é só apertar “Já paguei”, sem enviar comprovante.</span>
                </div>
              </li>
              <li>
                <div>
                  <b>Link por e-mail</b>
                  <span>
                    Confirmado o pagamento, chega no seu e-mail o link para abrir a conta. O
                    e-mail de suporte é {SUPPORT_EMAIL}: travou, responde ali.
                  </span>
                </div>
              </li>
              <li>
                <div>
                  <b>Verificação em até 48h úteis</b>
                  <span>
                    Abriu a conta, já completa a verificação em “Completar cadastro”, na tela
                    inicial. A aprovação sai em até 48 horas úteis.
                  </span>
                </div>
              </li>
            </ol>
          </section>
        ) : step === "done" ? (
          <section ref={cardRef} className="cpf-card" aria-label="Aviso registrado" style={{ textAlign: "center", scrollMarginTop: 16 }}>
            <h2>Obrigado! Entraremos em contato.</h2>
            <p className="cpf-support">
              Suporte da Cadach: <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
            </p>
          </section>
        ) : (
          <section ref={cardRef} className="cpf-card" aria-label="Pagamento via Pix" style={{ scrollMarginTop: 16 }}>
            <h2>Agora, o Pix de R$ 54,00</h2>
            <p>
              Pré-cadastro registrado para <b>{name.trim()}</b>. Pague com o mesmo nome do
              cadastro, se possível. Depois aperte o botão “Já paguei”: não precisa enviar
              comprovante.
            </p>

            <div className="cpf-alert" role="note">
              <Landmark size={18} style={{ verticalAlign: "-3px", marginRight: 7 }} />
              No seu banco, o recebedor aparece como <b>Capital Global Assets Ltd</b>, parceira da
              operação — não aparece Cadach nem Flávia. Confira o valor de <b>R$ 54,00</b> antes
              de confirmar o pagamento.
            </div>


            <div className="cpf-policy" role="note">
              <b>Antes de pagar:</b> os R$ 54 são pela ativação acompanhada da conta{" "}
              {accountType === "PF" ? "pessoa física" : "pessoa jurídica"}. A Cadach auxilia você
              até a aprovação da verificação, em até 48 horas úteis, e por esse motivo{" "}
              <b>não há devolução do valor da ativação</b>.
            </div>

            <figure className="cpf-qr">

              <img src="/pix-dex-conta-pf-54.svg" alt="QR Code Pix de R$ 54,00 para Capital Global Assets Ltd" />
              <figcaption>
                <QrCode size={15} style={{ verticalAlign: "-2px", marginRight: 6 }} />
                Aponte a câmera do seu banco ou use o Pix copia e cola abaixo.
              </figcaption>
            </figure>

            <button className="c-btn c-btn-outline c-btn-full cpf-copy" type="button" onClick={copyPix}>
              {copied ? <Check size={16} /> : <Copy size={16} />}
              {copied ? "Código Pix copiado" : "Copiar código Pix"}
            </button>
            <p className="cpf-pix-text">{PIX_COPIA_E_COLA}</p>

            <div className="cpf-code">
              <small>SEU CÓDIGO DE PRÉ-CADASTRO</small>
              <strong>{code}</strong>
            </div>

            <p style={{ marginTop: 22 }}>
              <button className="c-btn c-btn-primary c-btn-full" type="button" onClick={reportPaid} disabled={reportingPaid}>
                <Check size={17} /> {reportingPaid ? "Registrando…" : "Já paguei"}
              </button>
            </p>

            <ol className="cpf-steps">
              <li>
                <div>
                  <b>Aperte “Já paguei”</b>
                  <span>Não precisa enviar comprovante. Seu pré-cadastro fica aguardando conferência.</span>
                </div>
              </li>
              <li>
                <div>
                  <b>Confirmação em até 24 horas</b>
                  <span>Em até 24 horas, você recebe neste e-mail a confirmação e o link para abrir a sua conta.</span>
                </div>
              </li>
              <li>
                <div>
                  <b>Link no seu e-mail</b>
                  <span>
                    <Mail size={14} style={{ verticalAlign: "-2px", marginRight: 5 }} />
                    Você recebe em {email.trim()} a confirmação do pagamento e o link para abrir a
                    conta. O canal de suporte é {SUPPORT_EMAIL}: travou, responde ali.
                  </span>
                </div>
              </li>
              <li>
                <div>
                  <b>Complete a verificação</b>
                  <span>
                    Assim que abrir a conta, na tela inicial, toque em “Completar cadastro” e
                    termine a verificação. A aprovação sai em até 48 horas úteis.
                  </span>
                </div>
              </li>
            </ol>
          </section>
        )}

        <section className="cpf-faq" aria-label="Perguntas frequentes">
          <h2>Antes de pagar, sem letra miúda</h2>
          <article>
            <b>Isso é para fugir de imposto?</b>
            <p>
              Não. Conta em blockchain não apaga obrigação tributária. A proposta é controle e
              alternativa de movimentação. A declaração fica por conta do cliente, não da conta nem da estrutura. Quem promete sumir
              com imposto está vendendo problema.
            </p>
          </article>
          <article>
            <b>Quando recebo o link para abrir a conta?</b>
            <p>
              Em até 24 horas após você apertar “Já paguei”, por e-mail, depois da conferência do
              pagamento. O link não fica nesta página.
            </p>
          </article>
          <article>
            <b>A conta fica pronta na hora?</b>
            <p>
              O link é liberado após a confirmação do Pix. A conta, depois que você completa a
              verificação em “Completar cadastro”, passa por análise e a aprovação sai em até 48
              horas úteis, conforme o provedor.
            </p>
          </article>
          <article>
            <b>Por que o recebedor do Pix não é a Cadach?</b>
            <p>
              O Pix da ativação é emitido pela parceira da operação e aparece no seu banco como
              Capital Global Assets Ltd, de Curitiba, no valor fixo de R$ 54,00. Confira nome e
              valor antes de confirmar.
            </p>
          </article>
          <article>
            <b>Vale para pessoa jurídica também?</b>
            <p>
              Vale. Na promoção até 31/12/2026, a ativação acompanhada é R$ 54 tanto para pessoa
              física quanto para pessoa jurídica. A partir de 01/01/2027, dobra para R$ 108 nos
              dois casos.
            </p>
          </article>
          <article>
            <b>E se eu pagar e não for aprovado na verificação?</b>
            <p>
              A taxa de R$ 54 é pela ativação acompanhada: a Cadach auxilia você durante todo o
              processo, até a aprovação da verificação, que leva até 48 horas úteis. Por esse
              motivo, não há devolução do valor da ativação. Se travar em alguma etapa, o suporte
              é {SUPPORT_EMAIL}.
            </p>
          </article>
        </section>

        <p className="cpf-support">
          Suporte da Cadach: <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
        </p>

        <p className="cpf-legal">
          Cadach Consultoria DeFi. Suporte: {SUPPORT_EMAIL}. Ativação acompanhada de conta em blockchain para pessoa física ou jurídica:
          R$ 54 até 31/12/2026 e R$ 108 a partir de 01/01/2027. A abertura da conta depende de
          análise e aprovação do provedor, com verificação concluída pelo titular em “Completar
          cadastro” e prazo de aprovação de até 48 horas úteis após o envio. A taxa de ativação acompanhada não é devolvida, pois a Cadach auxilia o cliente até a aprovação da verificação. Conta em blockchain não
          elimina impostos, fiscalização ou obrigações declaratórias. Nunca compartilhe senha nem
          código de verificação com ninguém, nem com a Cadach. Seus dados de pré-cadastro são
          usados para as instruções de ativação e suporte, conforme a LGPD.
        </p>
      </div>
    </main>
  );
}
