import fs from 'node:fs/promises';
import fsSync from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import crypto from 'node:crypto';

const here=path.dirname(fileURLToPath(import.meta.url));
const root=path.resolve(here,'..','..');
const skill=`C:/Users/Robben's Laptop/.codex/plugins/cache/openai-primary-runtime/presentations/26.1007.11041/skills/presentations`;
const source=path.join(root,'presentation','Signals of Genres - Story Presentation.pptx');
const draft=path.join(root,'presentation','Signals of Genres - GLANCE Refined.draft.pptx');
const final=path.join(root,'presentation','Signals of Genres - GLANCE Refined.pptx');
const staging=path.join(here,'finalizer');
const runtimePy=`C:/Users/Robben's Laptop/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe`;
await fs.mkdir(staging,{recursive:true});
// The sandbox's Windows async realpath fails on OneDrive even though the sync API succeeds.
fs.realpath=async (p)=>fsSync.realpathSync(p);
const hash=crypto.createHash('sha256').update(await fs.readFile(source)).digest('hex');
const {finalizePresentation}=await import(pathToFileURL(path.join(skill,'container_tools','artifact_tool_utils.mjs')).href);
const result=await finalizePresentation({
  workspaceDir:root,
  candidatePath:draft,
  finalPath:final,
  pythonExecutable:runtimePy,
  integrityValidatorPath:path.join(skill,'container_tools','inspect_presentation_package_integrity.py'),
  layoutValidatorPath:path.join(here,'validate-visible-slides.py'),
  layoutArgs:['--expected-slide-size-emu','9144000,5143500','--validate-bullet-geometry','--validate-heading-fit'],
  fontPolicy:{basis:'reference',families:['Chakra Petch Medium','Fira Code'],referencePath:source,referenceSha256:hash},
  requiredNativeTableOwnerSlides:[],
  requiredNativeChartOwnerSlides:[],
  verifyArtifactToolImport:true,
  receiptPath:path.join(staging,'refined.validation.json'),
});
console.log(JSON.stringify({final,result},null,2));
