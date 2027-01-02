import sys,time
from concurrent.futures import ProcessPoolExecutor
from tunes import P
from engine import *
ids=sys.argv[1:]; L=[p for p in P if not ids or p['id'] in ids]
if ids==['check']:
    for p in P:
        try: w=check(p); build(p)
        except Exception as e: w=['ERROR '+repr(e)]
        if w: print(p['id'],p['name']); [print('   ',x) for x in w]
    sys.exit()
def one(p): return p['id'],render(p,f'out/{p["id"]}.wav')
if __name__=='__main__':
    os.makedirs('out',exist_ok=True)
    with ProcessPoolExecutor(4) as ex:
        for i,s in ex.map(one,L): print(i,s.pop('mix'),s)
