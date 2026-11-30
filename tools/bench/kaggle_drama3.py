import subprocess, os, json, time, base64, urllib.request, shutil
def sh(c):
    print('$', c[:150], flush=True); r = subprocess.run(c, shell=True, capture_output=True, text=True)
    print((r.stdout + r.stderr)[-1500:], flush=True); return r.returncode
W = '/tmp/w'; os.makedirs(W, exist_ok=True); os.chdir(W)
sh('nvidia-smi --query-gpu=name,memory.total --format=csv; free -g | head -2; df -h /tmp /kaggle/working | tail -2')
if not os.path.exists('ComfyUI'):
    sh('git clone -q --depth 1 https://github.com/Comfy-Org/ComfyUI')
    sh('pip -q install -r ComfyUI/requirements.txt 2>&1 | tail -3')
    sh('cd ComfyUI/custom_nodes && git clone -q --depth 1 https://github.com/PedroMarinhoDev/ComfyUI-Drama3')
    sh('pip -q install -U "huggingface_hub[hf_xet]" 2>&1 | tail -1')
MODEL = 'drama3_w4a8experts_bf16.safetensors'
t = time.time()
sh(f'cd ComfyUI && hf download PedroMarinhoDev/Drama-3-ComfyUI {MODEL} --local-dir models/diffusion_models 2>&1 | tail -1')
sh('cd ComfyUI && hf download PedroMarinhoDev/Drama-3-ComfyUI drama3_codec.safetensors --local-dir models/vae 2>&1 | tail -1')
print('download', round(time.time() - t), 's', flush=True)
os.makedirs('ComfyUI/input', exist_ok=True)
open('ComfyUI/input/ref.mp3', 'wb').write(base64.b64decode(REF))
sh('ffmpeg -y -loglevel error -i ComfyUI/input/ref.mp3 -ar 44100 ComfyUI/input/ref.wav')
log = open('/tmp/comfy.log', 'w')
srv = subprocess.Popen(['python', 'main.py', '--listen', '127.0.0.1', '--port', '8188'], cwd='ComfyUI', stdout=log, stderr=subprocess.STDOUT)
U = 'http://127.0.0.1:8188'
for _ in range(180):
    try: urllib.request.urlopen(U + '/system_stats', timeout=2); break
    except Exception: time.sleep(2)
print(open('/tmp/comfy.log').read()[-1500:], flush=True)
def post(path, obj):
    req = urllib.request.Request(U + path, data=json.dumps(obj).encode(), headers={'Content-Type': 'application/json'})
    try: return json.load(urllib.request.urlopen(req))
    except urllib.error.HTTPError as e: return {'http_error': e.code, 'body': e.read().decode()[:3000]}
def graph(text, i, experts, second):
    return {
     '1': {'class_type': 'Drama3Loader', 'inputs': {'model_name': MODEL, 'experts': experts, 'expert_cache_gb': 0.0, 'second_gpu': second, 'split_layer': 0, 'pin_experts': experts == 'in RAM'}},
     '2': {'class_type': 'Drama3CodecLoader', 'inputs': {'codec_name': 'drama3_codec.safetensors'}},
     '3': {'class_type': 'Drama3LoadReferenceAudio', 'inputs': {'audio': 'ref.wav', 'trim': True, 'length': '20 s'}},
     '4': {'class_type': 'Drama3EncodeVoice', 'inputs': {'codec': ['2', 0], 'audio': ['3', 0], 'transcript': REF_TXT}},
     '5': {'class_type': 'Drama3Generate', 'inputs': {'model': ['1', 0], 'voices.voice0': ['4', 0], 'text': text, 'seed': 0, 'temperature': 1.0, 'top_p': 0.9, 'top_k': 0, 'max_frames': 0, 'split_long_text': True, 'speakers': 'one take per line', 'voice_guidance': 0.0}},
     '6': {'class_type': 'Drama3Decode', 'inputs': {'codec': ['2', 0], 'codes': ['5', 0], 'shorten_long_pauses': True}},
     '7': {'class_type': 'SaveAudio', 'inputs': {'audio': ['6', 0], 'filename_prefix': f'drama3/{i:03d}'}}}
def run_one(text, i, experts, second):
    r = post('/prompt', {'prompt': graph(text, i, experts, second)})
    if 'prompt_id' not in r: return False, r
    pid = r['prompt_id']; t0 = time.time()
    while time.time() - t0 < 1800:
        h = json.load(urllib.request.urlopen(f'{U}/history/{pid}'))
        if pid in h:
            st = h[pid].get('status', {})
            return st.get('status_str') == 'success', st.get('messages', [])[-1:] if st.get('status_str') != 'success' else round(time.time() - t0, 1)
        time.sleep(2)
    return False, 'timeout'
CONFIGS = [('in VRAM', 'cuda:1'), ('in RAM', 'none')]
cfg = None
for experts, second in CONFIGS:
    ok, info = run_one(S[0]['text'], 0, experts, second)
    print('THỬ', experts, second, ok, str(info)[-1500:], flush=True)
    if ok: cfg = (experts, second); break
    print(open('/tmp/comfy.log').read()[-2500:], flush=True)
    post('/free', {'unload_models': True, 'free_memory': True}); time.sleep(5)
times = {}
if cfg:
    for i, s in enumerate(S[1:], 1):
        ok, info = run_one(s['text'], i, *cfg); times[i] = info
        print(i, ok, info, flush=True)
    shutil.make_archive('/kaggle/working/drama3_out', 'zip', 'ComfyUI/output/drama3')
    json.dump({'cfg': cfg, 'times': times}, open('/kaggle/working/drama3_times.json', 'w'))
    print('XONG', cfg, flush=True)
else:
    print('KHÔNG CHẠY ĐƯỢC', flush=True)
