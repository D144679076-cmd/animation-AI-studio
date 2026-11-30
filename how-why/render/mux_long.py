"""Ghép giọng (clips.<lang>.json) vào video dài, chuẩn hoá -14 LUFS (2 lượt loudnorm)."""
import json, subprocess, sys
lang = sys.argv[1] if len(sys.argv) > 1 else 'en'
C = json.load(open(f'clips.{lang}.json')); V = f'out/ice_engine.{lang}.16x9.draft.mp4'
ins = sum([['-i', c['path']] for c in C], [])
mix = ''.join(f"[{i}:a]aresample=48000,adelay={int(max(c['at'],0)*1000)}|{int(max(c['at'],0)*1000)}[a{i}];" for i, c in enumerate(C)) + ''.join(f'[a{i}]' for i in range(len(C))) + f"amix=inputs={len(C)}:normalize=0"
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error'] + ins + ['-filter_complex', mix, '-ac', '1', '-ar', '48000', f'out/voice_raw.{lang}.wav'], check=True)
m = subprocess.run(['ffmpeg', '-i', f'out/voice_raw.{lang}.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
j = json.loads(m[m.rindex('{'):m.rindex('}') + 1])
ln = f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true"
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', V, '-i', f'out/voice_raw.{lang}.wav', '-filter_complex', f'[1:a]{ln},aresample=48000[a]', '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', f'out/ice_engine.{lang}.16x9.mp4'], check=True)
print('XONG', f'out/ice_engine.{lang}.16x9.mp4', len(C), 'file giọng')
