# Quy trình dựng phim dài (Dossier)

Nguồn: `skills/VintageDossier-Pack/.claude/skills/dossier-pipeline` (đã chỉnh cho cấu trúc dự án studio). Chạy từ gốc studio, theo thứ tự.

Ký hiệu (id = id dự án, chữ thường):
- `V = projects/<id>` (vo, in, plan.md, out, qa)
- `P = skills/VintageDossier-Pack`, `E = $P/00-setup/engine`, `T = $P/00-setup/tools`
- `PUB = $E/public/<id>` (ảnh, mix.wav, json bản đồ), `SRC = $E/src/videos/<id>` (code video)

Công cụ cần: ffmpeg, python3 (pocketsphinx cho căn từ), Chromium. Kiểm bằng `npm run doctor`; thiếu thì dừng và nói rõ.

## 1 Chuẩn bị giọng (studio-voice làm)

- Nhiều file giọng: nối theo thứ tự (`ffmpeg` concat demuxer) thành `$V/in/vo.wav`.
- `python3 $T/voice/trim.py $V/in/vo.* $V/vo` tạo `voiceover-trimmed.wav/.mp3` (chỉ rút khoảng nghỉ dài).
- Bản đồ lặng: `ffmpeg -i $V/vo/voiceover-trimmed.wav -af silencedetect=noise=-38dB:d=0.12 -f null - 2> $V/vo/silence.txt`.

## 2 Căn mốc từng từ

- `$V/vo/script.txt` = nội dung `script_spoken.txt`. `spoken.json` cạnh nó (tuỳ chọn) ghi cách đọc từ lạ.
- `python3 $T/voice/align.py $V/vo/voiceover-trimmed.wav $V/vo/script.txt $V/vo/words.json` → `[{word,start,end}]`.
- Từ lạ: thêm `{"Westerplatte":"wester platter"}` vào `spoken.json`, chạy lại.
- Kiểm: số từ bằng số từ kịch bản; mọi khoảng lặng dài rơi giữa hai câu; từ cuối kết thúc gần hết file. Audio quá dài làm lỗi: tách theo chương ở các khoảng lặng dài, căn từng phần, cộng độ lệch.
- Không có pocketsphinx: ước từ theo ký tự giữa các đoạn lặng, nói rõ mốc xấp xỉ.
- Luật đồng bộ: nhãn máy chữ bắt đầu ĐÚNG từ (hoặc sau 0,1 s); lướt máy quay bắt đầu trước từ cần nơi mới 0,3 đến 0,5 s và đáp đúng từ; không thêm gì mới trong 0,9 s cuối trước khi máy quay rời một chỗ.

## 3 Kế hoạch (`$V/plan.md`, ngắn; duyệt ở cổng storyboard)

1. Chương (30 đến 120 giây) theo tiêu đề kịch bản. Mỗi chương một **thế giới** (vùng bàn khoảng 5000×3000 px).
2. Mỗi chương liệt kê nhịp `từ → hình → mẫu bố cục# → máy quay → âm`. Dùng ngân hàng bố cục (`style-bible.md`) và `$P/02-videos/_ledger.md`: không lặp mẫu, kiểu vào hay chuyển động giữa hai nhịp kề; tránh bố cục đã dùng ở video trước.
3. Bố cục thế giới: đặt mọi phần tử ở vị trí cố định trước (ảnh in, tờ bản đồ, thẻ, bảng). Mẫu chuỗi: ảnh chính ở giữa khung → khoảng 1 s trước từ của ảnh kế, thu nhỏ (s 0,5 đến 0,6) và trượt sang bên (300 đến 500 px) trong lúc máy quay lùi (z 0,8) → ảnh kế đáp vào chỗ trống → máy quay tiến vào. Bản đồ: tờ bản đồ nằm chỗ khác trên bàn, bay tới bằng khoá: (rời đi, z≈1) → (điểm giữa, z 0,55, nghiêng ±2°) → (đích, z 1,4 đến 1,7).
4. Khoá máy quay `{t,x,y,z,r}` mỗi chương; giữ = hai khoá cùng giá trị; mỗi nhịp có một cú tiến chậm 3 đến 7%.
5. Đổi chương: `BurnFlash` + seed/vùng bàn mới, hoặc lùi dài sang vùng mới.

## 4 Tài liệu

- Ảnh in: `python3 $T/prep_prints.py $V/in/07_x.jpg $PUB/07_x.jpg [--color]` (ghi lại tỉ lệ in ra).
- Bản đồ: `bash $T/fetch_basemap.sh <năm> $P/01-assets/maps`, rồi `python3 $T/make_map.py $P/01-assets/maps/world_<Y>.geojson $PUB/map_<tên>.json --lon0 .. --lon1 .. --lat-top ..` (vùng ở giữa, lề ≥ 25%; đọc tên vùng in ra: "Germany", "Poland", "USSR", "British Raj"...). Máy chủ bản đồ bị chặn: xin người dùng ảnh bản đồ, vẽ tô sáng bằng đường viền đặt tay.
- Kết cấu cho video này: `python3 $T/make_textures.py $E/public --seed <số mới>`; ghi seed vào sổ.
- Thư viện SFX đã có ở `$E/public/sfx` (keys0-3, carriage, paper, whip, boom, burst, stamp, pen, string, pin, tick, beep, projector, flash, plane, tank).

## 5 Dựng

- Lấy `$P/02-videos/_example-ww2/World.tsx` làm mẫu cấu trúc (KHÔNG dùng lại bố cục). Tạo `$SRC/timeline.json` (schema dưới) từ `words.json`, `$SRC/Chapter01.tsx`..., và `$SRC/Video.tsx` nối chương bằng `<Sequence from={round(start*30)} durationInFrames=...>`; phát `staticFile("<id>/mix.wav")` một lần ở cấp cao nhất.
- Đăng ký trong `$E/src/Root.tsx`: `<Composition id="<PascalId>" component={Video} width={1920} height={1080} fps={30} durationInFrames={Math.ceil(duration*30)} />`.
- Chỉ dùng `useCurrentFrame/interpolate/spring`. Hook phải đứng trước mọi `return null` (lỗi React #310).
- `npm run check -w dossier-engine` (tsc) phải sạch.

### Schema `timeline.json` (giây; `mix.py` đọc)

```json
{ "fps": 30, "duration": 123.4,
  "ev": { "<id>": {"kind":"type","t":3.47,"text":"04:45 HRS","cps":18,"ding":true},
          "<id>": {"kind":"roll","t":1.23,"t2":2.03,"from":1931,"to":1939},
          "<id>": {"kind":"draw|hit|drop|icon|focus","t":5.75,"dur":0.5} },
  "sfx": [ {"t":0,"name":"projector","gain":-27,"loop":true}, {"t":6.13,"name":"boom","gain":-8} ] }
```

`duration` = độ dài giọng đã cắt + 1,0. Sự kiện `type` tự có tiếng gõ phím từng ký tự (+ chuông xuống dòng nếu `ding`), `roll` có tiếng tích + bíp. Mọi âm khác nằm trong `sfx` (mức theo `style-bible.md`). Đặt SFX trước hình 0,03 đến 0,08 s cho tiếng vút và giấy.

## 6 Trộn âm

`python3 $T/mix.py $SRC/timeline.json $V/vo/voiceover-trimmed.wav $E/public/sfx $PUB/mix.wav`

Đo: `ffmpeg -i $PUB/mix.wav -af loudnorm=print_format=summary -f null -`, mục tiêu −16 đến −18 LUFS.

## 7 QA trước khi render cuối

- Ảnh khung: `cd $E && npx remotion still <Comp> /abs/projects/<id>/qa/q.jpg --frame=N --scale=0.5` ở 8 đến 15 thời điểm then chốt (lướt máy quay, nhãn, đỉnh bản đồ). Xem từng ảnh; sửa chồng chéo, nhãn bị cắt, khung trống, sai quốc gia.
- Quét nháp (tuỳ chọn): render một chương `--scale=0.25`, rồi `python3 $T/contact_sheets.py draft.mp4 /abs/projects/<id>/qa --fps 4` và xem.

## 8 Render cuối và giao

`cd $E && bash ../tools/render_long.sh <Comp> /abs/projects/<id>/out/<id>.mp4 public/<id>/mix.wav 60` (chạy nền; làm tiếp được).

Rồi: bảng khung mỗi 2 s của bản cuối (`contact_sheets.py ... --fps 0.5`) và XEM; `ffprobe` độ dài; chép `voiceover-trimmed.mp3` vào `projects/<id>/out/`; viết `projects/<id>/out/<id>-credits.txt`; cập nhật `_ledger.md` (seed, bố cục, đường máy quay, vùng bản đồ). Giai đoạn QA tiếp theo là của `studio-qa`.
