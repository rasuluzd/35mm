# Generates the tileable micro-surface map used by logo.py for the machined aluminium mark.
#   R = micro-scratches (hairline, mostly along the brushing, a few stray), G = brushing streaks,
#   B = low-frequency handling / polishing variation.
# Run with the Python 3.13 that has numpy + Pillow:  python logo_textures.py
# Deterministic (fixed seed), so the committed PNG can always be rebuilt byte-for-byte in content.
import os
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, "textures", "logo-metal-micro.png")
N = 1024
rng = np.random.default_rng(3535)


def spectral(sigma_x, sigma_y, power=1.0):
    """Periodic (tileable) noise: white noise shaped by an anisotropic Gaussian in frequency space."""
    white = rng.standard_normal((N, N))
    fy = np.fft.fftfreq(N)[:, None]
    fx = np.fft.fftfreq(N)[None, :]
    # sigma in pixels -> Gaussian blur kernel in frequency domain
    kernel = np.exp(-2 * (np.pi ** 2) * ((fx * sigma_x) ** 2 + (fy * sigma_y) ** 2)) ** power
    field = np.real(np.fft.ifft2(np.fft.fft2(white) * kernel))
    field -= field.mean()
    return field / (field.std() + 1e-9)


def normalise(a, lo=0.5, hi=99.5):
    a0, a1 = np.percentile(a, lo), np.percentile(a, hi)
    return np.clip((a - a0) / (a1 - a0), 0, 1)


# G: brushing. Long horizontal streaks at several scales (fine grain dominates).
brush = 0.55 * spectral(90, 0.6) + 0.30 * spectral(220, 1.6) + 0.15 * spectral(400, 5)
brush = normalise(brush)

# B: soft handling / polishing variation, very low frequency.
blotch = normalise(0.7 * spectral(70, 70) + 0.3 * spectral(20, 26))

# R: hairline scratches, splatted with wrap-around so the tile stays seamless.
acc = np.zeros((N, N), dtype=np.float64)


def splat(x, y, w):
    x0 = np.floor(x).astype(int)
    y0 = np.floor(y).astype(int)
    fx, fy = x - x0, y - y0
    for dx, dy, k in ((0, 0, (1 - fx) * (1 - fy)), (1, 0, fx * (1 - fy)), (0, 1, (1 - fx) * fy), (1, 1, fx * fy)):
        np.add.at(acc, ((y0 + dy) % N, (x0 + dx) % N), w * k)


for i in range(900):
    along = rng.random() < 0.78
    angle = rng.normal(0, np.radians(6)) if along else rng.uniform(0, np.pi)
    length = rng.lognormal(np.log(60 if along else 28), 0.7)
    length = min(length, 600)
    strength = rng.uniform(0.25, 1.0) * (0.8 if along else 1.0)
    x0, y0 = rng.uniform(0, N), rng.uniform(0, N)
    steps = max(4, int(length * 2))
    t = np.linspace(0, 1, steps)
    # a faint bow, as a real hand-made scratch never runs perfectly straight
    bow = rng.normal(0, 0.02) * length * (t * (1 - t)) * 4
    xs = x0 + np.cos(angle) * length * t - np.sin(angle) * bow
    ys = y0 + np.sin(angle) * length * t + np.cos(angle) * bow
    # taper at both ends
    w = strength * np.sin(np.pi * np.clip(t, 0, 1)) ** 0.6 * 0.5
    splat(xs, ys, w)

# a couple of fine "sleeks" (long, very light polishing arcs)
for i in range(14):
    x0, y0 = rng.uniform(0, N), rng.uniform(0, N)
    r = rng.uniform(300, 900)
    a0 = rng.uniform(0, 2 * np.pi)
    span = rng.uniform(0.15, 0.4)
    t = np.linspace(a0, a0 + span, int(r * span * 2))
    splat(x0 + r * np.cos(t), y0 + r * np.sin(t), np.full(t.shape, 0.12))

scratch = np.clip(acc, 0, 1)
scratch = np.clip(scratch / max(np.percentile(scratch[scratch > 0], 97), 1e-6), 0, 1)

rgb = np.stack([scratch, brush, blotch], axis=-1)
os.makedirs(os.path.dirname(OUT), exist_ok=True)
Image.fromarray((rgb * 255 + 0.5).astype(np.uint8), "RGB").save(OUT, optimize=True)
print("wrote", OUT, os.path.getsize(OUT))
