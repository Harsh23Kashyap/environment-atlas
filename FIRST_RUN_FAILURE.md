# First execution failure

The frozen runner209fb5d stopped during exact fraction JSON serialization: ValueError: Exceeds the limit (4300 digits) for integer string conversion. It left an incomplete `results/first` directory without COMPLETE.json. No summary or treatment comparison was inspected. Preserve the partial files. The only amendment disables Python integer-to-string length restriction for authored integer results in runner/checker; all cohort parameters, formulas and comparison definitions remain unchanged. A new output directory is required.
