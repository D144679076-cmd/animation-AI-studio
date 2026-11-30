import re
#!/usr/bin/env python3
"""Kiểm kịch bản theo skill viet-kich-ban-how-why. Thoát mã 1 nếu còn lỗi (kể cả [KIỂM])."""
import json, re, sys

EN_WPM = 150   # tốc độ TTS tiếng Anh
VI_SPM = 200   # âm tiết/phút tiếng Việt (ước lượng, đo lại với giọng thật)
BANNED = ["insane", "mind-blowing", "mind blowing", "crazy", "kids", "guys", "smash that"]
TICS = [r"here'?s the (surprise|catch|thing)", r"think about (what|that)", r"hold that thought", r"the catch\?", r"let'?s dive", r"not just [^.]{0,40} but"]
LIMITS = {"how": (1200, 1500), "why": (1500, 1800), "how_why": (1800, 2250)}

def words(t):
    return re.findall(r"[\w'’-]+", t.replace("[KIỂM]", ""), flags=re.UNICODE)

def sentences(t):
    t = t.replace("[KIỂM]", "")
    return [s.strip() for s in re.split(r"(?<=[.!?])\s+", t) if s.strip()]

def check(spec):
    issues, warns, rows = [], [], []
    typ = spec.get("type", "how")
    lo, hi = spec.get("target_words") or LIMITS.get(typ, LIMITS["how"])
    opts = spec.get("title_options", [])
    if len(opts) < 3:
        issues.append(f"Cần 3 phương án tiêu đề, đang có {len(opts)}")
    for o in opts:
        if len(o) > 70:
            issues.append(f"Tiêu đề quá 70 ký tự: {o}")
    langs = spec.get("languages", ["en", "vi"]); is_short = str(spec.get("format", "")).startswith("short")
    if "vi" in langs and not spec.get("title_vi"):
        issues.append("Thiếu tiêu đề tiếng Việt")
    if not spec.get("thumbnail"):
        warns.append("Thiếu ý tưởng thumbnail")
    mk = spec.get("markets")
    if not mk:
        issues.append("Thiếu phần 'markets'")
    else:
        for k, v in mk.items():
            if not v.get("title"):
                issues.append(f"Thị trường {k} thiếu tiêu đề")
            note, le = (v.get("note") or "").lower(), (v.get("local_example") or "").lower()
            if "chưa đo" in note and le and not le.startswith("không"):
                issues.append(f"Thị trường {k} chưa đo nhưng có ví dụ địa phương")
    segs = spec.get("segments", [])
    total_en, total_vi_sec, short_words, kiem = 0, 0.0, 0, 0
    for i, s in enumerate(segs):
        en, vi = s.get("en", ""), s.get("vi", "")
        we, wv = len(words(en)), len(words(vi))
        total_en += we
        sec_en, sec_vi = we / EN_WPM * 60, wv / VI_SPM * 60
        total_vi_sec += sec_vi
        sents = sentences(en)
        longest = max((len(words(x)) for x in sents), default=0)
        avg = round(sum(len(words(x)) for x in sents) / max(1, len(sents)), 1)
        k_en, k_vi = en.count("[KIỂM]"), vi.count("[KIỂM]")
        kiem += k_en
        sid = s.get("id", str(i))
        if i == 0:
            if we > 50:
                issues.append(f"Hook {we} từ (tối đa 50)")
        elif not (75 <= we <= 190):
            issues.append(f"Đoạn '{sid}' {we} từ (cần 75–190)")
        if longest > 25:
            issues.append(f"Đoạn '{sid}' có câu {longest} từ (tối đa 25)")
        if not s.get("visual"):
            issues.append(f"Đoạn '{sid}' thiếu 'visual'")
        if not vi and "vi" in langs:
            issues.append(f"Đoạn '{sid}' thiếu track tiếng Việt")
        who = s.get("who")
        if spec.get("characters") and not who:
            issues.append(f"Đoạn '{sid}' thiếu 'who' (người nói từng câu)")
        if who:
            if len(who) != len(sents):
                issues.append(f"Đoạn '{sid}': 'who' có {len(who)} mục, lời en có {len(sents)} câu")
            bad = sorted({w for w in who if w not in (spec.get("characters") or {"how": 1, "why": 1})})
            if bad:
                issues.append(f"Đoạn '{sid}': người nói không hợp lệ {bad}")
            turn, turn_words = None, 0
            for w, x in zip(who, sents):
                turn_words = turn_words + len(words(x)) if w == turn else len(words(x))
                turn = w
                if turn_words > 110:
                    warns.append(f"Đoạn '{sid}': {w} nói một lượt quá 110 từ; cân nhắc chia lượt")
                    break
        if k_en != k_vi:
            issues.append(f"Đoạn '{sid}': số [KIỂM] lệch en ({k_en}) / vi ({k_vi})")
        if vi and len(sentences(en)) != len(sentences(vi)):
            issues.append(f"Đoạn '{sid}': số câu en {len(sentences(en))} / vi {len(sentences(vi))} lệch")
        if "—" in en or "—" in vi:
            issues.append(f"Đoạn '{sid}' có dấu gạch dài (em dash)")
        for pat in TICS:
            if re.search(pat, en, re.I):
                issues.append(f"Đoạn '{sid}' có cụm hay gặp ở văn máy: {pat}")
        lens = [len(words(x)) for x in sents]
        if len(lens) >= 4 and (min(lens) > 6 or max(lens) < 14):
            warns.append(f"Đoạn '{sid}': nhịp câu đều (ngắn nhất {min(lens)}, dài nhất {max(lens)} từ); cần một câu ≤ 6 và một câu ≥ 14")
        if vi and sec_en and abs(sec_vi / sec_en - 1) > 0.15:
            warns.append(f"Đoạn '{sid}': thời lượng vi {sec_vi:.0f}s / en {sec_en:.0f}s")
        digits = [d for d in re.findall(r"\b\d[\d,.]*\b", en) if not re.fullmatch(r"(19|20)\d\d", d)]
        if digits:
            warns.append(f"Đoạn '{sid}': nên viết bằng chữ {digits}")
        if (re.search(r"\d", en) or re.search(r"\b(hundred|thousand|million|times|percent)\b", en, re.I)) and not s.get("sources"):
            issues.append(f"Đoạn '{sid}' có con số nhưng không có nguồn")
        for b in BANNED:
            if re.search(r"\b" + re.escape(b) + r"\b", en.lower()):
                issues.append(f"Đoạn '{sid}' dùng từ cấm '{b}'")
        if s.get("short"):
            short_words += we
        rows.append((sid, we, round(sec_en), wv, round(sec_vi), avg, longest, k_en))
    if not (lo <= total_en <= hi):
        issues.append(f"Tổng {total_en} từ tiếng Anh (cần {lo}–{hi})")
    if spec.get("short_script"):
        short_words = len(words(spec["short_script"]))
    if is_short:
        pass  # bản này đã là video dọc, không cần short_script riêng
    elif short_words == 0:
        issues.append("Chưa có short_script cho bản dọc")
    elif short_words > 150:
        issues.append(f"Bản dọc {short_words} từ (tối đa 150)")
    last = segs[-1].get("en", "").lower() if segs else ""
    if typ == "how" and not is_short and not re.search(r"\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday|next)\b", last):
        warns.append("Đoạn cuối chưa hẹn ngày video Why")
    if kiem:
        issues.append(f"Còn {kiem} chỗ [KIỂM] (chặn thu giọng)")
    # ---- kiểm kể chuyện (quy trình 7 lượt) ----
    st = spec.get("story")
    if not st:
        warns.append("Chưa có khối 'story' (ABT, vòng mở, cài–trả, chuỗi nhịp): chạy quy trình kể chuyện 7 lượt")
    else:
        abt = st.get("abt", "")
        if not re.search(r"\b(but|nhưng)\b", abt, re.I): issues.append("Câu ABT của video thiếu 'nhưng/but'")
        for b in st.get("beats", [])[:-1]:
            if b.get("link") not in ("but", "therefore"): issues.append(f"Nhịp '{b.get('beat','?')[:40]}' nối bằng '{b.get('link')}', phải là but/therefore")
        for L in st.get("loops", []):
            if not L.get("close"): issues.append(f"Vòng mở chưa khép: {L.get('q')}")
        for P in st.get("plants", []):
            if not P.get("payoff"): issues.append(f"Cài mà không trả: {P.get('plant')}")
        for m in st.get("misconceptions", []):
            if not m.get("counter"): warns.append(f"Ngộ nhận chưa có quan sát phản chứng: {m.get('claim')}")
    for sg in spec["segments"]:
        for lang, pat in (("en", r"\band then\b"), ("vi", r"\bvà rồi\b")):
            if re.search(pat, sg.get(lang, ""), re.I): warns.append(f"Đoạn '{sg['id']}' ({lang}) có 'and then/và rồi': cân nhắc đổi thành but/therefore")
    return rows, total_en, total_vi_sec, issues, warns

def main():
    failed = False
    for path in sys.argv[1:]:
        rows, total, vi_sec, issues, warns = check(json.load(open(path, encoding="utf-8")))
        print(f"\n=== {path} ===")
        print(f"{'đoạn':<12}{'từ en':>6}{'s en':>6}{'từ vi':>7}{'s vi':>6}{'TB câu':>8}{'câu dài nhất':>14}{'[KIỂM]':>8}")
        for r in rows:
            print(f"{r[0]:<12}{r[1]:>6}{r[2]:>6}{r[3]:>7}{r[4]:>6}{r[5]:>8}{r[6]:>14}{r[7]:>8}")
        print(f"Tổng: {total} từ ≈ {total / EN_WPM:.1f} phút (en); vi ≈ {vi_sec / 60:.1f} phút")
        print(f"Lỗi ({len(issues)}):")
        for x in issues:
            print("  ✗", x)
        print(f"Lưu ý ({len(warns)}):")
        for x in warns:
            print("  •", x)
        print("KẾT LUẬN:", "CHƯA ĐẠT" if issues else "ĐẠT")
        failed = failed or bool(issues)
    return 1 if failed else 0

if __name__ == "__main__":
    sys.exit(main())
