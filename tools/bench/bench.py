"""Benchmark giọng TTS tại chỗ, không cần mạng.

WER: Whisper base.en (ONNX, giải mã tham lam) nghe lại audio, so với kịch bản.
SIM: WeSpeaker ResNet34-LM (ONNX), cosine giữa embedding của giọng mẫu và bản tạo ra.
Cả hai đều theo đúng kiểu chỉ số của Seed-TTS-Eval, nhưng mô hình chấm nhỏ hơn
(Seed-TTS-Eval dùng Whisper-large-v3 và WavLM-large), nên chỉ dùng để so tương đối.
"""
import json, re, subprocess, sys
import numpy as np
import onnxruntime as ort

M = '/home/claude/bench/models/'
SR = 16000


def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


# ---------------- Whisper log-mel ----------------
def hz_to_mel_slaney(f):
    f = np.asarray(f, dtype=np.float64)
    m = f / (200.0 / 3)
    log_reg = f >= 1000.0
    return np.where(log_reg, 15.0 + np.log(np.maximum(f, 1e-10) / 1000.0) / (np.log(6.4) / 27.0), m)


def mel_to_hz_slaney(m):
    m = np.asarray(m, dtype=np.float64)
    f = (200.0 / 3) * m
    log_reg = m >= 15.0
    return np.where(log_reg, 1000.0 * np.exp((np.log(6.4) / 27.0) * (m - 15.0)), f)


def mel_filters(n_mels=80, n_fft=400, sr=SR):
    fftfreqs = np.linspace(0, sr / 2, n_fft // 2 + 1)
    mels = np.linspace(hz_to_mel_slaney(0), hz_to_mel_slaney(sr / 2), n_mels + 2)
    hz = mel_to_hz_slaney(mels)
    fdiff = np.diff(hz)
    ramps = hz[:, None] - fftfreqs[None, :]
    lower = -ramps[:-2] / fdiff[:-1, None]
    upper = ramps[2:] / fdiff[1:, None]
    w = np.maximum(0, np.minimum(lower, upper))
    enorm = 2.0 / (hz[2:n_mels + 2] - hz[:n_mels])
    return (w * enorm[:, None]).astype(np.float32)


MEL = mel_filters()


def log_mel(x):
    x = np.pad(x, (0, max(0, 480000 - len(x))))[:480000]
    win = np.hanning(401)[:-1].astype(np.float32)  # periodic Hann 400
    xp = np.pad(x, (200, 200), mode='reflect')
    n = 1 + (len(xp) - 400) // 160
    frames = np.lib.stride_tricks.as_strided(xp, shape=(n, 400), strides=(xp.strides[0] * 160, xp.strides[0]))
    spec = np.abs(np.fft.rfft(frames * win, n=400)) ** 2
    spec = spec[:-1]  # bỏ khung cuối như Whisper
    mel = MEL @ spec.T
    lm = np.log10(np.maximum(mel, 1e-10))
    lm = np.maximum(lm, lm.max() - 8.0)
    return ((lm + 4.0) / 4.0).astype(np.float32)[None]


# ---------------- Whisper decode ----------------
def bytes_to_unicode():
    bs = list(range(ord('!'), ord('~') + 1)) + list(range(ord('¡'), ord('¬') + 1)) + list(range(ord('®'), ord('ÿ') + 1))
    cs = bs[:]
    n = 0
    for b in range(256):
        if b not in bs:
            bs.append(b); cs.append(256 + n); n += 1
    return dict(zip(bs, [chr(c) for c in cs]))


VOCAB = json.load(open(M + 'vocab.json'))
ID2TOK = {v: k for k, v in VOCAB.items()}
BYTE_DEC = {v: k for k, v in bytes_to_unicode().items()}
GEN = json.load(open(M + 'generation_config.json'))
SUPPRESS = set(GEN['suppress_tokens'])
ENC = ort.InferenceSession(M + 'w_encoder.onnx', providers=['CPUExecutionProvider'])
DEC = ort.InferenceSession(M + 'w_decoder.onnx', providers=['CPUExecutionProvider'])


def transcribe_30s(x):
    h = ENC.run(None, {'input_features': log_mel(x)})[0]
    toks = [GEN['decoder_start_token_id'], GEN['no_timestamps_token_id']]
    eos = GEN['eos_token_id']
    out = []
    for step in range(220):
        lg = DEC.run(['logits'], {'input_ids': np.array([toks], dtype=np.int64), 'encoder_hidden_states': h})[0][0, -1].copy()
        lg[list(SUPPRESS)] = -np.inf
        lg[eos + 1:] = -np.inf          # token đặc biệt
        if step == 0:
            lg[220] = -np.inf; lg[eos] = -np.inf
        t = int(np.argmax(lg))
        if t == eos:
            break
        toks.append(t); out.append(t)
    s = ''.join(ID2TOK.get(t, '') for t in out)
    return bytearray(BYTE_DEC[c] for c in s if c in BYTE_DEC).decode('utf-8', errors='replace').strip()


def transcribe(path):
    x = load(path)
    parts = [x[i:i + 480000] for i in range(0, len(x), 30 * SR)]
    return ' '.join(transcribe_30s(p) for p in parts)


# ---------------- WER ----------------
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'zero ten twenty thirty forty fifty sixty seventy eighty ninety'.split()


def n2w(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('' if n % 10 == 0 else ' ' + ONES[n % 10])
    if n < 1000: return ONES[n // 100] + ' hundred' + ('' if n % 100 == 0 else ' ' + n2w(n % 100))
    if 1100 <= n < 2000 or 2010 <= n < 2100:  # đọc kiểu năm
        hi, lo = divmod(n, 100)
        return n2w(hi) + ' ' + ('hundred' if lo == 0 else ('oh ' + ONES[lo] if lo < 10 else n2w(lo)))
    return n2w(n // 1000) + ' thousand' + ('' if n % 1000 == 0 else ' ' + n2w(n % 1000))


def norm(s):
    s = s.lower().replace('%', ' percent').replace('-', ' ')
    s = re.sub(r'\d+', lambda m: ' ' + n2w(int(m.group())) + ' ', s)
    s = re.sub(r"[^a-z' ]", ' ', s).replace("'", '')
    return s.split()


def wer(ref, hyp):
    r, h = norm(ref), norm(hyp)
    d = np.zeros((len(r) + 1, len(h) + 1), dtype=int)
    d[:, 0] = range(len(r) + 1); d[0, :] = range(len(h) + 1)
    for i in range(1, len(r) + 1):
        for j in range(1, len(h) + 1):
            d[i, j] = min(d[i - 1, j] + 1, d[i, j - 1] + 1, d[i - 1, j - 1] + (r[i - 1] != h[j - 1]))
    return d[-1, -1] / max(1, len(r)), len(r)


# ---------------- Speaker embedding ----------------
SPK = ort.InferenceSession(M + 'spk_resnet34_LM.onnx', providers=['CPUExecutionProvider'])


def kaldi_mel(n_mels=80, n_fft=512, sr=SR, lo=20.0, hi=None):
    hi = hi or sr / 2
    mel = lambda f: 1127.0 * np.log(1 + f / 700.0)
    fft_bins = np.arange(n_fft // 2 + 1) * sr / n_fft
    mlo, mhi = mel(lo), mel(hi)
    centers = np.linspace(mlo, mhi, n_mels + 2)
    m = mel(fft_bins)
    W = np.zeros((n_mels, n_fft // 2 + 1), dtype=np.float32)
    for i in range(n_mels):
        l, c, r = centers[i], centers[i + 1], centers[i + 2]
        up = (m - l) / (c - l); down = (r - m) / (r - c)
        W[i] = np.maximum(0, np.minimum(up, down))
    return W


KMEL = kaldi_mel()


def fbank(x):
    x = x * 32768.0
    n = 1 + (len(x) - 400) // 160
    fr = np.lib.stride_tricks.as_strided(x, shape=(n, 400), strides=(x.strides[0] * 160, x.strides[0])).astype(np.float64)
    fr = fr - fr.mean(axis=1, keepdims=True)
    fr = np.concatenate([fr[:, :1] - 0.97 * fr[:, :1], fr[:, 1:] - 0.97 * fr[:, :-1]], axis=1)
    win = (0.5 - 0.5 * np.cos(2 * np.pi * np.arange(400) / 399)) ** 0.85
    spec = np.abs(np.fft.rfft(fr * win, n=512)) ** 2
    f = np.log(np.maximum(spec @ KMEL.T, np.finfo(np.float32).eps)).astype(np.float32)
    return f - f.mean(axis=0, keepdims=True)


def trim_silence(x, thr=0.01):
    e = np.convolve(np.abs(x), np.ones(400) / 400, mode='same')
    idx = np.where(e > thr * e.max())[0]
    return x[idx[0]:idx[-1]] if len(idx) else x


def emb(path):
    x = trim_silence(load(path))
    e = SPK.run(None, {'feats': fbank(x)[None]})[0][0]
    return e / np.linalg.norm(e)


def sim(a, b):
    return float(np.dot(emb(a), emb(b)))
