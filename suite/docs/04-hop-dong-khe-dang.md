# Hợp đồng khe đăng mạng xã hội

Studio **không biết gì về nền tảng**. Nó ghi một gói giao và đọc lại kết quả. Skill quản lý mạng xã hội cắm vào đúng hai file này.

```
studio  ──ghi──▶  release/manifest.json  ──đọc──▶  skill đăng
studio  ◀──đọc──  release/publish_result.json  ◀──ghi──  skill đăng
```

Schema: `suite/schemas/manifest.schema.json`, `suite/schemas/publish_result.schema.json`. Ví dụ: `suite/examples/`.

## Kiểm bằng lệnh

```bash
npm run validate -- manifest release/manifest.json --root out_dir
npm run validate -- publish_result release/publish_result.json
```

`--root` bật kiểm toàn vẹn: mọi file trong manifest phải có thật và đúng `sha256`. Skill đăng nên chạy lệnh này (hoặc kiểm tương đương) trước khi đăng.

## Studio chỉ ghi manifest khi

1. `quality_gate.qa_passed = true` và `check_flags_open = 0`.
2. Mọi tài sản trong `rights.assets` có `license_status = verified`. Ảnh `unchecked` thì từ chối tạo manifest.
3. `approval.user_approved = true`: người dùng nói rõ đồng ý đăng. Không có chế độ tự đăng mặc định.

Ba điều này nằm trong schema, nên manifest sai bị từ chối ngay khi kiểm.

## Quy tắc cho skill đăng

- **Token ở phía skill đăng.** Manifest và result đều cấm trường lạ (`additionalProperties: false`), nên không có chỗ để nhét khoá. `channel_ref` chỉ là tên gọi tắt của kênh.
- **Không đăng đôi.** Khoá mỗi lần đăng là `idempotency_key` trong result, dựng từ `release_id` cộng nền tảng và kênh. Gọi lại với cùng khoá không được đăng thêm.
- **Ghi đủ kết quả từng đích:** `published` có `post_id`, `url`, `published_at`; `scheduled` có `post_id`, `scheduled_at`; `failed` có `error` kèm cờ `retryable`.
- **Tôn trọng hạn mức nền tảng** và dùng API chính thức (YouTube Data API, TikTok Content Posting API, Meta Graph API), theo CLAUDE.md của project.
- **Series (tuỳ chọn).** Manifest có `series` (`id`, `title`, `episode`, `total`) khi video thuộc một series. Skill đăng dùng nó để thêm video vào danh sách phát cùng series và đặt thứ tự tập; không có `series` thì không ghép danh sách phát. Studio chỉ khai báo, việc tạo và gắn danh sách phát là của skill đăng.
- Đăng lên `private` hoặc `draft` trước khi `public` nếu `requested_targets` ghi vậy.

## Studio dùng kết quả để

- đặt cổng `publish` và giai đoạn `published` trong `STATUS.json` khi mọi đích `requested_targets` ở trạng thái `published` hoặc `scheduled`;
- giữ video ở `release` nếu còn đích `failed` có `retryable = true`.

## Khe tuỳ chọn thứ hai (chưa có hợp đồng)

Số liệu từ kênh (lượt xem, giữ chân, từ khoá tìm kiếm) quay về bước `intake` để chọn chủ đề, thay cho "chưa đo" mà skill How & Why ghi nhiều chỗ. Chưa định dạng file; làm khi skill đăng có dữ liệu để đưa.

## Giới hạn

Schema chỉ kiểm hình dạng và ba điều kiện cổng ở trên. Nó không kiểm nội dung có đúng sự thật hay giấy phép có thật sự đã đọc: đó vẫn là việc của `studio-qa` và người duyệt.
