/**
 * What we do, one short film per service. Desktop: the service names hold still on the left and light up as their
 * film passes on the right; clicking a name scrolls to its film. Mobile: edge-to-edge films with their copy below.
 * Films come from /motion/films; every number in them is a real case (src/content/cases.ts).
 */
import { useEffect, useRef, useState } from "react";
import { getLenis } from "../lib/motion";
import { Link } from "../router/Router";
import { caseRoute } from "../router/routes";
import { FilmControls, useFilm } from "../components/media/Film";
import { ArrowRight } from "./parts/icons";

const SERVICES = [
  { id: "creativos", name: "Creativos", line: "Video vertical corto que muestra el producto puesto, en uso y con precio. Con LIONS pasamos de fotos estáticas a video.", to: caseRoute("lions"), cta: "Ver el caso LIONS",
    alt: "De foto a video: LIONS pasó de 5 a 56 ventas por día." },
  { id: "meta-ads", name: "Meta Ads", line: "Campañas que buscan a quien tiene intención de comprar, no a todo el mundo. Así cerró Diego Avilés, asesor inmobiliario.", to: caseRoute("diego-aviles"), cta: "Ver el caso Diego Avilés",
    alt: "No vamos por todos, vamos por el que compra: 20 cierres, más de US$500.000 en 4 meses." },
  { id: "akira", name: "WhatsApp + Akira", line: "Cada anuncio termina en una conversación. Akira, nuestra recepcionista con IA, responde, califica y agenda aunque el local esté cerrado.", to: "/akira", cta: "Conocé a Akira",
    alt: "Chat de ejemplo a las 23:47: Akira responde en segundos, califica y agenda, 24/7." },
  { id: "optimizacion", name: "Optimización", line: "Cortamos lo que no vende y ponemos la plata en lo que sí. El costo por compra baja y el presupuesto rinde más.", to: "/metodo", cta: "Ver el método",
    alt: "Costo por compra de LIONS: de Bs 488,70 a Bs 76,71, 84% menos." },
] as const;
type Service = (typeof SERVICES)[number];

function Copy({ s, className = "" }: { s: Service; className?: string }) {
  return (
    <div className={className}>
      <p className="max-w-[40ch] text-[1.02rem] leading-relaxed text-bone/80">{s.line}</p>
      <Link to={s.to} className="mt-2 inline-flex min-h-11 items-center gap-2 font-bold text-gold hover:text-gold-hi">{s.cta} <ArrowRight className="size-5" /></Link>
    </div>
  );
}

function Film({ s, onActive }: { s: Service; onActive: () => void }) {
  const video = useRef<HTMLVideoElement>(null), box = useRef<HTMLElement>(null);
  const film = useFilm(video, s.name);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) onActive(); }, { rootMargin: "-50% 0px -50% 0px" });
    io.observe(box.current!); return () => io.disconnect();
  }, [onActive]);
  return (
    <article ref={box} id={`film-${s.id}`} aria-label={s.name} className="scroll-mt-[10svh]">
      <div className="relative -mx-[clamp(1.25rem,5vw,4rem)] bg-ink-3 lg:mx-0">
        <video ref={video} src={`/media/films/${s.id}.mp4`} poster={`/media/films/${s.id}.jpg`} muted loop playsInline preload="none"
          aria-label={s.alt} className="block aspect-[4/5] w-full" />
        <FilmControls film={film} title={s.name} className="absolute right-3 top-3" />
      </div>
      <div className="pb-2 pt-5 lg:hidden"><h3 className="h3 text-[2.6rem]">{s.name}.</h3><Copy s={s} className="mt-3" /></div>
    </article>
  );
}

export default function ServiceFilms() {
  const [active, setActive] = useState(0);
  const [on] = useState(() => SERVICES.map((_, i) => () => setActive(i)));
  const go = (id: string) => {
    const el = document.getElementById(`film-${id}`); if (!el) return;
    const l = getLenis(); if (l) l.scrollTo(el, { offset: -window.innerHeight * 0.1 }); else el.scrollIntoView();
  };
  return (
    <section aria-labelledby="films-title" data-sticky-hide className="section bg-ink">
      <div className="container-x grid gap-12 lg:grid-cols-[minmax(0,1fr)_min(36rem,64svh)] lg:gap-16">
        <div>
          <div className="lg:sticky lg:top-[12svh]">
            <h2 id="films-title" className="h2 max-w-[14ch]">Esto hacemos con tu <em>plata.</em></h2>
            <ul className="mt-10 hidden lg:block">
              {SERVICES.map((s, i) => (
                <li key={s.id} className="border-t border-line last:border-b">
                  <button type="button" onClick={() => go(s.id)} aria-current={active === i || undefined}
                    className={`flex min-h-14 w-full items-center py-2 text-left font-display text-[clamp(2.2rem,3.6vw,3.5rem)] uppercase leading-none transition-colors duration-500 ${active === i ? "text-gold" : "text-mute hover:text-bone"}`}>{s.name}</button>
                  <div className={`grid transition-[grid-template-rows,opacity] duration-700 ease-[var(--ease-out-expo)] ${active === i ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`} inert={active !== i}>
                    <div className="overflow-hidden"><Copy s={s} className="pb-4" /></div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="grid gap-14 lg:gap-[8svh]">{SERVICES.map((s, i) => <Film key={s.id} s={s} onActive={on[i]} />)}</div>
      </div>
    </section>
  );
}
