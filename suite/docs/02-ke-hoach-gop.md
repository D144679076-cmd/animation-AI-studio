# Kế hoạch gộp skill

## Quyết định đã chốt (30/11/2026)

| Quyết định | Lý do |
|---|---|
| Remotion là engine duy nhất; Motion bỏ | Nhóm A và C đã dùng Remotion; Motion bắt người dùng tự Export nên chặn chuỗi tự động. Bốn skill Motion giữ làm tài liệu tham khảo, không cài. |
| `studio/tools/check_script.py` và `postcheck.py` là bản chuẩn | Mã nhúng trong SKILL.md cũ hơn và đã lệch. |
| Khe đăng mạng xã hội là hai file JSON (`manifest.json`, `publish_result.json`) | Studio không giữ token, không biết nền tảng. Xem `04-hop-dong-khe-dang.md`. |
| Một file `STATUS.json` cho mọi thể loại | Thay ba cách theo dõi cũ. Xem `03-bang-khai-niem.md`. |
| Một project Node, cài bằng `npm install` | Người dùng yêu cầu; không viết trình cài riêng. |
| Giấy phép Remotion | Người dùng đã tự kiểm; không làm gì thêm trong repo. |
| Gói theo KHỔ video, không theo thể loại | Người dùng: nhân vật HOW/WHY chỉ dùng cho Short; phim dài tập trung vào tài liệu (Vintage Dossier, mọi chủ đề). Vì vậy `studio-long-documentary` và `studio-short-9x16`. Enum `genre` trong schema giữ nguyên (explainer, history_long, history_short) để phân loại và báo cáo. |
| Gói zip: giữ `how-why/characters`, bỏ `how-why/audio` và `how-why/sketches` | Short cần thư viện nhân vật; giọng thu và nháp không cần trên máy khác. Zip thường, không mã hoá. |

## Kiến trúc đích (đã làm)

- Mười skill trong `skills/studio-suite/`: lõi `studio` (điều phối), `studio-script`, `-assets`, `-storyboard`, `-voice`, `-build`, `-qa`, `-release`; gói khổ `studio-long-documentary` (tài liệu Dossier, 3 file tham chiếu) và `studio-short-9x16` (+ tham chiếu kênh How & Why). `npm install` cài đúng mười skill này vào `.claude/skills/`; các thư mục `skills/` khác là tư liệu gốc, không cài.
- Công cụ chung ở `scripts/` (Node: status, release, dummy-publisher, check-script, check-storyboard, validate, lint-skills, sync-skills, doctor, pack) và `tools/` (Python: align, postcheck, kb...).
- Khe cắm: skill quản lý mạng xã hội đọc `manifest.json`, ghi `publish_result.json` (`04-hop-dong-khe-dang.md`).

## Tiến độ

| Bước | Việc | Trạng thái |
|---|---|---|
| 1 | Bản chuẩn của mã kiểm (tools/ thắng) | Xong |
| 2 | Bảng khái niệm chung và schema STATUS, máy trạng thái `scripts/status.mjs` | Xong |
| 3 | Hợp đồng khe đăng, schema, ví dụ, ajv, `release.mjs`, `dummy-publisher.mjs` | Xong |
| P | Project Node, `npm install` tự đồng bộ skill, `doctor`, `pack`, `lint-skills` | Xong |
| 4 | Composition Remotion 9:16 `ShortFromStoryboard` (ảnh, chữ, số, nhân vật, phụ đề) | Xong: dựng ra MP4 24 s từ ví dụ, xem 4 ảnh khung. KHÔNG so được với Motion (không có bản Motion để đối chiếu) |
| 5 | Chuyển bộ sprite sang Remotion | CHẶN: thiếu bộ B (sprites.json, engine, schema) |
| 6 | Tám skill lõi | Xong (viết); chưa chạy thật một video qua cả chuỗi |
| 7 | Hai gói khổ | Xong (viết) |
| 8 | Gộp QA (3 lớp chung + lớp riêng theo khổ) | Xong (viết); L4/L5 của How & Why vẫn là mô tả, chưa có công cụ |
| 9 | `-release` + `release.mjs` ghi manifest thật | Xong, có test đầu-cuối với nhà đăng giả |
| 10 | Thử đầu-cuối mỗi khổ | CHƯA: ffmpeg không có trên máy này, nên chưa có video có tiếng, chưa chạy `align.py`, `contact_sheets.py`, Dossier `setup.sh` |
| 11 | Dọn bản cũ trong `docs/` | Đánh dấu "đã thay thế" tại chỗ, không di chuyển file |

## Điều chặn và chưa kiểm

- **Kit nhóm B vắng**: `sprites.json`, `engine/*.py`, schema storyboard (kit slug `fdcc5098…`) không có trong repo. Short lịch sử kiểu "khối hình 2D" chưa dựng được.
- **Bộ dựng cũ của How & Why** (SVG → Chromium → ffmpeg, Python) chưa được chuyển sang Remotion ngoài thư viện nhân vật và bốn kiểu lớp; các loại cảnh kỹ thuật (xi lanh, tuabin...) vẫn thuộc bộ dựng cũ.
- **ffmpeg** chưa cài trên máy này; máy đích cũng cần (`npm run doctor`). Remotion tự có bộ ghép riêng nên render MP4 không tiếng vẫn chạy.
- **Engine Dossier**: `setup.sh` chưa chạy thử; kiểm `tsc` sạch và render được Short mẫu.
- `kb.py find` từng treo trên máy thử (`get` và `stats` chạy được).

## Điều có thể đổi quyết định

Nếu người dùng thấy Short Remotion không đạt chất lượng mong muốn khi xem video thật, quay lại Motion cho riêng Short (giữ khả năng này; bốn skill Motion cũ vẫn nằm trong `skills/`). Điều kiện gốc: "kiểm chất lượng tương đương, không thì ưu tiên Motion". Mới kiểm được ảnh khung và một MP4 mẫu tổng hợp, chưa so với Motion.
