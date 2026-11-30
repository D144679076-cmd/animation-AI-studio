# Kiểm kê skill (30/11/2026)

Đã đọc toàn bộ nội dung 12 skill. Chưa chạy thử skill nào.

## Ba họ skill

### A. Kênh kỹ thuật How & Why (animation 2D, giọng ElevenLabs)

| Skill | Dòng | Việc thật |
|---|---|---|
| `viet-kich-ban` v12 | 608 | Hỏi đầu vào, chọn mẫu dẫn dắt A–H, dàn ý có sơ đồ (dừng chờ duyệt), kể chuyện 7 lượt (ABT, vòng mở, cài–trả), lời 2 nhân vật HOW/WHY, phác thảo truyện tranh có `render_risk`. Luật riêng cho US/UK/Brazil/Mỹ Latinh/Việt Nam. Dừng ở kịch bản đã duyệt. |
| `dung-video` v15 | 823 | Chuẩn hoá spec, nghiên cứu kỹ thuật qua `kb/`, bản vẽ cơ sở, phân cảnh có hợp đồng shot, giọng ElevenLabs, render, hậu kiểm 5 lớp. Ba điểm duyệt (0, 1, 2). |

### B. Video lịch sử Shorts (chạy trong môi trường claude.ai: Claude Docs, artifact kit, Motion)

| Skill | Dòng | Việc thật |
|---|---|---|
| `lam-video-lich-su` v2 | 100 | Điều phối: đọc "Hồ sơ dự án" của series, suy ra bước trong 7 bước và 4 cổng, gọi skill thợ, ghi bảng tiến độ. |
| `viet-kich-ban-su` v2 | 143 | Bước 1–5: form, phiếu kiểm 11 nhóm, ảnh tư liệu, vẽ frame bằng hình khối, duyệt từng lô, khoá storyboard. |
| `studio-dung-motion` v2 | 75 | Bước 6–7: ghi lên film Motion (rough rồi final). Người dùng tự Export. |
| `studio-kiem-duyet` v1 | 25 | Kiểm sau render. Đã bị bỏ: `lam-video-lich-su` ghi nó không dùng nữa, và nó gọi `studio-sua-shot` là skill không tồn tại. |

### C. Vintage Dossier (phim tài liệu tội phạm/chiến tranh, Remotion)

`MASTER-PROMPT.md` là hợp đồng (8 stage, mỗi stage một cổng). Năm skill:

| Skill | Dòng | Việc thật |
|---|---|---|
| `dossier-script` | 43 | Stage 1–5: chủ đề, nghiên cứu, kịch bản, danh sách ảnh và prompt AI. |
| `dossier-pipeline` | 74 | Stage 7: cắt giọng, căn từng từ, kế hoạch thế giới và camera, dựng Remotion, trộn SFX, QA, render chia khúc. |
| `dossier-voice-sync` | 15 | Quy tắc căn mốc từ theo giọng. |
| `dossier-style` | 16 | Luật phong cách, chuyển động, âm thanh. |
| `dossier-creative-toolkit` | 37 | Danh mục component `kit.tsx` và công thức bố cục. |

## Phát hiện

- Ba họ có cùng khung xương (ý tưởng/kịch bản, kế hoạch hình, cổng duyệt, giọng, dựng, QA, giao) nhưng viết riêng ba lần. Luật câu, cờ `[KIỂM]`/`check`, nguồn, nhạy cảm, căn giọng, QA đều lặp lại.
- Tiến độ theo dõi ba kiểu: bảng Claude Doc (B), `status` trong spec (A), `STATUS.md` (C).
- Họ B phụ thuộc connector claude.ai và kit ở `/home/claude/kit` (slug `fdcc5098…`). Kit không nằm trong repo.
- `dung-video` và `viet-kich-ban` quá dài và nhúng mã Python. Mã nhúng đã lệch với `tools/`:
  - `check_script`: bản nhúng 143 dòng, thiếu kiểm kể chuyện 7 lượt và hỗ trợ định dạng short mà `tools/check_script.py` (165 dòng) có. Chính văn bản skill mô tả các kiểm đó, nên **bản nhúng cũ hơn**.
  - `postcheck`: chỉ khác phần chú thích; chức năng giống nhau.
- Bản cũ trong `docs/` (`docs/dung-video/`, `docs/viet-kich-ban/`, 44 KB) là bản trước. Các file `.skill` và `.zip` đã kiểm bằng `cmp`: trùng khớp v15/v12 mới nhất.

## Nguồn

`studio/skills/*/skills/*/SKILL.md`, `studio/skills/VintageDossier-Pack/.claude/skills/*/SKILL.md`, `studio/skills/VintageDossier-Pack/MASTER-PROMPT.md`, `studio/skills/README.md`, `studio/tools/check_script.py`, `studio/tools/postcheck.py`.
