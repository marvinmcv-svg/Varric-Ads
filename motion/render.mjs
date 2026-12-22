/**
 * node motion/render.mjs <film> <WxH> <out.mp4> [--stills 0.5,1.2 dir] [--from s --to s]
 * Starts its own asset server, so every run sees the files as they are on disk. Renders silent, visually lossless video; audio is muxed by build.sh.
 */
import { createRequire } from "node:module"; import http from "node:http"; import { spawn } from "node:child_process"; import fs from "node:fs"; import { createServer } from "vite";
const require = createRequire(import.meta.url); const { chromium } = require("playwright");
const [film, size, out, ...rest] = process.argv.slice(2), opt = (k) => { const i = rest.indexOf(k); return i < 0 ? null : rest[i + 1]; };
const [W, H] = size.split("x").map(Number), fps = 60;
const vite = await createServer({ configFile: new URL("./vite.config.mjs", import.meta.url).pathname, logLevel: "error" }); await vite.listen(); const origin = `http://localhost:${vite.httpServer.address().port}`;
const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--force-color-profile=srgb"] });
const open = async () => { const p = await b.newPage({ viewport: { width: W, height: H } }); p.on("pageerror", (e) => console.log("ERR", e.message)); await p.goto(`${origin}/motion/index.html?film=${film}&size=${size}&fps=${fps}`); await p.waitForFunction("window.ready", null, { timeout: 60000 }); return p; };
if (opt("--stills")) {
  const p = await open(), dir = rest[rest.indexOf("--stills") + 2]; fs.mkdirSync(dir, { recursive: true });
  for (const t of opt("--stills").split(",").map(Number)) { const r = await p.evaluate((t) => still(t), t); await p.screenshot({ path: `${dir}/${t.toFixed(2).padStart(5, "0")}.png` }); console.log(t, r); }
  await b.close(); await vite.close(); process.exit(0);
}
const pages = [await open(), await open()], meta = await pages[0].evaluate("meta"); fs.writeFileSync(out.replace(/\.\w+$/, ".json"), JSON.stringify(meta));
const F0 = Math.round((opt("--from") ?? 0) * fps), F1 = Math.round((opt("--to") ?? meta.dur) * fps), wait = new Map();
const srv = http.createServer((q, r) => { r.setHeader("access-control-allow-origin", "*"); const ch = []; q.on("data", (d) => ch.push(d)); q.on("end", () => { wait.set(+q.url.slice(1), Buffer.concat(ch)); r.end("ok"); }); }).listen(0); const port = srv.address().port;
const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", size, "-r", fps, "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv444p", "-c:v", "libx264", "-preset", "veryfast", "-crf", "8", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", out], { stdio: ["pipe", "inherit", "inherit"] });
let next = F0, write = F0, busy = false; const t0 = Date.now();
const flush = async () => { if (busy) return; busy = true; while (wait.has(write)) { const d = wait.get(write); wait.delete(write); if (!ff.stdin.write(d)) await new Promise((r) => ff.stdin.once("drain", r)); write++; if (write % 30 === 0) console.log(`${film} ${size} ${write - F0}/${F1 - F0} ${((Date.now() - t0) / 1000).toFixed(0)}s`); } busy = false; };
await Promise.all(pages.map(async (p) => { while (next < F1) { const f = next++; while (f - write > 12) await new Promise((r) => setTimeout(r, 40)); await p.evaluate(([f, u]) => renderTo(f, u), [f, `http://localhost:${port}/${f}`]); await flush(); } }));
await flush(); ff.stdin.end(); await new Promise((r) => ff.on("close", r)); srv.close(); await b.close(); await vite.close(); console.log("done", out, ((Date.now() - t0) / 1000).toFixed(0) + "s");

process.exit(0);
