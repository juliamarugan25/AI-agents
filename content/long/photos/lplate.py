# Composite a Spanish "L" (V-13, conductor novel) plate onto a photo: green, white L, 150x195 mm,
# letter 150 x 105 mm with a 30 mm stroke (RGVehículos anexo XI V-13).
import sys
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
src, dst, cx, cy, h, rot = sys.argv[1], sys.argv[2], *map(float, sys.argv[3:7])
k = 8; W, H = 150 * k, 195 * k
p = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(p)
d.rounded_rectangle([0, 0, W - 1, H - 1], radius=14 * k, fill=(236, 236, 230, 255))           # bordón
d.rounded_rectangle([5 * k, 5 * k, W - 5 * k, H - 5 * k], radius=10 * k, fill=(18, 128, 64, 255))  # green
lx, ly = (W - 105 * k) / 2 + 4 * k, (H - 150 * k) / 2
d.rectangle([lx, ly, lx + 30 * k, ly + 150 * k], fill=(250, 250, 246, 255))
d.rectangle([lx, ly + 120 * k, lx + 105 * k, ly + 150 * k], fill=(250, 250, 246, 255))
ph = int(h); pw = int(ph * 150 / 195)
p = p.resize((pw, ph), Image.LANCZOS)
# warm grade so it sits in the photo's light
r, g, b, a = p.split(); r = r.point(lambda v: min(255, int(v * 1.06 + 8))); b = b.point(lambda v: int(v * .82))
p = Image.merge('RGBA', (r, g, b, a)); p = ImageEnhance.Brightness(p).enhance(.8)
# soft gradient: lighter top-left (fairy lights), darker bottom
sh = Image.new('L', p.size, 0); ImageDraw.Draw(sh).rectangle([0, 0, pw, ph], fill=255)
grad = Image.linear_gradient('L').resize(p.size).point(lambda v: int(255 - v * .35))
p = Image.composite(p, Image.new('RGBA', p.size, (0, 0, 0, 255)), grad.point(lambda v: v)).convert('RGBA'); p.putalpha(a)
p = p.rotate(rot, expand=True, resample=Image.BICUBIC).filter(ImageFilter.GaussianBlur(.9))
im = Image.open(src).convert('RGBA')
shadow = Image.new('RGBA', p.size, (0, 0, 0, 0)); shadow.putalpha(p.split()[3].point(lambda v: int(v * .55)))
shadow = shadow.filter(ImageFilter.GaussianBlur(8))
x, y = int(cx - p.width / 2), int(cy - p.height / 2)
im.alpha_composite(shadow, (x + 8, y + 10)); im.alpha_composite(p, (x, y))
im.convert('RGB').save(dst, quality=92)
