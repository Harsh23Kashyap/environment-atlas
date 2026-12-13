# Environment Atlas: finite-budget bootstrap coverage

The complete authored census has 378 cells (6 source distributions × 7 targets × 3 sample sizes × 3 L1 tolerances). Independent ordered-draw recurrence checked 68,166 histogram records. A fresh execution matched 127 complete files byte for byte.

At the primary setting m = 20, L1 tolerance 0.2 and 30 independent environments, 7/42 cells attain at least 95% probability of one nearby histogram. The stronger exact-single-type reference attains this in 1/42. Twelve cells have zero nearby-histogram probability. All these results are conditional on the specified authored distributions, not observed VIDS calibration results.

Example: source (0.5,0.25,0.25), target (0.2,0.4,0.4), m = 20, tolerance 0.2. Full-ball 30-environment coverage is 66.8003%, and the high-precision checked 95% budget is 82 environments. The exact designated-type reference has 2.68665% coverage at 30 and requires 3,300. For the matched source/target, full-ball budget 4 versus 68 for the designated type. These are different probability events; including more successful histograms increases the probability by construction.

Missing support can make the tolerance unattainable. Conversely a missing target bin is not automatically unattainable at a loose positive tolerance; source (0.5,0.5,0), target (0.8,0.1,0.1) still admits a nearby supported histogram at inclusive tolerance 0.2. Exact finite-grid membership is essential.

The advance is a source-bound budgeting/application tool and an independently checked finite census. Exact multinomial enumeration and the probability identity 1 − (1 − s)^J are standard. This is not an improved inference algorithm, a counterexample to the existence proposition, neural training, or a claim of improved posterior/calibration/accuracy. One nearby histogram need not be recognized or yield good posterior estimates. Three bins, authored weights, fixed partition and IID replacement sampling limit external validity. No confidence interval is appropriate for this complete deterministic authored census.

Exact masses and fixed-budget curves are rational. J95 uses 120-digit decimal logs and independent 180-digit minimality checks, not exact rational exponentiation at huge J. All reported budgets resolved under the prospective threshold. Large budget strings must retain their integer digits in exports.

The original first execution failed on Python's 4,300-digit serialization limit. Its incomplete directory is retained; the serialization-only amendment and separate complete directory are documented. No cohort tuning occurred.
