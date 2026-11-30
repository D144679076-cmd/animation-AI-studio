// Bổ sung cho phác thảo khung dọc 340×600: xi lanh 2 thì, đồng hồ góc trục khuỷu, biểu tượng máy nhỏ.
function cyl2(g, x, y, s = 1, pis = 0.5, o = {}) { // x = tâm, y = nắp; pis 0 = ĐCT, 1 = ĐCD
  const W = 110 * s, H = 200 * s, bore = x - W / 2, top = y;
  path(g, `M${bore - 16 * s} ${top} h${W + 32 * s}`, 3); line(g, x, top - 30 * s, x, top + 6 * s, 3);       // nắp + bugi (không có van)
  const exY = top + 120 * s, trY = top + 130 * s, ph = 34 * s;
  line(g, bore + W, top, bore + W, exY); line(g, bore + W, exY + ph, bore + W, top + H);                     // thành phải có cửa xả
  line(g, bore, top, bore, trY); line(g, bore, trY + ph, bore, top + H);                                    // thành trái có cửa chuyển
  path(g, `M${bore} ${trY + ph} h${-22 * s} v${H - 130 * s + 50 * s} h${22 * s}`, 2.5);                    // ống chuyển xuống cácte
  path(g, `M${bore} ${trY} h${-34 * s} v${H - 130 * s + 80 * s}`, 2.5);
  txt(g, bore + W + 8, exY + ph / 2 + 6, o.lang === 'vi' ? 'xả' : 'cửa xả', 14, 'start');
  const ccY = top + H, ccH = 90 * s; path(g, `M${bore - 34 * s} ${ccY + 50 * s} q0 ${ccH} ${W / 2 + 34 * s} ${ccH} q${W / 2 + 34 * s} 0 ${W / 2 + 34 * s} ${-ccH} v${-50 * s} h${-34 * s}`, 2.5); // cácte
  rect(g, bore + W + 20 * s, ccY + 30 * s, 26 * s, 16 * s, 2); txt(g, bore + W + 36 * s, ccY + 26 * s, 'nạp', 13);   // cửa nạp vào cácte
  const py = top + 14 * s + pis * (H - 60 * s);
  rect(g, bore + 4, py, W - 8, 40 * s, 3); hatch(g, bore + 4, py, W - 8, 40 * s);
  circ(g, x, ccY + 45 * s, 24 * s, 3); line(g, x, py + 40 * s, x + 18 * s * Math.sin(pis * Math.PI), ccY + 45 * s - 18 * s * Math.cos(pis * Math.PI), 3);
  return { top, py, bore, W, exY, trY, ccY, ccH, ph };
}
function crankDial(g, x, y, r, total, fires, label) { // total = 360 hoặc 720; fires = danh sách góc chớp cháy
  circ(g, x, y, r, 3); const n = total / 180;
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / n; line(g, x, y, x + r * Math.cos(a), y + r * Math.sin(a), 1.5, GREY); }
  for (const f of fires) { const a = -Math.PI / 2 + f / total * 2 * Math.PI; dot(g, x + (r + 14) * Math.cos(a), y + (r + 14) * Math.sin(a), 'hot'); }
  txt(g, x, y + r + 40, label, 18);
}
function chainsaw(g, x, y, s = 1) { rect(g, x, y, 70 * s, 40 * s, 2.5); path(g, `M${x + 70 * s} ${y + 8 * s} h${90 * s} q14 0 14 12 q0 12 -14 12 h${-90 * s}`, 2.5); for (let i = 0; i < 6; i++) line(g, x + 80 * s + i * 14 * s, y + 6 * s, x + 86 * s + i * 14 * s, y + 2 * s, 2); }
function scooterIcon(g, x, y, s = 1) { motorbike(g, x, y, s); }
function outboard(g, x, y, s = 1) { rect(g, x, y, 34 * s, 40 * s, 2.5); line(g, x + 17 * s, y + 40 * s, x + 17 * s, y + 100 * s, 4); path(g, `M${x + 5 * s} ${y + 100 * s} h${24 * s}`, 3); }
function jobs(g, x, y, list) { list.forEach((t, i) => { rect(g, x, y + i * 34, 120, 26, 2); txt(g, x + 60, y + 19 + i * 34, t, 16); }); }
