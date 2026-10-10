import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..','..');
const folder=path.join(root,'presentation');
const oldText=await fs.readFile(path.join(folder,'Signals of Genres - GLANCE Slide Guide.md'),'utf8');
const output=path.join(folder,'Signals of Genres - GLANCE Visual Edition Guide.md');
const start=oldText.indexOf('## Slide 1 —');
const end=oldText.indexOf('## Verified figures used');
const matches=[...oldText.slice(start,end).matchAll(/^## Slide (\d+) — /gm)];
if(matches.length!==17)throw new Error(`Expected 17 old sections, got ${matches.length}`);
const oldBlocks=matches.map((m,i)=>oldText.slice(start+m.index,start+(matches[i+1]?.index??(end-start))));
const old=(n,number,time)=>oldBlocks[n-1].replace(/^## Slide \d+ — ([^\n]*?) \(\d+ sec\)/,(_,title)=>`## Slide ${number} — ${title} (${time??Number((oldBlocks[n-1].match(/\((\d+) sec\)/)||[])[1])} sec)`);
const section=(number,title,time,on,visual,speaker,transition)=>`## Slide ${number} — ${title} (${time} sec)\n\n**Exact on-slide text**\n\n${on.map(x=>`- ${x}`).join('\n')}\n\n**Visual:** ${visual}\n\n**Speaker notes:** ${speaker}\n\n**Transition:** ${transition}\n\n`;
const screenshotWave=`C:/Users/Robben's Laptop/OneDrive/Pictures/Screenshots/Screenshot 2026-10-09 124410.png`;
const screenshotFeatures=`C:/Users/Robben's Laptop/OneDrive/Pictures/Screenshots/Screenshot 2026-10-09 124400.png`;
const photo=path.join(folder,'assets','web','hand-on-ear.jpg');
const sections=[old(1,1,10),old(2,2,30),
 section(3,'Our ears decide first',20,['We hear','instruments','texture','pulse'],`Web photo: ${photo}. JoanDragonfly, Wikimedia Commons, CC BY-SA 2.0; cropped.`,
 'We heard the difference before measuring anything. Our ears combine instruments, texture and pulse at once. This quick judgement begins the project.','Now look at the two sounds as waveforms.'),
 old(3,4,20),
 section(5,'A computer receives a waveform',20,['A = Last Nite','B = Midnight City',"It does not hear 'guitar' or 'synth'.",'Where is the difference hiding?'],`Illustrative waveform collage cropped from your screenshot: ${screenshotWave}.`,
 'Reveal the song names. A computer receives changing amplitude values, without a label saying guitar or synthesizer. The collage illustrates waveform shapes; it is not a project result.','That question became the study purpose.'),
 old(5,6),old(6,7),
 section(8,'Four examples of 41 sound clues',35,['RMS — strength','Centroid — brightness','Tempo — pulse','MFCCs — tone colour','Also measured: spectral spread, zero-crossing and chroma.'],`Four cropped example charts from your screenshot: ${screenshotFeatures}.`,
 'RMS tracks signal strength, centroid roughly describes brightness, tempo estimates pulse and MFCCs summarize tone colour. These are examples. The full 41 also include bandwidth, rolloff, flatness, zero-crossing and pooled chroma: one tempo, fourteen summaries of seven measurements, and twenty-six MFCC summaries.','Now introduce the music library and the fair split.'),
 ...Array.from({length:10},(_,i)=>old(i+8,i+9))];
if(sections.length!==18)throw new Error(`Expected 18 sections, got ${sections.length}`);
const intro=oldText.slice(0,start).replace('Signals of Genres - GLANCE Refined.pptx','Signals of Genres - GLANCE Visual Edition.pptx').replace("Slide 2's 40-second allowance","Slide 2's 30-second allowance");
const tail=oldText.slice(end).replace('17 visible presentation slides','18 visible presentation slides').replace('move to Slide 3.','move to Slide 3, then to the waveform quiz on Slide 4.');
const sources=`\n## Added image sources\n\n- [Hand on ear.jpg](https://commons.wikimedia.org/wiki/File:Hand_on_ear.jpg), JoanDragonfly, CC BY-SA 2.0. Cropped on Slide 3. Local copy: ${photo}\n- User-supplied waveform screenshot, ${screenshotWave}, cropped on Slide 5. It is illustrative, not a project result.\n- User-supplied feature screenshot, ${screenshotFeatures}, cropped on Slide 8.\n`;
await fs.writeFile(output,intro+sections.join('')+tail+sources,'utf8');
console.log(output,sections.length);
