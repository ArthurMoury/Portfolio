"""Prepara as imagens do site: texturas geradas e variantes WebP por dispositivo.
Uso: python tools/imagens.py [pasta-com-os-PNGs-originais]"""
import sys, os, glob
from PIL import Image
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'public')); T = os.path.join(R, 'textures'); os.makedirs(T, exist_ok=True)
def save(im, path, q=82): im.save(path, 'WEBP', quality=q, method=6); print(os.path.relpath(path, R), im.size, os.path.getsize(path) // 1024, 'KB')
if len(sys.argv) > 1:
    o = lambda n: Image.open(os.path.join(sys.argv[1], n + '.png')).convert('RGB')
    save(o('estudio').resize((1024, 512), Image.LANCZOS), T + '/estudio.webp', 90)
    for n in ('nuvens-a', 'nuvens-b'):
        im = o(n); save(im.resize((1280, round(1280 * im.height / im.width)), Image.LANCZOS), f'{T}/{n}.webp', 80)
    im = o('cordilheira'); save(im.crop((0, int(im.height * .42), im.width, im.height)).resize((2048, 396), Image.LANCZOS), T + '/cordilheira.webp', 84)
    save(o('metal').resize((512, 512), Image.LANCZOS), T + '/metal.webp', 78)
for n in ('mesa-luz', 'mesa-tela'):
    p = f'{T}/{n}.png'
    if os.path.exists(p): save(Image.open(p).convert('L'), f'{T}/{n}.webp', 88); os.remove(p)
# Parede e projetos: 1280 para telas grandes, 640 para celular
os.makedirs(R + '/wall', exist_ok=True)
for p in sorted(glob.glob(R + '/projects/*.*')):
    if p.endswith('.svg'): continue
    n = os.path.splitext(os.path.basename(p))[0]; im = Image.open(p).convert('RGB')
    for w, s in ((1280, ''), (640, '-m')):
        k = min(1, w / im.width); save(im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS), f'{R}/wall/{n}{s}.webp', 84)
for p in sorted(glob.glob(R + '/certificates/certificate-??.webp')):
    im = Image.open(p).convert('RGB'); k = min(1, 960 / im.width)
    save(im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS), p.replace('.webp', '-md.webp'), 82)
im = Image.open(R + '/images/arthur-profile.webp').convert('RGB'); save(im.resize((96, 96), Image.LANCZOS), R + '/images/arthur-avatar.webp', 86)
