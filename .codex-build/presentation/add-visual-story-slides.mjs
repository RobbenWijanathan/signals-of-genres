import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FileBlob, PresentationFile } from 'file:///C:/Users/Robben%27s%20Laptop/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs';

const here=path.dirname(fileURLToPath(import.meta.url));
const root=path.resolve(here,'..','..');
const presentationDir=path.join(root,'presentation');
const source=path.join(presentationDir,'Signals of Genres - GLANCE Refined.draft.pptx');
const output=path.join(presentationDir,'Signals of Genres - GLANCE Visual Edition.pptx');
const guidePath=path.join(presentationDir,'Signals of Genres - GLANCE Visual Edition Guide.md');
const preview=path.join(here,'visual-edition-preview');
const photoPath=path.join(presentationDir,'assets','web','hand-on-ear.jpg');
const waveformScreenshot=`C:/Users/Robben's Laptop/OneDrive/Pictures/Screenshots/Screenshot 2026-10-09 124410.png`;
const clueScreenshot=`C:/Users/Robben's Laptop/OneDrive/Pictures/Screenshots/Screenshot 2026-10-09 124400.png`;
const C={paper:'#F7F4EC',white:'#FFFDF8',ink:'#191919',muted:'#525A58',teal:'#1C8B8F',tealLight:'#D8EFEA',coral:'#D45942',coralLight:'#F4D8D1',gold:'#C08C2D',goldLight:'#F3E7BF',blue:'#446B8F',blueLight:'#DCE6F0',lilacLight:'#E9DCE7',magenta:'#C31989',purple:'#48298A',red:'#D62B3C'};
const HEAD='Chakra Petch Medium',BODY='Fira Code';

function shape(s,geometry,x,y,w,h,fill='none',line='none',lw=0){return s.shapes.add({geometry,position:{left:x,top:y,width:w,height:h},fill,line:{style:'solid',fill:line,width:lw}})}
function txt(s,str,x,y,w,h,o={}){const z=shape(s,'textbox',x,y,w,h);z.text=str;z.text.style={fontSize:o.size??18,bold:o.bold??false,color:o.color??C.ink,typeface:o.font??BODY,alignment:o.align??'left',verticalAlignment:o.valign??'top',autoFit:'shrinkText',wrap:'square',insets:0};return z}
function panel(s,x,y,w,h,fill=C.white){return shape(s,'rect',x,y,w,h,fill,C.ink,1.1)}
function accent(s){shape(s,'rect',42,99,58,5,C.purple);shape(s,'rect',100,99,49,5,C.magenta);shape(s,'rect',149,99,28,5,C.red)}
function reset(s){s.shapes.deleteAll();for(const image of [...s.images.items])s.images.deleteById(image.id);shape(s,'rect',0,0,960,540,C.paper,C.ink,1.3);shape(s,'line',9,30,942,0,'none',C.ink,1);shape(s,'rect',16,10,18,18,'none',C.ink,1);txt(s,'x',17,9,16,18,{size:10,bold:true,font:HEAD,align:'center',valign:'middle'});txt(s,'?',925,8,20,20,{size:12,bold:true,font:HEAD,align:'center',valign:'middle'})}
function head(s,n,title){txt(s,String(n).padStart(2,'0'),42,48,44,30,{size:19,bold:true,font:HEAD,valign:'middle'});txt(s,title,92,43,790,42,{size:28,bold:true,font:HEAD,valign:'middle'});shape(s,'line',42,94,876,0,'none',C.ink,1);accent(s)}
function footer(s,n){txt(s,`${String(n).padStart(2,'0')} / 18`,851,503,68,15,{size:9,color:C.muted,align:'right'})}
function image(s,bytes,type,alt,x,y,w,h,crop){return s.images.add({blob:bytes,contentType:type,alt,fit:crop?'cover':'cover',...(crop?{crop}:{}),position:{left:x,top:y,width:w,height:h}})}
function crop(x1,y1,x2,y2,width,height){return {left:x1/width,top:y1/height,right:(width-x2)/width,bottom:(height-y2)/height}}
function notes(s,time,say,next){s.speakerNotes.text=`Approx. ${time} seconds\n\nSAY\n${say}\n\nTRANSITION\n${next}`;s.speakerNotes.setVisible(true)}
function deleteNumberAndFooter(s){
 for(const item of [...s.shapes.items]){const p=item.position||{};if((p.left>=40&&p.left<=45&&p.top>=45&&p.top<=50&&p.width<=50&&p.height<=35)||(p.left>=845&&p.top>=498&&p.width<=80&&p.height<=20))item.delete()}
}

const photo=new Uint8Array(await fs.readFile(photoPath));
const waveformImage=new Uint8Array(await fs.readFile(waveformScreenshot));
const clueImage=new Uint8Array(await fs.readFile(clueScreenshot));
const deck=await PresentationFile.importPptx(await FileBlob.load(source));
if(deck.slides.items.length!==58)throw new Error(`Expected 58 slides, found ${deck.slides.items.length}`);
const ear=deck.slides.items[1].duplicate();
ear.moveTo(2);
const slides=deck.slides.items;
const earIndex=slides.findIndex(s=>s.id===ear.id);
if(earIndex!==2)throw new Error(`Ear slide moved to index ${earIndex}, expected 2`);
if(slides.length!==59)throw new Error(`Expected 59 slides, found ${slides.length}`);
for(let i=0;i<slides.length;i++)slides[i].hidden=i>=18;

// New slide 3: hearing comes before measurement.
{
 const s=slides[2];reset(s);head(s,3,'Our ears decide first');panel(s,43,126,604,334,C.white);image(s,photo,'image/jpeg','Person cupping one ear to listen closely',50,133,590,320);txt(s,'WE HEAR',680,158,210,44,{size:28,bold:true,font:HEAD,align:'center'});txt(s,'instruments',681,234,210,29,{size:19,align:'center'});txt(s,'texture',681,296,210,29,{size:19,align:'center'});txt(s,'pulse',681,358,210,29,{size:19,align:'center'});txt(s,'JoanDragonfly / Wikimedia Commons / CC BY-SA 2.0 (cropped)',46,469,585,17,{size:8.5,color:C.muted});notes(s,20,'We heard the difference before measuring anything. Our ears combine several cues at once: instruments, texture and pulse. That quick judgment is the starting point of the project, not a feature calculation. Photo by JoanDragonfly via Wikimedia Commons, CC BY-SA 2.0, cropped for this slide.','Now look at the two sounds as waveforms.');
}

// Slide 5: the user-requested computer view, with the opening reveal.
{
 const s=slides[4];reset(s);head(s,5,'A computer receives a waveform');txt(s,'A = Last Nite\nB = Midnight City',60,151,360,80,{size:24,bold:true,font:HEAD,valign:'middle'});txt(s,"It does not hear\n'guitar' or 'synth'.",60,258,359,80,{size:28,bold:true,font:HEAD,valign:'middle'});txt(s,'Where is the difference hiding?',60,400,366,55,{size:19,bold:true,font:HEAD,color:C.purple,valign:'middle'});panel(s,469,131,446,329,C.white);image(s,waveformImage,'image/png','Illustrative waveform shapes from the supplied slide screenshot',476,138,432,315,crop(682,179,1480,563,1487,566));notes(s,20,'A was The Strokes and B was M83. A computer receives changing amplitude values; the waveform does not come with a guitar or synthesizer label. The visual on the right is an illustration from your supplied slide, not a plot of the research dataset. We need measurements that reveal clues beyond the overall shape.','That is exactly the purpose of this study.');
}

// Slide 8: four visual examples from the 41 measured features.
{
 const s=slides[7];reset(s);head(s,8,'Four examples of 41 sound clues');const cards=[
  {x:43,name:'RMS',meaning:'STRENGTH',fill:C.coralLight,box:[82,265,330,530]},
  {x:267,name:'CENTROID',meaning:'BRIGHTNESS',fill:C.goldLight,box:[435,273,705,542]},
  {x:491,name:'TEMPO',meaning:'PULSE',fill:C.tealLight,box:[805,272,1070,541]},
  {x:715,name:'MFCCs',meaning:'TONE COLOUR',fill:C.blueLight,box:[1160,272,1426,541]}
 ];
 for(const card of cards){panel(s,card.x,137,202,282,card.fill);txt(s,card.name,card.x+7,153,188,33,{size:21,bold:true,font:HEAD,align:'center'});shape(s,'line',card.x+20,190,162,0,'none',C.ink,.8);image(s,clueImage,'image/png',`${card.name} example from supplied slide screenshot`,card.x+17,202,168,180,crop(...card.box,1505,802));txt(s,card.meaning,card.x+5,389,192,23,{size:12.5,bold:true,font:HEAD,align:'center'})}
 txt(s,'Also measured: spectral spread, zero-crossing and chroma.',126,451,708,31,{size:15,bold:true,font:HEAD,align:'center'});notes(s,35,'These four images make the main ideas visible. RMS tracks signal strength; spectral centroid is a rough brightness dial; tempo estimates pulse; MFCCs summarize tone colour or timbre. They are examples, not the full list. The 41 features also include spectral bandwidth, rolloff, flatness, zero-crossing rate and pooled chroma. Specifically: one tempo value, fourteen summaries of seven changing measurements, and twenty-six MFCC summaries. The four chart images come from your supplied slide screenshot.','Now let us see which music clips went into the comparison.');
}

// Adjust the timing notes around the new beat.
slides[0].speakerNotes.text=slides[0].speakerNotes.text.replace(/^Approx\. 15 seconds/,'Approx. 10 seconds');
slides[1].speakerNotes.text=slides[1].speakerNotes.text.replace(/^Approx\. 40 seconds/,'Approx. 30 seconds').replace(/^Approx\. 35 seconds/,'Approx. 30 seconds');
slides[3].speakerNotes.text=slides[3].speakerNotes.text.replace(/^Approx\. 25 seconds/,'Approx. 20 seconds');

// Update every visible folio and shifted title number while retaining the original design.
for(let i=0;i<18;i++){
 const s=slides[i];
 if(i!==2&&i!==4&&i!==7){deleteNumberAndFooter(s);if(i>0)txt(s,String(i+1).padStart(2,'0'),42,48,44,30,{size:19,bold:true,font:HEAD,valign:'middle'})}
 footer(s,i+1);
}

await fs.mkdir(preview,{recursive:true});
for(let i=0;i<18;i++){const png=await deck.export({slide:slides[i],format:'png',scale:1});await fs.writeFile(path.join(preview,`slide-${String(i+1).padStart(2,'0')}.png`),new Uint8Array(await png.arrayBuffer()))}
await (await PresentationFile.exportPptx(deck)).save(output);

// Keep the per-slide guide aligned with the revised order and speaking time.
const oldGuide=await fs.readFile(path.join(presentationDir,'Signals of Genres - GLANCE Slide Guide.md'),'utf8');
const start=oldGuide.indexOf('## Slide 1 '),end=oldGuide.indexOf('## Verified figures used');
if(start<0||end<0)throw new Error('Could not parse original slide guide');
const oldBlocks=[...oldGuide.slice(start,end).matchAll(/^## Slide (\d+) — ([^\n]+)\n([\s\S]*?)(?=^## Slide \d+ — |$)/gm)];
if(oldBlocks.length!==17)throw new Error(`Expected 17 guide sections, found ${oldBlocks.length}`);
const section=(n,title,time,on,visual,say,next)=>`## Slide ${n} — ${title} (${time} sec)\n\n**Exact on-slide text**\n\n${on.map(x=>`- ${x}`).join('\n')}\n\n**Visual:** ${visual}\n\n**Speaker notes:** ${say}\n\n**Transition:** ${next}\n\n`;
const oldSection=(oldN,newN,newTime)=>{const b=oldBlocks[oldN-1];return `## Slide ${newN} — ${b[2].replace(/\(\d+ sec\)$/,'('+(newTime??Number((b[2].match(/\((\d+) sec\)$/)||[])[1]))+' sec)')}\n${b[3]}`};
const entries=[];
entries.push(oldSection(1,1,10),oldSection(2,2,30));
entries.push(section(3,'Our ears decide first',20,['We hear','instruments','texture','pulse'],'Web photo: '+photoPath+' (JoanDragonfly, Wikimedia Commons, CC BY-SA 2.0; cropped).','The audience hears several cues before the measurements begin. Point to instruments, texture and pulse.','Now look at the two sounds as waveforms.'));
entries.push(oldSection(3,4,20));
entries.push(section(5,'A computer receives a waveform',20,['A = Last Nite','B = Midnight City',"It does not hear 'guitar' or 'synth'.",'Where is the difference hiding?'],'User-provided waveform illustration cropped from '+waveformScreenshot+'.','Reveal the answer. A waveform shows changing amplitude without instrument labels. The illustration is conceptual, not a project result.','That question became the purpose of the study.'));
entries.push(oldSection(5,6),oldSection(6,7));
entries.push(section(8,'Four examples of 41 sound clues',35,['RMS — strength','Centroid — brightness','Tempo — pulse','MFCCs — tone colour','Also measured: spectral spread, zero-crossing and chroma.'],'Four chart crops from the user-provided screenshot: '+clueScreenshot+'.','Explain the four plain-language examples. Clarify that the full 41 also include bandwidth, rolloff, flatness, ZCR and chroma. The formula is 1 tempo + 14 summaries of seven measurements + 26 MFCC summaries.','Now introduce the data and artist-separated splits.'));
for(let n=8;n<=17;n++)entries.push(oldSection(n,n+1));
let intro=oldGuide.slice(0,start).replace('Signals of Genres - GLANCE Refined.pptx','Signals of Genres - GLANCE Visual Edition.pptx').replace('17 visible','18 visible');
let tail=oldGuide.slice(end).replace('17 visible presentation slides','18 visible presentation slides').replace('41 hidden unused template slides','41 hidden unused template slides').replace('move to Slide 3','move to Slide 3, then to the waveform quiz on Slide 4');
tail+=`\n## Added image sources\n\n- Web photo: [Hand on ear.jpg](https://commons.wikimedia.org/wiki/File:Hand_on_ear.jpg), JoanDragonfly, CC BY-SA 2.0. Cropped in Slide 3. Local copy: ${photoPath}\n- Waveform collage: user-supplied screenshot, ${waveformScreenshot}, cropped in Slide 5. It is illustrative, not a project result.\n- Four feature examples: user-supplied screenshot, ${clueScreenshot}, cropped in Slide 8.\n`;
await fs.writeFile(guidePath,intro+entries.join('')+tail,'utf8');
console.log(JSON.stringify({output,guidePath,preview,visible:18,hidden:41,totalSeconds:570},null,2));
