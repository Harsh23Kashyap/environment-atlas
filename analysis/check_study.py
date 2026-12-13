"""Independent ordered-draw recurrence and rational acceptance predicate."""
import argparse,json,hashlib,sys
sys.set_int_max_str_digits(0)
from pathlib import Path
from fractions import Fraction
from decimal import Decimal,localcontext,ROUND_CEILING

def recurrence(p,m):
 d={(0,0,0):1}
 for _ in range(m):
  nxt={}
  for v,n in d.items():
   for i,x in enumerate(p):
    u=list(v);u[i]+=1;u=tuple(u);nxt[u]=nxt.get(u,0)+n*x
  d=nxt
 return d

def budget_check(s,reported):
 if s==0:assert reported is None;return
 if s==1:assert reported=={'value':'1','resolved':True};return
 with localcontext() as c:
  c.prec=180
  z=Decimal(s.denominator-s.numerator)/Decimal(s.denominator);l=z.ln();th=Decimal(1).ln()-Decimal(20).ln();n=int((th/l).to_integral_value(rounding=ROUND_CEILING));gap=min(abs(n*l-th),abs((n-1)*l-th));assert reported['value']==str(n);assert reported['resolved']==(gap>Decimal('1e-90'));assert n*l<=th and (n-1)*l>th

def check(root):
 complete=json.loads((root/'COMPLETE.json').read_text());cache={};cells=0;histograms=0
 for name,sha in complete['files'].items():
  b=(root/name).read_bytes();assert hashlib.sha256(b).hexdigest()==sha;d=json.loads(b);p=d['source'];t=d['target'];den=d['denominator'];m=d['records'][0]['size'];key=(tuple(p),m)
  if key not in cache:cache[key]=recurrence(p,m)
  w=cache[key];assert len(w)==(m+1)*(m+2)//2;assert sum(w.values())==den**m
  assert {tuple(x['counts']):int(x['weight']) for x in d['histograms']}==w;histograms+=len(w)
  for r in d['records']:
   eps=Fraction(*map(int,r['tolerance']));accepted=[v for v in w if sum(abs(v[i]*den-t[i]*m) for i in range(3))*eps.denominator<=eps.numerator*m*den]
   s=Fraction(sum(w[v] for v in accepted),den**m);assert Fraction(*map(int,r['full_mass']))==s;assert len(accepted)==r['accepted_types'];assert sum(w[v]>0 for v in accepted)==r['positive_types']
   q=r['single_type'];assert sum(q)==m and q[:2]==[m*x//den for x in t[:2]]
   good=tuple(q) in accepted and w[tuple(q)]>0;assert r['single_valid']==good;single=Fraction(w[tuple(q)],den**m) if good else Fraction(0);assert Fraction(*map(int,r['single_mass']))==single;assert single<=s
   for j,vals in r['coverage'].items():
    for arm,mass in [('full',s),('single',single)]:assert Fraction(*map(int,vals[arm]))==1-(1-mass)**int(j)
   budget_check(s,r['full_J95']);budget_check(single,r['single_J95']);cells+=1
 assert cells==complete['cells']==378
 print('INDEPENDENT PASS',cells,'cells',histograms,'histogram records')
 return {'cells':cells,'histogram_records':histograms,'ordered_draw_recurrence':True,'precision':180}
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('directory');a=p.parse_args();result=check(Path(a.directory));(Path(a.directory)/'independent-check.json').write_text(json.dumps(result,indent=2)+'\n')
