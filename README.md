# Signals of Genres

**Can we identify musical genres using mathematical features?**

A drum pattern, a guitar tone, or the texture of a voice can suggest a genre
within seconds. But can we turn some of those clues into numbers and use them
to recognize music we have never heard before?

Signals of Genres explores that question through short music clips, simple
audio measurements, and a classification experiment. The answer is encouraging,
with clear limits: a model using **41 audio features correctly classified 338
of 800 held-out clips, or 42.25%**. Uniform random guessing across the eight
equally represented test genres would average 12.5%.

There is information about genre in the signal. Understanding what that
information captures, and what it leaves out, is the more interesting story.

## Turning sound into numbers

The study starts with [FMA Small](https://github.com/mdeff/fma#data), a collection
of 8,000 thirty-second clips across eight genres: Electronic, Experimental,
Folk, Hip-Hop, Instrumental, International, Pop, and Rock. Feature extraction
succeeded for **7,994 clips**; six failures are recorded in the accompanying
data checks.

Each clip is converted to mono audio at 22,050 Hz. We then describe it through
six families of measurements:

| Feature family | What it measures | Features |
| --- | --- | ---: |
| Estimated tempo | The estimated pace of the beat, in beats per minute | 1 |
| RMS amplitude | Signal strength and how much it varies | 2 |
| Zero-crossing rate | How often the waveform changes sign | 2 |
| Spectral shape | How sound is distributed across frequencies: centroid, bandwidth, rolloff, and flatness | 8 |
| Pooled chroma | The overall mean and variation of pitch-class energy, pooled across pitch classes and time | 2 |
| MFCCs | A compact description of the spectral envelope, used to summarize timbre or sound texture | 26 |

For most measurements, we keep both the mean and the standard deviation over
the clip. This captures a typical value and some of its variation. The 13 MFCC
coefficients, for example, become 26 features this way. Tempo contributes one
estimate, bringing the total to 41.

These summaries simplify the recording considerably. They discard the order
of musical events, and the pooled chroma values also discard which pitch
classes carried the energy. A melody, a chord progression, and a song's larger
structure can disappear in that compression.

## Patterns emerge, but the genres overlap

The training data show measurable differences. Hip-Hop has a median spectral
centroid of **2,309 Hz**, compared with **1,051 Hz** for Instrumental. The
centroid describes the frequency-weighted center of the spectrum, giving us
one way to compare the recordings' spectral character.

Amplitude also differs: median RMS is **0.223** for Hip-Hop and **0.110** for
Instrumental. Recording gain and mastering affect this measurement, so that
ratio cannot be read as twice the perceived loudness.

![Training-set distributions of spectral centroid, bandwidth, RMS amplitude, zero-crossing rate, and estimated tempo across eight genres.](outputs/genre_study/figures/01_genre_distributions.png)

*Dots mark genre medians; bars show 95% intervals from resampling whole artists.
The wider shapes show how individual tracks are distributed. Comparisons use
training clips only.*

The overlap is as revealing as the differences. A feature may separate genre
averages while still leaving many individual tracks hard to distinguish.
Several measurements also share information: spectral centroid and rolloff
have a training-set Pearson correlation of **0.972**.

This leads to the next question: can a model combine these imperfect clues
well enough to recognize an unfamiliar track?

## Putting the features to the test

The experiment keeps the official training, validation, and test splits.
Checks confirm that artists do not appear in more than one split, so the
evaluation asks the model to generalize to different artists.

| Split | Clips | Role |
| --- | ---: | --- |
| Training | 6,394 | Explore patterns and fit models |
| Validation | 800 | Compare fixed candidates and select a model |
| Test | 800 | Evaluate the selected model after choices are settled |

Eight candidates cover a majority-class baseline, logistic regression, support
vector machines, Extra Trees, and histogram gradient boosting. Selection uses
**macro F1**, which averages an F1 score for each genre so every genre has equal
weight. Preprocessing is fitted on training data only; artist names, track
titles, and other metadata are excluded from the predictors.

Extra Trees, an ensemble of randomized decision trees, ranks highest on
validation macro F1. The selected training fit then achieves **42.25% accuracy**
and **0.420 macro F1** on the held-out test set. Its 95% artist-bootstrap
interval for accuracy is **34.3%–50.8%**; this describes uncertainty from
resampling test artists while keeping the fitted model and predictions fixed.

Performance varies considerably by genre. The model recognizes **67% of
Hip-Hop** clips, **25% of Folk**, and **19% of Experimental**. Its most frequent
directional error is predicting Folk for Instrumental: 31 of the 100
Instrumental test clips receive that label.

![Test confusion matrix showing the proportion of each actual genre assigned to each predicted genre.](outputs/genre_study/figures/05_test_confusion.png)

*Each row contains 100 test clips. The diagonal shows the proportion of each
genre recognized correctly; the other cells show where mistakes go.*

## Which clues does the model use?

To investigate this, we shuffle one feature family at a time in the validation
data and measure how much macro F1 falls. A larger drop suggests that the
fitted model relies more on that information.

The largest drop comes from shuffling **MFCCs**, followed by **spectral shape**
and **pooled chroma**. Estimated tempo produces the smallest average drop.
For this model and dataset, timbral and spectral summaries provide stronger
clues than a single estimate of beat speed.

This comparison needs care. The families contain different numbers of features,
and correlated measurements can substitute for each other. Shuffling measures
the fitted model's dependence on its inputs; it cannot establish what causes a
genre to sound the way it does.

## What can we conclude?

Mathematical features can help identify musical genres, but these short
summaries leave much unresolved. The classifier performs above the chance
reference and still mislabels more than half of the test clips. Its validation
macro F1 of 0.500 falls to 0.420 on test, which further limits how confidently
we can generalize the result.

The findings describe these recordings, these eight labels, and this feature
extraction method. Genre also involves musical structure, history, and context
that the measurements here do not represent. Broad labels and overlapping
sounds make a definitive numerical boundary difficult to draw.

A useful next step would be to explore features that preserve more rhythm and
change over time, then evaluate them on a fresh held-out set. The current test
set has already been used; future model choices should stay within training
and validation until that new evaluation.

## Explore the evidence

The [full study](outputs/genre_study/report.md) contains the statistical methods,
uncertainty estimates, model comparisons, and limitations behind this article.
The [results notebook](notebooks/02_genre_study_results.ipynb) walks through the
saved figures and tables without retraining. For a visual overview, see the
[infographic](outputs/genre_study/Signals%20of%20Genres%20-%20INFOGRAFIS.pdf) or
the [presentation and speaker notes](presentation/).

To work through the analysis yourself, follow the
[reproduction guide](docs/reproducing-the-study.md). It explains how to explore
the included feature data, rebuild the figures, and reproduce the study from
the original audio.
