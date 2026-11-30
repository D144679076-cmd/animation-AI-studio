import sys, glob, subprocess, numpy as np
src, out = sys.argv[1], sys.argv[2]; gap = float(sys.argv[3]) if len(sys.argv) > 3 else 0.35
SR = 24000; parts = []
for f in sorted(glob.glob(src + '/*.wav')):
    a = np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout, dtype=np.float32)
    parts += [a, np.zeros(int(gap*SR), np.float32)]
x = np.concatenate(parts)
subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af','loudnorm=I=-16','-b:a','160k',out], input=x.tobytes(), check=True)
print(out, round(len(x)/SR,1),'s')
