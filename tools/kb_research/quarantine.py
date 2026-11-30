#!/usr/bin/env python3
"""quarantine.py — chuyển các số bị cờ trong crosscheck.txt sang `to_verify` (không có trong thẻ nguồn → chưa dùng để vẽ)."""
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__)); KB = os.path.normpath(os.path.join(HERE, "..", "..", "kb"))
W = os.environ.get("KBWORK", "/home/claude/kbwork")
def gf(eid):
    p = eid.split("/"); return f"{KB}/core/{p[1]}.json" if p[0] == "core" else f"{KB}/fields/{p[0]}.json"
n = 0
for ln in open(f"{W}/crosscheck.txt", encoding="utf-8"):
    m = re.match(r"(\S+) · (\S+) · (\S+)=\S+ không thấy trong thẻ (\S+)", ln.strip())
    if not m: continue
    _, eid, key, card = m.groups(); p = gf(eid); g = json.load(open(p, encoding="utf-8"))
    for e in g["entries"]:
        if e["id"] != eid: continue
        for f in list(e.get("facts", [])):
            if f.get("key") == key and f.get("src") == card:
                e["facts"].remove(f); f["note"] = (f.get("note", "") + f" — điều phối: số không có trong thẻ {card}, cần kiểm lại").strip(" —")
                f["src_claimed"] = f.pop("src"); e.setdefault("to_verify", []).append(f); n += 1
        for k, pr in list((e.get("proportions") or {}).items()):
            if k == key and pr.get("src") == card:
                pr["src_claimed"] = pr.pop("src"); pr["note"] = (pr.get("note", "") + " — số không có trong thẻ nguồn, cần kiểm").strip(" —")
                e.setdefault("to_verify", []).append({"key": k, **e["proportions"].pop(k)}); n += 1
    json.dump(g, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
open(f"{W}/crosscheck_quarantined.txt", "a", encoding="utf-8").write(open(f"{W}/crosscheck.txt", encoding="utf-8").read())
open(f"{W}/crosscheck.txt", "w").close()
print("chuyển sang to_verify:", n)
