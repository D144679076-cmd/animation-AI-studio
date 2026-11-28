#!/usr/bin/env python3
"""Chụp bảng phác thảo truyện tranh (skill viet-kich-ban, mục 11b).
Dùng: python3 tools/sketch/render_sketches.py sketches/<id>/panels.js
Ra: sketches/<id>/<seg>.png cho từng đoạn và sketches/<id>/contact.png (trang tổng, rộng 1600 px).
Cần: Python + Playwright Chromium + Pillow, font Comic Relief (thiếu thì trình duyệt dùng font thay thế)."""
import re, sys, pathlib
from playwright.sync_api import sync_playwright
from PIL import Image

panels = pathlib.Path(sys.argv[1]).resolve()
out = panels.parent
sheet = (pathlib.Path(__file__).resolve().parent / "sheet.html").as_uri()
segs = re.findall(r"\{ seg: '(\w+)'", panels.read_text(encoding="utf-8"))
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 2600, "height": 800})
    for s in segs:
        pg.goto(f"{sheet}?panels={panels.as_uri()}&seg={s}"); pg.wait_for_selector("body[data-ready]")
        pg.locator(f"#seg-{s}").screenshot(path=str(out / f"{s}.png"))
    pg.goto(f"{sheet}?panels={panels.as_uri()}"); pg.wait_for_selector("body[data-ready]")
    full = out / "_contact_full.png"; pg.screenshot(path=str(full), full_page=True); b.close()
im = Image.open(full); im.resize((1600, int(im.height * 1600 / im.width)), Image.LANCZOS).save(out / "contact.png"); full.unlink()
print(f"{len(segs)} đoạn → {out}")
