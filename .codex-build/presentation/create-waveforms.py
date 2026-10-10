from pathlib import Path
import json
import subprocess
import numpy as np

root = Path(__file__).resolve().parents[2]
out = root / '.codex-build' / 'presentation' / 'opening-waveforms.json'

def envelope(source):
    raw = subprocess.run(
        ['ffmpeg', '-v', 'error', '-i', str(source), '-f', 'f32le', '-ac', '1', '-ar', '22050', '-'],
        check=True, capture_output=True,
    ).stdout
    samples = np.frombuffer(raw, dtype=np.float32)[:22050 * 10]
    bins = 260
    windows = samples[:len(samples) // bins * bins].reshape(bins, -1)
    return {'lower': windows.min(axis=1).round(4).tolist(),
            'upper': windows.max(axis=1).round(4).tolist(),
            'sample_rate': 22050,
            'duration_seconds': round(len(samples) / 22050, 3)}

data = {
    'strokes': envelope(root / 'presentation' / 'audio' / 'the strokes last night.mp3'),
    'm83': envelope(root / 'presentation' / 'audio' / 'm83 midnight city.mp3'),
}
out.write_text(json.dumps(data), encoding='utf-8')
print(out)
