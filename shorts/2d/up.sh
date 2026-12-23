#!/bin/bash
# up.sh <릴스 id ...> : 인스타 업로드용 사본(9.3MB 이하)을 out/2d/up/ 에 만든다.
# 크롬 업로드 도구가 한 번에 10.4MB까지만 받기 때문이다. 원본이 작으면 그대로 복사하고, 크면 두 번 훑어 크기를 맞춘다.
OUT=${R2D_OUT:-$(cd "$(dirname "$0")/../.." && pwd)/out/2d}; mkdir -p "$OUT/up"; cd "$OUT" || exit 1
one() {
  local i=$1 d b p
  if [ "$(stat -f%z "$i.mp4")" -lt 9300000 ]; then cp "$i.mp4" "up/$i.mp4"; else
    d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$i.mp4"); b=$(python3 -c "print(min(6500, int(9.1 * 8000 / $d - 170)))")
    local V=(-c:v libx264 -preset medium -tune animation -b:v "${b}k" -maxrate "$((b * 2))k" -bufsize "$((b * 3))k" -passlogfile "up/$i" -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709)
    ffmpeg -y -v error -i "$i.mp4" "${V[@]}" -pass 1 -an -f null /dev/null && ffmpeg -y -v error -i "$i.mp4" "${V[@]}" -pass 2 -c:a copy -movflags +faststart "up/$i.mp4"; rm -f "up/$i"-0.log*
  fi
  echo "$i $(stat -f%z "up/$i.mp4" | awk '{printf "%.1fMB", $1 / 1e6}')"
}
for i in "$@"; do one "$i" & while [ "$(jobs -r | wc -l)" -ge 3 ]; do sleep .3; done; done; wait
