import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { FileBlob, PresentationFile } from 'file:///C:/Users/Robben%27s%20Laptop/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..');
const source = path.join(root, 'presentation', 'Signals of Genres - Story Presentation.pptx');
const draft = path.join(root, 'presentation', 'Signals of Genres - GLANCE Refined.draft.pptx');
const guide = path.join(root, 'presentation', 'Signals of Genres - GLANCE Slide Guide.md');
const preview = path.join(here, 'refined-preview');
const figs = path.join(root, 'outputs', 'genre_study', 'figures');
const waveformData = JSON.parse(await fs.readFile(path.join(here, 'opening-waveforms.json'), 'utf8'));

const C = {paper:'#F7F4EC', white:'#FFFDF8', ink:'#191919', muted:'#525A58', teal:'#1C8B8F', tealLight:'#D8EFEA', coral:'#D45942', coralLight:'#F4D8D1', gold:'#C08C2D', goldLight:'#F3E7BF', blue:'#446B8F', blueLight:'#DCE6F0', lilac:'#9A7395', lilacLight:'#E9DCE7', magenta:'#C31989', purple:'#48298A', red:'#D62B3C', lime:'#94B928'};
const HEAD='Chakra Petch Medium', BODY='Fira Code';
const slidesPlan = [
  {title:'Signals of Genres',time:15,on:'Signals of Genres\nCan sound signals reveal music genres?\nRobben Wijanathan',visual:'Original title composition, with a simple audio signal and genre question.',say:'Our ears can tell when songs sound different almost immediately. This project asks whether a small set of measurements from the sound itself can explain some of that difference and help recognize a genre.',next:'Let us hear two songs first.'},
  {title:'First, listen',time:40,on:'The Strokes — Last Nite\nM83 — Midnight City\nDo they sound different?',visual:'Two large song panels linking to the local 10-second audio clips. Keep the waveform hidden until the next slide.',say:'Play the two provided ten-second clips, or roughly six seconds from each if timing is tight. The first sounds like an indie rock band; the second has a more electronic texture. Ask the audience if the difference was obvious. These popular songs are only the opening demonstration; the research data later comes from FMA Small.',next:'Now I will show the sound as a computer first sees it.'},
  {title:'Which waveform is which?',time:25,on:'Which waveform is which?\nA\nB',visual:'Actual 10-second amplitude waveforms calculated from the supplied Strokes and M83 MP3 files, with identical time and amplitude scales.',say:'Here are the actual amplitude waveforms from those exact clips. Give the audience a few seconds to guess. A waveform tracks how air-pressure-like signal values change over time. It does not label the instruments or tell us the genre by itself.',next:'Here is the answer, and the real problem.'},
  {title:'Where is the difference hiding?',time:25,on:'A = Last Nite\nB = Midnight City\nWhere is the difference hiding?',visual:'Reveal cards using the same two waveform colors, with a large central question.',say:'A is The Strokes and B is M83. Even though we just heard a strong difference, these long shapes are hard to read as genre. The useful clues may be in loudness, frequency balance, tone, or rhythm rather than in one glance at the raw wave.',next:'That question became the purpose of this study.'},
  {title:'Purpose',time:30,on:'Find the measurable sound clues that differ across genres.\nTest whether they can recognize a new track.',visual:'Large two-line statement with the infographic’s magenta, purple, and red accent colors.',say:'In simple terms, I wanted to find which measurable properties of an audio signal help explain how genres differ, then test whether those patterns are useful enough to recognize the genre of a track the model has never seen. I used only audio measurements, not lyrics, artist names, or album art.',next:'First, I had to turn a short piece of sound into comparable numbers.'},
  {title:'Turn sound into numbers',time:35,on:'Audio clip\n41 sound measurements\nOne comparable fingerprint',visual:'A signal-to-fingerprint flow. The opening waveform is reused as an illustrative clip; the research clips are up to 30 seconds.',say:'Each research clip is up to thirty seconds long. I measured properties of the signal and summarized them in 41 numbers. Think of this as a compact fingerprint: it preserves useful clues for comparison, but it cannot recreate everything we hear. The 41 are one tempo estimate, fourteen mean-and-variation summaries of seven measurements, and twenty-six summaries of thirteen MFCC coefficients.',next:'What are those clues in everyday language?'},
  {title:'Six kinds of sound clues',time:35,on:'RMS: strength\nSpectral shape: brightness and spread\nZCR: texture\nChroma: pitch colour\nMFCCs: tone colour\nTempo: pulse',visual:'Six compact native labels using the same feature-family terms as the infographic.',say:'RMS is signal strength. Spectral shape describes where frequencies sit and how wide they spread. Zero-crossing rate is a rough texture clue. Chroma summarizes pitch-class balance. MFCCs describe the overall tone colour or timbre. Tempo estimates pulse. These are complementary clues, not six separate genre rules. The full spectral group contains centroid, bandwidth, rolloff and flatness.',next:'I then compared those measurements across a fair set of clips.'},
  {title:'A fair music test',time:35,on:'7,994 clips · 8 genres\n6,394 train · 800 validate · 800 test\nArtists stay in one split',visual:'Large counts and a simple three-part split diagram. A small line notes six unreadable source clips.',say:'The study uses FMA Small: eight broad genre labels and 7,994 clips with successfully extracted features. Six of the 8,000 source clips could not be read. Training teaches the model, validation chooses among candidates, and the final test evaluates the selected one. Artists never cross the splits, so a test artist is new to the model.',next:'What differences appeared in the sound?'},
  {title:'One clue: brightness',time:45,on:'Hip-Hop 2,309 Hz\nInstrumental 1,051 Hz\nTypical spectral centre',visual:`Cropped centroid panel from ${path.join(figs,'01_genre_distributions.png')}, keeping the Hz axis and genre labels.`,say:'Spectral centroid is a rough brightness dial: it tells us where much of the sound’s frequency energy is centered. In the training data, the median is 2,309 hertz for Hip-Hop and 1,051 for Instrumental, a 1,258-hertz gap. But the plotted distributions overlap. This is a difference in typical values, not a rule for every song.',next:'That overlap is crucial to the story.'},
  {title:'Different centres, shared space',time:25,on:'Different typical sounds\nShared space between genres',visual:'A simple overlapping-shape analogy linked to the actual centroid distribution.',say:'Imagine two neighbourhoods with different typical houses. The areas near their boundary may still look alike. Genres behave similarly in these measurements: their centres differ, but many individual clips share the same space. That is why measurable differences do not guarantee easy classification.',next:'I checked whether these patterns held up across artists.'},
  {title:'Are the differences real?',time:35,on:'1,886 artists\n41 of 41 features show differences\nOverlap remains',visual:`Large 41/41 result next to artist-level effect chart ${path.join(figs,'07_artist_level_effects.png')}.`,say:'To keep prolific artists from dominating, the formal comparison used one training clip per artist, 1,886 artists in all. After correcting the 41 statistical tests, all 41 features showed evidence of a difference somewhere across the eight labels. That does not mean every pair of genres differs on every feature, or that any one feature identifies a track. Effect size and overlap still matter.',next:'Next I asked whether the combined clues could recognize a new label.'},
  {title:'Choose the model before the final test',time:30,on:'Extra Trees\n0.500 validation macro F1\nRBF SVM: 0.498',visual:`Validation model chart ${path.join(figs,'04_validation_models.png')}, with the two top candidates emphasized.`,say:'I compared eight fixed candidate models on the validation set. Macro F1 gives each genre equal weight. Extra Trees scored 0.500, just ahead of an RBF SVM at 0.498. That is a tiny lead, so it only explains the model choice for this project. I chose it before opening the final test set.',next:'What did the chosen model depend on most?'},
  {title:'The puzzle test',time:30,on:'Shuffle one group of pieces\nHow much does the score fall?',visual:'Native 2D retro puzzle tiles. One color group is scrambled while a score bar falls.',say:'Imagine the model has completed a puzzle using different groups of pieces: MFCCs, spectral features, chroma, RMS, zero-crossing, and tempo. I temporarily scramble one group and see how much worse it performs. A large drop means this model depended heavily on those pieces. The real calculation shuffles one feature or family and measures the validation score drop.',next:'Here is what happened when I ran that test.'},
  {title:'Which clues mattered most?',time:40,on:'MFCCs: −18.7 points\nSpectral shape: −12.8\nChroma: −8.5',visual:`Feature-family permutation chart ${path.join(figs,'06_model_importance.png')}.`,say:'Shuffling MFCCs lowered validation macro F1 by about 18.7 percentage points. Spectral shape lowered it by 12.8, and chroma by 8.5. RMS, zero-crossing and tempo caused smaller drops. This measures what this trained model used on this validation set. It does not prove these features cause genre, and the drops should not be added together.',next:'After that analysis, the model faced its final exam.'},
  {title:'The final exam',time:45,on:'42.25% accuracy\n338 of 800 new clips correct\n12.5% uniform guessing',visual:'Very large result, with a small comparison to equal random guessing and macro F1 0.420.',say:'On 800 held-out clips from unseen artists, the selected model got 338 right: 42.25 percent accuracy and 0.420 macro F1. Equal random guessing across eight balanced genres would average 12.5 percent accuracy. So the signal carries useful genre information. But the model still misses more tracks than it gets right; it is not a definitive genre judge.',next:'The errors show where these labels overlap most.'},
  {title:'Where the model struggles',time:40,on:'Hip-Hop recall: 67%\nExperimental: 19% · Folk: 25%\nInstrumental → Folk: 31 of 100\nLimit: short summaries miss structure and context',visual:`Held-out confusion matrix ${path.join(figs,'05_test_confusion.png')}, with the Instrumental-to-Folk cell highlighted.`,say:'The matrix shows the true genre by row and the model’s guess by column. Hip-Hop was recognized most often, 67 percent. Experimental and Folk were much harder, at 19 and 25 percent recall. The largest one-way mix-up was Instrumental classified as Folk in 31 of 100 clips. These thirty-second summaries lose song structure, lyrics and context; the broad labels overlap, and another music collection needs a new test. I would add rhythm and structure features next, then test on new artists again.',next:'Let us return to the two songs we heard at the start.'},
  {title:'The difference was there all along',time:40,on:'We heard the difference first.\nSignals made part of it measurable.\nGenre is a pattern hidden inside the signal.',visual:'The two real waveforms return, now identified, with a single closing line and the infographic accent.',say:'At the start, we heard that the songs were different before we could explain why. Looking deeper into the signal made some differences measurable. But no single feature defines a genre; genres are overlapping patterns made from several characteristics. In this study the signal was useful, yet incomplete. Genre is not a box around music. It is a pattern hidden inside the signal. Thank you.',next:'Questions.'}
];
const total=slidesPlan.reduce((sum,s)=>sum+s.time,0);
if(total<540||total>570) throw new Error(`Timing is ${total} seconds, expected 9:00–9:30`);

function shape(s,geometry,x,y,w,h,fill='none',line='none',lw=0,name){return s.shapes.add({geometry,...(name?{name}:{}),position:{left:x,top:y,width:w,height:h},fill,line:{style:'solid',fill:line,width:lw}})}
function txt(s,str,x,y,w,h,o={}){const z=shape(s,'textbox',x,y,w,h,o.fill??'none',o.line??'none',o.lw??0);z.text=str;z.text.style={fontSize:o.size??18,bold:o.bold??false,color:o.color??C.ink,typeface:o.font??BODY,alignment:o.align??'left',verticalAlignment:o.valign??'top',autoFit:'shrinkText',wrap:'square',insets:o.insets??0};return z}
function panel(s,x,y,w,h,fill=C.white){return shape(s,'rect',x,y,w,h,fill,C.ink,1.1)}
function accent(s,x=42,y=99,w=135){shape(s,'rect',x,y,w*.43,5,C.purple);shape(s,'rect',x+w*.43,y,w*.36,5,C.magenta);shape(s,'rect',x+w*.79,y,w*.21,5,C.red)}
function reset(s){shape(s,'rect',0,0,960,540,C.paper,C.ink,1.3);shape(s,'line',9,30,942,0,'none',C.ink,1);shape(s,'rect',16,10,18,18,'none',C.ink,1);txt(s,'x',17,9,16,18,{size:10,bold:true,font:HEAD,align:'center',valign:'middle'});txt(s,'?',925,8,20,20,{size:12,bold:true,font:HEAD,align:'center',valign:'middle'})}
function head(s,n,title){txt(s,String(n).padStart(2,'0'),42,48,44,30,{size:19,bold:true,font:HEAD,valign:'middle'});txt(s,title,92,43,790,42,{size:28,bold:true,font:HEAD,valign:'middle'});shape(s,'line',42,94,876,0,'none',C.ink,1);accent(s)}
function foot(s,n){txt(s,`${String(n).padStart(2,'0')} / 17`,851,503,68,15,{size:9,color:C.muted,align:'right'})}
function note(s,p){s.speakerNotes.text=`Approx. ${p.time} seconds\n\nSAY\n${p.say}\n\nTRANSITION\n${p.next}`;s.speakerNotes.setVisible(true)}
function label(s,str,x,y,w,h,fill,size=15){panel(s,x,y,w,h,fill);txt(s,str,x+8,y+3,w-16,h-6,{size,bold:true,font:HEAD,align:'center',valign:'middle'})}
function arrow(s,x,y,w=48,h=42){shape(s,'rightArrow',x,y,w,h,C.ink,C.ink,1)}
function addPng(s,file,alt,x,y,w,h,crop){const bytes=media[file];return s.images.add({blob:bytes,contentType:'image/png',alt,fit:crop?'cover':'contain',...(crop?{crop}:{}),position:{left:x,top:y,width:w,height:h}})}
function plotWave(s,record,x,y,w,h,color){
  const data=waveformData[record], n=data.lower.length, step=w/n, mid=y+h/2, amp=h*.43;
  shape(s,'line',x,mid,w,0,'none','#A7AAA3',.65);
  for(let i=0;i<n;i++){const lo=Math.max(-1,data.lower[i]), hi=Math.min(1,data.upper[i]);shape(s,'line',x+(i+.5)*step,mid-hi*amp,0,Math.max(.5,(hi-lo)*amp),'none',color,1.35)}
  for(let t=0;t<=10;t+=2){const px=x+t/10*w;shape(s,'line',px,y+h-5,0,6,'none',C.muted,.7);txt(s,t===10?'10 s':String(t),px-14,y+h+4,30,14,{size:9,color:C.muted,align:'center'})}
}
function marker(s,text,x,y,color){shape(s,'ellipse',x,y,34,34,color,C.ink,1);txt(s,text,x,y+1,34,32,{size:20,bold:true,font:HEAD,color:C.white,align:'center',valign:'middle'})}
const media={
  distributions:new Uint8Array(await fs.readFile(path.join(figs,'01_genre_distributions.png'))),
  effects:new Uint8Array(await fs.readFile(path.join(figs,'07_artist_level_effects.png'))),
  validation:new Uint8Array(await fs.readFile(path.join(figs,'04_validation_models.png'))),
  importance:new Uint8Array(await fs.readFile(path.join(figs,'06_model_importance.png'))),
  confusion:new Uint8Array(await fs.readFile(path.join(figs,'05_test_confusion.png'))),
};
const deck=await PresentationFile.importPptx(await FileBlob.load(source));
const slides=deck.slides.items;
if(slides.length!==58) throw new Error(`Expected 58 source slides; found ${slides.length}`);
for(let i=0;i<58;i++) slides[i].hidden=i>=17;
for(let i=0;i<17;i++){
  // Clear the visible slide objects before placing the refined content; the
  // unused template slides remain intact and hidden after slide 17.
  slides[i].shapes.deleteAll();
  for(const item of [...slides[i].images.items]) slides[i].images.deleteById(item.id);
  reset(slides[i]);note(slides[i],slidesPlan[i]);
}

// 1. Keep the browser-window frame and the original title concept.
{
 const s=slides[0];accent(s,61,76,145);txt(s,'Signals of\nGenres',58,111,510,143,{size:57,bold:true,font:HEAD});txt(s,'Can sound signals reveal music genres?',61,259,580,48,{size:22,color:C.muted,valign:'middle'});shape(s,'line',61,324,455,0,'none',C.ink,1.2);txt(s,'Robben Wijanathan',61,344,400,34,{size:18,bold:true,font:HEAD});panel(s,604,103,277,292,C.white);txt(s,'SOUND',635,127,215,27,{size:15,bold:true,font:HEAD,align:'center'});plotWave(s,'strokes',627,171,228,101,C.coral);txt(s,'?',683,295,115,60,{size:49,bold:true,font:HEAD,align:'center',valign:'middle'});txt(s,'GENRE',635,374,215,28,{size:15,bold:true,font:HEAD,align:'center'});foot(s,1)
}
// 2. Listening experiment. Real local clips linked from the titles.
{
 const s=slides[1];head(s,2,'First, listen');const songs=[{x:48,title:'The Strokes — Last Nite',genre:'INDIE ROCK',color:C.coral,fill:C.coralLight,file:path.join(root,'presentation','audio','the strokes last night.mp3'),letter:'A'},{x:492,title:'M83 — Midnight City',genre:'ELECTRONIC',color:C.teal,fill:C.tealLight,file:path.join(root,'presentation','audio','m83 midnight city.mp3'),letter:'B'}];
 for(const song of songs){panel(s,song.x,126,420,292,song.fill);marker(s,song.letter,song.x+28,145,song.color);txt(s,'PLAY 5–7 SECONDS',song.x+79,150,295,27,{size:12,bold:true,font:HEAD});const title=txt(s,song.title,song.x+26,216,369,57,{size:23,bold:true,font:HEAD,valign:'middle'});title.text.get(song.title).link={uri:pathToFileURL(song.file).href,isExternal:true};txt(s,song.genre,song.x+28,280,360,24,{size:12,bold:true,color:song.color});txt(s,'Listen before looking at the sound.',song.x+28,335,363,39,{size:15,color:C.muted,valign:'middle'})}
 label(s,'Do they sound different?',295,442,370,43,C.goldLight,16);foot(s,2)
}
// 3. Genuine, matched-scale waveforms from the exact audio files.
{
 const s=slides[2];head(s,3,'Which waveform is which?');panel(s,50,125,860,156,C.white);panel(s,50,301,860,156,C.white);marker(s,'A',65,138,C.ink);marker(s,'B',65,314,C.ink);plotWave(s,'strokes',122,143,748,105,C.ink);plotWave(s,'m83',122,319,748,105,C.ink);foot(s,3)
}
// 4. Reveal plus research question.
{
 const s=slides[3];head(s,4,'Where is the difference hiding?');label(s,'A = Last Nite',70,137,365,73,C.coralLight,25);label(s,'B = Midnight City',525,137,365,73,C.tealLight,25);txt(s,'Our ears knew.\nThe waveforms need more clues.',86,260,788,106,{size:29,bold:true,font:HEAD,align:'center',valign:'middle'});txt(s,'Where is the difference hiding?',164,404,632,47,{size:23,bold:true,font:HEAD,color:C.purple,align:'center',valign:'middle'});foot(s,4)
}
// 5. Purpose exactly where requested.
{
 const s=slides[4];head(s,5,'Purpose');shape(s,'rect',86,145,9,300,C.magenta);txt(s,'Find the measurable sound clues\nthat differ across genres.',117,155,726,105,{size:29,bold:true,font:HEAD,valign:'middle'});shape(s,'line',119,286,694,0,'none',C.ink,1);txt(s,'Test whether those clues can\nrecognize a new track.',117,315,726,107,{size:29,bold:true,font:HEAD,color:C.purple,valign:'middle'});foot(s,5)
}
// 6. The signal-to-features flow.
{
 const s=slides[5];head(s,6,'Turn sound into numbers');panel(s,55,151,310,255,C.coralLight);plotWave(s,'strokes',78,201,263,114,C.coral);txt(s,'audio clip',78,348,264,34,{size:19,bold:true,font:HEAD,align:'center'});arrow(s,383,259,47,40);panel(s,451,151,187,255,C.goldLight);txt(s,'MEASURE',468,202,153,36,{size:22,bold:true,font:HEAD,align:'center'});txt(s,'strength\nfrequency\ntexture\npulse',473,251,143,112,{size:15,align:'center',valign:'middle'});arrow(s,658,259,47,40);panel(s,726,151,186,255,C.tealLight);txt(s,'41',744,204,150,93,{size:72,bold:true,font:HEAD,color:C.teal,align:'center',valign:'middle'});txt(s,'numbers',747,310,144,40,{size:20,bold:true,font:HEAD,align:'center'});txt(s,'One comparable fingerprint per clip',210,443,540,32,{size:18,bold:true,font:HEAD,align:'center'});foot(s,6)
}
// 7. Complete families rather than only four illustrative categories.
{
 const s=slides[6];head(s,7,'Six kinds of sound clues');const rows=[['RMS','strength',C.coralLight],['Spectral shape','brightness + spread',C.goldLight],['ZCR','texture',C.blueLight],['Chroma','pitch colour',C.lilacLight],['MFCCs','tone colour',C.tealLight],['Tempo','pulse',C.coralLight]];rows.forEach((r,i)=>{const col=i%2,row=Math.floor(i/2),x=57+col*456,y=138+row*108;panel(s,x,y,431,86,r[2]);txt(s,r[0],x+17,y+11,179,35,{size:22,bold:true,font:HEAD,valign:'middle'});txt(s,r[1],x+197,y+14,218,32,{size:16,color:C.muted,align:'right',valign:'middle'})});foot(s,7)
}
// 8. Merge corpus and fair split into one clean slide.
{
 const s=slides[7];head(s,8,'A fair music test');txt(s,'7,994',55,138,252,74,{size:55,bold:true,font:HEAD,color:C.coral,align:'center'});txt(s,'usable clips',55,211,252,30,{size:16,bold:true,align:'center'});txt(s,'8',354,138,252,74,{size:55,bold:true,font:HEAD,color:C.purple,align:'center'});txt(s,'genre labels',354,211,252,30,{size:16,bold:true,align:'center'});txt(s,'41',653,138,252,74,{size:55,bold:true,font:HEAD,color:C.teal,align:'center'});txt(s,'signal features',653,211,252,30,{size:16,bold:true,align:'center'});const parts=[['6,394','TRAIN',C.tealLight],['800','VALIDATE',C.goldLight],['800','TEST',C.coralLight]];parts.forEach((p,i)=>{const x=73+i*299;panel(s,x,282,260,112,p[2]);txt(s,p[0],x+10,296,240,52,{size:35,bold:true,font:HEAD,align:'center'});txt(s,p[1],x+10,355,240,22,{size:13,bold:true,font:HEAD,align:'center'})});txt(s,'Artists stay in one split',280,431,400,36,{size:17,bold:true,font:HEAD,align:'center'});txt(s,'6 of 8,000 source files could not be read',625,474,284,20,{size:9.5,color:C.muted,align:'right'});foot(s,8)
}
// 9. The infographic’s main measured difference.
{
 const s=slides[8];head(s,9,'One clue: brightness');panel(s,43,126,276,335,C.white);txt(s,'2,309 Hz',58,175,246,62,{size:39,bold:true,font:HEAD,color:C.coral,align:'center',valign:'middle'});txt(s,'Hip-Hop median',58,239,246,28,{size:13,bold:true,align:'center'});txt(s,'1,051 Hz',58,315,246,62,{size:39,bold:true,font:HEAD,color:C.blue,align:'center',valign:'middle'});txt(s,'Instrumental median',58,379,246,28,{size:13,bold:true,align:'center'});panel(s,341,126,575,335,C.white);addPng(s,'distributions','Spectral centroid distributions for all eight FMA Small labels',348,133,561,321,{left:0,top:.10,right:.66,bottom:.47});foot(s,9)
}
// 10. Overlap visual, with no invented EDM class.
{
 const s=slides[9];head(s,10,'Different centres, shared space');shape(s,'ellipse',144,160,395,253,C.coralLight,C.coral,2);shape(s,'ellipse',421,160,395,253,C.blueLight,C.blue,2);txt(s,'Hip-Hop',192,257,238,46,{size:25,bold:true,font:HEAD,color:C.coral,align:'center'});txt(s,'Instrumental',539,257,246,46,{size:25,bold:true,font:HEAD,color:C.blue,align:'center'});label(s,'OVERLAP',391,263,178,37,C.goldLight,14);txt(s,'A tendency is not a rule for every song.',198,452,565,28,{size:16,bold:true,font:HEAD,align:'center'});foot(s,10)
}
// 11. Evidence from one clip per artist.
{
 const s=slides[10];head(s,11,'Are the differences real?');panel(s,43,126,279,335,C.tealLight);txt(s,'1,886',63,159,239,70,{size:47,bold:true,font:HEAD,align:'center',valign:'middle'});txt(s,'artists',63,228,239,25,{size:14,bold:true,align:'center'});shape(s,'line',82,281,202,0,'none',C.ink,1);txt(s,'41 / 41',63,307,239,59,{size:38,bold:true,font:HEAD,color:C.magenta,align:'center',valign:'middle'});txt(s,'features differ somewhere',63,375,239,28,{size:12,bold:true,align:'center'});panel(s,342,126,574,335,C.white);addPng(s,'effects','Largest artist-level genre effect estimates',349,133,560,321,{left:.01,top:.15,right:.025,bottom:.12});foot(s,11)
}
// 12. Model selection before test.
{
 const s=slides[11];head(s,12,'Choose the model before the final test');panel(s,43,126,272,335,C.white);label(s,'SELECTED',91,150,176,33,C.tealLight,11);txt(s,'Extra Trees',55,214,248,42,{size:27,bold:true,font:HEAD,align:'center'});txt(s,'0.500',55,276,248,68,{size:43,bold:true,font:HEAD,color:C.teal,align:'center'});txt(s,'validation macro F1',55,354,248,27,{size:12,bold:true,align:'center'});txt(s,'RBF SVM: 0.498',55,405,248,22,{size:12,color:C.muted,align:'center'});panel(s,338,126,578,335,C.white);addPng(s,'validation','Eight candidate validation macro F1 scores',345,133,564,321,{left:.02,top:.12,right:.02,bottom:.12});foot(s,12)
}
// 13. Editable 2D puzzle analogy requested by the user.
{
 const s=slides[12];head(s,13,'The puzzle test');const colors=[C.teal,C.teal,C.gold,C.gold,C.lilac,C.coral];
 const puzzle=(x,y,scrambled=false)=>{for(let i=0;i<6;i++){const col=i%3,row=Math.floor(i/3),dx=x+col*70,dy=y+row*70+(scrambled&&i<2?(i===0?-18:17):0);shape(s,'rect',dx,dy,66,66,colors[i],C.ink,1.3);if(col<2)shape(s,'ellipse',dx+55,dy+24,22,22,colors[i],C.ink,1.1)} };
 puzzle(110,187,false);puzzle(608,187,true);txt(s,'COMPLETE',103,355,220,29,{size:17,bold:true,font:HEAD,align:'center'});txt(s,'MFCCs SHUFFLED',601,355,220,29,{size:17,bold:true,font:HEAD,align:'center'});arrow(s,428,240,71,54);shape(s,'rect',119,416,205,18,C.tealLight,C.ink,1);shape(s,'rect',119,416,166,18,C.teal);shape(s,'rect',618,416,205,18,C.coralLight,C.ink,1);shape(s,'rect',618,416,104,18,C.coral);txt(s,'score',189,447,72,18,{size:11,align:'center'});txt(s,'score falls',677,447,100,18,{size:11,align:'center'});foot(s,13)
}
// 14. The infographic’s verified family scores.
{
 const s=slides[13];head(s,14,'Which clues mattered most?');const rows=[['MFCCs','−18.7 pp',C.tealLight,C.teal],['Spectral shape','−12.8 pp',C.goldLight,C.gold],['Chroma','−8.5 pp',C.coralLight,C.coral]];rows.forEach((r,i)=>{panel(s,43,139+i*89,292,70,r[2]);txt(s,r[0],57,153+i*89,168,40,{size:16,bold:true,font:HEAD,valign:'middle'});txt(s,r[1],218,153+i*89,101,40,{size:16,bold:true,font:HEAD,color:r[3],align:'right',valign:'middle'})});panel(s,358,124,558,347,C.white);addPng(s,'importance','Validation permutation importance by feature family',365,131,544,333,{left:.57,top:.12,right:0,bottom:.12});txt(s,'Validation score drop after shuffling a group',73,438,249,27,{size:10.5,color:C.muted,align:'center'});foot(s,14)
}
// 15. One dominant score, clear scope.
{
 const s=slides[14];head(s,15,'The final exam');txt(s,'42.25%',100,151,760,121,{size:83,bold:true,font:HEAD,color:C.magenta,align:'center',valign:'middle'});txt(s,'338 of 800 new clips correct',184,294,592,44,{size:26,bold:true,font:HEAD,align:'center'});label(s,'12.5% uniform guessing',139,385,284,52,C.goldLight,15);label(s,'0.420 macro F1',538,385,284,52,C.tealLight,15);foot(s,15)
}
// 16. Errors and limitations, with the original research matrix.
{
 const s=slides[15];head(s,16,'Where the model struggles');panel(s,43,126,604,338,C.white);addPng(s,'confusion','Held-out test confusion matrix',50,133,590,324,{left:.01,top:.13,right:.01,bottom:.13});txt(s,'67%',686,145,204,54,{size:39,bold:true,font:HEAD,color:C.teal,align:'center'});txt(s,'Hip-Hop recall',680,200,216,26,{size:13,bold:true,align:'center'});txt(s,'19% / 25%',677,261,222,52,{size:31,bold:true,font:HEAD,color:C.coral,align:'center'});txt(s,'Experimental / Folk',677,319,222,26,{size:12,bold:true,align:'center'});label(s,'Instrumental → Folk: 31 / 100',671,394,235,52,C.goldLight,11.5);txt(s,'LIMIT: short summaries miss structure and context.',116,472,728,25,{size:13,bold:true,font:HEAD,color:C.purple,align:'center'});foot(s,16)
}
// 17. Return to the sound experiment and close on the defensible insight.
{
 const s=slides[16];head(s,17,'The difference was there all along');panel(s,48,128,864,205,C.white);plotWave(s,'strokes',82,141,786,68,C.coral);plotWave(s,'m83',82,236,786,68,C.teal);txt(s,'We heard the difference first.',94,351,772,35,{size:22,bold:true,font:HEAD,align:'center'});txt(s,'Signals made part of it measurable.',94,394,772,34,{size:21,bold:true,font:HEAD,align:'center'});txt(s,'Genre is a pattern hidden inside the signal.',62,454,836,42,{size:24,bold:true,font:HEAD,color:C.purple,align:'center'});foot(s,17)
}

await fs.mkdir(preview,{recursive:true});
for(let i=0;i<17;i++){const blob=await deck.export({slide:slides[i],format:'png',scale:1});await fs.writeFile(path.join(preview,`slide-${String(i+1).padStart(2,'0')}.png`),new Uint8Array(await blob.arrayBuffer()))}
const pptx=await PresentationFile.exportPptx(deck);await pptx.save(draft);
let markdown=`# Signals of Genres — GLANCE presentation guide\n\n**Run time:** ${Math.floor(total/60)}:${String(total%60).padStart(2,'0')} of speaking (10-minute limit). The audio clips total about 20 seconds and are included within Slide 2's 40-second allowance.\n\n**Presentation:** ${draft}\n\n**Sources of truth:** submitted infographic, current story deck, GLANCE final presentation guidebook, and verified project outputs.\n\n**Opening audio:** ${path.join(root,'presentation','audio','the strokes last night.mp3')} and ${path.join(root,'presentation','audio','m83 midnight city.mp3')}. The two waveforms were computed from these files on the same 0–10-second and −1 to +1 amplitude scales. Click the titles on Slide 2 on this computer, or open the files directly.\n\n`;
slidesPlan.forEach((p,i)=>{markdown+=`## Slide ${i+1} — ${p.title} (${p.time} sec)\n\n**Exact on-slide text**\n\n${p.on.split('\n').map(x=>`- ${x}`).join('\n')}\n\n**Visual:** ${p.visual}\n\n**Speaker notes:** ${p.say}\n\n**Transition:** ${p.next}\n\n`});
markdown+=`## Verified figures used\n\n- ${path.join(figs,'01_genre_distributions.png')}\n- ${path.join(figs,'07_artist_level_effects.png')}\n- ${path.join(figs,'04_validation_models.png')}\n- ${path.join(figs,'06_model_importance.png')}\n- ${path.join(figs,'05_test_confusion.png')}\n\n## Rehearsal note\n\nOpen the two local audio clips before presenting and test the links in PowerPoint. The titles are linked to the files on this computer. Allow the music to play while you pause, then move to Slide 3. The 17 visible presentation slides are followed by 41 hidden unused template slides, which remain preserved in the PowerPoint file.\n`;
await fs.writeFile(guide,markdown,'utf8');
console.log(JSON.stringify({draft,guide,preview,visibleSlides:17,hiddenSlides:41,totalSeconds:total},null,2));
