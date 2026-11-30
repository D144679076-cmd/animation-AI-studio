---
name: studio-short-9x16
description: Gói Short 9:16 (dưới 180 giây) cho mọi thể loại, có nhân vật HOW cho chủ đề kỹ thuật. Chứa luật riêng của Short (hook, phụ đề, nhịp, khung 1080x1920), đường dựng Remotion và đường dựng cũ của kênh How & Why. Dùng khi dự án có format short_9x16.
---

# Gói Short 9:16

Chỉ phần KHÁC của Short; việc chung ở các skill lõi. Nhân vật HOW chỉ dùng ở Short; không còn nhân vật WHY.

## Đặc điểm

- 1080×1920, 24 đến 60 fps (mặc định 30), tối đa 180 giây. Lời viết cho tai: câu ngắn, hook ở câu đầu, một ý mỗi shot (`studio-script` và `studio-storyboard` đã nêu luật chung).
- Phụ đề luôn bật, quanh y=1700 (tránh thanh giao diện nền tảng), chữ trắng viền mực, `*từ*` nhấn màu accent, mỗi cụm một đến hai dòng.
- Hook: chuyển động trong 0,5 giây đầu; không logo hay thẻ tiêu đề trước giây thứ 10 (thẻ tiêu đề mở đầu trong bản mẫu là chữ hook, không phải thương hiệu).
- Shot ngắn: ít nhất một shot dưới 3 giây; tránh shot trên 8 giây; không quá 2 shot liền cùng kiểu; một kiểu không quá 30%.

## Hai đường dựng

| | Đường Remotion (mặc định) | Đường kênh How & Why (cũ) |
|---|---|---|
| Dữ liệu | `projects/<id>/storyboard.json` theo `short_storyboard.schema.json` | `how-why/storyboards/<video>.json` (shot có hợp đồng) |
| Bộ dựng | composition `ShortFromStoryboard` trong engine Remotion | Python + JS + Chromium + ffmpeg ở `how-why/render/short/` |
| Lớp/cảnh | `photo`, `title`, `number`, `character` (HOW), `blueprint` (cảnh bản vẽ xanh) | các loại cảnh vẽ riêng (xi lanh cắt lớp, tuabin...), vẫn dùng được nhưng Short mới nên dùng `blueprint` |
| Kiểm | `scripts/validate.mjs`, `scripts/check-storyboard.mjs` | `tools/postcheck.py` (L1 đến L3), L4, L5 |
| Lệnh dựng | `studio-build`, mục Short | `references/how-why.md` |

Chọn Remotion cho Short mới có ảnh, chữ, con số và nhân vật. Chỉ dùng đường cũ khi cần các loại cảnh vẽ kỹ thuật đã có ở kênh và người dùng chấp nhận bộ dựng Python/Chromium. Không trộn hai đường trong cùng một video.

## Nhân vật HOW

- Thư viện: `how-why/characters/how_why.js` (SVG; HOW cao 120 cm trong toạ độ nhân vật; thư viện vẫn chứa WHY cho đường cũ nhưng Short mới không dùng), định nghĩa `how_why.json`, ảnh mẫu thiết kế ở `characters/design/` và `characters/sketch/`.
- Trong storyboard Remotion, lớp `character`: `who` (chỉ `how`), vị trí chân `x`,`y`, `height_px`, `view`, tham số riêng `needle`, `lamps`, `piston`, tay `armR`/`armL`.
- Người nói (`speaker` của câu) nên có mặt trong shot, hoặc shot là chi tiết. Nhân vật không che bộ phận đang giải thích.
- Giọng đã chốt của HOW nằm ở `how_why.json`; chi tiết tạo giọng ở `studio-voice`.

## Kiểu vẽ cảnh giải thích kỹ thuật

Theo tầng cảnh: setting là cận thực hoặc ảnh tư liệu; context là bán thực; detail (giải thích nguyên lý) là bản vẽ kỹ thuật cắt lớp trên nền xanh bản vẽ (`bg: "blueprint"`). Bảng và bảng màu ở `references/how-why.md` và khối `blueprint` của `how_why.json`. Nền xanh chỉ cho tầng detail, sơ đồ, biểu đồ. Đường Remotion có lớp `blueprint`: hình `rect`, `circle`, `line`, `polyline`, `polygon`, `arc` (cung), `curve` (Bézier bậc ba); `repeat` nhân bản quanh một tâm (cánh tuabin, lỗ bu lông); `motion` cho chuyển động (`rotate` quay đều, `slide` trượt đi về, như piston). Xem ví dụ `suite/examples/short_blueprint_example.json` (xi lanh cắt lớp có piston trượt và trục khuỷu quay; tuabin 12 cánh quay). Giới hạn: các phần chuyển động độc lập, không có cơ cấu liên kết (thanh truyền không tự theo piston và trục khuỷu); cơ cấu cần khớp động học chính xác thì vẽ bằng tay hoặc dùng đường cũ.

## Chủ đề lịch sử (khối hình 2D)

Phong cách "khối hình" cho lịch sử ngắn cần bộ B (sprite, engine, storyboard schema riêng) hiện CHƯA có trong repo này, nên chưa dựng được. Tạm thời Short lịch sử dùng đường Remotion với `photo` (tư liệu có giấy phép), `title`, `number`. Khi có bộ B: thêm loại lớp mới theo mục "loại lớp" trong `studio-build`, viết ADR, và cập nhật gói này.

## Căn giọng

Short căn theo CÂU bằng `tools/align.py` (cần ffmpeg), rồi tách cụm phụ đề trong từng câu theo tỉ lệ ký tự, ghi vào `sentences[].chunks`. Giọng thật khác ước tính thì cập nhật toàn bộ `start/end` của câu và shot (shot đầu câu giữ nguyên ranh giới câu), chạy lại `check-storyboard.mjs`, rồi vẽ lại ảnh khung của shot đã đổi.
