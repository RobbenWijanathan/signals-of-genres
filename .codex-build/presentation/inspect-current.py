from pathlib import Path
from pypdf import PdfReader
from zipfile import ZipFile
from xml.etree import ElementTree as ET
import json

root = Path(r"C:\Users\Robben's Laptop\OneDrive\Documents\Personal Projects\signals-of-genres")
paths = [
    Path(r"C:\Users\Robben's Laptop\OneDrive\Desktop\GLANCE_ROBBEN WIJANATHAN.pdf"),
    Path(r"C:\Users\Robben's Laptop\Downloads\Teknis Babak Presentasi Final GLANCE Competition.pdf"),
]
for p in paths:
    reader = PdfReader(p)
    print("\n### PDF", p, "PAGES", len(reader.pages))
    for i, page in enumerate(reader.pages, 1):
        print(f"\n--- PAGE {i} ---\n{page.extract_text(extraction_mode='layout') or ''}")

ns = {"p": "http://schemas.openxmlformats.org/presentationml/2006/main", "a": "http://schemas.openxmlformats.org/drawingml/2006/main"}
ppt = root / "presentation" / "Signals of Genres - Story Presentation.pptx"
with ZipFile(ppt) as z:
    slides = sorted((x for x in z.namelist() if x.startswith("ppt/slides/slide") and x.endswith(".xml")), key=lambda x: int(x.rsplit("slide", 1)[1].split(".")[0]))
    print("\n### DECK", ppt, "SLIDES", len(slides))
    for i, name in enumerate(slides, 1):
        xml = ET.fromstring(z.read(name))
        hidden = xml.attrib.get("show") == "0"
        if i > 25 and hidden:
            continue
        texts = [t.text or "" for t in xml.findall(".//a:t", ns)]
        note_name = f"ppt/notesSlides/notesSlide{i}.xml"
        note_texts = []
        if note_name in z.namelist():
            nx = ET.fromstring(z.read(note_name))
            note_texts = [t.text or "" for t in nx.findall(".//a:t", ns)]
        print(json.dumps({"slide": i, "hidden": hidden, "text": texts, "notes": note_texts[:5]}, ensure_ascii=False))
