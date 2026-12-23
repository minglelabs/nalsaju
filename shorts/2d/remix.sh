#!/bin/bash
# remix.sh <릴스 id ...> : 그림은 그대로 두고 소리만 다시 섞는다(내레이션을 다시 녹음했을 때). 목소리 파일은 out/2d/<id>.json 의 voice 에 적힌 것을 쓴다.
here=$(cd "$(dirname "$0")" && pwd); cd "${R2D_OUT:-/Users/nam/nalsaju/out/2d}" || exit 1
for i in "$@"; do (python3 "$here/audio.py" "$i.json" "$i.wav" >/dev/null && ffmpeg -y -v error -i "$i.mp4" -i "$i.wav" -filter_complex "[1:a]loudnorm=I=-14:TP=-1.5:LRA=11[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart "$i.new.mp4" && mv "$i.new.mp4" "$i.mp4" && echo "$i 소리 교체") & done; wait
