#!/usr/bin/env python3
"""make_progress.py — sinh kb/PROGRESS.md: còn bao nhiêu mục chưa có nguồn, số nào đang chờ kiểm, thứ tự ưu tiên làm tiếp."""
import json, glob, os, datetime as dt
KB = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "kb"))
PRI = ["automotive", "mechanical", "core", "aerospace", "civil", "electrical_power", "rail", "marine", "materials_manufacturing",
       "chemical_process", "oil_gas_mining", "fluid_power", "electronics", "nuclear", "renewable", "hvac_thermal", "robotics_control", "biomedical", "telecom"]
E = []
for p in sorted(glob.glob(f"{KB}/core/*.json") + glob.glob(f"{KB}/fields/*.json")):
    E += json.load(open(p, encoding="utf-8"))["entries"]
E = [e for e in E if e.get("type") != "field"]
def grp(e): return "core" if e["id"].startswith("core/") else e["id"].split("/")[0]
by = {}
for e in E: by.setdefault(grp(e), []).append(e)
L = [f"# Tiến độ kho kiến thức ({dt.date.today().isoformat()})", "",
     f"Tổng {len(E)} mục: " + ", ".join(f"{s} {sum(e['status']==s for e in E)}" for s in ("verified", "estimate", "draft", "stub")) + ".",
     f"Số đang chờ kiểm (`to_verify`, không dùng để vẽ): {sum(len(e.get('to_verify', [])) for e in E)} số trong {sum(bool(e.get('to_verify')) for e in E)} mục.", "",
     "## Làm tiếp thế nào", "1. Mỗi lượt chat có khoảng 200 lượt tìm web dùng chung → mỗi lượt nâng được ~60–80 mục.",
     "2. Chia mục chưa verified theo thứ tự ưu tiên dưới đây cho agent, dùng `tools/kb_research/BRIEF.md` (ghi rõ: nâng draft/estimate, kiểm `to_verify`, thay nguồn Wikipedia).",
     "3. Trước khi gộp: `tools/kb.py unpack`. Sau mỗi agent: `validate.py <agent> --partial` → `merge.py <agent>` → `quarantine.py` → `restore.py` → `tools/kb.py check`. Xong: `tools/kb.py pack`.",
     "4. Chạy lại `python3 tools/kb_research/make_progress.py` để cập nhật file này.", "",
     "## Theo nhóm (thứ tự ưu tiên)", "", "| nhóm | tổng | verified | estimate | draft | stub | số chờ kiểm |", "|---|---|---|---|---|---|---|"]
for g in PRI:
    es = by.get(g, [])
    if not es: continue
    L.append(f"| {g} | {len(es)} | " + " | ".join(str(sum(e['status']==s for e in es)) for s in ("verified", "estimate", "draft", "stub")) + f" | {sum(len(e.get('to_verify', [])) for e in es)} |")
L += ["", "## Mục chưa verified", ""]
for g in PRI:
    es = [e for e in by.get(g, []) if e["status"] != "verified"]
    if not es: continue
    L += [f"### {g}", ""] + [f"- `{e['id']}` — {e['status']}" + (f" · {len(e['to_verify'])} số chờ kiểm" if e.get("to_verify") else "") for e in es] + [""]
L += ["## Mục verified nhưng có số chờ kiểm", ""] + [f"- `{e['id']}`: " + ", ".join(f.get("key", "?") if isinstance(f, dict) else "(ghi chú) " + f[:40] for f in e["to_verify"]) for e in E if e["status"] == "verified" and e.get("to_verify")]
open(f"{KB}/PROGRESS.md", "w", encoding="utf-8").write("\n".join(L) + "\n"); print("→", f"{KB}/PROGRESS.md")
