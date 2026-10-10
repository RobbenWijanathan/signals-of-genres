from pathlib import Path
import re
import sys
import zipfile
from xml.etree import ElementTree as ET

p = Path(sys.argv[1]) if len(sys.argv) > 1 else Path('presentation/Statistically What Makes Music Genres Different - GLANCE 2026 Final.pptx')
with zipfile.ZipFile(p) as z:
    root = ET.fromstring(z.read('ppt/presentation.xml'))
    ns = {'p': 'http://schemas.openxmlformats.org/presentationml/2006/main'}
    ids = root.find('p:sldIdLst', ns)
    hidden = sum(ET.fromstring(z.read(f'ppt/slides/slide{i}.xml')).attrib.get('show') == '0'
                 for i in range(1, len(ids) + 1))
    notes = sum(bool(re.fullmatch(r'ppt/notesSlides/notesSlide\d+\.xml', n)) for n in z.namelist())
    relationships = '\n'.join(z.read(n).decode(errors='ignore') for n in z.namelist() if n.startswith('ppt/slides/_rels/') and n.endswith('.rels'))
    print({'slides': len(ids), 'hidden': hidden, 'notes': notes,
           'slide7_tables': z.read('ppt/slides/slide7.xml').count(b'<a:tbl>'),
           'github_link': 'github.com/RobbenWijanathan/signals-of-genres' in relationships,
           'infographic_link': 'drive.google.com/file/d/13wlr19hOpUT0oMDFaqz6yu6FG3oTjsq6' in relationships})
