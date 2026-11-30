#!/usr/bin/env python3
"""Phân cảnh + dòng thời gian cho bản dựng thử ice_engine.
Ghi: storyboards/ice_engine.json (shot + hợp đồng) và render/video/timeline.js (mốc từng câu, ước theo tốc độ đọc)."""
import json, re, sys, os
LANG = sys.argv[1] if len(sys.argv) > 1 else "vi"
NO_AUDIO = os.environ.get("NO_AUDIO") == "1"          # bản dựng thử không giọng: thời lượng câu ước theo tốc độ đọc
# Khoảng nghỉ không lời chèn SAU một câu: (đoạn, câu) → giây. Shot có params "after" bắt đầu ngay sau câu đó.
PAUSES = {("hook", 1): 5.0}
LT_CSV = os.environ.get("LT_CSV", f"/home/claude/render/video/long_tieng.{LANG}.csv")
spec = json.load(open("/home/claude/specs/ice_engine.json", encoding="utf-8"))
segs = {s["id"]: s for s in spec["segments"]}
sp = lambda t: [x.strip() for x in re.split(r"(?<=[.!?])\s+", t) if x.strip()]

# (id, seg, from, type, view, tier, env, sketch, params)
SH = [
 ("h1","hook",0,"pov_drive","pov","setting","street_pov","1.1",{"world":"hook"}),
 ("h2","hook",1,"pov_window","pov","context","street_pov","1.2",{"world":"hook"}),
 ("h3","hook",1,"uturn_top","top","context","street_top","1.3",{"world":"hook","after":True}),
 ("h4","hook",2,"expo","side","setting","hall","1.4",{}),
 ("h5","hook",3,"expo","side","setting","hall","1.5",{"cam":"close","ask":True}),
 ("h6","hook",4,"cyl_pair","section","detail",None,"1.6",{"q_at":5,"tag_at":6}),
 ("n1","now_cylinder",0,"car_hood","side","context","garage","2.1",{}),
 ("n2","now_cylinder",2,"cyl_run","section","detail",None,"2.2",{"label":"đốt TRONG","speed":0.35}),
 ("n3","now_cylinder",4,"steam_vs_ice","schematic","context","studio","2.3",{}),
 ("n4","now_cylinder",6,"crank_focus","section","detail",None,"2.4",{}),
 ("n5","now_cylinder",8,"rewind","schematic","context","studio","2.4",{}),
 ("l1","lenoir",0,"paris_street","side","setting","paris","3.1",{}),
 ("l2","lenoir",2,"lenoir_cut","section","detail",None,"3.2",{"cam":"wide"}),
 ("l2b","lenoir",4,"lenoir_cut","section","detail",None,"3.2",{"cam":"close"}),
 ("l2c","lenoir",6,"lenoir_cut","section","detail",None,"3.2",{"cam":"wide","nocomp":True}),
 ("l3","lenoir",8,"lenoir_uses","side","setting","workshop","3.3",{}),
 ("l4","lenoir",9,"lenoir_jacket","section","context","workshop","3.4",{"thirsty_at":11}),
 ("l4b","lenoir",11,"lenoir_jacket","section","context","workshop","3.4",{"thirsty_at":11,"zoom":[1.06,400,500]}),
 ("b1","beau_de_rochas",0,"desk_1862","side","setting","study","4.1",{}),
 ("b1b","beau_de_rochas",1,"desk_1862","side","setting","study","4.1",{"zoom":[1.18,930,560]}),
 ("b2","beau_de_rochas",2,"checklist","schematic","context","studio","4.2",{"reveal":[2,3,4,5],"cam":"wide"}),
 ("b2b","beau_de_rochas",5,"checklist","schematic","context","studio","4.2",{"reveal":[2,3,4,5],"flag4_at":6,"lenoir":True,"cam":"close"}),
 ("b3","beau_de_rochas",7,"squeeze_idea","section","detail",None,"4.3",{}),
 ("b4","beau_de_rochas",10,"patent_shelf","side","setting","study","4.4",{}),
 ("o1","otto_langen",0,"cologne","side","setting","street_old","5.1",{}),
 ("o1b","otto_langen",1,"cologne","side","setting","street_old","5.1",{"zoom":[1.12,700,600]}),
 ("o2","otto_langen",2,"otto_langen","side","context","workshop","5.2",{}),
 ("o3","otto_langen",4,"paris1867","side","setting","hall_old","5.3",{}),
 ("o4","otto_langen",6,"checklist","schematic","context","studio","5.4",{"state":[0,0,0,3],"note":"1862 ✗","back_arrow":True}),
 ("f1","four_strokes",0,"deutz","side","setting","factory","6.1",{"cam":"wide"}),
 ("f1b","four_strokes",1,"deutz","side","setting","factory","6.1",{"cam":"close","car":True}),
 ("f2","four_strokes",2,"stroke","section","detail",None,"6.2",{"stroke":1}),
 ("f3","four_strokes",4,"stroke","section","detail",None,"6.2",{"stroke":2,"close":True}),
 ("f3b","four_strokes",6,"stroke","section","detail",None,"6.2",{"stroke":2,"ignite":True,"flame_note_at":7}),
 ("f4","four_strokes",9,"stroke","section","detail",None,"6.3",{"stroke":3,"power_at":11}),
 ("f5","four_strokes",12,"stroke","section","detail",None,"6.3",{"stroke":4,"close":True}),
 ("f6","four_strokes",15,"crank_turns","schematic","context","studio","6.4",{"tick_at":16}),
 ("w1","why_squeeze",0,"pv_chart","chart",None,None,"7.1",{"phase":0}),
 ("w1b","why_squeeze",2,"pv_chart","chart",None,None,"7.1",{"phase":1}),
 ("w1c","why_squeeze",4,"pv_chart","chart",None,None,"7.1",{"phase":2,"q_at":5}),
 ("w1d","why_squeeze",5,"pv_chart","chart",None,None,"7.1",{"phase":2,"q_at":5,"zoom":[1.06,900,520]}),
 ("w2","why_squeeze",6,"diesel_1897","side","setting","factory_old","7.2",{}),
 ("w2b","why_squeeze",7,"diesel_1897","side","setting","factory_old","7.2",{"zoom":[1.1,1600,460]}),
 ("w3","why_squeeze",9,"gauge_era","chart",None,None,"7.3",{}),
 ("w3b","why_squeeze",10,"gauge_era","chart",None,None,"7.3",{"zoom":[1.06,1000,540]}),
 ("k1","knock",0,"talk","side","setting","studio_floor","8.1",{"headline":"BÙM?","headline_en":"BOOM?"}),
 ("k2","knock",2,"chamber_top","top","detail",None,"8.1",{"mode":"normal","watch":True}),
 ("k2b","knock",4,"chamber_top","top","detail",None,"8.1",{"mode":"normal","cam":"close"}),
 ("k3","knock",5,"chamber_top","top","detail",None,"8.2",{"mode":"knock"}),
 ("k3x","knock",6,"chamber_top","top","detail",None,"8.2",{"mode":"knock","zoom":[1.08,900,500]}),
 ("k3b","knock",7,"chamber_top","top","detail",None,"8.2",{"mode":"knock","cam":"close","damage":True}),
 ("k4","knock",9,"compression_ceiling","chart",None,None,"8.3",{"octane_at":10}),
 ("k4b","knock",11,"compression_ceiling","chart",None,None,"8.3",{"octane_at":0,"heat":True}),
 ("e1","heat",0,"thermo","chart",None,None,"9.1",{"step":0}),
 ("e1b","heat",2,"thermo","chart",None,None,"9.1",{"step":1}),
 ("e1c","heat",4,"thermo","chart",None,None,"9.1",{"step":2}),
 ("e2","heat",6,"jacket_compare","section","detail",None,"9.3",{}),
 ("e3","heat",7,"cooling_loop","side","context","bay","9.2",{"cam":"wide"}),
 ("e3b","heat",8,"cooling_loop","side","context","bay","9.2",{"cam":"close"}),
 ("e4","heat",9,"heat_loss","schematic","context","studio","9.4",{}),
 ("e4b","heat",10,"checklist","schematic","context","studio","9.4",{"state":[3,0,0,1]}),
 ("t1","today",0,"toyota","side","context","studio_floor","10.1",{"cam":"wide"}),
 ("t1b","today",2,"toyota","side","context","studio_floor","10.1",{"cam":"close","gauge":True}),
 ("t2","today",4,"dyno","side","setting","lab","10.2",{}),
 ("t3","today",6,"road_losses","side","setting","street","10.3",{}),
 ("t3b","today",7,"road_losses","side","setting","street","10.3",{"zoom":[1.12,900,600]}),
 ("t4","today",8,"eff_scale","chart",None,None,"10.3",{}),
 ("t4b","today",10,"eff_scale","chart",None,None,"10.3",{"zoom":[1.06,960,560]}),
 ("r1","recap",0,"exhibition","side","setting","hall","11.1",{"point":True}),
 ("r2","recap",3,"compare_mix","section","detail",None,"11.2",{}),
 ("r2c","recap",5,"compare_mix","section","detail",None,"11.2",{"zoom":[1.08,1380,520]}),
 ("r2b","recap",6,"strokes_loop","schematic","context","studio","11.2",{}),
 ("r3","recap",8,"checklist","schematic","context","studio","11.3",{"state":[3,0,0,1]}),
 ("x1","bridge_why",0,"part_zoom","side","context","bay","12.1",{"cam":"wide"}),
 ("x1b","bridge_why",1,"part_zoom","section","detail",None,"12.1",{"cam":"close"}),
 ("x1c","bridge_why",2,"part_zoom","section","detail",None,"12.1",{"cam":"close","zoom":[1.1,900,480]}),
 ("x2","bridge_why",3,"report","schematic","context","studio","12.2",{}),
 ("x2b","bridge_why",6,"report","schematic","context","studio","12.2",{"date":True,"cam":"close"}),
 ("x3","bridge_why",7,"listen","side","setting","street","12.3",{}),
]
AXES = {"pov": {"x": "phối cảnh: ngang ảnh", "y": "phối cảnh: chân trời ở giữa"}, "side": {"x": "khoảng cách ngang (cảnh)", "y": "độ cao so với mặt đất"},
        "top": {"x": "mặt đất: hướng đường / bề ngang buồng đốt", "y": "mặt đất: chiều sâu"},
        "chart": {"x": "theo biểu đồ (thể tích, năm hoặc mức)", "y": "theo biểu đồ (áp suất, %, °C)"}}
COLORS = {
 "cyl_run": {"flash": {"role": "hot_gas", "kind": "flame"}, "mixture": {"role": "cool_air", "kind": "mixture"}, "piston": {"role": "metal", "kind": "part"}},
 "stroke": {"flash": {"role": "hot_gas", "kind": "flame"}, "mixture": {"role": "cool_air", "kind": "mixture"}, "exhaust": {"role": "burned", "kind": "exhaust"}},
 "chamber_top": {"flame_front": {"role": "hot_gas", "kind": "flame"}},
 "cooling_loop": {"coolant": {"role": "cool_air", "kind": "coolant"}},
 "uturn_top": {"route": {"role": "annotation", "kind": "route"}},
}
shots = []
for (sid, seg, fr, typ, view, tier, env, sk, params) in SH:
    c = {"view": view, "bg": f"env:{env}" if env else "paper"}
    if tier: c["tier"] = tier
    if view in AXES: c["axes"] = AXES[view]
    if typ == "uturn_top": c["motion"] = [{"obj": "car", "axis": "x", "meaning": "mặt đất: quay đầu theo cung R = 4 m rồi bám theo xe tải (IDM)"}]
    if typ in ("pov_drive", "pov_window"): c["motion"] = [{"obj": "camera", "axis": "z", "meaning": "máy quay ở mắt người lái, đi cùng xe"}]
    if typ in ("pov_drive", "pov_window", "uturn_top", "road_losses"): c["bg_inks"] = ["ink", "grey"]
    c["colors"] = COLORS.get(typ, {})
    c["claims"] = [{"id": "c1", "type": "visible", "obj": "main", "sent": fr}]
    shots.append({"id": sid, "seg": seg, "from": fr, "type": typ, "sketch": sk, "params": params, "contract": c,
                  "cast": params.get("cast")})
json.dump({"spec": "specs/ice_engine.json", "lang_timing": LANG, "shots": shots}, open("/home/claude/storyboards/ice_engine.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)

# ---- dòng thời gian ----
def dur(text):
    n = len(re.findall(r"[\w'’-]+", text.replace("[KIỂM]", "")))
    return max(1.0, n / (200 if LANG == "vi" else 150) * 60)
SEG_OF_SHOT = {sid: seg for (sid, seg, *_r) in SH}
SEGS = {s["id"]: s for s in spec["segments"]}

# ---- kịch bản lồng tiếng: mỗi lượt nói trong một shot là một file NNN_<shot>_<who> ----
def turns():
    """Chia câu theo shot (shot giữ các câu từ 'from' tới trước shot kế cùng đoạn), rồi gộp các câu liền nhau cùng người nói."""
    out = []
    for i, (sid, seg, fr, *_r) in enumerate(SH):
        if any(x[0] != sid and x[1] == seg and x[2] == fr for x in SH[:i]): continue   # shot "after"/chia nhỏ không có câu riêng
        nxt = [x[2] for x in SH if x[1] == seg and x[2] > fr]
        last = (min(nxt) if nxt else len(sp(SEGS[seg]["en"]))) - 1
        idx = list(range(fr, last + 1)); who = SEGS[seg]["who"]
        while idx:
            j = 1
            while j < len(idx) and who[idx[j]] == who[idx[0]]: j += 1
            out.append((sid, seg, idx[:j], who[idx[0]])); idx = idx[j:]
    return out
def write_csv(path):
    import csv
    old = list(csv.DictReader(open("/mnt/attach/outputs/how-why-repo/how-why/specs/ice_engine.long_tieng.csv", encoding="utf-8-sig")))
    doan = {"hook": "Hook"}
    for r in old:
        sg = SEG_OF_SHOT.get(r["canh"])
        if sg and sg != "hook": doan.setdefault(sg, r["doan"])
    kiem_src = {sid: next((x for x in SEGS[sid].get("sources", []) if "[KIỂM]" in x), "") for sid in SEGS}
    cl = lambda x: re.sub(r"\s+([.,?!;:])", r"\1", x.replace("[KIỂM]", "")).replace("  ", " ").strip()
    w = csv.writer(open(path, "w", encoding="utf-8-sig", newline=""))
    w.writerow(["stt", "file", "canh", "doan", "nguoi_noi", "cau", "en", "vi", "ghi_chu", "kiem"])
    for n, (sid, seg, idx, who) in enumerate(turns(), 1):
        en = [sp(SEGS[seg]["en"])[i] for i in idx]; vi = [sp(SEGS[seg]["vi"])[i] for i in idx]
        notes = []
        if any("four percent" in x or "forty" in x for x in en): notes.append("nhấn con số")
        if en[-1].rstrip().endswith("?"): notes.append("câu hỏi: lên giọng nhẹ ở cuối, nghỉ ~0,5 s sau")
        if min(len(x.split()) for x in en) <= 4: notes.append("câu rất ngắn: đọc chậm, rõ, nghỉ sau")
        if (seg, idx[-1]) in PAUSES: notes.append(f"sau lượt này có {PAUSES[(seg, idx[-1])]:.0f} s không lời (cảnh quay đầu), không cần đọc gì thêm")
        kiem = ""
        if any("[KIỂM]" in x for x in en + vi):
            src_ = kiem_src.get(seg, ""); kiem = re.sub(r"^\[KIỂM\]\s*", "", src_) or "còn [KIỂM] trong kịch bản"
        cau = str(idx[0]) if len(idx) == 1 else f"{idx[0]}–{idx[-1]}"
        w.writerow([n, f"{n:03d}_{sid}_{who}", sid, doan.get(seg, seg), who.upper(), cau, " ".join(cl(x) for x in en), " ".join(cl(x) for x in vi), "; ".join(notes), kiem])
    print("ghi", path, len(turns()), "lượt")
if os.environ.get("WRITE_CSV") == "1": write_csv(LT_CSV)

AUD = os.path.join("/home/claude/audio", LANG)
USE_AUDIO = (not NO_AUDIO) and os.path.isdir(AUD) and os.path.exists(LT_CSV)
if not NO_AUDIO and not USE_AUDIO: print("KHÔNG CÓ GIỌNG hoặc CSV", LT_CSV, "→ ước theo tốc độ đọc")
if USE_AUDIO:
    import csv, subprocess
    rows = list(csv.DictReader(open(LT_CSV, encoding="utf-8-sig")))
    FILE_OF = {}
    for r in rows:
        a, _, b = r["cau"].replace("–", "-").partition("-")
        FILE_OF[r["file"]] = [(SEG_OF_SHOT[r["canh"]], i) for i in range(int(a), int(b or a) + 1)]
    flat = [(s["id"], i) for s in spec["segments"] for i in range(len(sp(s[LANG])))]
    got = [x for r in rows for x in FILE_OF[r["file"]]]
    assert got == flat, "CSV lồng tiếng không phủ đúng thứ tự các câu của spec"
    def info(fn):
        path = os.path.join(AUD, fn + f".{LANG}.wav")
        if not os.path.exists(path): return None
        out = subprocess.run(["ffmpeg", "-i", path, "-af", "silencedetect=noise=-35dB:d=0.18", "-f", "null", "-"], capture_output=True, text=True).stderr
        D = float(re.search(r"Duration: (\d+):(\d+):([\d.]+)", out).groups()[2]) + 60 * int(re.search(r"Duration: (\d+):(\d+)", out).group(2))
        st = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", out)]; en = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", out)]
        sil = list(zip(st, en + [D] * (len(st) - len(en))))
        lead = sil[0][1] if sil and sil[0][0] < 0.05 else 0.0
        tail = sil[-1][0] if sil and sil[-1][1] >= D - 0.05 else D
        inner = [(a, b) for a, b in sil if a > lead + 0.05 and b < tail - 0.05]
        return {"path": path, "D": D, "lead": lead, "tail": tail, "inner": inner}
    SENT = {}; CLIPS = []; t = 1.0; prev_who = None; missing = []
    seg_last = {s["id"]: len(sp(s[LANG])) - 1 for s in spec["segments"]}
    for r in rows:
        fn = r["file"]; who = r["nguoi_noi"].lower(); sents = FILE_OF[fn]
        inf = info(fn)
        texts = [sp(SEGS[sg][LANG])[i] for sg, i in sents]
        if prev_who and who != prev_who: t += 0.2
        if inf is None:
            missing.append(fn); L = sum(dur(x) for x in texts); bounds = []; acc = 0
            for x in texts[:-1]: acc += dur(x); bounds.append(acc)
            start = t
        else:
            L = inf["tail"] - inf["lead"]; start = t
            CLIPS.append({"file": fn, "path": inf["path"], "at": round(t - inf["lead"], 3)})
            need = len(texts) - 1
            import sys as _s; _s.path.insert(0, "/home/claude/tools"); from align import align as _align
            _, _l, _t, cand = _align(inf["path"], texts) if need else (0, 0, 0, [])
            if cand is not None and len(cand) == need: bounds = [((a + b) / 2) - inf["lead"] for a, b in cand]
            else:
                w = [len(x.split()) for x in texts]; tot = sum(w); acc = 0; bounds = []
                for x in w[:-1]: acc += x; bounds.append(L * acc / tot)
        edges = [0] + bounds + [L]
        for j, (sg, i) in enumerate(sents):
            SENT[(sg, i)] = (round(start + edges[j], 3), round(start + edges[j + 1], 3), who)
        t = start + L + 0.3; prev_who = who
        if sents[-1] in PAUSES: t += PAUSES[sents[-1]] - 0.3
        if sents[-1][1] == seg_last[sents[-1][0]]: t += 0.5
    if missing: print("THIẾU FILE GIỌNG:", missing)
sent_tl = {}
if not USE_AUDIO:
    t = 1.0; prev_who = None
for s in spec["segments"]:
    ss = sp(s[LANG]); se = sp(s["en"]); sv = sp(s["vi"]); lst = []
    for i, (txt, who) in enumerate(zip(ss, s["who"])):
        if USE_AUDIO:
            t0, t1, _ = SENT[(s["id"], i)]
        else:
            if prev_who and who != prev_who: t += 0.15
            d = dur(txt); t0, t1 = round(t, 3), round(t + d, 3)
            t += d + (PAUSES[(s["id"], i)] if (s["id"], i) in PAUSES else 0.5 if txt.rstrip().endswith("?") else 0.35); prev_who = who
        cl = lambda x: re.sub(r"\s+([.,?!;:])", r"\1", x.replace("[KIỂM]", "")).replace("  ", " ").strip()
        lst.append({"si": i, "t0": t0, "t1": t1, "who": who, "text": cl(txt), "en": cl(se[i]), "vi": cl(sv[i])})
    if not USE_AUDIO: t += 0.6
    sent_tl[s["id"]] = lst
if USE_AUDIO:
    json.dump(CLIPS, open(f"/home/claude/render/video/clips.{LANG}.json", "w"), indent=0)
total = t + 1.5
order = [s["id"] for s in spec["segments"]]
for i, sh in enumerate(shots):
    x = sent_tl[sh["seg"]][sh["from"]]
    sh["t0"] = x["t1"] + 0.1 if sh["params"].get("after") else x["t0"] - (1.0 if i == 0 else 0.25)
for i, sh in enumerate(shots):
    sh["t1"] = shots[i + 1]["t0"] if i + 1 < len(shots) else total
    sh["t0"] = round(max(0, sh["t0"]), 3); sh["t1"] = round(sh["t1"], 3)
    sh["sents"] = [x for x in sent_tl[sh["seg"]] if x["t0"] < sh["t1"] and x["t1"] > sh["t0"]]
# cảnh liền nhau cùng loại: tính thời gian liên tục
for i, sh in enumerate(shots):
    if i and shots[i - 1]["type"] == sh["type"]: sh["run_t0"] = shots[i - 1]["run_t0"]
    else: sh["run_t0"] = sh["t0"]
# thế giới mô phỏng chung của cảnh mở: thời gian thế giới = thời gian video kể từ shot đầu của thế giới đó (liên tục qua các cú cắt)
w0 = {}
WORLD_LEAD = {"hook": 0.4}   # khung đầu video ứng với giây 0,4 của thế giới: xe tải đã gần hơn khi WHY hỏi
for sh in shots:
    wd = sh["params"].get("world")
    if wd: w0.setdefault(wd, sh["t0"]); sh["params"]["wt0"] = round(sh["t0"] - w0[wd] + WORLD_LEAD.get(wd, 0), 3)
h2 = next((s for s in shots if s["id"] == "h2"), None)
if h2 and not (h2["params"]["wt0"] < 4.45 < h2["params"]["wt0"] + h2["t1"] - h2["t0"]):
    print("CẢNH BÁO: xe tải lướt qua (t thế giới 4,45 s) không rơi vào shot h2 — chỉnh world_hook.js theo thời lượng giọng thật")
subs = [dict(x, seg=k) for k in order for x in sent_tl[k]]
open("/home/claude/render/video/timeline.js", "w", encoding="utf-8").write("window.TL=" + json.dumps({"lang": LANG, "total": round(total, 3), "shots": shots, "subs": subs}, ensure_ascii=False) + ";")
json.dump({"spec": "specs/ice_engine.json", "lang_timing": LANG, "audio": USE_AUDIO, "pauses": {f"{a}:{b}": v for (a, b), v in PAUSES.items()}, "shots": shots},
          open("/home/claude/storyboards/ice_engine.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
lens = [sh["t1"] - sh["t0"] for sh in shots]
print(f"{len(shots)} shot · {total/60:.2f} phút ({total:.1f} s) · giọng: {'có' if USE_AUDIO else 'không (ước tính)'} · shot ngắn nhất {min(lens):.1f}s · dài nhất {max(lens):.1f}s")
for sh in shots:
    if sh["t1"] - sh["t0"] > 12: print("  dài:", sh["id"], round(sh["t1"] - sh["t0"], 1))
