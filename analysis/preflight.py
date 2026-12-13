from fractions import Fraction
from exact import weights,distance,budget
from check_study import recurrence
assert weights([1,1,0],2)==recurrence([1,1,0],2)
assert weights([1,1,0],2)[(1,1,0)]==2
assert sum(weights([20,0,0],5).values())==20**5
assert distance((0,1,1),(0,10,10),2,20)==0
assert distance((1,0,1),(0,10,10),2,20)==1
assert budget(Fraction(1,2))=={'value':'5','resolved':True}
assert budget(Fraction(0)) is None
assert budget(Fraction(1))=={'value':'1','resolved':True}
print('PRE-SCORING PREFLIGHT PASS; no census inputs loaded')
