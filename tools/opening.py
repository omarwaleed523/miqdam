# Develops the scroll sequence and adds the spray. Used by pack.py.
import cv2, numpy as np; from PIL import Image; from grade import blur, grade
N = 36; r = np.random.default_rng(7); M = 9000
born, ang, speed, size, bright = r.uniform(0, .96, M), np.radians(r.normal(9, 8.5, M)), r.gamma(5, .2, M), r.uniform(.6, 1.4, M), r.uniform(.3, 1, M); wob = r.uniform(0, 6.28, M)
def mist(h, w, x0, y0, t):
    """t: 0 to 1 since the button was pressed."""
    P = h // 3; out = np.zeros((h + 2 * P, w + 2 * P), np.float32); u = h / 900; x0 += P; y0 += P   # padded, so the cloud is not cut at the edge
    for i in np.nonzero(born < t)[0]:
        a = t - born[i]; d = speed[i] * (1 - np.exp(-3.4 * a)) * 330 * u; x = x0 + d * np.cos(ang[i]); y = y0 - d * np.sin(ang[i]) - 26 * u * a * a + 5 * u * np.sin(wob[i] + 5 * a) * a
        s = (.8 + d / u * .055 * size[i]) * u; k = int(3 * s) + 1; X, Y = int(x), int(y)
        if X - k < 0 or Y - k < 0 or X + k + 1 > w + 2 * P or Y + k + 1 > h + 2 * P: continue
        yy, xx = np.mgrid[-k:k + 1, -k:k + 1]; out[Y - k:Y + k + 1, X - k:X + k + 1] += np.exp(-(xx ** 2 + yy ** 2) / (2 * s * s)) * bright[i] / (s / u) ** 1.55 * np.exp(-1.1 * a)
    return out[P:-P, P:-P]
def develop(src, i):
    m = np.load(f'{src}/o{i}.npy').astype(np.float32); h, w = m.shape[:2]; t = i / (N - 1); s = (t - .70) / .30
    if s > 0:
        n = cv2.resize(np.random.default_rng(5).random((h // 34, w // 34)).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC)
        f = mist(h, w, *nozzle(t, h, w), s) * (.55 + .9 * n); light = blur(m, 60 * h / 900); m = m + f[..., None] * (light * .55 + np.float32([.16, .13, .09]))
    return Image.fromarray(grade(m, .5, light_row(t), motes=60))
def sm(a, b, t): t = min(1, max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t)
def row(t, z):                                            # where height z lands in the picture, from the camera in bottle.py
    c, tz, fov = 2.2 + .8 * t, 3.3 + 1.05 * sm(.35, .9, t), .44 + .10 * sm(.35, .9, t); return .5 - np.tan(np.arctan2(z - c, 21) - np.arctan2(tz - c, 21)) / (2 * np.tan(fov / 2))
def nozzle(t, h, w): fov = .44 + .10 * sm(.35, .9, t); return w / 2 + .42 / 21 / (2 * np.tan(fov / 2)) * h, row(t, 5.84) * h
def light_row(t): c, tz, fov = 2.2 + .8 * t, 3.3 + 1.05 * sm(.35, .9, t), .44 + .10 * sm(.35, .9, t); return .5 - np.tan(np.arctan2(4.35 - c, 29) - np.arctan2(tz - c, 21)) / (2 * np.tan(fov / 2))
