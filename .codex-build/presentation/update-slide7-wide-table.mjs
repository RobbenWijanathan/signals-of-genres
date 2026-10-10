import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {FileBlob,PresentationFile} from 'file:///C:/Users/Robben%27s%20Laptop/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs';

const here=path.dirname(fileURLToPath(import.meta.url));
const root=path.resolve(here,'..','..');
const source=path.join(root,'presentation','Statistically What Makes Music Genres Different - GLANCE 2026 Final - Real Data Table.pptx');
const draft=path.join(here,'slide7-wide-table-draft.pptx');
const preview=path.join(here,'slide7-wide-table-preview.png');
const C={paper:'#F7F4EC',white:'#FFFDF8',ink:'#191919',muted:'#525A58',tealLight:'#D8EFEA',coralLight:'#F4D8D1',goldLight:'#F3E7BF',blueLight:'#DCE6F0',lilac:'#E9DCE7',magenta:'#C31989',purple:'#48298A',red:'#D62B3C'};
const HEAD='Chakra Petch Medium',BODY='Fira Code';

const lines=(await fs.readFile(path.join(root,'outputs','features.csv'),'utf8')).split(/\r?\n/);
const fields=lines[0].split(',');
const selected=new Set(['2','4519','141','256']);
const byId=new Map();
for(const line of lines.slice(1)){
 if(!line)continue;
 const values=line.split(','),row=Object.fromEntries(fields.map((f,i)=>[f,values[i]]));
 if(selected.has(row.track_id))byId.set(row.track_id,row);
 if(byId.size===4)break;
}
if(byId.size!==4)throw new Error('Could not find all four source feature rows');
const songs=[['2','Food','Hip-Hop'],['4519','Golden','Electronic'],['141','Ohio','Folk'],['256','Toggle','Rock']];
for(const [id,,genre] of songs){if(byId.get(id).genre!==genre||byId.get(id).split!=='training')throw new Error(`Genre/split mismatch for track ${id}`)}
const tableRows=[['Song (ID)','Tempo\n(BPM)','RMS\nmean','Centroid\n(Hz)','…','MFCC 1\nmean','Genre\nlabel'],...songs.map(([id,title])=>{
 const r=byId.get(id);
 return [`${title} (${id})`,Number(r.tempo).toFixed(1),Number(r.rms_mean).toFixed(3),Math.round(Number(r.centroid_mean)).toLocaleString('en-US'),'…',Number(r.mfcc_1_mean).toFixed(1),r.genre];
})];

function shape(s,geometry,x,y,w,h,fill='none',line='none',lw=0){return s.shapes.add({geometry,position:{left:x,top:y,width:w,height:h},fill,line:{style:'solid',fill:line,width:lw}})}
function txt(s,str,x,y,w,h,o={}){const z=shape(s,'textbox',x,y,w,h);z.text=str;z.text.style={fontSize:o.size??18,bold:o.bold??false,color:o.color??C.ink,typeface:o.font??BODY,alignment:o.align??'left',verticalAlignment:o.valign??'middle',autoFit:'shrinkText',wrap:'square',insets:0};return z}
function panel(s,x,y,w,h,fill=C.white){return shape(s,'rect',x,y,w,h,fill,C.ink,1)}

const deck=await PresentationFile.importPptx(await FileBlob.load(source));
if(deck.slides.items.length!==64)throw new Error('Unexpected source deck');
const s=deck.slides.items[6];
s.shapes.deleteAll();
for(const im of [...s.images.items])s.images.deleteById(im.id);
for(const table of [...(s.tables?.items??[])]){
 if(typeof s.tables.deleteById==='function')s.tables.deleteById(table.id);
 else if(typeof s.tables.delete==='function')s.tables.delete(table.id);
 else throw new Error(`No table removal API: ${Object.getOwnPropertyNames(Object.getPrototypeOf(s.tables)).join(', ')}`);
}
shape(s,'rect',0,0,960,540,C.paper,C.ink,1.3);
shape(s,'line',9,30,942,0,'none',C.ink,1);
shape(s,'rect',16,10,18,18,'none',C.ink,1);
txt(s,'x',17,9,16,18,{size:10,bold:true,font:HEAD,align:'center'});
txt(s,'?',925,8,20,20,{size:12,bold:true,font:HEAD,align:'center'});
txt(s,'07',42,48,44,30,{size:19,bold:true,font:HEAD});
txt(s,'How a clip becomes a data row',92,43,795,43,{size:28,bold:true,font:HEAD});
shape(s,'line',42,94,876,0,'none',C.ink,1);
shape(s,'rect',42,100,58,5,C.purple);shape(s,'rect',100,100,49,5,C.magenta);shape(s,'rect',149,100,28,5,C.red);
const stages=[['RAW AUDIO',C.coralLight],['FEATURE\nEXTRACTION',C.goldLight],['STRUCTURED\nDATASET',C.tealLight],['ML MODEL',C.blueLight],['GENRE\nPREDICTION',C.lilac]];
stages.forEach(([label,fill],i)=>{const x=43+i*182;panel(s,x,124,153,49,fill);txt(s,label,x+3,132,147,34,{size:14.5,bold:true,font:HEAD,align:'center'});if(i<4)txt(s,'→',x+153,130,29,36,{size:24,bold:true,font:HEAD,align:'center'})});
txt(s,'ONE SONG = ONE ROW',43,187,874,28,{size:19,bold:true,font:HEAD,color:C.purple});
const widths=[160,108,106,140,48,144,168];
if(widths.reduce((a,b)=>a+b,0)!==874)throw new Error('Table widths do not fill slide');
const t=s.tables.add({rows:5,columns:7,left:43,top:225,width:874,height:239,columnWidths:widths,values:tableRows});
t.styleOptions={headerRow:true,bandedRows:false};
t.borders.assign({style:'solid',fill:'#70736F',width:.8});
for(let r=0;r<5;r++){
 t.rows[r].height=r===0?47:48;
 for(let c=0;c<7;c++){
  const cell=t.getCell(r,c);
  cell.fill=r===0?C.tealLight:(c===0?C.coralLight:(c===4?C.goldLight:(c===6?C.lilac:C.white)));
  cell.text.style={fontSize:r===0?14.5:15,bold:r===0||c===0||c===6,color:C.ink,typeface:r===0?HEAD:BODY,alignment:c===0?'left':'center',verticalAlignment:'middle',autoFit:'shrinkText',wrap:'square',insets:4};
 }
}
txt(s,'… hides 37 other feature columns. Song and genre label are shown for context.',43,476,836,18,{size:11.5,color:C.muted});
txt(s,'07 / 22',851,503,68,15,{size:9,color:C.muted,align:'right'});
s.speakerNotes.text=`Approx. 35 seconds\n\nSAY\n“Now this looks like a normal dataset. Each row is one song clip. The columns are measurements extracted from its audio: tempo, average signal strength, spectral centre, and an MFCC summary. The dots stand for the other 37 feature columns we cannot fit on this slide. These four rows are real FMA Small tracks. Food, for example, has an estimated tempo of 161.5 BPM and a spectral centroid around 3,057 hertz. The song name helps us read the table; the model does not use it. During training, the genre label is the answer the model learns to predict, not one of its 41 inputs.”\n\nTRANSITION\n“What do those different kinds of measurement tell us about sound?”\n\nSOURCE AND METHOD\nThe feature values and genre labels are actual training rows from outputs/features.csv: track IDs 2, 4519, 141 and 256. Song titles come from dataset/fma_metadata/tracks.csv. Values are rounded for presentation. Four numeric feature columns are visible: tempo, rms_mean, centroid_mean and mfcc_1_mean. The ellipsis represents 37 omitted numeric feature columns; it is not an additional feature. Song title and genre label are shown for explanation and are excluded from the model inputs. The model's data preparation is in src/analyze_genres.py.`;
s.speakerNotes.setVisible(true);
const png=await deck.export({slide:s,format:'png',scale:1});
await fs.writeFile(preview,new Uint8Array(await png.arrayBuffer()));
await (await PresentationFile.exportPptx(deck)).save(draft);
console.log(JSON.stringify({draft,preview,tableRows}));
