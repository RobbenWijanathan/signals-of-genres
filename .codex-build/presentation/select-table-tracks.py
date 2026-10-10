import csv
from pathlib import Path

root = Path(__file__).resolve().parents[2]
with (root / 'dataset/fma_metadata/tracks.csv').open(newline='', encoding='utf-8') as stream:
    reader = csv.reader(stream)
    groups, names = next(reader), next(reader)
    next(reader)
    title_col = next(i for i, pair in enumerate(zip(groups, names)) if pair == ('track', 'title'))
    artist_col = next(i for i, pair in enumerate(zip(groups, names)) if pair == ('artist', 'name'))
    titles = {row[0]: (row[title_col], row[artist_col]) for row in reader if row and row[0].isdigit()}

with (root / 'outputs/features.csv').open(newline='', encoding='utf-8') as stream:
    rows = list(csv.DictReader(stream))

for genre in ['Hip-Hop', 'Rock', 'Electronic', 'Folk', 'Pop', 'Instrumental']:
    candidates = [row for row in rows if row['genre'] == genre and row['split'] == 'training'
                  and row['track_id'] in titles and 3 <= len(titles[row['track_id']][0]) <= 22]
    for row in candidates[:5]:
        title, artist = titles[row['track_id']]
        print(genre, row['track_id'], repr(title), repr(artist),
              'tempo', round(float(row['tempo']), 1),
              'rms', round(float(row['rms_mean']), 3),
              'centroid', round(float(row['centroid_mean'])),
              'mfcc1', round(float(row['mfcc_1_mean']), 1))
