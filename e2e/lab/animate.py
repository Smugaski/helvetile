"""Turns the frames that pictures.mjs filmed into a GIF."""

import json
import sys
from pathlib import Path

from PIL import Image

STEP = 0.04
HOLD_MS = 1300

folder, target = Path(sys.argv[1]), sys.argv[2]
times = json.loads((folder / "times.json").read_text())

# The browser sends far more frames than a GIF needs, so keep one every STEP seconds.
kept = [0]
for index, time in enumerate(times):
    if time - times[kept[-1]] >= STEP:
        kept.append(index)
if kept[-1] != len(times) - 1:
    kept.append(len(times) - 1)

images = [Image.open(folder / f"{index}.png").convert("RGB") for index in kept]
palette = images[0].quantize(64)
frames = [image.quantize(palette=palette, dither=Image.Dither.NONE) for image in images]
waits = [round((times[b] - times[a]) * 1000) for a, b in zip(kept, kept[1:])] + [HOLD_MS]
frames[0].save(target, save_all=True, append_images=frames[1:], duration=waits, loop=0, optimize=True)
print(f"{len(frames)} frames")
