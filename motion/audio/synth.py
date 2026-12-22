#!/usr/bin/env python3
"""synth.py meta.json out.wav  -  scores a film from its event list. Everything is synthesized here: no samples, no licences."""
import json, sys, wave
import numpy as np
SR = 48000; rng = np.random.default_rng(7)
meta = json.load(open(sys.argv[1])); DUR = meta["dur"]; N = int((DUR + 0.02) * SR)
sfx, mus, send = (np.zeros((N + SR * 6, 2)) for _ in range(3)); duck = np.ones(N + SR * 6)
T = lambda d: np.arange(int(d * SR)) / SR
def add(bus, x, t, g=1.0, pan=0.0, rev=0.0):
    i = int(max(0, t) * SR); x = np.asarray(x)
    if x.ndim == 1: a = (pan + 1) * np.pi / 4; x = np.stack([x * np.cos(a), x * np.sin(a)], 1) * 1.2
    n = min(len(x), len(bus) - i); 
    if n > 0:
        bus[i:i+n] += x[:n] * g
        if rev: send[i:i+n] += x[:n] * g * rev
def filt(x, lo=None, hi=None, sl=2):
    X = np.fft.rfft(x, axis=0); f = np.fft.rfftfreq(len(x), 1 / SR); H = np.ones_like(f)
    if lo: H *= 1 / np.sqrt(1 + (lo / np.maximum(f, 1e-3)) ** (2 * sl))
    if hi: H *= 1 / np.sqrt(1 + (f / hi) ** (2 * sl))
    return np.fft.irfft(X * (H if x.ndim == 1 else H[:, None]), len(x), axis=0)
noise = lambda d: rng.standard_normal(int(d * SR))
def sweep(x, f0, f1, bw=0.9, block=1024):
    """band-pass whose centre glides f0->f1 (overlap-add)"""
    out = np.zeros(len(x) + block); w = np.hanning(block); f = np.fft.rfftfreq(block, 1 / SR); L = len(x)
    for i in range(0, L - block, block // 2):
        k = i / L; c = f0(k) if callable(f0) else f0 * (f1 / f0) ** k
        H = np.exp(-(np.log2(np.maximum(f, 20) / c) / bw) ** 2); out[i:i+block] += np.fft.irfft(np.fft.rfft(x[i:i+block] * w) * H, block)
    return out[:L]
note = lambda n: 440 * 2 ** ((n - 69) / 12)
PENT = [0, 3, 5, 7, 10]
def penta(p, base=72): p = int(round(p)); return note(base + 12 * (p // 5) + PENT[p % 5])

def whoosh(d):
    x = noise(d + 0.15); L = len(x); u = np.linspace(0, 1, L); pk = 0.58
    y = sweep(x, lambda k: 260 + 3400 * np.exp(-((k - pk) / 0.2) ** 2), 0, 0.8) * np.exp(-((u - pk) / 0.2) ** 2)
    y += 0.5 * filt(noise(d + 0.15), 40, 220) * np.exp(-((u - pk) / 0.16) ** 2); p = (u - 0.5) * 1.3
    a = (np.clip(p, -1, 1) + 1) * np.pi / 4; return np.stack([y * np.cos(a), y * np.sin(a)], 1) * 2.4
def metal(f, d, parts, dec):
    t = T(d); return sum(a * np.sin(2 * np.pi * f * r * t + rng.random() * 6) * np.exp(-t * dec * (0.6 + 0.5 * r)) for r, a in parts)
COIN = [(1, 1), (1.503, 0.55), (2.02, 0.4), (2.76, 0.5), (4.13, 0.28), (5.43, 0.2)]
def coin():
    a = metal(2093, 0.9, COIN, 5.2); b = metal(2794, 1.2, COIN, 4.0); o = np.zeros(int(1.4 * SR)); o[:len(a)] += a * 0.55; i = int(0.075 * SR); o[i:i+len(b)] += b[:len(o) - i] * 0.8
    c = noise(0.012) * np.linspace(1, 0, int(0.012 * SR)); o[:len(c)] += c * 0.4; return o * 0.33
def kick(f=48, d=0.42, click=1):
    t = T(d); ph = 2 * np.pi * (f * t + 130 / 34 * (1 - np.exp(-34 * t))); x = np.sin(ph) * np.exp(-t * 7.5); n = int(0.004 * SR); x[:n] += noise(0.004)[:n] * 0.35 * click; return np.tanh(x * 1.6) * 0.8
def impact():
    t = T(2.2); x = np.sin(2 * np.pi * (36 * t + 60 / 9 * (1 - np.exp(-9 * t)))) * np.exp(-t * 2.4); n = filt(noise(2.2), 60, 2600) * np.exp(-t * 5.5) * 0.9; return np.tanh((x + n) * 1.2) * 0.85
def bubble(p):
    t = T(0.11); f = penta(p, 72) * (1 + 0.55 * np.minimum(t / 0.05, 1)); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 34) * np.minimum(t / 0.002, 1)
def tone(f, d, dec, harm=(1, 0.35, 0.12)): t = T(d); return sum(h * np.sin(2 * np.pi * f * (i + 1) * t) for i, h in enumerate(harm)) * np.exp(-t * dec) * np.minimum(t / 0.003, 1)

for e in meta["events"]:
    s, t, g, p, pan, d = e["s"], e["t"], e.get("g", 1), e.get("p", 0), e.get("pan", 0), e.get("d", 0.7)
    if s == "whoosh": add(sfx, whoosh(d), t, 0.62 * g, rev=0.25)
    elif s == "hit": add(sfx, kick(52, 0.5), t, 0.7 * g, rev=0.15)
    elif s == "impact":
        add(sfx, impact(), t, 0.75 * g, rev=0.3); i = int(t * SR); n = int(0.5 * SR); duck[i:i+n] = np.minimum(duck[i:i+n], np.linspace(0.35, 1, n))
    elif s == "tick": add(sfx, bubble(p + 6) * 0.5 + np.pad(filt(noise(0.012), 2500) * 0.25, (0, int(0.11 * SR) - int(0.012 * SR))), t, 0.55 * g, (p % 3 - 1) * 0.3, 0.2)
    elif s == "bubble": add(sfx, bubble(p), t, 0.75 * g, pan, 0.3)
    elif s == "pop": add(sfx, bubble(p) + 0.4 * kick(90, 0.11, 0)[: int(0.11 * SR)], t, 0.8 * g, 0, 0.15)
    elif s == "click":
        c = filt(noise(0.02), 1500, 9000) * np.exp(-T(0.02) * 260); add(sfx, c, t, 1.3 * g); add(sfx, c * 0.6, t + 0.075, 1.0 * g); add(sfx, kick(120, 0.08), t, 0.5 * g)
    elif s == "key": c = filt(noise(0.018), 1800, 7000) * np.exp(-T(0.018) * 300); add(sfx, c, t, 0.7 * g, pan)
    elif s == "coin": add(sfx, coin(), t, 0.95 * g, 0.1, 0.35)
    elif s == "ting": add(sfx, metal(penta(p, 84), 1.6, COIN, 3.2) * 0.25, t, g, -0.1, 0.5)
    elif s == "coins":
        for i in range(e.get("n", 20)):
            q = rng.random() ** 1.5; add(sfx, metal(1500 + rng.random() * 2600, 0.5, COIN, 9 + rng.random() * 6), t + q * d, 0.085 * g * (0.4 + rng.random()), rng.uniform(-0.9, 0.9), 0.4)
    elif s == "scribble":
        L = 0.42; x = sweep(noise(L), 2200, 5200, 0.7); u = T(L); add(sfx, x * (0.55 + 0.45 * np.sin(2 * np.pi * 13 * u)) * np.sin(np.pi * u / L) ** 0.6, t, 0.5 * g, -0.2)
    elif s == "swell":
        x = noise(d); u = np.linspace(0, 1, len(x)); add(sfx, sweep(x, 200, 6000, 1.1) * u ** 2 * 1.4, t, 0.5 * g, rev=0.3); tt = T(d); add(sfx, np.sin(2 * np.pi * np.cumsum(70 * 4 ** (tt / d)) / SR) * (tt / d) ** 1.5 * 0.35, t, g)
    elif s == "riser":
        u = T(d); x = sweep(noise(d), 400, 7500, 0.9) * (u / d) ** 2.2; f = note(48) * 2 ** (u / d); y = sum(np.sign(np.sin(2 * np.pi * np.cumsum(f * r) / SR)) for r in (1, 1.007, 0.994)) * 0.05 * (u / d) ** 1.5; add(sfx, x + filt(y, 200, 3500), t, 0.55 * g, rev=0.3)
    elif s == "chime":
        for i, k in enumerate((79, 84, 91)): add(sfx, tone(note(k), 1.3, 4.5), t + i * 0.085, 0.17 * g, (i - 1) * 0.35, 0.6)
    elif s == "shimmer":
        for i in range(12): add(sfx, tone(note([84, 87, 91, 96, 99][i % 5]), 1.4, 3.2, (1, 0.2)), t + i * 0.055, 0.045 * g, np.sin(i * 1.7) * 0.8, 0.8)
    elif s == "fall":
        u = T(d); add(sfx, np.sin(2 * np.pi * np.cumsum(700 * 0.12 ** (u / d)) / SR) * (1 - u / d) ** 0.7 * 0.3, t, g, rev=0.25)
    elif s == "logo":
        for i, k in enumerate((48, 55, 60, 64, 67, 71, 74)): 
            u = T(2.6); x = sum(np.sin(2 * np.pi * note(k) * dt * u) for dt in (1, 1.003, 0.997)) / 3 * np.minimum(u / (0.02 + i * 0.03), 1) * np.exp(-u * 1.0); add(sfx, x, t + i * 0.012, 0.13 * g, (i - 3) * 0.2, 0.6)
        for i, k in enumerate((79, 83, 86, 91)): add(sfx, tone(note(k), 1.6, 3), t + 0.05 + i * 0.075, 0.1 * g, (i - 1.5) * 0.4, 0.8)
        add(sfx, kick(44, 0.7), t, 0.8 * g)

# ── score: four-on-the-floor house pocket, minor-pentatonic plucks, side-chained bass
m = meta["music"]; beat = 60 / m["bpm"]; secs = m["bars"] + [["end", DUR]]
def section(t):
    r = secs[0][0]
    for n, a in secs:
        if t >= a - 1e-3: r = n
    return r
def bassn(k, d): u = T(d); f = note(k); x = sum(np.sin(2 * np.pi * f * h * u) / h ** 1.3 for h in range(1, 7)); return np.tanh(x * 1.1) * np.minimum(u / 0.006, 1) * np.minimum((d - u) / 0.02, 1) * np.exp(-u * 2.4)
def pluck(k, b=1): u = T(0.5); f = note(k); return sum(np.sin(2 * np.pi * f * h * u + h) / h * np.exp(-u * (7 + 5 * h / b)) for h in range(1, 9)) * np.minimum(u / 0.002, 1)
hat = lambda o=0: filt(noise(0.16 if o else 0.05), 7500) * np.exp(-T(0.16 if o else 0.05) * (22 if o else 90))
def clap():
    x = np.zeros(int(0.24 * SR)); 
    for o in (0, 0.011, 0.023): i = int(o * SR); y = noise(0.2) * np.exp(-T(0.2) * (26 if o > 0.02 else 120)); x[i:i+len(y)] += y[:len(x) - i]
    return filt(x, 900, 7000) * 0.6
ROOT = m.get("roots", [45, 45, 41, 43]); pump = np.ones(len(mus)); step = beat / 4
for i in range(int(DUR / step) + 1):
    t = i * step; s = section(t); b16 = i % 16; bar = i // 16; r = ROOT[bar % len(ROOT)]
    if s in ("end", "outro", "none"): continue
    full = s in ("groove", "drop")
    if full and b16 % 4 == 0:
        add(mus, kick(), t, 0.62 if s == "groove" else 0.78); a = int(t * SR); n = int(beat * 0.75 * SR); pump[a:a+n] = np.minimum(pump[a:a+n], 0.3 + 0.7 * np.linspace(0, 1, n) ** 0.6)
    if full and b16 % 8 == 4: add(mus, clap(), t, 0.3, 0, 0.25)
    if full and b16 % 4 == 2: add(mus, hat(1), t, 0.15, 0.2)
    if s != "intro" and b16 % 2 == 1: add(mus, hat(), t, 0.09 if full else 0.06, -0.25)
    if full and b16 in (2, 3, 6, 10, 11, 14): add(mus, bassn(r - 12 + (12 if b16 in (6, 14) else 0), step * 1.5), t, 0.3)
    if s == "lift" and b16 % 8 == 0: add(mus, bassn(r - 12, beat * 1.6), t, 0.22)
    pat = {0: 0, 3: 2, 6: 3, 8: 1, 11: 4, 14: 3}
    if b16 in pat and s != "intro": k = r + 24 + [0, 3, 7, 10, 12][pat[b16]]; add(mus, pluck(k, 1.6 if s == "drop" else 0.9), t, 0.085, np.sin(i) * 0.6, 0.5)
    if b16 == 0:
        u = T(beat * 4.1)
        for q, iv in enumerate((0, 7, 10, 15, 19)): 
            f = note(r + 12 + iv); x = sum(np.sin(2 * np.pi * f * dt * u + q) for dt in (1, 1.004, 0.996)) / 3 + 0.25 * np.sin(4 * np.pi * f * u); add(mus, x * np.minimum(u / 0.25, 1) * np.minimum((u[-1] - u) / 0.2, 1), t, 0.026, (q - 2) * 0.35, 0.4)
# no beat past the hand-off into the logo
cut = next((a for n, a in secs if n in ("outro", "end")), DUR); i = int(cut * SR); f = int(0.03 * SR); mus[i:i+f] *= np.linspace(1, 0, f)[:, None]; mus[i+f:] = 0
mus *= (pump * duck)[:, None]
# ── reverb: decaying stereo noise tail
u = T(1.9); ir = np.stack([filt(rng.standard_normal(len(u)), 350, 6500) * np.exp(-u * 3.6) for _ in range(2)], 1); ir /= np.sqrt((ir ** 2).sum(0)); L = len(send) + len(ir)
wet = np.stack([np.fft.irfft(np.fft.rfft(send[:, c], L) * np.fft.rfft(ir[:, c], L), L)[: len(send)] for c in (0, 1)], 1)
x = (sfx * 0.95 + mus * 0.95 + wet * 0.55)[:N]; x = filt(x, 28)
x *= 10 ** (-13 / 20) / (np.sqrt((x ** 2).mean()) + 1e-9) ; x = np.tanh(x * 0.98) ; x *= 0.89 / np.abs(x).max()
f = int(0.12 * SR); x[-f:] *= np.linspace(1, 0, f)[:, None]; x[:96] *= np.linspace(0, 1, 96)[:, None]
w = wave.open(sys.argv[2], "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes()); w.close()
r = [20 * np.log10(np.sqrt((x[i:i+SR//4] ** 2).mean()) + 1e-6) for i in range(0, N, SR // 4)]; print("rms/250ms dB", " ".join(f"{v:.0f}" for v in r))
