---
name: studio-build
description: Dựng video bằng Remotion, engine duy nhất của bộ studio. Short 9:16 render từ storyboard.json qua composition ShortFromStoryboard; phim dài 16:9 theo quy trình Vintage Dossier. Gồm ảnh khung để duyệt, render, và kiểm môi trường. Dùng cho giai đoạn build.
---

# Dựng (Remotion)

Chỉ làm khi `STATUS.json` đang ở giai đoạn `build` (cổng `storyboard` đã duyệt; giọng xong nếu chế độ là `recorded`/`tts`). Mọi lệnh chạy từ thư mục gốc studio trừ khi ghi khác.

- Engine: `skills/VintageDossier-Pack/00-setup/engine/` (gọi `E`). Lệnh `npx remotion` phải chạy TRONG `E` vì `remotion.config.ts` nằm ở đó (tự tìm Chromium có sẵn; không có thì Remotion tải bản riêng).
- Dùng đường dẫn tuyệt đối cho `--props`, `--public-dir` và file ra, vì lệnh chạy trong `E`.
- Thiếu công cụ (Chrome, ffmpeg, python3): chạy `npm run doctor`, đọc kết quả, nói rõ cái gì thiếu. Không giả vờ đã dựng.

## Short (`short_9x16`)

Composition `ShortFromStoryboard` (1080×1920) đọc nguyên `storyboard.json`; thư mục dự án là thư mục public nên `in/ảnh.jpg` và `vo/vo.mp3` trong storyboard là đường dẫn tính từ `projects/<id>/`.

Ảnh khung (để duyệt shot, mỗi lần một lô 4 đến 6 shot; khung = `round(giây × fps)`):

```
cd skills/VintageDossier-Pack/00-setup/engine
npx remotion still ShortFromStoryboard /abs/projects/<id>/qa/still_<shot>.png --frame=<N> \
  --props=/abs/projects/<id>/storyboard.json --public-dir=/abs/projects/<id>
```

Chọn khung ở giữa shot, và thêm một khung ngay sau đầu shot khi có số đếm hoặc nhân vật vào. Xem từng ảnh bằng Read; chữ, nhân vật, số liệu phải khớp storyboard.

Render:

```
npx remotion render ShortFromStoryboard /abs/projects/<id>/out/<id>.9x16.mp4 \
  --props=/abs/projects/<id>/storyboard.json --public-dir=/abs/projects/<id> --concurrency=4
```

- Trường `audio` có trong storyboard thì tiếng được nhúng bằng Remotion (không cần ffmpeg riêng). Không có thì ra bản không tiếng; ghi rõ trong báo cáo.
- Mẫu chạy được: `suite/examples/short_storyboard.example.json` (thư mục public `suite/examples/short_demo`); 24 giây ở 1080×1920 render xong khoảng 50 giây trên máy 4 nhân.
- Các lớp: `photo` (nền ảnh, zoom chậm, credit), `title`, `number` (đếm từ `from` tới `to`), `character` (chỉ HOW, từ `how-why/characters/how_why.js`), `blueprint` (bản vẽ xanh cho tầng detail: danh sách `parts` rect/circle/line/polyline, mặt cắt `fill: hatch`, đường tâm, khung tên; hàm thuần ở `src/short/blueprint.ts`; shot dùng `kind: "blueprint"`). Phụ đề quanh y=1700, `*từ*` được nhấn màu accent (trên shot `blueprint` tự đổi sang hổ phách vì cam của palette không đọc được trên nền xanh). Thêm loại lớp mới = sửa schema, kiểu (`src/short/types.ts`), composition và test cùng lúc.
- Chủ đề lịch sử kiểu "khối hình 2D" chưa có bộ dựng (thiếu bộ B); xem `studio-short-9x16`.

## Phim dài (`long_16x9`)

Làm theo `studio-long-documentary/references/build-pipeline.md` mục 3 đến 8: kế hoạch, tài liệu, dựng code Remotion cho video, trộn âm thanh, QA ảnh khung, render theo đoạn có thể làm tiếp (`render_long.sh`). Video đặt ở `E/src/videos/<id>/`, tài liệu ở `E/public/<id>/`, đăng ký composition trong `E/src/Root.tsx`. Sau mỗi lần sửa mã: `npm run check -w dossier-engine` (tsc) phải sạch.

Render dài chạy nền và có thể làm tiếp; không render lại đoạn đã xong. Báo người dùng đường dẫn MP4 ngay khi xong (container có thể là tạm thời).

## Kết thúc giai đoạn

1. Có MP4 trong `projects/<id>/out/`, đã xem ít nhất một ảnh khung từ chính file render (không chỉ từ `still`).
2. Ghi chi phí thật (giây GPU, số lần gọi API, tiền giọng) để `studio-release` đưa vào `cost`.
3. `node scripts/status.mjs advance projects/<id> qa` rồi chuyển cho `studio-qa`.

Sửa bất kỳ shot nào sau khi đã ở `qa` nghĩa là quay lại build cho đúng shot đó rồi chạy lại QA; storyboard đã khoá nên đổi nội dung cần "mở khoá" (xem `studio-storyboard`).
