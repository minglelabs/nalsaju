#!/bin/sh
# 블렌더로 파이썬 파일 실행(잡음 로그 제거): b.sh 파일.py 인자...
# 이 맥은 모든 프로젝트를 합쳐 블렌더를 한 번에 1개만 돌린다(12/23에 여러 개가 겹쳐 재시동됨). blender-slot이 자리가 날 때까지 기다렸다가 실행한다. 블렌더를 직접 부르지 말 것.
f=$1; shift; exec nice -n 5 /Users/nam/.local/bin/blender-slot -b --factory-startup -P "$(dirname "$0")/$f" -- "$@" 2>&1 | grep -vE "Deprecat|use_nodes|^$|^Fra:|Blender quit|^Blender 5|\| Saved"
