"""소품: 종이·천·나무·금속으로 만든 작은 물건들. 모두 원점이 잡는 자리다."""
from kit import *; from kit import _mats

def memo(parent, lines, w=.30, h=.24, col='#FFE36B', loc=(0, 0, 0), ink='#3A2A10', size=.062, tack='#E5463C'):
    """메모지"""
    n = node('memo', parent, loc); plate('p', [rrect(w, h, .012)], .010, paper(col), n, bev=.002); k = len(lines)
    for i, l in enumerate(lines): text(l, size, clay(ink, .7, .2, 0.), n, (0, -.008, ((k - 1) / 2 - i) * size * 1.25 - .006), .004, .0008, maxw=w * .88)
    if tack: orb('tk', .018, gloss(tack), n, (0, -.016, h / 2 - .022), 12)
    return n
def bundle(parent, col='#E5463C', dot='#FFF3DE', loc=(0, 0, 0), stick=True):
    """막대에 매단 보따리"""
    n = node('bundle', parent, loc); b = node('b', n, (.30, 0, .19) if stick else (0, 0, 0)); f = lambda P: U(ell(P, (0, 0, -.100), (.105, .095, .092)), (cap(P, (0, 0, -.02), (0, 0, .01), .030, .022), .04), (cap(P, (0, 0, .010), (.062, 0, .050), .020, .012), .015), (cap(P, (0, 0, .010), (-.062, 0, .050), .020, .012), .015)); V, F = solid(f, (-.15, -.13, -.23), (.15, .13, .10), .008); C = np.broadcast_to(A(*hx(col)), V.shape).copy(); g = np.stack([np.sin(V[:, 0] * 62) * np.sin(V[:, 2] * 62 + 1) + np.sin(V[:, 1] * 62) * .0], -1)[:, 0]; w = nss(.62, .74, g)[:, None] * (V[:, 2:] < -.03); C = C * (1 - w) + A(*hx(dot)) * w; mesh('bm', V, F, felt(), C, b)
    if stick: tube('st', [(-.20, 0, -.10), (.30, 0, .20)], .014, wood('#B98A5A', '#7A4E2A', 3.), n)
    return n
