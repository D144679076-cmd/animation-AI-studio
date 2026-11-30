# Quy tắc test và benchmark giọng đọc (TTS)

Áp dụng mỗi khi thử hoặc so sánh mô hình giọng mới cho kênh How & Why. Kế hoạch và kết quả các lần test nằm ở `how-why/characters/voice/ke_hoach_giong.md`.

## 1. Chạy ở đâu: dùng CLI, không bấm giao diện

- **Kaggle và Colab phải chạy bằng CLI.** Không lái giao diện web bằng trình duyệt.
  - **Kaggle:** đẩy cả thư mục gồm `kernel-metadata.json` và notebook. Trong metadata đặt `enable_gpu: true`, `enable_internet: true`, `machine_shape: NvidiaTeslaT4`.
    ```bash
    kaggle kernels push -p <thư mục>
    kaggle kernels status <user>/<slug>        # lặp lại đến khi complete
    kaggle kernels output <user>/<slug> -p out
    ```
    Mẫu có sẵn ở `tools/bench/kaggle_drama3/` (`run_kaggle.sh`).
  - **Colab:** dùng Colab CLI hoặc Colab API, cùng kiểu: đẩy notebook, chờ chạy xong, kéo kết quả về.
- **Điều kiện để chạy CLI:**
  - Phải chạy ở nơi có mạng: terminal trên máy người dùng, hoặc một phiên mà shell có mạng.
  - Phải có token `~/.kaggle/kaggle.json`. Người dùng tự tạo và tự cất token; người làm test không nhập hay xem khoá API.
  - Thiếu một trong hai điều kiện thì báo rõ. Chỉ dùng giao diện web khi người dùng đồng ý, coi đó là phương án cuối.
- **HF Spaces (ZeroGPU):** chỉ dùng để nghe thử 1–2 câu.
  - Tài khoản Free được 5 phút và 3 lượt mỗi ngày. Chưa đăng nhập chỉ được 2 phút.
  - Gọi API trực tiếp thì bị tính hạn mức theo IP. Muốn được tính theo tài khoản thì phải dùng giao diện trên huggingface.co khi đã đăng nhập.

## 2. Điều kiện so sánh (giữ cố định)

- **Văn bản:** 38 câu lời của video ngắn `two_four_stroke`, lưu ở `tools/bench/sentences_two_four_stroke.json`. Mỗi câu sinh một file `NNN.wav`.
- **Giọng mẫu để clone:** leo (Grok, giọng tổng hợp), file `008_n2_how.en.wav`, dài 7 giây.
  - Lời của đoạn mẫu: "The fuel burns right there, inside the cylinder, above the piston. That is what internal combustion means."
- **Mốc so sánh:** bản ElevenLabs v4 (Brian Scott) của chính video đó, cắt theo đúng 38 câu.
- **Mỗi câu 1 take.** Không chọn take đẹp nhất, vì như vậy không còn công bằng.
- **Không clone giọng người thật** chưa đồng ý. Không dùng giọng thư viện ElevenLabs (Brian, Jennica) làm giọng mẫu cho mô hình khác.

## 3. Chấm điểm

- **Lệnh chấm:** `python3 tools/bench/score.py <tên mô hình...>`.
  - Đọc từ `gen/<mô hình>/NNN.wav`.
  - Ghi kết quả vào `score_short.json`.
- **WER:** tỉ lệ từ bị đọc sai.
  - Dùng Whisper base.en (ONNX) nghe lại từng câu, chuẩn hoá chữ và số rồi so với lời gốc.
  - Câu nào WER > 10% thì xem bản chép lại. Phân biệt lỗi do Whisper ("four" thành "for", "blow out" thành "blowout") với lỗi giọng đọc thật.
- **SIM:** độ giống giọng mẫu.
  - Dùng WeSpeaker ResNet34-LM (ONNX), tính cosine.
  - Báo cả hai con số: so với đoạn mẫu đã dùng, và so với các câu leo khác mà mô hình chưa từng nghe (004, 006, 007).
  - Thước đo trên chính dữ liệu kênh: cùng một người được 0,74–0,80; khác người khoảng 0,13.
- **Tốc độ:** số từ/phút. Lệch quá ±25% so với ElevenLabs (khoảng 173) thì ghi chú.
- **Mô hình chấm:** lấy từ HF, gộp trong `bench_models.bin` (`onnx-community/whisper-base.en` quantized, `csukuangfj/speaker-embedding-models`). Kết quả chỉ để **so tương đối**, không so với số liệu trong báo cáo của các hãng.
- **Nghe bằng tai:** ghép 38 câu thành một file (`join.py`, nghỉ 0,35 s giữa các câu, chuẩn hoá −16 LUFS) để người dùng nghe cạnh bản ElevenLabs. Quyết định cuối cùng dựa vào tai người dùng.

## 4. Ghi kết quả

- Mỗi đợt test thêm một bảng vào mục 6 của `ke_hoach_giong.md`: mô hình, WER, SIM, tốc độ, chạy ở đâu, lỗi cài đặt nếu có.
- Audio ghép lưu vào `how-why/audio/tts_compare/`.
- Ghi rõ giấy phép của từng mô hình:
  - Phi thương mại (Breeze, Voxtral) chỉ dùng để tham khảo.
  - Drama 3: thương mại miễn phí khi doanh thu dưới $500K/năm.

## 5. Giới hạn phần cứng miễn phí đã gặp (11/2026)

- **Colab:** T4 16 GB, Python 3.13. Hai gói `kokoro` (bản mới) và `chatterbox-tts` không cài được.
- **Kaggle:** 2×T4 16 GB, RAM khoảng 30 GB, khoảng 30 giờ GPU mỗi tuần.
- **Không chạy trên T4** các mô hình cần GPU từ compute capability 8.0 (kernel Marlin hoặc FP8), ví dụ bản Drama 3 int4 chính thức.
- **Drama 3 trên Kaggle:** thử bản `drama3_w4a8experts_bf16` (24,6 GB) của ComfyUI-Drama3, chia expert qua 2 GPU. Chưa kiểm chứng.
