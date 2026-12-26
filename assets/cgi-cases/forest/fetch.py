# Fetches models and textures from Poly Haven (CC0) into models/<id>/, checks size and md5 of every file. python fetch.py [--dry] <kind:id:res> ...
import concurrent.futures as cf, hashlib, json, os, sys, time, urllib.request
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'models'); UA = {'User-Agent': 'asset-list/1.0'}
def get(url): return json.loads(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40).read())
def plan(spec):
    kind, i, res = spec.split(':'); f = get(f'https://api.polyhaven.com/files/{i}'); out = []
    if kind == 'm':
        b = f['blend'][res]['blend']; out.append((f'{i}/{os.path.basename(b["url"])}', b)); out += [(f'{i}/{k}', v) for k, v in b.get('include', {}).items()]
    elif kind == 't':
        for name in ('Diffuse', 'nor_gl', 'Rough', 'Displacement', 'AO'):
            if name in f and res in f[name]: d = f[name][res]; v = d.get('png' if name == 'Displacement' and 'png' in d else 'jpg'); out.append((f'{i}/{os.path.basename(v["url"])}', v))
    else: v = f['hdri'][res]['hdr']; out.append((f'{i}/{os.path.basename(v["url"])}', v))
    return out
def fetch(job):
    rel, v = job; path = os.path.join(ROOT, rel); os.makedirs(os.path.dirname(path), exist_ok=True)
    if not (os.path.exists(path) and os.path.getsize(path) == v['size']):
        for t in range(4):
            try:
                with urllib.request.urlopen(urllib.request.Request(v['url'], headers=UA), timeout=60) as r, open(path, 'wb') as o:
                    while chunk := r.read(1 << 20): o.write(chunk)
                break
            except Exception as e: print('retry', rel, e); time.sleep(2)
    h = hashlib.md5();
    with open(path, 'rb') as fh:
        while chunk := fh.read(1 << 20): h.update(chunk)
    return rel, h.hexdigest() == v['md5'], os.path.getsize(path)
if __name__ == '__main__':
    dry = '--dry' in sys.argv; specs = [a for a in sys.argv[1:] if ':' in a]
    with cf.ThreadPoolExecutor(12) as ex:
        plans = list(ex.map(plan, specs)); jobs = [j for p in plans for j in p]
        for s, p in zip(specs, plans): print(f'{s:36} {sum(v["size"] for _, v in p) / 1e6:7.1f} MB  {len(p)} files')
        print('total', round(sum(v['size'] for _, v in jobs) / 1e6), 'MB', len(jobs), 'files')
        if not dry:
            t = time.time(); res = list(ex.map(fetch, jobs)); bad = [r for r in res if not r[1]]; print(f'{time.time() - t:.0f} s, ok {len(res) - len(bad)}, wrong checksum {bad}')
