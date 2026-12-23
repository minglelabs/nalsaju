"""render.py <릴스> still <초,초,...> <출력.jpg 접두어> [해상도%] [샘플]   |   anim <출력폴더> [해상도%] [샘플] [시작프레임] [끝프레임] [간격]"""
import sys, os, time, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *; import reels, stage
a = sys.argv[sys.argv.index('--') + 1:]; rid, mode = a[0], a[1]; OUT = os.environ.get('R3D_OUT', '/Users/nam/nalsaju/out/3d'); v = json.load(open(OUT + '/voice.json')).get(rid, dict(say=2.2, close=1.8))
t0 = time.time(); fresh(); R = reels.REELS[rid](v); T = R['T']; n = int(round(T['total'] * FPS)); print('%s: %.1f초 %d프레임, 준비 %.1f초' % (rid, T['total'], n, time.time() - t0), flush=True)
json.dump(dict(T=T, events=R['events'], frames=n, v=v), open('%s/%s.json' % (OUT, rid), 'w'), ensure_ascii=False)
if mode == 'still':
    setup(int(a[5]) if len(a) > 5 else 24, int(a[4]) if len(a) > 4 else 50)
    for q in a[2].split(','): t = time.time(); R['update'](float(q)); shot('%s%s.jpg' % (a[3], q)); print(q, '%.1f초' % (time.time() - t), flush=True)
else:
    out = a[2]; os.makedirs(out, exist_ok=True); setup(int(a[4]) if len(a) > 4 else 32, int(a[3]) if len(a) > 3 else 100); f0 = int(a[5]) if len(a) > 5 else 1; f1 = int(a[6]) if len(a) > 6 else n; st = int(a[7]) if len(a) > 7 else 1; t = time.time(); print('키프레임 %d줄 %.1f초' % (stage.bake(R['update'], n), time.time() - t), flush=True); sc = bpy.context.scene
    sc.render.use_motion_blur = os.environ.get('BLUR', '1') == '1'; sc.render.motion_blur_shutter = .45; sc.cycles.motion_blur_position = 'CENTER' if hasattr(sc.cycles, 'motion_blur_position') else None if False else 'CENTER'
    for f in range(f0, min(f1, n) + 1, st):
        p = '%s/%04d.jpg' % (out, f)
        if os.path.exists(p): continue
        t = time.time(); sc.frame_set(f); shot(p); print('f%d %.1f초' % (f, time.time() - t), flush=True)
