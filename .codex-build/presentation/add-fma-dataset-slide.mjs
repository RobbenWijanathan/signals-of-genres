import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {FileBlob,PresentationFile} from 'file:///C:/Users/Robben%27s%20Laptop/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs';

const here=path.dirname(fileURLToPath(import.meta.url));
const root=path.resolve(here,'..','..');
const source=path.join(root,'presentation','Statistically What Makes Music Genres Different - GLANCE 2026 Final - Song Rows Table.pptx');
const output=path.join(root,'presentation','Statistically What Makes Music Genres Different - GLANCE 2026 Final - Dataset Slide.pptx');
const preview=path.join(here,'fma-dataset-slide-preview.png');
const C={paper:'#F7F4EC',ink:'#191919',muted:'#525A58',purple:'#48298A',magenta:'#C31989',red:'#D62B3C',teal:'#1C8B8F',blue:'#446B8F'};
const HEAD='Chakra Petch Medium',BODY='Fira Code';
const url='https://github.com/mdeff/fma#data';
function shape(s,geometry,x,y,w,h,fill='none',line='none',lw=0){return s.shapes.add({geometry,position:{left:x,top:y,width:w,height:h},fill,line:{style:'solid',fill:line,width:lw}})}
function txt(s,str,x,y,w,h,o={}){const z=shape(s,'textbox',x,y,w,h);z.text=str;z.text.style={fontSize:o.size??18,bold:o.bold??false,color:o.color??C.ink,typeface:o.font??BODY,alignment:o.align??'left',verticalAlignment:o.valign??'middle',autoFit:'shrinkText',wrap:'square',insets:0};return z}
const deck=await PresentationFile.importPptx(await FileBlob.load(source));
if(deck.slides.items.length!==64 || deck.slides.items.filter(s=>!s.hidden).length!==22)throw new Error('Unexpected source deck structure');
const s=deck.slides.items[5].duplicate();
s.moveTo(6);
s.shapes.deleteAll();
for(const im of [...s.images.items])s.images.deleteById(im.id);
shape(s,'rect',0,0,960,540,C.paper,C.ink,1.3);
shape(s,'line',9,30,942,0,'none',C.ink,1);
shape(s,'rect',16,10,18,18,'none',C.ink,1);
txt(s,'x',17,9,16,18,{size:10,bold:true,font:HEAD,align:'center'});
txt(s,'?',925,8,20,20,{size:12,bold:true,font:HEAD,align:'center'});
txt(s,'The music library: FMA Small',92,43,795,43,{size:28,bold:true,font:HEAD});
shape(s,'line',42,94,876,0,'none',C.ink,1);
shape(s,'rect',42,100,58,5,C.purple);shape(s,'rect',100,100,49,5,C.magenta);shape(s,'rect',149,100,28,5,C.red);

txt(s,'8,000',55,137,345,105,{size:74,bold:true,font:HEAD,color:C.purple});
txt(s,'30-second MP3 clips',58,245,325,37,{size:22,bold:true,font:HEAD});
txt(s,'Original FMA Small collection',58,287,332,27,{size:15,font:BODY,color:C.muted});
shape(s,'line',420,127,0,299,'none',C.ink,1);
txt(s,'8 GENRES',459,129,410,34,{size:23,bold:true,font:HEAD,color:C.purple});
txt(s,'1,000 clips in each',459,167,410,26,{size:16,font:BODY,color:C.muted});
const genres=['Electronic','Experimental','Folk','Hip-Hop','Instrumental','International','Pop','Rock'];
const colors=[C.purple,C.magenta,C.red,C.teal,C.blue,C.purple,C.magenta,C.red];
genres.forEach((genre,i)=>{
  const col=i<4?0:1,row=i%4,x=459+col*221,y=210+row*48;
  shape(s,'rect',x,y+12,8,8,colors[i]);
  txt(s,genre,x+18,y,198,32,{size:16.5,bold:true,font:HEAD});
});
shape(s,'line',55,443,850,0,'none',C.ink,.9);
txt(s,'Inside: audio + track metadata',58,451,491,25,{size:16,bold:true,font:HEAD});
txt(s,'title · artist · genre · split',58,478,491,23,{size:13.5,font:BODY,color:C.muted});
const link=txt(s,'FMA Small source ↗',641,456,263,31,{size:15.5,bold:true,font:BODY,color:C.blue,align:'right'});
link.text.get('FMA Small source ↗').link={uri:url,isExternal:true};

s.speakerNotes.text=`Approx. 25 seconds\n\nSAY\n“I used FMA Small, a public music collection with 8,000 short MP3 clips. There are eight genre labels, with 1,000 clips in each. The dataset also provides track details such as title, artist, genre, and an official split. I used the audio to extract my own 41 sound measurements. Six clips could not be processed, so the analysis you will see uses 7,994 rows. The source link is on the slide.”\n\nTRANSITION\n“Now, what happens when one of those clips becomes a row of numbers?”\n\nSOURCE AND METHOD\nOfficial FMA repository: ${url}. The official README states that fma_small.zip contains 8,000 30-second clips in eight balanced genres. The metadata archive includes per-track ID, title, artist, genre and subset/split information. Our local outputs/genre_study/report.md records 7,994 successful feature extractions and six failures. The 41 model features were extracted by this project; they are not claimed to be pre-existing columns in FMA Small.`;
s.speakerNotes.setVisible(true);

// Keep the purpose-to-dataset transition coherent.
const purpose=deck.slides.items[5];
purpose.speakerNotes.text=purpose.speakerNotes.text.replace('“To answer that, sound first had to become a data row.”','“I began with a public music collection called FMA Small.”');

if(deck.slides.items.length!==65)throw new Error('Slide insertion failed');
for(let i=0;i<65;i++)deck.slides.items[i].hidden=i>=23;
for(let i=0;i<23;i++){
  const slide=deck.slides.items[i];
  for(const item of [...slide.shapes.items]){
    const p=item.position||{};
    if((p.left>=40&&p.left<=45&&p.top>=45&&p.top<=50&&p.width<=50&&p.height<=35)||
       (p.left>=845&&p.top>=498&&p.width<=80&&p.height<=20))item.delete();
  }
  if(i>0)txt(slide,String(i+1).padStart(2,'0'),42,48,44,30,{size:19,bold:true,font:HEAD});
  txt(slide,`${String(i+1).padStart(2,'0')} / 23`,851,503,68,15,{size:9,color:C.muted,align:'right'});
}
const png=await deck.export({slide:s,format:'png',scale:1});
await fs.writeFile(preview,new Uint8Array(await png.arrayBuffer()));
await (await PresentationFile.exportPptx(deck)).save(output);
console.log(JSON.stringify({output,preview,total:deck.slides.items.length,visible:deck.slides.items.filter(x=>!x.hidden).length,hidden:deck.slides.items.filter(x=>x.hidden).length,url}));
