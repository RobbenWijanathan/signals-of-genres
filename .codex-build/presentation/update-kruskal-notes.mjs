import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url));
const root=path.resolve(here,'..','..');
const dir=path.join(root,'presentation');
const src=path.join(dir,'Statistically What Makes Music Genres Different - Speaker Notes - Dataset Slide.typ');
const out=path.join(dir,'Statistically What Makes Music Genres Different - Speaker Notes - Kruskal and Genre Borders.typ');
const original=await fs.readFile(src,'utf8');
const first=original.search(/^== Slide 1 —/m),last=original.search(/^= Q&A preparation/m);
if(first<0||last<0)throw new Error('Could not find slide notes boundaries');
let header=original.slice(0,first).replace('The 23 visible slides are planned for about *9 minutes 33 seconds*','The 25 visible slides are planned for about *9 minutes 47 seconds*');
const suffix=original.slice(last);
const sections=[...original.slice(first,last).matchAll(/^== Slide \d+ — [^\n]*\n[\s\S]*?(?=^== Slide \d+ — |$)/gm)].map(m=>m[0]);
if(sections.length!==23)throw new Error(`Expected 23 source slide sections, got ${sections.length}`);
// The user has since exchanged the positions of the feature-family and data-row slides.
[sections[7],sections[8]]=[sections[8],sections[7]];
sections[9]=sections[9].replace('A fair music test','The Split');
function speech(section,seconds,say){return section.replace(/\(\d+ s\)/,`(${seconds} s)`).replace(/\*Speaker notes:\* [\s\S]*?(?=\n\n\*Technical explanation:\*)/,`*Speaker notes:* ${say}`)}
sections[7]=speech(sections[7],24,'“The 41 numbers form six clue families: strength, spectral shape, pulse, rapid changes, pitch classes, and timbre. Together they make a compact fingerprint, but none captures a whole song.”');
sections[8]=speech(sections[8],28,'“Each row is one song; each numeric column is a measurement from its audio. These are four real FMA clips. The dots hide 37 more feature columns. The song title helps us read the table. Genre is the training answer, not a model input.”');
sections[10]=speech(sections[10],32,'“Spectral centroid is a rough brightness dial. Hip-Hop’s median is 2,309 hertz; Instrumental’s is 1,051. But the shapes overlap: many clips share similar values. Different typical levels do not give us a rule for every song.”');
sections[11]=sections[11].replace(/\*Transition:\* [^\n]*/, '*Transition:* “Now imagine those borders fading instead of staying solid.”');
const border=`== Slide 13 — Genre borders are blurry (14 s)
*Main message:* Songs can share sound clues associated with more than one genre.

*Speaker notes:* “A strict classification map has clear borders. Music genres are closer to these blending colors: a song can share clues with several styles. This is an analogy, not a map calculated from our data.”

*Technical explanation:* The left Voronoi picture divides a plane into non-overlapping regions. The right original diagram gradually mixes three colors to represent the idea of overlapping audio characteristics. Neither graphic displays the model’s actual decision boundary, probabilities, or feature measurements.

*Methodology:* The left visual is “Coloured Voronoi 2D” by Mysid, based on Cyp, Wikimedia Commons, CC BY-SA 3.0: https://commons.wikimedia.org/wiki/File:Coloured_Voronoi_2D.svg. The right gradient is an editable conceptual PowerPoint diagram. The project’s actual evidence for overlap is the spectral-centroid distribution on the preceding slide and the later confusion matrix.

*Why it matters:* Significant group differences do not imply that every song fits one acoustically isolated box.

*Transition:* “To test whether the groups differ at all, I used a statistical test.”

*Potential judge questions:*
- *Q:* Are these the learned classifier boundaries? *A:* No. Both panels are an analogy; the measured distributions and test predictions appear on other slides.
- *Q:* Does genre overlap mean labels are meaningless? *A:* No. Labels are useful summaries, but real songs often share traits across styles.

`;
const kruskal=`== Slide 14 — When I used Kruskal–Wallis (21 s)
*Main message:* Before modeling, a rank-based test checked whether genre distributions differed for each feature.

*Speaker notes:* “After extracting the features, I used Kruskal–Wallis on the training data. For each feature, it ranks values and asks whether at least one genre distribution differs. I chose one clip per artist so prolific artists did not dominate, then corrected the 41 tests together.”

*Technical explanation:* Kruskal–Wallis is an omnibus rank test across the eight genre groups. Its null hypothesis is that the groups have the same distribution, under the test assumptions. A small adjusted q-value gives evidence of a difference somewhere among groups. It does not identify the differing pair, prove that medians alone differ, or estimate classification accuracy.

*Methodology:* Code in src/analyze_genres.py uses only training data. A fixed seed selects one clip per training artist, yielding 1,886 observations. The code runs scipy.stats.kruskal separately for 41 features and applies Benjamini–Hochberg correction across the 41 p-values. The next slide reports that all 41 adjusted q-values are below 0.05. Artist-level and recording dependencies remain a limitation.

*Why it matters:* This is the formal check supporting the claim that measurable audio distributions vary by genre; the held-out classifier test answers a separate question.

*Transition:* “Here is what those tests found.”

*Potential judge questions:*
- *Q:* Why Kruskal–Wallis? *A:* It compares several groups using ranks and does not require the feature values to follow a normal distribution.
- *Q:* Why one clip per artist? *A:* To reduce dependence and keep prolific artists from dominating the formal test.
- *Q:* Why adjust p-values? *A:* We tested 41 features. Benjamini–Hochberg limits the expected proportion of false discoveries among the features declared significant.
- *Q:* Does 41 out of 41 mean perfect classification? *A:* No. Distributions can differ significantly while overlapping too much to classify each song correctly.

`;
sections.splice(12,0,border,kruskal);
if(sections.length!==25)throw new Error('New section count is not 25');
const rebuilt=sections.map((s,i)=>s.replace(/^== Slide \d+ —/,`== Slide ${i+1} —`)).join('');
const seconds=[...rebuilt.matchAll(/^== Slide \d+ — [^\n]*\((\d+) s\)/gm)].reduce((a,m)=>a+Number(m[1]),0);
if(seconds!==587)throw new Error(`Expected 587 seconds, got ${seconds}`);
await fs.writeFile(out,header+rebuilt+suffix,'utf8');
console.log(JSON.stringify({out,slides:sections.length,seconds}));
