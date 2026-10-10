import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {FileBlob,PresentationFile} from 'file:///C:/Users/Robben%27s%20Laptop/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs';

const here=path.dirname(fileURLToPath(import.meta.url));
const root=path.resolve(here,'..','..');
const source=path.join(root,'presentation','Statistically What Makes Music Genres Different - GLANCE 2026 Final.pptx');
const draft=path.join(here,'slide7-table-draft.pptx');
const preview=path.join(here,'slide7-table-preview.png');
const C={paper:'#F7F4EC',white:'#FFFDF8',ink:'#191919',muted:'#525A58',teal:'#1C8B8F',tealLight:'#D8EFEA',coral:'#D45942',coralLight:'#F4D8D1',goldLight:'#F3E7BF',blueLight:'#DCE6F0',lilac:'#E9DCE7',magenta:'#C31989',purple:'#48298A',red:'#D62B3C'};
const HEAD='Chakra Petch Medium',BODY='Fira Code';

const featureLines=(await fs.readFile(path.join(root,'outputs','features.csv'),'utf8')).split(/\r?\n/);
const names=featureLines[0].split(','),values=featureLines[1].split(',');
const row=Object.fromEntries(names.map((name,i)=>[name,values[i]]));
if(row.track_id!=='2'||row.genre!=='Hip-Hop')throw new Error('Saved feature row no longer matches track 2');
const pcm=await fs.readFile(path.join(here,'track2-at-5s.f32'));
const sampleValues=Array.from({length:5},(_,i)=>pcm.readFloatLE(i*4));
const expected=[-.012331,.001231,.018556,.034532,.055109];
sampleValues.forEach((v,i)=>{if(Math.abs(v-expected[i])>.000001)throw new Error('Waveform preview changed')});

function shape(s,geometry,x,y,w,h,fill='none',line='none',lw=0){return s.shapes.add({geometry,position:{left:x,top:y,width:w,height:h},fill,line:{style:'solid',fill:line,width:lw}})}
function txt(s,str,x,y,w,h,o={}){const z=shape(s,'textbox',x,y,w,h);z.text=str;z.text.style={fontSize:o.size??18,bold:o.bold??false,color:o.color??C.ink,typeface:o.font??BODY,alignment:o.align??'left',verticalAlignment:o.valign??'middle',autoFit:'shrinkText',wrap:'square',insets:0};return z}
function panel(s,x,y,w,h,fill=C.white){return shape(s,'rect',x,y,w,h,fill,C.ink,1)}

const deck=await PresentationFile.importPptx(await FileBlob.load(source));
const s=deck.slides.items[6];
if(!s||deck.slides.items.length!==64)throw new Error('Unexpected edited deck structure');
s.shapes.deleteAll();
for(const im of [...s.images.items])s.images.deleteById(im.id);
for(const table of [...(s.tables?.items??[])])table.delete();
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

txt(s,'BEFORE  /  WAVEFORM',44,200,367,32,{size:19,bold:true,font:HEAD});
txt(s,'AFTER  /  FEATURE ROW',547,200,370,32,{size:19,bold:true,font:HEAD});
txt(s,'5 samples near 5 seconds',44,231,370,23,{size:12.5,color:C.muted});
txt(s,'5 of 41 saved values',547,231,370,23,{size:12.5,color:C.muted});

const rawRows=[['Sample','Amplitude'],...sampleValues.map((v,i)=>[String(i+1),`${v>=0?'+':''}${v.toFixed(6)}`])];
const featureRows=[['Feature','Value'],['tempo',`${Number(row.tempo).toFixed(2)} BPM`],['rms_mean',Number(row.rms_mean).toFixed(6)],['centroid_mean',`${Number(row.centroid_mean).toFixed(3)} Hz`],['zcr_mean',Number(row.zcr_mean).toFixed(6)],['mfcc_1_mean',Number(row.mfcc_1_mean).toFixed(3)]];
function addDataTable(x,rows,headerFill){
 const table=s.tables.add({rows:6,columns:2,left:x,top:263,width:373,height:190,columnWidths:[190,183],values:rows});
 table.styleOptions={headerRow:true,bandedRows:false};
 table.borders.assign({style:'solid',fill:'#838985',width:.7});
 for(let r=0;r<6;r++){
   table.rows[r].height=r===0?34:31.2;
   for(let c=0;c<2;c++){
     const cell=table.getCell(r,c);
     cell.fill=r===0?headerFill:C.white;
     cell.text.style={fontSize:r===0?15:14,bold:r===0,color:C.ink,typeface:r===0?HEAD:BODY,alignment:c===1?'right':'left',verticalAlignment:'middle',autoFit:'shrinkText',wrap:'none',insets:5};
   }
 }
 return table;
}
addDataTable(43,rawRows,C.coralLight);
addDataTable(544,featureRows,C.tealLight);
txt(s,'→',440,322,61,54,{size:44,bold:true,font:HEAD,align:'center'});
txt(s,'One real FMA clip: 000002.mp3. Features summarize the full clip, not just these five samples.',44,471,835,24,{size:11.5,color:C.muted});
txt(s,'07 / 22',851,503,68,15,{size:9,color:C.muted,align:'right'});
s.speakerNotes.text=`Approx. 35 seconds\n\nSAY\n“This is one real FMA clip, 000002.mp3. On the left are five decoded waveform amplitudes near the five-second mark. By themselves, they tell us almost nothing about the music. The extractor looks across the whole clip and saves 41 measurements. Five real values from that saved row are on the right: tempo, RMS, spectral centroid, zero-crossing rate, and the first MFCC mean. The model sees the whole 41-number row, not these five sample values.”\n\nTRANSITION\n“What do those groups of measurements describe?”\n\nSOURCE AND METHOD\nLeft: dataset/fma_small/000/000002.mp3, decoded with FFmpeg near 5 seconds as mono 22,050-Hz float PCM; only five consecutive samples are shown. Right: outputs/features.csv, track_id 2, training split; original extraction used librosa as documented in src/extract_features.py. The two decoders may differ slightly in individual resampled amplitudes. The displayed feature values are the saved project outputs, not recomputed from the five shown samples.`;
s.speakerNotes.setVisible(true);
const png=await deck.export({slide:s,format:'png',scale:1});
await fs.writeFile(preview,new Uint8Array(await png.arrayBuffer()));
await (await PresentationFile.exportPptx(deck)).save(draft);
console.log(JSON.stringify({draft,preview,source,rawRows,featureRows}));
