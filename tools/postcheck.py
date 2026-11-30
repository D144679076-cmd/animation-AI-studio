#!/usr/bin/env python3
"""Hậu kiểm video theo hợp đồng shot (skill dung-video, Bước 3d và Bước 7 mục 3b).

L1  kiểm hợp đồng shot trong storyboard (chạy trước render):  postcheck.py storyboards/<id>.json --style style/<kênh>.json
L2+L3 kiểm trạng thái ghi lúc render + tài liệu:              postcheck.py storyboards/<id>.json --style ... --state qa/state/<id>.jsonl
Thoát mã 1 nếu còn lỗi. In bảng Markdown.
"""
import json, sys, argparse, re
from collections import defaultdict

VIEWS = {"side", "top", "front", "section", "schematic", "chart", "map", "title"}
TIERS = {"setting", "context", "detail"}
NEED_AXES = {"side", "top", "map", "chart"}
HEIGHT_WORDS = re.compile(r"altitude|height|elevation|độ cao|chiều cao", re.I)
CLAIM_TYPES = {"count", "exceeds", "below", "faster", "direction", "monotonic", "visible", "label_at", "same_rotation"}

def ref_value(path):
    f, _, key = path.partition("#")
    d = json.load(open(f, encoding="utf-8"))
    for k in key.split("."):
        d = d[k]
    return d["value"] if isinstance(d, dict) and "value" in d else d

def lint(sb, style):
    errs, warns = [], []
    roles = style.get("color_roles", {})
    bg_inks = set(style.get("background_inks", ["ink", "ochre"]))
    shots = sb["shots"]
    by_seg = defaultdict(list)
    for s in shots: by_seg[s["seg"]].append(s)
    for s in shots:
        sid, c = s["id"], s.get("contract")
        if not c:
            errs.append((sid, "L1", "Thiếu contract")); continue
        v, tier, bg = c.get("view"), c.get("tier"), c.get("bg", "paper")
        if v not in VIEWS: errs.append((sid, "L1", f"view '{v}' không hợp lệ"))
        if v not in ("title", "chart", "schematic") and tier not in TIERS: errs.append((sid, "L1", "Thiếu tier (setting/context/detail)"))
        axes = c.get("axes", {})
        if v in NEED_AXES and not axes: errs.append((sid, "L1", f"view {v} phải khai báo axes"))
        if v in ("top", "map") and any(HEIGHT_WORDS.search(str(a)) for a in axes.values()):
            errs.append((sid, "L1", "Nhìn từ trên/bản đồ không có trục độ cao; đổi sang view side hoặc ghi độ cao bằng chữ"))
        for m in c.get("motion", []):
            mean, ax = m.get("meaning", ""), m.get("axis")
            if HEIGHT_WORDS.search(mean):
                if v in ("top", "map", "front"):
                    errs.append((sid, "L1", f"Chuyển động '{m.get('obj')}' mang nghĩa độ cao nhưng view là {v}"))
                elif v == "side" and not HEIGHT_WORDS.search(str(axes.get(ax, ""))):
                    errs.append((sid, "L1", f"Chuyển động độ cao trên trục {ax} nhưng axes.{ax} = '{axes.get(ax)}'"))
            elif ax and ax in axes and mean and mean.split()[0].lower() not in str(axes[ax]).lower():
                warns.append((sid, "L1", f"Chuyển động '{m.get('obj')}' ({mean}) không trùng nghĩa trục {ax} ('{axes[ax]}')"))
        for obj, spec in c.get("colors", {}).items():
            role, kind = (spec, None) if isinstance(spec, str) else (spec.get("role"), spec.get("kind"))
            r = roles.get(role)
            if r is None: errs.append((sid, "L1", f"Vai trò màu '{role}' của {obj} không có trong style")); continue
            kinds = r.get("kinds") if isinstance(r, dict) else None
            if kinds and kind and kind not in kinds:
                errs.append((sid, "L1", f"{obj} (loại '{kind}') dùng vai trò '{role}' ({r.get('ink')}), vốn chỉ dành cho {kinds}"))
        if bg in ("paper", "blueprint") and tier in ("setting", "context"):
            errs.append((sid, "L1", f"Nền '{bg}' (giấy trơn hoặc xanh bản vẽ) chỉ dùng cho tier detail, sơ đồ, biểu đồ"))
        if bg.startswith("env:"):
            for ink in c.get("bg_inks", []):
                if ink not in bg_inks: errs.append((sid, "L1", f"Nền dùng mực '{ink}' (chỉ được {sorted(bg_inks)})"))
        for k, p in c.get("refs", {}).items():
            try: ref_value(p)
            except Exception as e: errs.append((sid, "L1", f"refs.{k} không đọc được ({p}): {e.__class__.__name__}"))
        for cl in c.get("claims", []):
            if cl.get("type") not in CLAIM_TYPES: errs.append((sid, "L1", f"claim {cl.get('id')} loại '{cl.get('type')}' không hỗ trợ"))
    for seg, ss in by_seg.items():
        first = next((s for s in ss if s.get("contract", {}).get("view") != "title"), None)
        if first and first.get("contract", {}).get("tier") == "detail":
            warns.append((first["id"], "L1", f"Đoạn '{seg}' vào thẳng tier detail; nên mở bằng setting/context rồi đẩy máy vào"))
    tiers = [s.get("contract", {}).get("tier") for s in shots]
    det = sum(1 for t in tiers if t == "detail") / max(1, len(tiers))
    if det > style.get("max_detail_share", 0.6):
        warns.append(("*", "L1", f"Tier detail chiếm {det:.0%} số shot (> {style.get('max_detail_share', 0.6):.0%})"))
    return errs, warns

def check_state(sb, state_path):
    errs = []
    rows = defaultdict(list)
    for ln in open(state_path, encoding="utf-8"):
        r = json.loads(ln); rows[r["shot"]].append(r)
    prev_rot = {}
    for s in sb["shots"]:
        c, sid = s.get("contract", {}), s["id"]
        R = sorted(rows.get(sid, []), key=lambda r: r["t"])
        if not R:
            if c.get("claims"): errs.append((sid, "L2", "Không có trạng thái ghi lại cho shot có claims"))
            continue
        def at(cl):
            rr = [r for r in R if "sent" not in cl or r.get("si") == cl["sent"]] or R
            by = cl.get("by", "all")
            return rr[-max(1, len(rr) // 5):] if by == "end" else rr[:max(1, len(rr) // 5)] if by == "start" else rr
        def get(r, path):
            o, _, f = path.partition(".")
            return r["objs"].get(o, {}).get(f or "value")
        for cl in c.get("claims", []):
            t, cid = cl["type"], cl.get("id", "?")
            fr = at(cl)
            tgt = ref_value(c["refs"][cl["ref"]]) if cl.get("ref") in c.get("refs", {}) else cl.get("value")
            if t == "count":
                bad = [get(r, cl["obj"] + ".count") for r in fr if get(r, cl["obj"] + ".count") != tgt]
                if bad: errs.append((sid, "L3", f"{cid}: {cl['obj']} vẽ {bad[0]} nhưng tài liệu là {tgt}"))
            elif t in ("exceeds", "below"):
                a = get(fr[-1], cl["obj"]); b = get(fr[-1], cl["mark"]) if "mark" in cl else tgt
                if a is None or b is None or (a <= b if t == "exceeds" else a >= b):
                    errs.append((sid, "L2", f"{cid}: {cl['obj']}={a} chưa {'vượt' if t == 'exceeds' else 'dưới'} {cl.get('mark', 'giá trị')}={b} lúc câu nói"))
            elif t == "faster":
                fa = [abs(get(r, cl["a"] + ".vx") or 0) for r in fr]; fb = [abs(get(r, cl["b"] + ".vx") or 0) for r in fr]
                if sum(fa) <= sum(fb): errs.append((sid, "L2", f"{cid}: {cl['a']} không nhanh hơn {cl['b']}"))
            elif t == "direction":
                v = [get(r, cl["obj"] + "." + cl.get("comp", "vx")) or 0 for r in fr]
                if any((x > 0) != (cl.get("sign", 1) > 0) for x in v if abs(x) > 1e-6):
                    errs.append((sid, "L2", f"{cid}: {cl['obj']} đi sai chiều {cl.get('comp', 'vx')}"))
            elif t == "monotonic":
                v = [get(r, cl["obj"]) for r in fr if get(r, cl["obj"]) is not None]
                inc = cl.get("dir", "up") == "up"
                if any((b < a) if inc else (b > a) for a, b in zip(v, v[1:])):
                    errs.append((sid, "L2", f"{cid}: {cl['obj']} không {'tăng' if inc else 'giảm'} đều"))
            elif t == "visible":
                if any(cl["obj"] not in r["objs"] for r in fr): errs.append((sid, "L2", f"{cid}: {cl['obj']} không hiện khi câu {cl.get('sent')} được đọc"))
            elif t == "label_at":
                for r in fr:
                    tip = r["objs"].get(cl["label"], {}).get("tip"); bb = r["objs"].get(cl["obj"], {}).get("bbox")
                    if not tip or not bb or not (bb[0] - 8 <= tip[0] <= bb[2] + 8 and bb[1] - 8 <= tip[1] <= bb[3] + 8):
                        errs.append((sid, "L2", f"{cid}: mũi tên nhãn {cl['label']} không chỉ vào {cl['obj']}")); break
            elif t == "same_rotation":
                sgn = [1 if (get(r, cl["obj"] + ".angle_vel") or 0) > 0 else -1 for r in fr]
                k = cl["obj"]
                if k in prev_rot and sgn and sgn[0] != prev_rot[k]: errs.append((sid, "L2", f"{cid}: {k} đổi chiều quay so với shot trước"))
                if sgn: prev_rot[k] = sgn[-1]
    return errs

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("storyboard"); ap.add_argument("--style", required=True); ap.add_argument("--state")
    a = ap.parse_args()
    sb = json.load(open(a.storyboard, encoding="utf-8")); style = json.load(open(a.style, encoding="utf-8"))
    errs, warns = lint(sb, style)
    if a.state: errs += check_state(sb, a.state)
    print("| shot | lớp | mức | nội dung |\n|---|---|---|---|")
    for s, l, m in errs: print(f"| {s} | {l} | LỖI | {m} |")
    for s, l, m in warns: print(f"| {s} | {l} | lưu ý | {m} |")
    print(f"\nLỗi: {len(errs)} · Lưu ý: {len(warns)} · KẾT LUẬN: {'CHƯA ĐẠT' if errs else 'ĐẠT'}")
    return 1 if errs else 0

if __name__ == "__main__":
    sys.exit(main())
