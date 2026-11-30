# video-studio

Bộ skill làm video cho Claude Code, đóng thành một project Node: phim dài kiểu tài liệu (16:9) và Short (9:16), một engine dựng (Remotion), một chuỗi việc từ ý tưởng đến bản giao. Đăng mạng xã hội là việc của skill bên ngoài; studio dừng ở `release/manifest.json`.

## Cài trên máy mới

```bash
sha256sum -c video-studio-<ngày>.zip.sha256     # kiểm gói (tuỳ chọn)
unzip video-studio-<ngày>.zip
cd video-studio
npm install        # cài ajv + engine Remotion, rồi chép mười skill vào .claude/skills/
npm run doctor     # báo công cụ còn thiếu
npm test           # test script, schema, skill, luồng đăng
```

Mở Claude Code trong thư mục `video-studio` rồi gọi skill `studio`. Cần: Node ≥ 18, Python 3 (numpy, pillow), ffmpeg + ffprobe, Chrome/Chromium (Remotion tự tải nếu thiếu). Tuỳ chọn: pocketsphinx (căn từng từ cho phim dài). Thiếu ffmpeg thì vẫn render được Short không tiếng; phần có tiếng, căn giọng, bảng khung QA cần ffmpeg.

## Dùng

Một video = một thư mục `projects/<id>/`. Gọi `studio`; nó đọc `STATUS.json`, nói đang ở đâu, gọi skill thợ và giữ các cổng duyệt (outline, script, assets, storyboard, final, publish). Người dùng duyệt từng cổng bằng lời; máy không cho nhảy cóc.

| Skill | Việc |
|---|---|
| `studio` | điều phối, cổng, trạng thái |
| `studio-script` | ý tưởng, nghiên cứu, kịch bản (kỹ thuật và lịch sử) |
| `studio-assets` | tài liệu hình, sổ giấy phép `rights.json` |
| `studio-storyboard` | chia nhịp và hình; Short: `storyboard.json` có schema; dài: `plan.md` |
| `studio-voice` | giọng (recorded/tts/later/none), căn mốc |
| `studio-build` | dựng bằng Remotion |
| `studio-qa` | kiểm khung, nhịp, âm lượng, sự kiện, giấy phép |
| `studio-release` | `manifest.json` cho skill đăng; đọc `publish_result.json` |
| `studio-long-documentary` | gói riêng phim dài 16:9 (Vintage Dossier, mọi chủ đề) |
| `studio-short-9x16` | gói riêng Short 9:16 (nhân vật HOW/WHY chỉ ở đây) |

## Lệnh

| Lệnh | Việc |
|---|---|
| `npm run skills:sync` / `skills:check` / `skills:lint` | chép skill vào `.claude/skills/`; báo lệch; soát frontmatter và đường dẫn |
| `npm run doctor` | kiểm công cụ ngoài |
| `npm run status -- <init\|show\|approve\|reopen\|advance\|set> projects/<id> ...` | máy trạng thái của dự án |
| `npm run check:script -- <script.md> [--spoken ...]` | soát kịch bản |
| `npm run check:storyboard -- <storyboard.json> [--rights rights.json]` | soát storyboard Short |
| `npm run validate -- <manifest\|publish_result\|status\|short_storyboard> <file> [--root DIR]` | kiểm schema |
| `npm run release -- <build\|ingest> projects/<id>` | dựng manifest; đọc kết quả đăng |
| `node scripts/dummy-publisher.mjs projects/<id>` | nhà đăng GIẢ để thử luồng |
| `npm test` | chạy test |
| `npm run pack` | đóng gói zip ra `../dist/` (cần python3) |

Thử Short mẫu (có sẵn, không cần dự án): xem `suite/examples/short_storyboard.example.json` và lệnh trong `studio-build`.

## Có gì

- `skills/studio-suite/` — mười skill đang dùng (nguồn duy nhất; `.claude/skills/` là bản sinh).
- `skills/VintageDossier-Pack/` — engine Remotion (`00-setup/engine`), công cụ, ví dụ. Các thư mục skill cũ trong `skills/` chỉ để tham khảo (xem `skills/README.md`).
- `scripts/` — công cụ Node của bộ; `tools/`, `kb/`, `how-why/` — công cụ Python, kho kiến thức và thư mục kênh How & Why (có `characters/`; gói zip không kèm `how-why/audio` và `how-why/sketches`).
- `suite/` — schema, ví dụ, test, tài liệu thiết kế `suite/docs/01..04`.
- `projects/` — dự án video (không vào git phần `out/`).

## Chưa làm / chưa kiểm (nói thẳng)

- Chưa chạy một video thật qua cả chuỗi; chưa có video có tiếng (máy dựng bộ này không có ffmpeg).
- Short lịch sử kiểu "khối hình 2D": thiếu bộ B nên chưa dựng được. Các cảnh kỹ thuật của How & Why (xi lanh, tuabin...) vẫn ở bộ dựng cũ Python/Chromium, chưa chuyển sang Remotion.
- Chất lượng Short Remotion chưa được so với Motion; mới có một MP4 mẫu tổng hợp.
- Dossier `setup.sh` chưa chạy thử. Chi tiết: `suite/docs/02-ke-hoach-gop.md`.
