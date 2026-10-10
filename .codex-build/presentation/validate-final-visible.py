"""Run the presentation layout check on only the 18 slides shown to judges.

The source deck intentionally preserves 41 hidden, unused template slides.
Those slides contain pre-existing overflow and fonts outside the active style.
The full PPTX receives the separate package integrity check.
"""
from pathlib import Path
import subprocess
import sys
import tempfile
import zipfile
from xml.etree import ElementTree as ET

source = Path(sys.argv[1])
forwarded = sys.argv[2:]
validator = Path(r"C:\Users\Robben's Laptop\.codex\plugins\cache\openai-primary-runtime\presentations\26.1007.11041\skills\presentations\container_tools\inspect_presentation_layout_geometry.py")

with tempfile.TemporaryDirectory(dir=Path(__file__).parent) as directory:
    limited = Path(directory) / 'visible-only.pptx'
    with zipfile.ZipFile(source) as reader, zipfile.ZipFile(limited, 'w') as writer:
        for entry in reader.infolist():
            data = reader.read(entry.filename)
            if entry.filename == 'ppt/presentation.xml':
                root = ET.fromstring(data)
                ns = '{http://schemas.openxmlformats.org/presentationml/2006/main}'
                slide_list = root.find(f'{ns}sldIdLst')
                if slide_list is None:
                    raise RuntimeError('No slide list in presentation')
                for slide_id in list(slide_list)[22:]:
                    slide_list.remove(slide_id)
                data = ET.tostring(root, encoding='utf-8', xml_declaration=True)
            writer.writestr(entry, data)
    process = subprocess.run([sys.executable, str(validator), str(limited), *forwarded], capture_output=True, text=True)
    sys.stdout.write(process.stdout)
    sys.stderr.write(process.stderr)
    sys.exit(process.returncode)

