import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {FileBlob,PresentationFile} from 'file:///C:/Users/Robben%27s%20Laptop/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs';

const here=path.dirname(fileURLToPath(import.meta.url));
const root=path.resolve(here,'..','..');
const source=path.join(root,'presentation','Statistically What Makes Music Genres Different - GLANCE 2026 Final - Dataset Slide.pptx');
const output=path.join(root,'presentation','Statistically What Makes Music Genres Different - GLANCE 2026 Final - Kruskal and Genre Borders.pptx');
const C={paper:'#F7F4EC',white:'#FFFDF8',ink:'#191919',muted:'#525A58',purple:'#48298A',magenta:'#C31989',red:'#D62B3C',teal:'#1C8B8F',coral:'#D45942',gold:'#C08C2D',blue:'#446B8F',tealLight:'#D8EFEA',goldLight:'#F3E7BF',coralLight:'#F4D8D1'};
const HEAD='Chakra Petch Medium',BODY='Fira Code';
const creditUrl='https://commons.wikimedia.org/wiki/File:Coloured_Voronoi_2D.svg';
function shape(s,geometry,x,y,w,h,fill='none',line='none',lw=0){return s.shapes.add({geometry,position:{left:x,top:y,width:w,height:h},fill,line:{style:'solid',fill:line,width:lw}})}
function txt(s,str,x,y,w,h,o={}){const z=shape(s,'textbox',x,y,w,h);z.text=str;z.text.style={fontSize:o.size??18,bold:o.bold??false,color:o.color??C.ink,typeface:o.font??BODY,alignment:o.align??'left',verticalAlignment:o.valign??'middle',autoFit:'shrinkText',wrap:'square',insets:0};return z}
function reset(s){s.shapes.deleteAll();for(const im of [...s.images.items])s.images.deleteById(im.id);shape(s,'rect',0,0,960,540,C.paper,C.ink,1.3);shape(s,'line',9,30,942,0,'none',C.ink,1);shape(s,'rect',16,10,18,18,'none',C.ink,1);txt(s,'x',17,9,16,18,{size:10,bold:true,font:HEAD,align:'center'});txt(s,'?',925,8,20,20,{size:12,bold:true,font:HEAD,align:'center'})}
function head(s,title){txt(s,title,92,43,795,43,{size:28,bold:true,font:HEAD});shape(s,'line',42,94,876,0,'none',C.ink,1);shape(s,'rect',42,100,58,5,C.purple);shape(s,'rect',100,100,49,5,C.magenta);shape(s,'rect',149,100,28,5,C.red)}
function hexToRgb(h){const x=h.replace('#','');return [0,2,4].map(i=>parseInt(x.slice(i,i+2),16))}
function mix3(a,b,c,wa,wb,wc){const A=hexToRgb(a),B=hexToRgb(b),D=hexToRgb(c),w=wa+wb+wc;return '#'+[0,1,2].map(i=>Math.round((A[i]*wa+B[i]*wb+D[i]*wc)/w).toString(16).padStart(2,'0')).join('')}
function note(s,t,say,next,source=''){s.speakerNotes.text=`Approx. ${t} seconds\n\nSAY\n${say}\n\nTRANSITION\n${next}${source?`\n\nSOURCE AND METHOD\n${source}`:''}`;s.speakerNotes.setVisible(true)}
function trimNote(s,seconds,say){const old=s.speakerNotes.text;const tail=old.includes('\n\nTRANSITION\n')?old.slice(old.indexOf('\n\nTRANSITION\n')):'';s.speakerNotes.text=`Approx. ${seconds} seconds\n\nSAY\n${say}${tail}`;s.speakerNotes.setVisible(true)}

const deck=await PresentationFile.importPptx(await FileBlob.load(source));
if(deck.slides.items.length!==65||deck.slides.items.filter(s=>!s.hidden).length!==23)throw new Error('Unexpected source deck structure');
const old=[...deck.slides.items.slice(0,23)];
const border=old[5].duplicate(),kruskal=old[5].duplicate();
reset(border);head(border,'Genre borders are blurry');
txt(border,'CLEAR REGIONS',53,123,403,32,{size:20,bold:true,font:HEAD,color:C.purple,align:'center'});
txt(border,'MUSIC GENRES',504,123,403,32,{size:20,bold:true,font:HEAD,color:C.purple,align:'center'});
shape(border,'rect',51,164,407,252,C.white,C.ink,1);
const voronoi=new Uint8Array(await fs.readFile(path.join(root,'presentation','assets','coloured-voronoi-2d.png')));
border.images.add({blob:voronoi,contentType:'image/png',alt:'Coloured Voronoi diagram with distinct polygon borders, by Mysid and Cyp via Wikimedia Commons',fit:'cover',position:{left:58,top:171,width:393,height:238}});
shape(border,'rect',502,164,407,252,C.white,C.ink,1);
const gx=509,gy=171,gw=393,gh=238,cols=30,rows=18;
for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
  const x=(c+.5)/cols,y=(r+.5)/rows;
  const dist=(cx,cy)=>Math.hypot(x-cx,y-cy);
  const a=Math.exp(-4.0*dist(.18,.24)),b=Math.exp(-4.0*dist(.82,.30)),d=Math.exp(-4.0*dist(.53,.85));
  shape(border,'rect',gx+c*gw/cols,gy+r*gh/rows,gw/cols+.2,gh/rows+.2,mix3(C.coral,C.teal,C.purple,a,b,d));
}
txt(border,'A line decides',55,427,400,28,{size:18,bold:true,font:HEAD,align:'center'});
txt(border,'Clues blend together',504,427,402,28,{size:18,bold:true,font:HEAD,align:'center'});
txt(border,'Conceptual comparison: these are illustrations, not plots of the project’s songs.',51,467,858,19,{size:11.5,color:C.muted,align:'center'});
const cr=txt(border,'Voronoi image: Mysid/Cyp · CC BY-SA 3.0',515,488,382,15,{size:9.5,color:C.muted,align:'right'});
cr.text.get('Voronoi image: Mysid/Cyp · CC BY-SA 3.0').link={uri:creditUrl,isExternal:true};
note(border,14,'“A strict classification map has clear borders. Music genres are closer to these blending colors: a song can share clues with several styles. This is an analogy, not a map calculated from our data.”','“To test whether the groups differ at all, I used a statistical test.”',`Left image: Mysid (SVG), based on Cyp, “Coloured Voronoi 2D,” Wikimedia Commons, CC BY-SA 3.0, ${creditUrl}. Right diagram is an original conceptual illustration built from editable PowerPoint shapes. Neither image displays project data or classifier probability.`);

reset(kruskal);head(kruskal,'When I used Kruskal–Wallis');
txt(kruskal,'AFTER FEATURE EXTRACTION',55,129,850,35,{size:20,bold:true,font:HEAD,color:C.purple,align:'center'});
shape(kruskal,'line',100,208,756,0,'none',C.ink,1);
const steps=[
  {x:58,n:'1,886',line:'one clip per artist',fill:C.coralLight},
  {x:353,n:'RANK',line:'each feature across 8 genres',fill:C.goldLight},
  {x:649,n:'TEST',line:'any distribution different?',fill:C.tealLight}
];
steps.forEach((o,i)=>{shape(kruskal,'rect',o.x,190,252,151,o.fill,C.ink,1);txt(kruskal,o.n,o.x+15,210,222,67,{size:i===0?45:35,bold:true,font:HEAD,color:i===1?C.purple:C.ink,align:'center'});txt(kruskal,o.line,o.x+16,288,220,35,{size:15,bold:true,font:HEAD,align:'center'});if(i<2)txt(kruskal,'→',o.x+257,236,37,45,{size:32,bold:true,font:HEAD,align:'center'})});
txt(kruskal,'41 features tested separately',83,378,795,34,{size:24,bold:true,font:HEAD,align:'center'});
txt(kruskal,'Training data only · p-values corrected across all 41 tests',78,434,805,25,{size:14,font:BODY,color:C.muted,align:'center'});
note(kruskal,21,'“After extracting the features, I used Kruskal–Wallis on the training data. For each feature, it ranks values and asks whether at least one genre distribution differs. I chose one clip per artist so prolific artists did not dominate, then corrected the 41 tests together.”','“Here is what those tests found.”','Project method: src/analyze_genres.py, explore(). A fixed seed selects one training track per artist, yielding 1,886 observations. SciPy kruskal compares eight genres for each of 41 features. Benjamini–Hochberg correction adjusts the 41 p-values. The test does not identify which pair of genres differs, prove causality, or measure classification accuracy.');

// Preserve the original story while keeping the added slides inside the ten-minute limit.
trimNote(old[7],24,'“The 41 numbers form six clue families: strength, spectral shape, pulse, rapid changes, pitch classes, and timbre. Together they make a compact fingerprint, but none captures a whole song.”');
trimNote(old[8],28,'“Each row is one song; each numeric column is a measurement from its audio. These are four real FMA clips. The dots hide 37 more feature columns. The song title helps us read the table. Genre is the training answer, not a model input.”');
trimNote(old[10],32,'“Spectral centroid is a rough brightness dial. Hip-Hop’s median is 2,309 hertz; Instrumental’s is 1,051. But the shapes overlap: many clips share similar values. Different typical levels do not give us a rule for every song.”');
old[11].speakerNotes.text=old[11].speakerNotes.text.replace(/\n\nTRANSITION\n[\s\S]*?(?=\n\nSOURCE|$)/,'\n\nTRANSITION\n“Now imagine those borders fading instead of staying solid.”');

const order=[...old.slice(0,12),border,kruskal,...old.slice(12)];
for(let i=0;i<order.length;i++)order[i].moveTo(i);
if(deck.slides.items.length!==67)throw new Error('Slide insertion failed');
for(let i=0;i<67;i++)deck.slides.items[i].hidden=i>=25;
for(let i=0;i<25;i++){
 const slide=deck.slides.items[i];
 for(const item of [...slide.shapes.items]){const p=item.position||{};if((p.left>=40&&p.left<=45&&p.top>=45&&p.top<=50&&p.width<=50&&p.height<=35)||(p.left>=845&&p.top>=498&&p.width<=80&&p.height<=20))item.delete()}
 if(i>0)txt(slide,String(i+1).padStart(2,'0'),42,48,44,30,{size:19,bold:true,font:HEAD});
 txt(slide,`${String(i+1).padStart(2,'0')} / 25`,851,503,68,15,{size:9,color:C.muted,align:'right'});
}
for(const [slide,i] of [[border,13],[kruskal,14]]){const b=await deck.export({slide,format:'png',scale:1});await fs.writeFile(path.join(here,`new-slide-${i}.png`),new Uint8Array(await b.arrayBuffer()))}
await (await PresentationFile.exportPptx(deck)).save(output);
console.log(JSON.stringify({output,total:deck.slides.items.length,visible:deck.slides.items.filter(s=>!s.hidden).length,hidden:deck.slides.items.filter(s=>s.hidden).length,added:[13,14]}));
