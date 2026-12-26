# Lists or fetches the sharper pictures of models already here (never the models again).  python sharper.py list|get <res> <id> ...
import hashlib, json, os, sys, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'models'); UA = {'User-Agent': 'asset-list/1.0'}
def ask(url): return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()
def files(id, res):
    d = json.loads(ask(f'https://api.polyhaven.com/files/{id}')); out = []
    if 'blend' in d and res in d['blend'] and d['blend'][res]['blend'].get('include') and os.path.exists(f'{ROOT}/{id}') and any(f.endswith('.blend') for f in os.listdir(f'{ROOT}/{id}')):
        for path, f in d['blend'][res]['blend']['include'].items(): out.append((f"{ROOT}/{id}/{res}/{os.path.basename(path)}", f['url'], f['size'], f['md5']))
    else:
        for kind in ('Diffuse', 'nor_gl', 'Rough', 'Displacement'):
            f = d.get(kind, {}).get(res, {}); f = f.get('jpg') or f.get('png')
            if f: out.append((f"{ROOT}/{id}/{res}/{os.path.basename(f['url'])}", f['url'], f['size'], f['md5']))
    return out
def get(job):
    path, url, size, md5 = job; os.makedirs(os.path.dirname(path), exist_ok=True)
    for _ in range(5):
        if os.path.exists(path) and os.path.getsize(path) == size and hashlib.md5(open(path, 'rb').read()).hexdigest() == md5: return True
        try: open(path, 'wb').write(ask(url))
        except Exception: time.sleep(2)
    return False
mode, res, ids = sys.argv[1], sys.argv[2], sys.argv[3:]
with ThreadPoolExecutor(8) as ex: jobs = [j for r in ex.map(lambda i: files(i, res), ids) for j in r]
for i in ids: js = [j for j in jobs if f'/{i}/' in j[0]]; print(f"{i:28s} {len(js):3d} files {sum(j[2] for j in js) / 1e6:7.1f} MB")
print('sum', round(sum(j[2] for j in jobs) / 1e6), 'MB', len(jobs), 'files')
if mode == 'get':
    with ThreadPoolExecutor(8) as ex: ok = list(ex.map(get, jobs))
    print('ok', sum(ok), 'of', len(ok), [j[0] for j, k in zip(jobs, ok) if not k])
