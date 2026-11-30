---
name: "studio-dung-motion"
description: "Dựng video 2D lịch sử (mọi chủ đề) trong Motion (có khung chỉnh tay, Export MP4) từ storyboard đã khoá: xuất, ghi lên film rough rồi final, kiểm, giao, hướng dẫn tinh chỉnh tay và Export."
---

# Dựng phim Motion (video lịch sử, bước 6 và 7)

Skill này làm bước 6 và 7 của quy trình do `lam-video-lich-su` điều phối, cho bất kỳ series lịch sử nào; gọi thẳng cũng được. Chỉ dựng khi storyboard đã khoá. Chưa khoá thì dừng và báo người dùng quay lại bước 5 (skill viet-kich-ban-su). Cần công cụ Artifact (`mcp__claude-artifacts__*`) có loại Motion.

Người dùng nói tiếng Việt; trao đổi bằng tiếng Việt, lời đọc của video theo ngôn ngữ của series.

## Tài nguyên

| Thứ | Giá trị |
|---|---|
| Hồ sơ dự án của series (Claude Doc, bảng tiến độ, tab "Storyboard P<N>") | slug do `lam-video-lich-su` đưa; gọi thẳng thì tìm bằng `list_artifacts` query "Hồ sơ dự án" và hỏi người dùng series nào |
| Kit code (artifact) | slug fdcc5098-18c6-4764-8cf2-3ec89c8db11d |
| Kiểu artifact Motion | gọi `list_types` để lấy đúng loại "Motion" |

## Chuẩn bị

1. ToolSearch một lần: `select:mcp__claude-artifacts__read_file,mcp__claude-artifacts__list_types,mcp__claude-artifacts__describe_type,mcp__claude-artifacts__create_from_type,mcp__claude-artifacts__db_write,mcp__claude-artifacts__db_get,mcp__claude-artifacts__upload_asset,mcp__claude-artifacts__list_artifacts,mcp__Claude_Docs__read,mcp__Claude_Docs__update`.
2. Đọc hồ sơ của series: hàng của phần đang làm trong bảng tiến độ, tab "Storyboard P<N>" và mục "Ghi chú theo chủ đề". Khoá frame phải là "Đã khoá". Nếu ô "Việc đang dở" có chữ "đang làm" hoặc đã có slug phim thì lần trước bị ngắt: mở phim đó, xem đã ghi tới đâu rồi làm tiếp, đừng tạo phim mới.
3. Nạp kit vào chat nếu chưa có `/home/claude/kit`: `read_file` với `paths` các file của kit, chép từ đường dẫn đã lưu về `/home/claude/kit`, file `.py.txt` đổi thành `.py` (danh sách file ở skill viet-kich-ban-su, mục Bước 0; không chép nội dung qua hội thoại).
4. Ghi storyboard từ tab khoá ra `/home/claude/proj/<series>/p<N>/storyboard.json` (và `timeline.json` nếu có; không có thì chạy `studio.py timeline storyboard.json --estimate`), chép style từ kit vào `p<N>/style/`. Ảnh tư liệu phải có trong `p<N>/assets/`: thiếu thì xin người dùng đính kèm hoặc tải lại từ link `source` trong storyboard.
5. Ghi vào ô "Việc đang dở": "đang làm: dựng Motion".
6. Đọc luật Motion: gọi `list_types`, rồi `describe_type` của Motion và đọc các trang `rough-cut.md`, `finalize.md`, `motion.md`, `film-api.md`, `voice.md` (mỗi trang một lần gọi `describe_type` với `file`). Quy tắc của Motion có thể đổi, nên đọc lại mỗi phiên. Không hỏi thêm người dùng về style nếu không cần: phong cách, màu, độ dài đã nằm trong storyboard và style của dự án.

## Luật Motion cần nhớ

- Một film tối đa 24 cảnh, 300 s, 96 ảnh; mỗi cảnh từ 1 s. Quá giới hạn thì chia chương (mỗi chương một storyboard và một phim, khoảng 100 s); `motion_export.py` chặn và báo cách chia.
- Nội dung phim nằm trong cơ sở dữ liệu của film (`db_write`). Mỗi lệnh `db_write` dưới 64 KB và phải gọi tuần tự, không song song (song song bị từ chối).
- Chữ trên hình phải là một chuỗi nguyên trong thẻ HTML (không svg `<text>`), để người dùng gõ lại được; số đếm dùng `kit.count`.
- Cảnh là hàm thuần của thời gian cục bộ; không dùng `Math.random`, không CSS transition.
- Không render, không tạo video hay âm thanh; Export là việc của người dùng trên trang film. Motion không thêm giọng đọc: nói một câu, người dùng ghép tiếng sau khi Export. Không làm nhạc nền nếu người dùng sẽ tự lồng tiếng.
- Không làm cảnh giao tranh, không vẽ mới cờ hay biểu tượng của phe thua cuộc hay tổ chức cực đoan, không phim ủng hộ hay chống đảng phái; điều nhạy cảm riêng của chủ đề lấy từ hồ sơ.
- Ảnh có `license: unchecked` hoặc sự kiện còn `check`: vẫn dựng được rough nhưng phải nói rõ khi giao, không coi là bản đăng.
- Bảng màu và font chưa được người dùng duyệt (`style.approved` là false): chỉ dựng rough, không chuyển sang final.

## Bước 6: Dựng

1. Kiểm lần cuối: `cd /home/claude/proj/<series>/p<N> && python3 /home/claude/kit/studio.py check storyboard.json` (không còn CHẶN).
2. Xuất: `python3 /home/claude/kit/motion_export.py storyboard.json --out motion_out`. Nó chặn nếu vượt 24 cảnh, 300 s, 96 ảnh hoặc có cảnh dưới 1 s. Lệnh in thứ tự ghi lên film.
3. Chạy thử bằng DOM giả để bắt lỗi code cảnh trước khi ghi (một cảnh lỗi sẽ chỉ hiện thẻ tên mà không báo gì): `node /home/claude/kit/motion/smoke.js motion_out`; mỗi cảnh phải in `ok`.
4. Tạo film: `create_from_type` với loại Motion, tiêu đề theo series và phần. GHI NGAY slug phim vào ô "Phim Motion" của hàng phần đang làm trong bảng tiến độ (trước khi làm tiếp) và ô "Giai đoạn phim" là "rough".
5. Ghi lên film theo thứ tự, mỗi bước là một lệnh:
   - Một lệnh `db_write` hàng loạt: `film/meta`, `modules/scenes.json` (stage `rough`), `modules/base.css`, `film/script` = `{"code":"window.CUT = kit.scenes();"}`. Nội dung lấy từ `motion_out/scenes.json` và `base.css`.
   - Ảnh: `upload_asset` từng file `motion_out/assets/*.webp`, rồi `db_write` các tài liệu `assets/<tên>.webp` = `{ref:"/_blob/<id>", mime:"image/webp", w, h}` (kích thước lấy từ `assets.json`), cùng `modules/shared.js` (nội dung `motion_out/shared.js`).
   - Mỗi cảnh MỘT lệnh `db_write` riêng: `modules/scene-<id>.js`, `kind: js`, tuần tự. Lấy chuỗi JSON đã thoát ký tự bằng `python3 -c "import json;print(json.dumps(open(f).read()))"` rồi dán, đừng tự thoát tay.
   - Lệnh ghi cuối: ghi lại `modules/scenes.json` với `"stage":"final"` (cần `ifVersion` của lần ghi trước) CHỈ khi bảng màu và font đã được duyệt; chưa duyệt thì dừng ở rough.
6. Đối chiếu: frame Pillow chỉ xấp xỉ phim thật. Nếu xem được phim (trình duyệt), so vài shot với `build/frames/<id>.png`. Chưa xem được thì nói rõ "mới thử bằng DOM giả, chưa xem trong trình duyệt".
7. Ghi tiến độ: Giai đoạn phim rough hoặc final; Việc đang dở: "Người dùng tinh chỉnh tay và Export" hoặc việc còn dở.

## Giao bản dựng

Một dòng tóm tắt cùng link phim (nếu hệ thống đã hiện thẻ link thì không lặp link). Rồi nói rõ các điều còn hạn chế:

- chỉ mới thử bằng DOM giả, chưa xem trong trình duyệt (nếu đúng);
- ảnh nào còn `unchecked` giấy phép, sự kiện nào còn "check";
- bảng màu chưa duyệt nên dừng ở rough (nếu đúng);
- màu nhấn thứ năm (đỏ gạch) không đổi theo tab Theme của Motion (Style trên bản panel cũ).

Đưa kèm danh sách tinh chỉnh tay từ phiếu kiểm (file `tinhchinh.md` nếu có): nhịp và thời lượng từng cảnh, chữ trên hình, độ nhấn chuyển động, màu từng cảnh, thứ tự cảnh, thumbnail, tiêu đề, duyệt cuối.

## Bước 7: Tinh chỉnh tay và Export (CỔNG 4)

Người dùng mở phim trong Motion, chỉnh theo danh sách tinh chỉnh, rồi bấm Export để có MP4. Skill không xuất MP4 thay họ. Nếu họ nhờ sửa nhỏ, sửa đúng cảnh đó bằng một `db_write` cho cảnh ấy (sửa storyboard đã khoá cần quy trình mở khoá).

Khi người dùng báo đã xuất xong: ghi tiến độ "Giai đoạn phim: final" và "Việc đang dở: Không có". Nếu họ có file giọng: đo mốc thật, cập nhật `timeline.json` bằng `studio.py timeline storyboard.json --audio <file>` hoặc `--words`, xuất lại và ghi lại các cảnh bị đổi thời lượng.

## Kiểm sau dựng

- Mỗi cảnh trong storyboard có đúng một cảnh trong phim; tổng thời lượng khớp storyboard.
- Chữ trên hình khớp câu và số liệu trong storyboard (không lệch con số).
- Không có cảnh nào dưới 1 s.
- Lỗi khi ghi: đọc thông báo, sửa đúng chỗ, ghi lại; không lặp nguyên lệnh lỗi. Lệnh ghi bị từ chối vì chạy song song thì ghi lại tuần tự.