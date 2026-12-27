"""Optional artwork preparation only; not a website or CLI dependency.
Usage: python prepare-folio.py rendered.png web/src/art/folio.webp
Requires Pillow and NumPy in the artist's environment.
"""
import sys
from pathlib import Path
from PIL import Image
import numpy as np

data = np.asarray(Image.open(sys.argv[1]).convert("RGBA"), dtype=np.float32) / 255
rgb, alpha = data[:, :, :3], data[:, :, 3:4]
radius = 3
padded = np.pad(data, ((radius, radius), (radius, radius), (0, 0)), mode="edge")
acc = np.zeros_like(rgb)
total = np.zeros_like(alpha)
for dy in range(-radius, radius + 1):
    for dx in range(-radius, radius + 1):
        sample = padded[radius + dy:radius + dy + rgb.shape[0],
                        radius + dx:radius + dx + rgb.shape[1]]
        rgb_diff = np.sum((sample[:, :, :3] - rgb)**2, axis=2, keepdims=True)
        alpha_diff = (sample[:, :, 3:4] - alpha)**2
        weight = np.exp(-(dx*dx + dy*dy) / (2*1.65**2)
                        - rgb_diff / (2*.105**2) - alpha_diff / (2*.08**2))
        acc += weight * sample[:, :, :3]
        total += weight
clean = acc / np.maximum(total, 1e-7)
rgb = np.clip(.08 * rgb + .92 * clean, 0, 1)
pixels = np.concatenate((rgb, alpha), axis=-1)
out = Image.fromarray(np.rint(pixels * 255).astype(np.uint8), "RGBA")
target = Path(sys.argv[2])
target.parent.mkdir(parents=True, exist_ok=True)
out.save(target, quality=86, method=6)
