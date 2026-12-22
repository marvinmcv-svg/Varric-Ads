import { Gold } from "./gold.js";
/** Offline frame host: draws film frames with sub-frame motion blur and streams raw RGBA to render.mjs. */
export async function load(src) { const i = new Image(); i.src = src; await i.decode(); return createImageBitmap(i); }
const small = document.createElement("canvas"), sx = small.getContext("2d");
/** Contact/drop shadow from a rendered layer's alpha: blurred at 1/8 size, tinted, offset down. */
export function softShadow(c, el, blur, dy, a, W, H, grow = 0, col = "#3b2708") {
  const k = 8; small.width = W / k; small.height = H / k; sx.filter = `blur(${blur / k}px)`; sx.drawImage(el, 0, 0, W / k, H / k); sx.filter = "none"; sx.globalCompositeOperation = "source-in"; sx.fillStyle = col; sx.fillRect(0, 0, W, H); sx.globalCompositeOperation = "source-over";
  c.save(); c.globalAlpha *= a; c.imageSmoothingQuality = "high"; c.drawImage(small, (-W * grow) / 2, dy - (H * grow) / 2, W * (1 + grow), H * (1 + grow)); c.restore();
}
export async function stage({ film, W, H, fps }) {
  await Promise.all(['400 40px "Bebas Neue"', '400 40px "Montserrat Variable"', '500 40px "Montserrat Variable"', '600 40px "Montserrat Variable"', '700 40px "Montserrat Variable"'].map((f) => document.fonts.load(f, "Aéñ¿$×")));
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H; document.body.appendChild(cv);
  const c = cv.getContext("2d", { willReadFrequently: true }); c.textRendering = "geometricPrecision";
  const draw = await film.make({ W, H, portrait: H > W }); const acc = new Float32Array(W * H * 4), out = new Uint8ClampedArray(W * H * 4);
  const tiny = document.createElement("canvas"); tiny.width = W / 20; tiny.height = H / 20; const tx = tiny.getContext("2d", { willReadFrequently: true });
  const sig = () => { tx.drawImage(cv, 0, 0, tiny.width, tiny.height); return tx.getImageData(0, 0, tiny.width, tiny.height).data; };
  const SH = 0.62; // shutter, fraction of a frame
  const jit = (i, n) => [((i * 0.7549) % 1) - 0.5, ((i * 0.5698) % 1) - 0.5];
  return {
    frame(f, { min = 4, max = 11 } = {}) {
      const at = (u) => f / fps + (u - 0.5) * (SH / fps), t0 = performance.now();
      const grab = () => { const d = c.getImageData(0, 0, W, H).data; for (let i = 0; i < d.length; i++) acc[i] += d[i]; };
      acc.fill(0); Gold.quality = 1; draw(c, Math.max(0, at(0)), jit(0), f / fps); const a = sig(); grab(); draw(c, Math.max(0, at(1)), jit(1), f / fps); const b = sig(); grab();
      let hot = 0; for (let i = 0; i < a.length; i += 4) { const d = Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); if (d > 30) hot++; }
      const n = Math.round(Math.min(max, min + (hot / (a.length / 4)) * 90));
      Gold.quality = n > 7 ? 0.6 : 1;
      for (let i = 1; i < n - 1; i++) { draw(c, Math.max(0, at(i / (n - 1))), jit(i + 1), f / fps); grab(); }
      let s = (f * 2654435761) >>> 0; // tiny dither hides 8-bit banding in the soft shadows
      for (let i = 0; i < acc.length; i += 4) { s = (s * 1664525 + 1013904223) >>> 0; const q = s / 4294967296; out[i] = acc[i] / n + q - 0.5; out[i + 1] = acc[i + 1] / n + q - 0.5; out[i + 2] = acc[i + 2] / n + q - 0.5; out[i + 3] = 255; }
      return { n, ms: performance.now() - t0, buf: out };
    },
    show(buf) { c.setTransform(1, 0, 0, 1, 0, 0); c.putImageData(new ImageData(buf, W, H), 0, 0); }, cv,
  };
}
