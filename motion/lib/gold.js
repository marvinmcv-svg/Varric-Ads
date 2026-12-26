/** 3D gold: reeded coins (instanced), a studio environment, and the coin-stack V. */
import * as THREE from "three";
import { clamp, lerp } from "./util.js";

function studio(renderer) {
  const s = new THREE.Scene();
  const box = (col, I, p, sz) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(...sz), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(I), side: THREE.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); s.add(m); };
  // Bright cream sweep with a dark horizon: reads as polished gold on a light set, not brown.
  const dome = new THREE.SphereGeometry(20, 48, 32), cols = [], P = dome.attributes.position, K = new THREE.Color();
  for (let i = 0; i < P.count; i++) {
    const y = P.getY(i) / 20, stops = [[-1, "#a58a63", 0.8], [-0.45, "#4a3418", 0.5], [-0.1, "#120a04", 0.25], [0.1, "#6d5330", 0.45], [0.42, "#d9c49a", 0.75], [1, "#fffaf0", 1.15]];
    let j = 0; while (j < stops.length - 2 && y > stops[j + 1][0]) j++; const k = clamp((y - stops[j][0]) / (stops[j + 1][0] - stops[j][0]));
    K.set(stops[j][1]).multiplyScalar(stops[j][2]).lerp(new THREE.Color(stops[j + 1][1]).multiplyScalar(stops[j + 1][2]), k); cols.push(K.r, K.g, K.b);
  }
  dome.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3)); s.add(new THREE.Mesh(dome, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  box("#ffffff", 14, [-6, 7, 7], [6.5, 2.6]);        // key
  box("#ffffff", 11, [10, 2, 3], [1.8, 11]);     // right rim
  box("#ff9d8a", 6, [-10, -2, 2], [2.6, 8]);  // rose edge
  box("#7fd0ff", 6, [5, -7, 4], [6, 1.6]);    // cool kick from below
  box("#fff8e8", 7, [1, 2.4, 12], [7, 1.6]);  // front fill
  box("#120a03", 1, [-3, -1.5, 10], [1.6, 7]);  // black flags = contrast
  box("#120a03", 1, [6, 1, 9], [1.2, 8]);
  const g = new THREE.PMREMGenerator(renderer); const rt = g.fromScene(s, 0.012); return rt.texture;
}
/** Coin of radius 1, thickness h, axis +Y, with a reeded edge and a raised rim. */
export function coinGeometry(h = 0.24, reeds = 72, detail = 1) {
  const prof = [[0, h / 2 - 0.035], [0.8, h / 2 - 0.035], [0.835, h / 2], [0.945, h / 2], [0.985, h / 2 - 0.02], [1, h / 2 - 0.05]];
  const P = [...prof, ...prof.slice().reverse().map(([r, y]) => [r, -y])]; const seg = reeds * (detail > 1 ? 6 : 4);
  const pos = [], idx = [], uv = []; const n = P.length;
  for (let i = 0; i <= seg; i++) for (let j = 0; j < n; j++) {
    const a = (i / seg) * Math.PI * 2; let r = P[j][0]; if (r > 0.99) r -= 0.018 * (0.5 + 0.5 * Math.cos(a * reeds)); 
    pos.push(Math.cos(a) * r, P[j][1], Math.sin(a) * r); uv.push(0.5 + Math.cos(a) * r * 0.5, 0.5 + (P[j][1] > 0 ? -1 : 1) * Math.sin(a) * r * 0.5);
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j, b = a + n; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  let g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  g = g.toNonIndexed(); // crease normals: split by angle
  return creased(g, 0.6);
}
/** Smooth rounded disc: one clean highlight per lamella when stacked. */
export function discGeometry(h = 0.3, seg = 72, K = 8) {
  const P = [new THREE.Vector2(0.0001, h * 0.5), new THREE.Vector2(0.72, h * 0.5)]; const e = h * 0.5;
  for (let i = 0; i <= K; i++) { const a = Math.PI / 2 - (i / K) * Math.PI; P.push(new THREE.Vector2(1 - e * 0.9 + Math.cos(a) * e * 0.9, Math.sin(a) * e)); }
  P.push(new THREE.Vector2(0.72, -h * 0.5), new THREE.Vector2(0.0001, -h * 0.5)); return new THREE.LatheGeometry(P.reverse(), seg);
}
function creased(g, ang) {
  const p = g.attributes.position, m = new Map(), key = (i) => `${p.getX(i).toFixed(4)},${p.getY(i).toFixed(4)},${p.getZ(i).toFixed(4)}`;
  const N = new Float32Array(p.count * 3), fn = [], A = new THREE.Vector3(), B = new THREE.Vector3(), D = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) { A.fromBufferAttribute(p, i); B.fromBufferAttribute(p, i + 1).sub(A); D.fromBufferAttribute(p, i + 2).sub(A); const v = B.clone().cross(D); fn.push(v); for (let k = 0; k < 3; k++) { const q = key(i + k); if (!m.has(q)) m.set(q, []); m.get(q).push(i / 3); } }
  const un = fn.map((v) => v.clone().normalize());
  for (let i = 0; i < p.count; i++) { const f = (i / 3) | 0, s = new THREE.Vector3(); for (const o of m.get(key(i))) if (un[o].dot(un[f]) > Math.cos(ang)) s.add(fn[o]); s.normalize(); N.set([s.x, s.y, s.z], i * 3); }
  g.setAttribute("normal", new THREE.BufferAttribute(N, 3)); return g;
}
function faceBump(label, color = false) {
  const S = 1024, c = document.createElement("canvas"); c.width = c.height = S; const x = c.getContext("2d");
  x.fillStyle = "#555"; x.fillRect(0, 0, S, S); x.translate(S / 2, S / 2);
  x.strokeStyle = "#999"; x.lineWidth = 7; x.beginPath(); x.arc(0, 0, S * 0.372, 0, 7); x.stroke();
  for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2; x.fillStyle = "#aaa"; x.beginPath(); x.arc(Math.cos(a) * S * 0.39, Math.sin(a) * S * 0.39, 5, 0, 7); x.fill(); }
  x.fillStyle = x.strokeStyle = "#fff";
  if (label) { x.font = `400 ${label.length > 1 ? 560 : 660}px "Bebas Neue"`; x.textAlign = "center"; x.textBaseline = "alphabetic"; x.fillText(label, 0, label.length > 1 ? 196 : 232); }
  else { const s = 5.2; x.scale(s, s); x.translate(-50, -46); x.lineWidth = 7; x.miterLimit = 10; x.stroke(new Path2D("M61 53.5L37 3H3L50 84L97 3H63L39 53.5")); }
  const b = document.createElement("canvas"); b.width = b.height = S; const y = b.getContext("2d"); y.filter = "blur(2.5px)"; y.drawImage(c, 0, 0);
  const t = new THREE.CanvasTexture(b); t.anisotropy = 8; if (!color) return t;
  // colour pass: the field sits a shade deeper so the raised mark reads at any size
  const d = y.getImageData(0, 0, S, S), q = d.data; for (let i = 0; i < q.length; i += 4) { const k = clamp((q[i] - 85) / 170); q[i] = lerp(226, 255, k); q[i + 1] = lerp(204, 255, k); q[i + 2] = lerp(168, 255, k); }
  y.filter = "none"; y.putImageData(d, 0, 0); const m = new THREE.CanvasTexture(b); m.colorSpace = THREE.SRGBColorSpace; m.anisotropy = 8; return m;
}
/** Catmull-Rom through the V monogram with softened corners; z lifts one leg over the other. */
export function vCurve() {
  const p = [[61, 53.5], [37, 3], [3, 3], [50, 84], [97, 3], [63, 3], [39, 53.5]].map(([x, y]) => [x - 50, 43.5 - y]); const out = [], R = 9;
  p.forEach((q, i) => {
    if (!i || i === p.length - 1) return out.push(q);
    const a = p[i - 1], b = p[i + 1], u = (m) => { const d = Math.hypot(m[0] - q[0], m[1] - q[1]); return [(m[0] - q[0]) / d, (m[1] - q[1]) / d]; }, A = u(a), B = u(b);
    for (let k = 0; k <= 6; k++) { const s = k / 6, P = [q[0] + A[0] * R, q[1] + A[1] * R], Q = [q[0] + B[0] * R, q[1] + B[1] * R]; out.push([(1 - s) ** 2 * P[0] + 2 * s * (1 - s) * q[0] + s * s * Q[0], (1 - s) ** 2 * P[1] + 2 * s * (1 - s) * q[1] + s * s * Q[1]]); }
  });
  const path = new THREE.CurvePath(); const L = out.length; let acc = [0]; for (let i = 1; i < L; i++) acc.push(acc[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
  const tot = acc[L - 1], z = (d) => { const s = d / tot; return 8.5 * Math.tanh((s - 0.5) * 9) * (1 - 0.0); };
  const v = out.map((q, i) => new THREE.Vector3(q[0], q[1], z(acc[i])));
  for (let i = 1; i < L; i++) path.add(new THREE.LineCurve3(v[i - 1], v[i]));
  const T = Array.from({ length: 1201 }, (_, i) => path.getPointAt(i / 1200)); // lookup table: getPointAt is slow per instance per sub-frame
  return { getPointAt: (s) => { const f = clamp(s) * 1200, i = Math.min(1199, f | 0); return T[i].clone().lerp(T[i + 1], f - i); } };
}
export class Gold {
  static quality = 1; // render scale: fast frames are averaged over many sub-samples, so they can be drawn smaller
  constructor(w, h, { fov = 28 } = {}) {
    this.w = w; this.h = h; const r = (this.r = new THREE.WebGLRenderer({ alpha: true, antialias: false, preserveDrawingBuffer: true, premultipliedAlpha: true }));
    r.setSize(w, h, false); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.0; r.setClearColor(0, 0);
    this.env = studio(r); this.scene = new THREE.Scene(); this.scene.environment = this.env; this.scene.environmentIntensity = 1;
    this.cam = new THREE.PerspectiveCamera(fov, w / h, 1, 4000); this.fov = fov;
    // z distance at which 1 world unit = 1 px, so films can place 3D in screen pixels
    this.D = h / 2 / Math.tan((fov * Math.PI) / 360); this.cam.position.z = this.D; 
    this.root = new THREE.Group(); this.scene.add(this.root);
    this.mat = (o = {}) => new THREE.MeshStandardMaterial({ color: "#ffd474", metalness: 1, roughness: 0.13, ...o });
  }
  bump(label, color) { return faceBump(label, color); }
  /** Instanced plain coins. */
  coins(n, o = {}) { const m = new THREE.InstancedMesh(o.reeds ? coinGeometry(o.h ?? 0.24, o.reeds) : discGeometry(o.h, o.seg, o.K), this.mat(o.mat), n); m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); this.root.add(m); return m; }
  /** One hero coin with engraved faces; axis turned to face the camera at rotation 0. */
  hero(label) {
    const g = coinGeometry(0.2, 96, 2); g.rotateX(Math.PI / 2); const m = new THREE.Mesh(g, this.mat({ color: "#ffe09a", emissive: "#a8741a", emissiveIntensity: 0.32, roughness: 0.24, map: faceBump(label, true), bumpMap: faceBump(label), bumpScale: 12 })); m.frustumCulled = false; this.root.add(m); return m;
  }
  /** jitter in px gives free anti-aliasing across motion-blur sub-frames. */
  render(jx = 0, jy = 0, q = Gold.quality) {
    const W = Math.round(this.w * q), H = Math.round(this.h * q); if (this.r.domElement.width !== W) this.r.setSize(W, H, false); this.cam.setViewOffset(this.w, this.h, jx, jy, this.w, this.h); this.cam.updateProjectionMatrix(); this.r.render(this.scene, this.cam); return this.r.domElement; }
  sx(x) { return x - this.w / 2; } sy(y) { return this.h / 2 - y; }
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0), _c = new THREE.Color();
export function setInst(mesh, i, p, dir, r, tint = 1, thick = 1) {
  _q.setFromUnitVectors(_up, _c2.copy(dir).normalize()); _s.set(r, r * thick, r); mesh.setMatrixAt(i, _m.compose(_p.copy(p), _q, _s)); mesh.setColorAt(i, typeof tint === "number" ? _c.setRGB(tint, tint, tint) : _c.setRGB(...tint));
}
const _c2 = new THREE.Vector3();
export function flush(mesh, n) { mesh.count = n ?? mesh.count; mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true; }
/** Gold that drifts champagne → rose → pale gold along the stack (a restrained take on iridescence). */
export const hue = (a) => { const k = 0.5 + 0.5 * Math.sin(a), j = 0.5 + 0.5 * Math.sin(a * 0.63 + 2); return [1, 0.86 + 0.14 * k, 0.66 + 0.62 * k * j + 0.1 * j]; };
/** Lay coins along the V. wave breathes the radius like the reeds are alive. */
export function layV(mesh, curve, n, t, { r = 6.6, amp = 0.16, grow = 1, thick = 1 } = {}) {
  for (let i = 0; i < n; i++) {
    const s = (i + 0.5) / n, p = curve.getPointAt(s), d = curve.getPointAt(clamp(s + 0.006)).sub(curve.getPointAt(clamp(s - 0.006)));
    const w = 1 + amp * Math.sin(s * 34 - t * 3.1) + amp * 0.5 * Math.sin(s * 13 + t * 2.2);
    const cap = Math.min(1, Math.min(s, 1 - s) * 40 + 0.35); const g = clamp((grow * 1.25 - s) * 6);
    setInst(mesh, i, p, d, Math.max(1e-4, r * w * Math.sqrt(cap) * g), hue(s * 9 - t * 0.55), thick / w);
  }
  flush(mesh, n);
}
export { THREE, lerp };
