import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronDown, Clock3, Globe2, Instagram, LockKeyhole, Mail, Menu, MessageCircle, ShieldCheck, Sparkles, X, Zap } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

type TriageState = { profile: string; pains: string[]; interests: string[]; name: string; company: string; phone: string; email: string; timing: string; notes: string };
const initialTriage: TriageState = { profile: "", pains: [], interests: [], name: "", company: "", phone: "", email: "", timing: "", notes: "" };
const pains = [
  { id: "bitributacao", title: "Bitributação", caption: "R$ 50 ESCORREM", video: "/videos/pain-bitributacao.mp4", copy: "Uma venda atravessada por descontos sucessivos antes de chegar ao caixa." },
  { id: "bloqueio", title: "Bloqueio de contas", caption: "30 DIAS RETIDOS", video: "/videos/pain-bloqueio.mp4", copy: "Um pagamento relevante retido por dias quando a operação precisa avançar." },
  { id: "limites", title: "Limite transacional", caption: "LIMITE ATINGIDO", video: "/videos/pain-limites.mp4", copy: "A estrutura atual não acompanha o volume real do negócio." },
  { id: "global", title: "Transação internacional", caption: "−10% · −8%", video: "/videos/pain-global.mp4", copy: "Rotas globais lentas, caras e sujeitas a descontos no caminho." },
  { id: "credito", title: "Carência de crédito", caption: "CRÉDITO EM ANÁLISE", video: "/videos/pain-credito.mp4", copy: "Capital disponível, mas sem desenho competitivo para o projeto." },
  { id: "escuro", title: "Investimentos às escuras", caption: "+0,5% AO MÊS", video: "/videos/pain-escuro.mp4", copy: "Quando o capital entra, a porta fecha e a visibilidade desaparece." },
];
const interests = [
  { id: "defi", title: "DeFi sem custódia", icon: LockKeyhole },
  { id: "global-account", title: "Contas globais / IBAN / SWIFT", icon: Globe2 },
  { id: "credit", title: "Crédito Brasil / Paraguai", icon: Zap },
  { id: "leverage", title: "Alavancagem patrimonial", icon: ArrowUpRight },
  { id: "escrow", title: "Conta escrow", icon: ShieldCheck },
];
const chapters = ["A ponte", "Tradicional", "A estrutura", "O movimento", "O próximo passo"];
const layerDetails = {
  "01": { title: "Gestão de investimentos sem custódia", body: "O dinheiro permanece na sua carteira. Você autoriza a Cadach a estruturar os investimentos, acompanha cada passo e recebe uma mensagem no app da carteira multissinatura a cada movimento, em tempo real." },
  "02": { title: "Rotas globais para operar sem fricção", body: "Seu pagamento em Pix se transforma em BRT, que pode ser convertido na sua conta para USDT ou USDC e enviado para qualquer lugar do mundo na velocidade de um Pix. Para receber em euro e dólar, sua conta pode contar com IBAN, SWIFT, limites altos e estrutura desenhada para reduzir bloqueios." },
  "03": { title: "HOME EQUITY", body: "Precisa de capital de giro ou quer alavancar seus negócios? O HOME EQUITY utiliza o patrimônio como garantia para estruturar crédito sob medida, com taxas a partir de 0,8% e carência de até 24 meses, conforme análise. Atuamos em parceria com fundos e bancos para buscar as melhores condições para o seu projeto e o momento da sua operação. A análise e a liberação do crédito estão sujeitas à consulta e aprovação." },
  "04": { title: "Conta escrow para proteger a negociação", body: "O dinheiro fica travado até a operação ser concluída. Assim, os dois lados têm uma camada objetiva de segurança e a confiança deixa de depender apenas da promessa." },
};
const stars = Array.from({ length: 42 }, (_, index) => ({ left: `${(index * 37) % 100}%`, top: `${(index * 61) % 86}%`, delay: `${(index % 7) * .6}s`, size: index % 5 === 0 ? 2 : 1 }));
const clockZones = [
  { label: "Brasil · São Paulo", timeZone: "America/Sao_Paulo" },
  { label: "Paraguai · Assunção", timeZone: "America/Asuncion" },
  { label: "EUA · Nova York", timeZone: "America/New_York" },
  { label: "Inglaterra · Londres", timeZone: "Europe/London" },
  { label: "China · Xangai", timeZone: "Asia/Shanghai" },
];

function getClockTimes() {
  return clockZones.map(zone => ({ ...zone, time: new Intl.DateTimeFormat("pt-BR", { timeZone: zone.timeZone, hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date()) }));
}

function toggleValue(values: string[], value: string) { return values.includes(value) ? values.filter(item => item !== value) : [...values, value]; }
function scrollToChapter(index: number) { document.getElementById(`chapter-${index}`)?.scrollIntoView({ behavior: "smooth" }); }

export default function Home() {
  const [active, setActive] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [triageOpen, setTriageOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [triage, setTriage] = useState<TriageState>(initialTriage);
  const [activePain, setActivePain] = useState("bitributacao");
  const [clockTimes, setClockTimes] = useState(getClockTimes);
  const [activeLayer, setActiveLayer] = useState("01");
  const leadMutation = trpc.leads.submit.useMutation();
  const stageRef = useRef<HTMLElement | null>(null);
  const sceneRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  const [reducedMotion] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    const root = stageRef.current;
    if (!root) return;
    const sections = Array.from(root.querySelectorAll<HTMLElement>(".chapter"));
    const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) setActive(Number(entry.target.getAttribute("data-chapter") || 0)); }), { root, threshold: .62 });
    sections.forEach(section => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => setClockTimes(getClockTimes()), 30000);
    return () => window.clearInterval(interval);
  }, []);

  // Reproduz somente a cena da fricção selecionada, e apenas com a Etapa 2 na tela.
  useEffect(() => {
    pains.forEach(pain => {
      const scene = sceneRefs.current[pain.id];
      if (!scene) return;
      if (pain.id === activePain && active === 1 && !reducedMotion) {
        scene.currentTime = 0;
        scene.play().catch(() => undefined);
      } else {
        scene.pause();
      }
    });
  }, [activePain, active, reducedMotion]);

  // Alterna as dores automaticamente ao fim de cada ciclo de vídeo.
  useEffect(() => {
    if (active !== 1 || reducedMotion) return;
    const timer = window.setTimeout(() => {
      setActivePain(current => pains[(pains.findIndex(pain => pain.id === current) + 1) % pains.length].id);
    }, 6500);
    return () => window.clearTimeout(timer);
  }, [active, activePain, reducedMotion]);

  const summary = useMemo(() => ({
    profile: triage.profile || "não informado",
    pains: pains.filter(item => triage.pains.includes(item.id)).map(item => item.title).join(", ") || "a definir",
    interests: interests.filter(item => triage.interests.includes(item.id)).map(item => item.title).join(", ") || "a definir",
  }), [triage]);
  const activePainData = pains.find(item => item.id === activePain) ?? pains[0];
  const whatsappLink = useMemo(() => `https://wa.me/?text=${encodeURIComponent(`Olá, equipe Cadach. Concluí a triagem estratégica. Perfil: ${summary.profile}. Dores: ${summary.pains}. Soluções de interesse: ${summary.interests}. Meu nome: ${triage.name || "não informado"}. Empresa: ${triage.company || "não informada"}.`)}`, [summary, triage]);
  const update = <K extends keyof TriageState>(key: K, value: TriageState[K]) => setTriage(current => ({ ...current, [key]: value }));
  const openTriage = () => { setTriageOpen(true); setSubmitted(false); setStep(1); };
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

  return <main className="immersive-site">
    <div className="space-field" aria-hidden="true">{stars.map((star, index) => <i key={index} style={{ left: star.left, top: star.top, animationDelay: star.delay, width: star.size, height: star.size }} />)}</div>
    <header className="immersive-header">
      <a href="#chapter-0" className="immersive-brand"><img src="/CADACH01.png" alt="Cadach Consultoria DeFi" /><span>CONSULTORIA DEFI</span></a>
      <div className="chapter-status"><span>CADACH / INFRAESTRUTURA FINANCEIRA PRIVADA</span><strong>0{active + 1} <b>/</b> 05</strong></div>
      <button className="immersive-menu" onClick={() => { setMenuOpen(current => !current); setContactOpen(false); }} aria-label={menuOpen ? "Fechar menu" : "Abrir menu"} aria-expanded={menuOpen}>{menuOpen ? <X size={19} /> : <Menu size={19} />}</button>
      <nav className={`chapter-menu ${menuOpen ? "open" : ""}`}>
        <div className="menu-utility">
          <a href="https://app.apollo.io/" target="_blank" rel="noreferrer"><ArrowUpRight size={14} /><span>Área da equipe</span></a>
          <button onClick={() => setContactOpen(current => !current)} aria-expanded={contactOpen}><MessageCircle size={14} /><span>Contatos</span><ChevronDown size={13} className={contactOpen ? "rotated" : ""} /></button>
          {contactOpen && <div className="menu-contacts"><a href="mailto:contato@cadach.com.br"><Mail size={14} /> contato@cadach.com.br</a><a href="https://www.instagram.com/cadach.defi/" target="_blank" rel="noreferrer"><Instagram size={14} /> @cadach.defi</a><a href="https://wa.me/5537999927589" target="_blank" rel="noreferrer"><MessageCircle size={14} /> WhatsApp</a></div>}
        </div>
        <span className="menu-divider" />
        {chapters.map((chapter, index) => <button key={chapter} className={active === index ? "active" : ""} onClick={() => { scrollToChapter(index); setMenuOpen(false); setContactOpen(false); }}><span>0{index + 1}</span>{chapter}</button>)}
      </nav>
    </header>
    <div className="chapter-progress" aria-hidden="true"><span style={{ width: `${((active + 1) / chapters.length) * 100}%` }} /></div>

    <section ref={stageRef} className="chapter-stage" aria-label="Apresentação Cadach">
      <article id="chapter-0" data-chapter="0" className="chapter chapter-hero">
        <div className="chapter-inner two-col">
          <div className="chapter-copy hero-copy-new"><div className="micro-label"><span /> CADACH / INFRAESTRUTURA FINANCEIRA PRIVADA</div><h1>A estrutura que<br /><span>conecta</span> mundos.</h1><p>Do capital à operação. Do Brasil ao global. A Cadach organiza o caminho quando o sistema convencional já não acompanha a sua realidade.</p><button className="chapter-cta" onClick={openTriage}>Explorar sua estrutura <ArrowDown size={16} /></button></div>
          <div className="hero-object"><div className="object-halo halo-one" /><div className="object-halo halo-two" /><img className="hero-logo-original" src="/CADACH01.png" alt="Cadach Consultoria DeFi" /></div>
        </div>
        <div className="bottom-prompt"><span>DESÇA PARA EXPLORAR</span><ArrowDown size={15} /></div>
      </article>

      <article id="chapter-1" data-chapter="1" className="chapter chapter-friction">
        <div className="chapter-inner two-col align-center"><div className="chapter-copy"><div className="chapter-kicker">ETAPA 02 / TRADICIONAL</div><h2>Quando o dinheiro<br />encontra <span>barreiras.</span></h2><p>Selecione uma fricção e veja como ela aparece na operação tradicional. Depois, a Cadach desenha uma rota mais clara para o próximo movimento.</p><button className="text-cta" onClick={openTriage}>Mapear minha fricção <ArrowRight size={15} /></button></div><div className="friction-screen"><div className="screen-top"><span>OPERAÇÃO / SITUAÇÃO</span><b>EXIGE ANÁLISE</b></div><div className="friction-scene-panel" role="img" aria-label={`Cena da fricção: ${activePainData.title}`}>
              {pains.map(pain => <video key={pain.id} ref={element => { sceneRefs.current[pain.id] = element; }} className={`scene-video ${activePain === pain.id ? "active" : ""}`} src={pain.video} muted loop playsInline preload="metadata" aria-hidden="true" />)}
              <span className="scene-caption">{activePainData.caption}</span>
              <span key={activePain} className="scene-progress" aria-hidden="true" />
            </div><div className="screen-title"><span>fricção selecionada</span><strong>{activePainData.title}</strong></div><div className="screen-bars">{pains.map((pain, index) => <button className={`pain-select ${activePain === pain.id ? "active" : ""}`} onClick={() => setActivePain(pain.id)} key={pain.id}><span>{pain.title}</span><i style={{ width: `${28 + index * 11}%` }} /></button>)}</div><div className="screen-foot"><span>BR</span><span>GLOBAL</span><small>— reprodução automática · clique para trocar</small></div></div></div>
      </article>

      <article id="chapter-2" data-chapter="2" className="chapter chapter-structure">
        <div className="chapter-inner"><div className="chapter-kicker">ETAPA 03 / A ESTRUTURA</div><h2>Escolha uma estrutura<br /><span>sob medida</span> para seu negócio.</h2><p className="chapter-intro">A Cadach articula camadas para que a decisão financeira deixe de ser um improviso e passe a funcionar como infraestrutura.</p><div className="layers"><div className="layer-line" />{[{ code: "01", title: "GESTÃO DE INVESTIMENTOS", copy: "Sua custódia", icon: LockKeyhole }, { code: "02", title: "CONTAS BLINDADAS", copy: <>IBAN · SWIFT · contas globais<br />Cripto · swap</>, icon: Globe2 }, { code: "03", title: "HOME EQUITY", copy: <>Taxas a partir de 0,8%<br />Carência de até 24 meses</>, icon: Zap }, { code: "04", title: "CONTA ESCROW", copy: "Governança · liquidação controlada", icon: ShieldCheck }].map(item => { const Icon = item.icon; return <div className={`layer-card ${activeLayer === item.code ? "selected" : ""}`} key={item.code} role="button" tabIndex={0} onClick={() => setActiveLayer(item.code)} onKeyDown={event => { if (event.key === "Enter" || event.key === " ") setActiveLayer(item.code); }}><span className="layer-code">{item.code}</span><Icon size={17} /><div><b>{item.title}</b><small>{item.copy}</small></div><ArrowUpRight size={15} /></div>; })}</div><div className="layer-detail"><span className="layer-detail-label">ESTRUTURA SELECIONADA</span><h3>{layerDetails[activeLayer as keyof typeof layerDetails].title}</h3><p>{layerDetails[activeLayer as keyof typeof layerDetails].body}</p></div></div>
      </article>

      <article id="chapter-3" data-chapter="3" className="chapter chapter-movement">
        <div className="chapter-inner two-col align-center"><div className="movement-map"><div className="movement-film"><video src="/global-connected-globe.mp4" autoPlay loop muted playsInline preload="auto" aria-label="Celular conectado ao mundo e globo blockchain girando" /></div><div className="map-grid" /><div className="map-node node-br"><span>BR</span><i /></div><div className="map-node node-global"><span>WORLD</span><i /></div><svg viewBox="0 0 600 420" aria-hidden="true"><path d="M115 225 C190 90, 287 350, 465 148" /><path d="M115 225 C245 245, 300 120, 465 148" /></svg><div className="map-coordinates">23° 33' S<br />46° 38' W</div></div><div className="chapter-copy"><div className="chapter-kicker">ETAPA 04 / O MOVIMENTO</div><h2>Capital em<br /><span>movimento.</span><br />Com clareza.</h2><p>Uma operação mais fluida nasce quando contas, crédito, estratégia patrimonial e governança conversam entre si.</p><div className="time-strip">{clockTimes.map(zone => <span key={zone.timeZone}>{zone.label}<b>{zone.time}</b></span>)}</div></div></div>
      </article>

      <article id="chapter-4" data-chapter="4" className="chapter chapter-next"><div className="chapter-inner next-inner"><div className="chapter-kicker">ETAPA 05 / O PRÓXIMO PASSO</div><h2>Seu negócio merece<br /><span>uma infraestrutura à altura dos seus objetivos.</span></h2><div className="cta-message"><p><strong>Seu negócio merece uma infraestrutura, não um improviso.</strong></p><p>A Cadach vai além da consultoria tradicional. Desenvolvemos e estruturamos ecossistemas financeiros sob medida, alinhados às necessidades de cada negócio, conectando operações, capital e soluções estratégicas às oportunidades do mercado global.</p><p>Somos a ponte entre o seu negócio e uma infraestrutura financeira sem fronteiras, com autonomia, transparência e controle. <strong>A custódia dos recursos permanece sempre sob responsabilidade do próprio titular.</strong></p><p>Vamos desenhar a estrutura certa para o próximo estágio do seu negócio?</p><p><strong>Entre em contato com a Cadach.</strong><br />Nossa equipe retornará em até 24 horas.</p></div><button className="chapter-cta bright" onClick={openTriage}>Iniciar triagem estratégica <ArrowRight size={16} /></button><div className="next-foot"><span><ShieldCheck size={14} /> SEM CUSTÓDIA DOS ATIVOS</span><span><Clock3 size={14} /> 03 MINUTOS</span><span><Globe2 size={14} /> BRASIL + GLOBAL</span></div><div className="partner-block"><span className="partner-label">PARCEIROS DO ECOSSISTEMA</span><div className="partner-list"><b>BIB Capital</b><b>Capital Invest</b><b>Ether Global</b><b>Divipay</b><b>B&amp;K PAY</b></div></div><div className="legal-company"><strong>CADACH CONSULTORIA LTDA</strong><span>CNPJ 56.419.169/0001-35</span></div><div className="contact-block"><span className="partner-label">CONTATOS</span><div><a href="mailto:contato@cadach.com.br"><Mail size={16} /> contato@cadach.com.br</a><a href="https://www.instagram.com/cadach.defi/" target="_blank" rel="noreferrer"><Instagram size={17} /> @cadach.defi</a><a href="https://wa.me/5537999927589" target="_blank" rel="noreferrer"><MessageCircle size={17} /> WhatsApp</a></div></div></div><div className="next-orbit orbit-large" /><div className="next-orbit orbit-small" /></article>
    </section>

    <div className="chapter-controls"><button onClick={() => scrollToChapter(Math.max(0, active - 1))} disabled={active === 0} aria-label="Capítulo anterior"><ArrowLeft size={17} /></button><span>DESLIZE PARA NAVEGAR</span><button onClick={() => scrollToChapter(Math.min(chapters.length - 1, active + 1))} disabled={active === chapters.length - 1} aria-label="Próximo capítulo"><ArrowRight size={17} /></button></div>
    <footer className="immersive-footer"><span>© CADACH / 2026</span><span>CADACH CONSULTORIA LTDA · CNPJ 56.419.169/0001-35</span><div className="footer-contacts"><a href="mailto:contato@cadach.com.br" aria-label="Contato por e-mail"><Mail size={15} /></a><a href="https://www.instagram.com/cadach.defi/" target="_blank" rel="noreferrer" aria-label="Instagram @cadach.defi"><Instagram size={15} /><span>@cadach.defi</span></a><a href="https://wa.me/5537999927589" target="_blank" rel="noreferrer" aria-label="WhatsApp Cadach"><MessageCircle size={15} /><span>WhatsApp</span></a></div></footer>
    <a className="floating-whatsapp" href="https://wa.me/5537999927589" target="_blank" rel="noreferrer" aria-label="Falar com a Cadach pelo WhatsApp"><MessageCircle size={23} /></a>

    {triageOpen && <div className="triage-modal" role="dialog" aria-modal="true" aria-label="Triagem estratégica"><div className="modal-backdrop" onClick={() => setTriageOpen(false)} /><div className="modal-card"><div className="modal-head"><div><span className="chapter-kicker">CADACH / TRIAGEM PRIVADA</span><h3>{submitted ? "Seu próximo movimento" : `Etapa 0${step} / 04`}</h3></div><button onClick={() => setTriageOpen(false)} aria-label="Fechar"><X size={18} /></button></div>{!submitted && <div className="modal-progress"><span style={{ width: `${step * 25}%` }} /></div>}{!submitted && <>{step === 1 && <div className="modal-body"><p>Qual contexto representa melhor sua operação?</p><div className="modal-options">{[{ id: "empresa", title: "Empresa", copy: "Operação, tesouraria ou expansão." }, { id: "investidor", title: "Investidor", copy: "Patrimônio, liquidez ou alocação." }, { id: "ambos", title: "Empresa e patrimônio", copy: "Os dois lados conectados." }].map(item => <button className={triage.profile === item.id ? "selected" : ""} onClick={() => update("profile", item.id)} key={item.id}><i>{triage.profile === item.id && <Check size={12} />}</i><span><b>{item.title}</b><small>{item.copy}</small></span><ArrowUpRight size={14} /></button>)}</div></div>}{step === 2 && <div className="modal-body"><p>Onde está a maior fricção?</p><div className="modal-options compact">{pains.map(item => <button className={triage.pains.includes(item.id) ? "selected" : ""} onClick={() => update("pains", toggleValue(triage.pains, item.id))} key={item.id}><i>{triage.pains.includes(item.id) && <Check size={12} />}</i><b>{item.title}</b></button>)}</div></div>}{step === 3 && <div className="modal-body"><p>O que você quer estruturar?</p><div className="modal-options compact">{interests.map(item => { const Icon = item.icon; return <button className={triage.interests.includes(item.id) ? "selected" : ""} onClick={() => update("interests", toggleValue(triage.interests, item.id))} key={item.id}><Icon size={15} /><b>{item.title}</b></button>; })}</div></div>}{step === 4 && <div className="modal-body form-body"><p>Como podemos continuar?</p><label>Nome<input value={triage.name} onChange={event => update("name", event.target.value)} placeholder="Seu nome" /></label><label>WhatsApp<input value={triage.phone} onChange={event => update("phone", event.target.value)} placeholder="(00) 00000-0000" /></label><label>Empresa <em>opcional</em><input value={triage.company} onChange={event => update("company", event.target.value)} placeholder="Nome da empresa" /></label><label>E-mail <em>opcional</em><input value={triage.email} onChange={event => update("email", event.target.value)} placeholder="voce@empresa.com" /></label></div>}<div className="modal-actions">{step > 1 && <button className="modal-back" onClick={() => setStep(current => current - 1)}><ArrowLeft size={15} /> Voltar</button>}<button className="modal-next" onClick={step < 4 ? goNext : submitTriage} disabled={leadMutation.isPending}>{step < 4 ? <>Continuar <ArrowRight size={15} /></> : <>{leadMutation.isPending ? "Registrando" : "Ver meu resumo"} <ArrowUpRight size={15} /></>}</button></div></>}{submitted && <div className="modal-result"><div className="result-icon"><Check size={20} /></div><p>Seu ponto de partida está pronto.</p><div className="summary-lines"><span><b>Perfil</b>{summary.profile}</span><span><b>Fricções</b>{summary.pains}</span><span><b>Interesses</b>{summary.interests}</span></div><a href={whatsappLink} target="_blank" rel="noreferrer" className="modal-next full"><MessageCircle size={15} /> Abrir WhatsApp com resumo</a><button className="modal-back center" onClick={() => { setSubmitted(false); setTriage(initialTriage); setStep(1); }}>Refazer triagem</button></div>}</div></div>}
  </main>;
}
