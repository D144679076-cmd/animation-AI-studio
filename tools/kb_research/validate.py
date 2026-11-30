#!/usr/bin/env python3
"""validate.py <agent> — kiểm đầu ra của một agent trước khi gộp vào kho."""
import json, os, re, sys, glob
A = sys.argv[1]
HERE = os.path.dirname(os.path.abspath(__file__)); KB = os.path.normpath(os.path.join(HERE, "..", "..", "kb"))
W = os.path.join(os.environ.get("KBWORK", "/home/claude/kbwork"), A)
TYPES = {"law", "material", "failure", "drawing", "scale", "animation", "mechanism", "component", "machine", "structure", "symbol", "process", "system", "field", "incident", "unit"}
STATUS = {"stub", "draft", "estimate", "verified"}; LIC = {"notes", "public_domain", "official", "user_supplied", "cc_by", "cc_by_sa"}
errs, warns = [], []
asg = json.load(open(f"{W}/assignment.json", encoding="utf-8"))
try: ent = json.load(open(f"{W}/entries.json", encoding="utf-8"))["entries"]
except Exception as e: print("LỖI đọc entries.json:", e); sys.exit(1)
def card_ids(d):
    out = {}
    for p in glob.glob(f"{d}/*.md"):
        t = open(p, encoding="utf-8").read(); m = re.match(r"^---\s*\n(.*?)\n---", t, re.S)
        meta = {}
        if m:
            for ln in m.group(1).splitlines():
                if ":" in ln: k, v = ln.split(":", 1); meta[k.strip()] = v.strip()
        out[os.path.splitext(os.path.basename(p))[0]] = (meta, p)
    return out
mine = card_ids(f"{W}/cards"); existing = card_ids(f"{KB}/sources/cards"); allc = {**existing, **mine}
for cid, (m, p) in mine.items():
    if m.get("id") != cid: errs.append(f"thẻ {cid}: id trong phần đầu khác tên file")
    for f in ("title", "url", "publisher", "tier", "license", "accessed"):
        if not m.get(f): errs.append(f"thẻ {cid}: thiếu {f}")
    if m.get("license") not in LIC: errs.append(f"thẻ {cid}: license '{m.get('license')}' sai")
    if not str(m.get("url", "")).startswith("http"): errs.append(f"thẻ {cid}: url không hợp lệ")
ids = [e.get("id") for e in ent]
PARTIAL = "--partial" in sys.argv
if PARTIAL and set(ids) <= set(asg["ids"]): warns.append(f"làm dở: {len(ids)}/{len(asg['ids'])} mục; phần còn lại giữ stub")
elif sorted(ids) != sorted(asg["ids"]): errs.append(f"id không khớp assignment: thiếu {sorted(set(asg['ids'])-set(ids))}, thừa {sorted(set(ids)-set(asg['ids']))}")
cnt = {}
for e in ent:
    i = e.get("id"); st = e.get("status"); cnt[st] = cnt.get(st, 0) + 1
    if e.get("type") not in TYPES: errs.append(f"{i}: type sai")
    if st not in STATUS: errs.append(f"{i}: status sai")
    if not e.get("name", {}).get("vi") or not e.get("name", {}).get("en"): errs.append(f"{i}: thiếu name")
    if not e.get("summary", {}).get("vi"): errs.append(f"{i}: thiếu summary.vi")
    srcs = set(e.get("sources", []))
    for f in e.get("facts", []):
        if f.get("src"): srcs.add(f["src"])
        if "range" in f and (not isinstance(f["range"], list) or len(f["range"]) != 2 or f["range"][0] > f["range"][1]): errs.append(f"{i}: facts.{f.get('key')} range sai")
        if st == "verified" and ("value" in f or "range" in f) and not f.get("src") and not f.get("derived"): errs.append(f"{i}: verified nhưng facts.{f.get('key')} thiếu src")
    for k, p in (e.get("proportions") or {}).items():
        if p.get("src"): srcs.add(p["src"])
        r = p.get("range")
        if r and (len(r) != 2 or r[0] > r[1]): errs.append(f"{i}: proportions.{k} range sai")
        if r and "default" in p and isinstance(p["default"], (int, float)) and not (r[0] <= p["default"] <= r[1]): errs.append(f"{i}: proportions.{k} default ngoài range")
        if st == "verified" and not p.get("src") and not p.get("derived"): errs.append(f"{i}: verified nhưng proportions.{k} thiếu src")
    for rp in e.get("reference_products", []):
        if rp.get("src"): srcs.add(rp["src"])
    for s in srcs:
        if s not in allc: errs.append(f"{i}: nguồn '{s}' không có thẻ")
    if st == "verified":
        if not srcs: errs.append(f"{i}: verified nhưng không có nguồn")
        if not e.get("checked"): errs.append(f"{i}: verified thiếu checked")
        if not e.get("facts") and not e.get("proportions"): warns.append(f"{i}: verified nhưng không có số liệu nào")
    if st in ("verified", "estimate") and not e.get("draw"): warns.append(f"{i}: chưa có hướng dẫn draw")
for x in errs: print("LỖI ", x)
for x in warns: print("lưu ý", x)
print(f"\n{A}: {len(ent)} mục {cnt} · {len(mine)} thẻ mới · lỗi {len(errs)} · lưu ý {len(warns)} · {'ĐẠT' if not errs else 'CHƯA ĐẠT'}")
sys.exit(1 if errs else 0)
