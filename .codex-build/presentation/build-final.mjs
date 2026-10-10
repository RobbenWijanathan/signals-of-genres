import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { FileBlob, PresentationFile } from "file:///C:/Users/Robben%27s%20Laptop/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..", "..");
const input = path.join(here, "source.pptx");
const output = path.join(root, "presentation", "Signals of Genres - Minimal Final Presentation.pptx");
const previewDir = path.join(here, "minimal-final-artifact");
const figureDir = path.join(root, "outputs", "genre_study", "figures");
const figures = {
  distributions: new Uint8Array(await fs.readFile(path.join(figureDir, "01_genre_distributions.png"))),
  validation: new Uint8Array(await fs.readFile(path.join(figureDir, "04_validation_models.png"))),
  confusion: new Uint8Array(await fs.readFile(path.join(figureDir, "05_test_confusion.png"))),
  importance: new Uint8Array(await fs.readFile(path.join(figureDir, "06_model_importance.png"))),
  effects: new Uint8Array(await fs.readFile(path.join(figureDir, "07_artist_level_effects.png"))),
};

const COLORS = {
  ink: "#191919",
  muted: "#5B625F",
  paper: "#F7F4EC",
  white: "#FFFDF8",
  teal: "#1C8B8F",
  tealLight: "#D8EFEA",
  coral: "#D45942",
  coralLight: "#F4D8D1",
  gold: "#C08C2D",
  goldLight: "#F3E7BF",
  blue: "#446B8F",
  blueLight: "#DCE6F0",
  lilac: "#9A7395",
  lilacLight: "#E9DCE7",
};

const FONT_HEAD = "Chakra Petch Medium";
const FONT_BODY = "Fira Code";

function addShape(slide, geometry, x, y, w, h, fill = "none", lineFill = "none", lineWidth = 0, name = undefined) {
  return slide.shapes.add({
    geometry,
    ...(name ? { name } : {}),
    position: { left: x, top: y, width: w, height: h },
    fill,
    line: { style: "solid", fill: lineFill, width: lineWidth },
  });
}

function addText(slide, text, x, y, w, h, opts = {}) {
  const shape = addShape(slide, "textbox", x, y, w, h, opts.fill ?? "none", opts.lineFill ?? "none", opts.lineWidth ?? 0, opts.name);
  shape.text = text;
  shape.text.style = {
    fontSize: opts.fontSize ?? 18,
    bold: opts.bold ?? false,
    color: opts.color ?? COLORS.ink,
    typeface: opts.typeface ?? FONT_BODY,
    alignment: opts.align ?? "left",
    verticalAlignment: opts.valign ?? "top",
    autoFit: opts.autoFit ?? "shrinkText",
    wrap: "square",
    insets: opts.insets ?? 0,
    ...(opts.lineSpacing ? { lineSpacing: opts.lineSpacing } : {}),
  };
  return shape;
}

function addPanel(slide, x, y, w, h, fill = COLORS.white, name = undefined) {
  const p = addShape(slide, "rect", x, y, w, h, fill, COLORS.ink, 1.2, name);
  return p;
}

function addPill(slide, text, x, y, w, h, fill, opts = {}) {
  const pill = addShape(slide, "roundRect", x, y, w, h, fill, COLORS.ink, 1, opts.name);
  pill.borderRadius = 11;
  const label = addText(slide, text, x + 8, y + 2, w - 16, h - 4, {
    fontSize: opts.fontSize ?? 12,
    bold: true,
    typeface: FONT_BODY,
    align: "center",
    valign: "middle",
  });
  return { pill, label };
}

function coverSlide(slide) {
  addShape(slide, "rect", 12, 32, 936, 496, COLORS.paper, "none", 0, "final-content-cover");
}

function addHeader(slide, number, title, subtitle = "") {
  addText(slide, String(number).padStart(2, "0"), 42, 49, 46, 30, {
    fontSize: 20,
    bold: true,
    typeface: FONT_HEAD,
    valign: "middle",
  });
  addText(slide, title, 92, 44, 720, 42, {
    fontSize: 31,
    bold: true,
    typeface: FONT_HEAD,
    valign: "middle",
  });
  addShape(slide, "line", 42, 94, 876, 0, "none", COLORS.ink, 1);
}

function addFooter(slide, number, source = "") {
  addText(slide, `${String(number).padStart(2, "0")} / 11`, 855, 499, 64, 18, {
    fontSize: 9.5,
    color: COLORS.muted,
    align: "right",
    valign: "middle",
  });
}

function addWaveform(slide, x, y, w, h, color, phase = 0) {
  addShape(slide, "line", x, y + h / 2, w, 0, "none", "#B8B8B0", 0.7);
  const bars = 42;
  const gap = w / bars;
  for (let i = 0; i < bars; i++) {
    const s1 = Math.abs(Math.sin((i + phase) * 0.63));
    const s2 = Math.abs(Math.sin((i + phase) * 0.19 + 0.7));
    const amp = 8 + (h / 2 - 9) * (0.45 * s1 + 0.55 * s2);
    addShape(slide, "line", x + i * gap + gap / 2, y + h / 2 - amp, 0, amp * 2, "none", color, 1.6);
  }
}

function addMetricCard(slide, x, y, w, h, value, label, fill) {
  addPanel(slide, x, y, w, h, fill);
  addText(slide, value, x + 14, y + 12, w - 28, 45, { fontSize: 31, bold: true, typeface: FONT_HEAD, valign: "middle" });
  addText(slide, label, x + 14, y + 59, w - 28, h - 68, { fontSize: 12.5, color: COLORS.muted, valign: "top" });
}

function setNotes(slide, notes) {
  slide.speakerNotes.text = notes;
  slide.speakerNotes.setVisible(true);
}

const notes = [
`OPENING (about 35 seconds)
Start with: "Most of us can hear a change in musical style within a few seconds. My project asks whether a computer can describe that difference using only the audio signal."

Explain the title in plain language. "Signals" means measurements taken directly from sound waves. "Genres" means the eight broad labels in FMA Small. The question is not whether a computer can define music perfectly. The question is whether these labels leave measurable patterns and whether those patterns help with prediction.

Preview the result without giving every number: the genres do show measurable differences, but their patterns overlap. The model therefore performs better than guessing while still making many understandable mistakes.

Transition: "Before turning sound into numbers, let us check that our ears already notice the difference." 

Project sources: outputs/genre_study/report.md and outputs/genre_study/results.json.`,

`AUDIO DEMONSTRATION (about 55 seconds)
Play five to seven seconds of each song, using energetic sections around 0:40 to 0:47 if those timestamps suit the versions you open. Ask the room: "Do these sound like the same kind of music?" Most listeners will immediately say no.

The Strokes track is guitar-led indie rock. M83 uses bright synthesizers, a programmed pulse, and a much more electronic texture. The important point is that our ears combine many clues at once: attack, tone, rhythm, instrumentation, and production.

Then say: "A waveform is only pressure changing over time. Two full-song waveforms can both look like dense bands, so the raw picture does not automatically explain the difference. We need measurements that describe useful parts of the sound."

Analogy: recognizing a friend. You do not use one pixel; you combine many cues. The computer also needs a set of cues.

Links: The Strokes - Last Nite, https://www.youtube.com/watch?v=TOypSnKFHrE ; M83 - Midnight City, https://www.youtube.com/watch?v=dX3k_QDnzHE. Use short excerpts under your institution's presentation rules.`,

`TURNING SOUND INTO NUMBERS (about 65 seconds)
Say: "Each clip is up to 30 seconds long. I converted it into 41 numbers, like a compact fingerprint. The fingerprint is not the song itself; it is a short description that makes thousands of clips comparable."

Explain the four examples. RMS is signal strength, similar to measuring how strongly a speaker cone moves. Spectral centroid is a rough brightness dial: higher values mean more energy is concentrated at higher frequencies. Tempo estimates the musical pulse. MFCCs summarize the shape of the sound spectrum and act like measurements of tone color or texture.

Complete feature list for questions: tempo (1); mean and standard deviation of RMS, zero-crossing rate, spectral centroid, spectral bandwidth, spectral rolloff, spectral flatness, and pooled chroma (14); and mean and standard deviation of MFCCs 1 through 13 (26). Total: 1 + 14 + 26 = 41.

Clarify that mean means the average across the clip and standard deviation means how much the measurement changes. These summaries make modeling practical, but they discard the order of events.

Transition: "Now we need a fair way to train, choose, and test the model."`,

`THE STUDY (about 55 seconds)
FMA Small contains 8,000 source clips in eight balanced broad genres: Electronic, Experimental, Folk, Hip-Hop, Instrumental, International, Pop, and Rock. Feature extraction succeeded for 7,994 clips; six failures were recorded rather than silently discarded.

Explain the split using the school analogy. Training is the practice material: 6,394 clips. Validation is the practice exam used to choose among eight fixed models: 800 clips. Test is the final exam opened once after the model choice: 800 clips.

No artist appears in more than one split. This matters because otherwise the model might recognize an artist's production style instead of learning patterns that transfer to new artists. The classifier receives only the 41 signal measurements. Artist name, title, track ID, genre label, and split label are not predictors.

Transition: "With that setup, the first question is whether the measurements actually differ across genres."

Source: outputs/genre_study/report.md, Data and integrity section.`,

`GENRES DIFFER, BUT OVERLAP (about 70 seconds)
Point first to the two numbers. In the training clips, Hip-Hop has a median spectral centroid of 2,309 hertz and Instrumental has a median of 1,051 hertz. The difference is 1,258 hertz in this corpus.

Explain centroid as the center of gravity of the frequency spectrum. A higher centroid often corresponds to a brighter or sharper spectral balance. Avoid saying that centroid directly measures quality or that every Hip-Hop track is brighter.

Then point to the distribution shapes. The wide shapes overlap. That means a single feature cannot create a perfect border between genres. Use the neighborhood analogy: neighborhoods can have different typical buildings, yet houses near the border can look alike.

The plot uses training tracks only. Dots show medians and bars show uncertainty intervals from whole-artist bootstrap resampling. Other features, such as amplitude, bandwidth, zero-crossing rate, and tempo, show different tendencies and also overlap.

Transition: "A visible difference is useful, but I also checked whether the pattern survives a more careful artist-level statistical test."

Figure: outputs/genre_study/figures/01_genre_distributions.png.`,

`CHECKING THE DIFFERENCES (about 65 seconds)
Artists with many tracks could otherwise count many times. To reduce that imbalance, the analysis selected one training clip from each of 1,886 artists using a fixed random seed. It then compared the eight genre distributions with a Kruskal-Wallis test for every feature.

Explain the test simply: it asks whether all eight groups look as if they came from the same distribution. It does not say that every genre pair differs, and it does not prove a practical effect by itself.

Because 41 tests were run, the Benjamini-Hochberg method corrected for multiple comparisons. All 41 adjusted q-values were below 0.05. The bars show descriptive rank effects; larger bars indicate stronger separation in the ranked values. Pooled chroma, MFCC 1 mean, and centroid variability are among the leaders.

Use the medical-test analogy: statistical evidence tells us a signal is unlikely to be pure chance in this sample; effect size tells us how noticeable the separation is. Neither is model accuracy or proof of causation.

Transition: "Next I asked whether all 41 clues work together well enough to predict unseen labels."

Figure: outputs/genre_study/figures/07_artist_level_effects.png.`,

`CHOOSING THE MODEL (about 60 seconds)
Eight fixed candidates were trained on the training split and compared on 800 validation clips. Macro F1 was the selection score. Explain macro F1 as giving every genre equal importance, so a model cannot look good only by doing well on the easiest genres.

Extra Trees scored 0.500 validation macro F1. The RBF support-vector machine with C=1 scored 0.498. The gap is only 0.002, so do not claim that Extra Trees is universally better. Say that it narrowly ranked first under this project's preplanned comparison.

Extra Trees is a collection of randomized decision trees. Analogy: instead of asking one judge, ask many slightly different judges and combine their votes. The selected model stayed fitted on training data; the test results were not used to select it.

Transition: "After choosing the model, I opened the final test set once."

Figure: outputs/genre_study/figures/04_validation_models.png.`,

`THE FINAL TEST (about 85 seconds)
On 800 artist-disjoint test clips, the selected model predicted 338 labels correctly. That is 42.25 percent accuracy and 0.420 macro F1. Uniform random guessing across eight balanced classes has expected accuracy of 12.5 percent.

Explain the confusion matrix. Each row is the true genre, each column is the prediction, and every row totals 100 percent. The diagonal contains correct classifications. Hip-Hop has 67 percent recall, Electronic 52, Rock 50, International 49, Instrumental 39, Pop 37, Folk 25, and Experimental 19.

The largest directional error is Instrumental predicted as Folk: 31 of 100 Instrumental clips. This suggests overlap in the measured summaries, but it does not prove a single cause for each mistake.

Validation macro F1 was 0.500 and test macro F1 was 0.420, a gap of 0.079. Treat that as a limitation on generalization. If asked about uncertainty, the artist-bootstrap 95 percent interval for fixed-prediction test accuracy is 34.3 to 50.8 percent.

Transition: "To understand the result, I checked which groups of clues this fitted model relied on."

Figure: outputs/genre_study/figures/05_test_confusion.png.`,

`WHICH CLUES DID THE MODEL USE? (about 70 seconds)
Permutation importance works like this: shuffle one group of measurements so it no longer matches the correct clips, then measure how much the validation score drops. A larger drop means the fitted model depended more on that information.

Shuffling all 26 MFCC measurements reduced macro F1 by 18.7 percentage points. Shuffling eight spectral-shape measurements reduced it by 12.8 points. Shuffling the two pooled-chroma summaries reduced it by 8.5 points. RMS produced a 2.3-point drop, zero-crossing rate 1.1, and estimated tempo about 0.3.

MFCCs and spectral shape mainly describe timbre and frequency balance, so the model relied most on sound texture. Tempo mattered less in this particular test.

State three cautions: this is model-specific, not causal; feature families contain different numbers of measurements; and related features can replace one another. The drops must not be added together.

Transition: "These results are useful, but the measurements leave out important parts of music."

Figure: outputs/genre_study/figures/06_model_importance.png.`,

`LIMITATIONS (about 65 seconds)
First, each example is only a short excerpt, up to 30 seconds. A chorus, intro, or breakdown can sound very different from the rest of a song.

Second, most measurements are global averages and variability. They lose order, transitions, beat patterns, long-range form, lyrics, and cultural context. Analogy: a grocery receipt tells you what ingredients were bought, but not the recipe or the order of cooking.

Third, genre labels are broad human categories with fuzzy borders. A track can reasonably combine several styles even when the dataset assigns one label.

Fourth, recording gain, mastering, microphones, and production choices can affect the measurements. The model may learn some production shortcuts.

Fifth, the result has been tested only on this FMA Small split. Another collection needs an external test. Because this test set has now been opened, future model development should use training and validation and finish with a genuinely fresh held-out set.

Transition: "With those limits stated, here is the conclusion the evidence supports."`,

`CONCLUSION AND QUESTIONS (about 45 seconds)
Read the central sentence slowly: "These eight genre labels have measurable, overlapping audio patterns." The first half answers the statistics question. The word overlapping explains why prediction is useful but far from perfect.

Summarize the evidence: 42.25 percent test accuracy, 0.420 macro F1, and 41 signal measurements only. The model performed above the 12.5 percent uniform-guessing reference, while uneven recall and the confusion matrix show that these features do not fully capture genre.

Close with the neighborhood analogy: genres are like neighborhoods. They have recognizable tendencies, but the borders are blurry and some songs live near the boundary.

If you cannot answer a question, say: "I do not know that from this analysis. What I can say from the saved results is..." Then state the closest verified result and offer to check the unanswered part afterward. Do not guess a number.

Template attribution: Slidesgo. Project sources: outputs/genre_study/report.md and outputs/genre_study/results.json.`
];

const presentation = await PresentationFile.importPptx(await FileBlob.load(input));
const slides = presentation.slides.items;
if (slides.length !== 58) throw new Error(`Expected 58 slides, found ${slides.length}`);

for (let i = 0; i < slides.length; i++) slides[i].hidden = i >= 11;
for (let i = 0; i < 11; i++) coverSlide(slides[i]);

// Slide 1: Title
{
  const s = slides[0];
  addText(s, "Signals of\nGenres", 58, 105, 510, 145, { fontSize: 58, bold: true, typeface: FONT_HEAD, lineSpacing: 0.9 });
  addText(s, "Can numbers explain what our ears hear?", 61, 264, 520, 46, { fontSize: 21, color: COLORS.muted, valign: "middle" });
  addShape(s, "line", 61, 333, 452, 0, "none", COLORS.ink, 1.2);
  addText(s, "Robben Wijanathan", 61, 350, 330, 31, { fontSize: 18, bold: true, typeface: FONT_HEAD, valign: "middle" });

  addPanel(s, 605, 98, 274, 300, COLORS.white, "title-signal-panel");
  addText(s, "A NUMERICAL\nFINGERPRINT", 628, 119, 220, 52, { fontSize: 20, bold: true, typeface: FONT_HEAD, align: "center" });
  addWaveform(s, 635, 188, 215, 96, COLORS.teal, 2);
  const heights = [62, 91, 46, 114, 78, 103, 54];
  heights.forEach((v, i) => {
    addShape(s, "rect", 640 + i * 30, 350 - v, 17, v, [COLORS.teal, COLORS.coral, COLORS.gold, COLORS.blue, COLORS.lilac, COLORS.teal, COLORS.coral][i], COLORS.ink, 0.8);
  });
  addText(s, "sound -> measurements -> pattern", 626, 366, 230, 18, { fontSize: 10.5, color: COLORS.muted, align: "center" });
  addFooter(s, 1);
  setNotes(s, notes[0]);
}

// Slide 2: Ear-first demonstration
{
  const s = slides[1];
  addHeader(s, 2, "Your ears already know", "Two songs can look similar as dense waveforms but feel completely different.");
  const songs = [
    { x: 50, title: "The Strokes - Last Nite", genre: "INDIE ROCK", fill: COLORS.coralLight, color: COLORS.coral, phase: 1, url: "https://www.youtube.com/watch?v=TOypSnKFHrE", cues: "guitars / live drums / raw attack" },
    { x: 492, title: "M83 - Midnight City", genre: "ELECTRONIC / SYNTH-POP", fill: COLORS.tealLight, color: COLORS.teal, phase: 8, url: "https://www.youtube.com/watch?v=dX3k_QDnzHE", cues: "synths / programmed pulse / bright texture" },
  ];
  for (const song of songs) {
    addPanel(s, song.x, 133, 418, 273, song.fill);
    addPill(s, "PLAY 5-7 SECONDS", song.x + 22, 151, 150, 26, COLORS.white, { fontSize: 10.5 });
    const title = addText(s, song.title, song.x + 22, 190, 365, 43, { fontSize: 24, bold: true, typeface: FONT_HEAD, valign: "middle" });
    title.text.get(song.title).link = { uri: song.url, isExternal: true };
    addText(s, song.genre, song.x + 22, 235, 365, 22, { fontSize: 11, bold: true, color: song.color, valign: "middle" });
    addWaveform(s, song.x + 25, 276, 362, 77, song.color, song.phase);
  }
  addPill(s, "Your ears combine many clues. Which measurements let a computer do the same?", 115, 430, 730, 42, COLORS.goldLight, { fontSize: 14 });
  addFooter(s, 2, "Audio links are embedded in the song titles; full URLs and timing guidance are in the speaker notes.");
  setNotes(s, notes[1]);
}

// Slide 3: Turning sound into numbers
{
  const s = slides[2];
  addHeader(s, 3, "Turning sound into numbers", "A 30-second clip becomes a compact 41-number fingerprint.");
  const items = [
    { n: "01", title: "RMS", body: "signal strength", analogy: "like how strongly a speaker moves", fill: COLORS.coralLight },
    { n: "02", title: "CENTROID", body: "spectral brightness", analogy: "like a brightness dial for sound", fill: COLORS.goldLight },
    { n: "03", title: "TEMPO", body: "estimated pulse", analogy: "like tapping along to the beat", fill: COLORS.tealLight },
    { n: "04", title: "MFCCs", body: "sound texture", analogy: "like a fingerprint of tone color", fill: COLORS.blueLight },
  ];
  items.forEach((it, i) => {
    const x = 43 + i * 224;
    addPanel(s, x, 143, 198, 180, it.fill);
    addText(s, it.n, x + 16, 158, 48, 25, { fontSize: 13, bold: true, typeface: FONT_HEAD, color: COLORS.muted });
    addText(s, it.title, x + 16, 199, 165, 38, { fontSize: 23, bold: true, typeface: FONT_HEAD, valign: "middle" });
    addText(s, it.body, x + 16, 250, 165, 31, { fontSize: 14, bold: true, align: "center", valign: "middle" });
  });
  addPill(s, "1 tempo + 14 summaries + 26 MFCCs = 41 features", 190, 360, 580, 40, COLORS.white, { fontSize: 14 });
  addText(s, "A compact numerical fingerprint", 226, 428, 508, 26, { fontSize: 16, bold: true, typeface: FONT_HEAD, align: "center", valign: "middle" });
  addFooter(s, 3);
  setNotes(s, notes[2]);
}

// Slide 4: Study design
{
  const s = slides[3];
  addHeader(s, 4, "The study", "Practice, choose, then test once - with artists kept separate.");
  addMetricCard(s, 48, 131, 197, 110, "8,000", "source clips in FMA Small", COLORS.coralLight);
  addMetricCard(s, 262, 131, 197, 110, "7,994", "clips successfully extracted", COLORS.goldLight);
  addMetricCard(s, 476, 131, 197, 110, "8", "broad genre labels", COLORS.tealLight);
  addMetricCard(s, 690, 131, 222, 110, "41", "signal-derived features", COLORS.blueLight);

  const splits = [
    { x: 63, w: 430, n: "6,394", title: "TRAIN", body: "learn patterns", fill: COLORS.teal },
    { x: 506, w: 170, n: "800", title: "VALIDATE", body: "choose model", fill: COLORS.gold },
    { x: 689, w: 207, n: "800", title: "TEST", body: "final exam", fill: COLORS.coral },
  ];
  splits.forEach(sp => {
    addPanel(s, sp.x, 278, sp.w, 114, COLORS.white);
    addShape(s, "rect", sp.x, 278, sp.w, 13, sp.fill, "none", 0);
    addText(s, sp.title, sp.x + 14, 301, sp.w - 28, 25, { fontSize: 13, bold: true, typeface: FONT_HEAD, color: sp.fill, valign: "middle" });
    addText(s, sp.n, sp.x + 14, 330, sp.w - 28, 36, { fontSize: 27, bold: true, typeface: FONT_HEAD, valign: "middle" });
    addText(s, sp.body, sp.x + 14, 367, sp.w - 28, 17, { fontSize: 11, color: COLORS.muted, valign: "middle" });
  });
  addPill(s, "No artist appears in more than one split", 226, 419, 508, 39, COLORS.lilacLight, { fontSize: 14 });
  addFooter(s, 4);
  setNotes(s, notes[3]);
}

// Slide 5: Genre distributions
{
  const s = slides[4];
  addHeader(s, 5, "Genres differ, but overlap", "One measurable example: the frequency center of the sound spectrum.");
  addPanel(s, 43, 134, 286, 315, COLORS.white);
  addText(s, "MEDIAN SPECTRAL\nCENTROID", 65, 155, 240, 47, { fontSize: 18, bold: true, typeface: FONT_HEAD, align: "center" });
  addText(s, "2,309 Hz", 65, 221, 240, 49, { fontSize: 34, bold: true, typeface: FONT_HEAD, color: COLORS.coral, align: "center", valign: "middle" });
  addText(s, "Hip-Hop", 65, 270, 240, 21, { fontSize: 13, bold: true, align: "center" });
  addText(s, "vs", 65, 306, 240, 20, { fontSize: 12, color: COLORS.muted, align: "center" });
  addText(s, "1,051 Hz", 65, 334, 240, 49, { fontSize: 34, bold: true, typeface: FONT_HEAD, color: COLORS.blue, align: "center", valign: "middle" });
  addText(s, "Instrumental", 65, 383, 240, 21, { fontSize: 13, bold: true, align: "center" });
  addText(s, "Different centers, overlapping tracks", 62, 416, 246, 22, { fontSize: 10.5, color: COLORS.muted, align: "center" });

  addPanel(s, 351, 134, 565, 315, COLORS.white);
  s.images.add({
    blob: figures.distributions,
    contentType: "image/png",
    alt: "Spectral centroid distributions for eight FMA Small genres",
    fit: "cover",
    crop: { left: 0.00, top: 0.10, right: 0.66, bottom: 0.47 },
    position: { left: 358, top: 140, width: 551, height: 302 },
  });
  addFooter(s, 5, "Figure: outputs/genre_study/figures/01_genre_distributions.png");
  setNotes(s, notes[4]);
}

// Slide 6: Statistical evidence
{
  const s = slides[5];
  addHeader(s, 6, "Checking the differences", "The comparison limits each artist to one training clip.");
  addPanel(s, 43, 132, 280, 329, COLORS.tealLight);
  addText(s, "1,886", 64, 153, 236, 54, { fontSize: 40, bold: true, typeface: FONT_HEAD, align: "center", valign: "middle" });
  addText(s, "training artists", 64, 209, 236, 24, { fontSize: 13, bold: true, align: "center" });
  addShape(s, "line", 78, 250, 208, 0, "none", COLORS.ink, 1);
  addText(s, "41 / 41", 64, 269, 236, 48, { fontSize: 32, bold: true, typeface: FONT_HEAD, color: COLORS.coral, align: "center", valign: "middle" });
  addText(s, "features showed statistical evidence after correction", 69, 319, 226, 55, { fontSize: 12, align: "center", valign: "middle" });

  addPanel(s, 344, 132, 572, 329, COLORS.white);
  s.images.add({
    blob: figures.effects,
    contentType: "image/png",
    alt: "Largest artist-level rank effects among the 41 tested features",
    fit: "cover",
    crop: { left: 0.01, top: 0.15, right: 0.025, bottom: 0.12 },
    position: { left: 351, top: 139, width: 558, height: 315 },
  });
  addText(s, "Kruskal-Wallis tests + Benjamini-Hochberg correction", 387, 468, 488, 20, { fontSize: 10.5, color: COLORS.muted, align: "center" });
  addFooter(s, 6, "Figure: outputs/genre_study/figures/07_artist_level_effects.png");
  setNotes(s, notes[5]);
}

// Slide 7: Model selection
{
  const s = slides[6];
  addHeader(s, 7, "Choosing the model", "Eight fixed candidates were compared on validation data only.");
  addPanel(s, 43, 134, 282, 310, COLORS.white);
  addPill(s, "SELECTED", 106, 155, 156, 27, COLORS.tealLight, { fontSize: 11 });
  addText(s, "Extra Trees", 63, 200, 242, 42, { fontSize: 28, bold: true, typeface: FONT_HEAD, align: "center", valign: "middle" });
  addText(s, "0.500", 63, 252, 242, 55, { fontSize: 42, bold: true, typeface: FONT_HEAD, color: COLORS.teal, align: "center", valign: "middle" });
  addText(s, "validation macro F1", 63, 309, 242, 25, { fontSize: 12, bold: true, align: "center" });
  addShape(s, "line", 83, 351, 202, 0, "none", COLORS.ink, 1);
  addText(s, "Next: RBF SVM C=1", 64, 367, 240, 23, { fontSize: 12, align: "center" });
  addText(s, "0.498", 64, 392, 240, 31, { fontSize: 22, bold: true, typeface: FONT_HEAD, color: COLORS.muted, align: "center" });

  addPanel(s, 346, 134, 570, 310, COLORS.white);
  s.images.add({
    blob: figures.validation,
    contentType: "image/png",
    alt: "Validation macro F1 scores for eight prespecified candidate models",
    fit: "cover",
    crop: { left: 0.02, top: 0.12, right: 0.02, bottom: 0.12 },
    position: { left: 353, top: 141, width: 556, height: 296 },
  });
  addFooter(s, 7, "Figure: outputs/genre_study/figures/04_validation_models.png");
  setNotes(s, notes[6]);
}

// Slide 8: Held-out result
{
  const s = slides[7];
  addHeader(s, 8, "The final test", "Performance on 800 unseen, artist-disjoint clips.");
  addPanel(s, 43, 133, 280, 323, COLORS.white);
  addText(s, "338 / 800", 61, 155, 244, 50, { fontSize: 36, bold: true, typeface: FONT_HEAD, color: COLORS.coral, align: "center", valign: "middle" });
  addText(s, "clips correct", 61, 204, 244, 22, { fontSize: 12, bold: true, align: "center" });
  addShape(s, "line", 77, 244, 212, 0, "none", COLORS.ink, 1);
  addText(s, "42.25%", 61, 262, 244, 47, { fontSize: 34, bold: true, typeface: FONT_HEAD, align: "center", valign: "middle" });
  addText(s, "accuracy", 61, 309, 244, 20, { fontSize: 11.5, align: "center" });
  addText(s, "0.420", 61, 344, 244, 41, { fontSize: 30, bold: true, typeface: FONT_HEAD, align: "center", valign: "middle" });
  addText(s, "macro F1", 61, 385, 244, 20, { fontSize: 11.5, align: "center" });
  addPill(s, "Guessing reference: 12.5%", 74, 417, 218, 27, COLORS.goldLight, { fontSize: 10.5 });

  addPanel(s, 345, 133, 571, 323, COLORS.white);
  s.images.add({
    blob: figures.confusion,
    contentType: "image/png",
    alt: "Row-normalized confusion matrix for the held-out test set",
    fit: "cover",
    crop: { left: 0.01, top: 0.13, right: 0.01, bottom: 0.13 },
    position: { left: 352, top: 140, width: 557, height: 309 },
  });
  addText(s, "Largest directional error: Instrumental -> Folk (31 of 100)", 369, 464, 522, 22, { fontSize: 11.5, bold: true, typeface: FONT_HEAD, align: "center", valign: "middle" });
  addFooter(s, 8, "Figure: outputs/genre_study/figures/05_test_confusion.png");
  setNotes(s, notes[7]);
}

// Slide 9: Model reliance
{
  const s = slides[8];
  addHeader(s, 9, "Which clues did the model use?", "Shuffle one feature family, then measure the validation-score drop.");
  const rows = [
    ["MFCCs", "-18.7 pp", COLORS.tealLight, COLORS.teal],
    ["Spectral shape", "-12.8 pp", COLORS.goldLight, COLORS.gold],
    ["Pooled chroma", "-8.5 pp", COLORS.coralLight, COLORS.coral],
    ["RMS / ZCR / tempo", "smaller drops", COLORS.blueLight, COLORS.blue],
  ];
  rows.forEach((r, i) => {
    const y = 145 + i * 72;
    addPanel(s, 43, y, 300, 58, r[2]);
    addText(s, r[0], 57, y + 8, 175, 41, { fontSize: 15, bold: true, typeface: FONT_HEAD, valign: "middle" });
    addText(s, r[1], 225, y + 8, 103, 41, { fontSize: 17, bold: true, typeface: FONT_HEAD, color: r[3], align: "right", valign: "middle" });
  });

  addPanel(s, 366, 132, 550, 342, COLORS.white);
  s.images.add({
    blob: figures.importance,
    contentType: "image/png",
    alt: "Validation permutation importance for feature families",
    fit: "cover",
    crop: { left: 0.57, top: 0.12, right: 0.00, bottom: 0.12 },
    position: { left: 373, top: 139, width: 536, height: 328 },
  });
  addFooter(s, 9, "Figure: outputs/genre_study/figures/06_model_importance.png");
  setNotes(s, notes[8]);
}

// Slide 10: Limitations
{
  const s = slides[9];
  addHeader(s, 10, "What this study cannot tell us", "A useful map still leaves out details.");
  const limits = [
    ["30 seconds", "A short excerpt may miss the song's full structure.", COLORS.coralLight],
    ["No time order", "Averages lose transitions, rhythm patterns, and form.", COLORS.goldLight],
    ["Fuzzy labels", "Genres are broad human categories with blurry borders.", COLORS.tealLight],
    ["Production clues", "Gain, mastering, and recording style can affect features.", COLORS.blueLight],
    ["One collection", "FMA Small does not represent every music library.", COLORS.lilacLight],
    ["Fresh test needed", "Future models need a new held-out final exam.", COLORS.coralLight],
  ];
  limits.forEach((it, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 43 + col * 295;
    const y = 139 + row * 165;
    addPanel(s, x, y, 267, 139, it[2]);
    addText(s, `0${i + 1}`, x + 15, y + 14, 40, 22, { fontSize: 11.5, bold: true, typeface: FONT_HEAD, color: COLORS.muted });
    addText(s, it[0], x + 15, y + 44, 237, 31, { fontSize: 19, bold: true, typeface: FONT_HEAD, valign: "middle" });
    addText(s, it[1], x + 15, y + 80, 237, 43, { fontSize: 11.5, color: COLORS.muted, valign: "middle" });
  });
  addFooter(s, 10);
  setNotes(s, notes[9]);
}

// Slide 11: Conclusion
{
  const s = slides[10];
  addShape(s, "rect", 0, 0, 960, 540, COLORS.paper, COLORS.ink, 1.4, "conclusion-full-cover");
  addShape(s, "line", 9, 30, 942, 0, "none", COLORS.ink, 1);
  addShape(s, "line", 18, 16, 11, 0, "none", COLORS.ink, 1);
  addShape(s, "line", 23.5, 10.5, 0, 11, "none", COLORS.ink, 1);
  addText(s, "?", 925, 8, 20, 20, { fontSize: 12, bold: true, typeface: FONT_HEAD, align: "center", valign: "middle" });
  addText(s, "These eight genre labels have\nmeasurable, overlapping audio patterns.", 70, 98, 820, 125, {
    fontSize: 38,
    bold: true,
    typeface: FONT_HEAD,
    align: "center",
    valign: "middle",
    lineSpacing: 0.95,
  });
  addMetricCard(s, 125, 287, 210, 105, "42.25%", "held-out accuracy", COLORS.coralLight);
  addMetricCard(s, 375, 287, 210, 105, "0.420", "macro F1", COLORS.goldLight);
  addMetricCard(s, 625, 287, 210, 105, "41", "signal features", COLORS.tealLight);
  addText(s, "Thank you - Questions?", 311, 445, 338, 28, { fontSize: 16, bold: true, typeface: FONT_HEAD, align: "center", valign: "middle" });
  addText(s, "Template by Slidesgo", 42, 505, 160, 12, { fontSize: 7.5, color: COLORS.muted });
  addFooter(s, 11);
  setNotes(s, notes[10]);
}

await fs.mkdir(previewDir, { recursive: true });
for (let i = 0; i < 11; i++) {
  const blob = await presentation.export({ slide: slides[i], format: "png", scale: 1 });
  await fs.writeFile(path.join(previewDir, `slide-${String(i + 1).padStart(2, "0")}.png`), new Uint8Array(await blob.arrayBuffer()));
}

const pptx = await PresentationFile.exportPptx(presentation);
await pptx.save(output);

const verification = await presentation.inspect({
  kind: "slide,textbox,image,notes",
  range: { start: 1, end: 11 },
  maxChars: 30000,
});
await fs.writeFile(path.join(previewDir, "verification.ndjson"), verification.ndjson ?? "", "utf8");

console.log(JSON.stringify({ output, previewDir, slideCount: slides.length, visibleSlides: 11, hiddenSlides: 47 }, null, 2));
