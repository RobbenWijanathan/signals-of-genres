import fs from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { FileBlob, PresentationFile } from "file:///C:/Users/Robben%27s%20Laptop/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs";

const input = new URL("./source.pptx", import.meta.url);
const presentation = await PresentationFile.importPptx(await FileBlob.load(fileURLToPath(input)));
console.log(JSON.stringify({
  slideCount: presentation.slides.items.length,
  slideSize: presentation.slideSize,
  firstSlides: presentation.slides.items.slice(0, 12).map((s, i) => ({
    slide: i + 1,
    hidden: s.hidden,
    shapeCount: s.shapes.items.length,
    imageCount: s.images.items.length,
  })),
}, null, 2));

const snapshot = await presentation.inspect({
  kind: "slide,textbox,shape,image,notes,layout",
  range: { start: 1, end: 11 },
  maxChars: 40000,
});
await fs.writeFile(new URL("./inspect.ndjson", import.meta.url), snapshot.ndjson ?? "", "utf8");
