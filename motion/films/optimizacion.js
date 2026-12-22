/** Service film: Optimización. Cost per purchase as a literal coin stack, to scale: Bs 488,70 → Bs 76,71 (LIONS). */
import { BEBAS, C, E, alpha, clamp, kinetic, lerp, mix, rnd, seg, spring, swash, text } from "../lib/util.js";
import { GOLDTX, footer, shutter } from "../lib/service.js";
import { Gold, THREE, setInst, flush, hue, coinGeometry } from "../lib/gold.js"; import { softShadow } from "../lib/stage.js";
export const dur = 7;
export const events = [
  { t: 0.05, s: "coins", g: 0.8, n: 34, d: 1.0 }, { t: 0.1, s: "riser", g: 0.35, d: 1.1 }, { t: 1.2, s: "hit", g: 0.8 }, { t: 1.2, s: "coin", g: 0.6 }, ...Array.from({ length: 12 }, (_, i) => ({ t: 0.35 + i * 0.045, s: "tick", g: 0.28, p: i * 0.6 })),
  { t: 2.2, s: "whoosh", g: 1, d: 0.8 }, { t: 2.4, s: "fall", g: 0.7, d: 1.6 }, { t: 2.45, s: "coins", g: 1, n: 60, d: 1.6 }, { t: 4.2, s: "impact", g: 0.9 }, { t: 4.22, s: "ting", g: 0.8, p: 4 }, ...Array.from({ length: 4 }, (_, i) => ({ t: 4.25 + i * 0.05, s: "tick", g: 0.35, p: i + 3 })), { t: 5.0, s: "scribble", g: 0.6 }, { t: 6.45, s: "whoosh", g: 0.9, d: 0.5 },
];
export const music = { bpm: 120, bars: [["intro", 0], ["groove", 1.2], ["drop", 4.2], ["outro", 6.55]], roots: [45, 41, 45, 43] };
export async function make({ W, H }) {
  const cx = W / 2, g = new Gold(W, H), N = 51, KEEP = 8; // 51 : 8 = 488,70 : 76,71
  const m = new THREE.InstancedMesh(coinGeometry(0.2, 56, 1), g.mat({ color: "#ffe09a", emissive: "#a8741a", emissiveIntensity: 0.22, map: g.bump("", true), bumpMap: g.bump(""), bumpScale: 9 }), N); m.frustumCulled = false; g.root.add(m); g.root.rotation.x = 0.2;
  const Q = new THREE.Vector3(), D = new THREE.Vector3(), bs = (n) => "Bs " + n.toFixed(2).replace(".", ",");
  return (c, t, j, tf) => {
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.fillStyle = C.cream; c.fillRect(0, 0, W, H);
    const R = 128, th = R * 0.2 * 0.78, base = g.sy(1190), sx = cx + 285, big = E.inOutCubic(seg(t, 4.15, 4.65)), sw = Math.sin(t * 1.5) * 4;
    const px = lerp(sx, cx, big), sc = lerp(1, 1.42, big), pb = lerp(base, g.sy(1150), big);
    // floor shadow
    const fs = clamp(t / 0.5) ; c.save(); c.translate(px, H / 2 - pb + 20); c.scale(1, 0.3); const gr = c.createRadialGradient(0, 0, 0, 0, 0, 280 * sc); gr.addColorStop(0, "rgba(59,39,8,.5)"); gr.addColorStop(0.5, "rgba(59,39,8,.28)"); gr.addColorStop(1, "rgba(59,39,8,0)"); c.fillStyle = gr; c.globalAlpha = fs; c.fillRect(-450, -450, 900, 900); c.restore();
    for (let i = 0; i < N; i++) {
      const land = 0.12 + (i / N) * 0.98, a = clamp((t - land + 0.28) / 0.28), drop = (1 - E.outCubic(a)) * 620, off = (rnd(i, 1) - 0.5) * 7, lv = t > 2.35 && i >= KEEP ? clamp((t - (2.4 + ((N - 1 - i) / (N - KEEP)) * 1.35)) / 0.9) : 0, dir = i % 2 ? 1 : -1;
      let x = g.sx(px) + off * sc + sw * (i / N), y = pb + (i + 0.5) * th * sc + drop, z = (rnd(i, 2) - 0.5) * 7, r = R * sc;
      if (a <= 0) r = 0.001; D.set(Math.sin(t * 1.5) * 0.004 * i * 0.3, 1, 0);
      if (lv > 0) { const e = lv; x += (260 + rnd(i, 3) * 900) * e; y += (260 + rnd(i, 4) * 260) * e * 2.2 - 1500 * e * e; z += (rnd(i, 5) - 0.2) * 420 * e; const q = e * (6 + rnd(i, 6) * 6); D.set(Math.sin(q) * dir, Math.cos(q), Math.sin(q * 0.7) * 0.6).normalize(); if (e >= 1) r = 0.001; }
      setInst(m, i, Q.set(x, y, z), D, r, hue(i * 0.8), 0.78 + 0);
    }
    flush(m, N); const el = g.render(j[0], j[1]); softShadow(c, el, 22, 24, 0.24, W, H); c.drawImage(el, 0, 0, W, H);
    const o = E.inCubic(seg(t, 4.05, 4.3));
    if (o < 1) { c.save(); c.globalAlpha = 1 - o; c.translate(-o * 300, 0); kinetic(c, "COSTO POR", 64, 260, { size: 172, t: t - 0.3 }); kinetic(c, "COMPRA", 64, 415, { size: 172, t: t - 0.55 });
      const v = lerp(488.7, 76.71, E.inOutCubic(seg(tf, 2.4, 4.0))), k = spring(t - 0.95, 1.9, 0.6), hot = 1 - seg(t, 2.6, 3.8); if (k > 0) { c.save(); c.globalAlpha *= clamp((t - 0.95) / 0.1); c.translate(64, 740 + (1 - k) * 200); text(c, bs(v), 0, 0, { size: 164, font: BEBAS, weight: 400, color: mix(GOLDTX, "#c0392f", hot) }); const q = E.outCubic(seg(t, 1.25, 1.6)); c.globalAlpha *= q; const lab = t < 2.4 ? "Antes" : "Con Varric"; text(c, lab, 4, 62, { size: 42, weight: 700, color: "#4a453c" }); c.restore(); } c.restore(); }
    if (t > 4.15) { const r = kinetic(c, "−84%", cx, 560, { size: 520, t: t - 4.2, align: "center", stagger: 0.06 }); const q = E.outCubic(seg(t, 4.75, 5.15)); swash(c, cx - 330, 610, 660, seg(t, 5.0, 5.45), C.gold, 20); c.save(); c.globalAlpha = q; text(c, "costo por compra", cx, 730 + (1 - q) * 24, { size: 56, weight: 700, align: "center" }); text(c, "Bs 488,70 a Bs 76,71. Caso LIONS.", cx, 792 + (1 - q) * 24, { size: 36, weight: 500, align: "center", color: "#4a453c" }); c.restore(); }
    footer(c, W, H, "Optimización", t, false); shutter(c, W, H, t, 6.45, [C.ink, C.gold, C.cream]);
  };
}
