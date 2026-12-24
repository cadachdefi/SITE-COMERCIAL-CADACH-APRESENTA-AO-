import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock3,
  EyeOff,
  Globe2,
  HandCoins,
  Instagram,
  Landmark,
  LockKeyhole,
  Mail,
  Menu,
  MessageCircle,
  PieChart,
  ReceiptText,
  ShieldCheck,
  TrendingUp,
  Wallet,
  X,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { frictionPains as pains } from "@/data/frictionPains";

type TriageState = { profile: string; pains: string[]; interests: string[]; name: string; company: string; phone: string; email: string; timing: string; notes: string };
const initialTriage: TriageState = { profile: "", pains: [], interests: [], name: "", company: "", phone: "", email: "", timing: "", notes: "" };
const interests = [
  { id: "defi", title: "DeFi sem custódia", icon: LockKeyhole },
  { id: "global-account", title: "Contas globais / IBAN / SWIFT", icon: Globe2 },
  { id: "credit", title: "Crédito Brasil / Paraguai", icon: Zap },
  { id: "leverage", title: "Alavancagem patrimonial", icon: ArrowUpRight },
  { id: "escrow", title: "Conta escrow", icon: ShieldCheck },
  { id: "caixa-tokenizado", title: "Caixa Tokenizado", icon: PieChart },
];

const partners = ["BIB Capital", "Capital Invest", "Divipay", "B&K PAY"];

const painCards = [
  { icon: ReceiptText, title: "Bitributação", copy: "A mesma receita tributada mais de uma vez no caminho até o caixa, sem uma rota desenhada para a operação." },
  { icon: Landmark, title: "Bloqueio de contas", copy: "Pagamento relevante retido por análise automática, sem prazo e sem interlocutor, com a operação esperando." },
  { icon: Wallet, title: "Limites transacionais", copy: "O volume cresceu e o limite ficou para trás. Cada pagamento vira exceção manual e pedido de autorização." },
  { icon: Globe2, title: "Operação global", copy: "Receber e pagar fora do Brasil com spread, tarifas e prazos que só aparecem depois que o dinheiro saiu." },
  { icon: HandCoins, title: "Carência de crédito", copy: "Patrimônio existe, mas o crédito chega caro, curto e sem desenho de garantia, prazo e carência." },
  { icon: EyeOff, title: "Investimentos às escuras", copy: "O capital entra e a visibilidade some: sem acompanhamento em tempo real de cada movimento." },
];

const products = [
  {
    code: "01",
    icon: TrendingUp,
    title: "Gestão de investimentos sem custódia",
    copy: "O dinheiro permanece na sua carteira. Você autoriza a Cadach a estruturar os investimentos, acompanha cada passo e recebe uma mensagem no app da carteira multissinatura a cada movimento, em tempo real.",
    points: ["Carteira e dinheiro sempre com você", "Multiassinatura e acompanhamento em tempo real", "Sem entregar a custódia a ninguém"],
  },
  {
    code: "02",
    icon: Globe2,
    title: "Contas protegidas por blockchain",
    copy: "Conta para receber e enviar por cripto, IBAN, SWIFT e reais. Tudo vira token, que pode ser usado para Pix no Brasil, pagamento por QR code e cartão cripto, com limites desenhados para o seu volume.",
    points: ["IBAN · SWIFT · Pix · QR code · cartão", "Estrutura pensada para reduzir bloqueios automáticos", "Operação documentada e declarada"],
  },
  {
    code: "03",
    icon: Zap,
    title: "Home Equity",
    copy: "Crédito com garantia de imóvel rural ou urbano, estruturado com fundos e bancos parceiros para capital de giro ou alavancagem do negócio, conforme análise do perfil e do projeto.",
    points: ["Taxas a partir de 0,8%", "Carência de até 24 meses", "Análise e liberação sujeitas a consulta e aprovação"],
  },
  {
    code: "04",
    icon: ShieldCheck,
    title: "Conta escrow",
    copy: "O dinheiro fica travado até a operação ser concluída. Os dois lados ganham uma camada objetiva de segurança e a confiança deixa de depender apenas da promessa.",
    points: ["Liquidação controlada", "Governança para os dois lados", "Ideal para negociações de valor relevante"],
  },
  {
    code: "05",
    icon: PieChart,
    title: "Caixa Tokenizado",
    copy: "O caixa que fica parado entre receber e pagar pode ser alocado em stablecoin e em tesouro americano tokenizado, sem custódia e com multiassinatura. Você acompanha em tempo real onde o caixa está.",
    points: ["Caixa em dólar digital, sem custódia", "Remuneração da Cadach sobre o rendimento, não sobre o principal", "Condições e mínimos caso a caso, sem retorno garantido"],
  },
];

const steps = [
  { code: "1", title: "Triagem estratégica", copy: "Você conta o perfil da operação, as fricções que vive hoje e o que quer estruturar. Leva cerca de três minutos." },
  { code: "2", title: "Estrutura sob medida", copy: "Desenhamos as camadas certas para o seu momento: contas, crédito, gestão ou caixa, com parceiros do ecossistema." },
  { code: "3", title: "Você no controle", copy: "A operação roda com autonomia, transparência e acompanhamento em tempo real. A custódia permanece sempre com o titular." },
];

function toggleValue(values: string[], value: string) { return values.includes(value) ? values.filter(item => item !== value) : [...values, value]; }

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) setMenuOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") setMenuOpen(false); };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);
  const [cookies, setCookies] = useState<string | null>(() => localStorage.getItem("cadach-cookies"));
  const decidirCookies = (valor: string) => { localStorage.setItem("cadach-cookies", valor); setCookies(valor); if (valor === "aceito") (window as any).__initApollo?.(); };
  const [triageOpen, setTriageOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [triage, setTriage] = useState<TriageState>(initialTriage);
  const leadMutation = trpc.leads.submit.useMutation();

  const summary = useMemo(() => ({
    profile: triage.profile || "não informado",
    pains: pains.filter(item => triage.pains.includes(item.id)).map(item => item.title).join(", ") || "a definir",
    interests: interests.filter(item => triage.interests.includes(item.id)).map(item => item.title).join(", ") || "a definir",
  }), [triage]);
  const whatsappLink = useMemo(() => `https://wa.me/5537999927589?text=${encodeURIComponent(`Olá, equipe Cadach. Concluí a triagem estratégica. Perfil: ${summary.profile}. Dores: ${summary.pains}. Soluções de interesse: ${summary.interests}. Meu nome: ${triage.name || "não informado"}. Empresa: ${triage.company || "não informada"}.`)}`, [summary, triage]);
  const update = <K extends keyof TriageState>(key: K, value: TriageState[K]) => setTriage(current => ({ ...current, [key]: value }));
  const openTriage = () => {
    setTriageOpen(true);
    setSubmitted(false);
    setStep(1);
    setMenuOpen(false);
  };
  const goNext = () => {
    if (step === 1 && !triage.profile) return toast.error("Escolha o perfil que representa sua operação.");
    if (step === 2 && !triage.pains.length) return toast.error("Selecione pelo menos uma fricção.");
    if (step === 3 && !triage.interests.length) return toast.error("Selecione uma estrutura de interesse.");
    setStep(current => Math.min(4, current + 1));
  };
  const submitTriage = async () => {
    if (!triage.name || triage.phone.length < 8) return toast.error("Informe nome e WhatsApp para concluir.");
    try { await leadMutation.mutateAsync({ ...triage, email: triage.email, company: triage.company, timing: triage.timing, notes: triage.notes }); } catch { /* WhatsApp handoff remains available. */ }
    setSubmitted(true); toast.success("Triagem registrada.");
  };

  return (
    <main className="c-site">
      <header className="c-header" ref={headerRef}>
        <div className="c-wrap c-header-inner">
          <a href="#topo" className="c-brand" aria-label="Cadach Consultoria DeFi">
            <img src="/cadach-logo-horizontal-gray.png" alt="Cadach Consultoria DeFi" />
            <span>CONSULTORIA DEFI</span>
          </a>
          <div className="c-header-ctas">
            <a className="c-btn c-btn-ghost c-wallet-btn" href="https://walletscan-2ctfccst.manus.space" target="_blank" rel="noreferrer">Análise de carteira</a>
            <a className="c-btn c-btn-outline c-account-btn" href="/conta-pf">Abertura de conta protegida</a>
            <button className="c-btn c-btn-primary c-triage-btn" onClick={openTriage}>Iniciar triagem</button>
            <button className="c-menu-btn" onClick={() => setMenuOpen(current => !current)} aria-label={menuOpen ? "Fechar menu" : "Abrir menu"} aria-expanded={menuOpen} aria-haspopup="true">
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
          <nav className={`c-nav ${menuOpen ? "open" : ""}`} aria-label="Navegação principal">
            <a className="c-nav-mobile-only" href="https://walletscan-2ctfccst.manus.space" target="_blank" rel="noreferrer" onClick={() => setMenuOpen(false)}>Análise de carteira</a>
            <button className="c-nav-mobile-only" onClick={openTriage}>Iniciar triagem</button>
            <a href="#produtos" onClick={() => setMenuOpen(false)}>Produtos</a>
            <a href="#como-funciona" onClick={() => setMenuOpen(false)}>Como funciona</a>
            <a href="#parceiros" onClick={() => setMenuOpen(false)}>Parceiros</a>
            <a href="https://cadach.manus.space/" target="_blank" rel="noreferrer" onClick={() => setMenuOpen(false)}>Área da equipe</a>
            <a href="#contato" onClick={() => setMenuOpen(false)}>Contato</a>
          </nav>
        </div>
      </header>

      <section id="topo" className="c-hero">
        <div className="c-wrap c-hero-grid">
          <div className="c-hero-copy">
            <span className="c-badge">CONSULTORIA DEFI · INFRAESTRUTURA FINANCEIRA PRIVADA</span>
            <h1>Sua empresa no controle do próprio dinheiro.</h1>
            <p>Movimentar sem bloqueio automático de banco, transformar imóvel em crédito e investir sem entregar a custódia a ninguém. Consultoria e estruturação para empresas que movimentam volume, do Brasil ao global.</p>
            <div className="c-hero-ctas">
              <button className="c-btn c-btn-primary c-btn-lg" onClick={openTriage}>Iniciar triagem estratégica <ArrowRight size={17} /></button>
              <a className="c-btn c-btn-outline c-btn-lg" href="https://wa.me/5537999927589" target="_blank" rel="noreferrer"><MessageCircle size={17} /> Falar no WhatsApp</a>
            </div>
            <div className="c-trust-line">
              <span><ShieldCheck size={15} /> Sem custódia dos ativos</span>
              <span><Globe2 size={15} /> IBAN · SWIFT · Pix · USDT</span>
              <span><LockKeyhole size={15} /> Operação documentada</span>
            </div>
          </div>

          <div className="c-media-card" aria-label="Vídeo com as possibilidades de estrutura financeira da Cadach">
            <div className="c-media-video">
              <video
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                poster="/videos/hero-possibilities.jpg"
                aria-label="Cenas ilustrativas de conta global, crédito com garantia, custódia multisig e caixa tokenizado"
              >
                <source src="/videos/hero-possibilities.mp4" type="video/mp4" />
              </video>
              <span className="c-media-tag"><ShieldCheck size={13} /> O QUE JÁ É POSSÍVEL</span>
            </div>
            <div className="c-media-body">
              <p className="c-media-title">Conta global, crédito e custódia no mesmo lugar.</p>
              <ul className="c-media-list">
                <li><Globe2 size={15} /> Pix · IBAN · SWIFT</li>
                <li><HandCoins size={15} /> Crédito com garantia</li>
                <li><LockKeyhole size={15} /> Custódia multisig</li>
                <li><PieChart size={15} /> Caixa tokenizado</li>
              </ul>
              <p className="c-media-note">Cenas ilustrativas. Sem promessa de retorno.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="parceiros" className="c-partners">
        <div className="c-wrap">
          <span>PARCEIROS DO ECOSSISTEMA</span>
          <div className="c-partner-list">
            {partners.map(partner => <b key={partner}>{partner}</b>)}
          </div>
        </div>
      </section>

      <section className="c-section">
        <div className="c-wrap">
          <span className="c-kicker">AS DORES</span>
          <h2>Quando a estrutura não acompanha, a operação paga a conta.</h2>
          <p className="c-lead">São fricções comuns em empresas que movimentam volume. A Cadach desenha a estrutura para cada uma delas, sem promessa de resultado e com análise caso a caso.</p>
          <div className="c-grid c-grid-3">
            {painCards.map(pain => {
              const Icon = pain.icon;
              return (
                <article className="c-card" key={pain.title}>
                  <span className="c-card-icon"><Icon size={20} /></span>
                  <h3>{pain.title}</h3>
                  <p>{pain.copy}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section id="produtos" className="c-section c-section-alt">
        <div className="c-wrap">
          <span className="c-kicker">PRODUTOS</span>
          <h2>Uma estrutura sob medida para o seu negócio.</h2>
          <p className="c-lead">Camadas que conversam entre si: contas, crédito, gestão e caixa, articuladas para a decisão financeira deixar de ser improviso.</p>
          <div className="c-products">
            {products.map(product => {
              const Icon = product.icon;
              return (
                <article className="c-product" key={product.code}>
                  <div className="c-product-head">
                    <span className="c-card-icon"><Icon size={22} /></span>
                    <span className="c-product-code">{product.code}</span>
                  </div>
                  <h3>{product.title}</h3>
                  <p>{product.copy}</p>
                  <ul>
                    {product.points.map(point => <li key={point}><Check size={15} /> {point}</li>)}
                  </ul>
                  <button className="c-link-btn" onClick={openTriage}>Estruturar isso para mim <ArrowRight size={15} /></button>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section id="como-funciona" className="c-section">
        <div className="c-wrap">
          <span className="c-kicker">COMO FUNCIONA</span>
          <h2>Do primeiro contato à operação, em três passos.</h2>
          <div className="c-grid c-grid-3 c-steps">
            {steps.map(stepItem => (
              <article className="c-step" key={stepItem.code}>
                <span className="c-step-code">{stepItem.code}</span>
                <h3>{stepItem.title}</h3>
                <p>{stepItem.copy}</p>
              </article>
            ))}
          </div>
          <div className="c-how-cta">
            <span><Clock3 size={15} /> Triagem em cerca de 3 minutos</span>
            <span><ShieldCheck size={15} /> Sem custódia dos ativos</span>
            <span><Globe2 size={15} /> Brasil + global</span>
          </div>
        </div>
      </section>

      <section className="c-section c-section-alt">
        <div className="c-wrap">
          <span className="c-kicker">PROVA SOCIAL</span>
          <h2>Quem já estrutura com a Cadach.</h2>
          <div className="c-grid c-grid-3">
            <article className="c-proof">
              <p>“Depoimento de cliente autorizado entra aqui.”</p>
              <small>EMPRESA · SETOR</small>
            </article>
            <article className="c-proof">
              <p>“Resultado autorizado, com contexto e data, entra aqui.”</p>
              <small>OPERAÇÃO · ANO</small>
            </article>
            <article className="c-proof">
              <p>“Print ou número autorizado entra aqui.”</p>
              <small>CASO · SEGMENTO</small>
            </article>
          </div>

          <div className="c-team">
            <span className="c-kicker">QUEM ESTRUTURA COM VOCÊ</span>
            <div className="c-team-grid">
              <article className="c-founder">
                <h3>Fabio Rosa</h3>
                <p>Especialista em Finanças Descentralizadas e mentor em DeFi, há mais de 8 anos no universo cripto. Ensino o que aplico, sem atalho e sem hype.</p>
              </article>
              <article className="c-founder">
                <h3>Flávia Adão</h3>
                <p>Consultora de estratégias DeFi não custodiais e soluções B2B. Você fala direto com quem desenha a estrutura, sem robô e sem intermediário: da triagem ao acompanhamento da operação, com a custódia sempre nas suas mãos.</p>
              </article>
            </div>
          </div>
        </div>
      </section>

      <section id="apresentacao" className="c-section c-video-section">
        <div className="c-wrap c-video-inner">
          <span className="c-kicker">APRESENTAÇÃO</span>
          <h2>A Cadach inteira em menos de 3 minutos</h2>
          <p className="c-lead">Dores, as cinco estruturas, como funciona e quem está por trás — num vídeo só. Depois dele, é só fazer a triagem ou chamar no WhatsApp.</p>
          <div className="c-video-frame">
            <video
              controls
              playsInline
              preload="none"
              poster="/videos/apresentacao-cadach.jpg"
              aria-label="Vídeo de apresentação da Cadach: dores, soluções, como funciona e equipe"
            >
              <source src="/videos/apresentacao-cadach.mp4" type="video/mp4" />
            </video>
          </div>
        </div>
      </section>

      <section id="contato" className="c-cta-final">
        <div className="c-wrap c-cta-inner">
          <h2>Seu negócio merece uma infraestrutura, não um improviso.</h2>
          <p>Vamos desenhar a estrutura certa para o próximo estágio do seu negócio? Faça a triagem estratégica ou chame direto no WhatsApp. Nossa equipe retorna em até 24 horas.</p>
          <div className="c-hero-ctas c-cta-center">
            <button className="c-btn c-btn-primary c-btn-lg" onClick={openTriage}>Iniciar triagem estratégica <ArrowRight size={17} /></button>
            <a className="c-btn c-btn-outline c-btn-lg" href="https://wa.me/5537999927589" target="_blank" rel="noreferrer"><MessageCircle size={17} /> Falar no WhatsApp</a>
          </div>
        </div>
      </section>

      <footer className="c-footer">
        <div className="c-wrap">
          <div className="c-footer-grid">
            <div>
              <a href="#topo" className="c-brand" aria-label="Cadach Consultoria DeFi">
                <img src="/cadach-logo-horizontal-gray.png" alt="Cadach Consultoria DeFi" />
                <span>CONSULTORIA DEFI</span>
              </a>
              <p>Infraestrutura financeira privada para empresas que movimentam volume, do Brasil ao global.</p>
            </div>
            <nav aria-label="Produtos">
              <b>Produtos</b>
              <a href="#produtos">Gestão sem custódia</a>
              <a href="#produtos">Contas protegidas</a>
              <a href="#produtos">Home Equity</a>
              <a href="#produtos">Conta escrow</a>
              <a href="#produtos">Caixa Tokenizado</a>
            </nav>
            <nav aria-label="Empresa">
              <b>Empresa</b>
              <a href="#como-funciona">Como funciona</a>
              <a href="#parceiros">Parceiros</a>
              <a href="https://walletscan-2ctfccst.manus.space" target="_blank" rel="noreferrer">Análise de carteira</a>
              <a href="https://cadach.manus.space/" target="_blank" rel="noreferrer">Área da equipe</a>
            </nav>
            <div className="c-footer-contact">
              <b>Contato</b>
              <a href="mailto:contato@cadach.com.br"><Mail size={15} /> contato@cadach.com.br</a>
              <a href="https://www.instagram.com/cadach.defi/" target="_blank" rel="noreferrer"><Instagram size={15} /> @cadach.defi</a>
              <a href="https://wa.me/5537999927589" target="_blank" rel="noreferrer"><MessageCircle size={15} /> WhatsApp</a>
            </div>
          </div>
          <p className="c-disclaimer">Privacidade e cookies: este site usa cookies e ferramentas de análise de visitantes para entender quais empresas acessam nossas páginas e melhorar a experiência. Ao continuar navegando e aceitar os cookies, você concorda com esse uso, conforme a LGPD (Lei nº 13.709/2018). Você pode bloquear ou apagar os cookies nas configurações do seu navegador. Dúvidas sobre seus dados: contato@cadach.com.br.</p>
          <p className="c-disclaimer">A Cadach atua como consultoria e estruturação de operações. As informações desta página são institucionais e não constituem recomendação financeira individual, promessa de retorno ou garantia de aprovação de crédito. Condições, taxas, prazos e elegibilidade são avaliados caso a caso, sob consulta. A custódia dos recursos permanece sempre com o titular.</p>
          <div className="c-footer-bottom">
            <span>© CADACH / 2026</span>
            <span>CADACH CONSULTORIA LTDA · CNPJ 56.419.169/0001-35</span>
          </div>
        </div>
      </footer>

            {cookies === null && (
        <div className="c-cookie-banner" role="dialog" aria-label="Aviso de cookies">
          <p>Usamos cookies e análise de visitantes para melhorar sua experiência e entender quais empresas acessam o site, conforme a LGPD.</p>
          <div>
            <button className="c-btn c-btn-ghost" onClick={() => decidirCookies("recusado")}>Recusar</button>
            <button className="c-btn c-btn-primary" onClick={() => decidirCookies("aceito")}>Aceitar cookies</button>
          </div>
        </div>
      )}
      <a className="c-floating-whatsapp" href="https://wa.me/5537999927589" target="_blank" rel="noreferrer" aria-label="Falar com a Cadach pelo WhatsApp"><MessageCircle size={24} /></a>

      {triageOpen && (
        <div className="c-modal" role="dialog" aria-modal="true" aria-label="Triagem estratégica">
          <div className="c-modal-backdrop" onClick={() => setTriageOpen(false)} />
          <div className="c-modal-card">
            <div className="c-modal-head">
              <div>
                <span className="c-kicker">CADACH / TRIAGEM PRIVADA</span>
                <h3>{submitted ? "Seu próximo movimento" : `Etapa 0${step} / 04`}</h3>
              </div>
              <button onClick={() => setTriageOpen(false)} aria-label="Fechar"><X size={18} /></button>
            </div>
            {!submitted && <div className="c-modal-progress"><span style={{ width: `${step * 25}%` }} /></div>}
            {!submitted && (
              <>
                {step === 1 && (
                  <div className="c-modal-body">
                    <p>Qual contexto representa melhor sua operação?</p>
                    <div className="c-modal-options">
                      {[{ id: "empresa", title: "Empresa", copy: "Operação, tesouraria ou expansão." }, { id: "investidor", title: "Investidor", copy: "Patrimônio, liquidez ou alocação." }, { id: "ambos", title: "Empresa e patrimônio", copy: "Os dois lados conectados." }].map(item => (
                        <button className={triage.profile === item.id ? "selected" : ""} onClick={() => update("profile", item.id)} key={item.id}>
                          <i>{triage.profile === item.id && <Check size={12} />}</i>
                          <span><b>{item.title}</b><small>{item.copy}</small></span>
                          <ArrowUpRight size={14} />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {step === 2 && (
                  <div className="c-modal-body">
                    <p>Onde está a maior fricção?</p>
                    <div className="c-modal-options c-compact">
                      {pains.map(item => (
                        <button className={triage.pains.includes(item.id) ? "selected" : ""} onClick={() => update("pains", toggleValue(triage.pains, item.id))} key={item.id}>
                          <i>{triage.pains.includes(item.id) && <Check size={12} />}</i>
                          <b>{item.title}</b>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {step === 3 && (
                  <div className="c-modal-body">
                    <p>O que você quer estruturar?</p>
                    <div className="c-modal-options c-compact">
                      {interests.map(item => {
                        const Icon = item.icon;
                        return (
                          <button className={triage.interests.includes(item.id) ? "selected" : ""} onClick={() => update("interests", toggleValue(triage.interests, item.id))} key={item.id}>
                            <Icon size={15} />
                            <b>{item.title}</b>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
                {step === 4 && (
                  <div className="c-modal-body c-form-body">
                    <p>Como podemos continuar?</p>
                    <label>Nome<input value={triage.name} onChange={event => update("name", event.target.value)} placeholder="Seu nome" /></label>
                    <label>WhatsApp<input value={triage.phone} onChange={event => update("phone", event.target.value)} placeholder="(00) 00000-0000" /></label>
                    <label>Empresa <em>opcional</em><input value={triage.company} onChange={event => update("company", event.target.value)} placeholder="Nome da empresa" /></label>
                    <label>E-mail <em>opcional</em><input value={triage.email} onChange={event => update("email", event.target.value)} placeholder="voce@empresa.com" /></label>
                    <p className="c-form-privacy">Seus dados são usados para avaliar esta triagem e retornar o contato, e ficam registrados no CRM da Cadach. O tratamento segue a LGPD.</p>
                  </div>
                )}
                <div className="c-modal-actions">
                  {step > 1 && <button className="c-btn c-btn-outline" onClick={() => setStep(current => current - 1)}>Voltar</button>}
                  <button className="c-btn c-btn-primary" onClick={step < 4 ? goNext : submitTriage} disabled={leadMutation.isPending}>
                    {step < 4 ? <>Continuar <ArrowRight size={15} /></> : <>{leadMutation.isPending ? "Registrando" : "Ver meu resumo"} <ArrowUpRight size={15} /></>}
                  </button>
                </div>
              </>
            )}
            {submitted && (
              <div className="c-modal-result">
                <div className="c-result-icon"><Check size={20} /></div>
                <p>Seu ponto de partida está pronto.</p>
                <div className="c-summary-lines">
                  <span><b>Perfil</b>{summary.profile}</span>
                  <span><b>Fricções</b>{summary.pains}</span>
                  <span><b>Interesses</b>{summary.interests}</span>
                </div>
                <a href={whatsappLink} target="_blank" rel="noreferrer" className="c-btn c-btn-primary c-btn-full"><MessageCircle size={15} /> Abrir WhatsApp com resumo</a>
                <button className="c-link-btn c-center" onClick={() => { setSubmitted(false); setTriage(initialTriage); setStep(1); }}>Refazer triagem</button>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
