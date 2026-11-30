#!/usr/bin/env python3
"""restore.py — đưa các số trong `to_verify` trở lại `facts` nếu số đó nay đã có trong thẻ nguồn đã khai (sau khi bổ sung thẻ).
Chỉ đưa lại số do quarantine.py cách ly (ghi chú có "điều phối"), và chỉ khi thẻ nguồn tier 1–3:
số agent tự để chờ (vd chỉ có Wikipedia, tier 4) phải giữ nguyên trong `to_verify`."""
import json, glob, os, re
HERE = os.path.dirname(os.path.abspath(__file__)); KB = os.path.normpath(os.path.join(HERE, "..", "..", "kb"))
src = open(os.path.join(HERE, "merge.py"), encoding="utf-8").read(); ns = {"__file__": os.path.join(HERE, "merge.py")}; exec(src[:src.index("report = []")].replace('agents = sys.argv[1:] or', 'agents = [] or'), ns)
cards = {os.path.splitext(os.path.basename(p))[0]: open(p, encoding="utf-8").read() for p in glob.glob(f"{KB}/sources/cards/*.md")}
def tier(text):
    m = re.search(r"^tier:\s*(\d+)", text, re.M)
    return int(m.group(1)) if m else 4
n = 0
for p in glob.glob(f"{KB}/core/*.json") + glob.glob(f"{KB}/fields/*.json"):
    g = json.load(open(p, encoding="utf-8"))
    for e in g["entries"]:
        keep = []
        for f in e.get("to_verify", []):
            if not isinstance(f, dict): keep.append(f); continue
            c = f.get("src_claimed"); vals = ns["nums"](f.get("value", f.get("range")))
            quarantined = "điều phối" in f.get("note", "")
            if quarantined and c in cards and tier(cards[c]) <= 3 and vals and all(ns["in_text"](x, cards[c]) for x in vals):
                f["src"] = f.pop("src_claimed"); f["note"] = f.get("note", "").split(" — điều phối")[0]; e.setdefault("facts", []).append(f); n += 1
            else: keep.append(f)
        if "to_verify" in e: e["to_verify"] = keep
    json.dump(g, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("đưa lại vào facts:", n)
