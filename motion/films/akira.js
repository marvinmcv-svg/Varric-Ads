/** Service film: WhatsApp + Akira. 23:47, nobody at the shop, and the sale still gets booked. (Illustrative chat.) */
import { BEBAS, C, E, alpha, clamp, kinetic, lerp, mix, ripple, rr, seg, shadowRR, spring, swash, text, ticks } from "../lib/util.js";
import { footer, shutter } from "../lib/service.js";
import { Gold } from "../lib/gold.js"; import { softShadow } from "../lib/stage.js";
export const dur = 7.5;
const M = [{ t: 0.95, me: 0, l: ["Hola, ¿tienen el buzo", "negro en talla M?"] }, { t: 1.95, me: 1, l: ["¡Hola! Sí, queda en M.", "¿Te lo reservo?"], ty: 1.4 }, { t: 2.8, me: 0, l: ["Sí, para mañana"] }, { t: 3.7, me: 1, l: ["Listo, reservado para", "mañana a las 10:00"], ty: 3.15 }];
export const events = [
  { t: 0.1, s: "hit", g: 0.4 }, ...[0, 1, 2, 3, 4].map((i) => ({ t: 0.12 + i * 0.06, s: "tick", g: 0.35, p: i })), { t: 0.95, s: "bubble", g: 1, p: 1 }, ...[0, 1, 2, 3, 4, 5].map((i) => ({ t: 1.42 + i * 0.075, s: "key", g: 0.6, pan: 0.2 })), { t: 1.95, s: "chime", g: 0.7 }, { t: 1.95, s: "pop", g: 0.8, p: 4 }, { t: 2.8, s: "bubble", g: 1, p: 3 }, ...[0, 1, 2, 3, 4, 5].map((i) => ({ t: 3.17 + i * 0.075, s: "key", g: 0.6, pan: 0.2 })), { t: 3.7, s: "chime", g: 0.8 }, { t: 3.7, s: "pop", g: 0.8, p: 6 },
  { t: 4.3, s: "swell", g: 0.8, d: 0.55 }, { t: 4.85, s: "impact", g: 0.9 }, { t: 4.87, s: "ting", g: 0.8, p: 5 }, ...Array.from({ length: 16 }, (_, i) => ({ t: 4.9 + i * 0.045, s: "tick", g: 0.28, p: i * 0.6 })), { t: 5.85, s: "scribble", g: 0.6 }, { t: 6.95, s: "whoosh", g: 0.9, d: 0.5 },
];
export const music = { bpm: 120, bars: [["intro", 0], ["lift", 1.95], ["drop", 4.85], ["outro", 7.05]], roots: [45, 48, 41, 43] };
export async function make({ W, H }) {
  const cx = W / 2, g = new Gold(W, H), coin = g.hero("");
  const LH = 56, box = (m) => { const h = m.l.length * LH + 58; return h; };
  let y = 470; for (const m of M) { m.h = box(m); m.y = y; y += m.h + 28; }
  return (c, t, j) => {
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.fillStyle = C.cream; c.fillRect(0, 0, W, H);
    if (t < 5.0) {
      const z = 1 + 0.06 * E.inOutCubic(seg(t, 0.8, 4.4)); c.save(); c.translate(cx, 720); c.scale(z, z); c.translate(-cx, -720);
      // clock
      const tk = t - 0.1, big = 1 - E.inOutCubic(seg(t, 0.62, 1.0)); c.save(); c.translate(cx, lerp(230, 760, big)); const s = lerp(0.36, 1, big); c.scale(s, s); kinetic(c, "23:47", 0, 0, { size: 560, t: tk, align: "center", stagger: 0.06, colorAt: (i) => C.ink }); c.restore();
      const cl = E.outCubic(seg(t, 0.85, 1.2)); c.save(); c.globalAlpha = cl; text(c, "El local está cerrado. Akira no.", cx, 312 + (1 - cl) * 20, { size: 38, weight: 600, align: "center", color: "#4a453c" }); c.restore();
      for (const m of M) {
        const X = 72, W0 = 790;
        if (m.ty && t > m.ty && t < m.t + 0.05) { const k = spring(t - m.ty, 2.4, 0.6), o = 1 - seg(t, m.t - 0.02, m.t + 0.04); c.save(); c.globalAlpha = o; c.translate(W - X - 110, m.y + 52); c.scale(k, k); rr(c, -92, -46, 184, 92, 46); c.fillStyle = C.ink; c.fill(); for (let i = 0; i < 3; i++) { c.fillStyle = C.goldHi; c.beginPath(); c.arc((i - 1) * 40, Math.sin((t - m.ty) * 13 - i * 0.9) * 9, 11, 0, 7); c.fill(); } c.restore(); }
        const u = t - m.t; if (u <= 0) continue; const k = spring(u, 2.1, 0.58); c.font = `600 44px "Montserrat Variable"`; const w = Math.max(...m.l.map((q) => c.measureText(q).width)) + 84, x = m.me ? W - X - w : X;
        c.save(); c.translate(m.me ? x + w : x, m.y + m.h); c.scale(k, k); c.rotate((1 - k) * (m.me ? 0.12 : -0.12)); c.translate(m.me ? -w : 0, -m.h); shadowRR(c, 0, 0, w, m.h, 44, 40, 18, "rgba(74,52,14,.2)"); c.beginPath(); c.roundRect(0, 0, w, m.h, m.me ? [44, 44, 10, 44] : [44, 44, 44, 10]); c.fillStyle = m.me ? C.ink : C.white; c.fill(); m.l.forEach((q, i) => text(c, q, 42, 72 + i * LH, { size: 44, weight: 600, color: m.me ? C.bone : C.ink, ls: -0.6 })); c.restore();
      }
      const b = t - 3.95; if (b > 0) { const k = spring(b, 2.4, 0.5), m = M[3], x = W - 56, yy = m.y - 22; c.save(); c.translate(x - 8, yy); c.scale(k, k); c.fillStyle = C.gold; c.beginPath(); c.arc(0, 0, 50, 0, 7); c.fill(); c.lineWidth = 12; c.lineCap = c.lineJoin = "round"; c.strokeStyle = C.ink; c.setLineDash([80 * E.outCubic(seg(b, 0.08, 0.3)), 200]); c.beginPath(); c.moveTo(-20, 2); c.lineTo(-5, 17); c.lineTo(21, -15); c.stroke(); c.restore(); ticks(c, x - 8, yy, b - 0.05, 92, C.gold, 12, 7); }
      c.restore(); const m = M[3]; ripple(c, W - 90, m.y - 10, t - 4.32, 0.72, 1900, ["#fff6dc", C.goldHi, C.gold]);
    }
    if (t >= 4.85) {
      c.fillStyle = C.gold; c.fillRect(0, 0, W, H); const u = t - 4.85, k = spring(u, 1.5, 0.55); coin.scale.setScalar(215 * k + 0.01); coin.position.set(0, g.sy(380), 0); coin.rotation.set(-0.16 + Math.sin(t * 1.7) * 0.06, Math.PI * 4 * (1 - E.outExpo(clamp(u / 1.5))) + Math.sin(t * 1.3) * 0.34, 0.06);
      const el = g.render(j[0], j[1]); softShadow(c, el, 34, 44, 0.42, W, H); c.drawImage(el, 0, 0, W, H);
      kinetic(c, "RESPONDE", cx, 885, { size: 285, t: t - 4.92, align: "center" }); const r = kinetic(c, "EN SEGUNDOS.", cx, 1112, { size: 236, t: t - 5.2, align: "center" }); swash(c, r.x + r.w * 0.2, 1142, r.w * 0.8, seg(t, 5.85, 6.3), C.ink, 14);
      const q = E.outCubic(seg(t, 5.9, 6.3)); c.save(); c.globalAlpha = q; text(c, "Califica y agenda, 24/7.", cx, 1222 + (1 - q) * 20, { size: 38, weight: 700, align: "center" }); c.restore();
    }
    footer(c, W, H, "WhatsApp + Akira", t, false, t > 4.8); shutter(c, W, H, t, 6.95, [C.ink, C.goldHi, C.cream]);
  };
}
