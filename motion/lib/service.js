/** Shared grammar of the 4:5 service films: footer, loop shutter, frame sequences. */
import { C, E, SANS, lerp, mix, seg, text, wordmark } from "./util.js";
import { load } from "./stage.js";
export const VF = [[3, 3], [37, 3], [50, 30.4], [63, 3], [97, 3], [50, 84]];
/** Service name + brand, like the footer of their carousels. */
export function footer(c, W, H, name, t, dark, onGold = false) {
  const k = E.outCubic(seg(t, 0.15, 0.6)); c.save(); c.globalAlpha *= k; wordmark(c, 64, H - 62, 34, dark ? C.bone : C.ink, dark ? C.gold : onGold ? C.ink : C.goldInk);
  text(c, name, W - 64, H - 62, { size: 30, weight: 600, align: "right", color: dark ? "#cfc5b2" : onGold ? C.ink : "#4a453c" }); c.restore();
}
/** V-shaped shutter. The last one closes onto the first frame's colour, so the film loops without a cut. */
export function shutter(c, W, H, t, t0, cols, dur = 0.42) {
  cols.forEach((col, i) => { const k = seg(t, t0 + i * 0.07, t0 + dur + i * 0.07); if (k <= 0) return; c.fillStyle = col; if (k >= 1) return c.fillRect(0, 0, W, H); const s = 0.02 * Math.pow(H / 9 / 0.02, E.inOutCubic(k)); c.beginPath(); VF.forEach(([x, y], j) => c[j ? "lineTo" : "moveTo"](W / 2 + (x - 50) * s, H / 2 + (y - 52) * s)); c.closePath(); c.fill(); });
}
export const sequence = (dir, n) => Promise.all(Array.from({ length: n }, (_, i) => load(`/motion/assets/${dir}/${String(i + 1).padStart(3, "0")}.jpg`)));
export function cover(c, im, x, y, w, h, fy = 0.5, z = 1) { const s = Math.max(w / im.width, h / im.height) * z; c.drawImage(im, x + w / 2 - (im.width * s) / 2, y + h * fy - im.height * s * fy, im.width * s, im.height * s); }
export const GOLDTX = "#a97d12";
export { lerp, mix, SANS };
