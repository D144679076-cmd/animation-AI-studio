# Kế hoạch giọng đọc (TTS) cho kênh How & Why

> Quy tắc test/benchmark: `studio/tools/bench/QUY_TAC_TEST_TTS.md` (chạy Kaggle/Colab bằng CLI, điều kiện so sánh cố định, cách chấm).

Cập nhật lần cuối: 28/11/2026. Trạng thái: **đang thử nghiệm, chưa chốt.**

## 1. Hiện trạng

| Vai | Giọng đang dùng | Voice ID | Model |
|---|---|---|---|
| HOW | ElevenLabs Brian Scott (Conversational warmth) | `nDMm8uCyjyUSJ3LIO1oD` | `eleven_v4` |
| WHY | ElevenLabs Jennica | `GrGZY9w6IXhm3DAtiPXT` | `eleven_v4` |

- Video ngắn `two_four_stroke` và video dài `ice_engine` (EN) đã có giọng ElevenLabs đầy đủ.
- **Tài khoản ElevenLabs.** Đang dùng tài khoản Free mới, workspace `16ef818e…`, còn khoảng 7.600/10.000 credit. Tài khoản Free cũ (workspace `f03a3e4f…`) đã hết credit và bị khoá gói miễn phí.
- **Chi phí credit.** Với `eleven_v4`, 1 ký tự tốn khoảng 1 credit cho mỗi take. Video ngắn khoảng 2.400 ký tự, video dài khoảng 7.500.

## 2. Kết quả thử (28/11/2026)

Tất cả mô hình đọc cùng câu hook của video ngắn. Mẫu nằm trong `audio/tts_compare/`.

| Mô hình | Loại | Elo (Artificial Analysis) | Giấy phép | Nhận xét |
|---|---|---|---|---|
| **ElevenLabs v4** (Brian Scott) | Trả phí | 1340 (hạng 1) | Thương mại từ gói Starter | Tốt nhất, chuẩn để so |
| **Fish Audio Drama 3** | Open weights | 1280 (đứng đầu nhóm mở) | Fish Audio Community License: thương mại miễn phí khi doanh thu < $500K/năm | "Tương đối đáng cân nhắc". **Clone ổn**: lấy giọng mẫu leo 7 giây, đọc đoạn mới vẫn giữ được giọng |
| Breeze TTS 2 | Open weights | 1230 | **Chỉ nghiên cứu/phi thương mại** | Chỉ để tham khảo |
| Kokoro 82M (am_michael) | Mở, Apache | 1060 | Thương mại thoải mái | "Khá ổn, nhấn nhá gần ElevenLabs". Chạy bằng CPU, miễn phí, không giới hạn. **Không có clone** |
| Ming-3.0-tts 0.5B | Mở, MIT | khoảng 1069 | Thương mại thoải mái | Bản thử bị ngắn bất thường (9,6 s). Nhẹ (1,4 GB), có clone |
| Qwen3-TTS (bản demo) | Mở | Ngoài top | | Chất lượng không ổn, loại |
| Voxtral TTS (Mistral) | Open weights | 1094 | CC BY-NC (phi thương mại) | Chưa thử: bản demo đòi cấp quyền OAuth |

**Kết luận tạm**
- Chưa có mô hình mở nào bằng ElevenLabs.
- Drama 3 clone là hướng gần nhất để bỏ ElevenLabs.
- Kokoro đủ dùng cho bản nháp.

## 3. Kế hoạch

### Giai đoạn 1: chốt phần cứng
- [ ] Chạy `nvidia-smi` trên máy Linux, ghi lại tên card và dung lượng VRAM vào đây.
- Chọn hướng theo VRAM:

| VRAM | Hướng |
|---|---|
| ≥ 48 GB | Tự chạy **Drama 3** bản gốc trên máy |
| 24 GB | Thử Drama 3 bản nén (có hơn 30 bản trên HF), nghe lại chất lượng |
| < 24 GB | Thuê GPU theo giờ khi cần đọc giọng, **hoặc** gọi API Fish Audio (khoảng $50 / 1 triệu ký tự, tức khoảng $0,37 cho một video dài), **hoặc** dùng Ming-3.0 0.5B (chạy được trên máy) |

### Giai đoạn 2: giọng riêng của kênh (clone)
- [ ] Thu giọng mẫu cho HOW, và cho WHY nếu dùng hai giọng: 15–20 giây, phòng yên tĩnh, đọc đúng giọng muốn dùng.
  - Chỉ dùng giọng của chính mình, hoặc giọng đã được đồng ý, hoặc giọng tổng hợp.
  - **Không** clone giọng thư viện ElevenLabs (Brian Scott, Jennica) sang công cụ khác.
- [ ] Lưu giọng mẫu vào `characters/voice/<vai>_ref.wav`, kèm lời đọc trong `<vai>_ref.txt`.
- [ ] Clone bằng Drama 3. So với ElevenLabs trên cùng câu hook và một đoạn dài.

### Giai đoạn 3: gắn vào bộ dựng
- [ ] Viết script `tools/tts_drama3.py`:
  - Đọc `voice_chunks.<lang>.json`, mỗi đoạn và người nói là một lần tạo, dùng giọng mẫu theo vai.
  - Ghi ra `audio/el_chunks/<id>.mp3`, đúng định dạng hiện tại.
- [ ] Phần sau giữ nguyên: `split_chunks.py`, rồi `build.py` / `build_short.py`, rồi render và `mux_*.py`.
- [ ] Thêm vào skill `dung-video`:
  - Bước "giọng nháp bằng Kokoro" trước bước giọng chốt.
  - Bước "giọng chốt" cho chọn Drama 3 clone hoặc ElevenLabs.

### Giai đoạn 4: quyết định ElevenLabs
- **Drama 3 clone đạt** thì không mua ElevenLabs, chỉ giữ tài khoản Free làm dự phòng.
- **Chưa đạt**, hoặc cần giọng hay nhất cho video chủ lực, thì lấy ElevenLabs Creator.
  - Khuyến mãi Black Friday (hết 1/12/2026): khoảng $99 năm đầu, 121k credit/tháng, có Professional Voice Clone.
  - Giá thường $22/tháng.

## 4. Lưu ý giấy phép
- **Drama 3**
  - Thương mại miễn phí khi doanh thu < $500K/năm.
  - Không được cung cấp Drama 3 như một dịch vụ.
  - Cấm clone giọng người thật khi chưa được đồng ý.
  - Có nguồn nói sản phẩm phải ghi "Built with Fish Audio". **Cần đọc kỹ** xem có áp dụng cho video YouTube không, ví dụ chỉ cần ghi trong mô tả.
- **Breeze, Voxtral:** phi thương mại, không dùng cho kênh có kiếm tiền.
- **Kokoro (Apache), Ming (MIT):** dùng thoải mái.

## 5. Ghi chú vận hành
- **Hạn mức GPU miễn phí của HF (ZeroGPU).**
  - Chưa đăng nhập: 2 phút/ngày.
  - Tài khoản Free: 5 phút và 3 lượt/ngày.
  - PRO ($9/tháng): 40 phút/ngày.
  - Demo phải dùng qua giao diện trên huggingface.co khi đã đăng nhập thì mới tính hạn mức của tài khoản. Gọi API trực tiếp sẽ bị tính theo hạn mức IP.
- **Tải file từ trình duyệt.** Chrome chặn tải nhiều file tự động. Gộp các file thành một rồi bấm tải bằng cú click thật (xem skill `dung-video` mục 5a).
- **ElevenLabs.**
  - Luôn để `generations_count: 1`.
  - Gói Free: tối đa 2 lượt/phút, gửi lần lượt.
  - Kiểm tra credit trước khi chạy.

## 6. Benchmark tự chấm (`tools/bench/`)

- **WER (đọc sai bao nhiêu %).** Dùng Whisper base.en (ONNX) nghe lại audio rồi so với kịch bản. Chuẩn hoá chữ hoa, dấu câu và số trước khi so.
- **SIM (giống giọng mẫu đến đâu).** Dùng WeSpeaker ResNet34-LM (ONNX), tính cosine giữa embedding của giọng mẫu và bản tạo ra.
  - Thước đo trên chính dữ liệu của kênh: hai câu khác nhau của **cùng** giọng leo được 0,74–0,80. Hai người **khác** nhau chỉ 0,12–0,17.
- **Mô hình chấm.** Lấy qua Chrome từ HF, gộp thành một file `bench_models.bin`: `onnx-community/whisper-base.en` (quantized) và `csukuangfj/speaker-embedding-models`. Không cần mạng khi chạy.
- **Giới hạn.** Seed-TTS-Eval dùng Whisper-large-v3 và WavLM-large, mô hình chấm của mình nhỏ hơn, nên kết quả chỉ để **so tương đối giữa các mô hình**. WER trên 1 câu rất nhiễu: ví dụ "blow out" bị chép thành "blowout" là bị tính 2 lỗi.

**Kết quả 28/11/2026** (1 câu, 41 từ; chi tiết trong `results_2026-11-28.json`):

| Mẫu | WER | Tốc độ (từ/phút) | Ghi chú |
|---|---|---|---|
| ElevenLabs v4 (Brian) | 0% | 161 | |
| Breeze TTS 2 | 0% | 165 | Phi thương mại |
| Qwen3-TTS (Ryan) | 0% | 118 | Chậm, nghe kém |
| Ming-3.0 0.5B | 0% | **256** | Đọc quá nhanh |
| Drama 3 (Design) | 4,9% | 149 | Lỗi là do Whisper chép "blowout" |
| Kokoro | 7,3% | 161 | "chain saw", "burned" |
| **Drama 3 CLONE từ leo** | **0%** | 145 | Đọc đoạn mới không có trong mẫu |

**SIM của bản Drama 3 clone:**
- So với chính đoạn mẫu đã dùng: **0,764**.
- So với 3 đoạn leo khác mà Drama 3 chưa từng nghe: **0,68–0,76**.
- Tức là bằng khoảng 90–95% mức "cùng một người" (0,74–0,80), và rất xa mức "khác người" (0,13). Số liệu khẳng định cảm nhận "clone khá giống".

**Việc tiếp theo cho benchmark:**
- [ ] Bộ thử khoảng 20 câu lấy từ kịch bản thật: có số, năm, tên riêng (Beau de Rochas, Étienne Lenoir, Augsburg), câu hỏi, câu dài.
- [ ] Clone với 1 mẫu và với 3 mẫu. Mẫu dài 7 giây so với 20 giây.
- [ ] Chạy trên Drama 3, ElevenLabs và Kokoro (Kokoro làm mốc thấp nhất). Cần GPU hoặc hạn mức HF.
- [ ] Đưa bước tự kiểm vào bộ dựng:
  - Nghe lại từng đoạn và tính WER theo kịch bản.
  - Đoạn nào WER > 5% thì tự tạo lại.
  - Đoạn nào tốc độ lệch quá ±25% so với trung bình thì gắn cờ.
  - Đoạn nào SIM < 0,6 so với giọng mẫu thì gắn cờ.

**Kết quả đợt 2, ngày 28/11/2026.** Đo trên cả lời video ngắn: 38 câu, 375 từ. Giọng mẫu clone là leo 7 s. File: `score_short.json`.

| Mẫu | WER | SIM so mẫu đã dùng | SIM so leo khác | Tốc độ (từ/phút) | Chạy ở đâu |
|---|---|---|---|---|---|
| ElevenLabs v4 (Brian) | 0,26% | (giọng khác) | (giọng khác) | 173 | API |
| **Qwen3-TTS 1.7B clone** | 0,52% | **0,768** | 0,658 | 175 | Colab T4, 38 câu mất 6 phút |
| Kokoro (am_michael) | 0,26% | (không clone) | (không clone) | 144 | HF Space, chạy CPU |
| Chatterbox | Lỗi cài | | | | Colab Python 3.13 không tương thích transformers |
| Drama 3 W4A8 | Chờ chạy | | | | Kaggle 2×T4 (notebook `kaggle_drama3.ipynb`) |

Nhận xét:
- Lỗi WER còn lại gần như toàn do Whisper chép nhầm, không phải giọng đọc sai: "four jobs" thành "for jobs", "blow out" thành "blowout".
- Bản clone của Qwen3 giống giọng mẫu ở mức tương đương "cùng một người" (thước đo là 0,74–0,80).
