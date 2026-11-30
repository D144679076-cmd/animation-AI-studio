---
name: studio-script
description: Từ ý tưởng đến lời đọc đã duyệt cho mọi thể loại: nhập đầu vào, nghiên cứu có nguồn, chọn độ dài, viết kịch bản, soát sự kiện (cờ check) và nội dung nhạy cảm. Dùng cho giai đoạn intake, research, script.
---

# Viết kịch bản (dùng chung)

Đọc `projects/<id>/STATUS.json` trước. Skill này làm giai đoạn `intake`, `research`, `script` và kết thúc ở các cổng `outline` và `script`. Phần riêng theo khổ nằm ở gói khổ: `studio-long-documentary` (hook 10 giây, chương, nhịp 150 từ/phút) và `studio-short-9x16` (60 giây, câu ngắn, phụ đề). Phần riêng theo chủ đề nằm ở `references/`:

- `references/ky-thuat.md`: chủ đề giải thích kỹ thuật (máy, sự cố).
- `references/lich-su.md`: chủ đề lịch sử, tội phạm, chiến tranh.
- `references/lich-su-quoc-te.md`: lịch sử phạm vi quốc tế (phủ vùng, nguồn đa ngôn ngữ, tên gọi, nhạy cảm theo vùng).

## 1. Nhập đầu vào (`intake`)

Người dùng đưa ý, kịch bản có sẵn, hoặc chỉ gợi ý ngách. Tự trích các mục sau vào `brief.md`; mục thiếu thì hỏi MỘT lần kèm mặc định:

| Mục | Mặc định |
|---|---|
| Chủ đề và một câu "người xem nhớ điều gì sau video" | hỏi |
| Khổ (`long_16x9` / `short_9x16`) | theo STATUS |
| Độ dài mục tiêu | dài: hỏi theo bảng ở gói dài; Short: 60 s (~145 từ) |
| Ngôn ngữ và thị trường chính | tiếng Anh, khán giả Mỹ |
| Series (nếu có): id, tên, số tập, số tập dự kiến | video lẻ (không series) |
| Chế độ giọng | theo STATUS |
| Điều cần tránh, điều nhạy cảm riêng | hỏi nếu chủ đề nhạy cảm |

Nội dung ưu tiên làm theo series (4 tập trở lên, một mạch, cùng thư viện hình): mỗi tập vẫn có kịch bản và phân tích riêng, không dùng khuôn lặp. Khi người dùng chưa có series, đề xuất 2 đến 3 series thay vì một danh sách đề rời. Với series, ghi trong `brief.md` mạch chung, thứ tự tập, hình dùng lại, điểm kéo sang tập sau và tập trước.

Chưa có chủ đề: đưa 10 ý (mỗi dòng: tiêu đề dạng câu hỏi, thời kỳ, vì sao cuốn, có dựng bản đồ/hình dễ không). Kiểm `projects/*/STATUS.json` và, với phim tài liệu, `skills/VintageDossier-Pack/02-videos/_ledger.md` để không lặp đề đã làm. Chưa đo được nhu cầu thì nói rõ là chưa đo.

## 2. Nghiên cứu (`research`)

Ghi `research.md`: tóm tắt 6 đến 12 dòng; dòng thời gian có ngày; người và nơi chính; số liệu kèm nguồn; điểm tranh cãi (nguồn lệch thì ghi cả hai phía); danh sách nguồn có URL và ngày truy cập.

Tiêu chuẩn nguồn:
1. Mỗi con số có URL và ngày. Số không có nguồn, nguồn cũ (trước 2025, trừ chuyện lịch sử), nguồn chỉ là quảng cáo, hoặc chỉ một nguồn đơn lẻ: gắn cờ `check`.
2. Mở nguồn quyết định để đọc, không chỉ đọc đoạn trích của tìm kiếm.
3. Ưu tiên bách khoa, bảo tàng, kho lưu trữ, trường đại học, báo lớn, báo cáo chính thức. Wikipedia chỉ để đối chiếu.
4. Chủ đề kỹ thuật: tra kho `kb/` trước web (`python3 tools/kb.py`), xem `references/ky-thuat.md`.
5. Không tìm được web: nói thẳng, viết từ hiểu biết và gắn `check` cho mọi sự kiện.

Cờ `check` (một cờ chung, thay cho `[KIỂM]`, `status: check`, "verify"): đánh trong `script.md` bằng `[check: lý do]` ngay sau câu liên quan. Sau mỗi lần sửa, cập nhật số đếm: `node scripts/status.mjs set projects/<id> --check-flags N`. Còn cờ mở thì không được sang giai đoạn `voice`.

Cổng `outline`: cho người dùng xem bản tóm tắt ngắn (tóm tắt, dòng thời gian, điểm tranh cãi, nguồn) và dàn ý theo chương; duyệt xong mới viết.

## 3. Viết lời (`script`)

Quy tắc chung (khổ và chủ đề chỉ thêm, không bớt):

- Mở bằng khoảnh khắc đáng nhớ nhất hoặc một con số gây khựng; mọi câu hỏi mở đầu phải được đóng ở cuối.
- Một ý một câu. Danh từ cụ thể: ngày, nơi, tên, số. Có ít nhất một câu ngắn (6 từ trở xuống) và một câu dài (14 từ trở lên).
- Không dấu gạch dài; không cụm văn máy ("trong thế giới ngày nay", "hãy cùng khám phá"); không từ cấm của thị trường (xem mục sau).
- Trung lập, nêu cả hai phía ở điểm tranh cãi; không máu me; tôn trọng nạn nhân.
- Kết: trả lời câu hỏi mở đầu và một câu đọng lại. Không "like và subscribe" trừ khi người dùng yêu cầu.
- Lời đọc theo ngôn ngữ của khán giả; soát tính tự nhiên từng câu và nói rõ với người dùng rằng không có người bản xứ duyệt.
- `script_spoken.txt`: cùng chữ nhưng số và ký hiệu viết ra như đọc ("1939" thành "nineteen thirty-nine"), viết tắt mở rộng.

Soát tự động:

```
node scripts/check-script.mjs projects/<id>/script.md --spoken projects/<id>/script_spoken.txt --max-words <25 Short | 16 dài> --target-words <số từ mục tiêu>
```

Lệnh in số câu, số từ, số cờ `check` còn mở; thoát 1 nếu có LỖI (câu quá dài, gạch dài, cụm văn máy, sai số từ, `script_spoken` còn chữ số). Cập nhật số cờ vào STATUS sau khi soát. Riêng kênh How & Why còn có file spec JSON: dùng `python3 tools/check_script.py how-why/specs/<video>.json` (bản chuẩn; mã nhúng trong skill cũ đã lỗi thời).

Quy tắc theo thị trường (US, UK, Brazil, Mỹ Latinh, Việt Nam: từ cấm, độ dài câu, nhịp) và mẫu dẫn dắt A đến H nằm ở skill cũ để tham khảo: `skills/Viet kich ban-v12/skills/viet-kich-ban-how-why/SKILL.md` (mục 4 và 5c). Chưa gộp vào đây; đọc đúng mục đó khi cần.

Cổng `script`: cho xem toàn bộ lời, số từ, số cờ `check` còn mở. Người dùng duyệt thì:

```
node scripts/status.mjs approve projects/<id> script --note "..."
```

## 4. Nhạy cảm (mọi thể loại)

- Không cảnh giao tranh, thi thể, máu; không dựng hình hay biểu tượng của phe thù hận, tổ chức cực đoan; không phim ủng hộ hay chống một đảng hay ứng viên.
- Ảnh tư liệu thật trong bối cảnh lịch sử thì được (xem `studio-assets`).
- Người dùng đòi thứ bị chặn: nói thẳng đó là giới hạn và đề xuất cách thể hiện khác (bản đồ, ảnh tư liệu, biểu tượng).
- Rủi ro bản quyền khi đăng lại nội dung bên thứ ba là câu hỏi mở của sản phẩm: ưu tiên có nguồn gốc rõ, thêm góc nhìn riêng (lời bình, chuyển đổi), ghi credit.
