"""render.py <릴스> still <초,초,...> <출력.jpg 접두어> [해상도%] [샘플]   |   anim <출력폴더> [해상도%] [샘플] [시작프레임] [끝프레임] [간격]"""
import sys, os, time, json, subprocess, re; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *; import reels, stage
def turn(limit=3600):
    """다른 블렌더가 돌거나 메모리가 모자라면 기다린다(12/23에 동시 렌더로 맥이 재시동된 적이 있다)"""
    t = time.time(); said = False
    while True:
        o = [p for p in subprocess.run(['pgrep', '-x', 'Blender'], capture_output=True, text=True).stdout.split() if int(p) != os.getpid()]; m = re.search(r'(\d+)%', subprocess.run(['memory_pressure', '-Q'], capture_output=True, text=True).stdout); free = int(m.group(1)) if m else 100
        if not o and free >= 25: return
        if not said: print('대기: 다른 블렌더 %d개, 남은 메모리 %d%%' % (len(o), free), flush=True); said = True
        if time.time() - t > limit: raise SystemExit('기다리다 그만둠')
        time.sleep(4)
a = sys.argv[sys.argv.index('--') + 1:]; rid, mode = a[0], a[1]; OUT = os.environ.get('R3D_OUT') or os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../out/3d'); v = json.load(open(OUT + '/voice.json')).get(rid, dict(say=2.2, close=1.8))
t0 = time.time(); fresh(); LK = json.loads(os.environ.get('LOOK', 'null')); R = reels.REELS[rid](v); T = R['T']; n = int(round(T['total'] * FPS)); print('%s: %.1f초 %d프레임, 준비 %.1f초' % (rid, T['total'], n, time.time() - t0), flush=True)
json.dump(dict(T=T, events=R['events'], frames=n, v=v), open('%s/%s.json' % (OUT, rid), 'w'), ensure_ascii=False)
if mode == 'still':
    setup(int(a[5]) if len(a) > 5 else 24, int(a[4]) if len(a) > 4 else 50, **(LK or R.get('look') or {}))
    for q in a[2].split(','): turn(120); t = time.time(); R['update'](float(q)); shot('%s%s.jpg' % (a[3], q)); print(q, '%.1f초' % (time.time() - t), flush=True); time.sleep(.12)
else:
    out = a[2]; os.makedirs(out, exist_ok=True); setup(int(a[4]) if len(a) > 4 else 32, int(a[3]) if len(a) > 3 else 100, **(LK or R.get('look') or {})); f0 = int(a[5]) if len(a) > 5 else 1; f1 = int(a[6]) if len(a) > 6 else n; st = int(a[7]) if len(a) > 7 else 1; t = time.time(); print('키프레임 %d줄 %.1f초' % (stage.bake(R['update'], n), time.time() - t), flush=True); sc = bpy.context.scene
    sc.render.use_motion_blur = os.environ.get('BLUR', '1') == '1'; sc.render.motion_blur_shutter = .45
    for f in range(f0, min(f1, n) + 1, st):
        p = '%s/%04d.jpg' % (out, f)
        if os.path.exists(p): continue
        turn(); t = time.time(); sc.frame_set(f); shot(p); print('f%d %.1f초' % (f, time.time() - t), flush=True); time.sleep(.12)
