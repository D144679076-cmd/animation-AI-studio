---
name: studio-long-documentary
description: Gói phim dài 16:9 kiểu tài liệu Vintage Dossier cho mọi chủ đề (lịch sử, vụ án, chiến tranh, thảm hoạ, giải thích kỹ thuật dạng tài liệu). Chứa luật phong cách, bộ dựng Remotion, và quy trình dựng từng bước. Dùng khi dự án có format long_16x9.
---

# Gói phim dài: tài liệu Vintage Dossier

Chỉ chứa phần KHÁC của phim dài; việc chung (kịch bản, tài liệu, giọng, QA, giao bản) ở các skill lõi. Nhân vật HOW/WHY không dùng ở đây: phim dài tập trung vào tài liệu.

## Đặc điểm

- 1920×1080, 30 fps, H.264 + AAC. Độ dài = giọng đã cắt khoảng lặng + 1,0 giây.
- Giọng là đồng hồ: mọi hình và âm bắt đầu đúng khung của từ nói (`khung = round(giây × 30)`); mốc từng TỪ bằng pocketsphinx.
- Mỗi chương (30 đến 120 giây) là một "thế giới": bàn làm việc liên tục, máy quay lướt giữa các phần tử cố định; không cắt cứng trừ một lần chớp sáng giữa chương.
- Hình: ảnh tư liệu in như ảnh giấy, nhãn máy chữ trên băng đen, bút đỏ, dây, dấu, bản đồ đúng thời kỳ có tô sáng nước, biểu tượng hoạt hình cho hành động. Không phụ đề; chữ chỉ xuất hiện dưới dạng nhãn máy chữ và thẻ ngày. Không nhạc nền (người dùng thêm sau).
- Chủ đề kỹ thuật làm theo cùng khuôn: sơ đồ và con số thành bản in, thẻ số lớn, đóng dấu kết luận.

## Tài liệu

| File | Dùng khi |
|---|---|
| `references/build-pipeline.md` | dựng: chuẩn bị giọng, căn mốc từ, kế hoạch, tài liệu, code, trộn âm, QA, render, giao |
| `references/style-bible.md` | thiết kế hoặc soát bất kỳ khung nào: luật cứng, màu, chuyển động, âm thanh, ngân hàng bố cục, danh sách kiểm |
| `references/toolkit.md` | viết code: các thành phần `kit.tsx`, công thức bố cục theo loại chuyện |
| `skills/VintageDossier-Pack/02-videos/_ledger.md` | sổ chống khuôn mẫu: bố cục, seed, đường máy quay đã dùng ở các video trước |
| `skills/VintageDossier-Pack/02-videos/_example-ww2/` | bản mẫu đã duyệt (đọc `World.tsx` trước khi dựng; KHÔNG dùng lại bố cục) |

Đường dẫn trong tài liệu gốc tính từ gốc gói (`skills/VintageDossier-Pack/`); trong studio dùng ký hiệu ở đầu `build-pipeline.md`.

## Điểm khác cần nhớ

1. **Plan trước, code sau:** `projects/<id>/plan.md` (chương, nhịp `từ → hình → mẫu → máy quay → âm`, khoá máy quay) được duyệt ở cổng `storyboard` trước khi viết code.
2. **Chống khuôn mẫu:** đổi seed bàn, bố cục thế giới, đường máy quay, vùng/thời kỳ bản đồ, bộ biểu tượng, thứ tự cơ chế so với video trước; hai nhịp kề không chung mẫu, kiểu vào hay chuyển động.
3. **Ảnh tư liệu:** xử lý bằng `prep_prints.py`; ảnh dưới 800 px nhìn mềm, nói với người dùng. Mọi ảnh có dòng trong `rights.json` trước khi vào `public/`.
4. **Render dài:** `render_long.sh` theo đoạn, làm tiếp được; chạy nền.
5. **File credits** `projects/<id>/out/<id>-credits.txt` (nguồn ảnh; bản đồ: "Historical borders: historical-basemaps by A. Ourednik") đi kèm bản giao.
