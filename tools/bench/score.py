import sys, json, glob, os, subprocess, numpy as np
sys.path.insert(0, '/home/claude/bench'); import bench as b
S = [x['text'] for x in json.load(open('/home/claude/bench/sentences.json'))]
REF = '/home/claude/bench/ref/008_n2_how.en.wav'
OTHER_LEO = ['/home/claude/bench/ref/004_h4_how.en.wav', '/home/claude/bench/ref/006_h4_how.en.wav', '/home/claude/bench/ref/007_n1_how.en.wav']
dur = lambda p: float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p],capture_output=True,text=True).stdout)
eref = b.emb(REF); eo = [b.emb(p) for p in OTHER_LEO]
res = {}
for m in sys.argv[1:]:
    files = sorted(glob.glob(f'/home/claude/bench/gen/{m}/*.wav'))
    errs = words = 0; sims = []; simo = []; secs = 0; bad = []
    for i, f in enumerate(files):
        hyp = b.transcribe(f); w, n = b.wer(S[i], hyp); errs += w * n; words += n
        if w > 0.1: bad.append((i, round(w * 100), hyp))
        e = b.emb(f); sims.append(float(e @ eref)); simo.append(float(np.mean([e @ x for x in eo])))
        secs += dur(f)
    res[m] = {'n': len(files), 'WER%': round(100 * errs / words, 2), 'SIM_ref': round(np.mean(sims), 3), 'SIM_leo_khac': round(np.mean(simo), 3),
              'SIM_min': round(min(sims), 3), 'wpm': round(words / secs * 60), 'bad': bad}
    print(m, {k: v for k, v in res[m].items() if k != 'bad'}, flush=True)
    for x in bad: print('   ', x, flush=True)
out = '/home/claude/bench/score_short.json'
old = json.load(open(out)) if os.path.exists(out) else {}
old.update(res); json.dump(old, open(out, 'w'), ensure_ascii=False, indent=1)
