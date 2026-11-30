---
name: studio-release
description: Đóng gói bản giao thành release/manifest.json (khe cắm cho skill đăng mạng xã hội bên ngoài), kiểm file và sha256, rồi đọc publish_result.json để đóng dự án. Studio KHÔNG tự đăng, không giữ token. Dùng cho giai đoạn release và published.
---

# Giao bản và khe đăng mạng xã hội

Studio dừng ở `release/manifest.json`. Việc đăng (YouTube, TikTok, Facebook, lịch, bình luận ghim, đa kênh) thuộc skill quản lý kênh bên ngoài; skill đó chỉ đọc manifest và ghi `release/publish_result.json`. Hợp đồng đầy đủ: `suite/docs/04-hop-dong-khe-dang.md`. Schema: `suite/schemas/manifest.schema.json`, `publish_result.schema.json` (không cho thêm trường lạ, nên không chỗ nào chứa token).

## Điều kiện vào giai đoạn

`STATUS.json` ở `release`, cổng `final` đã duyệt, không còn cờ `check`, mọi tài sản trong `rights.json` là `verified`. Máy chặn nếu thiếu; đừng tìm cách lách.

## Việc làm

1. **Hỏi người dùng** những thứ chỉ họ biết (gợi ý mặc định để họ chỉ cần nói "ok"): tiêu đề, mô tả, tag, bình luận ghim cho từng ngôn ngữ/thị trường; kênh và chế độ hiển thị (`private` là mặc định an toàn); giờ đăng gợi ý.
2. **Khai báo AI/giọng tổng hợp** trung thực trong `disclosure`: `ai_generated_content`, `synthetic_voice` (đúng khi `voice_mode` là `tts`), `made_for_kids`, `notes`. Nền tảng đòi nhãn thì nhãn phải có.
3. **Viết `projects/<id>/release/release.input.json`:**

```json
{
  "approved_by": "<tên người duyệt>",
  "outputs": [
    { "path": "out/<id>.9x16.mp4", "lang": "en", "aspect": "9:16", "width": 1080, "height": 1920,
      "fps": 30, "duration_s": 24.0, "has_audio": true, "role": "main" }
  ],
  "thumbnail": { "path": "out/<id>.thumb.jpg" },
  "metadata": [ { "lang": "en", "market": "US", "title": "...", "description": "...", "tags": ["..."], "pinned_comment": "..." } ],
  "publish_hints": { "primary_market": "US", "timezone": "America/New_York", "suggested_local_time": "19:00" },
  "requested_targets": [ { "platform": "youtube", "channel_ref": "<tên kênh do người dùng đặt>", "visibility": "private" } ],
  "disclosure": { "ai_generated_content": true, "synthetic_voice": false, "made_for_kids": false, "notes": "..." },
  "cost": { "currency": "USD", "total": 0, "breakdown": [ { "stage": "voice", "amount": 0 } ] }
}
```

   `sha256` do máy tính, không tự điền. `duration_s`, `width`, `height`, `has_audio` lấy từ `ffprobe` nếu có; không có thì lấy từ `storyboard.json` và nói rõ đã không đo. `cost` lấy từ ghi chép của `studio-build` và `studio-voice`; chưa biết thì bỏ trường, đừng bịa số.
4. **Xin người dùng đồng ý đăng** (cổng `publish`), chỉ sau khi họ đã thấy tiêu đề, mô tả, kênh, chế độ hiển thị và nhãn AI. Rồi:

```bash
node scripts/status.mjs approve projects/<id> publish --note "..."
node scripts/release.mjs build projects/<id>
```

   Lệnh dựng `manifest.json` (gom `rights.json`, `qa/report.md`, bản duyệt), kiểm schema, kiểm file có thật và sha256 khớp. Lỗi thì sửa nguồn rồi chạy lại.
5. Báo người dùng: manifest ở đâu, chạy skill đăng nào tiếp theo. Không tự đăng, không tự cài skill đăng.

## Sau khi đăng

Skill đăng ghi `release/publish_result.json`. Rồi:

```bash
node scripts/release.mjs ingest projects/<id>
```

Lệnh kiểm schema, `release_id` khớp, khoá chống đăng đôi (`<release_id>:<nền tảng>:<channel_ref>`), mỗi đích đã yêu cầu đều thành công; đủ thì chuyển dự án sang `published`. Đích nào lỗi thì dự án ở lại `release`; báo người dùng đích nào lỗi và vì sao, đăng lại chỉ đích đó (khoá giữ kết quả cũ, không đăng đôi).

## Thử không cần nền tảng thật

`node scripts/dummy-publisher.mjs projects/<id>` ghi một `publish_result.json` giả để thử luồng; `--fail youtube:<kênh>` giả lỗi một đích. Không bao giờ dùng nó khi người dùng nghĩ video đã lên thật.

## Cứng

- Không đưa token, cookie, khoá API vào bất kỳ file nào của dự án.
- Rủi ro bản quyền khi dùng lại video của người khác là câu hỏi mở: không giao tư liệu nào có trạng thái giấy phép chưa kiểm.
- Sửa nội dung sau khi đã `build` manifest: `reopen` cổng liên quan, làm lại QA, duyệt lại, build lại với `release_id` mới ghi tay trong `release.input.json` (vd `<id>-20261201-v2`). Mặc định id chỉ theo ngày, nên build lại cùng ngày sẽ trùng khoá chống đăng đôi và skill đăng sẽ bỏ qua bản sửa.
