---
name: studio-qa
description: Kiểm video đã render trước khi giao (khung hình, nhịp, chữ, âm lượng, sự kiện, giấy phép), ghi qa/report.md, và chờ người dùng duyệt thành phẩm. Dùng chung cho Short và phim dài. Dùng cho giai đoạn qa.
---

# Kiểm chất lượng (dùng chung)

Chạy sau khi có MP4 từ `studio-build` và trước khi nói video xong. Máy kiểm có điểm mù; xem bằng mắt là bắt buộc. Chỉ khẳng định điều đã thấy hoặc đã đo. Không nói đã "nghe" âm thanh: chỉ đo được mức âm.

Kết quả: `projects/<id>/qa/report.md` (bảng: mức `lỗi`/`lưu ý`/`ok`, nhóm, nội dung, mã shot hoặc mốc giây). Có lỗi thì sửa rồi chạy lại cả phần liên quan; không giao khi còn lỗi.

## Lớp 1: kiểm bằng lệnh (cả hai khổ)

| Việc | Lệnh | Ghi chú |
|---|---|---|
| Kịch bản còn sạch | `node scripts/check-script.mjs projects/<id>/script.md --spoken projects/<id>/script_spoken.txt` | đã chạy ở studio-script; chạy lại nếu lời có sửa |
| Giấy phép | `rights.json`: mọi tài sản `verified` | chặn giao |
| Cờ check | `node scripts/status.mjs show projects/<id>` rồi đọc `check_flags_open` | phải bằng 0 |
| Độ dài, khổ, có tiếng | `ffprobe` (nếu `npm run doctor` báo có) | độ dài phim dài = giọng đã cắt + 1 s; Short = `duration_s` của storyboard |
| Âm lượng | `ffmpeg -i <mp4> -af loudnorm=print_format=summary -f null -` | −16 đến −18 LUFS, đỉnh thật dưới −1 dBTP |

Không có ffprobe/ffmpeg trên máy: ghi vào báo cáo "chưa đo" cho các dòng đó; đừng suy ra từ mã nguồn.

## Lớp 2: xem bằng mắt (cả hai khổ)

1. **Bảng khung:** phim dài `python3 skills/VintageDossier-Pack/00-setup/tools/contact_sheets.py <mp4> projects/<id>/qa --fps 0.5` (một khung mỗi 2 s), Short thêm `--fps 2`; đọc từng tờ bằng Read. Tìm: chữ bị cắt mép, chồng chéo, khung trống quá 0,5 s, quốc gia/vật thể sai so với lời.
2. **Ảnh review từng câu:** với mỗi câu lấy 3 khung (đầu, giữa, cuối) cạnh lời đọc. Đối chiếu: hình nói đúng điều lời đang nói; chữ không che chủ thể; con số trên hình bằng số trong lời hoặc `facts`; vòng/mũi tên trúng chỗ. Ghi lỗi theo mã shot.
3. Xem vài khung full-size ở shot có ảnh tư liệu: credit đọc được, phụ đề không che chi tiết.
4. Chính tả tên riêng, ngày, số: so với `research.md`.

## Lớp 3: riêng theo khổ

**Short:**
- Phụ đề trong vùng an toàn (quanh y=1700, không dính mép trái/phải), mỗi cụm đọc kịp (không quá 175 từ/phút cả video).
- Khung đầu đã có chuyển động trong 0,5 giây; không logo hay thẻ tiêu đề trước giây thứ 10.
- Kênh có nhân vật: hậu kiểm hợp đồng shot, xem `studio-short-9x16/references/how-why.md`.

**Phim dài:** theo `studio-long-documentary/references/build-pipeline.md` mục 7 và 8 và danh sách kiểm trong `studio-long-documentary/references/style-bible.md` (kiểm nhịp sự kiện mỗi 1,5 đến 3 giây, mỗi lượt tờ bản đồ có đúng thời kỳ, có file credits).

## Sự kiện và giấy phép (chặn giao)

- Mọi `facts[]` hoặc cờ `[check: ...]` còn mở: liệt kê cho người dùng kèm gợi ý nguồn. Không tự đổi sang đã kiểm khi chưa mở nguồn gốc đọc.
- Mọi ảnh/âm thanh `unchecked`: liệt kê tên, nguồn, điều kiện đã biết. Chỉ đổi thành `verified` sau khi đọc điều khoản trang gốc, ghi vào `source_url`.
- Số tự tính (tỉ lệ %) chạy bằng lệnh và ghi phép tính.
- Cập nhật bộ đếm: `node scripts/status.mjs set projects/<id> --check-flags N --license-unchecked N`.

## Cổng người dùng

Gửi người dùng bản tóm tắt: số lỗi đã sửa, lưu ý còn lại, điều CHƯA đo hoặc CHƯA thấy được (nói thẳng), đường dẫn MP4 và vài ảnh khung chính. Chờ họ nói "duyệt". Rồi:

```
node scripts/status.mjs approve projects/<id> final --note "..."
node scripts/status.mjs advance projects/<id> release
```

Máy sẽ chặn nếu còn cờ check hoặc giấy phép chưa kiểm. Không tự duyệt thay người dùng.
