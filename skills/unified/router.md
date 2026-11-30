---
name: video-studio
description: Làm một video từ ý tưởng đến bản giao, một skill duy nhất, có hai khổ (phim tài liệu 16:9 và Short 9:16, lịch sử quốc tế, giải thích kỹ thuật, series). Có nghiên cứu có nguồn, kịch bản, tài liệu và giấy phép, storyboard, giọng, dựng Remotion, QA, gói giao cho skill đăng mạng xã hội. Dùng khi người dùng muốn làm video, kịch bản, storyboard, series, hoặc đề tài lịch sử/kỹ thuật cho YouTube.
---

# Video Studio (một skill duy nhất)

Người dùng nói tiếng Việt: hỏi và báo cáo bằng tiếng Việt. Lời đọc của video theo ngôn ngữ khán giả của dự án (mặc định tiếng Anh, Âu Mỹ).

Skill này gom toàn bộ bộ studio. Phần này chỉ là đường đi và luật chung; việc chi tiết của từng bước nằm trong `references/`, đọc ĐÚNG bước đang làm, không đọc hết.

## Hai khổ, một đường đi

| Khổ | Dùng cho | Đọc thêm |
|---|---|---|
| `long_16x9` | phim tài liệu cho mọi chủ đề (lịch sử, vụ án, chiến tranh, giải thích kỹ thuật) | `references/long-documentary/guide.md` |
| `short_9x16` | Short dưới 180 giây; nhân vật HOW chỉ dùng ở Short | `references/short-9x16/guide.md` |

Nội dung ưu tiên làm theo **series** (4 tập trở lên, một mạch, dùng lại hình), không phải video rải rác. Mỗi tập vẫn có kịch bản và phân tích riêng.

## Giai đoạn, cổng, phần việc

| Giai đoạn | Đọc | Kết thúc bằng cổng |
|---|---|---|
| `intake`, `research` | `references/script/guide.md` (lịch sử: thêm `references/script/lich-su.md` và `lich-su-quoc-te.md`; kỹ thuật: `ky-thuat.md`) | `outline` |
| `script` | `references/script/guide.md` | `script` |
| `assets` | `references/assets/guide.md` | `assets` |
| `storyboard` | `references/storyboard/guide.md` | `storyboard` |
| `voice` | `references/voice/guide.md` (bỏ qua khi giọng là `later`/`none`) | |
| `build` | `references/build/guide.md` | |
| `qa` | `references/qa/guide.md` | `final` |
| `release` | `references/release/guide.md` | `publish` |
| `published` | skill đăng bên ngoài (studio không đăng) | |

Mỗi lượt làm đúng một giai đoạn, cho xem kết quả, rồi dừng chờ duyệt ở cổng. Chỉ duyệt một cổng khi người dùng đã nói đồng ý trong chat; không tự duyệt thay họ. Cổng đi theo thứ tự, không nhảy cóc.

## Hai môi trường

Các tham chiếu có lệnh `node scripts/...`, đường dẫn `projects/`, `suite/`, `skills/...`: những thứ đó chỉ có khi skill chạy TRONG repo studio (Claude Code, máy có Node). Xác định môi trường ngay đầu phiên:

- **Có repo studio** (thấy thư mục `scripts/` và `projects/`): chạy đúng lệnh trong tham chiếu. Máy giữ luật cổng, kiểm kịch bản, storyboard, giấy phép, manifest.
- **Không có repo (Claude web/app)**: làm bản thủ công như dưới đây, và nói rõ với người dùng "chưa có máy kiểm tự động, tôi soát tay".

### Làm thủ công trong Claude (không có repo)

| Việc ở tham chiếu | Cách làm khi không có máy |
|---|---|
| `status.mjs` (tiến độ và cổng) | Giữ một khối **TIẾN ĐỘ** cuối mỗi tin (mẫu `references/schemas/status.example.json`): giai đoạn, cổng đã duyệt, số cờ `check` mở, số ảnh chưa kiểm giấy phép, việc đang dở, series và tập. Nếu có công cụ Artifact/Doc thì ghi vào "Hồ sơ dự án" và cập nhật tại đó. |
| `check-script.mjs` | Soát tay từng câu: không quá 25 từ (Short) hoặc 16 từ (dài) mỗi câu; có câu ≤ 6 từ và câu ≥ 14 từ; không dấu gạch dài; không cụm văn máy ("trong thế giới ngày nay", "hãy cùng khám phá"); số từ khớp độ dài mục tiêu; `script_spoken` không còn chữ số; đếm cờ `[check: ...]` còn mở. Báo kết quả từng mục. |
| `check-storyboard.mjs` | Soát tay theo `references/schemas/short_storyboard.schema.json`: shot liền nhau không hở, mỗi câu thuộc đúng một shot, không quá 2 shot liền cùng kiểu, ảnh nào cũng có mục giấy phép, tốc độ đọc dưới 175 từ/phút. |
| `rights.json`, giấy phép | Giữ bảng tài sản (nguồn, link trang gốc, loại giấy phép, `verified`/`unchecked`). Chỉ đổi thành `verified` sau khi đọc điều khoản trang gốc. |
| `release.mjs` (manifest) | Viết `release.input.json` và bản manifest tay theo `references/schemas/manifest.example.json` và `references/release/guide.md`. Không có sha256, độ dài, tiếng: ghi "chưa đo". |
| `build` (Remotion, ffmpeg) | KHÔNG dựng được trong Claude. Giao storyboard/plan đã duyệt và lệnh để chạy ở máy có repo, hoặc chuyển sang Claude Code. Không giả vờ đã dựng hay đã xem video. |
| QA bằng mắt | Chỉ làm được khi người dùng gửi ảnh khung hoặc video; nói rõ cái gì chưa thấy. |

## Luật cứng (mọi môi trường)

- Chỉ khẳng định điều đã thấy hoặc đã đo. Không nói đã "nghe" âm thanh. Chưa đo thì viết "chưa đo".
- Mỗi con số có nguồn đã mở đọc; số tranh cãi ghi dạng khoảng kèm tên nguồn. Chưa kiểm được thì giữ cờ `[check: lý do]`. Còn cờ mở thì không sang giai đoạn `voice`.
- Không đưa token, cookie, khoá API vào bất kỳ file nào; không tải thứ nằm sau tường đăng nhập.
- Đăng mạng xã hội KHÔNG phải việc của skill này: dừng ở gói giao (manifest). Không tự đăng, không đăng thử.
- Không dựng cảnh giao tranh, thi thể; không vẽ mới cờ hay biểu tượng của phe thù hận. Ảnh tư liệu thật trong bối cảnh lịch sử thì được.
- Một engine dựng: Remotion.
- Sửa sau khi đã khoá cần người dùng nói rõ "mở khoá"; ghi lý do, sửa đúng chỗ đổi, duyệt lại cổng đó.

## Series

Series đi kèm video: id, tên, số tập, số tập dự kiến. Khi người dùng chưa có series, đề xuất 2 đến 3 series thay vì danh sách đề rời. Với mỗi series, ghi trong `brief.md` mạch chung, thứ tự tập, hình dùng lại, điểm kéo sang tập sau.

## Việc đầu tiên mỗi lần gọi

1. Xác định môi trường (trên) và đọc tiến độ: có khối TIẾN ĐỘ hoặc `STATUS.json` thì nói đang ở đâu.
2. Chưa có dự án: hỏi MỘT lần, kèm mặc định để người dùng chỉ cần nói "ok": chủ đề (và series nếu có), khổ, ngôn ngữ lời đọc, chế độ giọng (`recorded`, `tts`, `later`, `none`), thị trường chính.
3. Nói một câu: "<tên> đang ở <giai đoạn>; việc tiếp theo: ...". Cuối mỗi lượt: vừa xong gì, người dùng cần làm gì tiếp.
