# Develops the raw renders into the web pictures in public/b. Usage: python pack.py <raw folder> <public/b>
import os, sys; import numpy as np; from multiprocessing import Pool; from PIL import Image
from grade import grade
import opening

LIGHT = {'s': (.5, .469), 'w': (.5, .374), 'c': (.32, .266), 'trio': (.5, .44), 'vials': (.5, .548), 'door': (.5, .5), 'wdoor': (.5, .41), 'og': (.64, .448)}   # where the light behind the screen sits
def save(m, path, size, q): (m.resize(size, Image.LANCZOS) if m.size != size else m).save(path, quality=q, method=6)
def one(job):
    src, dst, n = job
    if n[0] == 'o' and n[1:].isdigit(): return save(opening.develop(src, int(n[1:])), f'{dst}/o/{n[1:]}.webp', (640, 800), 62)
    kind = n.rstrip('0123456789'); m = Image.fromarray(grade(np.load(f'{src}/{n}.npy').astype(np.float32), *LIGHT[kind]))
    if kind == 'og': return m.save(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'labels', 'og.png'))   # og.html puts the lettering on it
    save(m, f'{dst}/{n}.webp', (900, 1125) if kind == 'c' else m.size, 80)
    if kind == 's': save(m, f'{dst}/t{n[1:]}.webp', (540, 675), 78)
if __name__ == '__main__':
    src, dst = sys.argv[1:3]; os.makedirs(f'{dst}/o', exist_ok=True)
    with Pool(5) as p: p.map(one, [(src, dst, f[:-4]) for f in sorted(os.listdir(src)) if f.endswith('.npy')], 1)
