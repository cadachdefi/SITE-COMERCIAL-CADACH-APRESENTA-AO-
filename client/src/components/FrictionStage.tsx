import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { frictionPains, frictionVerdict } from "@/data/frictionPains";

type FrictionStageProps = {
  onStartTriage: (pains: string[]) => void;
};

const AUTO_ADVANCE_MS = 7200;

/**
 * Etapa 02 — diagnóstico de fricção.
 * A cena coloca o visitante diante de uma dor por vez, com o custo em destaque e a
 * possibilidade de admitir que ela acontece na operação dele. O contador de fricções
 * reconhecidas conduz ao diagnóstico estratégico já com as dores pré-selecionadas.
 */
export default function FrictionStage({ onStartTriage }: FrictionStageProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [recognized, setRecognized] = useState<string[]>([]);
  const [autoPlaying, setAutoPlaying] = useState(true);
  const [inView, setInView] = useState(false);
  const [reducedMotion] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([]);

  const pain = frictionPains[activeIndex];
  const isRecognized = recognized.includes(pain.id);
  const recognizedIds = frictionPains.filter(item => recognized.includes(item.id)).map(item => item.id);

  useEffect(() => {
    const element = rootRef.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.45 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    videoRefs.current.forEach((video, index) => {
      if (!video) return;
      if (index === activeIndex && inView && !reducedMotion) {
        video.currentTime = 0;
        video.play().catch(() => undefined);
      } else {
        video.pause();
      }
    });
  }, [activeIndex, inView, reducedMotion]);

  useEffect(() => {
    if (!inView || !autoPlaying || reducedMotion) return;
    const timer = window.setTimeout(() => setActiveIndex(current => (current + 1) % frictionPains.length), AUTO_ADVANCE_MS);
    return () => window.clearTimeout(timer);
  }, [activeIndex, inView, autoPlaying, reducedMotion]);

  const selectPain = (index: number) => {
    setAutoPlaying(false);
    setActiveIndex(index);
  };

  const toggleRecognized = () => {
    setAutoPlaying(false);
    setRecognized(current => current.includes(pain.id) ? current.filter(item => item !== pain.id) : [...current, pain.id]);
  };

  return (
    <div className="f2" ref={rootRef}>
      <div className="f2-media" aria-hidden="true">
        {frictionPains.map((item, index) => (
          <video key={item.id} ref={element => { videoRefs.current[index] = element; }} className={`f2-video ${index === activeIndex ? "is-active" : ""}`} src={item.video} muted loop playsInline preload="metadata" />
        ))}
        <span className="f2-veil" />
      </div>

      <div className="f2-grid">
        <div className="f2-narrative">
          <div className="f2-head">
            <span className="chapter-kicker">ETAPA 02 / O CUSTO DA FRICÇÃO</span>
            <span className="f2-tag" key={`tag-${pain.id}`}>0{activeIndex + 1} · {pain.title.toUpperCase()}</span>
          </div>
          <h2 className="f2-headline" key={pain.id}>
            {pain.headline.split("\n").map((line, index) => <span key={index}>{line}</span>)}
          </h2>
          <p className="f2-consequence">{pain.consequence}</p>

          <div className="f2-metric" key={`metric-${pain.id}`}>
            <em>{pain.metric}</em>
            <span>{pain.metricLabel}</span>
          </div>

          <button className={`f2-admit ${isRecognized ? "is-on" : ""}`} onClick={toggleRecognized} aria-pressed={isRecognized}>
            <i aria-hidden="true">{isRecognized && <Check size={12} />}</i>
            <span>{pain.admission}</span>
          </button>
          <p className="f2-note">Valores ilustrativos da fricção, não uma cotação.</p>
        </div>

        <aside className="f2-index" aria-label="Fricções mapeadas">
          <div className="f2-index-head">
            <span>FRICÇÕES MAPEADAS</span>
            <b>0{activeIndex + 1} <i>/ 06</i></b>
          </div>

          <ol>
            {frictionPains.map((item, index) => (
              <li key={item.id}>
                <button className={`f2-item ${index === activeIndex ? "is-active" : ""} ${recognized.includes(item.id) ? "is-marked" : ""}`} onClick={() => selectPain(index)} aria-current={index === activeIndex}>
                  <span className="f2-item-num">0{index + 1}</span>
                  <span className="f2-item-title">{item.title}</span>
                  <span className="f2-item-mark" aria-hidden="true">{recognized.includes(item.id) && <Check size={11} />}</span>
                </button>
                {index === activeIndex && autoPlaying && !reducedMotion && <span className="f2-item-progress" key={`progress-${activeIndex}`} aria-hidden="true" />}
              </li>
            ))}
          </ol>

          <div className={`f2-meter ${recognized.length >= 3 ? "is-alert" : ""}`} aria-hidden="true">
            {frictionPains.map((item, index) => <i key={item.id} className={index < recognized.length ? "is-on" : ""} />)}
          </div>
          <p className="f2-verdict" aria-live="polite">{frictionVerdict(recognized.length)}</p>

          <button className="chapter-cta f2-cta" onClick={() => onStartTriage(recognizedIds)}>
            Quero o diagnóstico da minha estrutura <ArrowRight size={16} />
          </button>
        </aside>
      </div>
    </div>
  );
}
