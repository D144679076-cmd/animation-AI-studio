# Kịch bản lồng tiếng · ice_engine

Khớp với `specs/ice_engine.json` (bản nháp 3) và bản phân cảnh `storyboards/ice_engine.json`. Mỗi dòng là **một file giọng**: một lượt nói liền của một nhân vật trong một cảnh.

## Cách tạo và đặt tên file

- **Giọng:** HOW trầm, gọn, nhịp đều. WHY sáng hơn, chậm, có khoảng nghỉ trước câu hỏi. Mỗi nhân vật giữ một Voice ID cho cả video.
- **Định dạng:** MP3 hoặc WAV, 44,1 kHz, mono. Không thêm nhạc hay hiệu ứng.
- **Tên file:** đúng cột `file`, thêm đuôi thứ tiếng: `001_h1_why.vi.mp3`, `001_h1_why.en.mp3`.
- **Trong một file có nhiều câu:** để khoảng nghỉ tự nhiên (~0,3–0,5 s) giữa các câu. Mình sẽ dò khoảng lặng để tách mốc từng câu.
- **Chỗ chưa có nguồn (cột KIỂM):** câu đã được bỏ chữ [KIỂM] cho dễ đọc, nhưng nội dung vẫn chưa được kiểm. Theo quy tắc kênh, thu thử thì được, phát hành thì chưa. Riêng dòng cuối của đoạn 12 đang thiếu ngày đăng, câu bị cụt.
- **Năm số (1860, 1862…):** để nguyên. Nếu giọng tiếng Việt đọc sai, thay bằng chữ (vd "một nghìn tám trăm sáu mươi").

Tổng: **79 file mỗi thứ tiếng**.


## Hook

| # | File | Cảnh | Người nói | Câu | Tiếng Việt | English | Ghi chú đọc |
|---|---|---|---|---|---|---|---|
| 1 | `001_h1_why` | h1 | **WHY** | 0 | Giữa gần bảy mươi triệu xe máy trên đường, cỗ máy trên chiếc xe tải kia có từ năm 1860, và nó chỉ biến khoảng bốn phần trăm nhiên liệu thành chuyển động. | That engine on the truck is from 1860, and it turned about four percent of its fuel into motion. | nhấn con số ⚠ Con số 4% chưa có nguồn cấp 1–3 |
| 2 | `002_h2_why` | h2 | **WHY** | 1 | Một động cơ Toyota năm 2018 đạt bốn mươi. | A Toyota engine from 2018 manages forty. | nhấn con số |
| 3 | `003_h3_why` | h3 | **WHY** | 2 | Vậy nó hoạt động thế nào? | So how does it work? | câu hỏi: lên giọng nhẹ ở cuối, nghỉ ~0,5 s sau |
| 4 | `004_h4_how` | h4 | **HOW** | 3 | Cả hai cùng một nguyên lý: lửa đẩy piston. | Both work the same way: fire pushes a piston. |  |
| 5 | `005_h4_why` | h4 | **WHY** | 4 | Thế thì điều gì đã thay đổi? | Then what changed? | câu hỏi: lên giọng nhẹ ở cuối, nghỉ ~0,5 s sau; câu rất ngắn: đọc chậm, rõ, nghỉ sau |
| 6 | `006_h4_how` | h4 | **HOW** | 5 | Phần lớn nằm ở một bước nghe rất ngược đời. | Mostly, one step that sounds completely backwards. |  |

## Xi lanh hôm nay

| # | File | Cảnh | Người nói | Câu | Tiếng Việt | English | Ghi chú đọc |
|---|---|---|---|---|---|---|---|
| 7 | `007_n1_how` | n1 | **HOW** | 0–1 | Mở nắp capo của gần như bất kỳ chiếc xe chạy xăng nào, bạn sẽ thấy một hàng ống kim loại gọi là xi lanh. Trong mỗi ống, một piston trượt lên xuống. | Open the hood of almost any gas car and you will find a row of metal tubes called cylinders. Inside each one, a piston slides up and down. |  |
| 8 | `008_n2_how` | n2 | **HOW** | 2–3 | Nhiên liệu cháy ngay tại đó, trong xi lanh, phía trên piston. Đốt trong nghĩa là như vậy. | The fuel burns right there, inside the cylinder, above the piston. That is what internal combustion means. |  |
| 9 | `009_n3_how` | n3 | **HOW** | 4–5 | Máy hơi nước đốt nhiên liệu trong một lò riêng rồi mới dẫn nhiệt vào. Ở đây, ngọn lửa và cú đẩy ở chung một khoảng không nhỏ. | A steam engine burns its fuel in a separate furnace and pipes the heat in. Here, the fire and the push share one small space. |  |
| 10 | `010_n4_how` | n4 | **HOW** | 6–7 | Khí nóng đẩy piston đi xuống. Tay biên biến cú đẩy ấy thành chuyển động quay ở trục khuỷu. | Hot gas shoves the piston down. A connecting rod turns that shove into spin at the crankshaft. |  |
| 11 | `011_n5_why` | n5 | **WHY** | 8–9 | Mỗi chi tiết trong xi lanh này là lời giải cho một rắc rối người ta gặp từ năm 1860. Tua lại nào. | Every part of this cylinder answers a problem someone ran into back in 1860. Rewind. | câu rất ngắn: đọc chậm, rõ, nghỉ sau |

## Lenoir 1860

| # | File | Cảnh | Người nói | Câu | Tiếng Việt | English | Ghi chú đọc |
|---|---|---|---|---|---|---|---|
| 12 | `012_l1_why` | l1 | **WHY** | 0–1 | Paris, năm 1860. Một kỹ sư gốc Bỉ tên là Étienne Lenoir bắt đầu bán một động cơ đốt nhiên liệu ngay trong xi lanh. | Paris, 1860. A Belgian-born engineer named Étienne Lenoir starts selling an engine that burns its fuel inside the cylinder. | câu rất ngắn: đọc chậm, rõ, nghỉ sau |
| 13 | `013_l2_how` | l2 | **HOW** | 2–3 | Bên trong, nó là một máy hơi nước được cải biến. Các van trượt cho vào hỗn hợp không khí và khí than, thứ khí dùng để thắp đèn đường thời ấy. | Under the skin, it is a rebuilt steam engine. Sliding valves let in a mix of air and coal gas, the same gas that lit city streets. |  |
| 14 | `014_l2b_how` | l2b | **HOW** | 4–5 | Một tia lửa điện châm cháy hỗn hợp, và khí cháy đẩy piston. Rồi việc đó lặp lại ở phía bên kia piston. | An electric spark lights it, and the burning gas pushes the piston. Then the same thing happens on the other side. |  |
| 15 | `015_l2c_how` | l2c | **HOW** | 6–7 | Hãy để ý thứ còn thiếu. Không có gì nén hỗn hợp trước tia lửa, nên nó bắt đầu cháy ở áp suất gần bằng không khí bên ngoài. | Notice what is missing. Nothing squeezes the mixture before the spark, so it starts burning at about the pressure of the open air. | câu rất ngắn: đọc chậm, rõ, nghỉ sau |
| 16 | `016_l3_why` | l3 | **WHY** | 8 | Các xưởng vẫn mua nó cho những việc nhỏ như bơm nước và chạy máy in. | Workshops bought it anyway, for small jobs like pumping water and running printing presses. |  |
| 17 | `017_l4_how` | l4 | **HOW** | 9–10 | Nhưng xi lanh nóng đến mức phải bọc một lớp áo nước làm mát. Bạn hãy nhớ lớp áo nước ấy. | But the cylinder ran hot enough to need a jacket of cooling water wrapped around it. Keep that jacket in mind. |  |
| 18 | `018_l4_why` | l4 | **WHY** | 11 | Cỗ máy còn rất tốn gas. | The engine was also thirsty. |  |

## Beau de Rochas 1862

| # | File | Cảnh | Người nói | Câu | Tiếng Việt | English | Ghi chú đọc |
|---|---|---|---|---|---|---|---|
| 19 | `019_b1_why` | b1 | **WHY** | 0–1 | Hai năm sau, một kỹ sư người Pháp tên là Alphonse Beau de Rochas tính ra trên giấy vì sao những cỗ máy như vậy hao phí đến thế. Năm 1862, ông ghi lại bốn điều kiện cho một động cơ tốt. | Two years later, a French engineer named Alphonse Beau de Rochas worked out on paper why engines like this wasted so much. In 1862 he set down four conditions for a good one. |  |
| 20 | `020_b2_how` | b2 | **HOW** | 2–4 | Thứ nhất, để khí nóng chạm càng ít thành lạnh càng tốt, vì nhiệt sẽ thoát qua đó. Thứ hai, cho nó giãn nở nhanh. Thứ ba, cho nó giãn nở nhiều. | First, give the hot gas as little cold wall as possible to lose heat into. Second, let it expand fast. Third, let it expand a lot. |  |
| 21 | `021_b2b_how` | b2b | **HOW** | 5–6 | Thứ tư, bắt đầu giãn nở ở áp suất cao nhất có thể. Máy Lenoir trượt rất xa điều kiện thứ tư. | Fourth, start that expansion at the highest pressure you can. Lenoir's engine failed the fourth one badly. |  |
| 22 | `022_b3_why` | b3 | **WHY** | 7 | Beau de Rochas thấy cách sửa. | Beau de Rochas saw the fix. |  |
| 23 | `023_b3_how` | b3 | **HOW** | 8–9 | Hãy nén hỗn hợp trước khi châm lửa. Ông còn mô tả một chu trình gồm bốn hành trình piston để làm việc đó. | Squeeze the mixture before you light it. He even described a cycle of four piston strokes to do it. |  |
| 24 | `024_b4_why` | b4 | **WHY** | 10–12 | Rồi ông đăng ký ý tưởng mà không bao giờ chế tạo động cơ. Sẽ có người khác làm. Nhưng người đó lúc ấy đang bận với một cỗ máy rất khác. | Then he patented the idea and never built the engine. Someone else would. But that person was busy with a very different machine. | câu rất ngắn: đọc chậm, rõ, nghỉ sau |

## Otto–Langen 1867

| # | File | Cảnh | Người nói | Câu | Tiếng Việt | English | Ghi chú đọc |
|---|---|---|---|---|---|---|---|
| 25 | `025_o1_why` | o1 | **WHY** | 0–1 | Ở Cologne, một cựu nhân viên bán hàng rong tên là Nicolaus Otto đã theo đuổi một động cơ tốt hơn kể từ khi đặt làm một bản sao máy Lenoir. Cùng một doanh nhân là Eugen Langen, ông tạo ra một thứ khá lạ. | In Cologne, a former traveling salesman named Nicolaus Otto had been chasing a better engine ever since he had a copy of Lenoir's built. With a businessman, Eugen Langen, he made something odd. |  |
| 26 | `026_o2_how` | o2 | **HOW** | 2–3 | Một mẻ khí cháy hất một piston nặng lên cao trong một xi lanh dựng đứng. Rồi không khí bên ngoài ép nó xuống lại, và chính cú rơi ấy sinh công. | A burning charge flung a heavy piston up a tall cylinder. Then the air outside pushed it back down, and that fall did the work. |  |
| 27 | `027_o3_why` | o3 | **WHY** | 4–5 | Tại Triển lãm Paris năm 1867, nó giành giải cao nhất. Trong các lần thử ở đó, nó chỉ tốn khoảng một nửa lượng gas của máy Lenoir. | At the Paris Exhibition of 1867, it won the top prize. In tests there, it used about half the gas of Lenoir's engine. |  |
| 28 | `028_o4_how` | o4 | **HOW** | 6 | Nhưng nó vẫn không nén gì trước cả. | But it still squeezed nothing first. |  |
| 29 | `029_o4_why` | o4 | **WHY** | 7–9 | Otto từng thử nén một lần, vào năm 1862. Lần đó thất bại. Giờ ông quay lại với ý tưởng ấy. | Otto had tried compression once, back in 1862. It failed. Now he went back to it. | câu rất ngắn: đọc chậm, rõ, nghỉ sau |

## Otto 1876 · bốn kỳ

| # | File | Cảnh | Người nói | Câu | Tiếng Việt | English | Ghi chú đọc |
|---|---|---|---|---|---|---|---|
| 30 | `030_f1_why` | f1 | **WHY** | 0 | Năm 1876, tại xưởng động cơ Deutz gần Cologne, nhóm của Otto cho chạy động cơ đầu tiên biết nén hỗn hợp trước khi châm lửa. | In 1876, at the Deutz engine works near Cologne, Otto's team ran the first engine to squeeze its charge before lighting it. |  |
| 31 | `031_f1b_why` | f1b | **WHY** | 1 | Nó làm việc theo bốn kỳ, và xe của bạn vẫn dùng đúng bốn kỳ ấy. | It works in four strokes, and your car still uses them. |  |
| 32 | `032_f2_how` | f2 | **HOW** | 2–3 | Kỳ một. Piston trượt xuống khi van nạp mở, và áp suất giảm hút không khí cùng nhiên liệu vào. | Stroke one. The piston slides down with the intake valve open, and the falling pressure draws in air and fuel. | câu rất ngắn: đọc chậm, rõ, nghỉ sau |
| 33 | `033_f3_how` | f3 | **HOW** | 4–5 | Kỳ hai. Cả hai van đóng lại, piston đi lên và dồn hỗn hợp vào một khoảng nhỏ ở đỉnh. | Stroke two. Both valves close and the piston rises, packing that mixture into a small space at the top. | câu rất ngắn: đọc chậm, rõ, nghỉ sau |
| 34 | `034_f3b_how` | f3b | **HOW** | 6–8 | Gần đỉnh, hỗn hợp được châm lửa. Otto dùng một ngọn lửa nhỏ. Ngày nay việc đó do bugi đảm nhận. | Near the top, the mixture is lit. Otto used a small flame. Today a spark plug does it. |  |
| 35 | `035_f4_how` | f4 | **HOW** | 9–10 | Kỳ ba. Khí cháy đẩy mạnh piston đi xuống. | Stroke three. The burning gas drives the piston down hard. | câu rất ngắn: đọc chậm, rõ, nghỉ sau |
| 36 | `036_f4_why` | f4 | **WHY** | 11 | Đây là kỳ duy nhất sinh ra công. | This is the only stroke that makes power. |  |
| 37 | `037_f5_how` | f5 | **HOW** | 12–14 | Kỳ bốn. Van xả mở ra và piston đi lên đẩy khí đã cháy ra ngoài. Rồi chu trình bắt đầu lại. | Stroke four. The exhaust valve opens and the rising piston pushes the burned gas out. Then the cycle starts again. | câu rất ngắn: đọc chậm, rõ, nghỉ sau |
| 38 | `038_f6_how` | f6 | **HOW** | 15 | Cả bốn kỳ ứng với hai vòng quay của trục khuỷu. | All four strokes take two full turns of the crankshaft. |  |
| 39 | `039_f6_why` | f6 | **WHY** | 16 | Điều kiện thứ tư của Beau de Rochas cuối cùng cũng được đánh dấu. | Beau de Rochas's fourth condition finally gets a tick. |  |

## Vì sao nén có lời

| # | File | Cảnh | Người nói | Câu | Tiếng Việt | English | Ghi chú đọc |
|---|---|---|---|---|---|---|---|
| 40 | `040_w1_why` | w1 | **WHY** | 0 | Vậy sao phải tốn công nén hỗn hợp, rồi lại đốt nó đi? | So why spend work squeezing the mixture, only to burn it? | câu hỏi: lên giọng nhẹ ở cuối, nghỉ ~0,5 s sau |
| 41 | `041_w1_how` | w1 | **HOW** | 1 | Vì bạn nhận lại nhiều hơn hẳn. | Because you get far more back. |  |
| 42 | `042_w1b_how` | w1b | **HOW** | 2–3 | Đẩy piston lên ở kỳ nén chỉ tốn một ít năng lượng. Nhưng hỗn hợp đã nén bắt đầu cháy ở áp suất cao hơn nhiều. | Pushing the piston up on the compression stroke costs a little energy. But a squeezed charge starts burning at a much higher pressure. |  |
| 43 | `043_w1c_how` | w1c | **HOW** | 4–5 | Nó còn có nhiều chỗ hơn để giãn nở sau đó, nên đẩy mạnh hơn và lâu hơn. Nói chung, nén càng mạnh thì càng nhiều nhiệt của nhiên liệu biến thành lực đẩy. | It also has more room to expand afterward, so it pushes harder and for longer. In general, the harder you squeeze, the more of the fuel's heat turns into push. |  ⚠ Câu khái quát nén ↔ hiệu suất cần giáo trình |
| 44 | `044_w2_why` | w2 | **WHY** | 6 | Rudolf Diesel đẩy ý tưởng này xa hơn bất kỳ ai. | Rudolf Diesel took this further than anyone. |  |
| 45 | `045_w2_how` | w2 | **HOW** | 7–8 | Động cơ của ông nén không khí mạnh đến mức nó đủ nóng để tự châm cháy nhiên liệu phun vào. Không cần bugi. | His engine squeezes plain air so hard that it gets hot enough to light fuel sprayed into it. No spark at all. | câu rất ngắn: đọc chậm, rõ, nghỉ sau |
| 46 | `046_w3_why` | w3 | **WHY** | 9–10 | Năm 1897, động cơ của ông ở Augsburg biến được hai mươi sáu phần trăm nhiên liệu thành công. Cuối năm đó nó đạt ba mươi, khoảng gấp đôi các động cơ xăng cùng thời. | In 1897, his engine in Augsburg turned twenty-six percent of its fuel into work. Later that year it reached thirty, about twice the gasoline engines of the time. | nhấn con số | nhấn con số |

## Kích nổ

| # | File | Cảnh | Người nói | Câu | Tiếng Việt | English | Ghi chú đọc |
|---|---|---|---|---|---|---|---|
| 47 | `047_k1_why` | k1 | **WHY** | 0–1 | Vậy sao không nén xăng mạnh như Diesel nén không khí? Người ta hay nói xe chạy nhờ những vụ nổ nhỏ. | So why not squeeze gasoline as hard as Diesel squeezed air? People often say a car runs on tiny explosions. | câu hỏi: lên giọng nhẹ ở cuối, nghỉ ~0,5 s sau |
| 48 | `048_k2_how` | k2 | **HOW** | 2–3 | Nó nhanh đến mức trông như nổ thật. Ở ba nghìn vòng mỗi phút, phần lớn hỗn hợp cháy hết trong khoảng hai phần nghìn giây. | It is fast enough to look like one. At three thousand revolutions a minute, most of the charge burns in about two thousandths of a second. | nhấn con số |
| 49 | `049_k2b_how` | k2b | **HOW** | 4 | Nhưng trong một động cơ khỏe, đó vẫn là một mặt lửa, lan ra từ bugi theo một trật tự. | But in a healthy engine it is still a flame front, spreading out from the spark plug in order. |  |
| 50 | `050_k3_how` | k3 | **HOW** | 5–6 | Nếu nén hỗn hợp quá mạnh, một phần sẽ tự bốc cháy trước khi mặt lửa tới. Túi khí đó cháy mất kiểm soát và tạo ra những sóng áp suất dội khắp xi lanh. | Squeeze the mixture too hard, though, and part of it lights itself before the flame arrives. That pocket burns out of control and sends sharp pressure waves around the cylinder. |  |
| 51 | `051_k3b_how` | k3b | **HOW** | 7–8 | Đó mới là vụ nổ thật, và bạn nghe thấy nó thành tiếng gõ. Lâu dần, nó có thể làm bugi quá nhiệt và bào mòn thành buồng đốt. | That is the real explosion, and you hear it as a knock. Over time it can overheat the spark plug and wear away the chamber walls. |  |
| 52 | `052_k4_why` | k4 | **WHY** | 9 | Vì vậy động cơ xăng phải sống chung với một giới hạn về độ nén. | So gasoline engines live with a ceiling on how hard they squeeze. |  |
| 53 | `053_k4_how` | k4 | **HOW** | 10 | Xăng có chỉ số octane cao hơn chống kích nổ tốt hơn. | Fuel with a higher octane number resists knock better. |  |
| 54 | `054_k4b_why` | k4b | **WHY** | 11–12 | Nén mạnh hơn còn một cái giá nữa. Mọi thứ nóng lên. | Squeezing harder has one more cost. Everything gets hotter. | câu rất ngắn: đọc chậm, rõ, nghỉ sau |

## Vì sao máy không chảy

| # | File | Cảnh | Người nói | Câu | Tiếng Việt | English | Ghi chú đọc |
|---|---|---|---|---|---|---|---|
| 55 | `055_e1_why` | e1 | **WHY** | 0–1 | Sức nóng ấy dẫn tới một câu hỏi rất nhiều người tìm kiếm. Vì sao động cơ không chảy ra? | That heat leads to a question people search for a lot. Why doesn't an engine melt? | câu hỏi: lên giọng nhẹ ở cuối, nghỉ ~0,5 s sau |
| 56 | `056_e1b_how` | e1b | **HOW** | 2–3 | Lúc cháy mạnh nhất, khí bên trong động cơ xăng có thể đạt khoảng hai nghìn hai trăm độ C. Tức là khoảng bốn nghìn độ F. | At the peak of the burn, the gas in a gasoline engine reaches about two thousand two hundred degrees Celsius. That is roughly four thousand degrees Fahrenheit. | nhấn con số | nhấn con số |
| 57 | `057_e1c_how` | e1c | **HOW** | 4–5 | Nhôm chảy ở khoảng sáu trăm sáu mươi độ C. Ngay cả sắt cũng chảy ở khoảng một nghìn năm trăm độ. | Aluminum melts at about six hundred sixty Celsius. Even iron melts at around fifteen hundred. | nhấn con số | nhấn con số |
| 58 | `058_e2_how` | e2 | **HOW** | 6 | Lời giải chính là thứ mà Lenoir đã bọc quanh xi lanh của ông từ năm 1860. | The answer is the same thing Lenoir wrapped around his cylinder. |  |
| 59 | `059_e3_how` | e3 | **HOW** | 7 | Một lớp áo chất lỏng chảy vòng quanh các xi lanh, đi lên qua nắp máy, rồi ra két nước phía trước xe, nơi luồng gió thổi qua mang nhiệt đi. | A jacket of liquid flows around the cylinders and up through the head, then out to the radiator, where moving air carries the heat away. |  |
| 60 | `060_e3b_how` | e3b | **HOW** | 8 | Khoảnh khắc nóng nhất chỉ chiếm một phần rất nhỏ của mỗi vòng quay, và nước làm mát liên tục rút nhiệt khỏi thành xi lanh. | The hottest moment lasts only a sliver of each turn, and the coolant keeps drawing heat out of the walls the whole time. |  |
| 61 | `061_e4_why` | e4 | **WHY** | 9 | Nhưng mỗi chút nhiệt nước làm mát mang đi là năng lượng không bao giờ đẩy được piston. | But every bit of heat the coolant carries off is energy that never pushes the piston. |  |
| 62 | `062_e4b_why` | e4b | **WHY** | 10–11 | Đó là điều kiện thứ nhất của Beau de Rochas. Đến tận bây giờ, nó vẫn là điều kiện khó nhất. | That is Beau de Rochas's first condition. It is still the hardest one. |  |

## Ngày nay

| # | File | Cảnh | Người nói | Câu | Tiếng Việt | English | Ghi chú đọc |
|---|---|---|---|---|---|---|---|
| 63 | `063_t1_why` | t1 | **WHY** | 0 | Vậy việc nén đã đưa chúng ta đi xa đến đâu? | So how far has the squeeze taken us? | câu hỏi: lên giọng nhẹ ở cuối, nghỉ ~0,5 s sau |
| 64 | `064_t1_how` | t1 | **HOW** | 1 | Động cơ hai lít của Toyota năm 2018 nén hỗn hợp còn một phần mười ba thể tích ban đầu. | Toyota's two-liter engine from 2018 squeezes its mixture to one thirteenth of its starting volume. | nhấn con số |
| 65 | `065_t1b_how` | t1b | **HOW** | 2–3 | Ở điểm vận hành tốt nhất, nó biến bốn mươi phần trăm năng lượng nhiên liệu thành công. Bản hybrid nén còn một phần mười bốn và đạt bốn mươi mốt. | At its best operating point, it turns forty percent of its fuel's energy into work. The hybrid version squeezes to one fourteenth and reaches forty-one. | nhấn con số | nhấn con số |
| 66 | `066_t2_why` | t2 | **WHY** | 4–5 | Năm 2017, Mercedes cho biết bộ động lực đua Công thức 1 của họ vượt năm mươi phần trăm trên băng thử. Đó là những con số trong điều kiện tốt nhất. | In 2017, Mercedes said its Formula One power unit passed fifty percent on a test bench. Those are best-case numbers. | nhấn con số | câu rất ngắn: đọc chậm, rõ, nghỉ sau |
| 67 | `067_t3_how` | t3 | **HOW** | 6–7 | Trên đường thật, động cơ phải chạy rất lâu ở xa điểm tối ưu. Nó chạy không tải lúc chờ đèn, bơm khí vào ra, và chống lại chính ma sát của mình. | On a real road, an engine spends a lot of time away from its sweet spot. It idles at lights, pumps air in and out, and fights its own friction. |  |
| 68 | `068_t4_why` | t4 | **WHY** | 8–10 | Cộng tất cả lại. Chỉ khoảng mười hai đến ba mươi phần trăm nhiên liệu của một chiếc xe xăng bình thường thực sự đẩy được xe đi. Phần còn lại chủ yếu thoát ra thành nhiệt. | Add it all up. Only about twelve to thirty percent of the fuel in a normal gas car ends up moving it down the road. The rest leaves mostly as heat. | câu rất ngắn: đọc chậm, rõ, nghỉ sau | nhấn con số |

## Đóng khung

| # | File | Cảnh | Người nói | Câu | Tiếng Việt | English | Ghi chú đọc |
|---|---|---|---|---|---|---|---|
| 69 | `069_r1_why` | r1 | **WHY** | 0–1 | Hãy quay lại hai cỗ máy ở ngay đầu video. Nhìn từ bên ngoài, chúng làm đúng cùng một việc. | Go back to the two engines from the start. From the outside, they do the same job. |  |
| 70 | `070_r1_how` | r1 | **HOW** | 2 | Lửa đẩy piston. | Fire pushes a piston. | câu rất ngắn: đọc chậm, rõ, nghỉ sau |
| 71 | `071_r2_how` | r2 | **HOW** | 3–5 | Khác biệt nằm ở bước nén. Lenoir châm lửa hỗn hợp ở đúng áp suất của không khí ngoài trời. Động cơ hiện đại nén nó lại chỉ còn một phần nhỏ thể tích trước đã, sát tới ngưỡng kích nổ. | The difference is the squeeze. Lenoir lit his mixture at the pressure of the open air. A modern engine squeezes it to a fraction of its volume first, right up to the edge of knock. |  |
| 72 | `072_r2b_how` | r2b | **HOW** | 6–7 | Nạp, nén, cháy, xả. Bốn kỳ, ứng với hai vòng trục khuỷu. | Intake, compression, power, exhaust. Four strokes, two turns of the crankshaft. | câu rất ngắn: đọc chậm, rõ, nghỉ sau |
| 73 | `073_r3_why` | r3 | **WHY** | 8–9 | Các kỹ sư đã mất một thế kỷ rưỡi để đuổi theo danh sách của Beau de Rochas. Và đến hôm nay, nhiệt vẫn là nơi phần lớn năng lượng của nhiên liệu đi mất. | Engineers have spent a century and a half chasing Beau de Rochas's list. And heat is still where most of the fuel's energy goes. |  |

## Cầu sang Why

| # | File | Cảnh | Người nói | Câu | Tiếng Việt | English | Ghi chú đọc |
|---|---|---|---|---|---|---|---|
| 74 | `074_x1_why` | x1 | **WHY** | 0 | Nhiệt cũng là nơi động cơ hỏng. | Heat is also where engines break. |  |
| 75 | `075_x1b_how` | x1b | **HOW** | 1 | Có một bộ phận trong xi lanh này chịu phần nặng nhất ở mỗi kỳ, mà hầu hết người lái không bao giờ thấy. | One part of this cylinder takes the worst of it on every stroke, and most drivers never see it. |  ⚠ Chưa chọn bộ phận (phụ thuộc vụ hỏng) |
| 76 | `076_x1b_why` | x1b | **WHY** | 2 | Các nhà điều tra đã lần ra những vụ hỏng bắt đầu từ chính chỗ đó, từng phát hiện một. | Investigators have traced failures that started there, one finding at a time. |  ⚠ Chưa chọn vụ hỏng/báo cáo |
| 77 | `077_x2_why` | x2 | **WHY** | 3–5 | Ở video tiếp theo, chúng ta đi theo một vụ có thật qua báo cáo chính thức của nó. Thứ gì hỏng trước tiên? Và vì sao không ai phát hiện kịp? | In the next video, we follow one real case through its official report. What broke first? And why did nobody catch it in time? | câu hỏi: lên giọng nhẹ ở cuối, nghỉ ~0,5 s sau; câu rất ngắn: đọc chậm, rõ, nghỉ sau | câu hỏi: lên giọng nhẹ ở cuối, nghỉ ~0,5 s sau |
| 78 | `078_x2b_why` | x2b | **WHY** | 6 | Video đó ra mắt vào. | That video comes out on. |  ⚠ THIẾU NGÀY ĐĂNG: câu đang cụt |
| 79 | `079_x3_why` | x3 | **WHY** | 7 | Từ giờ đến đó, nếu động cơ của bạn bắt đầu kêu gõ, bạn sẽ biết mình đang nghe thấy gì. | Until then, if your engine ever starts to knock, you will know what you are hearing. |  |
