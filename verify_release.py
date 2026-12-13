import gzip,hashlib,json,sys
from pathlib import Path
from fractions import Fraction
sys.set_int_max_str_digits(0)
root=Path(__file__).resolve().parent
seal=json.loads((root/'EVIDENCE_SEAL.json').read_text())
for name,sha in seal.items():assert hashlib.sha256((root/name).read_bytes()).hexdigest()==sha,name
manifest=json.loads((root/'WEBSITE_RELEASE.json').read_text());actual={str(p.relative_to(root)) for p in (root/'website').rglob('*') if p.is_file()};assert actual==set(manifest)
for name,sha in manifest.items():assert hashlib.sha256((root/name).read_bytes()).hexdigest()==sha,name
cells=0;histograms=0
for p in sorted((root/'results/complete').glob('s*.json')):
 source=json.loads(p.read_text());app=json.loads(gzip.decompress((root/'website/data'/f'{p.stem}.json.gz').read_bytes()))
 assert app['id']==source['id'];m=source['records'][0]['size'];den=source['denominator']**m
 for h in app['histograms']:
  assert h.pop('probability')==float(Fraction(int(h['weight']),den));histograms+=1
 for r in app['records']:
  for arm in ['full','single']:assert r.pop(arm+'_probability')==float(Fraction(*map(int,r[arm+'_mass'])))
  cells+=1
 assert app==source,p.name
assert cells==378 and histograms==68166
cfg=json.loads((root/'website/study.json').read_text());assert cfg['config']==json.loads((root/'analysis/inputs.json').read_text());summary=json.loads((root/'SUMMARY.json').read_text());assert cfg['summary']=={k:v for k,v in summary.items() if k!='records'}
print('PASS',len(seal),'unchanged science seals;',len(manifest),'runtime files;',cells,'exact case projections;',histograms,'histograms')
