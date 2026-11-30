"""Cắt file giọng ElevenLabs theo đoạn+người nói (voice_chunks.<lang>.json) thành file từng lượt
<file>.<lang>.wav cho build.py. Ranh giới câu bằng tools/align.py (khoảng lặng + quy hoạch động)."""
import json, re, subprocess, sys
sys.path.insert(0, '/home/claude/tools'); from align import align
lang = sys.argv[1] if len(sys.argv) > 1 else 'en'
SRC = f'/home/claude/audio/el_chunks'; DST = f'/home/claude/audio/{lang}'
split = lambda t: [x.strip() for x in re.split(r'(?<=[.?!])\s+(?=[A-Z0-9"\'])', t) if x.strip()]
import os
for c in json.load(open(f'voice_chunks.{lang}.json')):
    path = f"{SRC}/{c['id']}.mp3"
    if not os.path.exists(path): print('thiếu', c['id']); continue
    sents, owner = [], []
    for k, t in enumerate(c['turns']):
        ss = split(t['text']); sents += ss; owner += [k] * len(ss)
    D, lead, tail, b = align(path, sents)
    if b is None: print('KHÔNG TÁCH ĐƯỢC', c['id']); continue
    cuts = [lead] + [(b[j][0] + b[j][1]) / 2 for j in range(len(sents) - 1) if owner[j] != owner[j + 1]] + [tail]
    for k, t in enumerate(c['turns']):
        s0 = max(0, cuts[k] - (.05 if k == 0 else 0)); s1 = cuts[k + 1] + (.08 if k == len(c['turns']) - 1 else 0)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', path, '-ss', f'{s0:.3f}', '-to', f'{s1:.3f}', '-ar', '48000', '-ac', '1', f"{DST}/{t['file']}.{lang}.wav"], check=True)
    print(c['id'], len(sents), 'câu →', len(c['turns']), 'lượt')
