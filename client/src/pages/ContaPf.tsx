import { ArrowRight, Check, Handshake, ShieldCheck, Wallet } from "lucide-react";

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
.cpf-legal { margin-top: 36px; color: var(--c-muted); font-size: 12.5px; line-height: 1.7; }
`;

export default function ContaPf() {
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
              <small>ABERTURA ASSESSORADA ACOMPANHADA</small>
              <strong>R$ 129</strong>
            </div>
            <p className="cpf-after">
              Pagamento único de <b>R$ 129,00</b>.
              <br />
              Abertura acompanhada do início ao fim.
            </p>
          </div>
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

          <p style={{ marginTop: 26 }}>
            <a
              className="c-btn c-btn-primary c-btn-full"
              href={PAYMENT_LINK}
              target="_blank"
              rel="noreferrer"
            >
              Quero minha conta assessorada — R$ 129 <ArrowRight size={16} />
            </a>
          </p>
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
