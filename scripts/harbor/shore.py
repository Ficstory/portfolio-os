"""Bake clearance for Hanbada using the same map units as Harbor.tsx."""
from pathlib import Path
import json

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
ART = dict(campus=(0, 0), civic=(23.5, -4), ssafy=(3.7, 16.3), fnda=(24, 13.5),
           pizza=(12.95, 4.21), exam=(13.18, 11.81), survey=(-4.45, 11.85))
# Quarter-unit cells. The largest vessel projection is about 3.3 by 2 units.
units = 4
land = np.zeros((44 * units + 1, 56 * units + 1), dtype=bool)
for name, (x, y) in ART.items():
    alpha = np.asarray(Image.open(ROOT / 'public/harbor' / (name + '.webp')).getchannel('A'))
    v, u = np.where(alpha > 40)
    scale = 20 / alpha.shape[1]
    land[np.rint((v * scale + y - 9.5 + 16) * units).astype(int),
         np.rint((u * scale + x - 10 + 16) * units).astype(int)] = True

blocked = land.copy()
for dy in range(-4, 5):
    for dx in range(-7, 8):
        if (dx / 7.4) ** 2 + (dy / 4.4) ** 2 <= 1:
            blocked |= np.roll(land, (dy, dx), axis=(0, 1))

# Store only the start and end of each occupied span per row.
rows = [np.flatnonzero(np.diff(np.r_[False, row, False])).tolist() for row in blocked]
(ROOT / 'src/components/harbor/shore.json').write_text(json.dumps(rows, separators=(',', ':')) + '\n')
