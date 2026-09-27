# A3 infographic blueprint: exact copy and placement

**Final PDF:** `Signals of Genres - INFOGRAFIS.pdf`. A3 portrait, 297 x 420 mm; one page. Use vector text and charts, 15 mm side margins, a 6 mm column gutter, cream background, navy text, teal data marks and coral highlights. Title 31 pt; section headings 11-15 pt; body 9-11 pt; footer 8 pt.

## 1. Context and motivation

**Eyebrow:** SIGNALS OF GENRES / FMA SMALL
**Title:** Can Sound Signals Reveal a Genre?
**Deck:** An eight-genre study of measurable audio features from 30-second music clips.
**WHY THIS QUESTION** Genre labels help us find music, but songs can cross boundaries. We tested what short recordings' measurable signals reveal about those labels.

## 2. Objectives and expected outcomes

**OBJECTIVE & EXPECTED OUTCOME** Compare signal distributions, identify useful feature groups, and measure how accurately signal summaries classify unseen artists' tracks.
**Method line:** 6,394 train / 800 validation / 800 test clips; artists are separate across splits. Extra Trees was selected on validation macro F1, then evaluated on test.
**Expected outcome:** An interpretable pattern map, a ranked list of feature families, and a held-out estimate of classification performance. These are analyses, not promised outcomes for new datasets.

## 3. Key results: exact text, captions, callouts and suggested visuals

**Hero numbers:** 7,994 EXTRACTED CLIPS | 8 GENRES | 41 SIGNAL FEATURES | 42.25% TEST ACCURACY
**01 / GENRE FINGERPRINTS** Training medians show differences, while the track distributions overlap.
**Visual A:** Horizontal lollipop chart of all eight training-set spectral-centroid medians; highlight Hip-Hop and Instrumental. Axis 0-3,000 Hz, label each value.
**Visual A caption:** Spectral centroid, training median (Hz). Hip-Hop: 2,309; Instrumental: 1,051. Difference 1,258 Hz; 95% artist-bootstrap interval 920-1,414 Hz.
**Visual B:** Four-row comparison card with the following exact lines:
- Bandwidth: Electronic 2,459 vs Instrumental 1,440 Hz.
- RMS amplitude: Hip-Hop 0.223 vs Instrumental 0.110.
- ZCR: Rock 0.102 vs Folk 0.057.
- Tempo estimate: Hip-Hop 107.7 vs Rock 123.0 BPM.
**Visual B caption:** All comparisons above are training-set medians. RMS is amplitude, not perceived loudness; tempo estimates may have half/double-time ambiguity.
**Correlation callout:** Centroid and rolloff are strongly correlated (Pearson r = 0.972).
**02 / HOW WELL CAN SIGNALS CLASSIFY?** Extra Trees, selected on validation macro F1; the final score is from 800 artist-disjoint test clips.
**Visual C:** Two bars on a shared 0-55% scale, coral for 12.5% chance and teal for observed test accuracy.
**Visual C callout:** 42.25% test accuracy. 338 / 800 correct; 95% artist-bootstrap interval 34.3%-50.8%. Uniform guessing across eight balanced classes: 12.5% expected accuracy.
**Secondary model callout:** Macro F1 = 0.420. Validation macro F1 was 0.500; the drop limits generalization claims.
**03 / WHAT THE MODEL USES** Validation macro-F1 decrease when a feature family is shuffled:
**Visual D:** Horizontal bars for six feature families, labeled as percentage-point validation macro-F1 drops. Values: MFCCs (26) 18.7; Spectral shape (8) 12.8; Pooled chroma (2) 8.5; RMS amplitude (2) 2.3; Zero-crossing rate (2) 1.1; Estimated tempo (1) 0.3.
**Visual D caption:** Grouped permutation importance, 12 shuffles. Larger drops indicate greater reliance by this fitted model; correlated inputs can substitute. Family sizes differ.
**Feature callout:** MFCCs: 18.7 points; spectral shape: 12.8; pooled chroma: 8.5.

## 4. Conclusion and recommendations

**CONCLUSION** Timbre and spectral summaries carry genre information, but no single signal defines a genre. The model's test accuracy and weaker recall for some labels show the limits of these short summary features.
**WHAT TO DO NEXT**
1. Keep complementary MFCC and spectral features; test any reduction on validation data.
2. Inspect Experimental and Folk errors; explore time-aware features before a fresh evaluation.
3. Use predictions as an exploratory aid, with artist-disjoint evaluation and a new test set for future models.

## 5. Sources and scope: exact footer text

**SOURCES & SCOPE** FMA dataset: github.com/mdeff/fma | Feature definitions: librosa.org/doc/0.11.0/feature.html | Computed results and methods: outputs/genre_study/report.md
**Scope note:** Genre observations use training clips; model importance uses validation; accuracy uses the held-out test set. Six extraction failures. Results describe this corpus, not all music.
**Clickable source links for digital distribution:** [FMA dataset](https://github.com/mdeff/fma); [librosa feature reference](https://librosa.org/doc/0.11.0/feature.html); [project methods and verified statistics](report.md).

## 6. A3 placement and visual hierarchy

| Top from page edge | Height | Placement and reading order |
| --- | --- | --- |
| 0-59 mm | 59 mm | Full-width navy header: eyebrow, title, deck. Strongest typographic hierarchy. |
| 64-92 mm | 28 mm | Four equal statistic cards: clips, genres, feature count, test accuracy. |
| 97-134 mm | 37 mm | Two columns: motivation left, objective and split method right. |
| 137-249 mm | 112 mm | Section 01: full heading, centroid chart left, other signal comparisons and correlation right. |
| 253-339 mm | 86 mm | Sections 02-03: model accuracy bars left, feature-family importance right. |
| 342-383 mm | 41 mm | Conclusion on the left; three recommendations on the right. |
| 388-403 mm | 15 mm | Small but legible sources, split provenance and limits; 17 mm bottom margin. |

**Reading sequence:** Question -> sample and method -> genre signal patterns -> held-out model result -> feature importance -> conclusion -> actions -> sources.
**Data provenance:** Visual A and comparison facts use training medians; the centroid difference interval uses whole-artist bootstrap resampling. Visual C uses the official test split. Visual D uses validation permutation importance. All exact numerical values derive from saved CSV tables and `results.json`; the input SHA-256 is checked before export.
**Print specification:** A3 portrait PDF, vector typography and bars, opaque background, no bleed; retain a 15 mm safe margin. The accent colors supplement labels, so color alone never carries meaning.
