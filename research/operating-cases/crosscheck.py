"""Compare primary Octave traces with each downloadable Python starter and preset."""
import json,runpy,math,csv,sys
from pathlib import Path
root=Path(__file__).resolve().parent
if not (root/'labs').is_dir():root=root.parents[1]
data=json.loads((root/'labs/dynamics.json').read_text(encoding='utf-8'))['labs']
def check(path):
    with open(path,encoding='utf8') as fd:
        rows=[tuple(map(float,row)) for row in csv.reader(fd)]
    total=0
    for n,(key,cfg) in enumerate(data.items(),27):
        model=runpy.run_path(str(root/'labs/python'/(key+'.py')))['solve']
        err=0
        for k,alt in enumerate([{},cfg['compare'][1],cfg['compare'][3]]):
            m=model({**{f[0]:f[-1] for f in cfg['fields']},**alt})
            ref=[(t,y) for i,j,t,y in rows if i==n and j==k]
            assert len(ref)==len(m['series']),(key,k,len(ref),len(m['series']))
            for (t,y),(t0,y0) in zip(ref,m['series']):
                assert math.isclose(t,t0,abs_tol=1e-8)
                assert math.isclose(y,y0,rel_tol=1e-6,abs_tol=1e-6),(key,t,y,y0)
                err=max(err,abs(y-y0))
            total+=len(ref)
        print(key, 'maximum absolute difference',err)
    assert total==len(rows)
    print(total,'primary trace samples verified')
if __name__=='__main__':
    check(sys.argv[1] if len(sys.argv)>1 else 'octave.csv')
