// Phác thảo dọc 340×600 cho short two_four_stroke. Chỉ HOW nói.
const V = { side: 'ngang', top: 'từ trên', section: 'cắt lớp', schematic: 'sơ đồ', front: 'chính diện' };
const T = { setting: 'bối cảnh', context: 'ngữ cảnh', detail: 'chi tiết' };
const SEGS = [
 { seg: 'hook', title: '1 · Hook: bốn việc, 4 kỳ hay 2 kỳ', panels: [
  { id: '1.1', view: 'side', tier: 'setting', sents: '0–1', who: ['how'], idea: 'Trên: cưa xích. Dưới: ô tô. Mỗi máy phóng vào một piston. Bốn ô việc hiện lần lượt: hút, nén, cháy, xả.', purpose: 'Cho người xem thấy ngay hai máy rất khác nhau lại làm chung bốn việc, để có chỗ bám cho phép so sánh.', draw(g) {
    chainsaw(g, 70, 60, 1); car(g, 40, 300, 1); arrow(g, 120, 120, 120, 170, 2.5); arrow(g, 170, 230, 170, 330, 2.5);
    jobs(g, 110, 380, ['hút', 'nén', 'cháy', 'xả']); } },
  { id: '1.2', view: 'schematic', tier: 'context', sents: '2', who: ['how'], idea: 'Hai thanh thời gian chồng nhau. "4 kỳ": 4 ô, mỗi ô một việc. "2 kỳ": 2 ô, mỗi ô chứa hai việc.', purpose: 'Mở vòng: "sao bốn việc nhét vừa hai kỳ?", khép ở đoạn 3.', draw(g) {
    txt(g, 170, 60, '4 kỳ', 26, 'middle', PEN, 700); for (let i = 0; i < 4; i++) { rect(g, 20 + i * 76, 80, 70, 60, 2.5); txt(g, 55 + i * 76, 116, ['hút', 'nén', 'cháy', 'xả'][i], 16); }
    txt(g, 170, 230, '2 kỳ', 26, 'middle', PEN, 700); for (let i = 0; i < 2; i++) { rect(g, 20 + i * 152, 250, 146, 60, 2.5); txt(g, 93 + i * 152, 286, ['nén + hút', 'cháy + xả'][i], 16); }
    txt(g, 170, 400, '?', 90, 'middle', PEN, 700); } } ] },
 { seg: 'four_stroke', title: '2 · Động cơ 4 kỳ', panels: [
  { id: '2.1', view: 'section', tier: 'context', sents: '0–1', who: ['how'], idea: 'Xe → xi lanh cắt lớp. Nhãn: hai van, bugi, piston, trục khuỷu.', purpose: 'Giới thiệu các bộ phận trước khi chạy, để bốn kỳ sau chỉ cần nhìn chúng chuyển động.', draw(g) {
    car(g, 40, 90, 0.9); arrow(g, 170, 110, 170, 150, 2.5); cyl(g, 170, 200, 1, 0.1, { crank: true }); txt(g, 260, 190, 'van', 16, 'start'); txt(g, 175, 160, 'bugi', 16, 'start'); txt(g, 20, 330, 'piston', 16, 'start'); } },
  { id: '2.2', view: 'section', tier: 'detail', sents: '2–6', who: ['how'], idea: 'Trên: kỳ 1 NẠP, van nạp mở, piston xuống, chấm hỗn hợp vào. Dưới: kỳ 2 NÉN, hai van đóng, piston lên, chấm dồn chặt; tia lửa gần đỉnh.', purpose: 'Thấy hai kỳ chuẩn bị: lấy hỗn hợp vào rồi ép nhỏ lại, chưa sinh công.', draw(g) {
    txt(g, 170, 30, 'Kỳ 1 · NẠP', 20, 'middle', PEN, 700); cyl(g, 170, 70, 0.7, 0.8, { vin: 'open', mix: 'sparse', crank: false }); arrow(g, 149, 30, 149, 64, 2.5, COOL); arrow(g, 240, 120, 240, 180, 2.5);
    txt(g, 170, 330, 'Kỳ 2 · NÉN', 20, 'middle', PEN, 700); cyl(g, 170, 370, 0.7, 0.05, { mix: 'packed', crank: false, sparkOn: true }); arrow(g, 240, 480, 240, 420, 2.5); } },
  { id: '2.3', view: 'section', tier: 'detail', sents: '7–11', who: ['how'], idea: 'Trên: kỳ 3 CHÁY, chớp cháy ~2 ms quét kín buồng, piston bị đẩy xuống (mũi tên đậm). Dưới: kỳ 4 XẢ, van xả mở, piston lên, khí xám ra.', purpose: 'Chỉ ra kỳ duy nhất sinh lực đẩy, rồi dọn buồng cho vòng sau.', draw(g) {
    txt(g, 170, 30, 'Kỳ 3 · CHÁY', 20, 'middle', PEN, 700); cyl(g, 170, 70, 0.7, 0.5, { mix: 'burn', crank: false }); arrow(g, 240, 120, 240, 190, 4);
    txt(g, 170, 330, 'Kỳ 4 · XẢ', 20, 'middle', PEN, 700); cyl(g, 170, 370, 0.7, 0.3, { vout: 'open', mix: 'exhaust', crank: false }); arrow(g, 191, 360, 191, 320, 2.5, GREY); arrow(g, 240, 480, 240, 420, 2.5); } },
  { id: '2.4', view: 'schematic', tier: 'context', sents: '12–13', who: ['how'], idea: 'Đồng hồ góc trục khuỷu 0 → 720°, chia 4 phần (một kỳ 180°). Một chấm cháy duy nhất.', purpose: 'Chốt con số để so sánh ở đoạn 4: bốn kỳ = hai vòng, một lần cháy.', draw(g) {
    crankDial(g, 170, 240, 110, 720, [360], '2 vòng · 1 lần cháy'); txt(g, 170, 110, '720°', 22); } } ] },
 { seg: 'two_stroke', title: '3 · Động cơ 2 kỳ', panels: [
  { id: '3.1', view: 'section', tier: 'context', sents: '0–3', who: ['how'], idea: 'Cưa xích, xe tay ga nhỏ, máy thuỷ gắn ngoài → xi lanh 2 kỳ cắt lớp: không van trên nắp; cửa xả và cửa chuyển trên thành; cácte kín bên dưới.', purpose: 'Thay "van" bằng "cửa trên thành + piston che/mở", và cho thấy cácte là phần thứ hai đang làm việc.', draw(g) {
    chainsaw(g, 10, 20, 0.5); scooterIcon(g, 140, 60, 0.7); outboard(g, 260, 10, 0.5); cyl2(g, 170, 150, 1, 0.3); txt(g, 170, 560, 'cácte', 16); } },
  { id: '3.2', view: 'section', tier: 'detail', sents: '4–7', who: ['how'], idea: 'Piston ĐI LÊN. Trên piston: chấm dồn lại (nén). Dưới piston: hỗn hợp mới hút vào cácte qua cửa nạp. Gần đỉnh: tia lửa.', purpose: 'Khép một nửa vòng mở: một kỳ đi lên làm hai việc cùng lúc, ở hai phía của piston.', draw(g) {
    const c = cyl2(g, 170, 120, 1, 0.1); dots(g, c.bore + 8, c.top + 6, c.W - 16, 12, 18); arrow(g, 290, 340, 290, 260, 3);
    arrow(g, 300, 395, 240, 395, 2.5, COOL); dots(g, 120, 360, 100, 50, 14); path(g, `M${166} ${128} l-8 14 l10 -2 l-6 14`, 2.5, HOT); txt(g, 170, 580, 'trên: nén · dưới: hút', 16); } },
  { id: '3.3', view: 'section', tier: 'detail', sents: '8–11', who: ['how'], idea: 'Piston ĐI XUỐNG. Cháy đẩy piston; cácte bị ép. Gần đáy: cửa xả mở TRƯỚC (khí xám ra), rồi cửa chuyển mở (hỗn hợp mới từ cácte lên quét khí cũ).', purpose: 'Khép nửa còn lại: kỳ đi xuống vừa sinh công vừa thay khí; thứ tự xả trước, chuyển sau.', draw(g) {
    const c = cyl2(g, 170, 120, 1, 0.95); arrow(g, 290, 160, 290, 240, 4); arrow(g, c.bore + c.W + 4, c.exY + 16, c.bore + c.W + 60, c.exY + 16, 2.5, GREY);
    arrow(g, c.bore - 28, c.ccY + 60, c.bore - 28, c.trY + 40, 2.5, COOL); arrow(g, c.bore + 2, c.trY + 16, c.bore + 40, c.trY - 30, 2.5, COOL); txt(g, 60, 70, '① xả', 18); txt(g, 60, 95, '② chuyển', 18); } },
  { id: '3.4', view: 'schematic', tier: 'context', sents: '12', who: ['how'], idea: 'Đồng hồ 0 → 360°, một chấm cháy mỗi vòng.', purpose: 'Đặt con số đối xứng với 2.4: một vòng, một lần cháy.', draw(g) {
    crankDial(g, 170, 240, 110, 360, [0], '1 vòng · 1 lần cháy'); txt(g, 170, 110, '360°', 22); } } ] },
 { seg: 'compare', title: '4 · So sánh', panels: [
  { id: '4.1', view: 'schematic', tier: 'context', sents: '0–1', who: ['how'], idea: 'Hai đồng hồ chạy cùng tốc độ trục: 4 kỳ cháy 1 lần mỗi hai vòng, 2 kỳ cháy 2 lần. Cưa xích nhỏ cạnh 2 kỳ.', purpose: 'Trả cái đã cài ở 2.4: cùng số vòng, 2 kỳ cháy gấp đôi, nên nhỏ mà khoẻ.', draw(g) {
    crankDial(g, 170, 130, 70, 720, [360], '4 kỳ: 1 lần / 2 vòng'); crankDial(g, 170, 370, 70, 720, [0, 360], '2 kỳ: 2 lần / 2 vòng'); chainsaw(g, 200, 520, 0.5); } },
  { id: '4.2', view: 'section', tier: 'detail', sents: '2–5', who: ['how'], idea: 'Xi lanh 2 kỳ lúc cửa chuyển mở: vài chấm hỗn hợp mới lọt thẳng ra cửa xả. Bình xăng có giọt dầu. Làn khói xám nhạt.', purpose: 'Nêu cái giá: hao một ít nhiên liệu và đốt cả dầu, nên khói và ô nhiễm hơn.', draw(g) {
    const c = cyl2(g, 150, 100, 0.9, 0.95); dots(g, c.bore + c.W + 6, c.exY + 4, 40, 20, 6); for (let i = 0; i < 3; i++) path(g, `M${280 + i * 14} ${c.exY} q10 -16 0 -32 q-10 -16 0 -32`, 2, GREY);
    rect(g, 230, 460, 70, 90, 2.5); circ(g, 265, 500, 8, 2); txt(g, 265, 575, 'xăng + dầu', 15); } },
  { id: '4.3', view: 'side', tier: 'setting', sents: '6–7', who: ['how'], idea: 'Ô tô (4 kỳ) và cưa xích (2 kỳ) cạnh nhau; bốn ô việc gom lại ở giữa.', purpose: 'Kết bằng đúng câu mở: cùng bốn việc, khác số kỳ, để người xem nhớ một ý.', draw(g) {
    car(g, 40, 160, 0.9); txt(g, 170, 200, '4 kỳ', 20, 'middle', PEN, 700); chainsaw(g, 80, 420, 0.8); txt(g, 170, 500, '2 kỳ', 20, 'middle', PEN, 700); jobs(g, 110, 240, ['hút', 'nén', 'cháy', 'xả']); } } ] },
];
