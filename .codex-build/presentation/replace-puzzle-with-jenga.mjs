import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {FileBlob,PresentationFile} from 'file:///C:/Users/Robben%27s%20Laptop/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs';

const here=path.dirname(fileURLToPath(import.meta.url));
const root=path.resolve(here,'..','..');
const source=path.join(root,'presentation','Statistically What Makes Music Genres Different - GLANCE 2026 Final - Kruskal and Genre Borders.pptx');
const output=path.join(root,'presentation','Statistically What Makes Music Genres Different - GLANCE 2026 Final - Jenga Analogy.pptx');
const preview=path.join(here,'jenga-slide-preview.png');
const C={paper:'#F7F4EC',ink:'#191919',muted:'#525A58',purple:'#48298A',magenta:'#C31989',red:'#D62B3C',teal:'#1C8B8F',coral:'#D45942'};
const HEAD='Chakra Petch Medium',BODY='Fira Code';
function shape(s,geometry,x,y,w,h,fill='none',line='none',lw=0){return s.shapes.add({geometry,position:{left:x,top:y,width:w,height:h},fill,line:{style:'solid',fill:line,width:lw}})}
function txt(s,str,x,y,w,h,o={}){const z=shape(s,'textbox',x,y,w,h);z.text=str;z.text.style={fontSize:o.size??18,bold:o.bold??false,color:o.color??C.ink,typeface:o.font??BODY,alignment:o.align??'left',verticalAlignment:o.valign??'middle',autoFit:'shrinkText',wrap:'square',insets:0};return z}
function frame(s){s.shapes.deleteAll();for(const im of [...s.images.items])s.images.deleteById(im.id);shape(s,'rect',0,0,960,540,C.paper,C.ink,1.3);shape(s,'line',9,30,942,0,'none',C.ink,1);shape(s,'rect',16,10,18,18,'none',C.ink,1);txt(s,'x',17,9,16,18,{size:10,bold:true,font:HEAD,align:'center'});txt(s,'?',925,8,20,20,{size:12,bold:true,font:HEAD,align:'center'});txt(s,'The Jenga test',92,43,795,43,{size:28,bold:true,font:HEAD});shape(s,'line',42,94,876,0,'none',C.ink,1);shape(s,'rect',42,100,58,5,C.purple);shape(s,'rect',100,100,49,5,C.magenta);shape(s,'rect',149,100,28,5,C.red)}
function crop(l,t,r,b){return {left:l/1254,top:t/1254,right:(1254-r)/1254,bottom:(1254-b)/1254}}
async function addImg(s,name,x,y,w,h,c){const blob=new Uint8Array(await fs.readFile(path.join(root,'presentation','assets',name)));s.images.add({blob,contentType:'image/png',alt:name.replace(/[-.]/g,' '),fit:'cover',crop:c,position:{left:x,top:y,width:w,height:h}})}
const deck=await PresentationFile.importPptx(await FileBlob.load(source));
if(deck.slides.items.length!==68||deck.slides.items.filter(s=>!s.hidden).length!==26)throw new Error('Unexpected source deck structure');
const puzzle=deck.slides.items[17],jenga=deck.slides.items[18];
frame(jenga);
const columns=[
  {x:53,title:'ALL FEATURES',result:'baseline score',color:C.purple},
  {x:347,title:'TEMPO SHUFFLED',result:'barely changes',color:C.teal},
  {x:641,title:'MFCCs SHUFFLED',result:'drops a lot',color:C.coral}
];
for(const col of columns){
  txt(jenga,col.title,col.x,122,266,31,{size:18,bold:true,font:HEAD,color:col.color,align:'center'});
  txt(jenga,col.result,col.x,414,266,31,{size:17,bold:true,font:HEAD,align:'center'});
}
await addImg(jenga,'jenga-complete.png',123,157,126,249,crop(407,143,849,1111));
await addImg(jenga,'jenga-stable.png',405,157,155,249,crop(253,143,851,1167));
await addImg(jenga,'jenga-fallen.png',663,157,223,249,crop(168,68,1154,1189));
txt(jenga,'→',319,270,28,39,{size:30,bold:true,font:HEAD,align:'center'});
txt(jenga,'→',615,270,26,39,{size:30,bold:true,font:HEAD,align:'center'});
shape(jenga,'line',55,461,849,0,'none',C.ink,.7);
txt(jenga,'Removed block in the picture = shuffled feature group in the test',66,468,828,26,{size:13.8,font:BODY,color:C.muted,align:'center'});
jenga.speakerNotes.text=`Approx. 23 seconds\n\nSAY\n“Imagine the fitted model as a Jenga tower. Pulling out one block stands for scrambling one group of sound features. If the tower stays standing and the score barely changes, this model relied on that group less. If it starts falling and the score drops a lot, that group mattered more. In the actual test, I shuffle feature values across validation songs and measure the drop in macro F1. Tempo barely changed it; MFCCs caused the largest drop.”\n\nTRANSITION\n“The next slide shows the measured score drops for each feature family.”\n\nSOURCE AND METHOD\nThis is a conceptual analogy, not a physical model or a plot of prediction probabilities. The three transparent wooden-tower illustrations were generated for this slide using the user-provided Jenga image as a visual reference. Permutation importance was calculated on the selected Extra Trees model using validation macro F1, with 12 shuffles per feature or feature family. The family mean drops were MFCCs 0.1867 and estimated tempo 0.0031. See outputs/genre_study/report.md and src/analyze_genres.py.`;
jenga.speakerNotes.setVisible(true);
// The user added a draft Jenga slide after the puzzle. Keep that slide and archive the duplicate puzzle among hidden slides.
puzzle.moveTo(25);
for(let i=0;i<deck.slides.items.length;i++)deck.slides.items[i].hidden=i>=25;
for(let i=0;i<25;i++){
  const s=deck.slides.items[i];
  for(const item of [...s.shapes.items]){const p=item.position||{};if((p.left>=40&&p.left<=45&&p.top>=45&&p.top<=50&&p.width<=50&&p.height<=35)||(p.left>=845&&p.top>=498&&p.width<=80&&p.height<=20))item.delete()}
  if(i>0)txt(s,String(i+1).padStart(2,'0'),42,48,44,30,{size:19,bold:true,font:HEAD});
  txt(s,`${String(i+1).padStart(2,'0')} / 25`,851,503,68,15,{size:9,color:C.muted,align:'right'});
}
if(deck.slides.items[17]!==jenga||deck.slides.items[25]!==puzzle)throw new Error('Jenga/puzzle order did not settle as expected');
const png=await deck.export({slide:jenga,format:'png',scale:1});
await fs.writeFile(preview,new Uint8Array(await png.arrayBuffer()));
await (await PresentationFile.exportPptx(deck)).save(output);
console.log(JSON.stringify({output,preview,total:deck.slides.items.length,visible:deck.slides.items.filter(s=>!s.hidden).length,hidden:deck.slides.items.filter(s=>s.hidden).length}));
