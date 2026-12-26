/** Main brand film: "Ponés $1. Tienen que volver $3." — 15.5 s. Figures: docs/RESEARCH.md (LIONS, WhatsApp conversations). */
import { C, E, BEBAS, SANS, alpha, clamp, cursor, fmt, kinetic, lerp, mix, ripple, rnd, rr, seg, shadowRR, smooth, spring, swash, text, ticks, V_D, vmark } from "../lib/util.js";
import { Gold, THREE, vCurve, setInst, flush, hue, coinGeometry } from "../lib/gold.js";
import { load, softShadow } from "../lib/stage.js";

export const dur = 15.5;
export const events = [
  { t: 0, s: "shimmer", g: 0.7 }, { t: 0.3, s: "whoosh", g: 1, d: 0.9 }, { t: 0.92, s: "hit", g: 0.7 },
  ...[0, 1, 2, 3, 4, 5, 6].map((i) => ({ t: 0.95 + i * 0.05, s: "tick", g: 0.35, p: i })), { t: 1.75, s: "scribble", g: 0.6 },
  { t: 2.55, s: "whoosh", g: 0.9, d: 0.7 }, { t: 2.6, s: "coins", g: 0.5, n: 14, d: 0.4 }, { t: 3.12, s: "ting", g: 0.8, p: 0 }, { t: 3.4, s: "pop", g: 0.6, p: 0 },
  { t: 3.98, s: "coin", g: 1 }, { t: 5.0, s: "click", g: 1 }, { t: 5.02, s: "swell", g: 0.9, d: 0.7 },
  { t: 5.8, s: "bubble", g: 1, p: 0 }, { t: 5.92, s: "chime", g: 0.8 }, { t: 6.55, s: "whoosh", g: 1, d: 1 },
  ...Array.from({ length: 46 }, (_, i) => ({ t: 6.8 + 2.65 * Math.pow(i / 46, 0.8), s: "bubble", g: 0.16 + 0.16 * (i / 46), p: i / 3.2, pan: Math.sin(i * 2.1) * 0.7 })),
  { t: 7.3, s: "riser", g: 0.6, d: 2.2 }, { t: 9.5, s: "impact", g: 0.9 }, { t: 9.52, s: "ting", g: 0.6, p: 7 },
  { t: 10.0, s: "whoosh", g: 1, d: 0.6 }, { t: 10.4, s: "impact", g: 1 }, { t: 10.42, s: "coins", g: 0.9, n: 40, d: 1.8 },
  ...Array.from({ length: 14 }, (_, i) => ({ t: 10.45 + i * 0.045, s: "tick", g: 0.3, p: i * 0.6 })), { t: 11.5, s: "scribble", g: 0.6 }, { t: 11.02, s: "coin", g: 0.8 },
  { t: 12.95, s: "whoosh", g: 1, d: 0.7 }, { t: 13.45, s: "logo", g: 1 },
];
export const music = { bpm: 120, bars: [["intro", 0], ["groove", 1], ["lift", 5.75], ["drop", 10.4], ["outro", 13.45]] };

export async function make({ W, H, portrait: P }) {
  const S = P ? 1 : 1, cx = W / 2, cy = H / 2;
  const img = await load("/motion/assets/lions.png");
  const g = new Gold(W, H), curve = vCurve(), N = 210;
  const vHi = g.coins(N, { h: 0.32, seg: 72, K: 7 }), vLo = g.coins(N, { h: 0.32, seg: 36, K: 5 }); let v = vHi;
  const hero = g.hero("$1");
  const RAIN = 34, rain = new THREE.InstancedMesh(coinGeometry(0.2, 72, 1), g.mat({ color: "#ffe09a", emissive: "#a8741a", emissiveIntensity: 0.3, roughness: 0.2 }), RAIN);
  rain.material.bumpMap = g.bump(""); rain.material.map = g.bump("", true); rain.material.bumpScale = 9; rain.frustumCulled = false; g.root.add(rain);
  const only = (o) => { vHi.visible = o === vHi; vLo.visible = o === vLo; hero.visible = o === hero; rain.visible = o === rain; };

  // ── Message field: a hex grid; exactly 3.062 bubbles sit inside the V.
  const field = (() => {
    const c = document.createElement("canvas").getContext("2d"), path = new Path2D(V_D); c.lineWidth = 12.5; c.miterLimit = 10;
    const inside = (x, y) => c.isPointInStroke(path, x, y); let sp = 1.6, pts;
    const gen = (d) => { const r = []; for (let j = 0, y = -8; y < 98; y += d * 0.866, j++) for (let x = -10 + (j % 2) * d * 0.5; x < 110; x += d) if (inside(x, y)) r.push([x, y]); return r; };
    let lo = 0.5, hi = 2.5; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (gen(m).length >= 3062) lo = m; else hi = m; } sp = lo; pts = gen(sp);
    const o = pts.reduce((a, b) => (Math.hypot(b[0] - 50, b[1] - 80) < Math.hypot(a[0] - 50, a[1] - 80) ? b : a));
    pts.sort((a, b) => Math.hypot(a[0] - o[0], a[1] - o[1]) - Math.hypot(b[0] - o[0], b[1] - o[1])); pts.length = 3062;
    const max = Math.hypot(pts[3061][0] - o[0], pts[3061][1] - o[1]);
    return { pts: pts.map((p, i) => ({ x: p[0], y: p[1], d: Math.hypot(p[0] - o[0], p[1] - o[1]) / max, j: rnd(i) })), o, sp };
  })();
  const MSG = ["Hola, ¿precio?", "¿Tienen talla M?", "Quiero dos", "¿Hacen envíos?", "¿Dónde están?", "Lo quiero hoy", "¿Queda en negro?", "¿Aceptan QR?", "Me lo llevo", "¿Tienen stock?", "¿Cuánto sale?", "Resérvenme uno"];
  const bubblePath = (c, w, h) => { // body plus tail, same winding so they union
    const r = h * 0.42, l = -w / 2; c.beginPath(); c.roundRect(l, -h / 2, w, h, r);
    c.moveTo(l + r * 0.35, h * 0.1); c.lineTo(l + r * 1.7, h * 0.3); c.quadraticCurveTo(l + r * 1.2, h * 0.66, l - r * 0.05, h * 0.72); c.quadraticCurveTo(l + r * 0.5, h * 0.5, l + r * 0.35, h * 0.1); c.closePath(); };
  // cached mini-bubbles for the wide shot, one per colour step
  const STEPS = 14, spr = Array.from({ length: STEPS + 1 }, (_, i) => { const k = document.createElement("canvas"); k.width = 96; k.height = 84; const x = k.getContext("2d"); x.translate(50, 38); x.fillStyle = i === STEPS ? "#4d4128" : i < 5 ? mix(C.white, C.goldHi, i / 5) : mix(C.goldHi, "#c8921c", (i - 5) / 8); bubblePath(x, 80, 56); x.fill(); return k; });

  // ── Layout
  const L = P
    ? { v: [540, 1150], vs: 7.6, t1: 330, card: { w: 900, h: 1130 }, fv: { x: 540, y: 705, h: 640 }, num: { x: 540, y: 1385, s: 310, al: "center" } }
    : { v: [1330, 545], vs: 9, t1: 380, card: { w: 1240, h: 700 }, fv: { x: 1330, y: 540, h: 800 }, num: { x: 150, y: 610, s: 400, al: "left" } };
  const card = (() => { const { w, h } = L.card, x = cx - w / 2, y = cy - h / 2; return P
    ? { x, y, w, h, im: [x + 36, y + 36, w - 72, 560], col: x + 48, cw: w - 96, ty: y + 676, by: y + h - 146, slot: [x + 48 + 40, y + 812] }
    : { x, y, w, h, im: [x + 36, y + 36, 500, h - 72], col: x + 596, cw: w - 596 - 56, ty: y + 112, by: y + h - 160, slot: [x + 596 + 40, y + 338] }; })();
  const btn = [card.col, card.by, card.cw, 104], bc = [btn[0] + btn[2] * (P ? 0.6 : 0.62), btn[1] + 54];

  /** Field camera: world V units → screen. k=0 on the first bubble, k=1 whole V. */
  const cam = (t) => {
    const k = E.inOutCubic(seg(t, 6.5, 7.75)), s1 = L.fv.h / 88, s0 = s1 * (P ? 78 : 74), s = s0 * Math.pow(s1 / s0, k) * (1 + 0.05 * seg(t, 7.7, 10));
    const pull = clamp((1 / s - 1 / s0) / (1 / s1 - 1 / s0)); // keeps the origin gliding instead of jumping
    const fx = lerp(field.o[0], 50, pull), fy = lerp(field.o[1], 43.5, pull);
    return { s, rot: (1 - k) * k * -1.1 , x: lerp(cx, L.fv.x, pull), y: lerp(cy, L.fv.y, pull), fx, fy, k };
  };

  // a few neighbours answer first, then the whole V catches
  const litAt = (t) => 1.12 * (0.045 * E.outCubic(seg(t, 6.42, 7.0)) + 0.955 * smooth(seg(t, 6.6, 9.5)));
  const countAt = (t) => { const l = litAt(t); let n = 0; for (const p of field.pts) if ((l - p.d - p.j * 0.05) * 14 > 0.5) n++; return n; };

  function type1(c, t) {
    const o = E.inExpo(seg(t, 2.5, 2.95)), tt = t - 0.95; c.save(); c.translate(-o * W * 0.9, 0); c.globalAlpha = 1 - o * 0.6;
    if (P) { const r = kinetic(c, "PONÉS $1.", 540, 700, { size: L.t1, t: tt, align: "center", colorAt: (i) => (i >= 6 ? "#a97d12" : C.ink) }); swash(c, r.x + r.w * 0.64, 735, r.w * 0.34, seg(t, 1.75, 2.2), C.gold, 15); }
    else { kinetic(c, "PONÉS", 150, 540, { size: L.t1, t: tt }); const r = kinetic(c, "$1.", 150, 860, { size: L.t1, t: tt - 0.25, color: "#a97d12" }); swash(c, 150, 898, r.w, seg(t, 1.75, 2.2), C.gold, 16); }
    c.restore();
  }

  function scene1(c, t, j) {
    // the V: macro → pull-back → breathes → its coins rush together into a single coin
    const k = E.inOutExpo(seg(t, -0.12, 1.45)), st = 1 - spring(t - 1.0, 1.1, 0.7);
    const co = seg(t, 2.42, 3.06); v = t < 0.8 ? vHi : vLo; only(v);
    const sc = L.vs * Math.pow(P ? 5.2 : 4.6, 1 - k);
    v.scale.setScalar(sc); const px = lerp(P ? 700 : 760, L.v[0], k), py = lerp(P ? 700 : 820, L.v[1], k), go = E.inOutCubic(co);
    v.position.set(g.sx(lerp(px, cx, go)), g.sy(lerp(py, cy, go)), 0);
    v.rotation.set(-0.2 + Math.sin(t * 1.1) * 0.07 + (1 - k) * 0.25, 0.42 + Math.sin(t * 0.9 + 0.5) * 0.24 - (1 - k) * 0.75 + t * 0.04, 0.05 + (1 - k) * 0.55 + st * 0.0);
    if (co > 0) { v.rotation.x *= 1 - go; v.rotation.y *= 1 - go; v.rotation.z *= 1 - go; }
    const Rf = 210 / sc, T = new THREE.Vector3(), D = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1);
    for (let i = 0; i < N; i++) {
      const s = (i + 0.5) / N, p = curve.getPointAt(s), d = curve.getPointAt(clamp(s + 0.006)).sub(curve.getPointAt(clamp(s - 0.006))).normalize();
      const w = 1 + 0.2 * Math.sin(s * 34 - t * 3.4) + 0.1 * Math.sin(s * 13 + t * 2.3), cap = Math.min(1, Math.min(s, 1 - s) * 40 + 0.35);
      let r = 7 * w * Math.sqrt(cap), th = 1 / w;
      const m = E.inOutCubic(clamp(co * 1.7 - Math.abs(s - 0.5) * 1.35)); 
      if (m > 0) { const a = (1 - m) * m * 5 + s * 6; T.set(Math.cos(a) * (1 - m) * m * 60, Math.sin(a) * (1 - m) * m * 60, (s - 0.5) * 3); p.lerp(T, m); D.copy(d).lerp(Z, m); if (D.lengthSq() < 0.01) D.copy(Z); d.copy(D.normalize()); r = lerp(r, Rf * (0.55 + 0.45 * m), m); th = lerp(th, 0.25, m); }
      if (m > 0.93 && Math.abs(s - 0.5) < 0.42 && i % 6) r = 1e-4; // buried inside the merged coin: skip the overdraw
      setInst(v, i, p, d, r, hue(s * 9 - t * 0.55), th);
    }
    flush(v, N); const el = g.render(j[0], j[1]);
    softShadow(c, el, 26 + (1 - k) * 60, 46 + (1 - k) * 60, 0.34, W, H, (1 - k) * 0.2); c.drawImage(el, 0, 0, W, H);
  }

  const heroCoin = (c, t, j) => {
    const a = spring(t - 3.02, 2.2, 0.5), f = E.inOutCubic(seg(t, 3.42, 3.98)), R0 = 210, R = lerp(R0 * (0.92 + 0.08 * a), 34, E.inCubic(f)), arc = Math.sin(f * Math.PI) * -(P ? 260 : 210);
    only(hero); hero.scale.setScalar(R); hero.position.set(g.sx(lerp(cx, card.slot[0], f)), g.sy(lerp(cy, card.slot[1], f) + arc), 60);
    hero.rotation.set(-0.18 * (1 - f) + Math.sin(t * 5) * 0.08 * (1 - f), Math.PI * 2 * E.outCubic(seg(t, 3.02, 3.55)) + Math.PI * 4 * E.inOutCubic(seg(t, 3.4, 4.05)) - 0.35 * (1 - f), 0.1 * (1 - f));
    const el = g.render(j[0], j[1]); softShadow(c, el, 20, 36 * (1 - f) + 5, 0.32, W, H); c.drawImage(el, 0, 0, W, H);
  };

  function adCard(c, t, j) {
    const a = spring(t - 3.36, 1.9, 0.62), land = t - 3.98, bump = land > 0 ? Math.exp(-land * 9) * Math.sin(land * 34) * 9 : 0;
    const press = E.outCubic(seg(t, 4.94, 5.0)) * (1 - E.outCubic(seg(t, 5.04, 5.2))), push = 1 + 0.075 * smooth(seg(t, 3.6, 5.2)), ui = (d) => E.outCubic(seg(t, 3.42 + d, 3.82 + d));
    c.save(); c.translate(cx, cy + bump + (1 - a) * 420); c.scale(push * lerp(0.82, 1, a), push * lerp(0.82, 1, a)); c.rotate((1 - a) * -0.07 + bump * 0.0008); c.translate(-cx, -cy); c.globalAlpha = clamp((t - 3.36) / 0.12);
    const K = card; shadowRR(c, K.x, K.y, K.w, K.h, 48, 90, 46, "rgba(74,52,14,.26)"); shadowRR(c, K.x, K.y, K.w, K.h, 48, 14, 5, "rgba(74,52,14,.14)");
    rr(c, K.x, K.y, K.w, K.h, 48); c.fillStyle = C.white; c.fill();
    // creative
    const [ix, iy, iw, ih] = K.im; c.save(); rr(c, ix, iy, iw, ih, 26); c.clip(); const z = 1.05 + 0.1 * seg(t, 3.4, 5.5), s = Math.max(iw / img.width, ih / img.height) * z; c.drawImage(img, ix + iw / 2 - (img.width * s) / 2, iy + ih * 0.5 - img.height * s * (P ? 0.36 : 0.5), img.width * s, img.height * s);
    const gr = c.createLinearGradient(0, iy + ih - 190, 0, iy + ih); gr.addColorStop(0, "rgba(15,13,10,0)"); gr.addColorStop(1, "rgba(15,13,10,.82)"); c.fillStyle = gr; c.fillRect(ix, iy + ih - 190, iw, 190);
    text(c, "LIONS", ix + 30, iy + ih - 62, { size: 60, font: BEBAS, weight: 400, color: C.white }); text(c, "Ropa desde Bs 199", ix + 31, iy + ih - 30, { size: 23, weight: 600, color: "rgba(255,253,249,.9)" }); c.restore();
    // form
    const row = (d, f) => { const k = ui(d); c.save(); c.globalAlpha *= k; c.translate(0, (1 - k) * 34); f(); c.restore(); };
    row(0.05, () => { text(c, "Nuevo anuncio", K.col, K.ty, { size: 54, weight: 700, ls: -1.4 }); text(c, "Facebook, Instagram y TikTok", K.col, K.ty + 44, { size: 25, weight: 500, color: "#7a7263" }); });
    const by = K.slot[1];
    row(0.11, () => { rr(c, K.col, by - 58, K.cw, 116, 26); c.fillStyle = "#f3eee4"; c.fill(); c.setLineDash([7, 8]); c.lineWidth = 3; c.strokeStyle = "#b9ad94"; c.globalAlpha *= 1 - seg(t, 3.95, 4.02); c.beginPath(); c.arc(K.slot[0] + 6, by, 35, 0, 7); c.stroke(); c.setLineDash([]); });
    row(0.13, () => { text(c, "Presupuesto", K.col + 100, by + 10, { size: 30, weight: 600 }); const on = land > 0, b = on ? 1 + 0.35 * Math.exp(-land * 8) * smooth(clamp(land / 0.06)) : 1; c.save(); c.translate(K.col + K.cw - 34, by + 21); c.scale(b, b); text(c, on ? "$1" : "$0", 0, 0, { size: 66, font: BEBAS, weight: 400, align: "right", color: on ? "#a97d12" : "#b9ad94" }); c.restore(); });
    if (!P || true) row(0.17, () => { text(c, "Objetivo", K.col, by + 118, { size: 26, weight: 500, color: "#7a7263" }); text(c, "Ventas por WhatsApp", K.col + K.cw, by + 118, { size: 26, weight: 700, align: "right" }); });
    row(0.21, () => { const [bx, y, bw, bh] = btn, hv = seg(t, 4.72, 4.85); c.save(); c.translate(bx + bw / 2, y + bh / 2); c.scale(1 - press * 0.045 + hv * 0.012, 1 - press * 0.045 + hv * 0.012); c.translate(-bw / 2, -bh / 2); rr(c, 0, 0, bw, bh, 52); c.fillStyle = mix(C.ink, "#2b251b", hv); c.fill(); text(c, "Publicar", bw / 2, bh / 2 + 12, { size: 34, weight: 700, color: C.bone, align: "center" }); c.restore(); });
    if (land > 0) ticks(c, K.slot[0] + 6, by, land, 62, C.gold, 12, 5);
    c.restore();
    if (t < 3.99) { c.save(); heroCoin(c, t, j); c.restore(); }
    else { // coin seated in its slot, moving with the card
      only(hero); const q = (x, y) => [cx + (x - cx) * push, cy + bump + (y - cy) * push], [hx, hy] = q(K.slot[0] + 6, by); hero.scale.setScalar(35 * push * (1 + 0.18 * Math.exp(-land * 10) * smooth(clamp(land / 0.06)))); hero.position.set(g.sx(hx), g.sy(hy), 60); hero.rotation.set(0, Math.exp(-land * 3) * Math.sin(land * 13) * 0.9, 0);
      c.drawImage(g.render(j[0], j[1]), 0, 0, W, H);
    }
    const m = E.inOutCubic(seg(t, 4.12, 4.82)), q = [cx + (bc[0] - cx) * push, cy + (bc[1] - cy) * push], sx = P ? 1000 : 1720, sy = P ? 1840 : 1130;
    cursor(c, lerp(sx, q[0], m) + Math.sin(m * Math.PI) * -60, lerp(sy, q[1], m) - Math.sin(m * Math.PI) * 50, P ? 2.3 : 2.1, press, 1 - seg(t, 5.12, 5.2));
  }

  function scene3(c, t, tf) {
    const M = cam(t), ink = E.inOutCubic(seg(t, 6.62, 7.5)), pop = spring(t - 5.78, 2.3, 0.5);
    c.fillStyle = mix(C.gold, C.ink, ink); c.fillRect(0, 0, W, H);
    if (ink > 0.2) { const r = c.createRadialGradient(L.fv.x, L.fv.y, 0, L.fv.x, L.fv.y, W * 0.6); r.addColorStop(0, alpha("#4a3508", 0.5 * ink)); r.addColorStop(1, alpha("#4a3508", 0)); c.fillStyle = r; c.fillRect(0, 0, W, H); }
    // rings from the first message
    for (let i = 0; i < 3; i++) { const k = seg(t, 5.84 + i * 0.12, 6.75 + i * 0.12); if (k > 0 && k < 1) { c.strokeStyle = alpha(C.white, 0.75 * (1 - k)); c.lineWidth = 7 * (1 - k); c.beginPath(); c.arc(cx, cy, 200 + E.outCubic(k) * (P ? 520 : 620), 0, 7); c.stroke(); } }
    const lit = litAt(t), cs = Math.cos(M.rot), sn = Math.sin(M.rot), u = field.sp * M.s, flash = Math.max(0, 1 - Math.abs(t - 9.62) / 0.22);
    const blow = E.inExpo(seg(t, 9.95, 10.45));
    const pr = (p) => { const x = (p.x - M.fx) * M.s, y = (p.y - M.fy) * M.s; return [M.x + x * cs - y * sn, M.y + x * sn + y * cs]; };
    let n = 0;
    for (let i = field.pts.length - 1; i >= 0; i--) {
      const p = field.pts[i], [x, y] = pr(p), on = clamp((lit - p.d - p.j * 0.05) * 14), first = i === 0;
      if (on > 0) n++;
      if (x < -u * 2 || x > W + u * 2 || y < -u * 2 || y > H + u * 2) continue;
      const wave = Math.exp(-Math.pow((lit - p.d - 0.03) * 16, 2)), pulse = t > 9.5 ? Math.exp(-Math.pow(((t - 9.5) * 2.6 - p.d) * 7, 2)) : 0, sz = (first ? (t < 6.6 ? pop : 1) : lerp(0.7, 1, on)) * (1 + 0.55 * wave * (1 - 0.0) * (first ? 0 : 1) + 0.6 * pulse);
      if (u > 60) { // close enough to read
        if (first ? t < 5.78 : t < 6.4) continue;
        const w = u * 0.88 * sz, h = w * 0.36; c.save(); c.translate(x, y); c.rotate(M.rot + (first ? (1 - pop) * -0.3 : 0)); c.globalAlpha = first ? 1 : seg(t, 6.4, 6.55) * 1;
        if (first && t < 7) { c.shadowColor = "rgba(60,38,0,.35)"; c.shadowBlur = 60; c.shadowOffsetY = 30; }
        const col = mix(C.white, C.goldHi, p.d * 9); bubblePath(c, w, h * lerp(1.0, 1.9, clamp((200 - u) / 140))); c.fillStyle = on > 0.5 || first ? col : mix("#e9c763", "#4a3d20", ink); c.fill(); c.shadowColor = "transparent";
        const ta = clamp((u - 110) / 120); if (ta > 0) { c.globalAlpha *= ta; const msg = MSG[first ? 0 : 1 + (i % (MSG.length - 1))]; c.font = `700 100px ${SANS}`; const fs = Math.min(h * 0.36, (w * 0.8 * 100) / c.measureText(msg).width); text(c, msg, 0, fs * 0.35, { size: fs, weight: 700, color: C.ink, align: "center", ls: -h * 0.008 }); } c.restore();
      } else {
        const w = u * 0.98 * sz, h = w * 0.875, ci = on < 0.5 ? STEPS : Math.min(STEPS - 1, Math.floor(p.d * STEPS * (1 - flash * 0.8)));
        let X = x, Y = y; if (blow > 0) { const dx = x - L.fv.x, dy = y - L.fv.y; X += dx * blow * 2.5; Y += dy * blow * 2.5; }
        c.globalAlpha = on < 0.5 ? 0.85 : 1; c.drawImage(spr[ci], X - w / 2, Y - h / 2, w, h); c.globalAlpha = 1;
      }
    }
    // counter
    const na = seg(t, 7.35, 7.75) * (1 - seg(t, 9.95, 10.2)); if (na > 0) {
      const cnt = countAt(tf), kick = 1 + 0.07 * Math.exp(-Math.max(0, t - 9.5) * 7) * smooth(seg(t, 9.5, 9.56)), q = L.num;
      c.save(); c.globalAlpha = na; c.translate(q.x, q.y + (1 - E.outCubic(seg(t, 7.35, 7.9))) * 90 - E.inCubic(seg(t, 9.95, 10.2)) * 60); c.scale(kick, kick); text(c, fmt(cnt), 0, 0, { size: q.s, font: BEBAS, weight: 400, color: C.bone, align: q.al });
      const a2 = E.outCubic(seg(t, 7.7, 8.1)); c.globalAlpha *= a2; const fs = P ? 46 : 42; text(c, "conversaciones de WhatsApp", q.al === "center" ? 0 : 6, fs * 1.75, { size: fs, weight: 700, color: C.bone, align: q.al }); text(c, "Caso LIONS, a Bs 1,40 cada una", q.al === "center" ? 0 : 6, fs * 3.1, { size: fs * 0.76, weight: 500, color: C.goldHi, align: q.al }); c.restore();
    }
    return n;
  }
  // V-shaped shutters: gold, bright gold, cream fly past the camera
  const VF = [[3, 3], [37, 3], [50, 30.4], [63, 3], [97, 3], [50, 84]];
  const vWipe = (c, t, j) => [[C.gold, 0], [C.goldHi, 0.07], [C.cream, 0.14]].forEach(([col, d]) => { const k = seg(t, 9.98 + d, 10.42 + d); if (k <= 0) return; const s = 0.02 * Math.pow((Math.max(W, H) / 9) / 0.02, E.inOutCubic(k) * 0.999), ay = 52; c.fillStyle = col; if (k >= 1) return col === C.cream ? scene4(c, t, j) : c.fillRect(0, 0, W, H); c.beginPath(); VF.forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](lerp(L.fv.x, cx, k) + (x - 50) * s, lerp(L.fv.y, cy, k) + (y - ay) * s)); c.closePath(); if (col === C.cream && t > 10.29) { c.save(); c.clip(); scene4(c, t, j); c.restore(); } else c.fill(); });

  function scene4(c, t, j) {
    const tt = t - 10.28; c.fillStyle = C.cream; c.fillRect(0, 0, W, H); only(rain);
    const D = new THREE.Vector3(), Q = new THREE.Vector3();
    // specks
    for (let i = 0; i < 90; i++) { const a = rnd(i, 1) * 6.283, sp = 0.35 + rnd(i, 2) * 0.9, k = E.outExpo(clamp(tt / 1.5)), r = sp * Math.hypot(W, H) * 0.62 * k, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * (P ? 1.1 : 0.8) + tt * tt * 16; c.save(); c.translate(x, y); c.rotate(a + tt * (2 + rnd(i, 3) * 4) * (i % 2 ? 1 : -1)); c.scale(1, Math.cos(tt * (3 + rnd(i, 4) * 4) + i)); c.fillStyle = [C.gold, C.ink, C.goldHi, "#a97d12"][i % 4]; const s = 5 + rnd(i, 5) * 9; if (i % 3) c.fillRect(-s / 2, -s, s, s * 2); else { c.beginPath(); c.arc(0, 0, s * 0.6, 0, 7); c.fill(); } c.restore(); }
    for (let i = 0; i < RAIN; i++) {
      const a = (i / RAIN) * 6.283 * 5 + rnd(i, 7) * 0.7, ring = P ? 0.62 + rnd(i, 8) * 0.5 : 0.66 + rnd(i, 8) * 0.45, k = E.outExpo(clamp(tt / 1.7)) * (1 + tt * 0.035);
      const EX = 0, hx = P ? 620 : 900, hy = P ? 460 : 400; let ax = Math.cos(a) * W * (P ? 0.5 : 0.5) * ring, ay = Math.sin(a) * H * (P ? 0.47 : 0.52) * ring; const q0 = Math.max(Math.abs(ax) / hx, Math.abs(ay) / hy); if (q0 < 1) { ay += Math.sign(ay || 1) * (1 - q0) * hy; ax += P ? 0 : Math.sign(ax) * (1 - q0) * 300; } // keep the words clear
      const x = ax * k, y = ay * k - tt * tt * (4 + rnd(i, 9) * 10), z = (rnd(i, 10) - 0.35) * 420 * k;
      const q = tt * (1.3 + rnd(i, 11) * 1.6) + (1 - clamp(tt / 1.4)) ** 2 * 9 + i; D.set(Math.sin(q) * 0.9, Math.cos(q * 0.7 + i), 0.55 + 0.5 * Math.sin(q * 0.5)).normalize();
      setInst(rain, i, Q.set(x, y, z), D, Math.max(0.01, (P ? 46 : 44) * (0.75 + rnd(i, 12) * 0.85) * clamp(tt / 0.12)), hue(i * 1.7), 1);
    }
    flush(rain, RAIN); const el = g.render(j[0], j[1]); softShadow(c, el, 16, 30, 0.2, W, H); c.drawImage(el, 0, 0, W, H);
    const kt = t - 10.42, o = 1; const gold = "#a97d12";
    if (P) { kinetic(c, "TIENEN QUE", cx, 890, { size: 262, t: kt, align: "center" }); const r = kinetic(c, "VOLVER $3.", cx, 1140, { size: 290, t: kt - 0.32, align: "center", colorAt: (i) => (i >= 7 ? gold : C.ink) }); swash(c, r.x + r.w * 0.69, 1178, r.w * 0.31, seg(t, 11.45, 11.9), C.gold, 15); }
    else { kinetic(c, "TIENEN QUE", cx, 520, { size: 300, t: kt, align: "center" }); const r = kinetic(c, "VOLVER $3.", cx, 795, { size: 334, t: kt - 0.32, align: "center", colorAt: (i) => (i >= 7 ? gold : C.ink) }); swash(c, r.x + r.w * 0.69, 834, r.w * 0.31, seg(t, 11.45, 11.9), C.gold, 16); }
  }

  function wipe(c, t) { // diagonal bars rising from the lower right
    const cols = [C.goldHi, C.gold, "#8a6413", C.ink], D = Math.hypot(W, H); c.save(); c.translate(cx, cy); c.rotate(-0.3);
    cols.forEach((col, i) => { const k = E.inOutCubic(seg(t, 12.92 + i * 0.07, 13.42 + i * 0.07)); if (k > 0) { c.fillStyle = col; c.fillRect(-D, lerp(D * 0.72, -D, k), D * 2, D * 2.2); } }); c.restore();
  }
  function logo(c, t) {
    const tt = t - 13.42, size = P ? 104 : 150, y = cy + size * 0.35; if (tt <= 0) return;
    c.font = `700 ${size}px ${SANS}`; const a = c.measureText("VARRIC ").width; c.font = `400 ${size}px ${SANS}`; const b = c.measureText("ADS").width; const vw = size * 1.12, gap = size * 0.34, X = cx - (vw + gap + a + b) / 2, z = 1 + 0.03 * seg(tt, 0, 2.2);
    c.save(); c.translate(cx, cy); c.scale(z, z); c.translate(-cx, -cy); vmark(c, X, y - size * 0.86, size * 0.985, C.gold, 7, E.inOutCubic(seg(tt, 0, 0.75)));
    kinetic(c, "VARRIC", X + vw + gap, y, { size, t: tt - 0.12, font: SANS, color: C.bone, stagger: 0.05, weight: 700 }); kinetic(c, "ADS", X + vw + gap + a, y, { size, t: tt - 0.42, font: SANS, color: C.gold, stagger: 0.05, weight: 400 });
    const k = E.outCubic(seg(tt, 0.75, 1.2)); c.globalAlpha = k; text(c, "Somos una agencia de ventas.", cx, y + size * 1.02 + (1 - k) * 24, { size: size * 0.32, weight: 500, color: "#cfc5b2", align: "center" }); c.restore();
  }

  return function draw(c, t, j, tf) {
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
    if (t < 5.75) { c.fillStyle = C.cream; c.fillRect(0, 0, W, H); if (t < 3.06) { scene1(c, t, j); type1(c, t); } if (t >= 3.02 && t < 3.36) heroCoin(c, t, j); if (t >= 3.36) adCard(c, t, j); const p = 1.075; ripple(c, cx + (bc[0] - cx) * p, cy + (bc[1] - cy) * p, t - 5.06, 0.72, Math.hypot(W, H) * 0.95, [C.goldHi, "#fff6dc", C.gold]); }
    else if (t < 10.58) { scene3(c, t, tf); vWipe(c, t, j); }
    else { if (t < 13.7) scene4(c, t, j); if (t > 12.9) wipe(c, t); logo(c, t); }
  };
}
