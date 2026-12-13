"""Exact finite histogram masses; no neural inference."""
from fractions import Fraction
from math import factorial, log
from decimal import Decimal, localcontext, ROUND_CEILING

def types(m):
    for a in range(m+1):
        for b in range(m-a+1):
            yield (a,b,m-a-b)

def weights(p,m):
    f=factorial(m)
    return {v:f//(factorial(v[0])*factorial(v[1])*factorial(v[2])) * p[0]**v[0]*p[1]**v[1]*p[2]**v[2] for v in types(m)}

def distance(v,t,m,den):
    return sum(abs(Fraction(c,m)-Fraction(x,den)) for c,x in zip(v,t))

def budget(s,precision=120):
    if s==0:return None
    if s==1:return {'value':'1','resolved':True}
    with localcontext() as ctx:
        ctx.prec=precision
        x=Decimal(s.numerator)/Decimal(s.denominator)
        lp=(1-x).ln(); limit=Decimal('0.05').ln()
        n=int((limit/lp).to_integral_value(rounding=ROUND_CEILING))
        while Decimal(n)*lp>limit:n+=1
        while n>1 and Decimal(n-1)*lp<=limit:n-=1
        boundary=min(abs(Decimal(n)*lp-limit),abs(Decimal(n-1)*lp-limit))
        return {'value':str(n),'resolved':boundary>Decimal('1e-90')}

def fraction(s):return [str(s.numerator),str(s.denominator)]

def record(p,t,m,eps,den,w):
    accepted=[v for v in w if distance(v,t,m,den)<=eps]
    mass=sum(w[v] for v in accepted);s=Fraction(mass,den**m)
    q=[m*t[i]//den for i in range(2)];q.append(m-sum(q));q=tuple(q)
    valid=distance(q,t,m,den)<=eps and w[q]>0
    single=Fraction(w[q],den**m) if valid else Fraction(0)
    kl=sum((c/m)*log((c/m)/(x/den)) for c,x in zip(q,p) if c) if valid else None
    lower_log=-m*kl-3*log(m+1) if valid else None
    return {'size':m,'tolerance':fraction(eps),'accepted_types':len(accepted),'positive_types':sum(w[v]>0 for v in accepted),'full_mass':fraction(s),'single_type':list(q),'single_valid':valid,'single_mass':fraction(single),'method_types_log_mass_lower':lower_log,'full_J95':budget(s),'single_J95':budget(single),'coverage':{str(j):{'full':fraction(1-(1-s)**j),'single':fraction(1-(1-single)**j)} for j in (10,30,100)}}
