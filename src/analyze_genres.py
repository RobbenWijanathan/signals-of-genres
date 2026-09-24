"""Reproducible signal-only genre study. Run from any directory.

Writes results to outputs/genre_study; render_genre_study.py makes the figures.
Model candidates and all settings are declared before test-set evaluation.
"""
from pathlib import Path
import hashlib
import json
import platform
import time

import joblib
import numpy as np
import pandas as pd
import scipy
from scipy.stats import kruskal, mannwhitneyu
import sklearn
from sklearn.base import clone
from sklearn.dummy import DummyClassifier
from sklearn.ensemble import ExtraTreesClassifier, HistGradientBoostingClassifier
from sklearn.inspection import permutation_importance
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix, f1_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC
from threadpoolctl import threadpool_limits

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "outputs" / "genre_study"
SEED = 42
BOOTSTRAPS = 1000
REPEATS = 12
FEATURES = ["tempo"] + [f"{name}_{stat}" for name in
    ["rms", "zcr", "centroid", "bandwidth", "rolloff", "flatness", "chroma"]
    for stat in ["mean", "std"]] + [f"mfcc_{i}_{stat}" for i in range(1, 14) for stat in ["mean", "std"]]
CORE = ["centroid_mean", "bandwidth_mean", "rms_mean", "zcr_mean", "tempo"]
FAMILIES = {
    "MFCCs (26)": [f for f in FEATURES if f.startswith("mfcc_")],
    "Spectral shape (8)": [f for f in FEATURES if f.split("_")[0] in ["centroid", "bandwidth", "rolloff", "flatness"]],
    "RMS amplitude (2)": ["rms_mean", "rms_std"],
    "Zero-crossing rate (2)": ["zcr_mean", "zcr_std"],
    "Pooled chroma (2)": ["chroma_mean", "chroma_std"],
    "Estimated tempo (1)": ["tempo"],
}


def log(message):
    print(message, flush=True)


def bh_adjust(pvalues):
    """Benjamini-Hochberg false discovery rate adjustment."""
    p = np.asarray(pvalues)
    order = np.argsort(p)
    adjusted = np.minimum.accumulate((p[order] * len(p) / np.arange(1, len(p) + 1))[::-1])[::-1]
    result = np.empty_like(p)
    result[order] = np.minimum(adjusted, 1)
    return result


def holm_adjust(pvalues):
    p = np.asarray(pvalues)
    order = np.argsort(p)
    result = np.empty_like(p)
    result[order] = np.minimum(1, np.maximum.accumulate(p[order] * np.arange(len(p), 0, -1)))
    return result


def evaluate(y, prediction, labels):
    return {"accuracy": float(accuracy_score(y, prediction)),
            "macro_f1": float(f1_score(y, prediction, labels=labels, average="macro", zero_division=0))}


def read_data():
    frame = pd.read_csv(ROOT / "outputs/features.csv")
    audit = pd.read_csv(ROOT / "outputs/dataset_audit.csv")
    error_path = ROOT / "outputs/extraction_errors.csv"
    errors = pd.read_csv(error_path) if error_path.exists() else pd.DataFrame(columns=["track_id", "error"])
    if set(frame.columns) != set(FEATURES + ["track_id", "genre", "split"]):
        raise ValueError("Unexpected schema: this study expects the extractor's 41 signal features.")
    if frame.isna().any().any() or not np.isfinite(frame[FEATURES].to_numpy()).all():
        raise ValueError("Missing or infinite feature data must be resolved before analysis.")
    for name, data in [("features", frame), ("audit", audit), ("errors", errors)]:
        if data.track_id.duplicated().any():
            raise ValueError(f"Duplicate track IDs in {name}.")
    check = frame[["track_id", "genre", "split"]].merge(audit, on="track_id", suffixes=("", "_audit"), validate="one_to_one")
    if len(check) != len(frame) or not (check.genre == check.genre_audit).all() or not (check.split == check.split_audit).all():
        raise ValueError("Feature labels/splits do not match the audit.")
    available = audit.loc[audit["exists"].astype(str).str.lower().eq("true")]
    if set(available.track_id) - set(frame.track_id) != set(errors.track_id):
        raise ValueError("Error log does not account for every missing attempted track.")
    if not set(frame.track_id).issubset(set(available.track_id)):
        raise ValueError("Extracted IDs are not all marked available in the audit.")
    if set(frame.split) != {"training", "validation", "test"}:
        raise ValueError("Expected the official training/validation/test split labels.")
    # Metadata is used ONLY for integrity checks and uncertainty, never as model input.
    metadata = pd.read_csv(ROOT / "dataset/fma_metadata/tracks.csv", header=[0, 1], index_col=0, low_memory=False)
    frame["artist_id"] = frame.track_id.map(metadata[("artist", "id")])
    if frame.artist_id.isna().any():
        raise ValueError("Missing artist IDs prevent clustered uncertainty estimates.")
    frame["artist_id"] = frame.artist_id.astype(int)
    overlap = int((frame.groupby("artist_id").split.nunique() > 1).sum())
    if overlap:
        raise ValueError(f"{overlap} artists cross split boundaries: resolve before modeling.")
    # Hash equality is used only to flag exact numeric vectors, not audio duplicates.
    frame["vector_hash"] = pd.util.hash_pandas_object(frame[FEATURES], index=False).astype(str)
    cross_vectors = int((frame.groupby("vector_hash").split.nunique() > 1).sum())
    if cross_vectors:
        raise ValueError("Exact feature vectors cross splits: investigate possible leakage first.")
    duplicated = frame.loc[frame.vector_hash.duplicated(keep=False), ["track_id", "genre", "split", "artist_id", "vector_hash"]]
    duplicated.to_csv(OUT / "repeated_feature_vectors.csv", index=False)
    errors.merge(audit[["track_id", "genre", "split"]], on="track_id").to_csv(OUT / "extraction_failures.csv", index=False)
    quality = {
        "rows": len(frame), "features": len(FEATURES), "failures": len(errors),
        "split_counts": frame.split.value_counts().to_dict(),
        "artists_by_split": frame.groupby("split").artist_id.nunique().to_dict(),
        "artists_crossing_splits": overlap, "vectors_crossing_splits": cross_vectors,
        "duplicate_vector_excess_by_split": frame.groupby("split").vector_hash.apply(lambda x: int(x.duplicated().sum())).to_dict(),
        "silent_tracks": frame.loc[frame.rms_mean.eq(0), ["track_id", "genre", "split"]].to_dict("records"),
        "conflicting_label_vector_groups": int((frame.groupby("vector_hash").genre.nunique() > 1).sum()),
    }
    pd.crosstab(frame.genre, frame.split).to_csv(OUT / "split_counts.csv")
    return frame, quality


def explore(train, labels):
    log("EDA: effect sizes, independent-artist tests and clustered bootstrap intervals...")
    # A predeclared seed selects one track per artist; an artist then belongs to one test group.
    independent = train.sort_values("track_id").sample(frac=1, random_state=SEED).drop_duplicates("artist_id")
    independent[["track_id", "artist_id", "genre"]].to_csv(OUT / "inferential_sample.csv", index=False)
    means = train.groupby("genre")[FEATURES].mean()
    grand = train[FEATURES].mean()
    between = means.sub(grand).pow(2).mul(train.groupby("genre").size(), axis=0).sum()
    total = train[FEATURES].sub(grand).pow(2).sum()
    rows = []
    for feature in FEATURES:
        groups = [independent.loc[independent.genre.eq(g), feature].to_numpy() for g in labels]
        if any(len(g) < 5 for g in groups):
            raise ValueError("Too few independent artists for the planned omnibus test.")
        h, p = kruskal(*groups) if independent[feature].nunique() > 1 else (0.0, 1.0)
        rows.append({"feature": feature, "eta_squared_tracks": float(between[feature] / total[feature]) if total[feature] else 0.,
                     "kruskal_h": float(h), "p_value": float(p),
                     "rank_effect": float(max(0, (h - len(labels) + 1) / (len(independent) - len(labels))))})
    tests = pd.DataFrame(rows)
    tests["q_bh"] = bh_adjust(tests.p_value)
    tests.sort_values("rank_effect", ascending=False).to_csv(OUT / "feature_statistics.csv", index=False)
    # Whole-artist bootstrap preserves all within-artist tracks and multi-genre membership.
    artist_groups = [g.index.to_numpy() for _, g in train.reset_index(drop=True).groupby("artist_id")]
    base = train.reset_index(drop=True)
    feature_array = base[CORE].to_numpy()
    genre_array = base.genre.to_numpy()
    rng = np.random.default_rng(SEED)
    boot = np.empty((BOOTSTRAPS, len(labels), len(CORE)))
    for repeat in range(BOOTSTRAPS):
        idx = np.concatenate([artist_groups[i] for i in rng.integers(0, len(artist_groups), len(artist_groups))])
        for j, genre in enumerate(labels):
            boot[repeat, j] = np.median(feature_array[idx[genre_array[idx] == genre]], axis=0)
    summaries = []
    for j, genre in enumerate(labels):
        for k, feature in enumerate(CORE):
            group = train.loc[train.genre.eq(genre), feature]
            lo, hi = np.quantile(boot[:, j, k], [0.025, 0.975])
            summaries.append({"genre": genre, "feature": feature, "median": float(group.median()),
                              "q25": float(group.quantile(.25)), "q75": float(group.quantile(.75)),
                              "ci_low": float(lo), "ci_high": float(hi), "n": len(group)})
    pd.DataFrame(summaries).to_csv(OUT / "genre_summaries.csv", index=False)
    contrasts = [("centroid_mean", "Hip-Hop", "Instrumental"),
                 ("bandwidth_mean", "Electronic", "Instrumental"),
                 ("rms_mean", "Hip-Hop", "Instrumental"),
                 ("zcr_mean", "Rock", "Folk"), ("tempo", "Hip-Hop", "Rock")]
    comparisons = []
    for feature, a, b in contrasts:
        x = independent.loc[independent.genre.eq(a), feature]
        y = independent.loc[independent.genre.eq(b), feature]
        u, p = mannwhitneyu(x, y, alternative="two-sided")
        deltas = boot[:, labels.index(a), CORE.index(feature)] - boot[:, labels.index(b), CORE.index(feature)]
        ma, mb = (float(train.loc[train.genre.eq(g), feature].median()) for g in [a, b])
        comparisons.append({"feature": feature, "genre_a": a, "genre_b": b,
                            "median_a": ma, "median_b": mb, "median_difference": ma - mb,
                            "difference_ci_low": float(np.quantile(deltas, .025)),
                            "difference_ci_high": float(np.quantile(deltas, .975)),
                            "rank_biserial": float(2 * u / (len(x) * len(y)) - 1), "p_value": float(p)})
    pairwise = pd.DataFrame(comparisons)
    pairwise["p_holm"] = holm_adjust(pairwise.p_value)
    pairwise.to_csv(OUT / "exploratory_contrasts.csv", index=False)
    for method in ["pearson", "spearman"]:
        corr = train[FEATURES].corr(method=method)
        corr.to_csv(OUT / f"correlation_{method}.csv")
    # A sensitivity check reports ranking changes without silently discarding data.
    clean = train.loc[train.rms_mean.gt(0)].drop_duplicates(FEATURES)
    clean_between = clean.groupby("genre")[FEATURES].mean().sub(clean[FEATURES].mean()).pow(2).mul(clean.groupby("genre").size(), axis=0).sum()
    clean_eta = clean_between / clean[FEATURES].sub(clean[FEATURES].mean()).pow(2).sum()
    return {"independent_artists": len(independent), "independent_counts": independent.genre.value_counts().to_dict(),
            "significant_features_bh_005": int(tests.q_bh.lt(.05).sum()),
            "top_eta_full": (between / total).nlargest(5).to_dict(),
            "top_eta_clean": clean_eta.nlargest(5).to_dict(), "clean_training_rows": len(clean)}


def model_candidates():
    models = {"Majority baseline": DummyClassifier(strategy="most_frequent")}
    for c in [.1, 1., 10.]:
        models[f"Logistic regression C={c:g}"] = make_pipeline(StandardScaler(), LogisticRegression(C=c, max_iter=3000, random_state=SEED))
    for c in [1., 10.]:
        models[f"RBF SVM C={c:g}"] = make_pipeline(StandardScaler(), SVC(C=c, gamma="scale", cache_size=512))
    models["Extra Trees"] = ExtraTreesClassifier(n_estimators=300, min_samples_leaf=2, max_features=.8, random_state=SEED, n_jobs=2)
    models["Histogram gradient boosting"] = HistGradientBoostingClassifier(max_iter=180, max_leaf_nodes=15, l2_regularization=1., early_stopping=False, random_state=SEED)
    return models


def clustered_metric_intervals(test, prediction, labels):
    """Bootstrap confusion matrices by artist; no refitting or test-based tuning."""
    y = test.genre.to_numpy()
    groups = list(test.reset_index(drop=True).groupby("artist_id").indices.values())
    matrices = np.array([confusion_matrix(y[idx], prediction[idx], labels=labels) for idx in groups])
    rng = np.random.default_rng(SEED + 1)
    draws = []
    for _ in range(BOOTSTRAPS):
        cm = matrices[rng.integers(0, len(groups), len(groups))].sum(axis=0)
        diagonal = np.diag(cm)
        denominator = cm.sum(axis=0) + cm.sum(axis=1)
        macro = np.divide(2 * diagonal, denominator, out=np.zeros(len(labels)), where=denominator != 0).mean()
        draws.append([diagonal.sum() / cm.sum(), macro])
    quantiles = np.quantile(draws, [.025, .975], axis=0)
    return {name: [float(quantiles[0, i]), float(quantiles[1, i])] for i, name in enumerate(["accuracy", "macro_f1"])}


def fit_and_evaluate(frame, labels):
    train, val, test = [frame.loc[frame.split.eq(s)].copy() for s in ["training", "validation", "test"]]
    X, y = train[FEATURES], train.genre
    xv, yv = val[FEATURES], val.genre
    models = model_candidates()
    rows = []
    fitted = {}
    for name, model in models.items():
        start = time.perf_counter()
        model.fit(X, y)
        scores = evaluate(yv, model.predict(xv), labels)
        rows.append({"model": name, **scores, "fit_seconds": time.perf_counter() - start})
        fitted[name] = model
        log(f"Validation | {name}: accuracy={scores['accuracy']:.3f}, macro F1={scores['macro_f1']:.3f}")
    comparison = pd.DataFrame(rows).sort_values("macro_f1", ascending=False, kind="stable")
    comparison.to_csv(OUT / "validation_models.csv", index=False)
    name = comparison.iloc[0].model
    winner = fitted[name]
    log(f"Selected by validation macro F1: {name}. Measuring validation permutation importance...")
    importance = permutation_importance(winner, xv, yv, scoring="f1_macro", n_repeats=REPEATS, random_state=SEED, n_jobs=1)
    pd.DataFrame({"feature": FEATURES, "mean_drop": importance.importances_mean,
                  "shuffle_sd": importance.importances_std}).sort_values("mean_drop", ascending=False).to_csv(OUT / "permutation_features.csv", index=False)
    baseline = float(comparison.iloc[0].macro_f1)
    family_rows = []
    for family, columns in FAMILIES.items():
        rng = np.random.default_rng(SEED)
        drops = []
        for _ in range(REPEATS):
            shuffled = xv.copy()
            # Same row permutation for all columns preserves within-family relationships.
            shuffled.loc[:, columns] = xv.iloc[rng.permutation(len(xv))][columns].to_numpy()
            drops.append(baseline - f1_score(yv, winner.predict(shuffled), labels=labels, average="macro", zero_division=0))
        family_rows.append({"family": family, "mean_drop": float(np.mean(drops)), "shuffle_sd": float(np.std(drops))})
    pd.DataFrame(family_rows).sort_values("mean_drop", ascending=False).to_csv(OUT / "permutation_families.csv", index=False)
    # Feature-family sufficiency: same fixed linear estimator, no tuning per subset.
    log("Checking feature-family baselines and sensitivity on validation only...")
    ablations = {"Tempo only": ["tempo"], "MFCCs only": FAMILIES["MFCCs (26)"],
                 "Non-MFCC signals": [f for f in FEATURES if not f.startswith("mfcc_")], "All signals": FEATURES}
    ablation_rows = []
    for label, columns in ablations.items():
        model = make_pipeline(StandardScaler(), LogisticRegression(C=1., max_iter=3000, random_state=SEED))
        model.fit(train[columns], y)
        ablation_rows.append({"feature_set": label, "features": len(columns), **evaluate(yv, model.predict(val[columns]), labels)})
    pd.DataFrame(ablation_rows).to_csv(OUT / "linear_feature_sets.csv", index=False)
    clean = train.loc[train.rms_mean.gt(0)].drop_duplicates(FEATURES)
    sensitivity_model = clone(winner).fit(clean[FEATURES], clean.genre)
    sensitivity = {"clean_training_rows": len(clean), **evaluate(yv, sensitivity_model.predict(xv), labels)}
    # All model selection/inspection is finished. Preserve the chosen training fit
    # so validation importances and final predictions refer to exactly the same model.
    log("Choices frozen. Evaluating the selected model on the official test set...")
    prediction = winner.predict(test[FEATURES])
    scores = evaluate(test.genre, prediction, labels)
    intervals = clustered_metric_intervals(test, prediction, labels)
    report = classification_report(test.genre, prediction, labels=labels, output_dict=True, zero_division=0)
    matrix = confusion_matrix(test.genre, prediction, labels=labels)
    pd.DataFrame(matrix, index=labels, columns=labels).to_csv(OUT / "test_confusion_counts.csv")
    pd.DataFrame([{"genre": g, **report[g]} for g in labels]).to_csv(OUT / "test_per_genre.csv", index=False)
    predictions = test[["track_id", "artist_id", "genre"]].copy()
    predictions["predicted_genre"] = prediction
    predictions.to_csv(OUT / "test_predictions.csv", index=False)
    # Post-hoc robustness check only, never used for model selection.
    keep = ~test.duplicated(FEATURES)
    dedup_scores = evaluate(test.loc[keep, "genre"], prediction[keep], labels)
    model_path = OUT / "genre_classifier.joblib"
    joblib.dump({"model": winner, "features": FEATURES, "labels": labels, "selected_name": name,
                 "seed": SEED, "sklearn_version": sklearn.__version__}, model_path, compress=3)
    loaded = joblib.load(model_path)
    if not np.array_equal(loaded["model"].predict(test[FEATURES]), prediction):
        raise AssertionError("Saved model does not reproduce final predictions.")
    return {"selected_model": name, "validation": comparison.iloc[0].to_dict(),
            "test": scores, "test_ci95_artist_bootstrap": intervals, "test_n": len(test),
            "test_artists": test.artist_id.nunique(), "correct": int((prediction == test.genre.to_numpy()).sum()),
            "test_deduplicated": {"n": int(keep.sum()), **dedup_scores},
            "validation_clean_training_sensitivity": sensitivity,
            "refit_on_validation": False, "candidates": len(models),
            "settings": {k: repr(v) for k, v in winner.get_params(deep=True).items()}}


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    # Limit CPU pressure and keep numerical behavior reproducible on a laptop.
    with threadpool_limits(limits=2):
        frame, quality = read_data()
        labels = sorted(frame.genre.unique())
        log(f"Validated {len(frame):,} tracks; artists and identical vectors do not cross splits.")
        eda = explore(frame.loc[frame.split.eq("training")].copy(), labels)
        model = fit_and_evaluate(frame, labels)
    result = {"seed": SEED, "bootstrap_repeats": BOOTSTRAPS, "permutation_repeats": REPEATS,
              "labels": labels, "feature_columns": FEATURES, "quality": quality, "eda": eda, "model": model,
              "input_sha256": hashlib.sha256((ROOT / "outputs/features.csv").read_bytes()).hexdigest(),
              "versions": {"python": platform.python_version(), "numpy": np.__version__, "pandas": pd.__version__,
                           "scipy": scipy.__version__, "sklearn": sklearn.__version__}}
    (OUT / "results.json").write_text(json.dumps(result, indent=2, allow_nan=False) + "\n", encoding="utf-8")
    log(f"Final test results: {model['test']}; saved to {OUT}")


if __name__ == "__main__":
    main()
