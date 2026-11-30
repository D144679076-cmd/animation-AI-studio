// Ô phác thảo cho kịch bản ice_engine. Khung vẽ 600×380. "?" = con số còn [KIỂM].
const V = { pov: 'góc nhìn thứ nhất', side: 'ngang', top: 'từ trên', front: 'chính diện', section: 'cắt lớp', schematic: 'sơ đồ', chart: 'biểu đồ' };
const T = { setting: 'bối cảnh', context: 'ngữ cảnh', detail: 'chi tiết' };
const SEGS = [
 { seg: 'hook', title: '1 · Hook: góc nhìn thứ nhất, gặp cỗ máy 1860', panels: [
  { id: '1.1', view: 'pov', tier: 'setting', sents: '0', who: ["why"], idea: 'GÓC NHÌN THỨ NHẤT từ ghế lái: kính lái, vô lăng, táp-lô. Làn bên kia, xe tải chạy ngược chiều, trên thùng là cỗ máy cũ có bánh đà. WHY ở ghế phụ (mép phải) giơ tay chỉ: "Xe tải kia chở gì vậy?"', purpose: 'Đặt người xem vào ghế lái để thấy cùng lúc với WHY; câu hỏi "chở gì vậy?" là câu hỏi của chính người xem.', draw(g) {
    path(g, 'M300 40 L20 230 M300 40 L580 230', 2, GREY); line(g, 300, 40, 300, 230, 2, GREY);             // đường dẫn về điểm tụ
    for (let k = 0; k < 4; k++) { const y = 60 + k * 45; line(g, 300 + (y - 40) * .05, y, 300 + (y - 40) * .12, y + 20, 3, GREY); }
    truck(g, 150, 150, 0.32); lenoir(g, 175, 122, 0.12); txt(g, 190, 100, '1860?', 16);                 // xe tải nhỏ dần về điểm tụ, làn trái
    path(g, 'M0 230 Q300 200 600 230 L600 380 L0 380 Z', 3); txt(g, 300, 260, 'táp-lô', 16, 'middle', GREY);  // táp-lô
    circ(g, 170, 330, 70, 4); circ(g, 170, 330, 14, 3);                                                // vô lăng
    path(g, 'M0 0 L60 0 L20 230 L0 230 Z M600 0 L540 0 L580 230 L600 230 Z', 3);                        // cột A
    robotWhy(g, 560, 380, 150); arrow(g, 520, 250, 230, 140, 3, PEN, '8 6'); bubble(g, 330, 330, 'chở gì vậy?'); } },
  { id: '1.2', view: 'pov', tier: 'context', sents: '1', who: ["how"], idea: 'Xe tải lướt qua sát cửa sổ trái (vận tốc tương đối = tổng hai tốc độ, vệt mờ). Thấy rõ bánh đà gang và biển "1860". HOW ngồi trên táp-lô, xoay mặt đồng hồ về phía người xem.', purpose: 'Trả lời ngay "cái gì" bằng một con số năm, giữ tò mò cho phần "nó làm được gì".', draw(g) {
    rect(g, 10, 30, 330, 210, 3); lenoir(g, 40, 120, 0.7); rect(g, 230, 60, 80, 34, 2.5); txt(g, 270, 84, '1860', 22, 'middle', PEN, 700);
    motionLines(g, 360, 90, 4, -1); motionLines(g, 360, 170, 4, -1); txt(g, 180, 270, 'cửa sổ trái', 16, 'middle', GREY);
    path(g, 'M340 240 Q470 215 600 240 L600 380 L340 380 Z', 3); robotHow(g, 470, 330, 90); gauge(g, 470, 205, 30, '', null); } },
  { id: '1.3', view: 'pov', tier: 'context', sents: '1', who: ["how"], idea: 'Trái: gương chiếu hậu thấy xe tải đi xa. Phải (ô nhỏ "nhìn từ trên"): xe quay đầu theo CUNG TRÒN bán kính ≥ 4 m, rồi bám theo ở khoảng cách an toàn; đèn phanh xe tải đỏ thì xe mình giảm tốc.', purpose: 'Cầu nối hành động: đuổi theo câu trả lời. Chuyển động đúng vật lý: quay theo cung, không xoay tại chỗ, có chống va chạm.', draw(g) {
    rect(g, 30, 60, 220, 90, 4); rect(g, 40, 70, 200, 70, 2); truck(g, 110, 128, 0.18); txt(g, 140, 180, 'gương chiếu hậu', 18);
    rect(g, 300, 30, 280, 330, 2.5); line(g, 300, 200, 580, 200, 2, GREY); txt(g, 440, 350, 'nhìn từ trên', 16, 'middle', GREY);
    path(g, 'M500 290 A70 70 0 0 0 500 150', 3); arrow(g, 500, 150, 470, 150, 3); rect(g, 340, 128, 80, 40, 2.5); txt(g, 380, 153, 'xe tải', 16);
    rect(g, 425, 135, 6, 26, 0, HOT); line(g, 432, 120, 470, 120, 2, GREY); line(g, 432, 115, 432, 125, 2, GREY); line(g, 470, 115, 470, 125, 2, GREY); txt(g, 452, 108, '≥ 2 s', 16);
    txt(g, 540, 230, 'R ≥ 4 m', 16); } },
  { id: '1.4', view: 'side', tier: 'setting', sents: '2', who: ["how"], idea: 'Gian triển lãm: cỗ máy 1860 đang chạy (bánh đà quay). HOW đứng cạnh, mặt đồng hồ chỉ "?" (4%, còn kiểm). Bên phải một khối máy Toyota 2018 trên bệ, nhãn 40%.', purpose: 'Đặt bài toán bằng so sánh: cùng loại máy mà 4% với 40% (mở vòng 4% → 40%).', draw(g) {
    path(g, 'M20 60 h560 M40 60 v280 M560 60 v280', 2.5); rect(g, 60, 230, 260, 24, 2.5); lenoir(g, 80, 150, 0.55);
    for (let i = 0; i < 3; i++) path(g, `M${255 + i * 10} 140 a30 30 0 0 1 20 20`, 2, GREY);
    robotHow(g, 250, 340, 70); gauge(g, 170, 310, 34, '?', 0.04);
    rect(g, 400, 230, 150, 24, 2.5); block4(g, 410, 150, 0.6); gauge(g, 475, 310, 34, '40%', 0.4); txt(g, 475, 120, 'Toyota 2018', 18); } },
  { id: '1.5', view: 'side', tier: 'setting', sents: '3', who: ["why"], idea: 'WHY quay sang HOW, bong bóng thoại: "Nó hoạt động thế nào?" Cỗ máy vẫn chạy phía sau.', purpose: 'Câu hỏi dẫn thẳng sang phần 2 (xi lanh hôm nay).', draw(g) {
    rect(g, 330, 230, 240, 24, 2.5); lenoir(g, 345, 160, 0.45); robotWhy(g, 150, 340, 170); robotHow(g, 270, 340, 80); bubble(g, 110, 110, 'hoạt động thế nào?'); } },
  { id: '1.6', view: 'section', tier: 'detail', sents: '4–6', who: ["how", "why"], idea: 'Hai xi lanh cắt lớp (1860 và hôm nay), chớp cháy đẩy piston ở cả hai. WHY: "điều gì đã thay đổi?" Dấu hỏi lớn trên bước nén: "bước ngược đời".', purpose: 'Cho thấy nguyên lý giống nhau để câu hỏi dồn vào một chỗ (mở vòng, khép ở 7.1).', draw(g) {
    cyl(g, 170, 90, 0.8, 0.45, { mix: 'burn', arrow: 'down', crank: false }); cyl(g, 420, 90, 0.8, 0.45, { mix: 'burn', arrow: 'down', crank: false });
    txt(g, 300, 60, '?', 70, 'middle', PEN, 700); txt(g, 300, 100, 'bước nén', 18); txt(g, 170, 360, '1860', 22); txt(g, 420, 360, 'hôm nay', 22); } } ] },
 { seg: 'now_cylinder', title: '2 · Xi lanh hôm nay, tua lại', panels: [
  { id: '2.1', view: 'side', tier: 'context', sents: '0–1', who: ["how"], idea: 'Xe mở nắp capo, HOW đứng cạnh chỉ vào khoang máy; vòng phóng to vào hàng xi lanh.', purpose: 'Đặt người xem vào chỗ quen thuộc là nắp capo xe mình, trước khi đi vào bên trong.', draw: g => {
    car(g, 30, 300, 1, true); circ(g, 475, 140, 100, 2.5); for (let i = 0; i < 4; i++) rect(g, 400 + i * 40, 95, 30, 85, 2); line(g, 285, 215, 378, 175, 2, GREY); robotHow(g, 330, 330, 100, 'point'); } },
  { id: '2.2', view: 'section', tier: 'detail', sents: '2–3', who: ["how"], idea: 'Xi lanh cắt lớp (KHUNG CỐ ĐỊNH), chớp cháy quét kín khoảng trống ngay phía trên piston. Chữ: "đốt TRONG".', purpose: 'Định nghĩa "đốt trong" bằng hình (lửa nằm ngay trong xi lanh) và dựng khung cố định sẽ dùng cho mọi đời máy.', draw: g => {
    cyl(g, 300, 70, 1, 0.35, { mix: 'burn' }); txt(g, 440, 60, 'đốt TRONG', 26, 'start'); arrow(g, 460, 72, 345, 105, 2.5); } },
  { id: '2.3', view: 'schematic', tier: 'context', sents: '4–5', who: ["how"], idea: 'Trái: máy hơi nước, lò đốt nằm riêng. Phải: lửa và cú đẩy ở chung một chỗ.', purpose: 'Cho chữ "trong" một điểm so sánh: đặt cạnh máy hơi nước đốt ở lò riêng.', draw: g => {
    steam(g, 40, 140, 1); txt(g, 140, 90, 'máy hơi nước', 22); line(g, 300, 40, 300, 360, 1.5, GREY);
    cyl(g, 450, 90, 0.7, 0.4, { mix: 'burn', crank: false }); txt(g, 450, 60, 'đốt trong', 22); } },
  { id: '2.4', view: 'section', tier: 'detail', sents: '6–9', who: ["how", "why"], idea: 'Piston xuống → tay biên → trục khuỷu quay. Bộ đếm năm chạy lùi 2018 → 1860, hình biến thành máy Lenoir.', purpose: 'Cho thấy cú đẩy thành chuyển động quay, rồi tua ngược về 1860 để sang Bản 1 mà không cắt cứng.', draw: g => {
    cyl(g, 200, 40, 0.9, 0.6, { mix: 'burn', arrow: 'down', crankAng: 2 });
    path(g, 'M150 330 a40 20 0 1 0 100 0', 2.5); arrow(g, 248, 332, 252, 322);
    year(g, 560, 70, '1860', '2018 →'); arrow(g, 540, 110, 420, 110, 3, PEN, '8 6'); txt(g, 480, 150, 'tua lại', 24); } } ] },
 { seg: 'lenoir', title: '3 · Lenoir 1860', panels: [
  { id: '3.1', view: 'side', tier: 'setting', sents: '0–1', who: ["why"], idea: 'Phố Paris 1860, đèn khí trên phố, xưởng có máy Lenoir trong cửa; WHY đứng trên phố, bộ đếm năm ở ngực chỉ 1860.', purpose: 'Cho biết đang ở đâu, năm nào, và rằng khí đốt khi đó là thứ quen trên phố, nên việc Lenoir dùng khí than là tự nhiên.', draw: g => {
    line(g, 20, 330, 580, 330, 2, GREY); rect(g, 260, 120, 260, 210, 3); rect(g, 300, 190, 180, 140, 2); lenoir(g, 310, 250, 0.42);
    for (const x of [80, 190]) { line(g, x, 330, x, 150, 3); rect(g, x - 14, 120, 28, 30, 2.5); dot(g, x, 135, 'hot'); }
    year(g, 580, 60, '1860'); txt(g, 390, 105, 'Paris', 24); robotWhy(g, 555, 330, 120); } },
  { id: '3.2', view: 'section', tier: 'detail', sents: '2–7', who: ["how"], idea: 'Máy Lenoir cắt lớp nằm ngang: van trượt cho gas + không khí vào, tia lửa, khí cháy đẩy piston, rồi lặp ở phía bên kia. Nhãn "không nén".', purpose: 'Chỉ ra thứ còn thiếu (không nén), để cái "nhưng" ở đoạn 4 có chỗ bám.', draw: g => {
    rect(g, 80, 120, 300, 130, 3); rect(g, 200, 135, 50, 100, 3); hatch(g, 200, 135, 50, 100); line(g, 250, 185, 520, 185, 4);
    dots(g, 90, 130, 100, 110, 16); arrow(g, 130, 60, 130, 118); txt(g, 130, 50, 'gas + khí', 20);
    path(g, 'M150 175 l-8 14 l10 -2 l-6 14', 2.5, HOT); arrow(g, 210, 290, 260, 290); arrow(g, 300, 310, 250, 310); txt(g, 230, 345, 'đẩy hai phía', 20);
    txt(g, 450, 120, 'không nén', 26, 'middle', PEN, 700); } },
  { id: '3.3', view: 'side', tier: 'setting', sents: '8', who: ["why"], idea: 'Hai hình nhỏ: máy bơm nước và máy in chạy bằng máy Lenoir.', purpose: 'Cho thấy máy có ích thật nên người ta vẫn mua; giữ công bằng với đời máy đầu, không chế giễu.', draw: g => {
    rect(g, 60, 130, 180, 150, 3); path(g, 'M100 280 v-60 h40 v60', 2.5); path(g, 'M150 200 q20 -40 40 0 q20 40 40 0', 2.5, COOL); txt(g, 150, 320, 'bơm nước', 22);
    rect(g, 340, 150, 200, 130, 3); for (let i = 0; i < 4; i++) line(g, 360, 180 + i * 22, 520, 180 + i * 22, 2, GREY); txt(g, 440, 320, 'máy in', 22); } },
  { id: '3.4', view: 'section', tier: 'detail', sents: '9–11', who: ["how", "why"], idea: 'Áo nước quanh xi lanh được tô (chấm lạnh) và giữ một nhịp: "nhớ lớp áo này". Đồng hồ hiệu suất xuất hiện góc phải, kim ở "?". Can gas cạn.', purpose: 'Cài chi tiết áo nước (trả ở 9.3), mở đồng hồ hiệu suất sẽ theo suốt video, và chốt nhược điểm tốn gas.', draw: g => {
    rect(g, 70, 110, 300, 130, 3); rect(g, 50, 90, 340, 170, 2.5); dot(g, 58, 100, 'cool'); txt(g, 220, 290, 'nhớ lớp áo này', 24);
    gauge(g, 500, 310, 50, '?', null); rect(g, 455, 110, 70, 90, 3); line(g, 455, 180, 525, 180, 2); txt(g, 490, 230, 'gas', 20); } } ] },
 { seg: 'beau_de_rochas', title: '4 · Beau de Rochas 1862 (nhưng)', panels: [
  { id: '4.1', view: 'side', tier: 'setting', sents: '0–1', who: ["why"], idea: 'Bàn giấy, người viết bản đăng ký sáng chế 1862. Bộ đếm năm 1860 → 1862.', purpose: 'Đánh dấu nhịp "nhưng": lần này bước tiến đến từ một người ngồi bàn giấy chẩn đoán, không phải từ một cỗ máy mới.', draw: g => {
    rect(g, 140, 230, 320, 20, 3); line(g, 170, 250, 170, 340); line(g, 430, 250, 430, 340); person(g, 110, 340, 150); doc(g, 260, 120, 0.7); year(g, 580, 60, '1862'); } },
  { id: '4.2', view: 'schematic', tier: 'context', sents: '2–6', who: ["how"], idea: 'BẢNG 4 ĐIỀU KIỆN hiện ra, bốn ô trống. Ô 4 gắn dấu chấm than cạnh máy Lenoir thu nhỏ.', purpose: 'Đưa vào sợi chỉ xuyên suốt video là bảng bốn điều kiện, và chỉ ra máy Lenoir trượt ở ô 4.', draw: g => {
    checklist(g, 60, 90, [0, 0, 0, 3], 1.15); lenoir(g, 370, 200, 0.5); arrow(g, 360, 240, 330, 270, 2.5, HOT); } },
  { id: '4.3', view: 'section', tier: 'detail', sents: '7–9', who: ["why", "how"], idea: 'Lời giải: mũi tên ép dồn hỗn hợp lại trước tia lửa. Phác bốn kỳ trên giấy.', purpose: 'Đặt tên cho "bước ngược đời" ở hook: nén trước khi đốt.', draw: g => {
    cyl(g, 180, 80, 0.9, 0.1, { mix: 'packed', arrow: 'up', crank: false }); txt(g, 330, 330, 'nén trước khi đốt', 22);
    doc(g, 380, 100, 0.8); for (let i = 0; i < 4; i++) rect(g, 395 + i * 26, 160, 20, 40, 1.5); } },
  { id: '4.4', view: 'schematic', tier: 'context', sents: '10–12', who: ["why"], idea: 'Bản đăng ký đóng dấu; cờ lê bị gạch: không chế tạo. Bảng thu vào góc trái trên. Cảnh nối: bóng một người cạnh cỗ máy cao.', purpose: 'Tạo hồi hộp: ý đúng mà chưa ai làm; gài người sẽ làm cho đoạn sau.', draw: g => {
    doc(g, 60, 90, 0.9); circ(g, 150, 200, 30, 2.5); path(g, 'M290 200 l70 -70', 5); line(g, 280, 120, 380, 220, 3, HOT); line(g, 380, 120, 280, 220, 3, HOT);
    person(g, 480, 340, 110); rect(g, 520, 60, 40, 280, 2.5, 'none', GREY); txt(g, 480, 50, 'người khác…', 20); } } ] },
 { seg: 'otto_langen', title: '5 · Otto–Langen 1867 (vẫn chưa nén)', panels: [
  { id: '5.1', view: 'side', tier: 'setting', sents: '0–1', who: ["why"], idea: 'Cologne: Otto, cựu người bán hàng, cạnh bản sao máy Lenoir; Langen bắt tay.', purpose: 'Giới thiệu Otto là người ngoài nghề, bắt đầu từ việc sao chép máy Lenoir, để nối mạch với đoạn 3.', draw: g => {
    person(g, 120, 330, 140); rect(g, 140, 280, 40, 30, 2.5); person(g, 260, 330, 140); lenoir(g, 330, 250, 0.6); txt(g, 300, 60, 'Cologne', 26); } },
  { id: '5.2', view: 'side', tier: 'context', sents: '2–3', who: ["how"], idea: 'KHUNG CỐ ĐỊNH dựng đứng thành xi lanh cao hơn người: chớp cháy dưới piston hất nó lên; không khí bên ngoài ép xuống, cú rơi sinh công.', purpose: 'Cho thấy một hướng khác hẳn (dùng áp suất không khí) chạy được mà vẫn không nén, nên câu hỏi vẫn treo.', draw: g => {
    rect(g, 260, 30, 80, 320, 3); rect(g, 266, 70, 68, 30, 3); hatch(g, 266, 70, 68, 30); arrow(g, 300, 160, 300, 110); flash(g, 266, 170, 68, 80);
    for (const x of [230, 370]) arrow(g, x, 20, x, 70, 2.5); txt(g, 400, 120, 'không khí', 20, 'start'); txt(g, 400, 146, 'ép xuống', 20, 'start'); person(g, 170, 350, 120); } },
  { id: '5.3', view: 'side', tier: 'setting', sents: '4–5', who: ["why"], idea: 'Triển lãm Paris 1867, huy chương. Hai can gas: Lenoir một can, Otto–Langen nửa can.', purpose: 'Chứng minh hướng đó hơn máy Lenoir bằng một so sánh nhìn là thấy (nửa can gas), không cần số phần trăm.', draw: g => {
    circ(g, 120, 140, 50, 3); txt(g, 120, 150, '1867', 24); path(g, 'M95 185 l-15 60 M145 185 l15 60', 3);
    rect(g, 300, 150, 80, 140, 3); dots(g, 305, 160, 70, 125, 30); txt(g, 340, 320, 'Lenoir', 20);
    rect(g, 440, 150, 80, 140, 3); dots(g, 445, 220, 70, 65, 15); line(g, 440, 220, 520, 220, 2); txt(g, 480, 320, 'Otto–Langen', 20); } },
  { id: '5.4', view: 'schematic', tier: 'context', sents: '6–9', who: ["how", "why"], idea: 'Bảng góc: ô 4 vẫn trống. Ghi chú "1862 ✗". Mũi tên vòng ngược về ý "nén".', purpose: 'Đóng nhịp "vẫn chưa nén": ô 4 vẫn trống, Otto quay lại ý nén, tạo lý do cho đoạn 6.', draw: g => {
    checklist(g, 40, 90, [0, 0, 0, 3], 1.1); txt(g, 420, 140, '1862 ✗', 30, 'middle', HOT); path(g, 'M520 260 q-80 80 -160 0', 3); arrow(g, 365, 262, 355, 250); txt(g, 440, 330, 'quay lại: nén', 22); } } ] },
 { seg: 'four_strokes', title: '6 · Otto 1876: bốn kỳ (vì vậy)', panels: [
  { id: '6.1', view: 'side', tier: 'setting', sents: '0–1', who: ["why"], idea: 'Xưởng Deutz gần Cologne 1876; máy Otto–Langen biến hình thành máy Otto nằm ngang trong cùng khung.', purpose: 'Mốc 1876 và nơi chốn; cho người xem biết đây là tổ tiên trực tiếp của máy trong xe họ.', draw: g => {
    rect(g, 40, 120, 520, 220, 3); path(g, 'M40 120 l60 -60 h400 l60 60', 3); lenoir(g, 90, 230, 0.6); year(g, 580, 40, '1876'); txt(g, 300, 100, 'Deutz', 24); car(g, 390, 320, 0.5); arrow(g, 330, 270, 385, 290, 2.5, PEN, '6 5'); txt(g, 455, 250, 'xe bạn', 20); } },
  { id: '6.2', view: 'section', tier: 'detail', sents: '2–8', who: ["how"], idea: 'Kỳ 1 nạp (van nạp mở, piston xuống, hỗn hợp vào) | Kỳ 2 nén (hai van đóng, piston lên, dồn ở đỉnh; gần đỉnh thì châm lửa: ngọn lửa nhỏ năm 1876, bugi ngày nay).', purpose: 'Dạy hai kỳ đầu, nhấn kỳ nén là bước Beau de Rochas đề ra; cài ngọn lửa và bugi để nối 1876 với ngày nay.', draw: g => {
    cyl(g, 160, 70, 0.8, 0.85, { vin: 'open', mix: 'sparse', arrow: 'down' }); arrow(g, 110, 20, 136, 60); txt(g, 160, 365, 'kỳ 1 · nạp', 22);
    cyl(g, 430, 70, 0.8, 0.05, { mix: 'packed', arrow: 'up', sparkOn: true }); txt(g, 430, 365, 'kỳ 2 · nén', 22); txt(g, 560, 30, '1876: ngọn lửa', 17, 'end'); txt(g, 560, 52, 'nay: bugi', 17, 'end'); } },
  { id: '6.3', view: 'section', tier: 'detail', sents: '9–14', who: ["how", "why"], idea: 'Kỳ 3 cháy (lửa đẩy piston xuống mạnh, kỳ duy nhất sinh công) | Kỳ 4 xả (van xả mở, piston lên đẩy khí ra).', purpose: 'Dạy hai kỳ sau và chốt rằng chỉ một kỳ sinh công, để thấy ba kỳ kia là chi phí.', draw: g => {
    cyl(g, 160, 70, 0.8, 0.8, { mix: 'burn', arrow: 'down' }); txt(g, 160, 365, 'kỳ 3 · cháy', 22); txt(g, 60, 40, 'SINH CÔNG', 20, 'start', HOT);
    cyl(g, 430, 70, 0.8, 0.1, { vout: 'open', mix: 'exhaust', arrow: 'up' }); arrow(g, 455, 60, 490, 20, 2.5, GREY); txt(g, 430, 365, 'kỳ 4 · xả', 22); } },
  { id: '6.4', view: 'schematic', tier: 'context', sents: '15–16', who: ["how", "why"], idea: 'Trục khuỷu đếm hai vòng cho bốn kỳ. Bảng: ô 4 được tích.', purpose: 'Chốt nhịp "vì vậy": bốn kỳ ứng với hai vòng; tích ô 4, khép vòng mở ở đoạn 4.', draw: g => {
    circ(g, 140, 190, 70, 3); path(g, 'M140 110 a80 80 0 1 1 -2 0', 2.5); arrow(g, 138, 110, 146, 110); txt(g, 140, 200, '× 2 vòng', 26);
    checklist(g, 300, 100, [0, 0, 0, 1], 1.1); } } ] },
 { seg: 'why_squeeze', title: '7 · Vì sao nén có lời · Diesel 1897', panels: [
  { id: '7.1', view: 'chart', tier: 'detail', sents: '0–5', who: ["why", "how"], idea: 'Biểu đồ áp suất – thể tích: vòng nén thấp nhỏ, vòng nén cao lớn hơn. Mũi tên nhỏ "tốn" ở kỳ nén, mũi tên lớn "được" ở kỳ cháy. Câu khái quát (câu 5) còn [KIỂM] nên ghi "?".', purpose: 'Khép vòng "bước ngược đời" của hook: tốn ít công khi nén, được nhiều khi cháy.', draw: g => {
    line(g, 60, 330, 560, 330); line(g, 60, 330, 60, 30); txt(g, 560, 360, 'thể tích', 20, 'end'); txt(g, 70, 30, 'áp suất', 20, 'start');
    path(g, 'M120 300 Q300 280 500 310 L500 250 Q300 200 160 150 Z', 2.5, GREY); path(g, 'M100 310 Q300 290 500 315 L500 230 Q250 150 110 50 Z', 3);
    arrow(g, 420, 300, 330, 290, 2.5); txt(g, 380, 280, 'tốn', 20); arrow(g, 140, 80, 300, 180, 4, HOT); txt(g, 270, 130, 'được', 24, 'middle', HOT); txt(g, 520, 80, '?', 40, 'middle', PEN, 700); } },
  { id: '7.2', view: 'side', tier: 'setting', sents: '6–8', who: ["why", "how"], idea: 'Augsburg: máy Diesel cao khoảng ba mét đứng cạnh người và HOW (để thấy quy mô). Nhãn "không bugi": nén không khí đến mức tự châm nhiên liệu.', purpose: 'Đẩy ý tưởng nén tới cực (không cần bugi); cỗ máy cao cạnh người cho thấy đây là việc lớn.', draw: g => {
    rect(g, 260, 30, 110, 300, 3); path(g, 'M240 330 h150', 3); circ(g, 430, 260, 60, 3); person(g, 170, 330, 110); robotHow(g, 95, 330, 100); txt(g, 470, 80, 'không bugi', 24, 'start'); line(g, 230, 30, 230, 330, 1.5, GREY); txt(g, 220, 180, '3 m', 20, 'end'); year(g, 580, 340, '1897'); } },
  { id: '7.3', view: 'schematic', tier: 'detail', sents: '9–10', who: ["why"], idea: 'Đồng hồ hiệu suất: kim từ "?" lên 26%, rồi 30%; cạnh đó máy xăng cùng thời bằng khoảng một nửa.', purpose: 'Cho kết quả đo được của việc nén mạnh hơn: kim đồng hồ nhích lên, gấp đôi máy xăng cùng thời.', draw: g => {
    gauge(g, 200, 250, 110, '26% → 30%', 0.3); gauge(g, 450, 250, 70, '× ½', 0.15); txt(g, 450, 320, 'máy xăng cùng thời', 18); } } ] },
 { seg: 'knock', title: '8 · Kích nổ (nhưng)', panels: [
  { id: '8.1', view: 'top', tier: 'detail', sents: '0–4', who: ["why", "how"], idea: 'Buồng đốt nhìn từ trên (ghi "nhìn từ trên"): các vòng mặt lửa lan cực nhanh từ bugi ra kín buồng, đồng hồ bấm giờ "≈ 2 ms". Chữ "BÙM?" để ngỏ: nhanh như nổ, nhưng vẫn là một mặt lửa có trật tự.', purpose: 'Giữ đúng cảm giác "nhanh như nổ" (khoảng 2 ms) mà vẫn cho thấy cháy bình thường là một mặt lửa có trật tự, để ô sau phân biệt được nổ thật.', draw: g => {
    circ(g, 300, 200, 150, 3); circ(g, 300, 200, 8, 0, PEN); for (const r of [40, 80, 120]) circ(g, 300, 200, r, 2, 'none', HOT);
    txt(g, 100, 70, 'BÙM?', 36, 'middle', PEN, 700); circ(g, 520, 80, 34, 3); line(g, 520, 80, 520, 56, 3); line(g, 520, 80, 538, 88, 3); txt(g, 520, 140, '≈ 2 ms', 24, 'middle', HOT, 700); txt(g, 500, 360, 'nhìn từ trên', 18); } },
  { id: '8.2', view: 'top', tier: 'detail', sents: '5–8', who: ["how"], idea: 'Nén quá: một túi ở mép tự bùng trước khi mặt lửa tới (đây mới là vụ nổ thật); sóng áp suất dội; dấu "cốc cốc"; bugi quá nhiệt, thành bị mòn.', purpose: 'Cho thấy nổ thật là bệnh và nghe được, tức lý do không thể nén xăng mãi.', draw: g => {
    circ(g, 300, 200, 150, 3); circ(g, 300, 200, 8, 0, PEN); circ(g, 300, 200, 70, 2, 'none', HOT);
    circ(g, 410, 120, 22, 0, HOT); for (const r of [40, 60, 80]) path(g, `M${410 - r} ${120 + r * 0.3} a${r} ${r} 0 0 1 ${r * 1.4} ${-r * 0.7}`, 2);
    txt(g, 520, 60, 'cốc cốc', 26); } },
  { id: '8.3', view: 'chart', tier: 'context', sents: '9–12', who: ["why", "how"], idea: 'Cột "độ nén" chạm vạch trần đỏ. Vòi xăng ghi "octane cao: chống kích nổ tốt hơn" (không vẽ vạch nâng lên vì lời không nói). Cuối ô: các đường nhiệt lan ra mép khung, nối sang đoạn 9.', purpose: 'Chốt giới hạn của Bản 2 (trần độ nén) và chuyển sang cái giá tiếp theo: nhiệt.', draw: g => {
    rect(g, 120, 140, 80, 200, 3); hatch(g, 120, 140, 80, 200); line(g, 80, 130, 260, 130, 4, HOT); txt(g, 160, 365, 'độ nén', 20);
    rect(g, 320, 180, 60, 120, 3); path(g, 'M380 200 q40 0 40 40 v40', 3); txt(g, 350, 330, 'octane cao', 20); txt(g, 350, 356, 'chống kích nổ', 18);
    for (let i = 0; i < 3; i++) path(g, `M${480 + i * 30} 300 q10 -20 0 -40 q-10 -20 0 -40`, 2.5, HOT); } } ] },
 { seg: 'heat', title: '9 · Vì sao máy không chảy (ngày nay)', panels: [
  { id: '9.1', view: 'chart', tier: 'detail', sents: '0–5', who: ["why", "how"], idea: 'Thang nhiệt độ dọc: khí cháy ~2.200 °C ở đỉnh; sắt chảy ~1.500; nhôm chảy ~660.', purpose: 'Đặt câu hỏi lạ bằng hình: lửa nóng hơn điểm chảy của kim loại làm máy, vậy sao máy không chảy?', draw: g => {
    thermo(g, 120, 40, 250); for (const [y, l] of [[60, 'khí cháy ~2.200 °C'], [150, 'sắt chảy ~1.500'], [250, 'nhôm chảy ~660']]) { line(g, 160, y, 200, y, 3); txt(g, 210, y + 8, l, 24, 'start'); } } },
  { id: '9.2', view: 'side', tier: 'context', sents: '6–8', who: ["how"], idea: 'Lùi ra cả khoang máy (ngữ cảnh): nước làm mát chạy quanh xi lanh, lên nắp máy, ra két nước phía trước, quạt thổi gió.', purpose: 'Trả lời bằng ngữ cảnh: hệ làm mát chạy khắp khoang máy, người xem nhận ra két nước trong xe mình.', draw: g => {
    rect(g, 280, 120, 160, 160, 3); for (let i = 0; i < 3; i++) rect(g, 300 + i * 45, 150, 30, 100, 2);
    rect(g, 60, 110, 40, 180, 3); for (let i = 0; i < 8; i++) line(g, 60, 125 + i * 20, 100, 125 + i * 20, 1.5, GREY);
    path(g, 'M440 200 h40 v-120 h-400 v30', 3, COOL); path(g, 'M100 270 h80 v-30 h100', 3, COOL); arrow(g, 180, 80, 120, 80, 2.5, COOL);
    for (let i = 0; i < 3; i++) arrow(g, 20, 150 + i * 40, 55, 150 + i * 40, 2.5, GREY); txt(g, 80, 330, 'két nước', 20); } },
  { id: '9.3', view: 'section', tier: 'detail', sents: '6', who: ["how"], idea: 'Trả chi tiết đã cài: áo nước máy Lenoir 1860 đặt cạnh áo nước hiện đại.', purpose: 'Trả chi tiết đã cài ở 3.4: áo nước từ 1860 vẫn còn, nối phần đầu với phần giữa video.', draw: g => {
    rect(g, 40, 140, 220, 90, 3); rect(g, 25, 125, 250, 120, 2.5); dot(g, 32, 132, 'cool'); txt(g, 150, 290, '1860', 24);
    cyl(g, 440, 70, 0.75, 0.4, { jacket: true, crank: false }); txt(g, 440, 345, 'nay', 24); } },
  { id: '9.4', view: 'schematic', tier: 'context', sents: '9–11', who: ["why"], idea: 'Mũi tên nhiệt rời máy = năng lượng không đẩy được piston. Bảng: ô 1 nhấp nháy, vẫn trống.', purpose: 'Lật mặt trái: làm mát cứu máy nhưng vứt năng lượng đi; ô 1 của bảng vẫn là bài toán mở.', draw: g => {
    cyl(g, 140, 70, 0.75, 0.5, { mix: 'burn', jacket: true, crank: false }); for (let i = 0; i < 3; i++) arrow(g, 230, 120 + i * 50, 300, 120 + i * 50, 3, HOT);
    checklist(g, 330, 100, [3, 0, 0, 1], 1.05); } } ] },
 { seg: 'today', title: '10 · 40%, 50% và 12–30% (ngày nay)', panels: [
  { id: '10.1', view: 'side', tier: 'context', sents: '0–3', who: ["why", "how"], idea: 'Động cơ Toyota hai lít; nhãn "nén 13 : 1", "hybrid 14 : 1"; đồng hồ 40% / 41%.', purpose: 'Khép vòng 4% → 40% bằng một động cơ thật có tỉ số nén cụ thể: việc nén vẫn là chìa khoá đến nay.', draw: g => {
    block4(g, 60, 140, 1); txt(g, 170, 110, 'Toyota 2018', 22); txt(g, 360, 150, 'nén 13 : 1', 24, 'start'); txt(g, 360, 190, 'hybrid 14 : 1', 24, 'start'); gauge(g, 450, 320, 60, '40% / 41%', 0.4); } },
  { id: '10.2', view: 'side', tier: 'context', sents: '4–5', who: ["why"], idea: 'Băng thử: khối máy F1 gắn trên bệ thử; đồng hồ vượt 50%. Ghi "băng thử, điều kiện tốt nhất".', purpose: 'Cho mức cao nhất hiện nay và nhấn "điều kiện tốt nhất", chuẩn bị cho cú hạ ở ô sau.', draw: g => {
    rect(g, 80, 260, 300, 30, 3); rect(g, 140, 170, 160, 90, 3); line(g, 300, 215, 380, 215, 4); rect(g, 380, 190, 60, 50, 3); gauge(g, 500, 140, 60, '> 50%', 0.5); txt(g, 230, 330, 'băng thử', 22); txt(g, 230, 358, 'điều kiện tốt nhất', 20); } },
  { id: '10.3', view: 'chart', tier: 'context', sents: '6–10', who: ["how", "why"], idea: 'Thang ngang: ? (1860) → 26% → 40% → 50%; dải xám riêng 12–30% "trên đường". Xe chờ đèn, mũi tên rò: không tải, bơm khí, ma sát, nhiệt.', purpose: 'Đưa người xem về xe mình: trên đường chỉ còn 12–30%, và năng lượng hao ở những đâu.', draw: g => {
    scale(g, 40, 120, 520, [[4, '?'], [26, '26%'], [40, '40%'], [50, '50%']]); rect(g, 40 + 520 * 12 / 60, 145, 520 * 18 / 60, 22, 0, '#bbb'); txt(g, 40 + 520 * 21 / 60, 192, 'trên đường 12–30%', 20);
    car(g, 60, 340, 0.7); rect(g, 280, 230, 26, 70, 2.5); circ(g, 293, 246, 7, 0, HOT); for (let i = 0; i < 4; i++) arrow(g, 120 + i * 30, 270, 110 + i * 40, 225, 2, GREY); txt(g, 470, 240, 'không tải', 18, 'start'); txt(g, 470, 264, 'bơm khí', 18, 'start'); txt(g, 470, 288, 'ma sát', 18, 'start'); txt(g, 470, 312, 'nhiệt', 18, 'start', HOT); } } ] },
 { seg: 'recap', title: '11 · Đóng khung', panels: [
  { id: '11.1', view: 'side', tier: 'setting', sents: '0–2', who: ["why", "how"], idea: 'Quay lại gian triển lãm của ô 1.3, cùng bố cục: cỗ máy 1860 vẫn chạy trên bệ, ô tô của HOW và WHY ngoài cửa. HOW chỉ tay lần lượt vào hai cỗ máy.', purpose: 'Đóng khung: lặp đúng cảnh mở để người xem tự thấy mình đã hiểu khác đi.', draw: g => {
    path(g, 'M20 60 h560 M60 60 v280 M540 60 v280', 2.5); rect(g, 150, 220, 260, 30, 2.5); lenoir(g, 170, 140, 0.6); for (let i = 0; i < 3; i++) path(g, `M${370 + i * 10} 130 a30 30 0 0 1 20 20`, 2, GREY);
    line(g, 120, 290, 440, 290, 2, GREY); robotWhy(g, 200, 340, 110, false); robotHow(g, 300, 340, 70, 'point'); rect(g, 470, 140, 70, 120, 2.5); car(g, 474, 230, 0.25); arrow(g, 330, 280, 450, 220, 2.5, PEN, '6 5'); } },
  { id: '11.2', view: 'section', tier: 'detail', sents: '3–7', who: ["how"], idea: 'Hai mặt cắt: hỗn hợp Lenoir thưa (không nén) và hỗn hợp máy hiện đại dồn chặt ở đỉnh, sát ngưỡng kích nổ. Bốn kỳ thu nhỏ thành vòng.', purpose: 'Tóm khác biệt bằng một hình (thưa và dồn chặt) và nhắc lại bốn kỳ.', draw: g => {
    rect(g, 40, 140, 200, 100, 3); dots(g, 48, 150, 120, 80, 12); txt(g, 140, 290, 'thưa', 22);
    cyl(g, 380, 70, 0.8, 0.05, { mix: 'packed', crank: false }); txt(g, 380, 330, 'dồn chặt', 22); txt(g, 540, 300, 'nạp · nén · cháy · xả', 16, 'end'); } },
  { id: '11.3', view: 'schematic', tier: 'context', sents: '8–9', who: ["why"], idea: 'Bảng 4 điều kiện: ô 4 đã tích từ 1876; ô 2–3 để nguyên (lời không nói đã giải xong); ô 1 (nhiệt) nhấp nháy dấu chấm than.', purpose: 'Chốt thông điệp, giữ lại một câu hỏi mở (ô nhiệt) làm cầu sang video sau.', draw: g => {
    checklist(g, 150, 90, [3, 0, 0, 1], 1.3); } } ] },
 { seg: 'bridge_why', title: '12 · Cầu sang Why', panels: [
  { id: '12.1', view: 'section', tier: 'detail', sents: '0–1', who: ["why", "how"], idea: 'Phóng vào một bộ phận trong xi lanh, nóng dần; bộ phận cụ thể còn [KIỂM] nên vẽ dấu "?".', purpose: 'Mở câu hỏi cho video Why: bộ phận nào chịu nóng nhất.', draw: g => {
    cyl(g, 220, 70, 0.9, 0.4, { mix: 'burn', crank: false }); circ(g, 460, 160, 80, 3); txt(g, 460, 180, '?', 70, 'middle', PEN, 700); line(g, 290, 140, 385, 150, 2, GREY); } },
  { id: '12.2', view: 'schematic', tier: 'context', sents: '2–6', who: ["why"], idea: 'Báo cáo điều tra dưới kính lúp; câu hỏi "hỏng gì trước?"; ngày đăng còn "?".', purpose: 'Hứa một cuộc điều tra có thật, dựa trên báo cáo chính thức, không giật gân.', draw: g => {
    doc(g, 60, 80, 1.2); circ(g, 260, 230, 50, 3); line(g, 295, 265, 340, 310, 5); txt(g, 470, 120, 'hỏng gì trước?', 24); txt(g, 470, 260, 'ngày: ?', 28, 'middle', PEN, 700); } },
  { id: '12.3', view: 'side', tier: 'context', sents: '7', who: ["why"], idea: 'Người lái nghiêng tai nghe tiếng "cốc cốc" từ khoang máy.', purpose: 'Để lại cho người xem một điều dùng được ngay (nhận ra tiếng gõ), kết ấm.', draw: g => {
    car(g, 200, 320, 1, true); person(g, 120, 320, 140); txt(g, 420, 150, 'cốc cốc', 28); for (const r of [20, 34, 48]) path(g, `M${150 + r} ${195 - r} a${r} ${r} 0 0 1 0 ${2 * r}`, 2, GREY); } } ] }
];
