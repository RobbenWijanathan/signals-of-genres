# The signals of music genres



**Extra Trees achieves 42.25% held-out accuracy and 0.420 macro F1 using 41 signal-derived features.** Spectral shape, amplitude and timbral summaries show genre associations, but large overlaps remain.



## Poster-ready observations



- Hip-Hop has 2.20× the median spectral centroid of Instrumental (2,309 vs 1,051 Hz). This is a spectral-center comparison, not a claim that every Hip-Hop track is brighter.

- Hip-Hop has 2.02× the median RMS amplitude of Instrumental (0.223 vs 0.110); that does not mean twice the perceived loudness.

- Hip-Hop's median estimated tempo is 107.7 BPM, versus 123.0 for Rock. Genre distributions overlap and beat estimates can have half/double-time ambiguity.

- Rock's median zero-crossing rate is 0.102, compared with 0.057 for Folk. This measures waveform sign changes, not musical complexity.

- Centroid and rolloff move together: Pearson r = 0.972, Spearman rho = 0.977. Related spectral features can share information.

- The signal-only model correctly labels 338 of 800 unseen test clips (42.2%); uniform random guessing has expected accuracy 12.5% on these eight balanced classes.



## Data and integrity



The feature file contains 7,994 extracted clips from FMA Small. Six extraction failures are recorded separately. There are 6,394 training, 800 validation and 800 test clips. Features were computed from up to 30 seconds of mono audio resampled to 22,050 Hz, as specified by src/extract_features.py.

The 41 inputs are tempo; mean/std RMS, ZCR, centroid, bandwidth, rolloff, flatness and pooled chroma; and mean/std of MFCCs 1–13. No artist, title, track ID, genre label, split indicator or other metadata is a predictor. Artist IDs are used only for leakage checks and uncertainty estimation.

All values are finite; IDs are unique and genre/split labels match the audit. No artist or exact numeric feature vector crosses splits. Artist counts: {'test': 202, 'training': 1886, 'validation': 219}. Twelve excess repeated vectors occur within splits ({'test': 3, 'training': 9, 'validation': 0}); one repeated-vector group has conflicting genre labels. Equal vectors are not proof of duplicate audio. See repeated_feature_vectors.csv.

One training clip has zero RMS: [{'track_id': 107535, 'genre': 'Instrumental', 'split': 'training'}]. The primary study retains the official extracted rows, including this clip. The preplanned sensitivity analysis excludes zero-RMS training clips and keeps one copy per exact feature vector (6,384 training rows). It does not alter validation/test membership or select a new winner.



## Statistical design



EDA uses training only. Track-weighted genre medians have percentile 95% intervals from 1,000 whole-artist bootstrap resamples. Artists are sampled with replacement globally; all their tracks stay together, including when an artist has tracks in multiple genres. These pointwise intervals describe sampling uncertainty for this corpus, not population-wide guarantees.

For omnibus testing, a fixed seed (42) randomly selects one track per training artist before examining its feature values, giving 1,886 observations. This prevents prolific artists from inflating the test sample size. Kruskal–Wallis tests compare genre distributions for each of 41 features; Benjamini–Hochberg adjusts all 41 p-values. 41 features have q < 0.05. The remaining dependence between artists/recordings and the choice of one representative track limit inference.

The rank effect is (H − k + 1)/(n − k), floored at zero, where k=8 genres. It is a descriptive rank-based effect estimate. Track eta-squared is separately calculated as between-genre sum of squares / total sum of squares; it describes differences in means. Neither is classification accuracy or a causal effect. Distribution shape differences can produce Kruskal–Wallis significance even without a simple median shift.



| feature | eta_squared_tracks | rank_effect | q_bh |
| --- | --- | --- | --- |
| chroma_mean | 0.24 | 0.21 | 3.54e-81 |
| mfcc_1_mean | 0.236 | 0.206 | 1.19e-79 |
| centroid_std | 0.236 | 0.189 | 3.80e-73 |
| mfcc_11_std | 0.105 | 0.178 | 7.29e-69 |
| flatness_mean | 0.055 | 0.167 | 1.76e-64 |
| mfcc_10_std | 0.111 | 0.167 | 2.22e-64 |
| mfcc_13_std | 0.097 | 0.166 | 5.31e-64 |
| rolloff_std | 0.186 | 0.164 | 2.34e-63 |
| flatness_std | 0.132 | 0.16 | 7.06e-62 |
| rms_std | 0.192 | 0.159 | 1.01e-61 |
| mfcc_12_std | 0.094 | 0.159 | 1.85e-61 |
| mfcc_8_std | 0.102 | 0.156 | 2.33e-60 |
| mfcc_7_std | 0.117 | 0.154 | 1.48e-59 |
| mfcc_5_std | 0.123 | 0.149 | 1.51e-57 |
| rolloff_mean | 0.241 | 0.146 | 1.51e-56 |



### Selected exploratory contrasts



These five interpretable comparisons were chosen for exploration, not preregistered confirmatory hypotheses. Tests use the one-track-per-artist sample; two-sided Mann–Whitney p-values receive Holm correction across these five contrasts. Positive rank-biserial values indicate higher values in genre A. Median differences and their artist-bootstrap intervals use all training tracks, so the estimands differ from the artist-sampled rank test. Intervals are pointwise, not multiplicity-adjusted; do not infer significance from interval overlap alone.



| feature | genre_a | genre_b | median_difference | difference_ci_low | difference_ci_high | rank_biserial | p_holm |
| --- | --- | --- | --- | --- | --- | --- | --- |
| centroid_mean | Hip-Hop | Instrumental | 1258 | 920 | 1414 | 0.6368 | 4.20e-16 |
| bandwidth_mean | Electronic | Instrumental | 1019 | 742.8 | 1184 | 0.5889 | 3.51e-16 |
| rms_mean | Hip-Hop | Instrumental | 0.1124 | 0.08699 | 0.1299 | 0.5883 | 4.50e-14 |
| zcr_mean | Rock | Folk | 0.04418 | 0.03873 | 0.04901 | 0.6058 | 1.08e-32 |
| tempo | Hip-Hop | Rock | -15.38 | -21.53 | -5.593 | -0.2503 | 5.90e-06 |



The top five eta-squared features are ['bandwidth_mean', 'rolloff_mean', 'chroma_mean', 'centroid_std', 'mfcc_1_mean']; after excluding silence and excess repeated training vectors they are ['bandwidth_mean', 'rolloff_mean', 'chroma_mean', 'centroid_std', 'mfcc_1_mean']. Full effect sizes are stored in results.json and feature_statistics.csv.



## Classification protocol and results



Eight fixed candidates are trained on the official training split: a majority-class baseline; standardized multinomial logistic regression (C=0.1, 1, 10); standardized RBF SVM (C=1, 10; gamma=scale); Extra Trees (300 trees, min leaf=2, max features=0.8); and histogram gradient boosting (180 iterations, 15 leaves, L2=1, internal early stopping disabled). Scalers see training data only. Random seeds are fixed at 42.

Selection uses validation macro F1, giving every genre equal weight. No test score, importance or test distribution informed model choice. The selected model remains fitted on training only, so validation importance and test predictions describe the same fitted object. It is not refitted on validation. The small differences between top validation candidates are not evidence of a universal algorithm ranking.



| model | accuracy | macro_f1 |
| --- | --- | --- |
| Extra Trees | 0.5125 | 0.4998 |
| RBF SVM C=1 | 0.5075 | 0.4981 |
| Histogram gradient boosting | 0.4875 | 0.4848 |
| RBF SVM C=10 | 0.4812 | 0.4715 |
| Logistic regression C=10 | 0.4438 | 0.4283 |
| Logistic regression C=0.1 | 0.445 | 0.4264 |
| Logistic regression C=1 | 0.44 | 0.4255 |
| Majority baseline | 0.125 | 0.0278 |



**Selected model: Extra Trees.** Test accuracy: **42.25%** (95% artist-bootstrap interval **34.3%–50.8%**). Test macro F1: **0.420** (95% interval **0.334–0.454**). These intervals resample the 202 test artists 1,000 times, keep fixed predictions, and do not include training/model-selection uncertainty. Test support is exactly 100 clips per genre; accuracy therefore equals macro recall (balanced accuracy).

Validation macro F1 (0.500) exceeds test macro F1 (0.420) by 0.079. This generalization gap is a limitation, not a reason to select another model after seeing the test results. Different held-out artist populations and selection variability may contribute; this study cannot attribute the gap to a specific cause.



| genre | precision | recall | f1-score | support |
| --- | --- | --- | --- | --- |
| Hip-Hop | 0.549 | 0.67 | 0.604 | 100.0 |
| Electronic | 0.515 | 0.52 | 0.517 | 100.0 |
| Rock | 0.588 | 0.5 | 0.541 | 100.0 |
| International | 0.495 | 0.49 | 0.492 | 100.0 |
| Instrumental | 0.411 | 0.39 | 0.4 | 100.0 |
| Pop | 0.359 | 0.37 | 0.365 | 100.0 |
| Folk | 0.238 | 0.25 | 0.244 | 100.0 |
| Experimental | 0.211 | 0.19 | 0.2 | 100.0 |



The most frequent directional error is **Instrumental → Folk**, affecting **31 of 100 Instrumental test clips**. Genre boundaries, recording characteristics and lost temporal structure are plausible contributors, but these results do not establish the reason for a particular error.

Training-cleanup sensitivity on validation: {'clean_training_rows': 6384, 'accuracy': 0.50125, 'macro_f1': 0.48923025516233143}. Deduplicating identical vectors in the test set as a post-hoc robustness check gives {'n': 797, 'accuracy': 0.424090338770389, 'macro_f1': 0.42150338868998805}. These checks did not change the selected primary model or headline test result.



## What matters to the model?



Individual and family permutation importance are measured on validation macro F1 with 12 repeats. A positive drop means the selected model depends on the shuffled information. Bars show mean ± one shuffle standard deviation, not a confidence interval. Correlated predictors can substitute for each other; a small single-feature score does not establish irrelevance. Family shuffles use the same row permutation for all columns in the family, preserving within-family relationships, but break relationships to other families. Family sizes differ, so compare model dependence, not per-feature efficiency. Importances are neither additive nor causal.



| feature | mean_drop | shuffle_sd |
| --- | --- | --- |
| chroma_mean | 0.0696 | 0.0113 |
| mfcc_5_std | 0.0132 | 0.0034 |
| mfcc_1_std | 0.0103 | 0.0038 |
| rms_std | 0.0101 | 0.0059 |
| zcr_mean | 0.0097 | 0.0042 |
| mfcc_9_std | 0.0092 | 0.0034 |
| mfcc_4_std | 0.0089 | 0.0038 |
| mfcc_5_mean | 0.0086 | 0.0049 |
| bandwidth_mean | 0.0083 | 0.0047 |
| mfcc_7_std | 0.008 | 0.0031 |
| mfcc_13_mean | 0.0076 | 0.004 |
| centroid_mean | 0.0075 | 0.0063 |



| family | mean_drop | shuffle_sd |
| --- | --- | --- |
| MFCCs (26) | 0.1867 | 0.0114 |
| Spectral shape (8) | 0.1279 | 0.0106 |
| Pooled chroma (2) | 0.0851 | 0.0113 |
| RMS amplitude (2) | 0.0227 | 0.0094 |
| Zero-crossing rate (2) | 0.011 | 0.007 |
| Estimated tempo (1) | 0.0031 | 0.0053 |



### Can one family work alone?



Fixed C=1 standardized logistic-regression baselines, trained separately with each feature subset and evaluated on validation. These are sufficiency checks for a linear model, not extra candidates in the final selection and not estimates of the selected model's family contribution.



| feature_set | features | accuracy | macro_f1 |
| --- | --- | --- | --- |
| Tempo only | 1 | 0.145 | 0.0736 |
| MFCCs only | 26 | 0.4638 | 0.4467 |
| Non-MFCC signals | 15 | 0.3925 | 0.3747 |
| All signals | 41 | 0.44 | 0.4255 |



## Signal interpretation and limitations



- Spectral centroid is the frequency-weighted center of spectral magnitude; bandwidth describes spread around it. Rolloff marks cumulative spectral energy. Their strong dependence makes feature redundancy expected.

- RMS summarizes amplitude. Recording gain, mastering and silence affect it; do not translate its ratios directly into perceived-loudness claims.

- ZCR counts waveform sign changes. It is influenced by spectral content and noise, not just rhythm or complexity.

- Tempo estimates are quantized and can choose half/double-time. A shared median estimate does not mean two genres have identical rhythms.

- MFCCs summarize the log-mel spectral envelope. Their mean/std represent timbral statistics, not notes. Pooled chroma mean/std discard pitch-class identity and should not be described as key or harmony detection.

- Track means/std discard order, transitions, beat structure and long-term form. Genre labels are broad, sometimes ambiguous, and represent this curated dataset rather than all music. Associations do not show causes.

- Test data have now been evaluated. Further model development should use training/validation; repeated optimization against this test result would make it an unreliable final benchmark.



## Conclusion and recommendations



The eight FMA Small genres differ in measurable signal summaries, especially timbral and spectral features. Individual feature distributions still overlap substantially. The selected signal-only classifier performs above the 12.5% uniform-guessing accuracy reference on the balanced test set, while its 42.25% accuracy and validation-to-test drop show that the current summaries leave much of genre identity unresolved. This is an observational result for this dataset and split.

- Retain several complementary signal families when building a simple classifier. The selected model's validation permutation tests show its greatest dependence on MFCCs, spectral-shape features and pooled chroma; compare any smaller feature set on validation before claiming it is sufficient.

- Examine the saved per-genre errors, especially Experimental (19% recall) and Folk (25% recall), to guide analysis of where short summary statistics struggle. Visual or listening review of specific clips would be an exploratory follow-up, not evidence of why every error occurred.

- If extending the project, evaluate temporal or rhythm-aware descriptors using artist-disjoint training and validation. Since the current test set has already been used, use a genuinely fresh held-out set for an unbiased final estimate after further model changes.

- Present the classifier as an exploratory aid for these eight labels. Its predictions should not be framed as definitive genre judgments, particularly for overlapping and weakly recalled classes.



## Ready-to-use figure captions



- **01 Genre distributions:** Training-track distributions of centroid, bandwidth, RMS, ZCR and estimated tempo for eight FMA Small genres. Dots show medians; bars show 95% intervals from whole-artist bootstrap resampling. Non-tempo axes stop at the pooled 99.5th percentile for display only.

- **02 Signal correlations:** Spearman correlations among selected training-set signal summaries. Centroid, bandwidth and rolloff are strongly related; correlation does not show causation or interchangeable musical meaning.

- **03 MFCC fingerprints:** Genre medians of thirteen standardized MFCC means in the training set. These coefficients summarize spectral shape and are not individual notes or pitches.

- **04 Validation models:** Macro F1 of eight prespecified models on 800 validation clips. Extra Trees narrowly ranks first; test results did not guide model selection.

- **05 Test confusion:** Row-normalized predictions for 800 artist-disjoint test clips, 100 per genre. Each diagonal cell is the fraction of that actual genre predicted correctly.

- **06 Model importance:** Validation macro-F1 drop after shuffling an individual feature or a whole feature family of the selected model. Bars show means across 12 shuffles; whiskers are shuffle standard deviations, not confidence intervals.

- **07 Artist-level effects:** Largest Kruskal-Wallis rank effects from one reproducibly chosen training track per artist. All 41 tests receive Benjamini-Hochberg correction; effects describe association, not model accuracy.



## Deliverables and reproduction



Run `python src/analyze_genres.py`, then `python src/render_genre_study.py`, then `python src/build_infographic.py` from the project root. Dependencies: `python -m pip install -r requirements-study.txt`. Rendering can be rerun independently without fitting or reopening the test set for model selection. Outputs are replaced on rerun.

- `signals_of_genres_poster_A2.pdf`: vector A2 landscape poster; PNG preview alongside it.

- `figures/`: seven print-ready PNG charts and editable SVG equivalents.

- `poster_copy.md`: concise observations with quantitative caveats.

- `results.json` and CSV tables: machine-readable metrics, tests, summaries, predictions and feature importance.

- `genre_classifier.joblib`: fitted model, input feature order and labels. Use the matching scikit-learn version recorded in results.json; load only trusted joblib files.

- `Signals of Genres - INFOGRAFIS.pdf` and `infographic_blueprint.md`: A3 portrait infographic with exact copy, sources, captions and placement plan, generated from saved results.

Input SHA-256: `b92c0a0ae49bae648769340d4b441f9f8ce0797cd1c66c92bf781aae263180fa`. Versions: `{'python': '3.14.5', 'numpy': '2.4.4', 'pandas': '3.0.3', 'scipy': '1.17.1', 'sklearn': '1.9.0'}`.



## Sources and definitions



The numbers above were computed from this project's extracted features; these references document the dataset, feature definitions and methods.

- [FMA dataset and original paper](https://github.com/mdeff/fma)

- [librosa feature reference](https://librosa.org/doc/0.11.0/feature.html)

- [SciPy Kruskal–Wallis documentation](https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.kruskal.html)

- [scikit-learn permutation importance and correlated predictors](https://scikit-learn.org/stable/modules/permutation_importance.html)
