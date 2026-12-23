import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *; import cast
a = sys.argv[sys.argv.index('--') + 1:]; names = a[0].split(','); out = a[1]; pct = int(a[2]) if len(a) > 2 else 50; spp = int(a[3]) if len(a) > 3 else 24
fresh(); t = time.time(); L = []
for i, n in enumerate(names):
    col = i % 3; row = i // 3; c = getattr(cast, n)(loc=((col - 1) * .98, row * .9, row * .95)); L.append(c); print(n, round(time.time() - t, 1), flush=True)
rows = (len(names) + 2) // 3
for r in range(rows): box('st', (3.2, .9, .95), clay('#CDB8EC'), None, (0, r * .9, r * .95 - .475), .03)
box('wall', (20, .1, 20), clay('#D9C8F2'), None, (0, rows * .9 + .2, 5), 0); box('floor', (20, 20, .1), clay('#D9C8F2'), None, (0, -9.6, -.6), 0)
area((-2.6, -4.5, 5.2), (0, .5, 1.0), 2.6, 330, '#FFF1DE'); area((3.6, -3.2, 2.6), (0, .5, 1.), 2.4, 90, '#DCE6FF'); area((1.5, 3.5, 6.), (0, .6, 1.2), 2., 160, '#FFE6D8'); world('#E9DDFF', '#C9B4E8', .55)
if len(a) > 4: exec(a[4])
cam = camera(70); aim(cam, (0, -9.2, 1.6 + rows * .45), (0, .4, .42 + (rows - 1) * .47)); cam.data.lens = 70 if rows > 1 else 72
setup(spp, pct); r = bpy.context.scene.render; r.resolution_x, r.resolution_y = 1500, 520 + 470 * (rows - 1) + (0 if rows > 1 else 60)
shot(out); print('done', round(time.time() - t, 1))
