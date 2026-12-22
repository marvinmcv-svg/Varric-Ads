#!/usr/bin/env bash
# motion/build.sh <workdir> [film:size ...]   render → score → mux. Outputs land in <workdir>.
set -euo pipefail; D=$(cd "$(dirname "$0")" && pwd); W=$1; shift; mkdir -p "$W"
for job in "${@:-varric:1920x1080 varric:1080x1920 creativos:1080x1350 meta-ads:1080x1350 akira:1080x1350 optimizacion:1080x1350}"; do for j in $job; do
  f=${j%%:*}; s=${j##*:}; n=$f-$s
  node "$D/render.mjs" "$f" "$s" "$W/$n.mkv" > "$W/$n.log" 2>&1
  python3 "$D/audio/synth.py" "$W/$n.json" "$W/$f.wav" > /dev/null
  # two-pass loudness: -14 LUFS / -1.2 dBTP, the target Instagram, TikTok and YouTube normalise to
  L=$(ffmpeg -hide_banner -i "$W/$f.wav" -af loudnorm=I=-14:TP=-1.2:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
  g(){ echo "$L" | grep "\"$1\"" | sed 's/.*: "\(.*\)".*/\1/'; }
  ffmpeg -v error -y -i "$W/$n.mkv" -i "$W/$f.wav" -af "loudnorm=I=-14:TP=-1.2:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000" \
    -c:v libx264 -preset slow -crf 15 -pix_fmt yuv420p -profile:v high -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -movflags +faststart -shortest "$W/$n.mp4"
  echo "built $n"
done; done
