# Develops the raw renders: glow, light shafts, dust, film curve. Usage: python grade.py <in.npy> <out.png> [light x] [light y] [shafts]
import sys
import cv2, numpy as np

def shafts(m, cx, cy, reach=.55, n=7):
    """Radial blur away from the light: each pass doubles the number of samples."""
    h, w = m.shape[:2]
    for i in range(n):
        s = 1 + reach / 2 ** (n - i); m = .5 * m + .5 * cv2.warpAffine(m, np.float32([[s, 0, cx * (1 - s)], [0, s, cy * (1 - s)]]), (w, h), borderMode=cv2.BORDER_REPLICATE)
    return m
def blur(m, r):
    q = max(1, int(r / 6)); t = cv2.resize(m, None, fx=1 / q, fy=1 / q, interpolation=cv2.INTER_AREA) if q > 1 else m
    return cv2.resize(cv2.GaussianBlur(t, (0, 0), r / q), (m.shape[1], m.shape[0]), interpolation=cv2.INTER_CUBIC)
def dust(h, w, cx, cy, n, seed, unit):
    r, o = np.random.default_rng(seed), np.zeros((h, w), np.float32)
    for _ in range(n):
        a, d = r.uniform(0, 6.283), abs(r.normal(0, .42)) * h; x, y = int(cx + d * np.cos(a) * .8), int(cy + d * np.sin(a) * .8); s = r.choice([1.2, 1.6, 2.2, 5, 9], p=[.4, .3, .18, .08, .04]) * unit
        t = np.zeros((h, w), np.uint8); cv2.circle(t, (x, y), max(1, int(s)), 255, -1, cv2.LINE_AA); o += t.astype(np.float32) / 255 * r.uniform(.2, 1) * (1 if s < 4 * unit else .09)
    return cv2.GaussianBlur(o, (0, 0), .8 * unit)
def curve(x):                                            # ACES film curve (Narkowicz fit)
    return np.clip(x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14), 0, 1)
def grade(m, lx=.5, ly=.42, ray=.4, motes=130, seed=3, exposure=.8):
    h, w = m.shape[:2]; cx, cy = lx * w, ly * h; u = h / 1350
    y = m.max(2, keepdims=True); hot = m * np.clip(y - .35, 0, 6) / np.maximum(y, 1e-4); r = shafts(blur(hot, 3 * u), cx, cy)
    glow = .10 * blur(hot, 10 * u) + .10 * blur(hot, 38 * u) + .10 * blur(hot, 120 * u)
    o = m + glow + ray * r
    if motes: o = o + dust(h, w, cx, cy, motes, seed, u)[..., None] * (blur(hot, 90 * u) * 3 + .03 * np.float32([.35, .65, 1]))
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); v = np.hypot((xx - w / 2) / (w * .62), (yy - h * .46) / (h * .66)); o = o * np.clip(1.25 - .75 * v ** 2.2, 0, 1)[..., None]
    o = np.maximum(o * exposure, 0); y = (o @ np.float32([.2126, .7152, .0722]))[..., None]; o = curve(y + (o - y) * .86)   # a little less colour keeps gold from turning orange
    return (np.where(o <= .0031308, o * 12.92, 1.055 * np.maximum(o, 1e-6) ** (1 / 2.4) - .055) * 255 + np.random.default_rng(1).uniform(-.6, .6, o.shape)).clip(0, 255).astype(np.uint8)
if __name__ == '__main__':
    a = sys.argv; cv2.imwrite(a[2], grade(np.load(a[1]).astype(np.float32), *map(float, a[3:]))[..., ::-1])
