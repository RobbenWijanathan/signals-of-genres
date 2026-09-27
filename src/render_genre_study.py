"""Render presentation assets from completed results; never fits or selects models."""
from pathlib import Path
import hashlib
import json
import textwrap

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.colors import LinearSegmentedColormap
import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "outputs/genre_study"
FIG = OUT / "figures"
BG, INK, MUTED, TEAL, CORAL = "#F7F4EC", "#182D3B", "#5B6870", "#007F86", "#CF553F"
COLORS = ["#168A9A", "#AA6596", "#B28A2E", "#D35842", "#4777A4", "#5A9270", "#C47B36", "#6B65A4"]
PRETTY = {
    "centroid_mean": "Spectral centroid", "bandwidth_mean": "Spectral bandwidth",
    "rms_mean": "RMS amplitude", "zcr_mean": "Zero-crossing rate", "tempo": "Estimated tempo",
    "rolloff_mean": "Spectral rolloff", "flatness_mean": "Spectral flatness",
    "chroma_mean": "Pooled chroma", "centroid_std": "Centroid variability",
    "rolloff_std": "Rolloff variability", "rms_std": "RMS variability", "zcr_std": "ZCR variability",
}
UNITS = {"centroid_mean": "Hz", "bandwidth_mean": "Hz", "rms_mean": "linear amplitude",
         "zcr_mean": "sign-change fraction", "tempo": "BPM"}
CMAP = LinearSegmentedColormap.from_list("ink_teal", [BG, "#94C5C3", TEAL, INK])
plt.rcParams.update({"font.family": "DejaVu Sans", "font.size": 11, "text.color": INK,
    "axes.labelcolor": INK, "xtick.color": MUTED, "ytick.color": INK,
    "axes.facecolor": BG, "figure.facecolor": BG, "axes.edgecolor": "#CDCFC9",
    "axes.spines.top": False, "axes.spines.right": False, "axes.spines.left": False,
    "axes.titleweight": "bold", "savefig.facecolor": BG, "svg.fonttype": "none", "pdf.fonttype": 42})


def table_md(frame):
    def cell(x):
        return str(x).replace("|", "/").replace("\n", " ")
    rows = ["| " + " | ".join(map(cell, frame.columns)) + " |",
            "| " + " | ".join(["---"] * len(frame.columns)) + " |"]
    rows += ["| " + " | ".join(map(cell, row)) + " |" for row in frame.itertuples(index=False, name=None)]
    return "\n".join(rows)


def nice(feature):
    if feature in PRETTY:
        return PRETTY[feature]
    if feature.startswith("mfcc_"):
        _, number, stat = feature.split("_")
        return f"MFCC {number} {'mean' if stat == 'mean' else 'variability'}"
    return feature.replace("_", " ")


def finish(fig, name):
    fig.savefig(FIG / f"{name}.png", dpi=240, bbox_inches="tight")
    fig.savefig(FIG / f"{name}.svg", bbox_inches="tight")
    plt.close(fig)


def heading(fig, title, subtitle):
    fig.suptitle(title, x=.05, y=.99, ha="left", fontsize=24, fontweight="bold")
    fig.text(.05, .915, subtitle, color=MUTED, fontsize=11)


def draw_distribution(ax, train, summaries, labels, feature, compact=False):
    data = [train.loc[train.genre.eq(g), feature].to_numpy() for g in labels]
    parts = ax.violinplot(data, positions=np.arange(len(labels)), orientation="horizontal", showextrema=False, widths=.82)
    for body, color in zip(parts["bodies"], COLORS):
        body.set_facecolor(color)
        body.set_alpha(.30)
        body.set_edgecolor("none")
    for i, genre in enumerate(labels):
        row = summaries.loc[(summaries.genre == genre) & (summaries.feature == feature)].iloc[0]
        ax.plot([row.ci_low, row.ci_high], [i, i], color=COLORS[i], linewidth=3, zorder=3)
        ax.scatter(row["median"], i, s=30, color=COLORS[i], edgecolors=BG, linewidth=.6, zorder=4)
    ax.set_yticks(np.arange(len(labels)), labels=labels, fontsize=10 if compact else 11)
    ax.invert_yaxis()
    ax.set_xlabel(UNITS[feature], fontsize=10)
    ax.set_title(PRETTY[feature], loc="left", fontsize=14, pad=12)
    ax.grid(axis="x", alpha=.2, zorder=0)
    # Crop only extreme tails for non-tempo plots; disclose in every relevant caption.
    if feature != "tempo":
        ax.set_xlim(0, train[feature].quantile(.995) * 1.04)


def draw_confusion(ax, cm, labels, small=False):
    proportions = cm / cm.sum(axis=1, keepdims=True)
    ax.imshow(proportions, cmap=CMAP, vmin=0, vmax=1, aspect="auto")
    for i in range(len(labels)):
        for j in range(len(labels)):
            ax.text(j, i, f"{proportions[i, j]:.0%}", ha="center", va="center",
                    color="white" if proportions[i, j] > .55 else INK, fontsize=9 if small else 12)
    ax.set_xticks(range(len(labels)), labels=labels, rotation=40, ha="right", fontsize=9 if small else 11)
    ax.set_yticks(range(len(labels)), labels=labels, fontsize=9 if small else 11)
    ax.set_xlabel("Predicted genre", fontsize=10)
    ax.set_ylabel("Actual genre", fontsize=10)
    ax.tick_params(length=0)
    for spine in ax.spines.values():
        spine.set_visible(False)


def draw_importance(ax, data, label_column, top=None, small=False):
    data = data.head(top).iloc[::-1] if top else data.iloc[::-1]
    names = [nice(f) for f in data[label_column]] if label_column == "feature" else data[label_column]
    ax.barh(names, data.mean_drop * 100, color=TEAL, alpha=.9, height=.65)
    ax.errorbar(data.mean_drop * 100, np.arange(len(data)), xerr=data.shuffle_sd * 100,
                fmt="none", ecolor=INK, capsize=3, linewidth=1)
    ax.axvline(0, color=MUTED, linewidth=.8)
    ax.set_xlabel("Macro F1 drop (percentage points)", fontsize=10)
    ax.tick_params(axis="y", labelsize=10 if small else 11, length=0)
    ax.grid(axis="x", alpha=.2)


def render_figures(result, train, summaries, stats, cm, single, family, validation):
    labels = result["labels"]
    fig, axes = plt.subplots(2, 3, figsize=(18, 12))
    fig.subplots_adjust(left=.10, right=.98, top=.87, bottom=.10, wspace=.42, hspace=.37)
    heading(fig, "A genre leaves more than one signal", "Training tracks only · dots = medians · bars = 95% artist-bootstrap intervals · shapes = track distributions")
    for ax, feature in zip(axes.flat, ["centroid_mean", "bandwidth_mean", "rms_mean", "zcr_mean", "tempo"]):
        draw_distribution(ax, train, summaries, labels, feature)
    axes.flat[-1].axis("off")
    axes.flat[-1].text(0, .95, "HOW TO READ THIS", fontsize=15, fontweight="bold", va="top")
    axes.flat[-1].text(0, .81, "\n\n".join(textwrap.fill(s, 44) for s in [
        "Wide overlap matters: no single measurement uniquely identifies a genre.",
        "Intervals resample entire artists, keeping tracks from the same artist together.",
        "The four non-tempo axes stop at the pooled 99.5th percentile for readability. All values remain in the statistics.",
        "RMS measures signal amplitude, not calibrated loudness. Tempo is an estimate, not a verified beat annotation."]),
        va="top", fontsize=12, linespacing=1.4)
    fig.text(.10, .025, "FMA Small · 6,394 training clips · 1,886 artists · 1,000 bootstrap resamples · associations, not universal genre rules", fontsize=10, color=MUTED)
    finish(fig, "01_genre_distributions")

    chosen = ["centroid_mean", "bandwidth_mean", "rolloff_mean", "flatness_mean", "rms_mean", "zcr_mean", "tempo", "chroma_mean", "mfcc_1_mean", "mfcc_2_mean"]
    correlations = pd.read_csv(OUT / "correlation_spearman.csv", index_col=0).loc[chosen, chosen]
    fig, ax = plt.subplots(figsize=(13, 11))
    fig.subplots_adjust(left=.22, right=.9, top=.85, bottom=.25)
    heading(fig, "Some signals tell a similar story", "Spearman rank correlation · selected signal summaries · training tracks only")
    mask = np.triu(np.ones(correlations.shape, dtype=bool), 1)
    plot_data = np.ma.masked_where(mask, correlations)
    im = ax.imshow(plot_data, cmap="RdBu_r", vmin=-1, vmax=1)
    for i in range(len(chosen)):
        for j in range(i + 1):
            value = correlations.iloc[i, j]
            ax.text(j, i, f"{value:.2f}", ha="center", va="center", fontsize=10, color="white" if abs(value) > .65 else INK)
    ax.set_xticks(range(len(chosen)), labels=[nice(f) for f in chosen], rotation=45, ha="right")
    ax.set_yticks(range(len(chosen)), labels=[nice(f) for f in chosen])
    ax.tick_params(length=0)
    fig.colorbar(im, ax=ax, fraction=.045, pad=.04, label="Spearman correlation")
    fig.text(.08, .045, "Correlation can make individual model importances look small: related inputs can substitute for one another.", color=MUTED, fontsize=11)
    finish(fig, "02_signal_correlations")

    mfcc = [f"mfcc_{i}_mean" for i in range(1, 14)]
    standardized = (train[mfcc] - train[mfcc].mean()) / train[mfcc].std(ddof=0)
    profile = standardized.groupby(train.genre).median().reindex(labels)
    profile.to_csv(OUT / "mfcc_standardized_medians.csv")
    fig, ax = plt.subplots(figsize=(15, 8))
    fig.subplots_adjust(left=.16, right=.93, top=.82, bottom=.20)
    heading(fig, "A timbre fingerprint, not a musical score", "Median standardized MFCC means by genre · centered and scaled using training tracks only")
    bound = max(abs(profile.to_numpy()).max(), .1)
    im = ax.imshow(profile, cmap="RdBu_r", vmin=-bound, vmax=bound, aspect="auto")
    ax.set_yticks(range(len(labels)), labels=labels)
    ax.set_xticks(range(13), labels=[str(i) for i in range(1, 14)])
    ax.set_xlabel("MFCC coefficient number")
    fig.colorbar(im, ax=ax, label="Training standard deviations")
    fig.text(.07, .055, "MFCCs summarize spectral shape. Coefficients are not individual pitches or simple brightness/loudness sliders.", fontsize=11, color=MUTED)
    finish(fig, "03_mfcc_fingerprints")

    fig, ax = plt.subplots(figsize=(13, 8))
    fig.subplots_adjust(left=.32, right=.95, top=.82, bottom=.18)
    heading(fig, "Choose the model before opening the test set", "Eight prespecified candidates · official validation split · 800 clips from 219 artists")
    data = validation.iloc[::-1]
    colors = [TEAL if name == result["model"]["selected_model"] else "#A6B4B8" for name in data.model]
    ax.barh(data.model, data.macro_f1, color=colors, height=.64)
    for i, score in enumerate(data.macro_f1):
        ax.text(score + .007, i, f"{score:.3f}", va="center", fontweight="bold")
    ax.set_xlim(0, max(data.macro_f1) + .08)
    ax.set_xlabel("Validation macro F1 (equal weight per genre)")
    ax.grid(axis="x", alpha=.2)
    fig.text(.06, .05, "Small validation gaps do not establish that one algorithm is universally better. Test scores were not used for selection.", fontsize=10, color=MUTED)
    finish(fig, "04_validation_models")

    fig, ax = plt.subplots(figsize=(12, 11))
    fig.subplots_adjust(left=.19, right=.95, top=.83, bottom=.21)
    heading(fig, "Where the classifier gets confused", f"{result['model']['selected_model']} · held-out test set · 100 clips per actual genre · row percentages")
    draw_confusion(ax, cm, labels)
    fig.text(.07, .035, "The diagonal is recall: the proportion of each genre recognized correctly. Each row sums to 100%.", color=MUTED, fontsize=11)
    finish(fig, "05_test_confusion")

    fig, axes = plt.subplots(1, 2, figsize=(18, 9), gridspec_kw={"width_ratios": [1.15, 1]})
    fig.subplots_adjust(left=.16, right=.97, top=.80, bottom=.18, wspace=.8)
    heading(fig, "Which signals does the model rely on?", "Validation permutation importance · selected training-fitted model · mean ± one shuffle standard deviation across 12 repeats")
    draw_importance(axes[0], single, "feature", top=12)
    draw_importance(axes[1], family, "family")
    axes[0].set_title("Individual measurements", loc="left", pad=15)
    axes[1].set_title("Feature families shuffled together", loc="left", pad=15)
    fig.text(.06, .045, "Importance is model-specific, not causal. Family sizes differ; grouped shuffles preserve within-family structure. Error bars are not confidence intervals.", fontsize=10, color=MUTED)
    finish(fig, "06_model_importance")

    fig, ax = plt.subplots(figsize=(12, 9))
    fig.subplots_adjust(left=.28, right=.95, top=.82, bottom=.18)
    heading(fig, "Genre differences survive an artist-level check", "One randomly selected training track per artist (fixed seed) · Kruskal–Wallis rank effects")
    data = stats.sort_values("rank_effect", ascending=False).head(12).iloc[::-1]
    ax.barh([nice(f) for f in data.feature], data.rank_effect, color=CORAL, height=.65)
    ax.set_xlabel("Adjusted rank effect: (H − k + 1) / (n − k), floored at zero")
    ax.grid(axis="x", alpha=.2)
    fig.text(.06, .055, "Omnibus tests detect distribution differences, not which genre pairs differ. All 41 tests receive Benjamini–Hochberg correction.", fontsize=10, color=MUTED)
    finish(fig, "07_artist_level_effects")


def render_poster(result, train, summaries, cm, family):
    labels = result["labels"]
    model = result["model"]
    fig = plt.figure(figsize=(23.39, 16.54))  # A2 landscape, PDF preserves physical size.
    fig.text(.045, .949, "THE SIGNALS OF MUSIC GENRES", fontsize=34, weight="bold", va="top")
    fig.text(.046, .906, "What 30-second audio summaries reveal — and what they cannot tell us", fontsize=18, color=MUTED)
    cards = [(.045, "7,994", "CLIPS  /  8 GENRES"), (.36, "41", "SIGNAL-ONLY FEATURES"),
             (.64, f"{model['test']['accuracy']:.2%}", "HELD-OUT TEST ACCURACY")]
    for x, value, label in cards:
        fig.text(x, .848, value, fontsize=34, weight="bold", color=TEAL)
        fig.text(x, .825, label, fontsize=10, weight="bold", color=MUTED)
    fig.text(.82, .845, f"Chance accuracy: 12.5%\nMacro F1: {model['test']['macro_f1']:.3f}", fontsize=13, color=INK, linespacing=1.7)
    # Individually positioned panels give labels room without nested layout constraints.
    ax1 = fig.add_axes([.105, .445, .225, .305])
    draw_distribution(ax1, train, summaries, labels, "centroid_mean", compact=True)
    ax1.set_title("01 / BRIGHTNESS HAS A PATTERN", loc="left", fontsize=14, pad=18)
    ax1.set_xlabel("Spectral centroid (Hz)")
    ax2 = fig.add_axes([.422, .445, .225, .305])
    draw_distribution(ax2, train, summaries, labels, "tempo", compact=True)
    ax2.set_title("02 / TEMPO OVERLAPS", loc="left", fontsize=14, pad=18)
    ax3 = fig.add_axes([.79, .445, .175, .305])
    draw_importance(ax3, family, "family", small=True)
    ax3.set_title("03 / MODEL RELIANCE", loc="left", fontsize=14, pad=18)
    fig.text(.055, .398, "Training distributions; dots = medians; lines = 95% artist-bootstrap intervals. Centroid axis cropped at the 99.5th percentile.", fontsize=10, color=MUTED)
    fig.text(.71, .398, "Validation shuffles; bars = mean ± shuffle SD (12 repeats).", fontsize=10, color=MUTED)

    ax4 = fig.add_axes([.105, .11, .225, .22])
    chosen = ["centroid_mean", "bandwidth_mean", "rms_mean", "zcr_mean", "tempo"]
    standardized = (train[chosen] - train[chosen].mean()) / train[chosen].std(ddof=0)
    profile = standardized.groupby(train.genre).median().reindex(labels)
    bound = max(abs(profile.to_numpy()).max(), .1)
    im = ax4.imshow(profile, cmap="RdBu_r", vmin=-bound, vmax=bound, aspect="auto")
    ax4.set_yticks(range(8), labels=labels, fontsize=10)
    ax4.set_xticks(range(5), labels=["Centroid", "Bandwidth", "RMS", "ZCR", "Tempo"], rotation=25, ha="right", fontsize=10)
    ax4.set_title("04 / EVERY GENRE IS A MIX", loc="left", fontsize=14, pad=18)
    cax = fig.add_axes([.105, .068, .225, .007])
    fig.colorbar(im, cax=cax, orientation="horizontal")
    cax.tick_params(labelsize=8, length=2)
    fig.text(.105, .042, "Genre medians in training standard deviations", fontsize=9, color=MUTED)

    ax5 = fig.add_axes([.425, .11, .225, .22])
    draw_confusion(ax5, cm, labels, small=True)
    ax5.set_title("05 / THE HARD PART: OVERLAP", loc="left", fontsize=14, pad=18)

    ax6 = fig.add_axes([.715, .085, .25, .28])
    ax6.axis("off")
    get = lambda genre, feature: float(summaries.loc[(summaries.genre == genre) & (summaries.feature == feature), "median"].iloc[0])
    brightness = get("Hip-Hop", "centroid_mean") / get("Instrumental", "centroid_mean")
    amplitude = get("Hip-Hop", "rms_mean") / get("Instrumental", "rms_mean")
    ax6.text(0, .98, "THREE THINGS TO REMEMBER", fontsize=15, weight="bold", va="top")
    bullets = [f"{brightness:.1f}× the spectral centroid\nHip-Hop vs Instrumental training medians.",
               f"{amplitude:.1f}× the RMS amplitude\nHip-Hop vs Instrumental — not perceived loudness.",
               f"{model['correct']} / {model['test_n']} test clips correct\nSignal summaries help, but genres still overlap."]
    for y, text in zip([.78, .52, .26], bullets):
        first, second = text.split("\n")
        ax6.text(0, y, first, fontsize=17, weight="bold", color=TEAL, va="top")
        ax6.text(0, y - .09, textwrap.fill(second, 57), fontsize=11, color=MUTED, va="top", linespacing=1.5)

    ci = model["test_ci95_artist_bootstrap"]["accuracy"]
    footer = (f"FMA Small · train / validation / test: 6,394 / 800 / 800 · artist-disjoint splits · {model['selected_model']} selected on validation macro F1.\n"
              f"Test accuracy 95% artist-bootstrap interval: {ci[0]:.1%}–{ci[1]:.1%}. Six extraction failures; one silent training clip retained. Observational results for this corpus. Full methods: report.md.")
    fig.text(.045, .009, footer, fontsize=9, color=MUTED, linespacing=1.55)
    fig.savefig(OUT / "signals_of_genres_poster_A2.pdf")
    fig.savefig(OUT / "signals_of_genres_poster_A2.png", dpi=240)
    plt.close(fig)


def write_report(result, summaries, statistics, single, family, validation, cm):
    model, quality, eda = result["model"], result["quality"], result["eda"]
    labels = result["labels"]
    contrasts = pd.read_csv(OUT / "exploratory_contrasts.csv")
    per_genre = pd.read_csv(OUT / "test_per_genre.csv").sort_values("recall", ascending=False)
    feature_sets = pd.read_csv(OUT / "linear_feature_sets.csv")
    pearson = pd.read_csv(OUT / "correlation_pearson.csv", index_col=0)
    spearman = pd.read_csv(OUT / "correlation_spearman.csv", index_col=0)
    get = lambda genre, feature: float(summaries.loc[(summaries.genre == genre) & (summaries.feature == feature), "median"].iloc[0])
    centroid_ratio = get("Hip-Hop", "centroid_mean") / get("Instrumental", "centroid_mean")
    rms_ratio = get("Hip-Hop", "rms_mean") / get("Instrumental", "rms_mean")
    off_diagonal = cm.copy()
    np.fill_diagonal(off_diagonal, 0)
    a, b = np.unravel_index(off_diagonal.argmax(), off_diagonal.shape)
    facts = [
        f"Hip-Hop has {centroid_ratio:.2f}× the median spectral centroid of Instrumental ({get('Hip-Hop', 'centroid_mean'):,.0f} vs {get('Instrumental', 'centroid_mean'):,.0f} Hz). This is a spectral-center comparison, not a claim that every Hip-Hop track is brighter.",
        f"Hip-Hop has {rms_ratio:.2f}× the median RMS amplitude of Instrumental ({get('Hip-Hop', 'rms_mean'):.3f} vs {get('Instrumental', 'rms_mean'):.3f}); that does not mean twice the perceived loudness.",
        f"Hip-Hop's median estimated tempo is {get('Hip-Hop', 'tempo'):.1f} BPM, versus {get('Rock', 'tempo'):.1f} for Rock. Genre distributions overlap and beat estimates can have half/double-time ambiguity.",
        f"Rock's median zero-crossing rate is {get('Rock', 'zcr_mean'):.3f}, compared with {get('Folk', 'zcr_mean'):.3f} for Folk. This measures waveform sign changes, not musical complexity.",
        f"Centroid and rolloff move together: Pearson r = {pearson.loc['centroid_mean', 'rolloff_mean']:.3f}, Spearman rho = {spearman.loc['centroid_mean', 'rolloff_mean']:.3f}. Related spectral features can share information.",
        f"The signal-only model correctly labels {model['correct']} of {model['test_n']} unseen test clips ({model['test']['accuracy']:.1%}); uniform random guessing has expected accuracy 12.5% on these eight balanced classes.",
    ]
    (OUT / "poster_copy.md").write_text("# Concise findings for a poster\n\nAll feature comparisons below use training tracks. Classification refers to the held-out test set.\n\n" + "\n\n".join(f"- {fact}" for fact in facts) + "\n\nUse these as dataset-specific observations, not universal descriptions of genres. Ratio estimates compare group medians; confidence intervals for absolute differences are in report.md.\n", encoding="utf-8")

    stats_display = statistics.sort_values("rank_effect", ascending=False).head(15).copy()
    stats_display["q_bh"] = stats_display.q_bh.map(lambda x: f"{x:.2e}")
    stats_display = stats_display[["feature", "eta_squared_tracks", "rank_effect", "q_bh"]].round(3)
    contrast_display = contrasts[["feature", "genre_a", "genre_b", "median_difference", "difference_ci_low", "difference_ci_high", "rank_biserial", "p_holm"]].copy()
    for col in ["median_difference", "difference_ci_low", "difference_ci_high", "rank_biserial"]:
        contrast_display[col] = contrast_display[col].map(lambda x: f"{x:.4g}")
    contrast_display.p_holm = contrast_display.p_holm.map(lambda x: f"{x:.2e}")
    ci = model["test_ci95_artist_bootstrap"]
    sections = [
        "# The signals of music genres", "",
        f"**{model['selected_model']} achieves {model['test']['accuracy']:.2%} held-out accuracy and {model['test']['macro_f1']:.3f} macro F1 using 41 signal-derived features.** Spectral shape, amplitude and timbral summaries show genre associations, but large overlaps remain.",
        "", "## Poster-ready observations", "", *[f"- {fact}" for fact in facts],
        "", "## Data and integrity", "",
        f"The feature file contains {quality['rows']:,} extracted clips from FMA Small. Six extraction failures are recorded separately. There are 6,394 training, 800 validation and 800 test clips. Features were computed from up to 30 seconds of mono audio resampled to 22,050 Hz, as specified by src/extract_features.py.",
        "The 41 inputs are tempo; mean/std RMS, ZCR, centroid, bandwidth, rolloff, flatness and pooled chroma; and mean/std of MFCCs 1–13. No artist, title, track ID, genre label, split indicator or other metadata is a predictor. Artist IDs are used only for leakage checks and uncertainty estimation.",
        f"All values are finite; IDs are unique and genre/split labels match the audit. No artist or exact numeric feature vector crosses splits. Artist counts: {quality['artists_by_split']}. Twelve excess repeated vectors occur within splits ({quality['duplicate_vector_excess_by_split']}); one repeated-vector group has conflicting genre labels. Equal vectors are not proof of duplicate audio. See repeated_feature_vectors.csv.",
        f"One training clip has zero RMS: {quality['silent_tracks']}. The primary study retains the official extracted rows, including this clip. The preplanned sensitivity analysis excludes zero-RMS training clips and keeps one copy per exact feature vector ({eda['clean_training_rows']:,} training rows). It does not alter validation/test membership or select a new winner.",
        "", "## Statistical design", "",
        f"EDA uses training only. Track-weighted genre medians have percentile 95% intervals from {result['bootstrap_repeats']:,} whole-artist bootstrap resamples. Artists are sampled with replacement globally; all their tracks stay together, including when an artist has tracks in multiple genres. These pointwise intervals describe sampling uncertainty for this corpus, not population-wide guarantees.",
        f"For omnibus testing, a fixed seed ({result['seed']}) randomly selects one track per training artist before examining its feature values, giving {eda['independent_artists']:,} observations. This prevents prolific artists from inflating the test sample size. Kruskal–Wallis tests compare genre distributions for each of 41 features; Benjamini–Hochberg adjusts all 41 p-values. {eda['significant_features_bh_005']} features have q < 0.05. The remaining dependence between artists/recordings and the choice of one representative track limit inference.",
        "The rank effect is (H − k + 1)/(n − k), floored at zero, where k=8 genres. It is a descriptive rank-based effect estimate. Track eta-squared is separately calculated as between-genre sum of squares / total sum of squares; it describes differences in means. Neither is classification accuracy or a causal effect. Distribution shape differences can produce Kruskal–Wallis significance even without a simple median shift.",
        "", table_md(stats_display), "",
        "### Selected exploratory contrasts", "",
        "These five interpretable comparisons were chosen for exploration, not preregistered confirmatory hypotheses. Tests use the one-track-per-artist sample; two-sided Mann–Whitney p-values receive Holm correction across these five contrasts. Positive rank-biserial values indicate higher values in genre A. Median differences and their artist-bootstrap intervals use all training tracks, so the estimands differ from the artist-sampled rank test. Intervals are pointwise, not multiplicity-adjusted; do not infer significance from interval overlap alone.",
        "", table_md(contrast_display), "",
        f"The top five eta-squared features are {list(eda['top_eta_full'])}; after excluding silence and excess repeated training vectors they are {list(eda['top_eta_clean'])}. Full effect sizes are stored in results.json and feature_statistics.csv.",
        "", "## Classification protocol and results", "",
        "Eight fixed candidates are trained on the official training split: a majority-class baseline; standardized multinomial logistic regression (C=0.1, 1, 10); standardized RBF SVM (C=1, 10; gamma=scale); Extra Trees (300 trees, min leaf=2, max features=0.8); and histogram gradient boosting (180 iterations, 15 leaves, L2=1, internal early stopping disabled). Scalers see training data only. Random seeds are fixed at 42.",
        "Selection uses validation macro F1, giving every genre equal weight. No test score, importance or test distribution informed model choice. The selected model remains fitted on training only, so validation importance and test predictions describe the same fitted object. It is not refitted on validation. The small differences between top validation candidates are not evidence of a universal algorithm ranking.",
        "", table_md(validation[["model", "accuracy", "macro_f1"]].round(4)), "",
        f"**Selected model: {model['selected_model']}.** Test accuracy: **{model['test']['accuracy']:.2%}** (95% artist-bootstrap interval **{ci['accuracy'][0]:.1%}–{ci['accuracy'][1]:.1%}**). Test macro F1: **{model['test']['macro_f1']:.3f}** (95% interval **{ci['macro_f1'][0]:.3f}–{ci['macro_f1'][1]:.3f}**). These intervals resample the {model['test_artists']} test artists 1,000 times, keep fixed predictions, and do not include training/model-selection uncertainty. Test support is exactly 100 clips per genre; accuracy therefore equals macro recall (balanced accuracy).",
        f"Validation macro F1 ({model['validation']['macro_f1']:.3f}) exceeds test macro F1 ({model['test']['macro_f1']:.3f}) by {model['validation']['macro_f1'] - model['test']['macro_f1']:.3f}. This generalization gap is a limitation, not a reason to select another model after seeing the test results. Different held-out artist populations and selection variability may contribute; this study cannot attribute the gap to a specific cause.",
        "", table_md(per_genre.round(3)), "",
        f"The most frequent directional error is **{labels[a]} → {labels[b]}**, affecting **{cm[a,b]} of 100 {labels[a]} test clips**. Genre boundaries, recording characteristics and lost temporal structure are plausible contributors, but these results do not establish the reason for a particular error.",
        f"Training-cleanup sensitivity on validation: {model['validation_clean_training_sensitivity']}. Deduplicating identical vectors in the test set as a post-hoc robustness check gives {model['test_deduplicated']}. These checks did not change the selected primary model or headline test result.",
        "", "## What matters to the model?", "",
        "Individual and family permutation importance are measured on validation macro F1 with 12 repeats. A positive drop means the selected model depends on the shuffled information. Bars show mean ± one shuffle standard deviation, not a confidence interval. Correlated predictors can substitute for each other; a small single-feature score does not establish irrelevance. Family shuffles use the same row permutation for all columns in the family, preserving within-family relationships, but break relationships to other families. Family sizes differ, so compare model dependence, not per-feature efficiency. Importances are neither additive nor causal.",
        "", table_md(single.head(12).round(4)), "", table_md(family.round(4)), "",
        "### Can one family work alone?", "",
        "Fixed C=1 standardized logistic-regression baselines, trained separately with each feature subset and evaluated on validation. These are sufficiency checks for a linear model, not extra candidates in the final selection and not estimates of the selected model's family contribution.",
        "", table_md(feature_sets.round(4)), "",
        "## Signal interpretation and limitations", "",
        "- Spectral centroid is the frequency-weighted center of spectral magnitude; bandwidth describes spread around it. Rolloff marks cumulative spectral energy. Their strong dependence makes feature redundancy expected.",
        "- RMS summarizes amplitude. Recording gain, mastering and silence affect it; do not translate its ratios directly into perceived-loudness claims.",
        "- ZCR counts waveform sign changes. It is influenced by spectral content and noise, not just rhythm or complexity.",
        "- Tempo estimates are quantized and can choose half/double-time. A shared median estimate does not mean two genres have identical rhythms.",
        "- MFCCs summarize the log-mel spectral envelope. Their mean/std represent timbral statistics, not notes. Pooled chroma mean/std discard pitch-class identity and should not be described as key or harmony detection.",
        "- Track means/std discard order, transitions, beat structure and long-term form. Genre labels are broad, sometimes ambiguous, and represent this curated dataset rather than all music. Associations do not show causes.",
        "- Test data have now been evaluated. Further model development should use training/validation; repeated optimization against this test result would make it an unreliable final benchmark.",
        "", "## Conclusion and recommendations", "",
        "The eight FMA Small genres differ in measurable signal summaries, especially timbral and spectral features. Individual feature distributions still overlap substantially. The selected signal-only classifier performs above the 12.5% uniform-guessing accuracy reference on the balanced test set, while its 42.25% accuracy and validation-to-test drop show that the current summaries leave much of genre identity unresolved. This is an observational result for this dataset and split.",
        "- Retain several complementary signal families when building a simple classifier. The selected model's validation permutation tests show its greatest dependence on MFCCs, spectral-shape features and pooled chroma; compare any smaller feature set on validation before claiming it is sufficient.",
        "- Examine the saved per-genre errors, especially Experimental (19% recall) and Folk (25% recall), to guide analysis of where short summary statistics struggle. Visual or listening review of specific clips would be an exploratory follow-up, not evidence of why every error occurred.",
        "- If extending the project, evaluate temporal or rhythm-aware descriptors using artist-disjoint training and validation. Since the current test set has already been used, use a genuinely fresh held-out set for an unbiased final estimate after further model changes.",
        "- Present the classifier as an exploratory aid for these eight labels. Its predictions should not be framed as definitive genre judgments, particularly for overlapping and weakly recalled classes.",
        "", "## Ready-to-use figure captions", "",
        "- **01 Genre distributions:** Training-track distributions of centroid, bandwidth, RMS, ZCR and estimated tempo for eight FMA Small genres. Dots show medians; bars show 95% intervals from whole-artist bootstrap resampling. Non-tempo axes stop at the pooled 99.5th percentile for display only.",
        "- **02 Signal correlations:** Spearman correlations among selected training-set signal summaries. Centroid, bandwidth and rolloff are strongly related; correlation does not show causation or interchangeable musical meaning.",
        "- **03 MFCC fingerprints:** Genre medians of thirteen standardized MFCC means in the training set. These coefficients summarize spectral shape and are not individual notes or pitches.",
        "- **04 Validation models:** Macro F1 of eight prespecified models on 800 validation clips. Extra Trees narrowly ranks first; test results did not guide model selection.",
        "- **05 Test confusion:** Row-normalized predictions for 800 artist-disjoint test clips, 100 per genre. Each diagonal cell is the fraction of that actual genre predicted correctly.",
        "- **06 Model importance:** Validation macro-F1 drop after shuffling an individual feature or a whole feature family of the selected model. Bars show means across 12 shuffles; whiskers are shuffle standard deviations, not confidence intervals.",
        "- **07 Artist-level effects:** Largest Kruskal-Wallis rank effects from one reproducibly chosen training track per artist. All 41 tests receive Benjamini-Hochberg correction; effects describe association, not model accuracy.",
        "", "## Deliverables and reproduction", "",
        "Run `python src/analyze_genres.py`, then `python src/render_genre_study.py`, then `python src/build_infographic.py` from the project root. Dependencies: `python -m pip install -r requirements-study.txt`. Rendering can be rerun independently without fitting or reopening the test set for model selection. Outputs are replaced on rerun.",
        "- `signals_of_genres_poster_A2.pdf`: vector A2 landscape poster; PNG preview alongside it.",
        "- `figures/`: seven print-ready PNG charts and editable SVG equivalents.",
        "- `poster_copy.md`: concise observations with quantitative caveats.",
        "- `results.json` and CSV tables: machine-readable metrics, tests, summaries, predictions and feature importance.",
        "- `genre_classifier.joblib`: fitted model, input feature order and labels. Use the matching scikit-learn version recorded in results.json; load only trusted joblib files.",
        "- `Signals of Genres - INFOGRAFIS.pdf` and `infographic_blueprint.md`: A3 portrait infographic with exact copy, sources, captions and placement plan, generated from saved results.",
        f"Input SHA-256: `{result['input_sha256']}`. Versions: `{result['versions']}`.",
        "", "## Sources and definitions", "",
        "The numbers above were computed from this project's extracted features; these references document the dataset, feature definitions and methods.",
        "- [FMA dataset and original paper](https://github.com/mdeff/fma)",
        "- [librosa feature reference](https://librosa.org/doc/0.11.0/feature.html)",
        "- [SciPy Kruskal–Wallis documentation](https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.kruskal.html)",
        "- [scikit-learn permutation importance and correlated predictors](https://scikit-learn.org/stable/modules/permutation_importance.html)",
    ]
    (OUT / "report.md").write_text("\n\n".join(sections) + "\n", encoding="utf-8")


def main():
    if not (OUT / "results.json").exists():
        raise FileNotFoundError("Run python src/analyze_genres.py first.")
    FIG.mkdir(parents=True, exist_ok=True)
    result = json.loads((OUT / "results.json").read_text(encoding="utf-8"))
    if hashlib.sha256((ROOT / "outputs/features.csv").read_bytes()).hexdigest() != result["input_sha256"]:
        raise ValueError("Feature input changed after analysis. Recompute the study before rendering.")
    all_features = pd.read_csv(ROOT / "outputs/features.csv")
    train = all_features.loc[all_features.split.eq("training")]
    summaries = pd.read_csv(OUT / "genre_summaries.csv")
    statistics = pd.read_csv(OUT / "feature_statistics.csv")
    cm = pd.read_csv(OUT / "test_confusion_counts.csv", index_col=0).to_numpy()
    single = pd.read_csv(OUT / "permutation_features.csv")
    family = pd.read_csv(OUT / "permutation_families.csv")
    validation = pd.read_csv(OUT / "validation_models.csv")
    render_figures(result, train, summaries, statistics, cm, single, family, validation)
    render_poster(result, train, summaries, cm, family)
    write_report(result, summaries, statistics, single, family, validation, cm)
    print(f"Created seven chart pairs, an A2 poster, report and poster copy in {OUT}")


if __name__ == "__main__":
    main()
