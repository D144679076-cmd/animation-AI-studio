# Kênh How & Why: quy trình riêng (đường cũ)

Chỉ dùng cho Short có nhân vật HOW dựng bằng bộ dựng của kênh. Bản đầy đủ và chi tiết ở `skills/Dung video-v15/skills/dung-video-how/SKILL.md` (kể cả mã nguồn `postcheck.py`); ở đây là phần quyết định.

Tài nguyên: thư mục kênh `how-why/` (style, characters, specs, storyboards, render). Công cụ dùng chung ở `tools/`: `postcheck.py`, `align.py`, `check_script.py`, `kb.py` (kho kiến thức; lệnh `kb.py find` từng treo trên máy thử, `get`/`stats` chạy bình thường).

## Hợp đồng shot (bắt buộc cho mỗi shot)

| Trường | Giá trị | Ghi chú |
|---|---|---|
| `view` | side, top, front, section, schematic, chart, map, title | một shot một góc nhìn |
| `tier` | setting, context, detail | bối cảnh, ngữ cảnh, chi tiết |
| `bg` | `blueprint`, `paper` hoặc `env:<tên nền trong bg/>` | `blueprint` (xanh bản vẽ) và `paper` chỉ cho detail, sơ đồ, biểu đồ, tiêu đề; setting và context dùng `env:` |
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

## Ba tầng cảnh và kiểu vẽ

Setting (ở đâu, to cỡ nào) → context (vật nằm đâu trong cỗ máy lớn) → detail (một bộ phận đang giải thích). Mỗi đoạn mở bằng setting hoặc context rồi đẩy vào detail; detail không quá 60% số shot.

| Tầng | Kiểu vẽ | Nền (`bg`) |
|---|---|---|
| setting | cận thực hoặc ảnh tư liệu | `env:<tên>`, bão hoà thấp |
| context | bán thực: tô bóng nhẹ, vật liệu 3 tông, một nguồn sáng | `env:<tên>` |
| detail | **xanh bản vẽ**: nét trắng, gạch chéo mặt cắt, đường tâm, kích thước, khung tên | `blueprint` |

Cận thực chỉ dùng cho setting, cảnh mở và cú lộ (reveal) khi chuyển tầng; không dùng cho cả đoạn giải thích. Giải thích nguyên lý luôn là bản vẽ cắt lớp: một hình học dùng chung cho cả ba kiểu, nên chuyển tầng là đổi lớp tô, không vẽ lại.

Khối `blueprint` trong `how-why/style/how_why.json` giữ bảng màu (nền #0F5AA3 đến #0A3A70, lưới 20 px và 100 px, nét #EAF6FF, nóng #FFC24A, lạnh #8FE0FF, gạch chéo 45°) và ánh xạ vai trò màu sang mực trên nền xanh. Trên nền xanh, màu chất lưu dùng cyan và hổ phách; không dùng xanh lam bão hoà cho chất lưu. Luật "không nền xanh lam hoặc cam bão hoà" của nền môi trường vẫn giữ cho setting và context.

Đã kiểm: mực, nét, gạch chéo và chữ đạt tương phản trên cả hai đầu gradient (test `blueprint.test.mjs`); nhân vật HOW trên nền xanh đọc rõ ở một khung Remotion dựng thử. Màu nhấn phụ đề cam của palette chỉ đạt 2,0:1 trên nền xanh nên shot `blueprint` tự dùng hổ phách.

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

## Khi nào dùng Remotion

Short mới dùng `ShortFromStoryboard`: ảnh, chữ, số, nhân vật HOW và cảnh bản vẽ (`blueprint`: hình học, cung, đường cong, nhân bản quanh tâm, quay và trượt). Remotion tự mang ffmpeg riêng nên không cần cài ffmpeg hệ thống. Đường cũ (Python/Chromium) chỉ giữ cho các cảnh vẽ riêng đã có của kênh. Chuyển thêm loại cảnh cũ sang Remotion: vẽ lại bằng `parts` của `blueprint`, không cần thêm loại lớp.
