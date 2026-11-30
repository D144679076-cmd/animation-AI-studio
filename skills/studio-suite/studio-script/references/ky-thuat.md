# Chủ đề giải thích kỹ thuật (máy móc, sự cố)

Đọc cùng `studio-script`. Rút từ skill cũ `skills/Viet kich ban-v12/skills/viet-kich-ban-how-why/SKILL.md` và `skills/Dung video-v15/skills/dung-video-how/SKILL.md` (mục 2b); đọc lại đúng mục đó khi cần chi tiết.

## Kho kiến thức trước, web sau

Kho `kb/` (lõi chung và nhiều ngành) cùng công cụ `tools/kb.py`, chạy từ gốc studio:

- `python3 tools/kb.py stats`: số mục theo ngành và trạng thái (đã chạy được trên máy này).
- `python3 tools/kb.py get <ngành>/<loại>/<tên>`: lấy một mục theo mã (cách nhanh và chắc nhất).
- `python3 tools/kb.py find "<câu>"`, `link "<câu>"`: tìm theo câu. Lần thử `find` trên máy này chạy quá 2 phút chưa xong (chưa rõ nguyên nhân); ưu tiên `get` theo mã, và đọc `kb/README.md` trước.
- `python3 tools/kb.py check` phải ĐẠT sau khi sửa kho.

Dùng số theo trạng thái mục:

| Trạng thái | Cách dùng |
|---|---|
| `verified` | dùng thẳng, trích nguồn theo `src` |
| `estimate`, `draft` | dùng được nhưng ghi "ước lượng" và báo người dùng; gắn cờ `check` |
| số trong `to_verify` | không dùng cho tới khi mở nguồn xác nhận |
| `basis: reference_product` | là số của một mẫu cụ thể, ghi rõ mẫu |

Số của máy cụ thể trong video luôn thắng giá trị điển hình của kho. Hai nguồn lệch nhau: ghi cả hai, chọn nguồn tier thấp hơn (tin cậy hơn). Không có số thì ghi "ước lượng" kèm cách ước; không bao giờ điền theo cảm giác.

## Thứ tự nguồn khi kho thiếu

1. Tier 1: giấy chứng nhận kiểu (EASA/FAA), báo cáo điều tra (NTSB, ATSB, BEA, AAIB, RAIB, KNKT), tài liệu hãng, tiêu chuẩn ISO (phần tóm tắt công khai).
2. Tier 2: bằng sáng chế (có hình bộ phận), bài báo khoa học, giáo trình, sách cũ hết bản quyền, bản vẽ đo đạc HABS/HAER (phạm vi công cộng).
3. Tier 3: Britannica, bảo tàng, trang chuyên ngành.

Mở trang hoặc PDF để đọc, không dùng đoạn trích của kết quả tìm kiếm. Ảnh và bản vẽ tìm được chỉ để tham khảo; dùng vào video phải theo `studio-assets` (giấy phép rõ).

## Video "How" và video "Why"

- How: nguyên lý, từng bộ phận, từng bước, con số kỹ thuật. Xếp chương theo dòng chảy vật lý của máy.
- Why (sự cố): diễn biến và chuỗi nguyên nhân theo báo cáo điều tra; không gán lỗi cho cá nhân ngoài báo cáo.
- Máy đúng đời, đúng phiên bản (Lenoir 1860, Otto 1876 và Toyota 2018 là ba máy khác nhau).

## Dữ liệu nhu cầu

Gợi ý tìm kiếm YouTube cho câu có ý cơ chế, không dùng từ trơn (từ trơn hay mang nghĩa khác). Không đo được thì ghi "chưa đo", không đoán.

## Quy tắc theo thị trường (US, UK, Brazil, Mỹ Latinh, Việt Nam)

Sự thật kỹ thuật giống nhau ở mọi thị trường; thứ đổi là câu mở, ví dụ, tiêu đề, đơn vị, cách xưng hô. Chi tiết từng thị trường ở skill cũ (mục 4). Mức chắc chắn của các quy tắc đó phần lớn là thấp hoặc chưa đo: đừng coi là sự thật.
