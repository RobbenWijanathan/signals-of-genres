# Reproducing the study

The repository includes extracted features, integrity checks, fitted-model
results, figures, and presentation materials. You can explore those results
without downloading the audio. Rebuilding the study also requires the FMA
metadata; extracting features again requires the audio as well.

Run the commands below from the project root. The examples use PowerShell.
Rerunning analysis and rendering scripts replaces their corresponding outputs.

## Set up a Python environment

Create an environment and activate it before installing dependencies:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements-study.txt
```

`requirements-study.txt` includes the exploration dependencies and adds the
statistical, machine-learning, and PDF-rendering packages. For feature
exploration alone, install `requirements-eda.txt` instead. Audio extraction
has a separate dependency file, `requirements-extraction.txt`.

The saved study records Python 3.14.5, NumPy 2.4.4, pandas 3.0.3, SciPy 1.17.1,
and scikit-learn 1.9.0 in [results.json](../outputs/genre_study/results.json).
The requirement files specify minimum versions, so installations may differ
from that environment. To load the saved classifier, use the recorded
scikit-learn version.

## Explore the included features

Keep these input files together:

- `outputs/features.csv`: 7,994 rows of 41 audio features, plus track ID, genre,
  and official split.
- `outputs/dataset_audit.csv`: expected tracks, original audio paths, and file
  availability at audit time.
- `outputs/extraction_errors.csv`: the six recorded extraction failures.

The exploration checks the schema, missing and infinite values, duplicate IDs,
genre and split consistency, and whether failures account for every missing
extraction. All feature comparisons and correlations use training clips only.

Run the standalone analysis:

```powershell
python src/explore_features.py
```

This writes a summary and four figures to `outputs/eda/`. If your plotting
backend opens windows, close each plot to continue. To save figures without
opening windows:

```powershell
$env:MPLBACKEND = "Agg"
python src/explore_features.py
Remove-Item Env:MPLBACKEND
```

For an annotated walkthrough, open
[01_feature_exploration.ipynb](../notebooks/01_feature_exploration.ipynb) in VS
Code, select the Python environment above as the kernel, and run the cells in
order. It contains the same exploration as the script. Both work from the
project root or the `notebooks/` directory and read the extracted data without
loading the audio.

## Read or render the saved study

Open [02_genre_study_results.ipynb](../notebooks/02_genre_study_results.ipynb)
to browse the completed study. It reads saved results and includes an optional
cell for loading the fitted classifier. It does not retrain or select models.

To regenerate the charts, A2 poster, report, and A3 infographic from saved
results:

```powershell
python src/render_genre_study.py
python src/build_infographic.py
```

These commands require the included `outputs/features.csv` and the saved
tables in `outputs/genre_study/`. Both check the feature file's SHA-256 against
`results.json` before rendering. They do not need the original audio or FMA
metadata and do not refit the model.

## Rebuild the statistical study and classifier

Download `fma_metadata.zip` from the
[official FMA data page](https://github.com/mdeff/fma#data) and extract it so
the track metadata is available at:

```text
dataset/
└── fma_metadata/
    └── tracks.csv
```

This is needed even when reusing the included features: artist IDs support
checks for overlap between splits and artist-level uncertainty estimates.
Metadata is excluded from model predictors.

Then run:

```powershell
python src/analyze_genres.py
python src/render_genre_study.py
python src/build_infographic.py
```

The analysis uses seed 42, eight fixed model candidates, 1,000 artist-bootstrap
resamples, and 12 permutation repeats. Model selection uses validation macro
F1. The selected model stays fitted on training only and is evaluated on test
after model choices are frozen.

The official test set has already been evaluated. Use training and validation
for further development, then obtain a fresh held-out set for a new final
assessment. The [full report](../outputs/genre_study/report.md) explains the
statistical design and its limits.

## Extract features from the original audio

Also download `fma_small.zip` from the
[FMA data page](https://github.com/mdeff/fma#data). Extract both archives under
`dataset/`, preserving the audio's numbered subfolders:

```text
dataset/
├── fma_metadata/
│   └── tracks.csv
└── fma_small/
    ├── 000/
    │   ├── 000002.mp3
    │   └── ...
    └── ...
```

Install the extraction dependencies, rebuild the local audit, then extract:

```powershell
python -m pip install -r requirements-extraction.txt
python src/audit_dataset.py
python src/extract_features.py
```

Run the audit first because its audio paths are specific to the machine where
it was created. The extractor processes every available audited track, saving
progress every 100 successful extractions. It replaces `features.csv` and
records any failures in `extraction_errors.csv`; a successful run with no
failures removes a previous error log. Rebuild the exploration and study after
changing their inputs. The local dataset is excluded from Git.

## Where things live

| Location | Contents |
| --- | --- |
| `src/` | Dataset audit, feature extraction, exploration, statistical study, and rendering scripts |
| `notebooks/` | Annotated feature exploration and a guide to saved study results |
| `outputs/` | Extracted features, audit, and extraction errors |
| `outputs/eda/` | Initial exploration summary and four figures |
| `outputs/genre_study/` | Detailed report, metrics, tables, predictions, fitted classifier, figures, posters, and LaTeX poster source |
| `presentation/` | Final slide deck, speaker notes, audio examples, and visual assets |
| `docs/` | Reproduction instructions |

PNG and SVG chart pairs serve different uses: quick previews and editable
vector graphics. The A2 poster and A3 infographic are separate layouts. The
LaTeX poster source, `outputs/genre_study/signals_of_genres_report.tex`, is
maintained separately from the Python renderers. Compile it with XeLaTeX from
`outputs/genre_study/` so it can find the adjacent `figures/` directory.
