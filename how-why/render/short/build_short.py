#!/usr/bin/env python3
"""Dòng thời gian cho short two_four_stroke (dọc 1080×1920, 12 khung/giây).
Mốc câu ước tính theo tốc độ đọc (150 từ/phút) cho tới khi có giọng thật.
Mỗi đoạn có lịch góc trục khuỷu theo câu (KEYS) để chuyển động khớp đúng lời: kỳ nào được nói thì piston đang đi kỳ đó."""
import json, re, sys
SPEC = "/home/claude/specs/two_four_stroke.json"
spec = json.load(open(SPEC, encoding="utf-8"))
def sp(t): return [x.strip() for x in re.split(r"(?<=[.!?])\s+", t.strip()) if x.strip()]
def dur(t): return max(0.9, len(re.findall(r"[\w'’-]+", t)) / 150 * 60)

# Khoảng nghỉ thêm sau câu (giây): cho hình kịp chạy hết một kỳ / cho người xem nhìn
PAUSE = {("hook", 2): 0.8, ("four_stroke", 1): 0.6, ("four_stroke", 3): 0.4, ("four_stroke", 6): 0.3, ("four_stroke", 9): 0.3,
         ("four_stroke", 11): 0.4, ("four_stroke", 13): 0.8, ("two_stroke", 3): 0.6, ("two_stroke", 7): 0.3, ("two_stroke", 11): 0.4,
         ("two_stroke", 12): 0.5, ("compare", 1): 0.6, ("compare", 5): 0.5, ("compare", 7): 0.6}

# Shot: (id, đoạn, câu bắt đầu, loại cảnh, tham số)
SH = [
 ("h1", "hook", 0, "intro_machines", {}),
 ("h2", "hook", 1, "four_jobs", {}),
 ("h3", "hook", 2, "split_bars", {}),
 ("f1", "four_stroke", 0, "car_to_cyl4", {}),
 ("f2", "four_stroke", 2, "cyl4", {}),          # chạy liên tục tới hết câu 11 (cùng loại ⇒ thời gian nối liền)
 ("f3", "four_stroke", 12, "cyl4_dial", {}),
 ("t1", "two_stroke", 0, "tools_to_cyl2", {}),
 ("t2", "two_stroke", 4, "cyl2", {}),
 ("t3", "two_stroke", 12, "cyl2_dial", {}),
 ("c1", "compare", 0, "both_run", {}),
 ("c2", "compare", 2, "cyl2_cost", {}),
 ("c3", "compare", 6, "outro", {}),
]

# Lịch góc trục khuỷu (độ, cộng dồn) theo câu: {câu: (góc đầu, góc cuối)}; ngoài khoảng thì giữ nguyên
KEYS = {
 "four_stroke": {0: (0, 0), 1: (0, 0), 2: (0, 60), 3: (60, 180), 4: (180, 230), 5: (230, 335), 6: (335, 360), 7: (360, 420), 8: (420, 520), 9: (520, 540),
                 10: (540, 600), 11: (600, 720)},
 "two_stroke": {0: (180, 180), 1: (180, 180), 2: (180, 180), 3: (180, 180), 4: (180, 230), 5: (230, 300), 6: (300, 340), 7: (340, 360),
                8: (360, 455), 9: (455, 482), 10: (482, 505), 11: (505, 540)},
}

import os, subprocess
AUD = "/home/claude/render/short/audio"   # short_<seg>.en.mp3 (ElevenLabs), mỗi đoạn một file
def audio_info(path, n):
    """Thời lượng file + mốc ranh giới câu: chọn n−1 khoảng lặng dài nhất (giữa câu nghỉ lâu hơn dấu phẩy)."""
    out = subprocess.run(["ffmpeg", "-i", path, "-af", "silencedetect=noise=-38dB:d=0.14", "-f", "null", "-"], capture_output=True, text=True).stderr
    m = re.search(r"Duration: (\d+):(\d+):([\d.]+)", out); D = int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3))
    st = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", out)]; en = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", out)]
    sil = list(zip(st, en + [D] * (len(st) - len(en))))
    lead = sil[0][1] if sil and sil[0][0] < .05 else 0.0
    tail = sil[-1][0] if sil and sil[-1][1] >= D - .05 else D
    inner = sorted(sorted([x for x in sil if x[0] > lead + .05 and x[1] < tail - .05], key=lambda ab: ab[1] - ab[0], reverse=True)[:n - 1])
    return D, lead, tail, inner
CLIPS = []
t = 0.8; subs = []; seg_sent = {}
for s in spec["segments"]:
    ss = sp(s["en"]); path = os.path.join(AUD, f"short_{s['id']}.en.mp3")
    if os.path.exists(path):
        D, lead, tail, inner = audio_info(path, len(ss))
        if len(inner) == len(ss) - 1:
            CLIPS.append({"seg": s["id"], "path": path, "at": round(t - lead, 3)})
            starts = [lead] + [b for a, b in inner]; ends = [a for a, b in inner] + [tail]
            lst = [{"seg": s["id"], "si": i, "t0": round(t + st0 - lead, 3), "t1": round(t + en0 - lead, 3), "who": s["who"][i], "text": ss[i]} for i, (st0, en0) in enumerate(zip(starts, ends))]
            t += tail - lead + 0.6; seg_sent[s["id"]] = lst; subs += lst; continue
        print("CẢNH BÁO: không tách đủ câu theo khoảng lặng ở", s["id"], len(inner), "/", len(ss) - 1)
for s in spec["segments"]:
    if s["id"] in seg_sent: continue
    ss = sp(s["en"]); lst = []
    for i, txt in enumerate(ss):
        d = dur(txt)
        lst.append({"seg": s["id"], "si": i, "t0": round(t, 3), "t1": round(t + d, 3), "who": s["who"][i], "text": txt})
        t += d + 0.35 + PAUSE.get((s["id"], i), 0)
    t += 0.4; seg_sent[s["id"]] = lst; subs += lst
total = round(t + 0.8, 3)
shots = []
for i, (sid, seg, fr, typ, p) in enumerate(SH):
    shots.append({"id": sid, "seg": seg, "from": fr, "type": typ, "params": p, "t0": seg_sent[seg][fr]["t0"] - (0.8 if i == 0 else 0.2)})
for i, sh in enumerate(shots):
    sh["t1"] = shots[i + 1]["t0"] if i + 1 < len(shots) else total
    sh["t0"] = round(max(0, sh["t0"]), 3)
# Lịch góc theo thời gian thật: danh sách [t0, t1, θ0, θ1]
crank = {}
for seg, k in KEYS.items():
    lst = []
    for si, (a, b) in sorted(k.items()):
        x = seg_sent[seg][si]; nxt = seg_sent[seg][si + 1]["t0"] if si + 1 < len(seg_sent[seg]) else x["t1"] + 0.5
        lst.append([x["t0"], nxt, a, b])           # góc chạy hết cả câu lẫn khoảng nghỉ sau câu, để không đứng khựng
    crank[seg] = lst
json.dump(CLIPS, open("/home/claude/render/short/clips.json", "w"))
open("/home/claude/render/short/timeline.js", "w", encoding="utf-8").write(
    "window.TL=" + json.dumps({"total": total, "shots": shots, "subs": subs, "crank": crank}, ensure_ascii=False) + ";")
print(f"{len(shots)} shot · {total:.1f} s ({total/60:.2f} phút)")
for sh in shots: print(f"  {sh['id']:<4}{sh['type']:<16}{sh['t1']-sh['t0']:6.1f}s")
if total > 179: print("CẢNH BÁO: dài hơn 3 phút")
