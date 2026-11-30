# Kho kiến thức kỹ thuật (dùng chung mọi kênh)

Kho chứa kiến thức nền đã kiểm, dùng lại nhiều lần: định luật, vật liệu, cơ chế hỏng, quy ước vẽ, kích thước chuẩn, và gói theo 18 ngành kỹ thuật. Mục đích:
1. **giảm tìm kiếm**: thứ đã có và đã kiểm thì tra thẳng, không lên web lại;
2. **khung hình chính xác**: bộ vẽ đọc tỉ lệ, kích thước, cách vẽ trực tiếp từ kho.

Công cụ: `../tools/kb.py` (Python thuần, không cần cài). Danh mục đầy đủ: `CATALOG.md`.

## Tra cứu
```
python3 tools/kb.py get mechanical/component/connecting_rod     # tra theo mã: nhanh và chắc nhất
python3 tools/kb.py find "tay biên dài bao nhiêu so với hành trình"
python3 tools/kb.py find "kích nổ" --field automotive --status verified
python3 tools/kb.py link "Hot gas shoves the piston down."        # nối câu kịch bản → mục + nguồn
python3 tools/kb.py list --field civil --status stub
```

## Trạng thái mục
| status | Ý nghĩa | Bộ vẽ được dùng? |
|---|---|---|
| `verified` | mọi số có thẻ nguồn, đã kiểm, có ngày `checked` | có |
| `draft` | đang làm, có một phần nguồn | có, kèm cảnh báo |
| `estimate` | số ước lượng, ghi cách ước | có, phải ghi "ước lượng" trên hồ sơ |
| `stub` | mới có tên và định nghĩa một câu | **không**; phải nghiên cứu trước |

## Thêm hoặc nâng mục
1. `python3 tools/kb.py new <ngành>/<loại>/<tên> --vi "..." --en "..."` (mục lõi: `core/<loại>/<tên>`).
2. Tìm nguồn theo `trusted_sources` của ngành (`fields/<ngành>.json`, mục `<ngành>/field`), mở trang, viết thẻ `sources/cards/<id>.md` (diễn đạt lại, trích dưới 15 từ).
3. Điền `facts` / `proportions` / `draw`, mỗi số có `src`. Đủ thì đặt `status: verified`, ghi `checked`; số có thể đổi theo thời gian thì thêm `review_by`.
4. `python3 tools/kb.py check` phải ĐẠT.
5. Câu hỏi hay bị trượt: thêm `tags` cho mục hoặc thêm cặp từ vào `glossary.tsv`.

## Loại mục
core: `law`, `material`, `failure`, `drawing`, `animation`, `scale` · ngành: `mechanism`, `component`, `machine`, `structure`, `system`, `process`, `symbol`, `incident`, `field`.

## Giấy phép
- `sources/cards.bundle.md` (mọi thẻ gộp một file) và `sources/cards/` (thẻ lẻ mới): chỉ ghi chú, diễn đạt lại. `kb.py unpack` / `kb.py pack` để tách và gộp.
- `sources/raw/`: chỉ nguyên văn khi license là `public_domain`, `official`, `user_supplied`, `cc_by`, `cc_by_sa`.
- Tiêu chuẩn ISO/IEC phải mua: chỉ ghi quy ước chung, tự vẽ ký hiệu, không chép bảng.

## Tìm theo nghĩa (chưa bật)
Hiện dùng BM25 + từ điển Việt↔Anh + tags. Khi kho vượt khoảng 1.000 mục, bật mô hình nhúng đa ngữ (vd multilingual-e5 hoặc bge-m3 qua sentence-transformers hoặc Ollama) tại hàm `embed()` trong `kb.py`. Hàm này chỉ chạy được trên máy có cài mô hình.
