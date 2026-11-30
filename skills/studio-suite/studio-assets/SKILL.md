---
name: studio-assets
description: Lập danh sách tài liệu hình/âm cần cho video, tìm nguồn hợp pháp, ghi sổ giấy phép (rights.json) cho từng tài sản, kiểm kích thước, và chặn giao khi còn ảnh chưa kiểm giấy phép. Dùng cho giai đoạn assets.
---

# Tài liệu và giấy phép (dùng chung)

Đọc `projects/<id>/STATUS.json` và `script.md` trước. Skill này làm giai đoạn `assets` và kết thúc ở cổng `assets`. Nó cũng giữ **sổ giấy phép** `projects/<id>/rights.json`: manifest giao cho skill đăng được dựng từ sổ này, nên sổ sai là bản giao sai.

## 1. Danh sách tài liệu (`assets.md`)

Chia lời thành các nhịp (một nhịp ≈ một câu hoặc một ý, 2 đến 5 giây) rồi quyết hình cho từng nhịp. Gộp thành bốn nhóm:

| Nhóm | Ai làm | Ghi gì |
|---|---|---|
| A. Studio tự dựng | Claude | bản đồ, mũi tên, thẻ ngày, nhãn, biểu tượng, nền, âm thanh hiệu ứng |
| B. Tải từ web | người dùng hoặc Claude | tên file, mô tả, truy vấn tìm nguyên văn trong khối mã, nơi tìm, độ rộng tối thiểu 1000 px |
| C. Tạo bằng AI | người dùng | tên file, câu lệnh dán sẵn (xem mục AI), chỉ cho thứ không có ảnh thật |
| D. Giọng | người dùng hoặc dịch vụ | xem `studio-voice` |

Giữ tải của người dùng nhỏ: phim dài thường cần khoảng 1 ảnh mỗi 15 đến 25 giây; phần còn lại studio tự dựng. Short dùng ít ảnh hơn. Nói tổng số ảnh và quy tắc đặt tên (người dùng có thể gửi một file zip đặt tên theo danh sách).

## 2. Nguồn hợp pháp

- Ưu tiên: kho lưu trữ nhà nước, thư viện quốc gia, Wikimedia Commons, bảo tàng, tài liệu của chính cơ quan phát hành. Chủ đề kỹ thuật: bằng sáng chế, bản vẽ HABS/HAER (phạm vi công cộng).
- Không tải thứ nằm sau tường đăng nhập. Gặp captcha hay "xác minh không phải robot": dừng, mở trang cho người dùng tự xác minh.
- Ảnh chân dung người thật nhận ra được: chỉ dùng khi nguồn cho phép rõ; không dựng bằng AI.
- Ảnh có thi thể hoặc giao tranh: không dùng.
- Không chép đồ hoạ, logo, nhạc của kênh khác.
- Ảnh rộng dưới 800 px dễ vỡ khi phóng: nói với người dùng.

## 3. Ảnh AI

Chỉ cho thứ không có ảnh thật: không khí (phố vắng, đồ vật, bóng người, lính vô danh, giấy tờ, nội thất). Không bao giờ nhờ AI giả một người thật nhận ra được hay một sự kiện có thật. Mẫu câu lệnh (đổi thời kỳ theo đề): "Authentic 1930s black-and-white press photograph of [cảnh], grainy film stock, soft focus, light scratches and dust, documentary realism, natural light, muted contrast, no text, no watermark, no modern objects, 3:2 aspect ratio". Ảnh AI vào sổ với `license_type: "ai_generated"` và đặt cờ `ai_generated_content` khi giao (xem `studio-release`).

## 4. Sổ giấy phép `rights.json`

```json
{
  "assets": [
    {
      "id": "photo-lenoir", "kind": "photo",
      "license_status": "unchecked",
      "license_type": "public_domain",
      "source_url": "https://commons.wikimedia.org/wiki/File:Example.jpg",
      "credit": "Tên người chụp, Wikimedia Commons",
      "verified_at": "2026-11-29"
    }
  ],
  "attribution_text": "Ảnh: ... "
}
```

Quy tắc:
- Mới tìm thấy: `license_status` là `unchecked`. Chỉ đổi thành `verified` khi đã mở trang gốc và đọc điều khoản (trang thư viện hoặc kho lưu trữ chính thức nêu rõ phạm vi công cộng hoặc cho phép dùng); ghi `verified_at`.
- `license_type`: `public_domain`, `cc0`, `cc_by`, `cc_by_sa`, `official`, `licensed`, `user_supplied`, `ai_generated`. Ảnh người dùng tự cung cấp và ảnh AI không cần `source_url`; mọi loại khác bắt buộc.
- `cc_by` và `cc_by_sa` đòi ghi công: `credit` phải đủ để dán vào mô tả. `attribution_text` là dòng credit tổng sẽ dán vào mô tả video.
- Sau mỗi lần sửa sổ, đếm số tài sản chưa `verified` và ghi: `node scripts/status.mjs set projects/<id> --license-unchecked N`.
- Chưa kiểm xong vẫn được dựng bản nháp, nhưng phải nói rõ khi giao; bản có `unchecked` không được duyệt cổng `final` và `studio-release` từ chối dựng manifest.

Nhạc nền: mặc định không có nhạc dưới giọng (người dùng thêm sau). Nhạc, hiệu ứng âm thanh bên ngoài cũng vào sổ như mọi tài sản (`kind: "audio"`).

## 5. Thu và kiểm

Giải nén ảnh người dùng gửi vào `projects/<id>/in/`, kiểm tên và kích thước, trả bảng đã nhận và còn thiếu. Chấp nhận ảnh thay thế hoặc "bỏ qua" (khi đó thiết kế nhịp đó không cần ảnh). Không dựng gì ở bước này.

Cổng `assets`: tài liệu đủ hoặc đã có quyết định về chỗ thiếu; sổ không còn mục không rõ nguồn. Rồi:

```
node scripts/status.mjs approve projects/<id> assets
```
