/**
 * Hero v4: the brand film IS the page. "Ponés $1." → an ad goes live → the chats pour in → "Tienen que volver $3."
 * The page takes its colour from the film: every frame, the last row of pixels is sampled and painted on the band
 * that holds the offer, and the text, the buttons and the header flip tone with it (html[data-tone], see global.css).
 * The film's own left and right edges are stretched over whatever it does not cover, so any window stays full-bleed.
 * Two cuts: 16:9 for landscape regions, 9:16 for portrait. Film source: /motion/films/varric.js.
 */
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "../lib/motion";
import { track } from "../lib/analytics";
import { agency } from "../content/cases";
import MagneticButton from "../components/MagneticButton";
import { FilmControls, useFilm } from "../components/media/Film";
import { ArrowRight } from "./parts/icons";

const PORTRAIT = "(max-aspect-ratio: 1/1)";
const TITLE = "Ponés $1, tienen que volver $3";
type Tone = "ink" | "cream" | "gold";

export default function Hero() {
  const video = useRef<HTMLVideoElement>(null);
  const ambient = useRef<HTMLCanvasElement>(null);
  const root = useRef<HTMLElement>(null);
  const [portrait, setPortrait] = useState(() => window.matchMedia(PORTRAIT).matches);
  const film = useFilm(video, TITLE, 0.2);
  const cut = portrait ? "tall" : "wide";

  useEffect(() => {
    const mq = window.matchMedia(PORTRAIT), on = () => setPortrait(mq.matches);
    mq.addEventListener("change", on); return () => mq.removeEventListener("change", on);
  }, []);

  // Sample the film: ambient copy + band colour + tone.
  useLayoutEffect(() => {
    const v = video.current!, cv = ambient.current!, el = root.current!, html = document.documentElement;
    const c = cv.getContext("2d")!;
    const row = Object.assign(document.createElement("canvas"), { width: 32, height: 18 }), x = row.getContext("2d", { willReadFrequently: true })!;
    let raf = 0, tone: Tone | "" = "", last = "";
    const setTone = (t: Tone) => { if (t !== tone) { tone = t; html.dataset.tone = t; } };
    const paint = (src: HTMLVideoElement | HTMLImageElement) => {
      const w = src instanceof HTMLVideoElement ? src.videoWidth : src.naturalWidth, h = src instanceof HTMLVideoElement ? src.videoHeight : src.naturalHeight, e = w * 0.02, half = cv.width / 2;
      c.drawImage(src, 0, 0, e, h, 0, 0, half, cv.height); c.drawImage(src, w - e, 0, e, h, half, 0, half, cv.height);
      x.drawImage(src, 0, 0, row.width, row.height);
      const d = x.getImageData(0, row.height - 1, row.width, 1).data;
      let r = 0, g = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; }
      const n = d.length / 4; r /= n; g /= n; b /= n;
      const css = `rgb(${r | 0} ${g | 0} ${b | 0})`;
      if (css !== last) { last = css; el.style.backgroundColor = css; }
      setTone(0.299 * r + 0.587 * g + 0.114 * b < 95 ? "ink" : r - b > 60 ? "gold" : "cream");
    };
    setTone("cream");
    const poster = new Image(); poster.onload = () => { if (v.currentTime === 0) paint(poster); }; poster.src = v.poster;
    const tick = () => { raf = requestAnimationFrame(tick); if (v.readyState >= 2 && !v.paused) paint(v); };
    const onSeek = () => { if (v.readyState >= 2) paint(v); };
    const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); html.classList.toggle("hero-on", e.isIntersecting && e.intersectionRatio > 0.25); if (e.isIntersecting) tick(); }, { threshold: [0, 0.25] });
    io.observe(el); v.addEventListener("seeked", onSeek);
    return () => { cancelAnimationFrame(raf); io.disconnect(); v.removeEventListener("seeked", onSeek); poster.onload = null; delete html.dataset.tone; html.classList.remove("hero-on"); };
  }, [cut]);

  return (
    <section ref={root} id="top" aria-labelledby="hero-title" className="hero-film relative isolate flex h-[100svh] min-h-[600px] flex-col overflow-hidden bg-cream text-bone">
      <div className="hero-region relative min-h-0 flex-1 overflow-hidden">
        <canvas ref={ambient} width={32} height={18} aria-hidden="true" className="absolute inset-0 h-full w-full" />
        <video ref={video} key={cut} data-cut={cut} className="hero-video" src={`/media/films/varric-${cut}.mp4`}
          poster={`/media/films/varric-${cut}${prefersReducedMotion() ? "-still" : ""}.jpg`} muted loop playsInline preload="auto"
          aria-label="Película de Varric Ads: ponés un dólar, el anuncio se publica, llegan 3.062 conversaciones de WhatsApp y tienen que volver tres dólares." />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 pb-5 pt-4 md:px-10 md:pb-8 md:pt-5">
        <FilmControls film={film} title={TITLE} className="absolute bottom-full right-3 mb-1 md:right-10 md:mb-3" />
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-10">
          <div>
            <h1 id="hero-title" className="h1 text-balance !leading-[0.92] text-[clamp(2rem,min(9.4vw,5svh),2.9rem)] md:text-[clamp(2.2rem,min(3.5vw,7svh),4.25rem)]">
              No somos una agencia decoradora. <span className="md:block">Somos una agencia de <em>ventas.</em></span>
            </h1>
          </div>
          <div>
            <p className="hidden text-[0.95rem] font-medium leading-snug md:block">
              <strong className="font-bold">{agency.generated}</strong> generados para clientes en {agency.markets.join(" y ")}, con Meta Ads y TikTok Ads.
            </p>
            <div className="flex items-center gap-3 md:mt-4">
              <MagneticButton as="link" to="/auditoria" data-cursor="hover" onClick={() => track("hero_cta_clicked", { target: "auditoria" })}
                className="btn btn-gold tone-btn group flex-1 justify-center whitespace-nowrap !px-5 !py-4 text-[0.98rem] md:flex-none md:!px-6">
                Auditoría gratis de 30 minutos <ArrowRight className="size-5 transition-transform duration-500 group-hover:translate-x-1" />
              </MagneticButton>
              <MagneticButton as="link" to="/casos" strength={0.2} onClick={() => track("hero_cta_clicked", { target: "casos" })}
                className="btn hidden justify-center whitespace-nowrap border border-current !px-6 !py-4 md:inline-flex">
                Ver casos reales
              </MagneticButton>
            </div>
            <p className="mt-3 text-[0.85rem] font-medium md:hidden"><strong className="font-bold">{agency.generated}</strong> generados para clientes</p>
          </div>
        </div>
      </div>
    </section>
  );
}
