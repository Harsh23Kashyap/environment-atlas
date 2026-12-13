# Environment Atlas — prospective finite-budget study

Frozen before any coverage scoring. Scope: standard exact multinomial arithmetic applied to the synthetic-test marginal of Slavutsky and Blei's VIDS sampler, not a VIDS model reproduction or a new theorem.

## Fixed census

Three labelled bins. Source count vectors over denominator20: (10,5,5), (16,2,2), (18,1,1), (2,9,9), (10,10,0), (20,0,0). Target vectors: (10,5,5), (4,8,8), (16,2,2), (2,9,9), (0,10,10), (10,10,0), (0,0,20). All42 source/target combinations, with m=10,20,50 and L1 tolerances1/10,1/5,2/5. No outcome-based filtering. 378 cells. J=30 primary environment budget; J=10,100 secondary. Primary stratum m20,epsilon1/5; other cells descriptive sensitivities. All distributions authored, not estimated real-world shifts.

For each source and m enumerate every nonnegative histogram summing to m. Compute its exact multinomial probability using integer factorial coefficients and integer source weights/20^m. Sum the probabilities of all histograms within inclusive L1 tolerance using rational comparisons. Let s denote this exact one-environment success probability. Independent environments give 1-(1-s)^J, computed exactly. Estimate the least integer J giving at least95% hit probability with Decimal120 logarithms, and independently repeat with Decimal180. Mark numerically unresolved if the two disagree or either boundary log comparison lies within1e-90 of the log(0.05) threshold. Exact probabilities and the fixed J=10/30/100 curves remain rational. Represent unattainable as null and J=1 if s=1.

## Controls and decomposition

1. Exact full-ball mass: proposed planning information.
2. Exact mass of the specific floor-and-remainder type q from Appendix B equation15, only when q is within tolerance and its counts are supported. This is a stronger reference than the method-of-types lower bound.
3. Equation17 method-of-types lower bound xi=exp(-m KL(q||p))/(m+1)^3, evaluated in log space only for a valid supported q. Explicitly label it a sufficient lower certificate; zero if q invalid. Approximate log budgets are labelled, never substituted for exact budgets.

Same p,target,m,tolerance,J for all controls. Full-ball dominance over a contained single type is an algebraic property, not statistical evidence of a new inference method. Report zero/one masses, unattainable lattice/support cases, exact J95, fixed-budget coverage, and J95 differences vs the strong exact-single-type control. Do not claim improved posterior accuracy, calibration, training, runtime, real-data performance or universal practical feasibility.

## Validation before analysis

Independent checker builds the count-distribution weights by a sequential-draw recurrence, without factorial coefficients; all histogram masses and exact rational tolerance membership must match the execution. Validate exact total mass20^m, complete composition count(m+1)(m+2)/2, selected type validity, independent high-precision budget minimality conditions, and hit probabilities. Authored preflight: deterministic source, symmetric two-bin m2 mass, unsupported mass, inclusive tolerance and exact 95% budget. Freeze code and inputs before loading/scoring this census. First complete results retained, no tuning. Fresh execution in separate directory must match all scientific files byte for byte. No resampling confidence interval for this complete authored census.

## Application

Interactive ternary histogram coverage atlas, fixed-budget curve, exact budget table, support warning, selected type versus full-ball view, local notes and source-bound export. Saved study versus user exploratory inputs clearly separated; no extrapolated model-performance promises.

Prospective computational clarification before scoring: unbounded J95 can be astronomically large, so raising exact integer fractions to that exponent is not a feasible implementation requirement. The budget integer is high-precision numerically checked, not exact rational certification. This correction precedes any cohort outcomes.
