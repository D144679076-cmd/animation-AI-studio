#!/usr/bin/env python3
"""Phân cảnh + dòng thời gian cho bản dựng thử ice_engine.
Ghi: storyboards/ice_engine.json (shot + hợp đồng) và render/video/timeline.js (mốc từng câu, ước theo tốc độ đọc)."""
import json, re, sys
LANG = sys.argv[1] if len(sys.argv) > 1 else "vi"
spec = json.load(open("/home/claude/specs/ice_engine.json", encoding="utf-8"))
segs = {s["id"]: s for s in spec["segments"]}
sp = lambda t: [x.strip() for x in re.split(r"(?<=[.!?])\s+", t) if x.strip()]

# (id, seg, from, type, view, tier, env, sketch, params)
SH = [
 ("h1","hook",0,"street_cross","side","setting","street","1.1",{}),
 ("h2","hook",1,"chase_top","top","setting","street_top","1.2",{}),
 ("h3","hook",2,"exhibition","side","setting","hall","1.3",{"ask":True}),
 ("h4","hook",3,"cyl_pair","section","detail",None,"1.4",{"q_at":4}),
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
 ("b1","beau_de_rochas",0,"desk_1862","side","setting","study","4.1",{}),
 ("b2","beau_de_rochas",2,"checklist","schematic","context","studio","4.2",{"reveal":[2,3,4,5],"cam":"wide"}),
 ("b2b","beau_de_rochas",5,"checklist","schematic","context","studio","4.2",{"reveal":[2,3,4,5],"flag4_at":6,"lenoir":True,"cam":"close"}),
 ("b3","beau_de_rochas",7,"squeeze_idea","section","detail",None,"4.3",{}),
 ("b4","beau_de_rochas",10,"patent_shelf","side","setting","study","4.4",{}),
 ("o1","otto_langen",0,"cologne","side","setting","street_old","5.1",{}),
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
 ("w2","why_squeeze",6,"diesel_1897","side","setting","factory_old","7.2",{}),
 ("w3","why_squeeze",9,"gauge_era","chart",None,None,"7.3",{}),
 ("k1","knock",0,"talk","side","setting","studio_floor","8.1",{"headline":"BÙM?"}),
 ("k2","knock",2,"chamber_top","top","detail",None,"8.1",{"mode":"normal","watch":True}),
 ("k2b","knock",4,"chamber_top","top","detail",None,"8.1",{"mode":"normal","cam":"close"}),
 ("k3","knock",5,"chamber_top","top","detail",None,"8.2",{"mode":"knock"}),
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
 ("t4","today",8,"eff_scale","chart",None,None,"10.3",{}),
 ("r1","recap",0,"exhibition","side","setting","hall","11.1",{"point":True}),
 ("r2","recap",3,"compare_mix","section","detail",None,"11.2",{}),
 ("r2b","recap",6,"strokes_loop","schematic","context","studio","11.2",{}),
 ("r3","recap",8,"checklist","schematic","context","studio","11.3",{"state":[3,0,0,1]}),
 ("x1","bridge_why",0,"part_zoom","side","context","bay","12.1",{"cam":"wide"}),
 ("x1b","bridge_why",1,"part_zoom","section","detail",None,"12.1",{"cam":"close"}),
 ("x2","bridge_why",3,"report","schematic","context","studio","12.2",{}),
 ("x2b","bridge_why",6,"report","schematic","context","studio","12.2",{"date":True,"cam":"close"}),
 ("x3","bridge_why",7,"listen","side","setting","street","12.3",{}),
]
AXES = {"side": {"x": "khoảng cách ngang (cảnh)", "y": "độ cao so với mặt đất"},
        "top": {"x": "mặt đất: hướng đường / bề ngang buồng đốt", "y": "mặt đất: chiều sâu"},
        "chart": {"x": "theo biểu đồ (thể tích, năm hoặc mức)", "y": "theo biểu đồ (áp suất, %, °C)"}}
COLORS = {
 "cyl_run": {"flash": {"role": "hot_gas", "kind": "flame"}, "mixture": {"role": "cool_air", "kind": "mixture"}, "piston": {"role": "metal", "kind": "part"}},
 "stroke": {"flash": {"role": "hot_gas", "kind": "flame"}, "mixture": {"role": "cool_air", "kind": "mixture"}, "exhaust": {"role": "burned", "kind": "exhaust"}},
 "chamber_top": {"flame_front": {"role": "hot_gas", "kind": "flame"}},
 "cooling_loop": {"coolant": {"role": "cool_air", "kind": "coolant"}},
 "street_cross": {"route_arrows": {"role": "annotation", "kind": "route"}},
 "chase_top": {"route": {"role": "annotation", "kind": "route"}},
}
shots = []
for (sid, seg, fr, typ, view, tier, env, sk, params) in SH:
    c = {"view": view, "bg": f"env:{env}" if env else "paper"}
    if tier: c["tier"] = tier
    if view in AXES: c["axes"] = AXES[view]
    if typ in ("chase_top",): c["motion"] = [{"obj": "car", "axis": "x", "meaning": "mặt đất: quay đầu bám theo xe tải"}]
    if typ in ("street_cross", "chase_top", "road_losses"): c["bg_inks"] = ["ink", "grey"]
    c["colors"] = COLORS.get(typ, {})
    c["claims"] = [{"id": "c1", "type": "visible", "obj": "main", "sent": fr}]
    shots.append({"id": sid, "seg": seg, "from": fr, "type": typ, "sketch": sk, "params": params, "contract": c,
                  "cast": params.get("cast")})
json.dump({"spec": "specs/ice_engine.json", "lang_timing": LANG, "shots": shots}, open("/home/claude/storyboards/ice_engine.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)

# ---- dòng thời gian ----
def dur(text):
    n = len(re.findall(r"[\w'’-]+", text.replace("[KIỂM]", "")))
    return max(1.0, n / (200 if LANG == "vi" else 150) * 60)
t = 1.0  # mở cảnh 1 giây tiếng đường phố trước câu đầu
sent_tl = {}
prev_who = None
for s in spec["segments"]:
    ss = sp(s[LANG]); se = sp(s["en"]); sv = sp(s["vi"]); lst = []
    for i, (txt, who) in enumerate(zip(ss, s["who"])):
        if prev_who and who != prev_who: t += 0.15
        d = dur(txt); lst.append({"si": i, "t0": round(t, 3), "t1": round(t + d, 3), "who": who, "text": txt.replace("[KIỂM]", "").replace("  ", " ").strip(), "en": se[i].replace("[KIỂM]", "").strip(), "vi": sv[i].replace("[KIỂM]", "").strip()})
        t += d + (0.5 if txt.rstrip().endswith("?") else 0.35); prev_who = who
    t += 0.6; sent_tl[s["id"]] = lst
total = t + 1.5
order = [s["id"] for s in spec["segments"]]
for i, sh in enumerate(shots):
    sh["t0"] = sent_tl[sh["seg"]][sh["from"]]["t0"] - (1.0 if i == 0 else 0.25)
for i, sh in enumerate(shots):
    sh["t1"] = shots[i + 1]["t0"] if i + 1 < len(shots) else total
    sh["t0"] = round(max(0, sh["t0"]), 3); sh["t1"] = round(sh["t1"], 3)
    sh["sents"] = [x for x in sent_tl[sh["seg"]] if x["t0"] < sh["t1"] and x["t1"] > sh["t0"]]
# cảnh liền nhau cùng loại: tính thời gian liên tục
run0 = 0
for i, sh in enumerate(shots):
    if i and shots[i - 1]["type"] == sh["type"]: sh["run_t0"] = shots[i - 1]["run_t0"]
    else: sh["run_t0"] = sh["t0"]
subs = [dict(x, seg=k) for k in order for x in sent_tl[k]]
open("/home/claude/render/video/timeline.js", "w", encoding="utf-8").write("window.TL=" + json.dumps({"lang": LANG, "total": round(total, 3), "shots": shots, "subs": subs}, ensure_ascii=False) + ";")
lens = [sh["t1"] - sh["t0"] for sh in shots]
print(f"{len(shots)} shot · {total/60:.1f} phút · shot ngắn nhất {min(lens):.1f}s · dài nhất {max(lens):.1f}s")
for sh in shots:
    if sh["t1"] - sh["t0"] > 12: print("  dài:", sh["id"], round(sh["t1"] - sh["t0"], 1))
