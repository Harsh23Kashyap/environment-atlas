import json,gzip,hashlib,sys
from pathlib import Path
from fractions import Fraction
sys.set_int_max_str_digits(0)
root=Path(__file__).resolve().parent;site=root/'website'
cfg=json.loads((root/'analysis/inputs.json').read_text())
for path in sorted((root/'results/complete').glob('s*.json')):
 d=json.loads(path.read_text());m=d['records'][0]['size'];den=d['denominator']**m
 for h in d['histograms']:h['probability']=float(Fraction(int(h['weight']),den))
 for r in d['records']:
  for arm in ['full','single']:r[arm+'_probability']=float(Fraction(*map(int,r[arm+'_mass'])))
 (site/'data'/f'{d["id"]}.json.gz').write_bytes(gzip.compress((json.dumps(d,separators=(',',':'))+'\n').encode(),mtime=0))
(site/'study.json').write_text(json.dumps({'config':cfg,'summary':{k:v for k,v in json.loads((root/'SUMMARY.json').read_text()).items() if k!='records'},'source_revision':'4191f70','scope':'Authored three-bin distributions; exact bootstrap histogram probabilities, not VIDS model performance.'},separators=(',',':'))+'\n')
manifest={str(p.relative_to(root)):hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(site.rglob('*')) if p.is_file()};(root/'WEBSITE_RELEASE.json').write_text(json.dumps(manifest,indent=2)+'\n');print('RUNTIME',len(manifest),'FILES',sum(p.stat().st_size for p in site.rglob('*') if p.is_file()),'BYTES')
