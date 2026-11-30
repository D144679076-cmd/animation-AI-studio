---
name: studio-voice
description: Giọng đọc cho mọi thể loại theo bốn chế độ (recorded, tts, later, none): chuẩn bị file giọng, cắt khoảng lặng, căn mốc câu hoặc từng từ, kiểm lệch, ghi timeline để dựng đúng nhịp. Dùng cho giai đoạn voice.
---

# Giọng và mốc thời gian (dùng chung)

Đọc `projects/<id>/STATUS.json` (trường `voice_mode`). Giọng là đồng hồ của video: mọi hình và hiệu ứng bắt đầu ở khung hình của từ tương ứng (`khung = round(giây × fps)`).

## Chế độ giọng

| Chế độ | Việc |
|---|---|
| `recorded` | người dùng cung cấp file giọng; căn mốc từ file |
| `tts` | tạo giọng bằng dịch vụ (ElevenLabs hoặc giọng tạm); căn mốc từ file tạo ra |
| `later` | dựng không tiếng theo thời gian ước tính, lồng sau; chưa có giai đoạn `voice` (bỏ qua) |
| `none` | không giọng (bỏ qua giai đoạn `voice`) |

Vào giai đoạn `voice` bị chặn khi còn cờ `check` mở (không thu giọng một câu chưa chắc đúng). Câu còn chỗ trống phải được sửa thành câu đọc được trước, ở cả `script.md` và `script_spoken.txt`, và báo người dùng đã sửa gì.

## Hướng dẫn cho người đọc (`recorded`)

Đọc đúng `script_spoken.txt`; giọng phim tài liệu bình tĩnh, nhịp bình thường; đọc số như đã viết ra; không nhạc dưới giọng; xuất mp3 hoặc wav. Dài: một file là tốt nhất; nếu tách thì đặt tên `vo_01.mp3`, `vo_02.mp3` theo thứ tự.

## Tạo giọng (`tts`)

Quy tắc đã trả giá thật ở kênh How & Why (chi tiết: `skills/Dung video-v15/skills/dung-video-how/SKILL.md` mục 5a):

1. Kiểm credit trước mỗi đợt lớn; không đủ thì báo người dùng TRƯỚC khi chạy (xấp xỉ 1 credit mỗi ký tự mỗi take).
2. Mỗi đoạn chỉ một take (`generations_count: 1`); thêm take chỉ khi người dùng yêu cầu cho đoạn cụ thể.
3. Gom lời theo (đoạn, người nói); gửi từng nhóm nhỏ, tôn trọng giới hạn số lần tạo mỗi phút của gói; ghi session id ngay sau mỗi lần gọi.
4. "Gọi thành công" chưa phải "đã có giọng": kiểm từng take `completed` hay `failed`. Không gọi lại lần tạo đã bắt đầu.
5. Tải về ngay (link hết hạn sau vài giờ).
6. Chạm giới hạn: dừng, báo đã xong bao nhiêu và thiếu gì, đưa hai lựa chọn (bản nháp thiếu tiếng hoặc chờ thêm credit). Không lách giới hạn.
7. API key chỉ để ở máy người dùng (biến môi trường), không đưa vào chat hay file dự án. Voice ID không phải bí mật; Voice ID đã chốt của HOW và WHY nằm ở `how-why/characters/how_why.json`.
8. Công cụ ElevenLabs có thể không nối trong phiên này: kiểm danh sách công cụ; không có thì nói thẳng và đề xuất `recorded` hoặc `later`.

## Chuẩn bị file và căn mốc

Hai công cụ căn mốc, dùng đúng việc:

| Công cụ | Căn | Dùng khi | Cần |
|---|---|---|---|
| `skills/VintageDossier-Pack/00-setup/tools/voice/trim.py` rồi `.../voice/align.py` | từng TỪ (pocketsphinx) | phim dài kiểu tài liệu | ffmpeg, pocketsphinx |
| `tools/align.py` | ranh giới CÂU (khoảng lặng + quy hoạch động) | Short, lời chia theo câu/nhân vật | ffmpeg |

Quy trình cho phim dài (chi tiết: `studio-long-documentary/references/build-pipeline.md` mục 1 và 2): nối nhiều file giọng, cắt các khoảng lặng dài (chỉ rút khoảng nghỉ dài hơn 0,2 s), căn bản ĐÃ CẮT, kiểm: số từ khớp `script_spoken`, mọi khoảng lặng dài rơi giữa hai câu, từ cuối kết thúc gần hết file.

Từ lạ: thêm vào `spoken.json` cạnh script (`{"Daladier": "dah lah dee ay"}`) rồi chạy lại. Không có pocketsphinx: ước thời điểm từ bằng cách chia từng câu theo độ dài ký tự giữa các đoạn lặng, và nói rõ với người dùng rằng mốc chỉ xấp xỉ.

Kiểm sau căn (ghi vào `qa/report.md` ở `studio-qa`):
- Tốc độ từng câu: nhanh hơn khoảng 260 từ/phút hoặc chậm hơn khoảng 90 từ/phút thường là tách sai (câu liệt kê hoặc câu rất ngắn có thể chậm hơn bình thường).
- Tốc độ đọc cả video dưới 175 từ/phút.
- Giọng thật khác nhiều so với ước tính (ví dụ ước 2:56, thật 2:24): lịch quay máy bám theo mốc câu, không bám giây tuyệt đối.

## Đầu ra

`projects/<id>/vo/`: file giọng đã chuẩn bị, `words.json` hoặc mốc câu, và `timeline.json` (giây; schema ở `studio-long-documentary/references/build-pipeline.md`; Short dùng mốc câu trong `storyboard.json`). Không có giọng thì dựng theo thời gian ước tính và đánh dấu bản đó là "chưa có tiếng".

Ghi chi phí giọng thật (số ký tự, credit, tiền) vào `projects/<id>/qa/cost.md` hoặc báo cáo build; `studio-release` lấy từ đó điền `cost` trong `release.input.json`. Chưa biết thì để trống, không bịa.
