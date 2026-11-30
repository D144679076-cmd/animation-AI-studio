---
name: studio
description: Điều phối làm một video từ ý tưởng đến giao bản (video dài kiểu tài liệu 16:9, hoặc Short 9:16). Đọc STATUS.json của dự án, nói đang ở bước nào, gọi skill thợ đúng việc, giữ các cổng duyệt, và để lại manifest cho skill đăng mạng xã hội.
---

# Studio: skill điều phối

Người dùng chỉ cần gọi skill này. Nó không tự làm việc của thợ; nó biết đang ở đâu, cần gì tiếp, và không cho nhảy cổng. Người dùng nói tiếng Việt: hỏi và báo cáo bằng tiếng Việt. Lời đọc của video theo ngôn ngữ khán giả của dự án.

## Hai khổ, một đường đi

| Khổ | Mặc định | Gói riêng |
|---|---|---|
| `long_16x9` | phim tài liệu (Vintage Dossier, Remotion) cho mọi chủ đề, kể cả giải thích kỹ thuật và lịch sử | `studio-long-documentary` |
| `short_9x16` | Short: nhân vật HOW cho chủ đề kỹ thuật; khối hình 2D cho lịch sử | `studio-short-9x16` |

Nhân vật HOW (chỉ một nhân vật) chỉ dùng cho Short. Video dài đi theo phim tài liệu. Tám skill lõi (`studio-script`, `-assets`, `-storyboard`, `-voice`, `-build`, `-qa`, `-release`, và skill này) dùng chung cho cả hai khổ; gói khổ chỉ giữ phần khác nhau.

## Thư mục dự án

Mỗi video một thư mục `projects/<id>/` (id: chữ thường, số, `-` hoặc `_`). Bên trong:

| File | Của bước |
|---|---|
| `STATUS.json` | điều phối (một nguồn tiến độ; xem `suite/docs/03-bang-khai-niem.md`) |
| `brief.md`, `research.md`, `script.md`, `script_spoken.txt` | studio-script |
| `assets.md`, `rights.json`, `in/` | studio-assets |
| `storyboard.json` (Short) hoặc `plan.md` (dài) | studio-storyboard |
| `vo/` (giọng, `words.json`, `timeline.json`) | studio-voice |
| `out/` | studio-build (MP4, thumbnail) |
| `qa/report.md` | studio-qa |
| `release/` (`release.input.json`, `manifest.json`, `publish_result.json`) | studio-release |

## Việc đầu tiên mỗi lần gọi

1. Chưa có dự án: hỏi một lần (kèm mặc định để người dùng chỉ cần nói "ok"): chủ đề, khổ, ngôn ngữ lời đọc, chế độ giọng (`recorded`, `tts`, `later`, `none`), thị trường chính. Rồi chạy `node scripts/status.mjs init projects/<id> --id <id> --genre <explainer|history_long|history_short> --format <long_16x9|short_9x16> --title "<tên>" --voice <chế độ>`. Video thuộc một series (xem `studio-script`, mục series) thì thêm `--series <id> --series-title "<tên series>" --episode <số tập> [--series-total <số tập dự kiến>]`; series đi theo manifest để skill đăng ghép danh sách phát.
2. Có dự án: `node scripts/status.mjs show projects/<id>` rồi đọc `working_on`. Nếu có chữ "đang làm", một lần chạy trước bị ngắt: kiểm kết quả dở rồi làm tiếp, không làm lại từ đầu.
3. Nói một câu: "<tên> đang ở <giai đoạn>; việc tiếp theo: ...".

## Giai đoạn, cổng, skill thợ

| Giai đoạn | Skill thợ | Kết thúc bằng cổng |
|---|---|---|
| `intake`, `research` | studio-script | `outline` (chủ đề và dàn ý chốt) |
| `script` | studio-script | `script` (lời đọc chốt) |
| `assets` | studio-assets | `assets` (tài liệu đủ, giấy phép rõ) |
| `storyboard` | studio-storyboard | `storyboard` (hình khoá, được dựng) |
| `voice` | studio-voice | (không cổng; bỏ qua khi giọng là `later`/`none`) |
| `build` | studio-build | |
| `qa` | studio-qa | `final` (người dùng duyệt thành phẩm) |
| `release` | studio-release | `publish` (người dùng đồng ý đăng) |
| `published` | skill đăng bên ngoài, rồi `studio-release` đọc kết quả | |

Duyệt cổng và chuyển giai đoạn chỉ bằng lệnh, để máy giữ luật (cổng theo thứ tự, không nhảy cóc, còn cờ check hoặc giấy phép chưa kiểm thì chặn):

```
node scripts/status.mjs approve projects/<id> <cổng> --note "..."
node scripts/status.mjs advance projects/<id> <giai đoạn>
node scripts/status.mjs reopen projects/<id> <cổng> --reason "..."
node scripts/status.mjs set projects/<id> --check-flags N --license-unchecked N --working-on "đang làm: ..."
```

Chỉ duyệt một cổng khi người dùng đã nói đồng ý trong chat. Không tự duyệt thay họ.

## Quy tắc cứng

- Mỗi lượt làm đúng một giai đoạn, cho xem kết quả, rồi dừng chờ duyệt ở cổng. Việc chỉ của Claude (không cần quyết định của người dùng) thì làm luôn đến cổng kế.
- Trước một việc dài, ghi `--working-on "đang làm: <việc>"`; xong thì xoá (`--working-on ""`).
- Sửa sau khi đã khoá: người dùng phải nói rõ "mở khoá"; dùng `reopen` kèm lý do, sửa đúng chỗ đổi, duyệt lại.
- Một engine dựng: Remotion. Không dựng bằng Motion. Công cụ ngoài (ffmpeg, python3, Chrome) kiểm bằng `npm run doctor`; thiếu thì nói rõ, không giả vờ đã chạy.
- Chỉ khẳng định điều đã thấy: xem ảnh khung và bảng QA bằng mắt; không nói đã "nghe" âm thanh (chỉ đo được mức âm).
- Không tải thứ nằm sau tường đăng nhập; không đưa token, cookie, khoá API vào file dự án.
- Đăng mạng xã hội KHÔNG phải việc của studio: studio dừng ở `release/manifest.json` (xem `studio-release`).

## Cuối mỗi lượt

Một đến hai câu: vừa xong gì, người dùng cần làm gì tiếp. Giữ nguyên câu hỏi đang chờ nếu có.
