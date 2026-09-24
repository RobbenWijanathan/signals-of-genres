# Concise findings for a poster

All feature comparisons below use training tracks. Classification refers to the held-out test set.

- Hip-Hop has 2.20× the median spectral centroid of Instrumental (2,309 vs 1,051 Hz). This is a spectral-center comparison, not a claim that every Hip-Hop track is brighter.

- Hip-Hop has 2.02× the median RMS amplitude of Instrumental (0.223 vs 0.110); that does not mean twice the perceived loudness.

- Hip-Hop's median estimated tempo is 107.7 BPM, versus 123.0 for Rock. Genre distributions overlap and beat estimates can have half/double-time ambiguity.

- Rock's median zero-crossing rate is 0.102, compared with 0.057 for Folk. This measures waveform sign changes, not musical complexity.

- Centroid and rolloff move together: Pearson r = 0.972, Spearman rho = 0.977. Related spectral features can share information.

- The signal-only model correctly labels 338 of 800 unseen test clips (42.2%); uniform random guessing has expected accuracy 12.5% on these eight balanced classes.

Use these as dataset-specific observations, not universal descriptions of genres. Ratio estimates compare group medians; confidence intervals for absolute differences are in report.md.
