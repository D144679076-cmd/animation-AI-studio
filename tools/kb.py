#!/usr/bin/env python3
"""kb.py v2 · Kho kiến thức kỹ thuật dùng chung cho studio video (mọi kênh, mọi ngành).

Python 3 thuần, không cần cài thêm. Đọc PDF bằng `pdftotext` hoặc `pypdf` nếu có.

Bố cục kho (mặc định `studio/kb/`, đổi bằng --kb hoặc biến môi trường KB_ROOT):
  core/<loại>.json                   mục dùng cho mọi ngành, mỗi loại một file: law, material, failure, drawing, scale, animation
  fields/<ngành>.json                mục của một ngành (mục đầu là `<ngành>/field`: nguồn tin cậy, quy ước sơ đồ)
                                     loại mục ngành: mechanism, component, machine, structure, system, process, symbol, incident
  Mỗi file nhóm: {"group": "...", "entries": [ {mục}, ... ]}
  glossary.tsv                       từ điển: vi <TAB> en <TAB> ghi chú
  sources/cards.bundle.md            mọi thẻ nguồn gộp một file (tách ra: kb.py unpack; gộp lại: kb.py pack)
  sources/cards/<id>.md              thẻ nguồn lẻ mới thêm (ghi đè thẻ cùng id trong file gộp)
  sources/raw/<id>.pdf|txt           nguyên văn, chỉ khi giấy phép cho phép
  index.json                         chỉ mục tìm kiếm (sinh tự động)

Mục kiến thức (JSON). Mã mục: `<ngành>/<loại>/<tên>` (vd `mechanical/component/connecting_rod`) hoặc
`core/<loại>/<tên>` (vd `core/law/compression_ratio`). Mã quyết định file nhóm chứa mục.
  id, type, field, name{vi,en}, summary{vi[,en]}, status: stub | draft | estimate | verified
  facts:       [{key, value | range[min,max], unit, src, note}]      số liệu; src = id thẻ nguồn
  proportions: {key: {range:[min,max], default, unit, src}}        tỉ lệ điển hình để vẽ
  draw:        {views, section, lod{...}, notes}                    cách vẽ
  motion, joints, parts[ids], related[ids], failures[ids], sources[ids], tags[]
  checked: "YYYY-MM-DD"; review_by: "YYYY-MM-DD" (mục có số liệu thay đổi theo thời gian)

Lệnh:
  kb.py get <id>                    in một mục (tra theo mã, nhanh nhất)
  kb.py find "câu hỏi" [-k 8] [--field F] [--type T] [--status verified] [--sources]
  kb.py link "câu kịch bản"          nối một câu với các mục liên quan (mục trước, nguồn sau)
  kb.py list [--field F] [--type T] [--status S]
  kb.py new <id> --vi "..." --en "..."   tạo mục rỗng đúng mẫu
  kb.py check                        kiểm kho: mẫu, nguồn tồn tại, liên kết, dải số, hạn kiểm, giấy phép raw
  kb.py build                        dựng lại chỉ mục
  kb.py stats | catalog [--out CATALOG.md]

Tìm kiếm: BM25 trên chữ đã bỏ dấu, câu hỏi được mở rộng bằng từ điển Việt↔Anh; mục `verified` và nguồn
tier thấp được cộng điểm. Chỗ cắm mô hình nhúng: hàm `embed()` (chưa bật; bật khi kho > ~1.000 mục).
"""
import argparse, datetime as dt, glob, json, math, os, re, subprocess, sys, unicodedata
from collections import Counter

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT_KB = os.environ.get("KB_ROOT") or os.path.normpath(os.path.join(HERE, "..", "kb"))
TYPES = {"law", "material", "failure", "drawing", "scale", "animation", "mechanism", "component", "machine",
         "structure", "symbol", "process", "system", "field", "incident", "unit"}
STATUS = {"stub", "draft", "estimate", "verified"}
LICENSES = {"notes", "public_domain", "official", "user_supplied", "cc_by", "cc_by_sa"}
K1, B = 1.5, 0.75
STOP = set("""a an the of and or to in on at for by with from is are was were be been as that this it its into than then which who what when where how why not
va la cua cho voi trong tren duoi mot nhung cac khi thi de nay do da se dang duoc co khong nao gi""".split())

# ---------- chữ ----------
def fold(s):
    s = s.replace("đ", "d").replace("Đ", "D")
    return "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn").lower()

def tokens(text):
    t = re.sub(r"(\d),(\d)", r"\1.\2", fold(text))
    return [w for w in re.findall(r"[a-z]+[0-9]*[a-z0-9]*|\d+(?:\.\d+)?(?::\d+)?%?", t) if (w not in STOP and len(w) > 1) or w[0].isdigit()]

def load_glossary(kb):
    p = os.path.join(kb, "glossary.tsv"); pairs = []
    if os.path.exists(p):
        for ln in open(p, encoding="utf-8"):
            if ln.startswith("#") or "\t" not in ln: continue
            vi, en = ln.rstrip("\n").split("\t")[:2]
            if vi.strip() and en.strip(): pairs.append((fold(vi.strip()), fold(en.strip())))
    return pairs

def expand(q, pairs):
    f = fold(q); extra = []
    for vi, en in pairs:
        if re.search(r"\b" + re.escape(vi) + r"\b", f): extra.append(en)
        elif re.search(r"\b" + re.escape(en) + r"\b", f): extra.append(vi)
    return q + (" " + " ".join(extra) if extra else "")

# ---------- đọc kho ----------
def group_file(kb, eid):
    parts = eid.split("/")
    return os.path.join(kb, "core", parts[1] + ".json") if parts[0] == "core" else os.path.join(kb, "fields", parts[0] + ".json")

def load_entries(kb):
    out = {}
    for p in sorted(glob.glob(os.path.join(kb, "core", "*.json")) + glob.glob(os.path.join(kb, "fields", "*.json"))):
        try: g = json.load(open(p, encoding="utf-8"))
        except Exception as ex: out["file:" + os.path.basename(p)] = {"_error": str(ex), "_path": p}; continue
        for e in g.get("entries", []):
            e["_path"] = p; eid = e.get("id", "?")
            if eid in out: out[eid + "#dup"] = {"_error": "trùng id", "_path": p}
            out[eid] = e
    return out

def parse_card(path):
    raw = open(path, encoding="utf-8").read(); meta, body = {}, raw
    m = re.match(r"^---\s*\n(.*?)\n---\s*\n(.*)$", raw, re.S)
    if m:
        for ln in m.group(1).splitlines():
            if ":" in ln and not ln.strip().startswith("#"):
                k, v = ln.split(":", 1); meta[k.strip()] = re.sub(r"\s+#.*$", "", v).strip()
        body = m.group(2)
    meta.setdefault("id", os.path.splitext(os.path.basename(path))[0])
    try: meta["tier"] = int(meta.get("tier", 4))
    except ValueError: meta["tier"] = 4
    return meta, body

BUNDLE_SEP = "\n<<<CARD>>>\n"

def parse_card_text(raw):
    meta, body = {}, raw
    m = re.match(r"^---\s*\n(.*?)\n---\s*\n(.*)$", raw, re.S)
    if m:
        for ln in m.group(1).splitlines():
            if ":" in ln and not ln.strip().startswith("#"):
                k, v = ln.split(":", 1); meta[k.strip()] = re.sub(r"\s+#.*$", "", v).strip()
        body = m.group(2)
    try: meta["tier"] = int(meta.get("tier", 4))
    except ValueError: meta["tier"] = 4
    return meta, body

def load_cards(kb):
    """Thẻ nguồn: file gộp sources/cards.bundle.md (mỗi thẻ cách nhau bằng dòng <<<CARD>>>) + thẻ lẻ trong sources/cards/*.md (thẻ lẻ ghi đè thẻ gộp)."""
    out = {}
    b = os.path.join(kb, "sources", "cards.bundle.md")
    if os.path.exists(b):
        for raw in open(b, encoding="utf-8").read().split(BUNDLE_SEP):
            if raw.strip():
                meta, body = parse_card_text(raw.strip() + "\n")
                if meta.get("id"): out[meta["id"]] = (meta, body)
    for p in sorted(glob.glob(os.path.join(kb, "sources", "cards", "*.md"))):
        meta, body = parse_card(p); out[meta["id"]] = (meta, body)
    return out

def pack_cards(kb):
    C = load_cards(kb); parts = []
    for cid in sorted(C):
        meta, body = C[cid]
        hdr = "---\n" + "\n".join(f"{k}: {v}" for k, v in meta.items()) + "\n---\n"
        parts.append(hdr + body.strip() + "\n")
    open(os.path.join(kb, "sources", "cards.bundle.md"), "w", encoding="utf-8").write(BUNDLE_SEP.join(parts))
    for p in glob.glob(os.path.join(kb, "sources", "cards", "*.md")): os.remove(p)
    print(f"Đã gộp {len(C)} thẻ vào sources/cards.bundle.md (thẻ mới cứ ghi lẻ vào sources/cards/, chạy pack để gộp)")

def unpack_cards(kb):
    C = load_cards(kb); d = os.path.join(kb, "sources", "cards"); os.makedirs(d, exist_ok=True)
    for cid, (meta, body) in C.items():
        open(os.path.join(d, cid + ".md"), "w", encoding="utf-8").write("---\n" + "\n".join(f"{k}: {v}" for k, v in meta.items()) + "\n---\n" + body.strip() + "\n")
    print(f"Đã tách {len(C)} thẻ ra sources/cards/")

def pdf_pages(path):
    try:
        t = subprocess.run(["pdftotext", "-layout", path, "-"], capture_output=True, text=True, timeout=300).stdout
        if t.strip(): return t.split("\f")
    except Exception: pass
    try:
        from pypdf import PdfReader
        return [p.extract_text() or "" for p in PdfReader(path).pages]
    except Exception: return []

def chunk(text, size=180, overlap=40):
    w = text.split(); return [" ".join(w[i:i + size]) for i in range(0, max(1, len(w)), size - overlap)] if w else []

def entry_text(e):
    parts = [e.get("id", ""), json.dumps(e.get("name", {}), ensure_ascii=False), json.dumps(e.get("summary", {}), ensure_ascii=False),
             " ".join(e.get("tags", [])), e.get("type") or "", e.get("field") or ""]
    for k in ("facts", "proportions", "draw", "motion", "joints"):
        if e.get(k): parts.append(json.dumps(e[k], ensure_ascii=False))
    return " ".join(parts)

# ---------- chỉ mục ----------
def build(kb, quiet=False):
    docs = []; pairs = load_glossary(kb)
    for eid, e in load_entries(kb).items():
        if "_error" in e: continue
        docs.append({"kind": "entry", "id": eid, "status": e.get("status"), "field": e.get("field"), "type": e.get("type"), "text": expand(entry_text(e), pairs)})
    for cid, (meta, body) in load_cards(kb).items():
        for i, c in enumerate(chunk(body)):
            docs.append({"kind": "source", "id": cid, "part": i, "tier": meta["tier"], "text": expand(meta.get("title", "") + " " + meta.get("topics", "") + " " + c, pairs)})
    for p in sorted(glob.glob(os.path.join(kb, "sources", "raw", "*"))):
        sid, ext = os.path.splitext(os.path.basename(p))
        pages = pdf_pages(p) if ext.lower() == ".pdf" else [open(p, encoding="utf-8", errors="ignore").read()]
        for pg, t in enumerate(pages, 1):
            for c in chunk(t): docs.append({"kind": "raw", "id": sid, "page": pg, "tier": 2, "text": c})
    df = Counter()
    for d in docs:
        tk = tokens(d.pop("text")); d["tf"] = dict(Counter(tk)); d["len"] = len(tk); df.update(set(tk))
    n = len(docs); idx = {"version": 2, "built": dt.datetime.now().isoformat(timespec="seconds"), "n": n,
                          "avgdl": sum(d["len"] for d in docs) / n if n else 1, "df": df, "docs": docs}
    json.dump(idx, open(os.path.join(kb, "index.json"), "w", encoding="utf-8"), ensure_ascii=False)
    if not quiet: print(f"Chỉ mục: {sum(d['kind']=='entry' for d in docs)} mục, {sum(d['kind']!='entry' for d in docs)} đoạn nguồn")

def load_index(kb):
    p = os.path.join(kb, "index.json")
    newest = max([os.path.getmtime(x) for x in glob.glob(os.path.join(kb, "**", "*"), recursive=True) if not x.endswith("index.json") and os.path.isfile(x)] or [0])
    if not os.path.exists(p) or os.path.getmtime(p) < newest: build(kb, quiet=True)
    return json.load(open(p, encoding="utf-8"))

def embed(texts):  # chỗ cắm mô hình nhúng (sentence-transformers / Ollama); chưa bật
    raise NotImplementedError("Chưa bật tìm theo nghĩa. Xem README: bật khi kho > ~1.000 mục.")

def search(kb, q, k=8, field=None, typ=None, status=None, kinds=None):
    idx = load_index(kb); qt = tokens(expand(q, load_glossary(kb))); N, avg, df = idx["n"], idx["avgdl"] or 1, idx["df"]
    res = []
    for d in idx["docs"]:
        if kinds and d["kind"] not in kinds: continue
        if d["kind"] == "entry":
            if field and d.get("field") != field: continue
            if typ and d.get("type") != typ: continue
            if status and d.get("status") != status: continue
        elif field or typ or status: continue
        s = 0.0
        for w in set(qt):
            f = d["tf"].get(w)
            if f: n = df.get(w, 0); s += math.log(1 + (N - n + .5) / (n + .5)) * f * (K1 + 1) / (f + K1 * (1 - B + B * d["len"] / avg))
        if s <= 0: continue
        if d["kind"] == "entry": s *= {"verified": 1.25, "estimate": 1.05, "draft": 1.0, "stub": .85}.get(d.get("status"), 1)
        else: s *= {1: 1.15, 2: 1.08, 3: 1.0}.get(d.get("tier"), .9)
        res.append((s, d))
    res.sort(key=lambda x: -x[0]); out, seen = [], Counter()
    for s, d in res:
        if seen[d["id"]]: continue
        seen[d["id"]] += 1; out.append((round(s, 2), d))
        if len(out) >= k: break
    return out

# ---------- kiểm ----------
def check(kb):
    E, C = load_entries(kb), load_cards(kb); errs, warns = [], []; today = dt.date.today().isoformat()
    ids = set(E)
    for eid, e in E.items():
        if "_error" in e: errs.append((eid, f"JSON hỏng: {e['_error']}")); continue
        if os.path.abspath(group_file(kb, eid)) != os.path.abspath(e["_path"]): errs.append((eid, f"nằm sai file nhóm: {os.path.basename(e['_path'])}"))
        if e.get("type") not in TYPES: errs.append((eid, f"type '{e.get('type')}' không hợp lệ"))
        if e.get("status") not in STATUS: errs.append((eid, f"status '{e.get('status')}' không hợp lệ"))
        nm = e.get("name", {})
        if not nm.get("vi") or not nm.get("en"): errs.append((eid, "thiếu name.vi hoặc name.en"))
        if not e.get("summary", {}).get("vi"): warns.append((eid, "thiếu summary.vi"))
        srcs = set(e.get("sources", []))
        for f in e.get("facts", []):
            if "src" in f: srcs.add(f["src"])
            if "range" in f and (len(f["range"]) != 2 or f["range"][0] > f["range"][1]): errs.append((eid, f"facts.{f.get('key')}: range phải là [min,max]"))
        for k, p in (e.get("proportions") or {}).items():
            if p.get("src"): srcs.add(p["src"])
            r = p.get("range")
            if r and (len(r) != 2 or r[0] > r[1]): errs.append((eid, f"proportions.{k}: range sai"))
            if r and "default" in p and not (r[0] <= p["default"] <= r[1]): errs.append((eid, f"proportions.{k}: default ngoài range"))
        for s in srcs:
            if s not in C: errs.append((eid, f"nguồn '{s}' không có thẻ trong sources/cards"))
        if e.get("status") == "verified":
            if not srcs: errs.append((eid, "verified nhưng không có nguồn"))
            for f in e.get("facts", []):
                if ("value" in f or "range" in f) and not f.get("src") and not f.get("derived"): errs.append((eid, f"verified: facts.{f.get('key')} thiếu src"))
            if not e.get("checked"): warns.append((eid, "verified nhưng thiếu ngày checked"))
        if e.get("review_by") and e["review_by"] < today: warns.append((eid, f"quá hạn kiểm lại ({e['review_by']})"))
        for key in ("parts", "related", "failures"):
            for r in e.get(key, []):
                if r.split("#")[0] not in ids: warns.append((eid, f"{key} trỏ tới mục chưa có: {r}"))
    for cid, (m, _) in C.items():
        miss = [f for f in ("title", "url", "tier", "license", "accessed") if not m.get(f)]
        if miss: errs.append((f"source:{cid}", "thiếu " + ", ".join(miss)))
        if m.get("license") not in LICENSES: errs.append((f"source:{cid}", f"license '{m.get('license')}' không hợp lệ"))
    for p in glob.glob(os.path.join(kb, "sources", "raw", "*")):
        sid = os.path.splitext(os.path.basename(p))[0]; lic = C.get(sid, ({},))[0].get("license")
        if lic not in ("public_domain", "official", "user_supplied", "cc_by", "cc_by_sa"): errs.append((f"raw:{sid}", f"nguyên văn không được phép với license '{lic}'"))
    for x, m in errs: print(f"LỖI   {x}: {m}")
    for x, m in warns[:60]: print(f"lưu ý {x}: {m}")
    if len(warns) > 60: print(f"... và {len(warns) - 60} lưu ý khác")
    print(f"\n{len(E)} mục · {len(C)} nguồn · lỗi {len(errs)} · lưu ý {len(warns)} · {'ĐẠT' if not errs else 'CHƯA ĐẠT'}")
    return 1 if errs else 0

# ---------- in ----------
def show_entry(e):
    e = {k: v for k, v in e.items() if not k.startswith("_")}; print(json.dumps(e, ensure_ascii=False, indent=1))

def stats(kb):
    E = load_entries(kb); by = Counter((e.get("field") or "core", e.get("status")) for e in E.values())
    fields = sorted({f for f, _ in by}); print(f"{'ngành':22s} {'tổng':>5s} {'verified':>9s} {'draft':>6s} {'stub':>5s}")
    for f in fields:
        t = sum(v for (ff, _), v in by.items() if ff == f)
        print(f"{f:22s} {t:5d} {by[(f,'verified')]:9d} {by[(f,'draft')]+by[(f,'estimate')]:6d} {by[(f,'stub')]:5d}")
    print(f"{'TỔNG':22s} {len(E):5d} · nguồn: {len(load_cards(kb))}")

def catalog(kb, out):
    E = load_entries(kb); C = load_cards(kb); lines = ["# Danh mục kho kiến thức kỹ thuật", "",
        f"Sinh tự động bởi `tools/kb.py catalog` ngày {dt.date.today().isoformat()}. {len(E)} mục, {len(C)} thẻ nguồn.", "",
        "Trạng thái: **verified** có nguồn đã kiểm · draft/estimate đang làm hoặc ước lượng · stub mới có tên và định nghĩa, chưa dùng để vẽ.", ""]
    groups = {}
    for eid, e in E.items(): groups.setdefault(e.get("field") or "core", []).append((eid, e))
    order = ["core"] + sorted(k for k in groups if k != "core")
    for g in order:
        items = sorted(groups.get(g, []), key=lambda x: (x[1].get("type", ""), x[0]))
        fe = next((e for i, e in items if e.get("type") == "field"), None)
        title = fe["name"]["vi"] + " / " + fe["name"]["en"] if fe else ("Lõi chung" if g == "core" else g)
        lines += [f"## {title}", ""]
        if fe and fe.get("symbols"): lines += [f"Quy ước sơ đồ: {fe['symbols']}", ""]
        if fe and fe.get("trusted_sources"): lines += ["Nguồn tin cậy (sẽ kiểm khi làm gói sâu): " + "; ".join(fe["trusted_sources"]), ""]
        lines += ["| mã | loại | tiếng Việt | English | trạng thái |", "|---|---|---|---|---|"]
        for eid, e in items:
            if e.get("type") == "field": continue
            lines.append(f"| `{eid}` | {e.get('type')} | {e['name'].get('vi')} | {e['name'].get('en')} | {e.get('status')} |")
        lines.append("")
    open(out, "w", encoding="utf-8").write("\n".join(lines)); print("→", out)

def new_entry(kb, eid, vi, en):
    parts = eid.split("/"); core = parts[0] == "core"
    if len(parts) != 3: print("Mã phải có dạng <ngành|core>/<loại>/<tên>"); return 1
    path = group_file(kb, eid); g = json.load(open(path, encoding="utf-8")) if os.path.exists(path) else {"group": ("core/" if core else "fields/") + parts[1 if core else 0], "entries": []}
    if any(e.get("id") == eid for e in g["entries"]): print("Đã có:", eid); return 1
    g["entries"].append({"id": eid, "type": parts[1], "field": None if core else parts[0], "name": {"vi": vi, "en": en},
                         "summary": {"vi": ""}, "status": "stub", "facts": [], "sources": [], "related": [], "tags": []})
    os.makedirs(os.path.dirname(path), exist_ok=True); json.dump(g, open(path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("→", path, "·", eid, "(sửa nội dung trong file này)"); return 0

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("cmd", choices=["get", "find", "link", "list", "new", "check", "build", "stats", "catalog", "pack", "unpack"])
    ap.add_argument("arg", nargs="?", default=""); ap.add_argument("--kb", default=DEFAULT_KB); ap.add_argument("-k", type=int, default=8)
    ap.add_argument("--field"); ap.add_argument("--type"); ap.add_argument("--status"); ap.add_argument("--sources", action="store_true")
    ap.add_argument("--vi", default=""); ap.add_argument("--en", default=""); ap.add_argument("--out"); ap.add_argument("--json", action="store_true")
    a = ap.parse_args(); kb = a.kb
    if a.cmd == "build": build(kb); return 0
    if a.cmd == "pack": pack_cards(kb); return 0
    if a.cmd == "unpack": unpack_cards(kb); return 0
    if a.cmd == "check": return check(kb)
    if a.cmd == "stats": stats(kb); return 0
    if a.cmd == "catalog": catalog(kb, a.out or os.path.join(kb, "CATALOG.md")); return 0
    if a.cmd == "new": return new_entry(kb, a.arg, a.vi, a.en)
    E = load_entries(kb)
    if a.cmd == "get":
        e = E.get(a.arg) or E.get("core/" + a.arg)
        if not e:
            print("Không có mục", a.arg, "· gần nhất:"); [print("  ", d["id"]) for _, d in search(kb, a.arg.replace("/", " ").replace("_", " "), 5, kinds={"entry"})]; return 1
        show_entry(e); return 0
    if a.cmd == "list":
        for eid, e in sorted(E.items()):
            if (a.field and e.get("field") != a.field) or (a.type and e.get("type") != a.type) or (a.status and e.get("status") != a.status): continue
            print(f"{e.get('status','?'):9s} {eid:55s} {e['name'].get('vi','')}")
        return 0
    kinds = None if a.sources or a.cmd == "link" else {"entry"}
    rs = search(kb, a.arg, a.k, a.field, a.type, a.status, kinds)
    if a.cmd == "link":  # mục trước, nguồn sau
        rs = [r for r in rs if r[1]["kind"] == "entry"] + [r for r in rs if r[1]["kind"] != "entry"]
    if a.json: print(json.dumps([{"score": s, **{k: v for k, v in d.items() if k not in ("tf", "len")}} for s, d in rs], ensure_ascii=False, indent=1)); return 0
    if not rs: print("Không có trong kho → tìm web theo nguồn tin cậy của ngành, kiểm, rồi ghi mục/thẻ mới."); return 0
    for s, d in rs:
        if d["kind"] == "entry":
            e = E.get(d["id"], {}); print(f"[{d['status']:8s}] {d['id']}  · {e.get('name',{}).get('vi','')} / {e.get('name',{}).get('en','')}  ({s})")
        else: print(f"[nguồn t{d.get('tier')}] {d['id']}" + (f" · trang {d['page']}" if d.get('page') else "") + f"  ({s})")
    return 0

if __name__ == "__main__":
    try: sys.exit(main())
    except BrokenPipeError: pass
