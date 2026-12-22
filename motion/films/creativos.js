/** Service film: Creativos. A dead photo gets clicked and becomes video; video becomes sales (LIONS 5 → 56). */
import { BEBAS, C, E, alpha, clamp, cursor, kinetic, lerp, mix, rnd, rr, seg, shadowRR, smooth, spring, swash, text, ticks } from "../lib/util.js";
import { cover, footer, sequence, shutter } from "../lib/service.js";
export const dur = 7;
export const events = [
  { t: 0.05, s: "whoosh", g: 0.6, d: 0.5 }, ...[0, 1, 2, 3, 4, 5].map((i) => ({ t: 0.12 + i * 0.045, s: "tick", g: 0.35, p: i })), { t: 1.5, s: "click", g: 1 }, { t: 1.52, s: "impact", g: 0.6 }, { t: 1.55, s: "shimmer", g: 0.6 },
  { t: 2.5, s: "whoosh", g: 1, d: 0.7 }, { t: 2.8, s: "pop", g: 0.6, p: 2 }, { t: 2.9, s: "pop", g: 0.6, p: 4 }, { t: 3.0, s: "pop", g: 0.6, p: 6 }, ...Array.from({ length: 9 }, (_, i) => ({ t: 3.1 + i * 0.12, s: "bubble", g: 0.4, p: i, pan: i % 2 ? 0.5 : -0.5 })),
  { t: 4.15, s: "whoosh", g: 1, d: 0.6 }, { t: 4.45, s: "riser", g: 0.5, d: 0.85 }, ...Array.from({ length: 12 }, (_, i) => ({ t: 4.6 + i * 0.065, s: "tick", g: 0.3, p: i })), { t: 5.4, s: "impact", g: 0.8 }, { t: 5.42, s: "coin", g: 0.9 }, { t: 5.75, s: "scribble", g: 0.5 }, { t: 6.45, s: "whoosh", g: 0.9, d: 0.5 },
];
export const music = { bpm: 120, bars: [["none", 0], ["groove", 1.5], ["drop", 5.4], ["outro", 6.55]], roots: [45, 41, 43, 45] };
export async function make({ W, H }) {
  const [main, a, b, d] = await Promise.all([sequence("ventas", 102), sequence("diego", 39), sequence("cecilia", 39), sequence("groove", 30)]);
  const grey = document.createElement("canvas"); grey.width = main[0].width; grey.height = main[0].height; const gx = grey.getContext("2d"); gx.filter = "grayscale(1) contrast(.82) brightness(1.08)"; gx.drawImage(main[0], 0, 0);
  const cx = W / 2;
  const phone = (c, im, x, y, w, rot, z, prog, live) => { const h = w * 16 / 9; c.save(); c.translate(x, y); c.rotate(rot); shadowRR(c, -w / 2, -h / 2, w, h, w * 0.085, 70, 40, "rgba(74,48,4,.42)"); rr(c, -w / 2, -h / 2, w, h, w * 0.085); c.fillStyle = C.ink; c.fill(); c.clip(); cover(c, im, -w / 2, -h / 2, w, h, 0.5, z);
    if (live) { c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(-w / 2 + w * 0.07, h / 2 - w * 0.075, w * 0.86, w * 0.012); c.fillStyle = "#fff"; c.fillRect(-w / 2 + w * 0.07, h / 2 - w * 0.075, w * 0.86 * prog, w * 0.012); } c.restore(); };
  return (c, t, _j, tf) => {
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; const on = t >= 1.52, warm = E.inOutCubic(seg(t, 4.2, 4.6)); c.fillStyle = mix(C.cream, C.gold, E.outCubic(seg(t, 1.5, 1.62))); c.fillRect(0, 0, W, H);
    if (t > 1.5) { const k = E.outCubic(seg(t, 1.5, 2.15)); c.fillStyle = C.gold; c.beginPath(); c.arc(cx, 760, k * 1500, 0, 7); c.fill(); }
    if (t < 4.75) {
      const inn = spring(t, 1.7, 0.6), kick = on ? Math.exp(-(t - 1.52) * 6) * Math.sin((t - 1.52) * 26) : 0, fan = E.inOutCubic(seg(t, 2.5, 3.05)), out = E.inExpo(seg(t, 4.12, 4.6)), fr = Math.floor((tf - 1.52) * 30);
      const my = 800 + (1 - inn) * 900 - fan * 60 - out * 1700, mw = lerp(on ? 500 : 470, 470, fan) * (1 + kick * 0.05) * (1 + 0.04 * seg(t, 1.5, 4));
      const side = (im, i, s) => { const k = spring(t - 2.62 - i * 0.1, 1.7, 0.62); if (k <= 0) return; phone(c, im[clamp(Math.floor((tf - 2.4) * 15), 0, im.length - 1)], cx + s * k * (300 + (i === 2 ? 110 : 0)) * 1, 790 + (i === 2 ? -190 : 40) + (1 - k) * 300 - out * (1500 - i * 200), i === 2 ? 320 : 380, s * k * (i === 2 ? 0.2 : 0.13) + Math.sin(t * 1.4 + i) * 0.015, 1.02, clamp((t - 2.4) / 2.4), true); };
      side(d, 2, -1); side(a, 0, 1); side(b, 1, -1);
      phone(c, on ? main[clamp(fr, 0, main.length - 1)] : grey, cx, my, mw, lerp(on ? 0.02 : -0.055, 0, fan) + kick * 0.04 + (1 - inn) * 0.3, 1.02, clamp((t - 1.52) / 3), on);
      if (t < 1.8) { const p = 1 - E.outCubic(seg(t, 1.5, 1.72)), pr = E.outCubic(seg(t, 1.42, 1.5)), r = 78 * (1 - pr * 0.14) * (0.6 + 0.4 * p) * spring(t - 0.35, 2.4, 0.5); c.save(); c.globalAlpha = p; c.fillStyle = "rgba(255,253,249,.96)"; c.beginPath(); c.arc(cx, my, r, 0, 7); c.fill(); c.fillStyle = C.ink; c.beginPath(); c.moveTo(cx - r * 0.26, my - r * 0.4); c.lineTo(cx + r * 0.44, my); c.lineTo(cx - r * 0.26, my + r * 0.4); c.closePath(); c.lineJoin = "round"; c.lineWidth = 8; c.strokeStyle = C.ink; c.stroke(); c.fill(); c.restore(); const m = E.inOutCubic(seg(t, 0.65, 1.3)); cursor(c, lerp(1000, cx + 22, m), lerp(1420, my + 26, m), 2.4, pr, 1 - seg(t, 1.62, 1.75)); }
      ticks(c, cx, my, t - 1.52, 330, C.ink, 14, 9);
      // messages the video earns
      for (let i = 0; i < 9; i++) { const s = t - 3.08 - i * 0.12; if (s <= 0) continue; const k = spring(s, 2.3, 0.5), x = cx + (i % 2 ? 1 : -1) * (190 + rnd(i) * 250), y = 1010 - i * 72 - s * 60 - out * 1600, tx = ["¿Precio?", "Info", "¡Lo quiero!", "¿Envían?", "Hola"][i % 5]; c.save(); c.translate(x, y); c.scale(k, k); c.rotate((rnd(i, 2) - 0.5) * 0.24); c.font = `700 36px "Montserrat Variable"`; const w = c.measureText(tx).width + 60; shadowRR(c, -w / 2, -38, w, 76, 38, 26, 12, "rgba(74,48,4,.35)"); rr(c, -w / 2, -38, w, 76, 38); c.fillStyle = i % 3 === 1 ? C.ink : C.white; c.fill(); text(c, tx, 0, 13, { size: 36, weight: 700, align: "center", color: i % 3 === 1 ? C.bone : C.ink }); c.restore(); }
      const o1 = E.inCubic(seg(t, 1.42, 1.6)); if (t < 1.62) { c.save(); c.globalAlpha = 1 - o1; c.translate(0, -o1 * 120); kinetic(c, "DE FOTO", cx, 268, { size: 270, t: t - 0.1, align: "center" }); c.restore(); }
      if (t > 1.52) { c.save(); c.translate(0, -out * 700); kinetic(c, "A VIDEO.", cx, 268, { size: 270, t: t - 1.54, align: "center" }); c.restore(); }
    }
    if (t > 4.4) { const tt = t - 4.45, n = Math.round(lerp(5, 56, E.inOutCubic(seg(tf, 4.6, 5.4)))), k = spring(tt, 1.8, 0.6), z = 1 + 0.1 * Math.exp(-Math.max(0, t - 5.4) * 7) * E.inOutCubic(seg(t, 5.4, 5.46)) + 0.03 * seg(t, 5.4, 6.6); c.save(); c.translate(cx, 640 + (1 - k) * 700); c.scale(z, z); text(c, String(n), 0, 250, { size: 960, font: BEBAS, weight: 400, align: "center", color: C.ink }); c.restore();
      kinetic(c, "VENTAS POR DÍA.", cx, 1050, { size: 172, t: t - 5.0, align: "center", stagger: 0.03 }); const q = E.outCubic(seg(t, 5.35, 5.75)); c.save(); c.globalAlpha = q; text(c, "Antes: 5. Caso LIONS, ropa y streetwear.", cx, 1125 + (1 - q) * 20, { size: 36, weight: 600, align: "center" }); c.restore(); if (t > 5.4) ticks(c, cx, 560, t - 5.4, 520, C.ink, 18, 10); }
    footer(c, W, H, "Creativos", t, false, t > 1.6); shutter(c, W, H, t, 6.45, [C.ink, C.goldHi, C.cream]);
  };
}
