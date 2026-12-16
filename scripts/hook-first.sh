#!/bin/sh
# 릴스 첫 2초 고치기: 첫 화면부터 큰 헤드라인 표지(out/upload/covers)를 보여 주고
# 살짝 다가오다가 2.3초쯤 원래 영상으로 넘어간다. 소리는 그대로.
# 사용: sh scripts/hook-first.sh 07-five-days-metal [08-...]
set -e
mkdir -p out/upload/v2
for n in "$@"; do
  ffmpeg -v error -y -i "out/upload/$n.mp4" -loop 1 -t 2.35 -framerate 30 -i "out/upload/covers/$n.jpg" \
    -filter_complex "[1:v]scale=1188:2112,zoompan=z='1.10-0.06*on/72':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps=30,format=yuva420p,fade=t=out:st=2.1:d=0.2:alpha=1[c];[0:v][c]overlay=enable='lte(t,2.35)':eof_action=pass,format=yuv420p[v]" \
    -map "[v]" -map 0:a -c:v libx264 -preset medium -crf 19 -profile:v high -pix_fmt yuv420p -c:a copy -movflags +faststart "out/upload/v2/$n.mp4"
  echo "ok $n"
done
