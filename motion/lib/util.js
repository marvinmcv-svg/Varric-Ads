/** Timing + drawing helpers shared by every film. All motion is a pure function of t (seconds). */
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const smooth = (x) => x * x * (3 - 2 * x);
export const E = {
  outExpo: (x) => (x >= 1 ? 1 : (1 - Math.pow(2, -10 * x)) / (1 - Math.pow(2, -10))),
  inExpo: (x) => (x <= 0 ? 0 : Math.pow(2, 10 * x - 10)),
  inOutExpo: (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? Math.pow(2, 20 * x - 10) / 2 : (2 - Math.pow(2, -20 * x + 10)) / 2),
  outQuint: (x) => 1 - Math.pow(1 - x, 5), outCubic: (x) => 1 - Math.pow(1 - x, 3),
  inCubic: (x) => x * x * x, inQuint: (x) => x ** 5, inQuad: (x) => x * x,
  inOutCubic: (x) => (x < 0.5 ? 4 * x ** 3 : 1 - Math.pow(-2 * x + 2, 3) / 2),
  inOutQuint: (x) => (x < 0.5 ? 16 * x ** 5 : 1 - Math.pow(-2 * x + 2, 5) / 2),
};
/** Damped spring 0→1 starting at t=0. f = Hz, z = damping ratio (<1 overshoots). */
export function spring(t, f = 2.4, z = 0.55) {
  if (t <= 0) return 0;
  const w = 2 * Math.PI * f, wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t));
}
/** Deterministic random. */
export const rnd = (i, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };

export const C = { cream: "#f3eee4", ink: "#0f0d0a", ink2: "#1a1712", bone: "#f4efe4", gold: "#d9ab2c", goldHi: "#f2cf63", goldInk: "#8a6d1c", mute: "#8b8374", line: "#e2dacb", white: "#fffdf9", wa: "#1fa855" };
export const mix = (a, b, k) => {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b);
  return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp(k)))).join(",")})`;
};
export const alpha = (h, a) => { const p = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); return `rgba(${p.join(",")},${clamp(a)})`; };
export const BEBAS = '"Bebas Neue"', SANS = '"Montserrat Variable"';

export function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); }
/** Soft drop shadow without ctx.filter: canvas shadow only, shape drawn off-screen. */
export function shadowRR(c, x, y, w, h, r, blur, dy, col) {
  c.save(); const m = c.getTransform(), s = Math.hypot(m.a, m.b), O = 6000;
  c.shadowColor = col; c.shadowBlur = blur * s; c.shadowOffsetX = O * s; c.shadowOffsetY = dy * s;
  const ang = Math.atan2(m.b, m.a); // shadow offset ignores rotation, so push the source along the local x axis
  c.shadowOffsetX = O * s * Math.cos(ang); c.shadowOffsetY = O * s * Math.sin(ang) + dy * s;
  rr(c, x - O, y, w, h, r); c.fillStyle = "#000"; c.fill(); c.restore();
}
export function text(c, s, x, y, { size = 40, font = SANS, weight = 600, color = C.ink, align = "left", ls = 0, base = "alphabetic" } = {}) {
  c.font = `${weight} ${size}px ${font}`; c.fillStyle = color; c.textAlign = align; c.textBaseline = base; c.letterSpacing = `${ls}px`; c.fillText(s, x, y); c.letterSpacing = "0px";
}
/**
 * Kinetic type: each letter is thrown up into place on a spring, tilted and faded, left to right.
 * `out` (0→1) sends the word away. Per-letter colors via `colorAt(i,ch)`.
 */
export function kinetic(c, s, x, y, { size, t, stagger = 0.045, f = 2.1, z = 0.62, color = C.ink, align = "left", ls = 0, rise = 0.95, colorAt, font = BEBAS, weight = 400 } = {}) {
  c.save(); c.font = `${weight} ${size}px ${font}`; c.textBaseline = "alphabetic"; c.textAlign = "left"; c.letterSpacing = `${ls}px`;
  const total = c.measureText(s).width; const x0 = align === "center" ? x - total / 2 : align === "right" ? x - total : x;
  c.letterSpacing = "0px";
  for (let i = 0, n = 0; i < s.length; i++) {
    if (s[i] === " ") continue;
    const lt = t - n++ * stagger; if (lt <= 0) continue;
    c.letterSpacing = `${ls}px`; const w0 = c.measureText(s.slice(0, i)).width, w1 = c.measureText(s.slice(0, i + 1)).width; c.letterSpacing = "0px";
    const k = spring(lt, f, z), cw = w1 - w0;
    c.save(); c.globalAlpha *= clamp(lt / 0.13);
    c.translate(x0 + w0 + cw / 2, y + (1 - k) * size * rise); c.rotate((1 - k) * 0.22); 
    c.fillStyle = colorAt ? colorAt(i, s[i]) : color; c.fillText(s[i], -cw / 2, 0); c.restore();
  }
  c.restore(); return { x: x0, w: total };
}
/** Hand-drawn double underline, drawn on with k 0→1. */
export function swash(c, x, y, w, k, color, th = 12) {
  const stroke = (pts, kk, lw) => {
    if (kk <= 0) return; const N = 48; c.beginPath();
    const B = (u) => { const [a, b, d, e] = pts, v = 1 - u; return [0, 1].map((i) => v ** 3 * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * d[i] + u ** 3 * e[i]); };
    const up = [], dn = [];
    for (let i = 0; i <= N; i++) { const u = (i / N) * kk, p = B(u), h = (lw / 2) * (0.35 + 0.65 * Math.sin(Math.PI * clamp(0.12 + u * 0.8))); up.push([p[0], p[1] - h]); dn.unshift([p[0], p[1] + h]); }
    [...up, ...dn].forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); c.fillStyle = color; c.fill();
  };
  stroke([[x, y + th * 0.9], [x + w * 0.3, y - th * 0.6], [x + w * 0.7, y - th * 1.1], [x + w, y - th * 0.1]], E.outCubic(seg(k, 0, 0.65)), th);
  stroke([[x + w * 0.96, y + th * 0.9], [x + w * 0.7, y + th * 0.7], [x + w * 0.45, y + th * 1.5], [x + w * 0.3, y + th * 2.7]], E.outCubic(seg(k, 0.55, 1)), th * 0.62);
}
const CUR = new Path2D("M0 0 L0 30 L7.6 23.4 L12.6 35 L18.2 32.6 L13.2 21.2 L23 20.6 Z");
export function cursor(c, x, y, s, press = 0, a = 1) {
  c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(-0.08); c.scale(s * (1 - press * 0.16), s * (1 - press * 0.16));
  c.save(); c.shadowColor = "rgba(0,0,0,.35)"; c.shadowBlur = 14; c.shadowOffsetY = 8; c.fillStyle = "#fff"; c.lineJoin = "round"; c.lineWidth = 5; c.strokeStyle = "#fff"; c.stroke(CUR); c.restore();
  c.fillStyle = C.ink; c.fill(CUR); c.restore();
}
/** Radial tick burst around a click. */
export function ticks(c, x, y, t, r, color, n = 10, lw = 4) {
  const k = seg(t, 0, 0.42); if (k <= 0 || k >= 1) return; const a = E.outCubic(k), b = E.outCubic(seg(k, 0.25, 1));
  c.save(); c.strokeStyle = color; c.lineWidth = lw * (1 - k * 0.7); c.lineCap = "round"; c.beginPath();
  for (let i = 0; i < n; i++) { const q = (i / n) * Math.PI * 2 + 0.3; c.moveTo(x + Math.cos(q) * r * (0.45 + b * 0.8), y + Math.sin(q) * r * (0.45 + b * 0.8)); c.lineTo(x + Math.cos(q) * r * (0.5 + a), y + Math.sin(q) * r * (0.5 + a)); }
  c.stroke(); c.restore();
}
/** Expanding colored rings that fill the frame: the reference's "button swallows the screen". */
export function ripple(c, x, y, t, dur, R, cols) {
  cols.forEach((col, i) => { const k = seg(t, i * dur * 0.13, dur * 0.62 + i * dur * 0.19); if (k <= 0) return; c.fillStyle = col; c.beginPath(); c.arc(x, y, R * E.inOutCubic(k), 0, 7); c.fill(); });
}
export const V_D = "M61 53.5L37 3H3L50 84L97 3H63L39 53.5";
const VP = new Path2D(V_D);
export function vmark(c, x, y, h, color, lw = 5, k = 1) {
  c.save(); const s = h / 88; c.translate(x, y); c.scale(s, s); c.strokeStyle = color; c.lineWidth = lw; c.miterLimit = 10;
  if (k < 1) c.setLineDash([380 * k, 400]); c.stroke(VP); c.restore();
}
/** VARRIC ADS lockup. Returns width. (x,y) = left baseline. */
export function wordmark(c, x, y, size, col = C.ink, col2 = C.goldInk, align = "left") {
  c.save(); c.textBaseline = "alphabetic"; c.textAlign = "left"; const f = (w) => (c.font = `${w} ${size}px ${SANS}`);
  f(700); const a = c.measureText("VARRIC ").width; f(400); const b = c.measureText("ADS").width; const vm = size * 0.98 * (100 / 88) * 0.9, gap = size * 0.34, W = vm + gap + a + b;
  const X = align === "center" ? x - W / 2 : x; vmark(c, X, y - size * 0.8, size * 0.88, col2, 7);
  f(700); c.fillStyle = col; c.fillText("VARRIC ", X + vm + gap, y); f(400); c.fillStyle = col2; c.fillText("ADS", X + vm + gap + a, y); c.restore(); return W;
}
export const fmt = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
