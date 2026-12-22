/**
 * Motion films (rendered by /motion). They loop muted while on screen; the sound button restarts the film with its
 * score, plays it through once, then drops back to the muted loop. Only one film or reel is ever audible.
 * Reduced motion: nothing autoplays; the poster shows and the same button plays the film on request.
 */
import { useCallback, useEffect, useState, type RefObject } from "react";
import { prefersReducedMotion } from "../../lib/motion";
import { track } from "../../lib/analytics";

export function useFilm(ref: RefObject<HTMLVideoElement | null>, title: string, threshold = 0.35) {
  const [sound, setSound] = useState(false);
  const [paused, setPaused] = useState(true);

  useEffect(() => {
    const v = ref.current; if (!v) return;
    let held = prefersReducedMotion(); // true while the visitor (or their motion setting) wants it still
    const play = () => v.play().catch(() => {});
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && e.intersectionRatio >= threshold) { if (!held) play(); }
      else if (!v.paused) { v.muted = true; v.dataset.auto = "1"; v.pause(); }
    }, { threshold: [0, threshold] });
    const warm = new IntersectionObserver(([e]) => { if (e.isIntersecting) { v.preload = "auto"; warm.disconnect(); } }, { rootMargin: "80% 0px" });
    const onVolume = () => { setSound(!v.muted); v.loop = v.muted; };
    const onPlay = () => { held = false; setPaused(false); };
    const onPause = () => { setPaused(true); if (!v.ended && !v.dataset.auto) held = true; delete v.dataset.auto; };
    const onEnded = () => { v.muted = true; v.loop = true; v.currentTime = 0; if (!prefersReducedMotion()) play(); };
    v.addEventListener("volumechange", onVolume); v.addEventListener("play", onPlay); v.addEventListener("pause", onPause); v.addEventListener("ended", onEnded);
    io.observe(v); if (!prefersReducedMotion()) warm.observe(v);
    return () => { io.disconnect(); warm.disconnect(); v.removeEventListener("volumechange", onVolume); v.removeEventListener("play", onPlay); v.removeEventListener("pause", onPause); v.removeEventListener("ended", onEnded); };
  }, [ref, threshold]);

  const toggleSound = useCallback(() => {
    const v = ref.current; if (!v) return;
    if (!v.muted) { v.muted = true; return; }
    document.querySelectorAll("video").forEach((o) => { if (o !== v) o.muted = true; });
    v.muted = false; v.volume = 1; v.loop = false; v.currentTime = 0;
    v.play().catch(() => { v.muted = true; v.play().catch(() => {}); });
    track("video_played", { title });
  }, [ref, title]);
  const togglePlay = useCallback(() => { const v = ref.current; if (!v) return; if (v.paused) v.play().catch(() => {}); else v.pause(); }, [ref]);
  return { sound, paused, toggleSound, togglePlay };
}

const ico = { fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, viewBox: "0 0 24 24", "aria-hidden": true, className: "size-5" };

/** Pause + sound, in one ink capsule so it reads on cream, gold and black frames alike. */
export function FilmControls({ film, title, className = "" }: { film: ReturnType<typeof useFilm>; title: string; className?: string }) {
  const { sound, paused, toggleSound, togglePlay } = film;
  return (
    <div className={`inline-flex items-center gap-1 rounded-full bg-[#0a0908] p-1 text-[#f4efe4] ${className}`}>
      <button type="button" onClick={togglePlay} aria-label={`${paused ? "Reproducir" : "Pausar"}: ${title}`}
        className="grid size-11 place-items-center rounded-full transition-colors hover:bg-[#2a251c]">
        <svg {...ico}>{paused ? <path d="M8 5.5v13l10.5-6.5Z" fill="currentColor" /> : <path d="M9 6v12M15 6v12" strokeWidth={2.5} />}</svg>
      </button>
      <button type="button" onClick={toggleSound} aria-label={`${sound ? "Silenciar" : "Ver con sonido"}: ${title}`}
        className="inline-flex h-11 items-center gap-2 rounded-full bg-[#c1a341] pl-3.5 pr-4 text-[0.85rem] font-bold text-[#0a0908] transition-colors hover:bg-[#e6cd7a]">
        <svg {...ico}><path d="M4.5 9.5v5h3.5l4.5 4V5.5L8 9.5Z" fill="currentColor" />{sound ? <path d="M16 9.5a3.6 3.6 0 0 1 0 5M18.5 7a7 7 0 0 1 0 10" /> : <path d="m16.5 9.5 5 5M21.5 9.5l-5 5" />}</svg>
        {sound ? "Silenciar" : "Ver con sonido"}
      </button>
    </div>
  );
}
