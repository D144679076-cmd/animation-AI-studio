#!/usr/bin/env python3
"""Kiểm va chạm trước khi render.
Quét TOÀN BỘ dòng thời gian ở 12 khung/giây: gọi draw(t) trong player.html, đọc window.__vehicles
(mỗi phương tiện tự ghi khung bao khi được vẽ), rồi báo mọi cặp chồng lấn trong cùng shot và cùng không gian:
  - 'world:<tên>': hộp chữ nhật xoay (OBB) trong mét, kiểm bằng định lý trục tách (SAT), biên an toàn 0,05 m
  - 'side': khung bao trên màn hình của xe vẽ nhìn ngang, chỉ so các xe cùng làn (cùng y mặt đường)
Kèm kiểm động lực học: gia tốc ngang v²/R ≤ 5 m/s², phanh ≤ 4 m/s² (giới hạn của mô hình bám xe, physics.md §1.11).
Pass thứ hai: quét dày mô phỏng thế giới cảnh mở (dt = 1/120 s) trong node, không chỉ ở các khung hình.
Thoát mã 1 nếu có lỗi.
"""
import json, math, os, subprocess, sys
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.abspath(__file__)))
FPS = 12; MARGIN = 0.05; ALAT_MAX = 5.0; BRAKE_MAX = 4.0 + 1e-6
tl = json.loads(open("timeline.js", encoding="utf-8").read()[len("window.TL="):-1])
N = int(tl["total"] * FPS)

def corners(v, m=0.0):
    c, s = math.cos(v["psi"]), math.sin(v["psi"]); a, b = v["len"] / 2 + m, v["wid"] / 2 + m
    return [(v["cx"] + x * c - y * s, v["cy"] + x * s + y * c) for x, y in ((a, b), (-a, b), (-a, -b), (a, -b))]
def obb_overlap(A, B):
    pa, pb = corners(A, MARGIN / 2), corners(B, MARGIN / 2)
    for poly in (pa, pb):
        for i in range(4):
            x1, y1 = poly[i]; x2, y2 = poly[(i + 1) % 4]; nx, ny = y1 - y2, x2 - x1
            ra = [nx * x + ny * y for x, y in pa]; rb = [nx * x + ny * y for x, y in pb]
            if max(ra) < min(rb) or max(rb) < min(ra): return False
    return True
def aabb_overlap(A, B): return A["x0"] < B["x1"] and B["x0"] < A["x1"] and A["y0"] < B["y1"] and B["y0"] < A["y1"]

errors = []; counted = 0; frames_with = 0; minT = (9e9, None)
JS = """([a, b, fps]) => { const out = []; for (let f = a; f < b; f++) { draw(f / fps); const v = window.__vehicles || []; if (v.length) out.push([f, v]); } return out; }"""
with sync_playwright() as p:
    br = p.chromium.launch(); pg = br.new_page(viewport={"width": 1920, "height": 1080})
    pg.goto("file://" + os.path.abspath("player.html")); pg.wait_for_timeout(300)
    for a in range(0, N, 400):
        for f, vs in pg.evaluate(JS, [a, min(N, a + 400), FPS]):
            frames_with += 1; groups = {}
            for v in vs: groups.setdefault((v["shot"], v["space"]), []).append(v)
            for (shot, space), g in groups.items():
                counted += len(g)
                for i in range(len(g)):
                    A = g[i]
                    if space.startswith("world"):
                        if A.get("alat", 0) > ALAT_MAX: errors.append(f"t={f/FPS:.2f} {shot} {A['id']}: gia tốc ngang {A['alat']:.2f} > {ALAT_MAX}")
                        if A.get("a", 0) < -BRAKE_MAX: errors.append(f"t={f/FPS:.2f} {shot} {A['id']}: phanh {A['a']:.2f} m/s²")
                        if A.get("gap") is not None and A.get("v", 0) > 1 and A["gap"] / A["v"] < minT[0]: minT = (A["gap"] / A["v"], f"{shot} {A['id']}→{A['lead']} t={f/FPS:.2f}")
                    for B in g[i + 1:]:
                        if space.startswith("world"): hit = obb_overlap(A, B)
                        else: hit = A.get("lane") == B.get("lane") and aabb_overlap(A, B)
                        if hit: errors.append(f"t={f/FPS:.2f} shot {shot} [{space}]: {A['id']} chồng lấn {B['id']}")
    br.close()

# pass 2: mô phỏng dày của thế giới cảnh mở
dense = subprocess.run(["node", "-e", """
require('./physics.js'); require('./world_hook.js'); const w = HOOK.world(); const out = [];
w.hist.forEach((rec, i) => out.push(rec.map(r => ({ id: r.id, cx: r.cx, cy: r.cy, psi: r.psi, len: r.len, wid: r.wid, a: r.a, alat: r.alat }))));
process.stdout.write(JSON.stringify({ dt: w.dt, h: out }));"""], capture_output=True, text=True, check=True).stdout
D = json.loads(dense); dense_err = []
for i, rec in enumerate(D["h"]):
    for j in range(len(rec)):
        A = rec[j]
        if A["alat"] > ALAT_MAX: dense_err.append(f"mô phỏng t={i*D['dt']:.3f} {A['id']}: gia tốc ngang {A['alat']:.2f}")
        if A["a"] < -BRAKE_MAX: dense_err.append(f"mô phỏng t={i*D['dt']:.3f} {A['id']}: phanh {A['a']:.2f}")
        for B in rec[j + 1:]:
            if obb_overlap(A, B): dense_err.append(f"mô phỏng t={i*D['dt']:.3f}: {A['id']} chồng lấn {B['id']}")
print(f"Đã quét {N} khung (12 khung/giây, {tl['total']:.1f} s); {frames_with} khung có phương tiện, {counted} lượt khung bao.")
print(f"Mô phỏng dày cảnh mở: {len(D['h'])} bước × {len(D['h'][0])} xe (dt = {D['dt']:.4f} s).")
if minT[1]: print(f"Khoảng cách thời gian nhỏ nhất khi bám xe (ở các khung hình): {minT[0]:.2f} s ({minT[1]})")
allerr = errors + dense_err
print(f"LỖI: {len(allerr)}")
for e in allerr[:40]: print("  ", e)
sys.exit(1 if allerr else 0)
