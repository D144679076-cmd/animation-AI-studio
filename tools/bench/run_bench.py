import sys, json, subprocess
sys.path.insert(0, '/home/claude/bench'); import bench as b
HOOK = "A chainsaw and a car both burn fuel to push a piston. Both repeat four jobs: suck in, squeeze, burn, blow out. But a four-stroke gives each job its own stroke, and a two-stroke packs all four into two."
CLONE = "Stroke one, intake. The piston slides down, the intake valve opens, and air and fuel rush in. Stroke two, compression. Both valves close and the piston rises, squeezing the mixture into a small space. Near the top, the spark plug fires."
C = '/home/claude/render/short/tts_compare/'
items = [('ElevenLabs v4 (Brian Scott)', '/home/claude/render/short/audio/short_hook.en.mp3', HOOK),
         ('Drama 3 (Design)', C + 'drama3_hook.wav', HOOK),
         ('Breeze TTS 2 (Design)', C + 'breeze_hook.wav', HOOK),
         ('Kokoro 82M (am_michael)', C + 'kokoro_hook.wav', HOOK),
         ('Ming-3.0 0.5B (Design)', C + 'ming_hook.wav', HOOK),
         ('Qwen3-TTS (Ryan)', '/home/claude/render/short/audio_qwen/qwen_short_hook.en.wav', HOOK),
         ('Drama 3 CLONE leo', C + 'drama3_clone_leo.wav', CLONE)]
dur = lambda p: float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p],capture_output=True,text=True).stdout)
res = []
for name, p, ref in items:
    hyp = b.transcribe(p); w, n = b.wer(ref, hyp); d = dur(p)
    res.append({'model': name, 'wer': round(w*100, 1), 'words': n, 'dur': round(d, 1), 'wpm': round(n / d * 60), 'hyp': hyp})
    print(f"{name:28s} WER {w*100:5.1f}%  {d:5.1f}s  {n/d*60:4.0f} wpm | {hyp}")
R = 'ref/'
sims = {'clone vs mẫu đã dùng (008)': b.sim(C + 'drama3_clone_leo.wav', R + '008_n2_how.en.wav')}
for f in ['004_h4_how.en.wav', '006_h4_how.en.wav', '007_n1_how.en.wav']:
    sims[f'clone vs leo khác ({f[:3]})'] = b.sim(C + 'drama3_clone_leo.wav', R + f)
sims['clone vs Brian (khác người)'] = b.sim(C + 'drama3_clone_leo.wav', '/home/claude/render/short/audio/short_hook.en.mp3')
sims['clone vs ara (khác người)'] = b.sim(C + 'drama3_clone_leo.wav', R + '001_h1_why.en.wav')
for k, v in sims.items(): print(f'SIM {k:32s} {v:.3f}')
json.dump({'wer': res, 'sim': sims}, open('/home/claude/bench/results_2026-11-28.json', 'w'), ensure_ascii=False, indent=1)
