"""Tách ranh giới câu trong một file giọng bằng khoảng lặng + quy hoạch động.
Chọn n−1 khoảng lặng sao cho thời lượng từng câu gần với độ dài dự kiến (số chữ + nghỉ ở dấu phẩy),
ưu tiên khoảng lặng dài. Trả về (D, lead, tail, [(a,b) khoảng lặng ranh giới])."""
import math, re, subprocess

def silences(path, noise=-40, d=0.08):
    out = subprocess.run(["ffmpeg", "-i", path, "-af", f"silencedetect=noise={noise}dB:d={d}", "-f", "null", "-"], capture_output=True, text=True).stderr
    m = re.search(r"Duration: (\d+):(\d+):([\d.]+)", out); D = int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3))
    st = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", out)]; en = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", out)]
    sil = list(zip(st, en + [D] * (len(st) - len(en))))
    lead = sil[0][1] if sil and sil[0][0] < .05 else 0.0
    tail = sil[-1][0] if sil and sil[-1][1] >= D - .05 else D
    return D, lead, tail, sil

def weight(t):
    return len(re.sub(r"[^A-Za-z0-9À-ỹ]", "", t)) + 6 * len(re.findall(r"[,;:]", t))

def align(path, sents, gap_bonus=.35):
    n = len(sents); D, lead, tail, sil = silences(path)
    if n == 1: return D, lead, tail, []
    cand = [x for x in sil if x[0] > lead + .3 and x[1] < tail - .3]
    w = [weight(t) for t in sents]
    rate = (tail - lead - .45 * (n - 1)) / sum(w)
    def cost(t0, t1, k, gap):
        d = max(t1 - t0, .05); e = w[k] * rate
        return math.log(d / e) ** 2 - gap_bonus * math.log(max(gap, .05) / .1)
    INF = 1e18; m = len(cand)
    best = [[INF] * m for _ in range(n)]; prv = [[-1] * m for _ in range(n)]
    for j, (a, b) in enumerate(cand): best[0][j] = cost(lead, a, 0, b - a)
    for k in range(1, n - 1):
        for j, (a, b) in enumerate(cand):
            for i in range(j):
                if best[k - 1][i] >= INF: continue
                c = best[k - 1][i] + cost(cand[i][1], a, k, b - a)
                if c < best[k][j]: best[k][j], prv[k][j] = c, i
    fin = [(best[n - 2][j] + cost(cand[j][1], tail, n - 1, 1.0), j) for j in range(m) if best[n - 2][j] < INF]
    if not fin: return D, lead, tail, None
    _, j = min(fin); path_ = []
    for k in range(n - 2, -1, -1): path_.append(cand[j]); j = prv[k][j]
    return D, lead, tail, path_[::-1]
