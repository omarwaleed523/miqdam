# Develops the raw renders into the web pictures in public/b. Usage: python pack.py <raw folder> <public/b>
import os, sys; import numpy as np; from multiprocessing import Pool; from PIL import Image
from grade import grade
import opening

LIGHT = {'s': (.5, .469), 'r': (.5, .469), 'w': (.5, .374), 'rw': (.5, .374), 'c': (.32, .266), 'trio': (.5, .44), 'vials': (.5, .548), 'door': (.5, .5), 'wdoor': (.5, .41), 'og': (.64, .448)}   # where the light behind the screen sits
def save(m, path, size, q): (m.resize(size, Image.LANCZOS) if m.size != size else m).save(path, quality=q, method=6)
def one(job):
    src, dst, n = job
    kind = n.rstrip('0123456789'); i = n[len(kind):]
    if kind in ('o', 'ow'): return save(opening.develop(src, n), f'{dst}/{kind}/{i}.webp', (640, 800) if kind == 'o' else (1440, 810), 58)
    m = Image.fromarray(grade(np.load(f'{src}/{n}.npy').astype(np.float32), *LIGHT[kind]))
    if kind == 'og': return m.save(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'labels', 'og.png'))   # og.html puts the lettering on it
    if kind in ('r', 'rw'): return save(m, f'{dst}/{kind}/{i}.webp', m.size, 58)
    save(m, f'{dst}/{n}.webp', (900, 1125) if kind == 'c' else m.size, 80)
    if kind == 's': save(m, f'{dst}/t{i}.webp', (540, 675), 78)
    if kind in ('s', 'w'): turn = 'r' if kind == 's' else 'rw'; save(m, f'{dst}/{turn}/{15 * int(i) - 15}.webp', (640, 800) if kind == 's' else (1280, 720), 58)   # the rooms are also the ends of each turn
if __name__ == '__main__':
    src, dst = sys.argv[1:3]; [os.makedirs(f'{dst}/{d}', exist_ok=True) for d in ('o', 'ow', 'r', 'rw')]
    with Pool(5) as p: p.map(one, [(src, dst, f[:-4]) for f in sorted(os.listdir(src)) if f.endswith('.npy')], 1)
