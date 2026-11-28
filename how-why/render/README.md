# Bộ dựng hình How & Why (SVG → Chromium → ffmpeg)

- `art.js`: bộ vẽ chung của kênh (môi trường, xi lanh cắt lớp, đồng hồ hiệu suất, bộ đếm năm, checklist, xe, người, HOW/WHY).
- `scenes.js`: các loại cảnh của video ice_engine (mỗi loại = hàm vẽ theo thời gian và câu đang đọc).
- `build.py`: danh sách shot → `storyboards/<video>.json` (hợp đồng shot) + `timeline.js` (thời gian câu, phụ đề).
- `player.html`: vẽ một khung tại thời điểm t (chuyển cảnh mờ 0,35 s, phụ đề có chip người nói).
- `render.py <lang> <số luồng>`: render 12 fps song song rồi ghép.

Cần `how_why.js` từ `characters/` đặt cạnh `player.html`. Chạy: `python3 build.py && python3 render.py vi 2`.
Khi có file giọng: đo khoảng lặng để lấy mốc từng câu, dựng lại timeline rồi render kèm âm thanh.
