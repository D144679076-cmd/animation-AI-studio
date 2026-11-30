# Ghép dải tiếng: đặt từng file giọng đúng mốc 'at' trong clips.<lang>.json
import json, sys, subprocess, numpy as np, wave
lang = sys.argv[1]; total = float(sys.argv[2]); SR = 24000
clips = json.load(open(f"clips.{lang}.json"))
out = np.zeros(int((total + 1) * SR), dtype=np.float32)
for c in clips:
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", c["path"], "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True).stdout
    a = np.frombuffer(raw, dtype=np.float32); i = int(max(c["at"], 0) * SR)
    out[i:i + len(a)] += a[: len(out) - i]
peak = np.abs(out).max() or 1; out = out / max(peak, 1) * 0.95
with wave.open(f"out/voice.{lang}.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes())
print(len(clips), "file giọng ·", round(len(out) / SR, 1), "s")
