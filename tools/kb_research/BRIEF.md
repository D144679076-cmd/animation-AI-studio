# BRIEF — Nâng mục stub của kho kiến thức kỹ thuật lên mức có nguồn

Bạn là agent nghiên cứu kỹ thuật cho một kênh YouTube hoạt hình 2D giải thích kỹ thuật ("How It Works & Why It Fails").
Kho kiến thức này được **bộ vẽ đọc trực tiếp** để vẽ máy móc, công trình đúng tỉ lệ và đúng nguyên lý, và để
Claude tra nhanh thay vì tìm web lại. Vì vậy: số liệu phải đúng, có nguồn, và có ích cho việc VẼ.

## Đầu vào
- `$KBWORK/<agent>/assignment.json`: danh sách mục bạn phụ trách (`ids`) và nội dung stub hiện tại.
- Kho hiện có (chỉ ĐỌC, không sửa): `studio/kb/` — xem mục mẫu đã verified trong
  `core/law.json` (compression_ratio, otto_cycle), `fields/mechanical.json` (connecting_rod),
  `fields/automotive.json` (lenoir_1860, toyota_m20a), `core/drawing.json`. Thẻ nguồn mẫu: `kb/sources/cards/*.md`.

## Đầu ra (chỉ ghi trong thư mục của bạn)
1. `$KBWORK/<agent>/entries.json` — `{"entries": [ ... ]}`: MỖI id trong assignment một mục, giữ nguyên
   `id`, `type`, `field`, `name` (được sửa tên cho đúng thuật ngữ). Không thêm, không bỏ id.
2. `$KBWORK/<agent>/cards/<card_id>.md` — một thẻ cho mỗi nguồn bạn dùng (mẫu dưới).
   Trước khi tạo thẻ, xem `kb/sources/cards/` đã có thẻ cho nguồn đó chưa; có rồi thì dùng lại id cũ.
   Id thẻ mới: chữ thường, gạch dưới, bắt đầu bằng tên miền nguồn ngắn gọn, vd `nasa_glenn_drag_equation`, `fhwa_bridge_scour`.
3. `$KBWORK/<agent>/glossary_add.tsv` — thuật ngữ mới `tiếng Việt<TAB>English` (tuỳ chọn).
4. `$KBWORK/<agent>/REPORT.md` — bảng: id → status cuối → số nguồn → ghi chú (thiếu gì, mâu thuẫn gì).
5. Chạy `KBWORK=<thư mục làm việc> python3 studio/tools/kb_research/validate.py <agent>` đến khi ĐẠT.

## Mẫu mục
```json
{"id": "...", "type": "...", "field": "...", "name": {"vi": "...", "en": "..."},
 "summary": {"vi": "2–3 câu: là gì, làm gì, nguyên lý cốt lõi", "en": "1–2 câu"},
 "status": "verified | estimate | draft | stub",
 "facts": [{"key": "snake_case", "value": 12.5, "unit": "mm", "src": "card_id", "note": "..."},
           {"key": "...", "range": [min, max], "unit": "...", "src": "card_id"}],
 "proportions": {"ten_ti_le": {"range": [min, max], "default": x, "unit": "", "src": "card_id", "basis": "industry_range | reference_product", "note": "..."}},
 "draw": {"views": ["side", "section", "front", "top"], "section": "cách cắt và gạch", "parts_order": ["thứ tự lớp từ ngoài vào"],
          "lod": {"<80px": "...", "80-400px": "...", ">400px": "..."}, "motion": "cái gì chuyển động, theo luật nào",
          "colors": "vật liệu theo art bible: gang, thép, đồng thau, nhôm…; nóng=cam, lạnh=xanh chỉ cho khí/nhiệt",
          "pitfalls": ["lỗi vẽ hay gặp cần tránh"]},
 "parts": ["id mục bộ phận nếu có trong kho"], "related": ["id"], "failures": ["id"],
 "period_traits": ["chỉ cho máy lịch sử"], "reference_products": [{"maker": "...", "model": "...", "src": "card_id"}],
 "sources": ["card_id", "..."], "tags": ["từ khoá tiếng Việt và Anh người dùng hay gõ"],
 "checked": "2026-11-28", "review_by": "YYYY-MM-DD (chỉ khi số liệu có thể đổi theo thời gian: kỷ lục, sản phẩm đang bán)"}
```
Nội dung theo loại mục (làm đủ những gì áp dụng):
- **law**: công thức (ký hiệu + đơn vị), điều kiện áp dụng, giá trị điển hình, cách thể hiện trên hình (`draw.motion`), luật liên quan.
- **material**: khối lượng riêng, mô-đun đàn hồi, giới hạn chảy/bền kéo (dải), nhiệt độ nóng chảy, dẫn nhiệt, dùng ở đâu, vẻ ngoài/màu để vẽ.
- **failure / incident**: cơ chế, điều kiện, dấu hiệu nhìn thấy (vd vết sóng "beach marks" trên mặt gãy mỏi), cách vẽ từng giai đoạn,
  1–2 vụ thật có báo cáo chính thức (tên cơ quan, mã báo cáo, năm).
- **scale**: kích thước chính (dài, rộng, cao…) có nguồn; nếu không có số trung bình ngành có nguồn thì dùng MỘT mẫu sản phẩm rõ ràng (xem dưới).
- **component / machine / structure / system / mechanism / process**: chức năng, nguyên lý, bộ phận chính (cây), vật liệu,
  kiểu chuyển động và khớp, kích thước hoặc **tỉ lệ để vẽ**, thông số làm việc, kiểu hỏng hay gặp, cách vẽ (góc nhìn, mặt cắt, LOD).
  Máy lịch sử: `period_traits` (đặc điểm đời máy để không vẽ lẫn).

## Quy tắc nguồn
- Thứ tự tin cậy (ghi `tier` trong thẻ): 1 = cơ quan nhà nước/tiêu chuẩn/báo cáo điều tra/trang kỹ thuật của hãng (NASA, DOE, NTSB, FAA, EASA, NRC, CSB, FHWA, NIST, ISO/IEC tóm tắt…);
  2 = bài báo khoa học, giáo trình, trang .edu, bằng sáng chế, sách kỹ thuật; 3 = bách khoa có biên tập (Britannica), bảo tàng, trang chuyên ngành uy tín (Engineering ToolBox…);
  4 = khác (Wikipedia chỉ để dẫn đường; nếu buộc dùng thì tier 4 và cố tìm nguồn tốt hơn).
- **Mở trang bằng WebFetch** cho mọi số bạn ghi (đoạn trích của kết quả tìm kiếm chỉ để định hướng). Không bao giờ bịa URL hay số.
- Hai nguồn lệch nhau: ghi cả hai trong `note`, chọn nguồn tier thấp hơn.
- **Không có số liệu ngành có nguồn** (vd tỉ lệ chiều cao piston/đường kính): lấy số của **một hãng / một mẫu sản phẩm rõ ràng nhất**,
  có trang hoặc tài liệu của hãng, ghi vào `reference_products` và đặt `"basis": "reference_product"` cho số đó, `note` nói rõ
  "theo <hãng> <mẫu>, không phải dải chung". Có thể suy tỉ lệ từ kích thước công bố của mẫu đó (ghi `"derived": true` và cách tính).
- Số tự tính từ số có nguồn: ghi `"derived": true` và công thức trong `note`.

## Trạng thái
- `verified`: mọi `facts`/`proportions` có số đều có `src` (hoặc `derived`), mọi nguồn đã mở, có `checked`.
- `estimate`: có số nhưng một phần là ước lượng (ghi cách ước trong `note`).
- `draft`: có nội dung nhưng thiếu số liệu để vẽ.
- Để `stub` chỉ khi thật sự không tìm được gì — ghi lý do trong REPORT.

## Bản quyền và trích dẫn
- Thẻ nguồn và mục: **diễn đạt lại bằng lời của bạn**. Trích nguyên văn chỉ khi cần, dưới 15 từ, tối đa một trích mỗi nguồn.
- Không chép bảng ký hiệu của tiêu chuẩn phải mua (ISO/IEC): chỉ mô tả quy ước chung.
- Chỉ ghi `license: public_domain` cho tài liệu chính phủ Mỹ hoặc hết bản quyền; `official` cho văn bản nhà nước khác; còn lại `notes`.

## Mẫu thẻ nguồn (`cards/<card_id>.md`)
```
---
id: nasa_glenn_drag_equation
title: NASA Glenn — The Drag Equation
url: https://www.grc.nasa.gov/...
publisher: NASA Glenn Research Center
tier: 1
license: official
accessed: 2026-11-28
topics: lực cản, drag, hệ số cản, khí động học
---
## Số liệu (diễn đạt lại)
- ...
## Dùng để vẽ
- ...
```

## Ngân sách và chất lượng
- Khoảng 2–4 lượt tìm/đọc mỗi mục; ưu tiên một nguồn tier 1–2 tốt phủ nhiều mục.
- Viết tiếng Việt có dấu, rõ, ngắn. Số dùng dấu chấm thập phân trong JSON.
- Đừng dừng giữa chừng: làm hết danh sách, ghi file sau mỗi 3–5 mục (để không mất việc), chạy validate cuối cùng.
- Trả lời cuối của bạn: 5 dòng tóm tắt (số verified / estimate / draft / stub, điểm đáng ngờ cần người kiểm).
