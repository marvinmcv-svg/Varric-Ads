#!/usr/bin/env bash
# motion/web.sh <workdir>   masters built by build.sh → site encodes and posters in public/media/films
set -euo pipefail; W=$1; O=$(cd "$(dirname "$0")/.." && pwd)/public/media/films; mkdir -p "$O"
enc(){ ffmpeg -v error -y -i "$W/$1.mp4" -vf "${5:-null}" -c:v libx264 -preset slow -crf "$3" -maxrate "$4" -bufsize 12M -g 120 -pix_fmt yuv420p -profile:v high \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 160k -movflags +faststart "$O/$2.mp4"; }
still(){ ffmpeg -v error -y -ss "$3" -i "$W/$1.mp4" -frames:v 1 -vf "$4" -q:v 4 "$O/$2.jpg"; }
job(){ case $1 in
  wide) enc varric-1920x1080 varric-wide 27 5M; still varric-1920x1080 varric-wide 0 null; still varric-1920x1080 varric-wide-still 9.2 null;;
  tall) enc varric-1080x1920 varric-tall 26 3M scale=810:-2:flags=lanczos; still varric-1080x1920 varric-tall 0 null; still varric-1080x1920 varric-tall-still 9.2 null;;
  *) enc "$1-1080x1350" "$1" 24 4M; still "$1-1080x1350" "$1" "$2" scale=864:-2;; esac; }
for j in ${2:-wide tall creativos:5.8 meta-ads:5.8 akira:7 optimizacion:5.8}; do job "${j%%:*}" "${j##*:}"; done
