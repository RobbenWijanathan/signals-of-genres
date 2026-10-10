import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {FileBlob, PresentationFile} from 'file:///C:/Users/Robben%27s%20Laptop/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs';

const here=path.dirname(fileURLToPath(import.meta.url));
const root=path.resolve(here,'..','..');
const presDir=path.join(root,'presentation');
const source=path.join(presDir,'Signals of Genres - GLANCE Visual Edition.pptx');
const output=path.join(presDir,'Statistically What Makes Music Genres Different - GLANCE 2026 Final.pptx');
const preview=path.join(here,'glance-final-preview');
const C={paper:'#F7F4EC',white:'#FFFDF8',ink:'#191919',muted:'#525A58',teal:'#1C8B8F',tealLight:'#D8EFEA',coral:'#D45942',coralLight:'#F4D8D1',gold:'#C08C2D',goldLight:'#F3E7BF',blue:'#446B8F',blueLight:'#DCE6F0',lilac:'#E9DCE7',magenta:'#C31989',purple:'#48298A',red:'#D62B3C'};
const HEAD='Chakra Petch Medium',BODY='Fira Code';
const fig01=new Uint8Array(await fs.readFile(path.join(root,'outputs','genre_study','figures','01_genre_distributions.png')));
const screenshot=new Uint8Array(await fs.readFile('C:/Users/Robben\'s Laptop/OneDrive/Pictures/Screenshots/Screenshot 2026-10-09 124400.png'));

function shape(s,geometry,x,y,w,h,fill='none',line='none',lw=0){return s.shapes.add({geometry,position:{left:x,top:y,width:w,height:h},fill,line:{style:'solid',fill:line,width:lw}})}
function txt(s,str,x,y,w,h,o={}){const z=shape(s,'textbox',x,y,w,h);z.text=str;z.text.style={fontSize:o.size??18,bold:o.bold??false,color:o.color??C.ink,typeface:o.font??BODY,alignment:o.align??'left',verticalAlignment:o.valign??'middle',autoFit:'shrinkText',wrap:'square',insets:0};return z}
function image(s,blob,alt,x,y,w,h,crop){return s.images.add({blob,contentType:'image/png',alt,fit:'cover',...(crop?{crop}:{}),position:{left:x,top:y,width:w,height:h}})}
function crop(x1,y1,x2,y2,w,h){return {left:x1/w,top:y1/h,right:(w-x2)/w,bottom:(h-y2)/h}}
function reset(s){s.shapes.deleteAll();for(const im of [...s.images.items])s.images.deleteById(im.id);shape(s,'rect',0,0,960,540,C.paper,C.ink,1.3);shape(s,'line',9,30,942,0,'none',C.ink,1);shape(s,'rect',16,10,18,18,'none',C.ink,1);txt(s,'x',17,9,16,18,{size:10,bold:true,font:HEAD,align:'center'});txt(s,'?',925,8,20,20,{size:12,bold:true,font:HEAD,align:'center'})}
function head(s,title){txt(s,title,92,43,795,43,{size:28,bold:true,font:HEAD});shape(s,'line',42,94,876,0,'none',C.ink,1);shape(s,'rect',42,100,58,5,C.purple);shape(s,'rect',100,100,49,5,C.magenta);shape(s,'rect',149,100,28,5,C.red)}
function note(s,t,say,next,source=''){s.speakerNotes.text=`Approx. ${t} seconds\n\nSAY\n${say}\n\nTRANSITION\n${next}${source?`\n\nSOURCE\n${source}`:''}`;s.speakerNotes.setVisible(true)}
function panel(s,x,y,w,h,fill=C.white){return shape(s,'rect',x,y,w,h,fill,C.ink,1)}
function existingText(s,x,y){return s.shapes.items.find(z=>Math.abs((z.position?.left??-100)-x)<1.5&&Math.abs((z.position?.top??-100)-y)<1.5)}

const deck=await PresentationFile.importPptx(await FileBlob.load(source));
if(deck.slides.items.length!==59)throw new Error(`Expected 59 source slides, found ${deck.slides.items.length}`);
const old=deck.slides.items.slice(0,18);
const make=()=>{const s=old[5].duplicate();reset(s);return s};
const transform=make(), ml=make(), apps=make(), limits=make(), thanks=make();

// Cover: change only its text, retaining the supplied waveform and retro frame.
{
 const s=old[0], title=existingText(s,58,111), sub=existingText(s,61,259);
 if(!title||!sub)throw new Error('Could not locate cover text');
 title.text='Statistically,\nWhat Makes Music\nGenres Different?';
 title.position={left:58,top:106,width:515,height:180};
 title.text.style={fontSize:39,bold:true,color:C.ink,typeface:HEAD,alignment:'left',verticalAlignment:'middle',autoFit:'shrinkText',wrap:'square',insets:0};
 sub.text='SIGNALS OF GENRES';sub.position={left:61,top:291,width:460,height:31};
 sub.text.style={fontSize:18,bold:true,color:C.purple,typeface:BODY,alignment:'left',verticalAlignment:'middle',autoFit:'shrinkText',wrap:'none',insets:0};
 note(s,8,'This study asks what we can measure in sound that helps explain the difference between music genres. I will start with two songs, then follow the sound into the data.','First, listen.');
}

// Replace the four-example visual with all six families used in the analysis.
{
 const s=old[7];reset(s);head(s,'Six kinds of sound clue');
 const cards=[
  {x:42,y:127,name:'RMS',word:'STRENGTH',fill:C.coralLight,src:'shot',box:[82,265,330,530]},
  {x:347,y:127,name:'Spectral shape',word:'FREQUENCIES',fill:C.goldLight,src:'shot',box:[435,273,705,542]},
  {x:652,y:127,name:'Tempo',word:'PULSE',fill:C.tealLight,src:'shot',box:[805,272,1070,541]},
  {x:42,y:302,name:'Zero-crossing',word:'CHANGES',fill:C.blueLight,src:'fig',box:[250,1910,1280,2470]},
  {x:347,y:302,name:'Chroma',word:'PITCH',fill:C.lilac,src:'chroma'},
  {x:652,y:302,name:'MFCCs',word:'TEXTURE',fill:C.coralLight,src:'shot',box:[1160,272,1426,541]}
 ];
 for(const c of cards){
   panel(s,c.x,c.y,267,156,c.fill);
   txt(s,c.name,c.x+9,c.y+7,249,29,{size:18.5,bold:true,font:HEAD,align:'center'});
   txt(s,c.word,c.x+12,c.y+123,243,25,{size:12.5,bold:true,font:HEAD,align:'center'});
   if(c.src==='shot')image(s,screenshot,`${c.name} visual cropped from user-provided slide`,c.x+16,c.y+40,235,77,crop(...c.box,1505,802));
   if(c.src==='fig')image(s,fig01,'Training-set zero-crossing rate distribution by genre',c.x+16,c.y+40,235,77,crop(...c.box,4118,2835));
   if(c.src==='chroma'){
     const labels=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
     labels.forEach((label,i)=>{const xx=c.x+19+i*19.2;shape(s,'rect',xx,c.y+53,17,52,i%3===0?C.purple:(i%3===1?C.magenta:C.teal));txt(s,label,xx,c.y+106,17,12,{size:8,bold:true,font:HEAD,align:'center'});});
     txt(s,'12 pitch classes (diagram)',c.x+19,c.y+39,228,15,{size:9,color:C.muted,align:'center'});
   }
 }
 note(s,32,'The model used six feature families. RMS summarizes signal amplitude. Spectral shape covers centroid, bandwidth, rolloff and flatness: clues about where energy sits among frequencies. Tempo estimates beats per minute. Zero-crossing counts sign changes in the waveform. Chroma groups energy by twelve pitch classes, then this project pools the chromagram into two values. MFCCs summarize spectral shape and timbre. The pictures are illustrations, except the zero-crossing panel, which is from the project training data. The chroma tile is a diagram, not a measured value.','Those measurements become one row per clip.','User-supplied feature screenshot; outputs/genre_study/figures/01_genre_distributions.png.');
}

// New data transformation slide. The numerical row is actual project output, not invented.
{
 const s=transform;head(s,'How a clip becomes a data row');
 const steps=[['RAW AUDIO',C.coralLight],['FEATURE\nEXTRACTION',C.goldLight],['STRUCTURED\nDATASET',C.tealLight],['ML MODEL',C.blueLight],['GENRE\nPREDICTION',C.lilac]];
 steps.forEach(([label,fill],i)=>{const x=43+i*182;panel(s,x,126,153,48,fill);txt(s,label,x+4,135,145,30,{size:15,bold:true,font:HEAD,align:'center'});if(i<4)txt(s,'→',x+153,130,29,36,{size:25,bold:true,font:HEAD,align:'center'});});
 panel(s,43,214,287,231,C.coralLight);txt(s,'BEFORE',63,228,245,29,{size:20,bold:true,font:HEAD});
 txt(s,'30-second audio clip',63,277,246,31,{size:19,bold:true,font:HEAD});
 txt(s,'22,050 samples per second\nWaveform: changing amplitude',63,328,246,66,{size:13.5});
 panel(s,368,214,549,231,C.tealLight);txt(s,'AFTER  /  ONE ROW WITH 41 INPUTS',389,228,503,27,{size:19,bold:true,font:HEAD});
 const rows=[['Tempo','161.5 BPM'],['RMS mean','0.145 amplitude'],['Centroid mean','3,057 Hz'],['ZCR mean','0.164 fraction']];
 rows.forEach(([k,v],i)=>{const yy=268+i*36;txt(s,k,391,yy,245,29,{size:15});txt(s,v,655,yy,232,29,{size:15,bold:true,align:'right'});if(i<3)shape(s,'line',389,yy+32,503,0,'none','#A7AAA3',.7)});
 txt(s,'Actual extracted row: FMA track 2. Audio box is a diagram.',43,463,780,19,{size:11,color:C.muted});
 note(s,35,'For every FMA clip, the code loads up to thirty seconds as mono audio sampled at 22,050 samples per second. It calculates descriptors over the sound, then summarizes most of them by their mean and variation. One row now has 41 numerical inputs instead of a stream of raw samples. The four numbers shown are real values from FMA track 2: tempo 161.5 BPM, RMS 0.145, centroid 3,057 Hz and zero-crossing rate 0.164. The model uses the full row to choose among eight labels. The box on the left is only a diagram of the audio input.','What are those 41 numbers describing?','src/extract_features.py; outputs/features.csv, track_id 2.');
}

// Machine learning problem, immediately before the original model-selection slide.
{
 const s=ml;head(s,'The machine-learning task');
 txt(s,'SUPERVISED CLASSIFICATION',53,122,852,39,{size:22,bold:true,font:HEAD,color:C.purple,align:'center'});
 panel(s,53,186,269,91,C.coralLight);txt(s,'41 sound numbers',66,202,242,50,{size:23,bold:true,font:HEAD,align:'center'});
 txt(s,'→',332,205,48,47,{size:36,bold:true,font:HEAD,align:'center'});
 panel(s,380,186,200,91,C.goldLight);txt(s,'Learn from\nlabelled clips',392,198,175,59,{size:19,bold:true,font:HEAD,align:'center'});
 txt(s,'→',590,205,48,47,{size:36,bold:true,font:HEAD,align:'center'});
 panel(s,638,186,269,91,C.tealLight);txt(s,'1 of 8 genres',650,202,243,50,{size:23,bold:true,font:HEAD,align:'center'});
 const models=[['Logistic','STRAIGHT'],['RBF SVM','CURVED'],['Extra Trees','VOTES'],['Boosting','CORRECTS']];
 models.forEach(([n,w],i)=>{const x=52+i*221;panel(s,x,323,194,111,i===2?C.tealLight:C.white);txt(s,n,x+8,338,177,30,{size:17,bold:true,font:HEAD,align:'center'});txt(s,w,x+8,387,177,26,{size:12.5,bold:true,font:HEAD,color:i===2?C.teal:C.muted,align:'center'});});
 txt(s,'Eight fixed candidate settings; validation chooses one.',52,460,855,27,{size:15,color:C.muted,align:'center'});
 note(s,32,'This is supervised, multiclass classification: each training row already has one of eight genre labels. The model learns how 41 inputs relate to those labels and predicts one label for a new row. I compared four model families across eight fixed settings. Logistic regression finds relatively simple boundaries. An RBF SVM can bend boundaries. Extra Trees combines votes from many randomized decision trees. Histogram gradient boosting builds trees in sequence to improve mistakes. A majority-label baseline checks whether a model beats a trivial rule. Validation selects one model before the final test.','The validation results show which candidate I selected.','src/analyze_genres.py, make_models and classification protocol.');
}

// Applications are potential uses, not tested deployments.
{
 const s=apps;head(s,'Why these clues could matter');
 txt(s,'POTENTIAL USES',48,127,850,31,{size:18,bold:true,font:HEAD,color:C.purple});
 const uses=[['Auto-tag a catalog','GENRE LABELS',C.coralLight],['Organize playlists','BROWSE',C.goldLight],['Improve discovery','SEARCH',C.tealLight]];
 uses.forEach(([label,tag,fill],i)=>{const x=48+i*298;panel(s,x,188,265,170,fill);txt(s,tag,x+17,206,230,24,{size:13,bold:true,font:HEAD,color:C.muted,align:'center'});txt(s,label,x+19,258,227,63,{size:22,bold:true,font:HEAD,align:'center'});});
 txt(s,'This study tested genre recognition, not a deployed recommendation system.',49,401,862,55,{size:17,bold:true,font:HEAD,align:'center'});
 note(s,25,'These results could help catalog teams add preliminary genre tags and help listeners browse large collections. Similar audio descriptors can also support playlist organization and music search. But I tested only whether signal summaries could classify eight genre labels in this dataset. I did not build or evaluate a recommendation system, playlist product or production tagging service. Given the 42.25 percent test accuracy, a real system would need human review and evaluation on its own catalog.','Before ending, let us return to the two songs.','Project objective and measured result: outputs/genre_study/report.md.');
}

// Preserve the existing closing loop; add separate limitations and Q&A.
{
 const s=old[17];note(s,30,'At the start, we heard that the songs were different before we could explain why. Looking deeper into the signal made some differences measurable. Yet the genres overlap, and no single feature defines them. The model captured part of a pattern rather than a rule for every song. Genre is a pattern hidden inside the signal.','The limitations show how far that finding can travel.');
}
{
 const s=limits;head(s,'Limitations');
 const items=[
  ['ONE MUSIC LIBRARY','FMA Small; a different catalog needs a fresh test'],
  ['BROAD LABELS','Genres overlap and can be subjective'],
  ['SHORT SUMMARIES','Up to 30 seconds; song structure is lost'],
  ['TEST GAP','Macro F1 fell from 0.500 to 0.420']
 ];
 items.forEach(([k,v],i)=>{const y=136+i*84;shape(s,'line',55,y+75,847,0,'none',C.ink,.7);txt(s,k,57,y,237,59,{size:17,bold:true,font:HEAD,color:[C.purple,C.magenta,C.teal,C.coral][i]});txt(s,v,310,y,583,59,{size:17,bold:true,font:HEAD});});
 note(s,21,'Four limits matter. FMA Small is one music library, so this test does not establish performance on other catalogs. The eight broad genre labels overlap and sometimes depend on human judgment. Summarizing thirty seconds into global averages loses when and how events happen in a song. Finally, macro F1 dropped from 0.500 on validation to 0.420 on the artist-disjoint test. That gap limits claims of generalization. Recording and production characteristics could also contribute; this study cannot separate every source of signal.','Thank you. I welcome questions.','outputs/genre_study/report.md; outputs/genre_study/results.json.');
}
{
 const s=thanks;head(s,'Thank you!');
 txt(s,'Questions & Answers',68,191,824,107,{size:48,bold:true,font:HEAD,align:'center',color:C.purple});
 shape(s,'line',85,357,790,0,'none',C.ink,1);
 const gh=txt(s,'GitHub Repository ↗',58,425,425,29,{size:16,bold:true,font:BODY,color:C.blue});
 const inf=txt(s,'Original Infographic ↗',58,461,485,29,{size:16,bold:true,font:BODY,color:C.blue});
 gh.text.get('GitHub Repository ↗').link={uri:'https://github.com/RobbenWijanathan/signals-of-genres',isExternal:true};
 inf.text.get('Original Infographic ↗').link={uri:'https://drive.google.com/file/d/13wlr19hOpUT0oMDFaqz6yu6FG3oTjsq6/view?usp=sharing',isExternal:true};
 note(s,8,'Thank you. I am happy to explain the features, the artist-separated test, the limitations or any specific result. The repository and submitted infographic are linked at the bottom left.','Questions and answers.');
}

const order=[old[0],old[1],old[2],old[3],old[4],old[5],transform,old[7],old[8],old[9],old[10],old[11],ml,old[12],old[13],old[14],old[15],old[16],apps,old[17],limits,thanks];
for(let i=0;i<order.length;i++)order[i].moveTo(i);
if(deck.slides.items.length!==64)throw new Error('Unexpected total after insertion');
for(let i=0;i<64;i++)deck.slides.items[i].hidden=i>=22;
// Renumber the visible slides without changing their layouts.
for(let i=0;i<22;i++){
 const s=deck.slides.items[i];
 for(const item of [...s.shapes.items]){const p=item.position||{};if((p.left>=40&&p.left<=45&&p.top>=45&&p.top<=50&&p.width<=50&&p.height<=35)||(p.left>=845&&p.top>=498&&p.width<=80&&p.height<=20))item.delete()}
 if(i>0)txt(s,String(i+1).padStart(2,'0'),42,48,44,30,{size:19,bold:true,font:HEAD});
 txt(s,`${String(i+1).padStart(2,'0')} / 22`,851,503,68,15,{size:9,color:C.muted,align:'right'});
}
// Keep PowerPoint's concise presenter notes in the same order and timing as the full Typst notes.
const fullNotes=await fs.readFile(path.join(presDir,'Statistically What Makes Music Genres Different - Speaker Notes.typ'),'utf8');
const sections=[...fullNotes.matchAll(/^== Slide (\d+) — [^\n]*?\((\d+) s\)\n([\s\S]*?)(?=^== Slide \d+ — |^= Q&A preparation)/gm)];
if(sections.length!==22)throw new Error(`Expected 22 Typst sections, found ${sections.length}`);
for(const match of sections){
 const n=Number(match[1]),seconds=Number(match[2]),body=match[3];
 const speech=body.match(/\*Speaker notes:\* ([\s\S]*?)(?=\n\n\*Technical explanation:\*)/)?.[1]?.trim();
 const transition=body.match(/\*Transition:\* ([\s\S]*?)(?=\n\n\*Potential judge questions:\*)/)?.[1]?.trim();
 if(!speech||!transition)throw new Error(`Missing speaking fields for slide ${n}`);
 const s=deck.slides.items[n-1],oldText=s.speakerNotes.text;
 const source=oldText.includes('\n\nSOURCE\n')?`\n\nSOURCE\n${oldText.split('\n\nSOURCE\n')[1]}`:(n===3?'\n\nSOURCE\nJoanDragonfly / Wikimedia Commons / CC BY-SA 2.0.':'');
 s.speakerNotes.text=`Approx. ${seconds} seconds\n\nSAY\n${speech}\n\nTRANSITION\n${transition}${source}`;
 s.speakerNotes.setVisible(true);
}
await fs.mkdir(preview,{recursive:true});
for(const i of [6]){const png=await deck.export({slide:deck.slides.items[i],format:'png',scale:1});await fs.writeFile(path.join(preview,`slide-${String(i+1).padStart(2,'0')}.png`),new Uint8Array(await png.arrayBuffer()))}
await (await PresentationFile.exportPptx(deck)).save(output);
console.log(JSON.stringify({output,visible:22,hidden:42,total:64,preview}));
