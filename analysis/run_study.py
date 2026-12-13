import sys
sys.set_int_max_str_digits(0)
import argparse,hashlib,json
from pathlib import Path
from fractions import Fraction
from exact import weights,record
ROOT=Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser();p.add_argument('--out',required=True);a=p.parse_args();out=Path(a.out);out.mkdir(parents=True,exist_ok=False)
cfg=json.loads((ROOT/'analysis/inputs.json').read_text());count=0
for si,source in enumerate(cfg['sources']):
 for m in cfg['sizes']:
  w=weights(source,m);assert sum(w.values())==cfg['denominator']**m
  for ti,target in enumerate(cfg['targets']):
   rows=[record(source,target,m,Fraction(*e),cfg['denominator'],w) for e in cfg['tolerances']]
   d={'id':f's{si}-t{ti}-m{m}','source':source,'target':target,'denominator':cfg['denominator'],'histograms':[{'counts':v,'weight':str(n)} for v,n in w.items()],'records':rows}
   (out/f'{d["id"]}.json').write_text(json.dumps(d,separators=(',',':'))+'\n');count+=len(rows)
manifest={p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(out.glob('*.json'))}
(out/'COMPLETE.json').write_text(json.dumps({'cells':count,'files':manifest},indent=2)+'\n');print('COMPLETE',count,flush=True)
