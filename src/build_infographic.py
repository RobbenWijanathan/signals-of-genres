"""Build the A3 infographic and its exact-copy blueprint from saved study results.

Run after analyze_genres.py and render_genre_study.py with a Python environment
that has reportlab. This script reads results; it never fits or selects a model.
"""
from __future__ import annotations

import csv
import hashlib
import json
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.pagesizes import A3, portrait
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.pdfmetrics import stringWidth
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "outputs" / "genre_study"
PDF_NAME = "Signals of Genres - INFOGRAFIS.pdf"
BLUEPRINT_NAME = "infographic_blueprint.md"
W, H = portrait(A3)
MARGIN, GAP = 42, 18
COL = (W - 2 * MARGIN - GAP) / 2

NAVY = colors.HexColor("#172C3B")
TEAL = colors.HexColor("#087F86")
CORAL = colors.HexColor("#D65A42")
PAPER = colors.HexColor("#F7F4EC")
WHITE = colors.HexColor("#FFFFFF")
MUTED = colors.HexColor("#566773")
LINE = colors.HexColor("#DADFDA")
PALE = colors.HexColor("#E7F1EF")

# Embed a local TrueType font when available so printed PDFs do not depend on
# viewer font substitution. Helvetica remains a portable fallback.
FONT_NORMAL, FONT_BOLD = "Helvetica", "Helvetica-Bold"
for regular, bold in [
    (Path("C:/Windows/Fonts/arial.ttf"), Path("C:/Windows/Fonts/arialbd.ttf")),
    (Path("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"), Path("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf")),
]:
    if regular.is_file() and bold.is_file():
        pdfmetrics.registerFont(TTFont("Infographic-Regular", str(regular)))
        pdfmetrics.registerFont(TTFont("Infographic-Bold", str(bold)))
        FONT_NORMAL, FONT_BOLD = "Infographic-Regular", "Infographic-Bold"
        break


def resolved_font(font):
    return FONT_BOLD if font == "Helvetica-Bold" else FONT_NORMAL if font == "Helvetica" else font


def rows(name):
    with (OUT / name).open(newline="", encoding="utf-8") as stream:
        return list(csv.DictReader(stream))


def study_inputs():
    results = json.loads((OUT / "results.json").read_text(encoding="utf-8"))
    source_hash = hashlib.sha256((ROOT / "outputs" / "features.csv").read_bytes()).hexdigest()
    if source_hash != results["input_sha256"]:
        raise ValueError("features.csv changed after analysis; rerun the study before making an infographic.")
    summaries = rows("genre_summaries.csv")
    per_genre = rows("test_per_genre.csv")
    families = rows("permutation_families.csv")
    comparisons = rows("exploratory_contrasts.csv")
    return results, summaries, per_genre, families, comparisons


def median(summaries, genre, feature):
    matches = [float(r["median"]) for r in summaries if r["genre"] == genre and r["feature"] == feature]
    if len(matches) != 1:
        raise ValueError(f"Expected one training median for {genre} and {feature}.")
    return matches[0]


def make_copy(results, summaries, families, comparisons):
    model = results["model"]
    labels = results["labels"]
    if len(labels) != 8 or model["selected_model"] != "Extra Trees":
        raise ValueError("Review the infographic wording for the new model or genre set.")
    accuracy = model["test"]["accuracy"]
    ci_low, ci_high = model["test_ci95_artist_bootstrap"]["accuracy"]
    centroid_a = median(summaries, "Hip-Hop", "centroid_mean")
    centroid_b = median(summaries, "Instrumental", "centroid_mean")
    rms_a = median(summaries, "Hip-Hop", "rms_mean")
    rms_b = median(summaries, "Instrumental", "rms_mean")
    zcr_a = median(summaries, "Rock", "zcr_mean")
    zcr_b = median(summaries, "Folk", "zcr_mean")
    bw_a = median(summaries, "Electronic", "bandwidth_mean")
    bw_b = median(summaries, "Instrumental", "bandwidth_mean")
    tempo_a = median(summaries, "Hip-Hop", "tempo")
    tempo_b = median(summaries, "Rock", "tempo")
    centroid_pair = next(r for r in comparisons if r["genre_a"] == "Hip-Hop" and r["genre_b"] == "Instrumental" and r["feature"] == "centroid_mean")
    shape = next(r for r in families if r["family"].startswith("Spectral shape"))
    mfcc = next(r for r in families if r["family"].startswith("MFCCs"))
    chroma = next(r for r in families if r["family"].startswith("Pooled chroma"))
    return {
        "eyebrow": "SIGNALS OF GENRES / FMA SMALL",
        "title": "Can Sound Signals Reveal a Genre?",
        "deck": "An eight-genre study of measurable audio features from 30-second music clips.",
        "context_heading": "WHY THIS QUESTION",
        "context": "Genre labels help us find music, but songs can cross boundaries. We tested what short recordings' measurable signals reveal about those labels.",
        "objective_heading": "OBJECTIVE & EXPECTED OUTCOME",
        "objective": "Compare signal distributions, identify useful feature groups, and measure how accurately signal summaries classify unseen artists' tracks.",
        "methods": "6,394 train / 800 validation / 800 test clips; artists are separate across splits. Extra Trees was selected on validation macro F1, then evaluated on test.",
        "metrics": [("7,994", "EXTRACTED CLIPS"), ("8", "GENRES"), ("41", "SIGNAL FEATURES"), (f"{accuracy:.2%}", "TEST ACCURACY")],
        "genre_heading": "01 / GENRE FINGERPRINTS",
        "genre_intro": "Training medians show differences, while the track distributions overlap.",
        "centroid_caption": (f"Spectral centroid, training median (Hz). Hip-Hop: {centroid_a:,.0f}; Instrumental: {centroid_b:,.0f}. "
                             f"Difference {float(centroid_pair['median_difference']):,.0f} Hz; 95% artist-bootstrap interval "
                             f"{float(centroid_pair['difference_ci_low']):,.0f}-{float(centroid_pair['difference_ci_high']):,.0f} Hz."),
        "bandwidth_line": f"Bandwidth: Electronic {bw_a:,.0f} vs Instrumental {bw_b:,.0f} Hz.",
        "rms_line": f"RMS amplitude: Hip-Hop {rms_a:.3f} vs Instrumental {rms_b:.3f}.",
        "zcr_line": f"ZCR: Rock {zcr_a:.3f} vs Folk {zcr_b:.3f}.",
        "tempo_line": f"Tempo estimate: Hip-Hop {tempo_a:.1f} vs Rock {tempo_b:.1f} BPM.",
        "signals_caption": "All comparisons above are training-set medians. RMS is amplitude, not perceived loudness; tempo estimates may have half/double-time ambiguity.",
        "correlation_callout": "Centroid and rolloff are strongly correlated (Pearson r = 0.972).",
        "model_heading": "02 / HOW WELL CAN SIGNALS CLASSIFY?",
        "model_intro": f"{model['selected_model']}, selected on validation macro F1; the final score is from 800 artist-disjoint test clips.",
        "accuracy": f"{accuracy:.2%}",
        "accuracy_caption": f"{model['correct']} / {model['test_n']} correct; 95% artist-bootstrap interval {ci_low:.1%}-{ci_high:.1%}. Uniform guessing across eight balanced classes: 12.5% expected accuracy.",
        "f1_callout": f"Macro F1 = {model['test']['macro_f1']:.3f}. Validation macro F1 was {model['validation']['macro_f1']:.3f}; the drop limits generalization claims.",
        "importance_heading": "03 / WHAT THE MODEL USES",
        "importance_intro": "Validation macro-F1 decrease when a feature family is shuffled:",
        "importance_caption": "Grouped permutation importance, 12 shuffles. Larger drops indicate greater reliance by this fitted model; correlated inputs can substitute. Family sizes differ.",
        "importance_callout": (f"MFCCs: {float(mfcc['mean_drop'])*100:.1f} points; spectral shape: {float(shape['mean_drop'])*100:.1f}; "
                               f"pooled chroma: {float(chroma['mean_drop'])*100:.1f}."),
        "conclusion_heading": "CONCLUSION",
        "conclusion": "Timbre and spectral summaries carry genre information, but no single signal defines a genre. The model's test accuracy and weaker recall for some labels show the limits of these short summary features.",
        "recommend_heading": "WHAT TO DO NEXT",
        "recommendations": [
            "Keep complementary MFCC and spectral features; test any reduction on validation data.",
            "Inspect Experimental and Folk errors; explore time-aware features before a fresh evaluation.",
            "Use predictions as an exploratory aid, with artist-disjoint evaluation and a new test set for future models.",
        ],
        "source_heading": "SOURCES & SCOPE",
        "source_text": "FMA dataset: github.com/mdeff/fma | Feature definitions: librosa.org/doc/0.11.0/feature.html | Computed results and methods: outputs/genre_study/report.md",
        "scope_text": "Genre observations use training clips; model importance uses validation; accuracy uses the held-out test set. Six extraction failures. Results describe this corpus, not all music.",
    }


def wrap(text, font, size, max_width):
    font = resolved_font(font)
    words = text.split()
    result = []
    line = ""
    for word in words:
        trial = (line + " " + word).strip()
        if line and stringWidth(trial, font, size) > max_width:
            result.append(line)
            line = word
        else:
            line = trial
    if line:
        result.append(line)
    return result


def line(pdf, x, top, value, size=11, font="Helvetica", color=NAVY):
    font = resolved_font(font)
    pdf.setFillColor(color)
    pdf.setFont(font, size)
    pdf.drawString(x, H - top - size, value)


def paragraph(pdf, x, top, text, width, size=10.5, leading=14, color=NAVY, font="Helvetica", max_lines=None):
    lines = wrap(text, font, size, width)
    if max_lines is not None and len(lines) > max_lines:
        raise ValueError(f"Text exceeds assigned panel: {text}")
    for i, value in enumerate(lines):
        line(pdf, x, top + i * leading, value, size, font, color)
    return top + len(lines) * leading


def box(pdf, x, top, width, height, fill=WHITE, radius=13):
    pdf.setFillColor(fill)
    pdf.roundRect(x, H - top - height, width, height, radius, fill=1, stroke=0)


def rule(pdf, x1, top, x2, color=LINE, thickness=1):
    pdf.setStrokeColor(color)
    pdf.setLineWidth(thickness)
    pdf.line(x1, H - top, x2, H - top)


def build_pdf(copy, results, summaries, families):
    destination = OUT / PDF_NAME
    pdf = canvas.Canvas(str(destination), pagesize=(W, H), pageCompression=1)
    pdf.setTitle("Can Sound Signals Reveal a Genre? | Signals of Genres")
    pdf.setAuthor("Signals of Genres")
    pdf.setSubject("A3 infographic based on the FMA Small signal-only genre study")
    pdf.setFillColor(PAPER)
    pdf.rect(0, 0, W, H, fill=1, stroke=0)

    # 0-168 pt: title and visual theme.
    pdf.setFillColor(NAVY)
    pdf.rect(0, H - 168, W, 168, fill=1, stroke=0)
    line(pdf, MARGIN, 31, copy["eyebrow"], 10, "Helvetica-Bold", colors.HexColor("#79D3D2"))
    line(pdf, MARGIN, 51, copy["title"], 31, "Helvetica-Bold", WHITE)
    paragraph(pdf, MARGIN, 103, copy["deck"], W - 2*MARGIN, 14, 18, WHITE)
    pdf.setStrokeColor(colors.HexColor("#4DB9B5"))
    pdf.setLineWidth(3)
    pdf.line(MARGIN, H - 144, W - MARGIN, H - 144)

    # 182-260 pt: four headline numbers.
    width = (W - 2*MARGIN - 3*10) / 4
    for i, (value, label) in enumerate(copy["metrics"]):
        x = MARGIN + i*(width+10)
        box(pdf, x, 182, width, 78)
        line(pdf, x+13, 192, value, 24, "Helvetica-Bold", TEAL)
        line(pdf, x+13, 231, label, 8.1, "Helvetica-Bold", MUTED)

    # 276-377 pt: motivation and objective.
    for x, title, body, second in [
        (MARGIN, copy["context_heading"], copy["context"], None),
        (MARGIN+COL+GAP, copy["objective_heading"], copy["objective"], copy["methods"]),
    ]:
        box(pdf, x, 276, COL, 102)
        line(pdf, x+15, 289, title, 11, "Helvetica-Bold", TEAL)
        paragraph(pdf, x+15, 313, body, COL-30, 10.2, 13, max_lines=4)
        if second:
            paragraph(pdf, x+15, 349, second, COL-30, 8, 10, MUTED, max_lines=3)

    line(pdf, MARGIN, 391, copy["genre_heading"], 15, "Helvetica-Bold")
    line(pdf, MARGIN, 411, copy["genre_intro"], 9.2, color=MUTED)
    # 431-705 pt: lollipop chart of all eight training genre medians.
    x_left, x_right = MARGIN, MARGIN+COL+GAP
    box(pdf, x_left, 431, COL, 276)
    line(pdf, x_left+14, 445, "SPECTRAL CENTROID", 10.5, "Helvetica-Bold", TEAL)
    line(pdf, x_left+14, 462, "Training median (Hz)", 8.5, color=MUTED)
    medians = {g: median(summaries, g, "centroid_mean") for g in results["labels"]}
    x0, x1 = x_left+129, x_left+COL-41
    for i, genre in enumerate(results["labels"]):
        y = 484+i*20.4
        special = genre in ["Hip-Hop", "Instrumental"]
        color = CORAL if genre == "Hip-Hop" else TEAL if genre == "Instrumental" else colors.HexColor("#A3B6BB")
        line(pdf, x_left+14, y-3, genre, 8.4, "Helvetica-Bold" if special else "Helvetica", NAVY)
        rule(pdf, x0, y+5, x1, colors.HexColor("#EEF0EB"), .8)
        endpoint = x0 + (medians[genre]/3000) * (x1-x0)
        rule(pdf, x0, y+5, endpoint, color, 3.2)
        pdf.setFillColor(color)
        pdf.circle(endpoint, H-y-5, 3.5, fill=1, stroke=0)
        line(pdf, x1+6, y-3, f"{medians[genre]:,.0f}", 8.2, "Helvetica-Bold" if special else "Helvetica", NAVY)
    rule(pdf, x_left+14, 660, x_left+COL-14)
    paragraph(pdf, x_left+14, 666, copy["centroid_caption"], COL-28, 8.3, 10, MUTED, max_lines=3)

    box(pdf, x_right, 431, COL, 276)
    line(pdf, x_right+14, 445, "OTHER SIGNAL CLUES", 10.5, "Helvetica-Bold", TEAL)
    facts = [copy["bandwidth_line"], copy["rms_line"], copy["zcr_line"], copy["tempo_line"]]
    for i, fact in enumerate(facts):
        y = 472 + i*38
        line(pdf, x_right+14, y-4, ["BANDWIDTH", "AMPLITUDE", "ZERO CROSSINGS", "TEMPO"][i], 8, "Helvetica-Bold", MUTED)
        paragraph(pdf, x_right+14, y+8, fact, COL-28, 9.1, 11, max_lines=2)
        if i<3:
            rule(pdf, x_right+14, y+30, x_right+COL-14)
    box(pdf, x_right+12, 622, COL-24, 33, PALE, radius=7)
    paragraph(pdf, x_right+20, 630, copy["correlation_callout"], COL-40, 9.5, 12, TEAL, "Helvetica-Bold", 2)
    paragraph(pdf, x_right+14, 665, copy["signals_caption"], COL-28, 8.2, 10, MUTED, max_lines=4)

    # 723-964 pt: final model result and validation importance.
    line(pdf, MARGIN, 719, copy["model_heading"], 15, "Helvetica-Bold")
    paragraph(pdf, MARGIN, 742, copy["model_intro"], W-2*MARGIN, 9.2, 12, MUTED, max_lines=2)
    box(pdf, x_left, 772, COL, 187)
    line(pdf, x_left+16, 781, "HELD-OUT TEST", 9, "Helvetica-Bold", TEAL)
    line(pdf, x_left+16, 801, copy["accuracy"], 30, "Helvetica-Bold", NAVY)
    line(pdf, x_left+181, 814, "vs 12.5% chance", 11, "Helvetica-Bold", MUTED)
    # Matched scale for expected chance and observed accuracy.
    rule(pdf, x_left+16, 852, x_left+COL-16, LINE, 7)
    span = COL-32
    pdf.setFillColor(CORAL)
    pdf.roundRect(x_left+16, H-864, span*.125/.55, 12, 6, fill=1, stroke=0)
    pdf.setFillColor(TEAL)
    pdf.roundRect(x_left+16, H-884, span*results["model"]["test"]["accuracy"]/.55, 12, 6, fill=1, stroke=0)
    line(pdf, x_left+16, 892, "Chance", 8.4, "Helvetica-Bold", CORAL)
    line(pdf, x_left+89, 892, "Observed", 8.4, "Helvetica-Bold", TEAL)
    paragraph(pdf, x_left+16, 913, copy["accuracy_caption"], COL-32, 8.5, 11, MUTED, max_lines=3)
    paragraph(pdf, x_left+16, 945, copy["f1_callout"], COL-32, 8.1, 10, MUTED, max_lines=2)

    box(pdf, x_right, 772, COL, 187)
    line(pdf, x_right+14, 783, copy["importance_heading"], 10.8, "Helvetica-Bold", TEAL)
    line(pdf, x_right+14, 802, copy["importance_intro"], 8.5, color=MUTED)
    max_drop = .2
    for i, entry in enumerate(families):
        y = 822+i*18.5
        label = entry["family"]
        line(pdf, x_right+14, y-3, label, 8.1, color=NAVY)
        start, length = x_right+170, 134*max(float(entry["mean_drop"]),0)/max_drop
        pdf.setFillColor(TEAL if i<3 else colors.HexColor("#96B9BB"))
        pdf.roundRect(start, H-y-10, length, 8, 4, fill=1, stroke=0)
        line(pdf, x_right+310, y-4, f"{float(entry['mean_drop'])*100:.1f}", 8.2, "Helvetica-Bold", NAVY)
    paragraph(pdf, x_right+14, 936, copy["importance_caption"], COL-28, 8.1, 10, MUTED, max_lines=3)

    # 969-1087 pt: conclusion and actionable recommendations.
    box(pdf, MARGIN, 969, W-2*MARGIN, 118)
    line(pdf, MARGIN+16, 982, copy["conclusion_heading"], 11, "Helvetica-Bold", TEAL)
    paragraph(pdf, MARGIN+16, 1008, copy["conclusion"], 275, 9.6, 13, NAVY, max_lines=6)
    x_rec = MARGIN+311
    pdf.setStrokeColor(LINE)
    pdf.line(x_rec-15, H-988, x_rec-15, H-1076)
    line(pdf, x_rec, 982, copy["recommend_heading"], 11, "Helvetica-Bold", TEAL)
    for i, value in enumerate(copy["recommendations"]):
        y = 1008+i*25
        pdf.setFillColor(CORAL)
        pdf.circle(x_rec+4, H-y-6, 3, fill=1, stroke=0)
        paragraph(pdf, x_rec+16, y, value, W-MARGIN-16-(x_rec+16), 9.1, 11.5, max_lines=2)

    # 1100-1140 pt: footer ends more than 15 mm from the page edge.
    line(pdf, MARGIN, 1100, copy["source_heading"], 9.5, "Helvetica-Bold", TEAL)
    paragraph(pdf, MARGIN, 1115, copy["source_text"], W-2*MARGIN, 7.8, 10, MUTED, max_lines=1)
    paragraph(pdf, MARGIN, 1132, copy["scope_text"], W-2*MARGIN, 7.8, 10, MUTED, max_lines=1)
    pdf.showPage()
    pdf.save()
    return destination


def build_blueprint(copy, results, families):
    lines = [
        "# A3 infographic blueprint: exact copy and placement", "",
        f"**Final PDF:** `{PDF_NAME}`. A3 portrait, 297 x 420 mm; one page. Use vector text and charts, 15 mm side margins, a 6 mm column gutter, cream background, navy text, teal data marks and coral highlights. Title 31 pt; section headings 11-15 pt; body 9-11 pt; footer 8 pt.",
        "", "## 1. Context and motivation", "",
        f"**Eyebrow:** {copy['eyebrow']}", f"**Title:** {copy['title']}", f"**Deck:** {copy['deck']}",
        f"**{copy['context_heading']}** {copy['context']}",
        "", "## 2. Objectives and expected outcomes", "",
        f"**{copy['objective_heading']}** {copy['objective']}",
        f"**Method line:** {copy['methods']}",
        "**Expected outcome:** An interpretable pattern map, a ranked list of feature families, and a held-out estimate of classification performance. These are analyses, not promised outcomes for new datasets.",
        "", "## 3. Key results: exact text, captions, callouts and suggested visuals", "",
        "**Hero numbers:** " + " | ".join(f"{value} {label}" for value, label in copy["metrics"]),
        f"**{copy['genre_heading']}** {copy['genre_intro']}",
        "**Visual A:** Horizontal lollipop chart of all eight training-set spectral-centroid medians; highlight Hip-Hop and Instrumental. Axis 0-3,000 Hz, label each value.",
        f"**Visual A caption:** {copy['centroid_caption']}",
        "**Visual B:** Four-row comparison card with the following exact lines:",
        *[f"- {copy[key]}" for key in ["bandwidth_line", "rms_line", "zcr_line", "tempo_line"]],
        f"**Visual B caption:** {copy['signals_caption']}",
        f"**Correlation callout:** {copy['correlation_callout']}",
        f"**{copy['model_heading']}** {copy['model_intro']}",
        "**Visual C:** Two bars on a shared 0-55% scale, coral for 12.5% chance and teal for observed test accuracy.",
        f"**Visual C callout:** {copy['accuracy']} test accuracy. {copy['accuracy_caption']}",
        f"**Secondary model callout:** {copy['f1_callout']}",
        f"**{copy['importance_heading']}** {copy['importance_intro']}",
        "**Visual D:** Horizontal bars for six feature families, labeled as percentage-point validation macro-F1 drops. Values: " + "; ".join(f"{r['family']} {float(r['mean_drop'])*100:.1f}" for r in families) + ".",
        f"**Visual D caption:** {copy['importance_caption']}",
        f"**Feature callout:** {copy['importance_callout']}",
        "", "## 4. Conclusion and recommendations", "",
        f"**{copy['conclusion_heading']}** {copy['conclusion']}",
        f"**{copy['recommend_heading']}**",
        *[f"{i}. {value}" for i, value in enumerate(copy["recommendations"], 1)],
        "", "## 5. Sources and scope: exact footer text", "",
        f"**{copy['source_heading']}** {copy['source_text']}",
        f"**Scope note:** {copy['scope_text']}",
        "**Clickable source links for digital distribution:** [FMA dataset](https://github.com/mdeff/fma); [librosa feature reference](https://librosa.org/doc/0.11.0/feature.html); [project methods and verified statistics](report.md).",
        "", "## 6. A3 placement and visual hierarchy", "",
        "| Top from page edge | Height | Placement and reading order |", "| --- | --- | --- |",
        "| 0-59 mm | 59 mm | Full-width navy header: eyebrow, title, deck. Strongest typographic hierarchy. |",
        "| 64-92 mm | 28 mm | Four equal statistic cards: clips, genres, feature count, test accuracy. |",
        "| 97-134 mm | 37 mm | Two columns: motivation left, objective and split method right. |",
        "| 137-249 mm | 112 mm | Section 01: full heading, centroid chart left, other signal comparisons and correlation right. |",
        "| 253-339 mm | 86 mm | Sections 02-03: model accuracy bars left, feature-family importance right. |",
        "| 342-383 mm | 41 mm | Conclusion on the left; three recommendations on the right. |",
        "| 388-403 mm | 15 mm | Small but legible sources, split provenance and limits; 17 mm bottom margin. |",
        "", "**Reading sequence:** Question -> sample and method -> genre signal patterns -> held-out model result -> feature importance -> conclusion -> actions -> sources.",
        "**Data provenance:** Visual A and comparison facts use training medians; the centroid difference interval uses whole-artist bootstrap resampling. Visual C uses the official test split. Visual D uses validation permutation importance. All exact numerical values derive from saved CSV tables and `results.json`; the input SHA-256 is checked before export.",
        "**Print specification:** A3 portrait PDF, vector typography and bars, opaque background, no bleed; retain a 15 mm safe margin. The accent colors supplement labels, so color alone never carries meaning.",
    ]
    (OUT / BLUEPRINT_NAME).write_text("\n".join(lines) + "\n", encoding="utf-8")


def main():
    results, summaries, _, families, comparisons = study_inputs()
    copy = make_copy(results, summaries, families, comparisons)
    build_blueprint(copy, results, families)
    destination = build_pdf(copy, results, summaries, families)
    print(f"Created {destination} and {OUT / BLUEPRINT_NAME}")


if __name__ == "__main__":
    main()
