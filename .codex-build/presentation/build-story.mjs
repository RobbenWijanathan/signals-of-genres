import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { FileBlob, PresentationFile } from "file:///C:/Users/Robben%27s%20Laptop/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..", "..");
const input = path.join(here, "source.pptx");
const output = path.join(root, "presentation", "Signals of Genres - Story Presentation.pptx");
const previewDir = path.join(here, "story-artifact");

const C = {
  ink: "#191919", muted: "#5B625F", paper: "#F7F4EC", white: "#FFFDF8",
  teal: "#1C8B8F", tealLight: "#D8EFEA", coral: "#D45942", coralLight: "#F4D8D1",
  gold: "#C08C2D", goldLight: "#F3E7BF", blue: "#446B8F", blueLight: "#DCE6F0",
  lilac: "#9A7395", lilacLight: "#E9DCE7",
};
const HEAD = "Chakra Petch Medium";
const BODY = "Fira Code";

function shape(slide, geometry, x, y, w, h, fill = "none", lineFill = "none", lineWidth = 0, name) {
  return slide.shapes.add({ geometry, ...(name ? { name } : {}), position: { left: x, top: y, width: w, height: h }, fill, line: { style: "solid", fill: lineFill, width: lineWidth } });
}
function textBox(slide, text, x, y, w, h, o = {}) {
  const s = shape(slide, "textbox", x, y, w, h, o.fill ?? "none", o.lineFill ?? "none", o.lineWidth ?? 0, o.name);
  s.text = text;
  s.text.style = {
    fontSize: o.fontSize ?? 18, bold: o.bold ?? false, color: o.color ?? C.ink,
    typeface: o.typeface ?? BODY, alignment: o.align ?? "left", verticalAlignment: o.valign ?? "top",
    autoFit: "shrinkText", wrap: "square", insets: o.insets ?? 0, ...(o.lineSpacing ? { lineSpacing: o.lineSpacing } : {}),
  };
  return s;
}
function panel(slide, x, y, w, h, fill = C.white) { return shape(slide, "rect", x, y, w, h, fill, C.ink, 1.1); }
function pill(slide, label, x, y, w, h, fill, fontSize = 12) {
  const p = shape(slide, "roundRect", x, y, w, h, fill, C.ink, 1); p.borderRadius = 11;
  textBox(slide, label, x + 7, y + 2, w - 14, h - 4, { fontSize, bold: true, align: "center", valign: "middle" });
}
function reset(slide) {
  shape(slide, "rect", 0, 0, 960, 540, C.paper, C.ink, 1.3);
  shape(slide, "line", 9, 30, 942, 0, "none", C.ink, 1);
  shape(slide, "rect", 16, 10, 18, 18, "none", C.ink, 1);
  textBox(slide, "x", 17, 9, 16, 18, { fontSize: 10, bold: true, typeface: HEAD, align: "center", valign: "middle" });
  textBox(slide, "?", 925, 8, 20, 20, { fontSize: 12, bold: true, typeface: HEAD, align: "center", valign: "middle" });
}
function header(slide, n, title) {
  textBox(slide, String(n).padStart(2, "0"), 42, 48, 44, 30, { fontSize: 19, bold: true, typeface: HEAD, valign: "middle" });
  textBox(slide, title, 92, 43, 790, 42, { fontSize: 30, bold: true, typeface: HEAD, valign: "middle" });
  shape(slide, "line", 42, 94, 876, 0, "none", C.ink, 1);
}
function footer(slide, n) { textBox(slide, `${String(n).padStart(2, "0")} / 17`, 851, 503, 68, 15, { fontSize: 9, color: C.muted, align: "right" }); }
function waveform(slide, x, y, w, h, color, phase = 0) {
  shape(slide, "line", x, y + h / 2, w, 0, "none", "#B8B8B0", 0.7);
  const bars = 44, gap = w / bars;
  for (let i = 0; i < bars; i++) {
    const amp = 7 + (h / 2 - 8) * (0.48 * Math.abs(Math.sin((i + phase) * .61)) + .52 * Math.abs(Math.sin((i + phase) * .17 + .8)));
    shape(slide, "line", x + i * gap + gap / 2, y + h / 2 - amp, 0, amp * 2, "none", color, 1.55);
  }
}
function addImage(slide, bytes, alt, x, y, w, h, crop) {
  return slide.images.add({ blob: bytes, contentType: "image/png", alt, fit: crop ? "cover" : "contain", ...(crop ? { crop } : {}), position: { left: x, top: y, width: w, height: h } });
}
function metric(slide, x, y, w, h, value, label, fill, color = C.ink) {
  panel(slide, x, y, w, h, fill);
  textBox(slide, value, x + 14, y + 14, w - 28, 52, { fontSize: 35, bold: true, typeface: HEAD, color, align: "center", valign: "middle" });
  textBox(slide, label, x + 12, y + 69, w - 24, 25, { fontSize: 11.5, bold: true, align: "center", valign: "middle" });
}
function notes(slide, value) { slide.speakerNotes.text = value; slide.speakerNotes.setVisible(true); }

const figDir = path.join(root, "outputs", "genre_study", "figures");
const media = {
  story: new Uint8Array(await fs.readFile(path.join(root, "presentation", "assets", "story-triptych.png"))),
  distributions: new Uint8Array(await fs.readFile(path.join(figDir, "01_genre_distributions.png"))),
  validation: new Uint8Array(await fs.readFile(path.join(figDir, "04_validation_models.png"))),
  confusion: new Uint8Array(await fs.readFile(path.join(figDir, "05_test_confusion.png"))),
  importance: new Uint8Array(await fs.readFile(path.join(figDir, "06_model_importance.png"))),
  effects: new Uint8Array(await fs.readFile(path.join(figDir, "07_artist_level_effects.png"))),
};

const storyNotes = [
`OPENING
Begin with a question: "Can a computer hear the difference between genres, or does it only see a wall of numbers?" Explain that humans often recognize musical style within seconds, even when we cannot name the exact clue. This project follows that mystery from a listening test to a held-out model result.

The project uses eight broad FMA Small genre labels and 41 measurements taken directly from audio. The conclusion will be careful: genres leave measurable patterns, but those patterns overlap.

Transition: "Let us begin before the statistics, with two songs."`,

`THE LISTENING HOOK
Play five to seven seconds from The Strokes' "Last Nite" and M83's "Midnight City." Suggested energetic sections are around 0:40 to 0:47, depending on the video version. The song titles are clickable.

Ask: "Could anyone hear that these songs were different?" The answer is usually immediate. One emphasizes live drums and guitars; the other emphasizes synthesizers and an electronic pulse. Our ears combine rhythm, tone, attack, instrumentation, and production without calculating them consciously.

Links: https://www.youtube.com/watch?v=TOypSnKFHrE and https://www.youtube.com/watch?v=dX3k_QDnzHE.`,

`OUR EARS DECIDE FIRST
Say: "We reached a decision before we had a formula." Point to the illustration: rock performance on one side, electronic performance on the other. The audience did not need a genre definition or a table of numbers.

Use the friend-recognition analogy. We recognize a friend from a combination of cues rather than one pixel. Musical style works similarly: no single instant or measurement carries the whole answer.

Transition: "A computer starts from a much poorer view. It receives a waveform."`,

`THE COMPUTER'S PROBLEM
A digital recording is a long list of amplitude values over time. The computer does not automatically know which part is a guitar, drum, synthesizer, or voice. It needs useful summaries.

Point to the ear-to-fingerprint illustration. Our task is to convert a complex listening experience into a compact set of measurements. The fingerprint is an analogy: it helps compare clips, but it cannot reconstruct the entire song or its cultural meaning.

Transition: "For this study, every clip becomes 41 numbers."`,

`THE AUDIO FINGERPRINT
Each FMA excerpt is up to 30 seconds. The pipeline measures the signal across time, summarizes the measurements, and outputs a 41-number row for each clip.

The number 41 comes from one tempo estimate; mean and standard deviation for RMS, zero-crossing rate, spectral centroid, spectral bandwidth, rolloff, flatness, and pooled chroma; and mean and standard deviation of MFCCs 1 through 13.

Mean describes the typical level. Standard deviation describes how much it changes. This makes clips comparable, while losing the exact order of events.`,

`FOUR CLUES
Explain only four intuitive examples. RMS is signal strength, similar to how strongly a speaker cone moves. Spectral centroid is a rough brightness dial. Tempo estimates the pulse we might tap along to. MFCCs summarize sound texture or tone color.

The remaining features add complementary descriptions: bandwidth, rolloff, flatness, zero-crossing rate, and pooled chroma. No feature is a complete genre detector. The model combines them like clues in a case.

Transition: "Before judging the model, we need a fair exam."`,

`A FAIR EXAM
Use the school analogy. The 6,394 training clips are lessons and practice problems. The 800 validation clips are a practice exam used to choose among eight fixed models. The 800 test clips are the final exam, opened after selection.

No artist appears in more than one group. Otherwise, the model could recognize an artist's production style across groups. Artist name, title, track ID, label, and split are not predictors; only the 41 signal measurements are used.

Transition: "What music library did the model study?"`,

`THE MUSIC LIBRARY
FMA Small begins with 8,000 source clips across Electronic, Experimental, Folk, Hip-Hop, Instrumental, International, Pop, and Rock. Feature extraction succeeded for 7,994 clips; six failures were recorded.

The classes are balanced in the official split, with 100 test clips per genre. This balance makes the 12.5 percent uniform-guessing reference easy to understand later.

Transition: "Now we can look for the first measurable difference."`,

`ONE MEASURABLE DIFFERENCE
Spectral centroid is the frequency-weighted center of the spectrum. In the training clips, Hip-Hop has a median of 2,309 hertz and Instrumental 1,051 hertz. A higher value often corresponds to a brighter spectral balance.

Point to the wide shapes. They overlap. The statement is about typical values in this corpus, not every song. Do not say every Hip-Hop track is brighter or that centroid alone identifies genre.

Figure source: outputs/genre_study/figures/01_genre_distributions.png.`,

`DIFFERENT CENTERS, SHARED BORDER
Use the neighborhood analogy. Two neighborhoods can have different typical buildings, yet homes near the border can look similar. In the same way, genre distributions can have different centers while still sharing many feature values.

This explains both sides of the project: statistical differences can be real, and classification can still be difficult. A genre is not a box with a perfectly sharp wall.

Transition: "I checked the differences without letting prolific artists cast many votes."`,

`ONE ARTIST, ONE VOTE
The analysis selects one training clip from each of 1,886 artists with a fixed seed. It runs a Kruskal-Wallis test for each of 41 features and applies Benjamini-Hochberg correction across all tests. All 41 adjusted q-values are below .05.

The chart shows rank-based effect estimates. Statistical evidence means the genre distributions differ somewhere; it does not mean perfect separation, a large effect, or causation.

Figure source: outputs/genre_study/figures/07_artist_level_effects.png.`,

`EIGHT MODELS AUDITION
Treat the models as auditioning performers. All receive the same training material and the same validation stage. Macro F1 gives each genre equal importance.

Extra Trees scores 0.500 and narrowly ranks above the RBF SVM at 0.498. The difference is tiny, so this is a project-specific selection rather than proof that Extra Trees is universally best. Test scores were not used in the choice.

Figure source: outputs/genre_study/figures/04_validation_models.png.`,

`THE FINAL EXAM
After selection, the Extra Trees model is evaluated on 800 unseen artist-disjoint clips. It predicts 338 correctly: 42.25 percent accuracy and 0.420 macro F1.

Uniform guessing across eight balanced labels would average 12.5 percent. The model therefore finds useful signal, but it misses more clips than it gets right. The result supports useful prediction, not definitive genre judgment.

If asked about uncertainty, the artist-bootstrap 95 percent interval for fixed-prediction accuracy is 34.3 to 50.8 percent.`,

`WHERE THE MODEL GETS LOST
Read the matrix by rows. Each row is the true genre and each column is the predicted genre. The diagonal shows correct recognition. Hip-Hop recall is 67 percent, while Experimental is 19 and Folk is 25.

The largest directional error is Instrumental predicted as Folk: 31 of 100 Instrumental clips. The matrix visualizes the blurry borders from earlier. It cannot establish why a particular song was misclassified.

Figure source: outputs/genre_study/figures/05_test_confusion.png.`,

`WHAT THE MODEL LISTENED TO
Permutation importance shuffles one feature family at a time and measures the validation-score drop. MFCCs cause an 18.7 percentage-point drop, spectral shape 12.8, and pooled chroma 8.5. RMS, zero-crossing rate, and tempo produce smaller measured drops.

The model relied most on timbre and spectral information. These values are model-specific, not causal, and should not be added. Family sizes differ and correlated features can replace one another.

Figure source: outputs/genre_study/figures/06_model_importance.png.`,

`A RECEIPT IS NOT THE RECIPE
Use the analogy on screen. A receipt can list ingredients, but it cannot tell us the recipe, the cooking order, or the final experience. The 41 features are similar: they summarize ingredients of sound while losing sequence and context.

The clips are only 30 seconds. Global summaries lose transitions, long-range form, lyrics, and cultural meaning. Labels are broad human categories. Recording and mastering may provide shortcuts. Another music collection needs an external test, and future model changes need a fresh held-out set.`,

`THE ANSWER
Point to the map. Genres are like neighborhoods: each has recognizable centers, but their borders blend. That is why the study finds differences across all 41 features while the classifier reaches only 42.25 percent accuracy.

Close with: "These eight genre labels have measurable, overlapping audio patterns. Numbers can describe part of what our ears hear, but they do not replace the whole musical story."

If you cannot answer a question, say: "I do not know that from this analysis. What I can say from the saved results is..." Then give the nearest verified result rather than guessing.

Illustration: presentation/assets/story-triptych.png. Template attribution: Slidesgo.`
];

const deck = await PresentationFile.importPptx(await FileBlob.load(input));
const slides = deck.slides.items;
if (slides.length !== 58) throw new Error(`Expected 58 slides, found ${slides.length}`);
for (let i = 0; i < slides.length; i++) slides[i].hidden = i >= 17;
for (let i = 0; i < 17; i++) reset(slides[i]);

// 1 — Title
{
  const s = slides[0];
  textBox(s, "Signals of\nGenres", 58, 92, 500, 142, { fontSize: 58, bold: true, typeface: HEAD, lineSpacing: .9 });
  textBox(s, "Can a computer hear genre?", 61, 253, 520, 46, { fontSize: 23, color: C.muted, valign: "middle" });
  shape(s, "line", 61, 326, 450, 0, "none", C.ink, 1.2);
  textBox(s, "Robben Wijanathan", 61, 345, 330, 31, { fontSize: 18, bold: true, typeface: HEAD, valign: "middle" });
  panel(s, 604, 92, 276, 306, C.white);
  textBox(s, "SOUND", 630, 116, 225, 24, { fontSize: 13, bold: true, typeface: HEAD, align: "center" });
  waveform(s, 635, 154, 214, 90, C.teal, 3);
  textBox(s, "?", 690, 260, 105, 60, { fontSize: 48, bold: true, typeface: HEAD, align: "center", valign: "middle" });
  textBox(s, "GENRE", 630, 343, 225, 24, { fontSize: 13, bold: true, typeface: HEAD, align: "center" });
  footer(s, 1); notes(s, storyNotes[0]);
}

// 2 — Two songs
{
  const s = slides[1]; header(s, 2, "First, listen");
  const songs = [
    { x: 48, title: "The Strokes - Last Nite", genre: "INDIE ROCK", fill: C.coralLight, color: C.coral, phase: 1, url: "https://www.youtube.com/watch?v=TOypSnKFHrE" },
    { x: 492, title: "M83 - Midnight City", genre: "ELECTRONIC", fill: C.tealLight, color: C.teal, phase: 8, url: "https://www.youtube.com/watch?v=dX3k_QDnzHE" },
  ];
  for (const song of songs) {
    panel(s, song.x, 126, 420, 284, song.fill);
    pill(s, "PLAY 5-7 SECONDS", song.x + 24, 145, 154, 27, C.white, 10.5);
    const t = textBox(s, song.title, song.x + 24, 194, 370, 42, { fontSize: 24, bold: true, typeface: HEAD, valign: "middle" });
    t.text.get(song.title).link = { uri: song.url, isExternal: true };
    textBox(s, song.genre, song.x + 24, 239, 370, 21, { fontSize: 11, bold: true, color: song.color });
    waveform(s, song.x + 28, 288, 362, 88, song.color, song.phase);
  }
  pill(s, "Do they sound different?", 294, 438, 372, 39, C.goldLight, 15);
  footer(s, 2); notes(s, storyNotes[1]);
}

// 3 — Ears decide
{
  const s = slides[2]; header(s, 3, "Our ears decide first");
  panel(s, 43, 120, 610, 357, C.white);
  addImage(s, media.story, "Indie rock band and electronic musician", 50, 127, 596, 343, { left: 0, top: .065, right: .65, bottom: .065 });
  textBox(s, "DIFFERENT", 691, 170, 210, 45, { fontSize: 28, bold: true, typeface: HEAD, align: "center", valign: "middle" });
  textBox(s, "instruments", 691, 239, 210, 28, { fontSize: 16, align: "center" });
  textBox(s, "texture", 691, 287, 210, 28, { fontSize: 16, align: "center" });
  textBox(s, "pulse", 691, 335, 210, 28, { fontSize: 16, align: "center" });
  footer(s, 3); notes(s, storyNotes[2]);
}

// 4 — Computer problem
{
  const s = slides[3]; header(s, 4, "A computer receives a waveform");
  textBox(s, "It does not hear\n'guitar' or 'synth.'", 57, 145, 330, 105, { fontSize: 31, bold: true, typeface: HEAD, valign: "middle" });
  textBox(s, "It needs measurable clues.", 60, 285, 330, 35, { fontSize: 17, color: C.muted, valign: "middle" });
  panel(s, 420, 120, 493, 355, C.white);
  addImage(s, media.story, "An ear turning a waveform into a fingerprint", 427, 127, 479, 341, { left: .335, top: .06, right: .335, bottom: .06 });
  footer(s, 4); notes(s, storyNotes[3]);
}

// 5 — Fingerprint process
{
  const s = slides[4]; header(s, 5, "A song becomes a fingerprint");
  const steps = [
    { x: 65, n: "01", value: "30 sec", label: "audio clip", fill: C.coralLight },
    { x: 356, n: "02", value: "measure", label: "signal clues", fill: C.goldLight },
    { x: 647, n: "03", value: "41", label: "numbers", fill: C.tealLight },
  ];
  steps.forEach((st, i) => {
    panel(s, st.x, 155, 248, 218, st.fill);
    textBox(s, st.n, st.x + 18, 172, 45, 25, { fontSize: 12, bold: true, typeface: HEAD, color: C.muted });
    textBox(s, st.value, st.x + 18, 224, 212, 60, { fontSize: 36, bold: true, typeface: HEAD, align: "center", valign: "middle" });
    textBox(s, st.label, st.x + 18, 301, 212, 28, { fontSize: 14, bold: true, align: "center" });
    if (i < 2) shape(s, "rightArrow", st.x + 255, 242, 29, 42, C.ink, C.ink, 1);
  });
  pill(s, "one compact row per clip", 303, 417, 354, 39, C.white, 14);
  footer(s, 5); notes(s, storyNotes[4]);
}

// 6 — Four clues
{
  const s = slides[5]; header(s, 6, "Four examples from 41 features");
  const items = [
    ["RMS", "STRENGTH", C.coralLight], ["CENTROID", "BRIGHTNESS", C.goldLight],
    ["TEMPO", "PULSE", C.tealLight], ["MFCCs", "TEXTURE", C.blueLight],
  ];
  items.forEach((it, i) => {
    const x = 43 + i * 224;
    panel(s, x, 144, 198, 235, it[2]);
    textBox(s, `0${i + 1}`, x + 16, 160, 42, 22, { fontSize: 11, bold: true, typeface: HEAD, color: C.muted });
    textBox(s, it[0], x + 14, 214, 170, 44, { fontSize: 23, bold: true, typeface: HEAD, align: "center", valign: "middle" });
    shape(s, "line", x + 28, 282, 142, 0, "none", C.ink, 1);
    textBox(s, it[1], x + 14, 311, 170, 29, { fontSize: 13, bold: true, align: "center" });
  });
  pill(s, "Also: bandwidth / rolloff / flatness / zero-crossing / chroma", 164, 407, 632, 37, C.white, 12.5);
  textBox(s, "1 tempo + 14 summaries + 26 MFCCs = 41", 265, 457, 430, 21, { fontSize: 11.5, bold: true, align: "center" });
  footer(s, 6); notes(s, storyNotes[5]);
}

// 7 — Fair exam
{
  const s = slides[6]; header(s, 7, "Give the model a fair exam");
  const parts = [
    { x: 55, w: 405, top: C.teal, value: "6,394", label: "TRAIN", analogy: "lessons" },
    { x: 480, w: 190, top: C.gold, value: "800", label: "VALIDATE", analogy: "practice exam" },
    { x: 690, w: 215, top: C.coral, value: "800", label: "TEST", analogy: "final exam" },
  ];
  parts.forEach(p => {
    panel(s, p.x, 154, p.w, 205, C.white);
    shape(s, "rect", p.x, 154, p.w, 15, p.top, "none", 0);
    textBox(s, p.label, p.x + 18, 193, p.w - 36, 27, { fontSize: 14, bold: true, typeface: HEAD, color: p.top });
    textBox(s, p.value, p.x + 18, 242, p.w - 36, 55, { fontSize: 37, bold: true, typeface: HEAD, valign: "middle" });
    textBox(s, p.analogy, p.x + 18, 313, p.w - 36, 24, { fontSize: 12, color: C.muted });
  });
  pill(s, "No artist crosses groups", 269, 407, 422, 42, C.lilacLight, 15);
  footer(s, 7); notes(s, storyNotes[6]);
}

// 8 — Library
{
  const s = slides[7]; header(s, 8, "The music library");
  metric(s, 49, 126, 205, 112, "8,000", "source clips", C.coralLight, C.coral);
  metric(s, 273, 126, 205, 112, "7,994", "measured clips", C.goldLight, C.gold);
  metric(s, 497, 126, 205, 112, "8", "genre labels", C.tealLight, C.teal);
  metric(s, 721, 126, 190, 112, "6", "failed clips", C.blueLight, C.blue);
  const genres = ["Electronic", "Experimental", "Folk", "Hip-Hop", "Instrumental", "International", "Pop", "Rock"];
  const fills = [C.tealLight, C.lilacLight, C.goldLight, C.coralLight, C.blueLight, C.tealLight, C.goldLight, C.lilacLight];
  genres.forEach((g, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    pill(s, g, 54 + col * 220, 285 + row * 75, 194, 43, fills[i], 13);
  });
  footer(s, 8); notes(s, storyNotes[7]);
}

// 9 — Centroid
{
  const s = slides[8]; header(s, 9, "One clue: brightness");
  panel(s, 43, 126, 278, 334, C.white);
  textBox(s, "2,309 Hz", 63, 172, 238, 58, { fontSize: 38, bold: true, typeface: HEAD, color: C.coral, align: "center", valign: "middle" });
  textBox(s, "Hip-Hop", 63, 232, 238, 24, { fontSize: 13, bold: true, align: "center" });
  textBox(s, "vs", 63, 282, 238, 20, { fontSize: 12, color: C.muted, align: "center" });
  textBox(s, "1,051 Hz", 63, 326, 238, 58, { fontSize: 38, bold: true, typeface: HEAD, color: C.blue, align: "center", valign: "middle" });
  textBox(s, "Instrumental", 63, 386, 238, 24, { fontSize: 13, bold: true, align: "center" });
  panel(s, 343, 126, 573, 334, C.white);
  addImage(s, media.distributions, "Spectral centroid distributions for eight genres", 350, 133, 559, 320, { left: 0, top: .10, right: .66, bottom: .47 });
  footer(s, 9); notes(s, storyNotes[8]);
}

// 10 — Overlap analogy
{
  const s = slides[9]; header(s, 10, "Different centers. Shared border.");
  shape(s, "ellipse", 160, 150, 310, 260, C.coralLight, C.coral, 2);
  shape(s, "ellipse", 490, 150, 310, 260, C.blueLight, C.blue, 2);
  shape(s, "ellipse", 365, 189, 230, 182, C.goldLight, C.ink, 1.2);
  textBox(s, "GENRE A", 214, 242, 170, 38, { fontSize: 23, bold: true, typeface: HEAD, color: C.coral, align: "center", valign: "middle" });
  textBox(s, "GENRE B", 576, 242, 170, 38, { fontSize: 23, bold: true, typeface: HEAD, color: C.blue, align: "center", valign: "middle" });
  textBox(s, "OVERLAP", 395, 250, 170, 34, { fontSize: 20, bold: true, typeface: HEAD, align: "center", valign: "middle" });
  pill(s, "A tendency is not a rule", 300, 440, 360, 39, C.white, 14);
  footer(s, 10); notes(s, storyNotes[9]);
}

// 11 — Artist-level check
{
  const s = slides[10]; header(s, 11, "One artist, one vote");
  panel(s, 43, 126, 277, 335, C.tealLight);
  textBox(s, "1,886", 63, 170, 237, 58, { fontSize: 42, bold: true, typeface: HEAD, align: "center", valign: "middle" });
  textBox(s, "artists", 63, 230, 237, 23, { fontSize: 13, bold: true, align: "center" });
  shape(s, "line", 82, 282, 199, 0, "none", C.ink, 1);
  textBox(s, "41 / 41", 63, 310, 237, 54, { fontSize: 35, bold: true, typeface: HEAD, color: C.coral, align: "center", valign: "middle" });
  textBox(s, "adjusted q < .05", 63, 369, 237, 25, { fontSize: 12, bold: true, align: "center" });
  panel(s, 342, 126, 574, 335, C.white);
  addImage(s, media.effects, "Largest artist-level rank effects", 349, 133, 560, 321, { left: .01, top: .15, right: .025, bottom: .12 });
  footer(s, 11); notes(s, storyNotes[10]);
}

// 12 — Model audition
{
  const s = slides[11]; header(s, 12, "Eight models audition");
  panel(s, 43, 126, 274, 335, C.white);
  pill(s, "SELECTED", 100, 151, 160, 28, C.tealLight, 11);
  textBox(s, "Extra Trees", 63, 210, 234, 44, { fontSize: 28, bold: true, typeface: HEAD, align: "center", valign: "middle" });
  textBox(s, "0.500", 63, 278, 234, 58, { fontSize: 42, bold: true, typeface: HEAD, color: C.teal, align: "center", valign: "middle" });
  textBox(s, "validation macro F1", 63, 340, 234, 25, { fontSize: 12, bold: true, align: "center" });
  panel(s, 339, 126, 577, 335, C.white);
  addImage(s, media.validation, "Validation macro F1 for eight models", 346, 133, 563, 321, { left: .02, top: .12, right: .02, bottom: .12 });
  footer(s, 12); notes(s, storyNotes[11]);
}

// 13 — Scoreboard
{
  const s = slides[12]; header(s, 13, "The final exam");
  textBox(s, "338 / 800", 105, 148, 750, 95, { fontSize: 66, bold: true, typeface: HEAD, color: C.coral, align: "center", valign: "middle" });
  textBox(s, "unseen clips correct", 250, 244, 460, 30, { fontSize: 16, bold: true, align: "center" });
  metric(s, 150, 319, 260, 118, "42.25%", "accuracy", C.coralLight);
  metric(s, 550, 319, 260, 118, "12.5%", "uniform guessing", C.goldLight);
  textBox(s, ">", 447, 344, 66, 58, { fontSize: 42, bold: true, typeface: HEAD, align: "center", valign: "middle" });
  footer(s, 13); notes(s, storyNotes[12]);
}

// 14 — Confusion
{
  const s = slides[13]; header(s, 14, "Where the model gets lost");
  panel(s, 43, 116, 873, 355, C.white);
  addImage(s, media.confusion, "Held-out confusion matrix", 50, 123, 859, 341, { left: .01, top: .13, right: .01, bottom: .13 });
  pill(s, "Instrumental -> Folk: 31 / 100", 298, 476, 364, 34, C.goldLight, 12.5);
  footer(s, 14); notes(s, storyNotes[13]);
}

// 15 — Importance
{
  const s = slides[14]; header(s, 15, "What the model listened to");
  const rows = [["MFCCs", "-18.7 pp", C.tealLight, C.teal], ["Spectral shape", "-12.8 pp", C.goldLight, C.gold], ["Pooled chroma", "-8.5 pp", C.coralLight, C.coral]];
  rows.forEach((r, i) => {
    panel(s, 43, 139 + i * 88, 292, 69, r[2]);
    textBox(s, r[0], 58, 151 + i * 88, 165, 43, { fontSize: 15, bold: true, typeface: HEAD, valign: "middle" });
    textBox(s, r[1], 222, 151 + i * 88, 97, 43, { fontSize: 16, bold: true, typeface: HEAD, color: r[3], align: "right", valign: "middle" });
  });
  panel(s, 358, 124, 558, 347, C.white);
  addImage(s, media.importance, "Validation permutation importance by feature family", 365, 131, 544, 333, { left: .57, top: .12, right: 0, bottom: .12 });
  footer(s, 15); notes(s, storyNotes[14]);
}

// 16 — Limits
{
  const s = slides[15]; header(s, 16, "A receipt is not the recipe");
  panel(s, 72, 132, 340, 323, C.white);
  textBox(s, "AUDIO RECEIPT", 103, 156, 278, 30, { fontSize: 17, bold: true, typeface: HEAD, align: "center" });
  const receiptRows = [["RMS", "0.22"], ["Centroid", "2309"], ["Tempo", "108"], ["MFCCs", "26 values"]];
  receiptRows.forEach((r, i) => {
    shape(s, "line", 108, 216 + i * 48, 268, 0, "none", "#AAA69D", .8);
    textBox(s, r[0], 109, 193 + i * 48, 148, 22, { fontSize: 12 });
    textBox(s, r[1], 263, 193 + i * 48, 112, 22, { fontSize: 12, bold: true, align: "right" });
  });
  textBox(s, "ingredients", 142, 407, 200, 23, { fontSize: 13, bold: true, color: C.muted, align: "center" });
  shape(s, "rightArrow", 444, 260, 70, 54, C.ink, C.ink, 1);
  panel(s, 548, 132, 340, 323, C.goldLight);
  textBox(s, "THE RECIPE", 578, 156, 280, 30, { fontSize: 17, bold: true, typeface: HEAD, align: "center" });
  textBox(s, "order", 613, 222, 210, 34, { fontSize: 20, bold: true, align: "center" });
  textBox(s, "structure", 613, 276, 210, 34, { fontSize: 20, bold: true, align: "center" });
  textBox(s, "lyrics", 613, 330, 210, 34, { fontSize: 20, bold: true, align: "center" });
  textBox(s, "context", 613, 384, 210, 34, { fontSize: 20, bold: true, align: "center" });
  footer(s, 16); notes(s, storyNotes[15]);
}

// 17 — Conclusion
{
  const s = slides[16]; header(s, 17, "Genres are neighborhoods");
  panel(s, 43, 119, 555, 355, C.white);
  addImage(s, media.story, "Map of genre neighborhoods with blended borders", 50, 126, 541, 341, { left: .65, top: .065, right: 0, bottom: .065 });
  textBox(s, "recognizable\ncenters", 639, 148, 248, 72, { fontSize: 27, bold: true, typeface: HEAD, align: "center", valign: "middle" });
  textBox(s, "+", 719, 246, 88, 46, { fontSize: 36, bold: true, typeface: HEAD, align: "center", valign: "middle" });
  textBox(s, "blurry\nborders", 639, 321, 248, 72, { fontSize: 27, bold: true, typeface: HEAD, align: "center", valign: "middle" });
  pill(s, "42.25% test accuracy", 646, 430, 234, 37, C.coralLight, 13);
  textBox(s, "Thank you - Questions?", 642, 479, 242, 24, { fontSize: 14, bold: true, typeface: HEAD, align: "center" });
  textBox(s, "Template by Slidesgo", 42, 505, 160, 12, { fontSize: 7.5, color: C.muted });
  footer(s, 17); notes(s, storyNotes[16]);
}

await fs.mkdir(previewDir, { recursive: true });
for (let i = 0; i < 17; i++) {
  const blob = await deck.export({ slide: slides[i], format: "png", scale: 1 });
  await fs.writeFile(path.join(previewDir, `slide-${String(i + 1).padStart(2, "0")}.png`), new Uint8Array(await blob.arrayBuffer()));
}
const pptx = await PresentationFile.exportPptx(deck);
await pptx.save(output);
const verification = await deck.inspect({ kind: "slide,textbox,image,notes", range: { start: 1, end: 17 }, maxChars: 36000 });
await fs.writeFile(path.join(previewDir, "verification.ndjson"), verification.ndjson ?? "", "utf8");
console.log(JSON.stringify({ output, previewDir, slideCount: slides.length, visibleSlides: 17, hiddenSlides: 41 }, null, 2));
