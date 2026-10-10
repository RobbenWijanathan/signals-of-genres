import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {FileBlob,PresentationFile} from 'file:///C:/Users/Robben%27s%20Laptop/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs';
const here=path.dirname(fileURLToPath(import.meta.url));
const root=path.resolve(here,'..','..');
const input=path.join(root,'presentation','Statistically What Makes Music Genres Different - GLANCE 2026 Final - Kruskal and Genre Borders.pptx');
const p=await PresentationFile.importPptx(await FileBlob.load(input));
console.log(JSON.stringify({count:p.slides.items.length,visible:p.slides.items.filter(s=>!s.hidden).length,slides:[17,18,19,20].map(i=>{const s=p.slides.items[i-1];return {index:i,hidden:s.hidden,notes:s.speakerNotes.text,shapes:s.shapes.items.map(z=>({text:String(z.text??''),position:z.position})).filter(z=>z.text&&z.text!=='[object Object]'),images:s.images.items.length}})},null,2));
for(const i of [18,19]){const b=await p.export({slide:p.slides.items[i-1],format:'png',scale:1});await fs.writeFile(path.join(here,`current-jenga-${i}.png`),new Uint8Array(await b.arrayBuffer()))}
