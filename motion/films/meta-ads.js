/** Service film: Meta Ads. Out of a crowd, only the buyers light up and turn into 20 coins (Diego Avilés: 20 cierres). */
import { BEBAS, C, E, alpha, clamp, kinetic, lerp, mix, rnd, seg, spring, swash, text } from "../lib/util.js";
import { footer, shutter } from "../lib/service.js";
import { Gold, THREE, setInst, flush, hue, coinGeometry } from "../lib/gold.js"; import { softShadow } from "../lib/stage.js";
export const dur = 7;
const pick = Array.from({ length: 20 }, (_, i) => i);
export const events = [
  ...Array.from({ length: 13 }, (_, i) => ({ t: 0.12 + i * 0.045, s: "tick", g: 0.3, p: i * 0.6 })), { t: 1.45, s: "whoosh", g: 0.9, d: 1.3 }, { t: 1.4, s: "swell", g: 0.4, d: 1.4 }, ...pick.map((i) => ({ t: 1.75 + i * 0.055, s: "bubble", g: 0.4, p: i / 2, pan: Math.sin(i * 2.3) * 0.7 })),
  ...Array.from({ length: 11 }, (_, i) => ({ t: 2.1 + i * 0.045, s: "tick", g: 0.3, p: i * 0.6 + 2 })), { t: 3.35, s: "whoosh", g: 1, d: 0.8 }, { t: 3.7, s: "coins", g: 0.9, n: 26, d: 0.6 }, { t: 4.25, s: "impact", g: 0.8 }, { t: 4.27, s: "coin", g: 1 }, { t: 5.0, s: "chime", g: 0.7 }, { t: 6.45, s: "whoosh", g: 0.9, d: 0.5 },
];
export const music = { bpm: 120, bars: [["lift", 0], ["groove", 2], ["drop", 4.25], ["outro", 6.55]], roots: [45, 43, 41, 43] };
export async function make({ W, H }) {
  const cx = W / 2, g = new Gold(W, H), m = new THREE.InstancedMesh(coinGeometry(0.2, 72, 1), g.mat({ color: "#ffe09a", emissive: "#a8741a", emissiveIntensity: 0.3, map: g.bump("", true), bumpMap: g.bump(""), bumpScale: 9 }), 20); m.frustumCulled = false; g.root.add(m);
  const sp = 62, P = []; for (let r = 0; r < 26; r++) for (let q = 0; q < 20; q++) P.push({ x: (q - 9.5) * sp + (r % 2) * sp * 0.5 - sp / 4, y: (r - 12.5) * sp * 0.87, i: P.length });
  const cand = P.filter((p) => Math.abs(p.x) < 470 && p.y > -230 && p.y < 470).sort((a, b) => rnd(a.i, 3) - rnd(b.i, 3)), hit = []; for (const p of cand) if (hit.length < 20 && hit.every((h) => Math.hypot(h.x - p.x, h.y - p.y) > 105)) hit.push(p);
  hit.sort((a, b) => a.x + a.y * 0.4 - b.x - b.y * 0.4).forEach((p, i) => (p.hit = i));
  const person = (c, x, y, s) => { c.beginPath(); c.arc(x, y - s * 0.42, s * 0.3, 0, 7); c.roundRect(x - s * 0.46, y - s * 0.02, s * 0.92, s * 0.58, [s * 0.44, s * 0.44, s * 0.12, s * 0.12]); c.fill(); };
  return (c, t, j) => {
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.fillStyle = C.ink; c.fillRect(0, 0, W, H);
    const z = 1 + 0.12 * E.inOutCubic(seg(t, 0, 3.4)), rot = -0.06 + 0.05 * seg(t, 0, 3.4), go = seg(t, 3.35, 4.3), cy = 735, dim = 1 - E.inOutCubic(seg(t, 3.4, 3.9));
    const sweep = lerp(-900, 1000, E.inOutCubic(seg(t, 1.4, 3.0))), cs = Math.cos(rot) * z, sn = Math.sin(rot) * z, scr = (p) => [cx + p.x * cs - p.y * sn, cy + p.x * sn + p.y * cs], foundAt = (p) => 1.72 + p.hit * 0.055;
    if (t > 1.35 && t < 3.1) { const x = cx + sweep, gr = c.createLinearGradient(x - 420, 0, x + 40, 0); gr.addColorStop(0, alpha(C.gold, 0)); gr.addColorStop(0.92, alpha(C.gold, 0.2)); gr.addColorStop(1, alpha(C.goldHi, 0.0)); c.fillStyle = gr; c.fillRect(0, 0, W, H); }
    if (dim > 0) for (const p of P) { const [x, y] = scr(p), k = spring(t - 0.02 - Math.hypot(p.x, p.y) * 0.0006, 2.2, 0.6); if (k <= 0) continue; const f = p.hit !== undefined ? clamp((t - foundAt(p)) * 10) : 0; if (f >= 1 && t > 3.36) continue; const near = Math.exp(-Math.pow((p.x - sweep) / 80, 2)) * (t > 1.35 && t < 3.1 ? 1 : 0);
      const top = clamp((y - 330) / 120); c.globalAlpha = dim * (f > 0 ? 1 : 0.25 + 0.75 * top) ; c.fillStyle = f > 0 ? mix("#62573f", C.goldHi, f) : mix(t > 1.8 ? "#3a3427" : "#62573f", "#8a7440", near); const pop = f > 0 ? 1 + 0.55 * Math.exp(-(t - foundAt(p)) * 6) + 0.18 : 1 + near * 0.18; person(c, x, y, 40 * k * pop * z);
      if (f > 0) { const q = seg(t, foundAt(p), foundAt(p) + 0.5); if (q < 1) { c.strokeStyle = alpha(C.goldHi, 0.8 * (1 - q)); c.lineWidth = 5 * (1 - q); c.beginPath(); c.arc(x, y, 30 + E.outCubic(q) * 60, 0, 7); c.stroke(); } } }
    c.globalAlpha = 1;
    // top scrim keeps the headline clean
    const s1 = c.createLinearGradient(0, 0, 0, 520); s1.addColorStop(0, C.ink); s1.addColorStop(0.72, alpha(C.ink, 0.92)); s1.addColorStop(1, alpha(C.ink, 0)); c.fillStyle = s1; c.globalAlpha = dim; c.fillRect(0, 0, W, 520); const s2 = c.createLinearGradient(0, H - 230, 0, H - 90); s2.addColorStop(0, alpha(C.ink, 0)); s2.addColorStop(1, C.ink); c.fillStyle = s2; c.fillRect(0, H - 230, W, 230); c.globalAlpha = 1;
    if (t > 3.35) { // buyers → coins → a 5×4 tray
      const D = new THREE.Vector3(), Q = new THREE.Vector3();
      for (const p of hit) { const i = p.hit, [x0, y0] = scr(p), k = E.inOutCubic(clamp((go * 1.5 - i * 0.025))), c5 = i % 5, r4 = (i / 5) | 0, x1 = cx + (c5 - 2) * 186, y1 = 880 + (r4 - 1.5) * 0 + (r4 - 1.5) * 118 + 20, sw = Math.sin(k * Math.PI), q = (1 - k) * 7 + Math.sin(t * 1.6 + c5 * 0.6 + r4 * 0.4) * 0.26; D.set(Math.sin(q), 0.42, Math.cos(q)).normalize(); setInst(m, i, Q.set(g.sx(lerp(x0, x1, k)), g.sy(lerp(y0, y1, k) - sw * 170), sw * 300), D, lerp(26, 56, k) * clamp((t - 3.35) / 0.08 + 0.3), hue(i * 1.3), 1); }
      flush(m, 20); const el = g.render(j[0], j[1]); softShadow(c, el, 18, 26, 0.6, W, H, 0, "#000000"); c.drawImage(el, 0, 0, W, H); }
    const o = E.inCubic(seg(t, 1.95, 2.15)); if (t < 2.16) { c.save(); c.globalAlpha = 1 - o; c.translate(0, -o * 90); kinetic(c, "NO VAMOS", cx, 200, { size: 176, t: t - 0.1, align: "center", color: C.bone }); kinetic(c, "POR TODOS.", cx, 360, { size: 176, t: t - 0.35, align: "center", color: C.bone }); c.restore(); }
    const o2 = E.inCubic(seg(t, 3.35, 3.6)); if (t > 2.05 && t < 3.62) { c.save(); c.globalAlpha = 1 - o2; c.translate(0, -o2 * 90); kinetic(c, "VAMOS POR", cx, 200, { size: 176, t: t - 2.08, align: "center", color: C.bone }); kinetic(c, "EL QUE COMPRA.", cx, 360, { size: 176, t: t - 2.3, align: "center", color: C.goldHi, stagger: 0.035 }); c.restore(); }
    if (t > 4.1) { kinetic(c, "20 CIERRES.", cx, 390, { size: 262, t: t - 4.12, align: "center", colorAt: (i) => (i < 2 ? C.goldHi : C.bone) }); const q = E.outCubic(seg(t, 4.9, 5.3)); c.save(); c.globalAlpha = q; text(c, "US$500.000+ en 4 meses", cx, 490 + (1 - q) * 24, { size: 50, weight: 700, align: "center", color: C.bone }); text(c, "Caso Diego Avilés, asesor inmobiliario", cx, 548 + (1 - q) * 24, { size: 34, weight: 500, align: "center", color: "#cfc5b2" }); c.restore(); }
    footer(c, W, H, "Meta Ads", t, true); shutter(c, W, H, t, 6.45, [C.cream, C.gold, C.ink]);
  };
}
