#!/bin/bash
# ov.sh <릴스 id ...> : 완성된 mp4 를 1초 간격으로 한 장에 모아 out/2d/ov-<id>.jpg 로 만든다(예약 전 눈 검수용).
cd "${R2D_OUT:-$(dirname "$0")/../../out/2d}" || exit 1
for i in "$@"; do (ffmpeg -y -v error -i "$i.mp4" -vf "fps=1,scale=216:-2,tile=11x2:padding=4" -frames:v 1 -q:v 3 "ov-$i.jpg"; echo "$i $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$i.mp4")초") & done; wait
