# Nhân vật dẫn chuyện kênh How It Works & Why It Fails

Hai robot cơ khí nguyên bản, dùng cho **mọi video của kênh**. Quyết định của người dùng ngày 27/11/2026: hai giọng, chia lời theo vai; phong cách bán tả thực kỹ thuật.

Trạng thái: **thiết kế ban đầu v1 (bán tả thực), chờ duyệt**.

## File

| Đường dẫn | Là gì |
|---|---|
| `how_why.js` | Thư viện vẽ hai nhân vật bằng SVG có tham số. Bộ dựng gọi `HowWhy.how({...})`, `HowWhy.why({...})` trong `<svg>` có `HowWhy.defs()` |
| `design/how_why_model_sheet.png` | Bảng thiết kế: trước, nghiêng, sau; biểu cảm; tư thế mẫu; tỉ lệ với người và xe; bảng vật liệu |
| `design/sheet.html`, `design/export.html` | Trang vẽ lại bảng thiết kế và xuất PNG nền trong |
| `png/` | PNG nền trong (6 px/cm): trước, nghiêng, sau, tư thế mẫu của từng nhân vật |
| `sketch/` | Phác thảo nét chì ban đầu |
| `how_why.json` | Thông số cho máy đọc: chiều cao, tâm xoay, tham số, biểu cảm, mã màu vật liệu |

**Tham số chính:**
- Cả hai: `bob` (cm) để nhấp nhô lên xuống khi lơ lửng; bóng đổ tự nhỏ và nhạt đi khi bay cao.
- HOW: `view` (front/side/back), `needle` 0–1 (kim: hiệu suất hoặc cảm xúc), `lamps` 0–1 (đèn mắt), `piston` 0–1, `armR` (cờ lê) và `armL` (ba ngón): down/point/up.
- WHY: `view`, `iris` 1,5–8 (mở là tò mò, khép là nghi ngờ), `tilt` (nghiêng đầu), `pendulum` (quả lắc), `year` (bộ đếm năm), `armR`/`armL`: hold/write/raise/down.
- Mỗi bộ phận nằm trong một `<g id>` riêng (`how-head`, `how-needle`, `how-armR`, `why-iris`, `why-pendulum`…). Tâm xoay ghi trong `how_why.json`, để làm chuyển động mà không vẽ lại.

## Vai trò

| | HOW | WHY |
|---|---|---|
| Lo phần | Cách hoạt động: bộ phận, từng bước, vật lý, con số kỹ thuật của cỗ máy đang nói | Ý nghĩa và lý do: bối cảnh từng thời kỳ, vì sao cần tiến bộ, cái "nhưng", so sánh qua các đời, bài học |
| Thường nói | "Bên trong, chuyện xảy ra thế này…", giải thích một bước, chỉ vào bộ phận | Mở câu hỏi, đặt năm và nơi chốn, nêu giới hạn, chốt ý |
| Tính cách | Thợ máy điềm tĩnh, chính xác, nói gọn, thích chỉ tay vào chi tiết | Nhà sử học tò mò, chậm rãi, nhìn xa, hay so sánh quá khứ với hiện tại |
| Giọng | Trầm, gọn, nhịp đều | Sáng hơn, chậm, có khoảng nghỉ trước câu hỏi |
| Thiết bị gắn theo | **Đồng hồ hiệu suất** là mặt của HOW; kim chỉ hiệu suất của cỗ máy đang nói | **Bộ đếm năm** (số lật cơ học) ở ngực WHY; WHY cầm **bảng ghi** (vd bảng bốn điều kiện của Beau de Rochas) |

Trong video Why (sự cố), WHY dẫn phần diễn biến và chuỗi nguyên nhân theo báo cáo; HOW giải thích bộ phận hỏng hoạt động thế nào. Không nhân vật nào gán lỗi cho cá nhân ngoài báo cáo.

## Ngoại hình (bán tả thực kỹ thuật)

### HOW
- Thấp, chắc, cao khoảng 1,2 m trong thế giới phim (đứng cạnh động cơ ô tô thì cao ngang nắp capo).
- Thân là một khối máy nhỏ đúc bằng gang. Ngực có ô kính cắt lớp, thấy một piston thật chạy lên xuống khi HOW nói hoặc làm việc.
- Đầu là một mặt đồng hồ tròn có viền đồng thau. Hai đèn báo nhỏ phía trên mặt đồng hồ là mắt. Kim đồng hồ vừa chỉ hiệu suất vừa cho biết cảm xúc nhẹ (nghiêng, rung).
- Tay phải kết thúc bằng một kìm/cờ lê điều chỉnh được; tay trái là bàn tay ba ngón khớp ốc.
- Không có chân: **lơ lửng**, đáy là một chóp gang tròn có vòng đồng thau, cách mặt đất khoảng 25 cm; dưới đất có bóng đổ. Trầy xước nhẹ, không bóng loáng như đồ chơi.
- Vật liệu: gang xám, thép mài, ốc đồng thau.

### WHY
- Cao, mảnh, khoảng 1,8 m. Dáng như một chiếc đồng hồ quả lắc đứng của xưởng cũ.
- Ngực là bộ đếm năm bằng số lật cơ học, đổi số khi video chuyển thời kỳ.
- Đầu là một ống kính tròn lớn có màng chắn sáng (iris) co giãn khi chú ý; vành đồng thau có khắc vạch.
- Tay dài, ngón mảnh; thường cầm bảng ghi kẹp giấy và một bút chì.
- Không có chân: **lơ lửng**, đáy vỏ đồng hồ thu lại thành chóp đồng thau có quả cầu nhỏ, cách mặt đất khoảng 25 cm.
- Vật liệu: đồng thau đã xỉn, gỗ sẫm, kính.

### Màu
- HOW: gang/thép xám là chính, điểm đồng thau.
- WHY: đồng thau và gỗ sẫm là chính.
- **Không dùng màu mang nghĩa của kênh** (cam = lửa/khí nóng, xanh lam = khí lạnh/nước làm mát) làm màu chính của nhân vật, để màu nghĩa trên hình không bị lẫn.

## Quy tắc dùng

- Hai nhân vật luôn lơ lửng, không bước đi: di chuyển bằng cách trôi ngang, nhấp nhô nhẹ (khoảng 2–4 cm, chu kỳ 2–3 giây), không nảy kiểu hoạt hình thiếu nhi.
- Nhân vật là người dẫn, không che máy: khi hình đang giải thích chi tiết, nhân vật thu nhỏ ở góc hoặc ra khỏi khung; chỉ chiếm khung lớn ở cảnh bối cảnh, chuyển đoạn, hook và kết.
- Mỗi câu trong kịch bản có người nói (`who`: `how` hoặc `why`). Đổi người nói ở ranh giới ý, không đổi sau mỗi câu; một lượt 1–5 câu là thường.
- Đối đáp ngắn, của người lớn. Không đùa kiểu phim thiếu nhi, không gọi tên nhau quá vài lần mỗi video, không giả vờ không biết để hỏi.
- WHY không giải thích cơ chế thay HOW; HOW không chốt bài học thay WHY.
- Hai nhân vật đi xuyên các thời kỳ: khi tua về 1860, họ đứng trong bối cảnh năm đó (xưởng Paris, triển lãm…) nhưng giữ nguyên ngoại hình.
- Nhân vật nguyên bản: không vẽ theo, không gợi tới robot đã nổi tiếng trong phim, truyện, trò chơi hay thương hiệu. Khi duyệt thiết kế, kiểm lại điểm này.

## Giọng (ElevenLabs)

| | HOW | WHY |
|---|---|---|
| Voice ID | `nDMm8uCyjyUSJ3LIO1oD` (Brian Scott - Conversational warmth) | chưa có |
| Model | `eleven_v4` | — |
| Gợi ý | trầm, điềm tĩnh | sáng, chậm, tò mò |
| Mẫu | `voice/how_en_sample.mp3` | — |
| Dự phòng (Grok) | leo | ara |

HOW chốt ngày 28/11/2026 khi làm short `two_four_stroke` (EN). Cách dùng: mỗi đoạn kịch bản tạo một lượt, lấy take 1, đặt tên `short_<seg>.<lang>.mp3` (video dài theo CSV lồng tiếng); bộ dựng tự tách câu theo khoảng lặng nên không cần cắt tay.

Một trong hai giọng có thể là bản clone giọng người dùng; giọng còn lại thiết kế riêng. Cả hai đọc EN, VI và PT/ES như quy tắc giọng của kênh.
