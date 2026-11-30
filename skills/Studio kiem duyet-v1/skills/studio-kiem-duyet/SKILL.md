---
name: "studio-kiem-duyet"
description: "Kiểm video sau khi render bằng kit-lite: lint, QA tự động, ảnh review từng câu, kiểm sự kiện và giấy phép ảnh trước khi giao hoặc đăng."
---

# Kiểm và duyệt (kit-lite)

Chạy sau mỗi lần render đầy đủ và trước khi nói với người dùng rằng video xong. Máy kiểm có điểm mù; phần nhìn bằng mắt là bắt buộc.

## Các lớp kiểm
1. `python3 studio/studio.py lint storyboard.json`: phủ đủ câu, phụ đề khớp lời đọc, ảnh tồn tại, chữ không tràn mép, độ dài shot, chống lặp góc/loại cảnh, thẻ tiêu đề không sớm trước giây 10.
2. `python3 studio/studio.py qa storyboard.json`: khung đầu có chuyển động, shot đứng yên quá 4 s, khung trống, ffprobe (độ phân giải, độ dài so với kế hoạch, có tiếng không), ghi `build/qa/report.md`.
3. **Ảnh review từng câu** `build/qa/review_sheet.png`: mỗi câu 3 khung (đầu, giữa, cuối) cạnh lời đọc. Tự xem ảnh (Read) và đối chiếu: hình có nói đúng điều lời đang nói không; chữ có che chủ thể không; con số trên hình bằng số trong lời; ring/box có trúng chỗ. Ghi lại lỗi theo mã shot.
4. Xem vài khung full-size ở các shot có ảnh lịch sử (phụ đề không che chi tiết, credit đọc được).
5. Nếu có giọng: `encode --audio`, rồi kiểm `ffprobe` có luồng tiếng và độ dài video bằng độ dài giọng; nghe/đối chiếu mốc ở câu đầu, giữa, cuối.

## Sự kiện và giấy phép (chặn đăng)
- Mọi `facts[]` có `status` khác `verified` phải liệt kê cho người dùng kèm gợi ý nguồn. Không tự đổi sang verified nếu chưa mở nguồn gốc đọc.
- Mọi ảnh `license: unchecked` liệt kê riêng: tên ảnh, nguồn, điều kiện đã biết. Chỉ đổi thành `verified` khi đã đọc điều khoản trang gốc (trang thư viện/lưu trữ chính thức nêu rõ public domain hoặc cho phép dùng), ghi vào `source`.
- Số liệu tự tính (tỉ lệ %) phải chạy bằng lệnh, ghi phép tính trong `facts[].claim`.

## Báo cáo
Bảng ngắn: mức (lỗi/lưu ý/ok), nhóm, nội dung; sau đó chốt: số lỗi, ảnh chưa xác nhận, sự kiện còn kiểm, và bản nào là nháp/thành phẩm. Lỗi thì sửa (qua skill studio-sua-shot) rồi chạy lại cả lint và qa; không giao khi còn lỗi.

## Cổng người dùng
`studio.py status storyboard.json` cho biết cổng nào đã duyệt (script, storyboard, voice, render, final). Chỉ `approve <cổng> --note "..."` khi người dùng đã nói đồng ý trong chat.