#!/bin/sh
# 3D 릴스를 12장씩 끊어 렌더한다(블렌더 자리를 오래 쥐지 않게). 끊겨도 이어서 된다: run.sh <릴스> <출력폴더> <전체 프레임> [해상도%] [샘플] [간격]
id=$1 out=$2 n=$3 pct=${4:-75} spp=${5:-22} st=${6:-2}; d=$(dirname "$0"); f=1; mkdir -p "$out"
while [ "$f" -le "$n" ]; do
  e=$((f + st * 12 - 1)); need=0; i=$f; while [ "$i" -le "$e" ] && [ "$i" -le "$n" ]; do [ -f "$out/$(printf %04d "$i").jpg" ] || need=1; i=$((i + st)); done
  if [ "$need" = 1 ]; then "$d/b.sh" render.py "$id" anim "$out" "$pct" "$spp" "$f" "$e" "$st" | grep -E "초$|대기|rror|기다" | tail -2; sleep 6; fi
  f=$((e + 1))
done; echo "끝: $(ls "$out" | wc -l)장"
