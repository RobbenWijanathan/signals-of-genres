import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {FileBlob,PresentationFile} from 'file:///C:/Users/Robben%27s%20Laptop/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs';
const here=path.dirname(fileURLToPath(import.meta.url));
const root=path.resolve(here,'..','..');
const input=path.join(root,'presentation','Statistically What Makes Music Genres Different - GLANCE 2026 Final - Dataset Slide.pptx');
const p=await PresentationFile.importPptx(await FileBlob.load(input));
const items=p.slides.items.map((s,i)=>({slide:i+1,hidden:s.hidden,title:s.shapes.items.filter(z=>z.position?.top<95&&z.position?.left>80).map(z=>String(z.text??'').trim()).filter(Boolean).slice(0,2),shapes:s.shapes.items.length,images:s.images.items.length,notes:String(s.speakerNotes?.text??'').slice(0,90)}));
console.log(JSON.stringify({count:items.length,visible:items.filter(x=>!x.hidden).length,items:items.slice(0,28)},null,2));
for(const i of [10,11,12,13,14,15,16,17,18]){
  const b=await p.export({slide:p.slides.items[i-1],format:'png',scale:1});
  await fs.writeFile(path.join(here,`current-slide-${String(i).padStart(2,'0')}.png`),new Uint8Array(await b.arrayBuffer()));
}
