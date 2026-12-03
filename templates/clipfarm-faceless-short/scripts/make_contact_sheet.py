#!/usr/bin/env python3
"""Build a 4x3 labeled contact sheet from 12 beat stills."""
import glob, os, sys
from PIL import Image, ImageDraw, ImageFont

src_dir = sys.argv[1]
out_path = sys.argv[2]
files = sorted(glob.glob(os.path.join(src_dir, "B*.png")))
assert files, f"No B*.png stills found in {src_dir}"

cols, rows = 4, 3
cw, ch = 360, 640
pad = 14
sheet = Image.new("RGB", (cols * cw + (cols + 1) * pad, rows * ch + (rows + 1) * pad), (16, 20, 28))
draw = ImageDraw.Draw(sheet)

for idx, fp in enumerate(files[:12]):
    r, c = divmod(idx, cols)
    im = Image.open(fp).convert("RGB").resize((cw, ch), Image.LANCZOS)
    x = pad + c * (cw + pad)
    y = pad + r * (ch + pad)
    sheet.paste(im, (x, y))
    label = os.path.splitext(os.path.basename(fp))[0]
    draw.rectangle([x + 6, y + 6, x + 148, y + 34], fill=(0, 0, 0))
    draw.text((x + 12, y + 12), label, fill=(255, 225, 77))

sheet.save(out_path)
print(f"Wrote contact sheet {out_path} ({sheet.size}, {len(files)} stills)")
