# How & Why — kho ngữ liệu kênh

Kho này là **thư mục kênh** của kênh YouTube *How It Works & Why It Fails* (gọi tắt How & Why), theo cách tổ chức của hai skill `viet-kich-ban` (viết kịch bản, phác thảo) và `dung-video` (phân cảnh, dựng, render). Mọi thứ riêng của kênh nằm ở đây; công cụ dùng chung cho mọi kênh nằm ở `../tools/`.

## Cấu trúc

| Thư mục | Nội dung |
|---|---|
| `style/` | Art bible (`how_why.json`), khung chung (`frame.json`), ảnh mẫu phong cách (`samples/`) |
| `characters/` | Nhân vật HOW và WHY: định nghĩa (`how_why.json`, `how_why.js`), model sheet (`design/`), ảnh tư thế (`png/`), phác thảo (`sketch/`) |
| `specs/` | Kịch bản từng video: `<video>.json`, `<video>.kich_ban.md`, kịch bản lồng tiếng `<video>.long_tieng.md` / `.csv` |
| `sketches/<video>/` | Phác thảo cảnh dạng truyện tranh (PNG + `panels.js`) |
| `storyboards/` | Bản phân cảnh có hợp đồng shot: `<video>.json` |
| `refs/` | Tài liệu hình theo máy/chủ đề (sẽ có sau) |
| `bg/` | Thư viện nền dùng lại (sẽ có sau) |
| `scenes/` | Cảnh dùng lại giữa các video (sẽ có sau) |
| `audio/` | Giọng đọc: chỉ giữ thư mục, file `.mp3`/`.wav` bị `.gitignore` |

## Quy tắc thêm file

**Vào kho:** style, nhân vật, kịch bản và kịch bản lồng tiếng, phác thảo, phân cảnh, tài liệu hình (`refs/`), nền (`bg/`), cảnh dùng lại (`scenes/`). Đặt tên theo mã video (vd `ice_engine`), mỗi video một bộ file trong từng thư mục.

**Không vào kho:** video xuất ra (`.mp4`, `.mov`, `.mkv`), file giọng, thư mục render/cache, ghi chép nghiên cứu thô, khoá API và mọi thông tin bí mật.

## Công cụ dùng chung

Script kiểm kịch bản, công cụ phác thảo và các công cụ khác nằm ở `../tools/` (tức `studio/tools/`), dùng chung cho mọi kênh, không chép vào kho này.

## Trạng thái

- Video đầu tiên: `ice_engine` (động cơ đốt trong), đang dựng bản thử.
- Kịch bản còn 5 chỗ `[KIỂM]` cần nguồn hoặc quyết định (xem phần ghi chú trong `specs/ice_engine.kich_ban.md`).
