# Kênh How & Why: quy trình riêng (đường cũ)

Chỉ dùng cho Short có nhân vật HOW/WHY dựng bằng bộ dựng của kênh. Bản đầy đủ và chi tiết ở `skills/Dung video-v15/skills/dung-video-how/SKILL.md` (kể cả mã nguồn `postcheck.py`); ở đây là phần quyết định.

Tài nguyên: thư mục kênh `how-why/` (style, characters, specs, storyboards, render). Công cụ dùng chung ở `tools/`: `postcheck.py`, `align.py`, `check_script.py`, `kb.py` (kho kiến thức; lệnh `kb.py find` từng treo trên máy thử, `get`/`stats` chạy bình thường).

## Hợp đồng shot (bắt buộc cho mỗi shot)

| Trường | Giá trị | Ghi chú |
|---|---|---|
| `view` | side, top, front, section, schematic, chart, map, title | một shot một góc nhìn |
| `tier` | setting, context, detail | bối cảnh, ngữ cảnh, chi tiết |
| `bg` | `paper` hoặc `env:<tên nền trong bg/>` | giấy trơn chỉ cho detail, sơ đồ, biểu đồ, tiêu đề |
| `axes` | `{"x": "...", "y": "..."}` | bắt buộc với side, top, map, chart; ghi nghĩa và đơn vị |
| `motion` | `[{"obj","axis","meaning"}]` | nghĩa chuyển động phải trùng nghĩa trục |
| `colors` | `{"<vật>": {"role","kind"}}` | vai trò lấy từ `color_roles` của style |
| `refs` | `{"<khoá>": "refs/<máy>.json#checks.<mục>"}` | nguồn cho con số và số đếm trên hình |
| `claims` | danh sách khẳng định kiểm được | loại: count, exceeds, below, faster, direction, monotonic, visible, label_at, same_rotation |

Mọi câu có con số, so sánh, chiều chuyển động hoặc số bộ phận phải có ít nhất một claim ở shot phủ câu đó.

## Quy tắc góc nhìn

- side: x là khoảng cách/chiều dòng chảy, y là độ cao; trọng lực hướng xuống.
- top/map: không biểu diễn độ cao bằng vị trí; độ cao ghi chữ hoặc đồng hồ riêng.
- front: dòng chảy không ngang khung; lần đầu ghi "nhìn từ phía trước".
- section: có ghi "cắt" khi bỏ vỏ; schematic/chart: trục có đơn vị, cột bắt đầu từ 0.
- Đổi góc nhìn phải qua nhịp chuyển rõ, không đổi giữa câu. Chiều dòng chảy và chiều quay giữ cố định cả video.

## Ba tầng cảnh

Setting (ở đâu, to cỡ nào; nền môi trường đầy đủ) → context (vật nằm đâu trong cỗ máy lớn) → detail (một bộ phận đang giải thích; nền giấy trơn). Mỗi đoạn mở bằng setting hoặc context rồi đẩy vào detail; detail không quá 60% số shot.

## Kiểm

```
python3 tools/postcheck.py how-why/storyboards/<video>.json --style how-why/style/how_why.json            # L1, trước render
python3 tools/postcheck.py how-why/storyboards/<video>.json --style how-why/style/how_why.json --state qa/state/<video>.jsonl   # L2 + L3, sau render
```

`--style` là BẮT BUỘC. L4 (người xem độc lập) và L5 (đo hình bằng bộ đệm id) mô tả trong skill gốc mục 3b; L5 chưa có công cụ sẵn.

## Dựng

```
cd how-why/render
python3 build.py && python3 render.py vi 2           # danh sách shot -> storyboard + timeline; render 12 fps song song rồi ghép
```

Short: `how-why/render/short/` (`build_short.py`, `render_short.py`, `mux_short.py`). Cần Python, Chromium và ffmpeg (không có ffmpeg trên máy thử này nên đường này CHƯA được chạy ở đây). Nối đoạn render không dùng `concat -c copy` (làm video ngắn đi, tiếng lệch); phải encode lại như skill gốc dặn. Ghép tiếng chuẩn hoá về −14 LUFS cho kênh này (khác −16 đến −18 của phim dài).

## Khi nào chuyển sang Remotion

Nếu video chỉ cần ảnh, chữ, số và nhân vật: dùng `ShortFromStoryboard` (nhẹ hơn, không cần Python/Chromium riêng). Các loại cảnh vẽ kỹ thuật (xi lanh cắt lớp, tuabin...) chưa được chuyển sang Remotion; chuyển từng loại = thêm loại lớp mới, schema, kiểu, composition, test.
