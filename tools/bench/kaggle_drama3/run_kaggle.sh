#!/usr/bin/env bash
# Chạy benchmark Drama 3 trên Kaggle bằng CLI, không cần bấm giao diện.
# Cần: pip install kaggle; token API ở ~/.kaggle/kaggle.json (tự tạo ở kaggle.com → Settings → API).
set -euo pipefail
cd "$(dirname "$0")"
K=duyng144/tts-bench-drama3
kaggle kernels push -p .
while true; do
  s=$(kaggle kernels status "$K"); echo "$(date +%T) $s"
  case "$s" in *complete*|*error*|*cancel*) break;; esac
  sleep 60
done
mkdir -p out && kaggle kernels output "$K" -p out
ls -la out
