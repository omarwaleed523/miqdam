# Turns the renders into the web pictures in public/b. Usage: python pack.py <renders folder> <public/b>
import os, sys; from multiprocessing import Pool; from PIL import Image

def save(job):
    a, b, size, q = job; m = Image.open(a)
    if size: m = m.resize(size, Image.LANCZOS)
    m.save(b, quality=q, alpha_quality=80, method=4)

if __name__ == '__main__':
    src, dst = sys.argv[1:3]
    jobs = [(f'{src}/still/{k}.png', f'{dst}/{k}.webp', None, 84) for k in range(1, 11)]
    jobs += [(f'{src}/spin/{k}-{i}.png', f'{dst}/{k}-{i}.webp', (300, 720), 62) for k in range(1, 11) for i in range(13)]
    jobs += [(f'{src}/scene/{n}.png', f'{dst}/{n}.webp', None, 84) for n in ('trio', 'vials', 'macro') if os.path.exists(f'{src}/scene/{n}.png')]
    with Pool(6) as p: p.map(save, jobs)
