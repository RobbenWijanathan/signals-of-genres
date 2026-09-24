# signals-of-genres

The Signals of Music Genres: exploring audio features from FMA Small.

## After feature extraction

The exploration checks `outputs/features.csv` against `outputs/dataset_audit.csv`
and, when present, `outputs/extraction_errors.csv`. Keep these files together.
It checks missing/infinite values, duplicate IDs, genre/split consistency and
whether failed tracks account for every missing extraction. All feature
comparisons and correlations use only the official **training** split.

### Run the notebook in VS Code

1. In your project terminal, install the analysis dependencies into the Python
   environment you intend to use:

   ```powershell
   python -m pip install -r requirements-eda.txt
   ```

2. Open `notebooks/01_feature_exploration.ipynb`.
3. Click **Select Kernel** and choose that Python environment. VS Code may prompt
   you to install its Python/Jupyter extensions if they are not already available.
4. Click **Run All**, or run each cell in order to read the explanations as you go.

The notebook works when started from the project root or its `notebooks` folder.
It does not extract audio again.

### Run without a notebook

From the project folder:

```powershell
python src/explore_features.py
```

Close each plot window to continue if your plotting backend opens windows. To
save plots without opening windows in PowerShell:

```powershell
$env:MPLBACKEND = "Agg"
python src/explore_features.py
Remove-Item Env:MPLBACKEND
```

Both versions produce `outputs/eda/summary.md` and four PNG figures: genre
distributions, individual feature associations with genre, standardized genre
profiles, and feature correlations. Reruns replace these analysis outputs.
The notebook and script contain the same analysis code.

Feature rankings use descriptive eta-squared, not classification accuracy.
After reviewing the plots, the next stage is a baseline classifier: train using
the training split, choose settings using validation, and reserve test for the
final evaluation.

## Signal–genre study and poster

The completed study is in `outputs/genre_study/report.md`. It includes artist-aware
statistical comparisons, effect sizes, corrected significance tests, model
evaluation, permutation feature importance, sensitivity checks and limitations.
Open `notebooks/02_genre_study_results.ipynb` to browse the saved results and charts.

Presentation assets:

- `outputs/genre_study/signals_of_genres_poster_A2.pdf`: printable A2 landscape poster.
- `outputs/genre_study/signals_of_genres_poster_A2.png`: high-resolution preview.
- `outputs/genre_study/figures/`: seven charts, each in PNG and editable SVG formats.
- `outputs/genre_study/poster_copy.md`: concise quantitative observations.

To reproduce the analysis from the project root:

```powershell
python -m pip install -r requirements-study.txt
python src/analyze_genres.py
python src/render_genre_study.py
```

The analysis also requires `dataset/fma_metadata/tracks.csv` to verify artist
separation and calculate uncertainty. Artist metadata is never a model input.
The 41 signal-derived features are the only predictors. The selected model,
ordered feature names and labels are saved in
`outputs/genre_study/genre_classifier.joblib`. Exact runtime versions and the
feature input hash are recorded in `outputs/genre_study/results.json`.

Eight fixed candidates were compared using validation macro F1, followed by
one final test evaluation of the selected model. It remains fitted on training
only, allowing its validation explanations to refer to the same fitted model.
The test set has now been evaluated; further development should use
training/validation, without optimizing against this test result.

To change chart styling only, rerun `python src/render_genre_study.py`; it reads
saved results without fitting models. Reruns overwrite the study's outputs.
