import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { FileBlob, PresentationFile } from "file:///C:/Users/Robben%27s%20Laptop/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs";
const here=path.dirname(fileURLToPath(import.meta.url));
const root=path.resolve(here,"..","..");
const input=path.join(root,"presentation","Signals of Genres - Story Presentation.pptx");
const out=path.join(here,"current-render");
await fs.mkdir(out,{recursive:true});
const p=await PresentationFile.importPptx(await FileBlob.load(input));
console.log(JSON.stringify({slides:p.slides.items.length,visible:p.slides.items.filter(s=>!s.hidden).length,slideSize:p.slideSize}));
for(let i=0;i<17;i++){
  const b=await p.export({slide:p.slides.items[i],format:"png",scale:1});
  await fs.writeFile(path.join(out,`slide-${String(i+1).padStart(2,"0")}.png`),new Uint8Array(await b.arrayBuffer()));
}
