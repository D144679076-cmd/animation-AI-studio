#!/usr/bin/env python3
"""Chụp khung để tự soát.
  python3 snap.py shots h1 h2 ...   → probe/<id>.png: 5 khung trải đều trong mỗi shot, ghép ngang
  python3 snap.py all               → probe/all_*.png: mỗi shot một khung (giữa shot), lưới 6 cột
  python3 snap.py t 4.2 5.0         → probe/t_<giây>.png: khung đầy đủ tại các mốc thời gian
"""
import json, os, sys
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.abspath(__file__)))
tl = json.loads(open("timeline.js", encoding="utf-8").read()[len("window.TL="):-1])
SH = {s["id"]: s for s in tl["shots"]}
os.makedirs("probe", exist_ok=True)
mode = sys.argv[1]
with sync_playwright() as p:
    br = p.chromium.launch(); pg = br.new_page(viewport={"width": 1920, "height": 1080})
    pg.goto("file://" + os.path.abspath("player.html")); pg.wait_for_timeout(300)
    def grab(t, w=640):
        pg.evaluate(f"draw({t})"); pg.screenshot(path="/tmp/_f.png")
        im = Image.open("/tmp/_f.png"); return im.resize((w, w * 9 // 16)) if w != 1920 else im
    if mode == "shots":
        for sid in sys.argv[2:]:
            sh = SH[sid]; a, b = sh["t0"] + .4, sh["t1"] - .05   # bỏ 0,35 s chuyển cảnh đầu shot
            ts = [a + (b - a) * i / 4 for i in range(5)]
            sheet = Image.new("RGB", (5 * 640 + 40, 360 + 40), "white"); d = ImageDraw.Draw(sheet)
            for i, t in enumerate(ts):
                sheet.paste(grab(t), (8 + i * 646, 32)); d.text((10 + i * 646, 8), f"{sid} t={t:.2f}", fill="black")
            sheet.save(f"probe/{sid}.png"); print("probe/%s.png" % sid)
    elif mode == "t":
        for t in sys.argv[2:]:
            grab(float(t), 1920).save(f"probe/t_{t}.png"); print(f"probe/t_{t}.png")
    else:
        ids = list(SH); per = 24
        for k in range(0, len(ids), per):
            chunk = ids[k:k + per]; rows = (len(chunk) + 5) // 6
            sheet = Image.new("RGB", (6 * 486, rows * 300), "white"); d = ImageDraw.Draw(sheet)
            for i, sid in enumerate(chunk):
                sh = SH[sid]; t = (sh["t0"] + sh["t1"]) / 2
                sheet.paste(grab(t, 480), (3 + (i % 6) * 486, 26 + (i // 6) * 300)); d.text((5 + (i % 6) * 486, 6 + (i // 6) * 300), f"{sid} · {sh['type']} · {t:.1f}s", fill="black")
            sheet.save(f"probe/all_{k // per}.png"); print(f"probe/all_{k // per}.png")
    br.close()
