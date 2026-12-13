# Environment Atlas

A finite-budget planning desk for bootstrap synthetic environments, related to [Slavutsky and Blei, NeurIPS 2025](https://www.cs.columbia.edu/~blei/papers/SlavutskyBlei2025.pdf).

The paper gives an existence guarantee for nearby binned environments. This project asks what a finite budget covers under specified, authored three-bin distributions. It sums exact multinomial neighbourhood mass, compares it with an exact designated-type reference and the paper's sufficient type lower bound, and makes the calculation inspectable.

At the primary sample size 20, L1 tolerance 0.2 and budget 30, seven of 42 authored source/target settings attain at least 95% hit probability. Twelve have zero successful probability. This is a sampling diagnostic, not a VIDS model reproduction or a model-quality claim. See [RESULTS.md](RESULTS.md) for limits and examples.

## Application

[Open the planning desk](https://harsh23kashyap.github.io/environment-atlas/). Select a saved source, target, sample size and tolerance. Inspect individual histograms, the budget curve and exact data. Notes stay in the browser. Export includes the complete selected case with rational strings and full integer budget digits.

## Reproduce

Python 3.12 or newer, standard library only. No author code or neural models are executed.

```sh
python analysis/preflight.py
python analysis/run_study.py --out results/my-run
python analysis/check_study.py results/my-run
python verify_release.py
node --check website/app.js
python -m http.server 8000 --directory website
```

Output directories must be new. A first incomplete attempt is retained in `results/first`; the complete study is `results/complete`. `REPRODUCTION.json` records a separate fresh execution with 127 byte-identical complete files. `EVIDENCE_SEAL.json` protects 138 scientific files. The independent checker uses an ordered-draw recurrence rather than factorial enumeration. A separate 90-digit bound check covers all 261 valid lower-certificate cells.

`build_site.py` projects saved results into the application; it does not execute or tune the study. `verify_release.py` checks every scientific seal and every runtime projection. The Pages workflow validates before publishing only `website/`.

## Sources

- Yuli Slavutsky and David M. Blei. *Quantifying Uncertainty in the Presence of Distribution Shifts*, NeurIPS 2025, especially Proposition B.1 and Appendix B.
- [Authors' VIDS repository](https://github.com/YuliSl/VIDS/tree/991fe1444fe6b4fb8f240ac1c9329efef6cd6ca2), pinned for reading. `splits_fn` samples synthetic train/test rows with replacement. Author code is not bundled or executed here.
- [Reading coverage](PAPER_READ_COVERAGE.json), [protocol](PROTOCOL.md), [first failure](FIRST_RUN_FAILURE.md), [UI review](UI_REVIEW.md).

Exact multinomial counting and independent-hit identities are standard mathematics. Higher full-neighbourhood probability follows from set inclusion. No new inference theorem, accuracy, calibration, real-data improvement, or measured training-speed claim is made.
