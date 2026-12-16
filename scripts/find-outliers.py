"""숏폼 소재 찾기: 쇼츠 조회수를 '그 채널의 평소(중앙값) 조회수'로 나눠 배수가 큰 것만 뽑는다.
   python3 scripts/find-outliers.py out.json "검색어" ["검색어" ...]   (공개 제목·조회수만 읽고 영상은 받지 않는다)"""
import json, re, statistics, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import quote
UA = {'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/140 Safari/537.36', 'Accept-Language': 'en'}
def get(u):
    try: return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=30).read().decode('utf8', 'ignore')
    except Exception: return ''
MUL = {'': 1, 'thousand': 1e3, 'million': 1e6, 'billion': 1e9}
def shorts(h):
    """(id, 제목, 조회수) — 쇼츠 카드의 접근성 문구에서 읽는다"""
    out = []
    for m in re.finditer(r'"shortsLockupViewModel":\{"entityId":"[^"]*?([\w-]{11})","accessibilityText":"((?:[^"\\]|\\.)*)"', h):
        t = json.loads('"' + m[2] + '"'); v = re.search(r'^(.*), ([\d.,]+) ?(thousand|million|billion)? views', t, re.S)
        if v: out.append((m[1], v[1], int(float(v[2].replace(',', '')) * MUL[v[3] or '']), (re.search(r'views, (.*?) ago', t) or [0, ''])[1]))
    return out
out, qs = sys.argv[1], sys.argv[2:]
vids = {}
with ThreadPoolExecutor(5) as ex:
    for q, h in zip(qs, ex.map(lambda q: get(f'https://www.youtube.com/results?search_query={quote(q)}&sp=EgIYAQ%3D%3D&hl=en'), qs)):
        for i, t, v, ago in shorts(h): vids.setdefault(i, dict(id=i, title=t, views=v, ago=ago, q=q))
    cand = [v for v in sorted(vids.values(), key=lambda v: -v['views']) if v['views'] >= 15000][:260]
    for v, h in zip(cand, ex.map(lambda v: get('https://www.youtube.com/shorts/' + v['id']), cand)):
        m = re.search(r'"externalChannelId":"(UC[\w-]+)"', h) or re.search(r'"channelId":"(UC[\w-]+)"', h)
        n = re.search(r'"ownerChannelName":"((?:[^"\\]|\\.)*)"', h); v['cid'] = m and m[1]; v['ch'] = n and json.loads('"' + n[1] + '"')
    cids = list({v['cid'] for v in cand if v['cid']})
    med = {c: statistics.median([x[2] for x in s]) for c, h in zip(cids, ex.map(lambda c: get(f'https://www.youtube.com/channel/{c}/shorts?hl=en'), cids)) if len(s := shorts(h)) >= 6}
rows = sorted((dict(v, med=med[v['cid']], x=round(v['views'] / max(med[v['cid']], 1), 1)) for v in cand if v['cid'] in med), key=lambda r: -r['x'])
json.dump(rows, open(out, 'w'), ensure_ascii=False, indent=1)
print(len(vids), 'videos', len(cand), 'cand', len(med), 'channels')
for r in rows[:75]: print(f"{r['x']}x | {r['views']:,} (평소 {int(r['med']):,}) | {r['ago']} | {r['title'][:95]} | {r['ch']} | {r['id']}")
