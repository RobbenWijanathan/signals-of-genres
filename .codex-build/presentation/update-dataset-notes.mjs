import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url));
const root=path.resolve(here,'..','..');
const src=path.join(root,'presentation','Statistically What Makes Music Genres Different - Speaker Notes.typ');
const out=path.join(root,'presentation','Statistically What Makes Music Genres Different - Speaker Notes - Dataset Slide.typ');
let body=await fs.readFile(src,'utf8');
body=body.replace('The 22 visible slides are planned for about *9 minutes 8 seconds*','The 23 visible slides are planned for about *9 minutes 33 seconds*');
body=body.replace('*Transition:* “To answer that, sound first had to become a data row.”','*Transition:* “I began with a public music collection called FMA Small.”');
body=body.replace(/^== Slide (\d+) —/gm,(_,n)=>`== Slide ${Number(n)>=7?Number(n)+1:Number(n)} —`);
const section=`== Slide 7 — The music library: FMA Small (25 s)
*Main message:* The project starts with 8,000 labelled short music clips.

*Speaker notes:* “I used FMA Small, a public music collection with 8,000 short MP3 clips. There are eight genre labels, with 1,000 clips in each. The dataset also provides track details such as title, artist, genre, and an official split. I used the audio to extract my own 41 sound measurements. Six clips could not be processed, so the analysis you will see uses 7,994 rows. The source link is on the slide.”

*Technical explanation:* FMA Small is a subset of the Free Music Archive dataset. Its audio archive contains 8,000 MP3 excerpts of about 30 seconds, balanced across Electronic, Experimental, Folk, Hip-Hop, Instrumental, International, Pop and Rock. The separate metadata archive contains track records including title, artist, genre and the official data subset/split. The FMA archive also distributes precomputed features, but this project extracted its own 41-feature table from the audio.

*Methodology:* The source archive has 8,000 clips; this project successfully processed 7,994. Six audio files failed extraction and were excluded. The displayed 1,000-per-genre balance describes the original FMA Small subset, before those six failures. Source: https://github.com/mdeff/fma#data and outputs/genre_study/report.md.

*Why it matters:* The judges can see the source, sample size, labels, and what the model actually received as input.

*Transition:* “Now, what happens when one of those clips becomes a row of numbers?”

*Potential judge questions:*
- *Q:* Why does a later slide say 7,994 instead of 8,000? *A:* FMA Small originally has 8,000 clips. Six could not be processed, leaving 7,994 extracted feature rows.
- *Q:* Did FMA supply your 41 features? *A:* No. The project computed those 41 sound measurements from the MP3 audio. FMA supplied the clips, metadata and genre labels.
- *Q:* Was the dataset balanced? *A:* The original FMA Small subset has 1,000 clips per genre. The extracted set is almost balanced after six failures.

`;
body=body.replace('== Slide 8 — How a clip becomes a data row',section+'== Slide 8 — How a clip becomes a data row');
if((body.match(/^== Slide \d+ —/gm)||[]).length!==23)throw new Error('Expected 23 slide sections');
await fs.writeFile(out,body,'utf8');
console.log(out);
