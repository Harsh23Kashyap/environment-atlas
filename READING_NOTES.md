# Reading notes

Slavutsky and Blei, NeurIPS 2025. The adaptive covariate-dependent prior, amortized posterior and synthetic bootstrap environments jointly define VIDS. This project will not replace these by a distance score and claim a model reproduction.

Proposition B.1 is an existence statement for at least one nearby finite binned empirical distribution. It assumes target support lies inside training support. The proof supplies a type probability lower bound, which can demand many environments. It neither identifies a successful environment nor certifies posterior accuracy. Appendix B discusses missing support separately.

Author code `uncertainty.py` at 991fe1444fe6b4fb8f240ac1c9329efef6cd6ca2: `splits_fn` draws each synthetic test set with replacement from the training rows, exactly a multinomial binned histogram after fixing a partition. This supports an exact finite-budget probability diagnostic. Other neural training code is not executed. Notebook source has J=30,m=20 at the actual posterior call. Results embedded in notebooks were not used to select a cohort.

A useful extension is a transparent environment-budget planner: compute the entire probability mass of all histograms within a requested L1 distance, compare the exact finite-budget probability with the single-type lower certificate, expose unattainable tolerances and missing support. Exact multinomial enumeration is standard mathematics, not a new inference algorithm. Authored finite distributions are not real benchmark shifts. Coverage of one histogram is not calibration or downstream accuracy.

The text has apparent notation inconsistencies (e.g. Gaussian covariance vs sampling scale and Appendix A feature indices); this project does not treat them as verified model defects. The bootstrap-support assumption, not a claimed author bug, is the research focus.
