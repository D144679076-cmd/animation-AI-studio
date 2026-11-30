# Bảng khái niệm chung

Ba họ skill gọi cùng một thứ bằng ba tên. Bảng này chọn một tên chung. Ánh xạ cổng là **đề xuất** để gộp, chưa phải điều các skill cũ đã nói.

> Cập nhật 30/11/2026: gói riêng theo KHỔ video (`long_16x9` tài liệu, `short_9x16` Short); nhân vật HOW/WHY chỉ ở Short. Cột A, B, C dưới đây là nguồn gốc lịch sử của các tên, không phải cấu trúc gói hiện tại.

## 1. Giai đoạn chung

| Giai đoạn | A: How & Why | B: Lịch sử Short | C: Dossier |
|---|---|---|---|
| `intake` | Bước 0: câu hỏi đầu vào | Bước 1: form | Stage 1 chủ đề, Stage 3 độ dài |
| `research` | Mục 3: thu dữ liệu và nguồn | Sự kiện và số liệu trong form | Stage 2: nghiên cứu |
| `script` | Dàn ý, kể chuyện 7 lượt, viết lời | Bước 2: kiểm đầu vào | Stage 4: kịch bản |
| `assets` | Bước 2 của `dung-video`: nghiên cứu kỹ thuật, bản vẽ cơ sở | Mục "Ảnh tư liệu" | Stage 5 và 6: danh sách và thu tài liệu |
| `storyboard` | Phác thảo, rồi phân cảnh và hợp đồng shot | Bước 3–5: frame, duyệt, khoá | Stage 5: shot list |
| `voice` | Bước 5: giọng | Giọng A/B/C | Stage 4 và 7: voice prep, căn từ |
| `build` | Bước 6: render | Bước 6–7 (Motion, đã bỏ) | Stage 7: build |
| `qa` | Bước 7: hậu kiểm 5 lớp | Kiểm sau dựng | Mục 6: QA checklist |
| `release` | (chưa có) | (chưa có) | Giao MP4 và credits |
| `published` | (chưa có) | (chưa có) | (chưa có) |

## 2. Sáu cổng duyệt

| Cổng | Ý nghĩa | A | B | C |
|---|---|---|---|---|
| `outline` | Chủ đề và dàn ý được chốt | Dàn ý duyệt | Cổng 1 (phiếu kiểm đạt, đồng ý dựng) | Stage 1–3 |
| `script` | Lời đọc được chốt | Kịch bản duyệt | (gộp trong cổng 1) | Stage 4 |
| `assets` | Tài liệu và ảnh đủ, đã rõ giấy phép | Duyệt 0 | Ảnh tư liệu trong cổng 1 | Stage 5–6 |
| `storyboard` | Hình được khoá, được phép dựng | Duyệt 1 | Cổng 2 và 3 | Stage 5, và lệnh "start" |
| `final` | Video thành phẩm được duyệt | Duyệt 2 | Cổng 4 | Stage 8 |
| `publish` | Người dùng đồng ý đăng | mới | mới | mới |

Trạng thái mỗi cổng: `pending`, `approved`, `reopened`. Sửa sau khi khoá thì đặt `reopened` kèm lý do, rồi duyệt lại.

## 3. Chế độ giọng

| Giá trị | Nghĩa | Tương ứng |
|---|---|---|
| `recorded` | Người dùng cung cấp file giọng; căn mốc từ từ file | Dossier; B chế độ A |
| `tts` | Tạo giọng bằng dịch vụ (ElevenLabs, giọng tạm) | How & Why |
| `later` | Dựng không tiếng, lồng sau | B chế độ B (mặc định của B) |
| `none` | Không giọng | B chế độ C |

## 4. Cờ cần kiểm

| Tên cũ | Nơi dùng | Tên chung |
|---|---|---|
| `[KIỂM]` trong lời đọc | A | cờ `check` |
| `status: check` của sự kiện | B | cờ `check` |
| "verify" trong research | C | cờ `check` |
| `license: unchecked` | B | `license_status: unchecked` |

Quy tắc chung: còn cờ `check` mở thì không thu giọng; còn `license_status: unchecked` thì không giao. Manifest chỉ nhận `check_flags_open = 0` và `license_status = verified`.

## 5. Theo dõi tiến độ

Một file `STATUS.json` cho mỗi video, theo `suite/schemas/status.schema.json`. Thay cho bảng Claude Doc, `status` trong spec và `STATUS.md`. Ví dụ ở `suite/examples/status.example.json`.

Trường `working_on` giữ vai trò cột "Việc đang dở" của B: phiên bị ngắt thì kiểm kết quả dở rồi làm tiếp, không làm lại từ đầu.

## 6. Engine

Một engine duy nhất: Remotion. Motion đã bỏ (30/11/2026) vì nhóm A và C vốn dùng Remotion, còn Motion chặn chuỗi tự động ở khâu Export. Cổng chất lượng cho Short chuyển sang Remotion: xem `02-ke-hoach-gop.md`.
