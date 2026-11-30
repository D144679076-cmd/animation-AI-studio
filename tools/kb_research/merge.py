#!/usr/bin/env python3
"""merge.py [agent ...] — gộp đầu ra agent vào studio/kb sau khi validate ĐẠT; kiểm chéo số liệu với thẻ nguồn.
Không ghi đè thẻ nguồn đã có. In danh sách số không tìm thấy trong thẻ nguồn (cần người kiểm)."""
import json, os, re, sys, glob, shutil, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); KB = os.path.normpath(os.path.join(HERE, "..", "..", "kb"))
W = os.environ.get("KBWORK", "/home/claude/kbwork")
agents = sys.argv[1:] or sorted(os.path.basename(p) for p in glob.glob(f"{W}/a*") if os.path.isdir(p))
def group_file(eid):
    p = eid.split("/"); return f"{KB}/core/{p[1]}.json" if p[0] == "core" else f"{KB}/fields/{p[0]}.json"
def nums(v):
    out = []
    if isinstance(v, (int, float)) and not isinstance(v, bool): out.append(v)
    elif isinstance(v, list): [out.extend(nums(x)) for x in v]
    elif isinstance(v, dict): [out.extend(nums(x)) for x in v.values()]
    return out
SUP = str.maketrans("⁰¹²³⁴⁵⁶⁷⁸⁹⁻", "0123456789-")
def card_numbers(text):
    t = text.replace("−", "-").replace("–", "-").replace("\u202f", "").replace("\u00a0", " ")
    vals = set()
    for m in re.finditer(r"(\d+(?:[.,]\d+)?)\s*[·x×*]\s*10([⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+|\^-?\d+)", t):
        e = m.group(2).translate(SUP).lstrip("^"); vals.add(float(m.group(1).replace(",", ".")) * 10 ** int(e))
    for m in re.finditer(r"(?<![\d·])10([⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+)", t): vals.add(10.0 ** int(m.group(1).translate(SUP)))
    for m in re.finditer(r"(\d+)\s*/\s*(\d+)", t):
        if float(m.group(2)): vals.add(float(m.group(1)) / float(m.group(2)))
    for m in re.finditer(r"-?\d+(?:[.,]\d+)?(?:[eE]-?\d+)?", t.replace(".", "").replace(",", ".") if False else t):
        try: vals.add(float(m.group(0).replace(",", ".")))
        except ValueError: pass
    for m in re.finditer(r"\d{1,3}(?:[. ]\d{3})+(?:,\d+)?", t):  # 1.000.000 hoặc 2 500
        try: vals.add(float(m.group(0).replace(".", "").replace(" ", "").replace(",", ".")))
        except ValueError: pass
    vals |= {abs(v) for v in vals}
    return vals
def in_text(x, text):
    vals = card_numbers(text)
    for c in (x, abs(x), x * 100, x / 100, x * 1000, x / 1000):
        if any(abs(c - v) <= 1e-3 * max(1, abs(v)) or (v and abs(c - v) / abs(v) < 0.006) for v in vals): return True
    return False
report = []
for a in agents:
    if not os.path.exists(f"{W}/{a}/entries.json"): print(f"- {a}: chưa có entries.json"); continue
    r = subprocess.run(["python3", os.path.join(HERE, "validate.py"), a, "--partial"], capture_output=True, text=True)
    if r.returncode != 0: print(f"- {a}: validate CHƯA ĐẠT, bỏ qua\n{r.stdout[-800:]}"); continue
    new_cards = 0
    for p in glob.glob(f"{W}/{a}/cards/*.md"):
        dst = f"{KB}/sources/cards/{os.path.basename(p)}"
        if os.path.exists(dst): continue
        shutil.copy(p, dst); new_cards += 1
    cards = {os.path.splitext(os.path.basename(p))[0]: open(p, encoding="utf-8").read() for p in glob.glob(f"{KB}/sources/cards/*.md")}
    ents = json.load(open(f"{W}/{a}/entries.json", encoding="utf-8"))["entries"]; n = 0; miss = 0
    for e in ents:
        gf = group_file(e["id"]); g = json.load(open(gf, encoding="utf-8"))
        for i, old in enumerate(g["entries"]):
            if old["id"] == e["id"]:
                if old.get("status") not in (None, "stub") and e.get("status") == "stub": break
                g["entries"][i] = e; n += 1; break
        json.dump(g, open(gf, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        items = [(f.get("key"), f.get("value", f.get("range")), f.get("src"), f.get("derived")) for f in e.get("facts", [])]
        items += [(k, p.get("range"), p.get("src"), p.get("derived")) for k, p in (e.get("proportions") or {}).items()]
        for key, val, src, der in items:
            if der or not src or src not in cards: continue
            for x in nums(val):
                if not in_text(x, cards[src]): report.append(f"{a} · {e['id']} · {key}={x} không thấy trong thẻ {src}"); miss += 1
    ga = f"{W}/{a}/glossary_add.tsv"
    if os.path.exists(ga):
        have = open(f"{KB}/glossary.tsv", encoding="utf-8").read(); add = []
        for ln in open(ga, encoding="utf-8"):
            if "\t" in ln and not ln.startswith("#") and ln.split("\t")[0].strip() and ("\n" + ln.split("\t")[0].strip() + "\t") not in ("\n" + have):
                add.append(ln.rstrip("\n").split("\t")[0].strip() + "\t" + ln.rstrip("\n").split("\t")[1].strip())
        if add: open(f"{KB}/glossary.tsv", "a", encoding="utf-8").write("\n".join(add) + "\n")
    print(f"+ {a}: gộp {n} mục, {new_cards} thẻ mới, {miss} số cần kiểm tay")
open(f"{W}/crosscheck.txt", "a", encoding="utf-8").write("\n".join(report) + ("\n" if report else ""))
print(subprocess.run(["python3", os.path.join(HERE, "..", "kb.py"), "check"], capture_output=True, text=True).stdout[-400:])
