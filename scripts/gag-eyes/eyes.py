# Cuts the moving-eye assets for gag mode out of the portrait (src/img/gag/).
# Needs Pillow and a PNG of src/img/profile-dark-bg.webp saved as p.png next to
# this script (sips -s format png ... --out p.png). eyes.json holds the eye
# outlines and iris circles in photo pixels; run from this folder with: python3 eyes.py

from PIL import Image, ImageDraw, ImageFilter
import json, sys
im = Image.open('p.png').convert('RGB')
EYES = json.load(open('eyes.json'))
def bez(p0, c, p2, n=40):
    return [((1-t)**2*p0[0]+2*(1-t)*t*c[0]+t*t*p2[0], (1-t)**2*p0[1]+2*(1-t)*t*c[1]+t*t*p2[1]) for t in [i/n for i in range(n+1)]]
def ctrl(p0, m, p2): return (2*m[0]-0.5*(p0[0]+p2[0]), 2*m[1]-0.5*(p0[1]+p2[1]))
out = {}
for name, e in EYES.items():
    a, b, top, bot = e['a'], e['b'], e['top'], e['bot']
    poly = bez(a, ctrl(a, top, b), b) + bez(b, ctrl(b, bot, a), a)
    x0, y0, x1, y1 = e['box']
    S = 4  # supersample
    m = Image.new('L', ((x1-x0)*S, (y1-y0)*S), 0)
    ImageDraw.Draw(m).polygon([((x-x0)*S, (y-y0)*S) for x, y in poly], fill=255)
    m = m.resize((x1-x0, y1-y0), Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.2))
    mm = Image.new('RGBA', m.size, (255, 255, 255, 0)); mm.putalpha(m); mm.save(f'out/eye-{name}-mask.png')
    # iris: circular crop with soft edge
    cx, cy, r = e['iris']
    R = r + 4
    ir = im.crop((cx-R, cy-R, cx+R, cy+R))
    am = Image.new('L', (R*2*S, R*2*S), 0)
    ImageDraw.Draw(am).ellipse((4*S, 4*S, (R*2-4)*S, (R*2-4)*S), fill=255)
    am = am.resize((R*2, R*2), Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.5))
    ir.putalpha(am)
    ir.save(f'out/eye-{name}-iris.png')
    # preview: outline on crop
    pv = im.crop((x0-40, y0-40, x1+40, y1+40)).resize(((x1-x0+80)*3, (y1-y0+80)*3))
    d = ImageDraw.Draw(pv)
    d.line([((x-x0+40)*3, (y-y0+40)*3) for x, y in poly] + [((poly[0][0]-x0+40)*3, (poly[0][1]-y0+40)*3)], fill=(0,255,0), width=2)
    d.ellipse(((cx-r-x0+40)*3, (cy-r-y0+40)*3, (cx+r-x0+40)*3, (cy+r-y0+40)*3), outline=(255,0,255), width=2)
    pv.save(f'preview-{name}.png')
