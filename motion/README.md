# Varric motion

The brand film and the four service films, drawn in code (Canvas2D + Three.js), frame by frame, with real sub-frame
motion blur. The score and every sound effect are synthesised from each film's event list (`events`), so picture and
sound always line up. Needs `ffmpeg`, Python 3 with `numpy`, and Playwright's Chromium.

```bash
motion/build.sh /tmp/films                      # every film: render → score → mux (slow: tens of minutes)
motion/build.sh /tmp/films akira:1080x1350      # just one
motion/web.sh /tmp/films                        # masters → public/media/films (site encodes + posters)
node motion/render.mjs akira 1080x1350 x --stills 1,3,5 /tmp/stills   # check frames without rendering
```

| Film | Sizes | Message | Source of the numbers |
|---|---|---|---|
| `varric` | 1920x1080, 1080x1920 | Ponés $1. Tienen que volver $3. | LIONS: 3.062 conversaciones a Bs 1,40 |
| `creativos` | 1080x1350 | De foto a video. | LIONS: 5 → 56 ventas por día |
| `meta-ads` | 1080x1350 | Vamos por el que compra. | Diego Avilés: 20 cierres, US$500.000+ en 4 meses |
| `akira` | 1080x1350 | Responde en segundos. | The chat is an example, not a real conversation |
| `optimizacion` | 1080x1350 | −84% costo por compra. | LIONS: Bs 488,70 → Bs 76,71 |

Edit copy and timing in `films/`, shared drawing in `lib/`, sound in `audio/synth.py`.
