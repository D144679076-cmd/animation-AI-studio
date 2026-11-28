// Thư viện nét phác thảo (bút chì) cho bảng truyện tranh. Không dùng màu, trừ chấm nóng/lạnh.
const NS = 'http://www.w3.org/2000/svg';
const PEN = '#2b2b2b', GREY = '#8a8a8a', HOT = '#d9542b', COOL = '#2f7fb0';
function E(p, tag, a = {}) { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; }
const st = (w = 3, c = PEN) => ({ fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
function line(g, x1, y1, x2, y2, w = 3, c = PEN) { return E(g, 'path', Object.assign({ d: `M${x1} ${y1} L${x2} ${y2}` }, st(w, c))); }
function path(g, d, w = 3, c = PEN, fill = 'none') { return E(g, 'path', Object.assign({ d }, st(w, c), { fill })); }
function rect(g, x, y, w, h, sw = 3, fill = 'none', c = PEN) { return E(g, 'rect', Object.assign({ x, y, width: w, height: h }, st(sw, c), { fill })); }
function circ(g, cx, cy, r, sw = 3, fill = 'none', c = PEN) { return E(g, 'circle', Object.assign({ cx, cy, r }, st(sw, c), { fill })); }
function txt(g, x, y, s, size = 22, anchor = 'middle', c = PEN, weight = 400) { const t = E(g, 'text', { x, y, 'font-family': 'Comic Relief', 'font-size': size, fill: c, 'text-anchor': anchor, 'font-weight': weight }); t.textContent = s; return t; }
function arrow(g, x1, y1, x2, y2, w = 3, c = PEN, dash) {
  const p = line(g, x1, y1, x2, y2, w, c); if (dash) p.setAttribute('stroke-dasharray', dash);
  const a = Math.atan2(y2 - y1, x2 - x1), L = 14;
  path(g, `M${x2 - L * Math.cos(a - 0.45)} ${y2 - L * Math.sin(a - 0.45)} L${x2} ${y2} L${x2 - L * Math.cos(a + 0.45)} ${y2 - L * Math.sin(a + 0.45)}`, w, c);
}
function dot(g, x, y, kind) { circ(g, x, y, 7, 0, kind === 'hot' ? HOT : COOL, 'none'); }
function hatch(g, x, y, w, h, gap = 12) { for (let i = -h; i < w; i += gap) line(g, x + Math.max(i, 0), y + Math.max(0, -i), x + Math.min(i + h, w), y + Math.min(h, w - i), 1.2, GREY); }
function dots(g, x, y, w, h, n) { let s = 7; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280; for (let i = 0; i < n; i++) circ(g, x + r() * w, y + r() * h, 2.5, 0, PEN); }
function flame(g, cx, cy, s = 1) { path(g, `M${cx} ${cy + 18 * s} q${-16 * s} ${-14 * s} ${-4 * s} ${-36 * s} q${4 * s} ${14 * s} ${8 * s} ${8 * s} q${4 * s} ${-10 * s} ${2 * s} ${-18 * s} q${16 * s} ${20 * s} ${-6 * s} ${46 * s}`, 2.5); dot(g, cx + 16 * s, cy - 18 * s, 'hot'); }
function person(g, x, y, h = 120) { const k = h / 120; circ(g, x, y - 105 * k, 13 * k, 3); line(g, x, y - 92 * k, x, y - 45 * k); line(g, x, y - 45 * k, x - 16 * k, y); line(g, x, y - 45 * k, x + 16 * k, y); line(g, x, y - 80 * k, x - 20 * k, y - 55 * k); line(g, x, y - 80 * k, x + 20 * k, y - 55 * k); }
// Xi lanh cắt lớp đứng. pis: 0 = piston ở đỉnh, 1 = ở đáy. opts: vin, vout ('open'|'closed'), mix ('none'|'sparse'|'packed'|'burn'|'exhaust'), spark, jacket, arrow ('up'|'down'), crank
function cyl(g, x, y, s = 1, pis = 0.5, o = {}) {
  const W = 120 * s, H = 220 * s, top = y, bore = x - W / 2;
  line(g, bore, top, bore, top + H); line(g, bore + W, top, bore + W, top + H);
  line(g, bore - 20 * s, top, bore + W + 20 * s, top, 3);
  const vx1 = x - 30 * s, vx2 = x + 30 * s;
  const vin = o.vin === 'open' ? 14 * s : 0, vout = o.vout === 'open' ? 14 * s : 0;
  line(g, vx1, top - 40 * s, vx1, top + 4 * s + vin); line(g, vx1 - 16 * s, top + 4 * s + vin, vx1 + 16 * s, top + 4 * s + vin);
  line(g, vx2, top - 40 * s, vx2, top + 4 * s + vout); line(g, vx2 - 16 * s, top + 4 * s + vout, vx2 + 16 * s, top + 4 * s + vout);
  if (o.spark !== false) { line(g, x, top - 34 * s, x, top + 6 * s, 3); }
  const py = top + 20 * s + pis * (H - 90 * s);
  const ch = py - top;
  if (o.mix === 'sparse') dots(g, bore + 6, top + 10, W - 12, ch - 14, 14);
  if (o.mix === 'packed') dots(g, bore + 6, top + 8, W - 12, Math.max(ch - 12, 8), 40);
  if (o.mix === 'burn') { flash(g, bore + 4, top + 4, W - 8, Math.max(ch - 8, 20), o.msLabel !== false); }
  if (o.mix === 'exhaust') { for (let i = 0; i < 3; i++) path(g, `M${bore + 20 + i * 30} ${top + ch - 10} q8 -10 0 -20 q-8 -10 0 -20`, 2, GREY); }
  if (o.sparkOn) { path(g, `M${x - 4} ${top + 8} l-8 14 l10 -2 l-6 14`, 2.5, HOT); }
  rect(g, bore + 4, py, W - 8, 34 * s, 3); hatch(g, bore + 4, py, W - 8, 34 * s);
  if (o.crank !== false) {
    const cy = top + H + 34 * s, r = 26 * s;
    circ(g, x, cy, r, 3); const ang = (o.crankAng ?? (pis * Math.PI)); const px = x + r * 0.7 * Math.sin(ang), pyy = cy - r * 0.7 * Math.cos(ang);
    line(g, x, py + 34 * s, px, pyy, 4); circ(g, px, pyy, 4, 0, PEN);
  }
  if (o.jacket) { rect(g, bore - 26 * s, top + 16 * s, 14 * s, H * 0.6, 2); rect(g, bore + W + 12 * s, top + 16 * s, 14 * s, H * 0.6, 2); dot(g, bore - 19 * s, top + 8 * s, 'cool'); }
  if (o.arrow === 'up') arrow(g, bore + W + 40 * s, py + 40 * s, bore + W + 40 * s, py - 20 * s);
  if (o.arrow === 'down') arrow(g, bore + W + 40 * s, py - 20 * s, bore + W + 40 * s, py + 40 * s);
  return { py, top, bore, W, H };
}
function block4(g, x, y, s = 1) { rect(g, x, y, 220 * s, 120 * s, 3); for (let i = 0; i < 4; i++) { rect(g, x + 16 * s + i * 50 * s, y + 20 * s, 38 * s, 70 * s, 2); } rect(g, x - 10 * s, y - 24 * s, 240 * s, 24 * s, 3); circ(g, x + 110 * s, y + 140 * s, 18 * s, 3); }
function lenoir(g, x, y, s = 1) { rect(g, x, y, 200 * s, 80 * s, 3); rect(g, x + 50 * s, y + 18 * s, 60 * s, 44 * s, 2); hatch(g, x + 50 * s, y + 18 * s, 60 * s, 44 * s); line(g, x + 110 * s, y + 40 * s, x + 250 * s, y + 40 * s, 4); circ(g, x + 280 * s, y + 40 * s, 55 * s, 3); circ(g, x + 280 * s, y + 40 * s, 6 * s, 0, PEN); rect(g, x - 10 * s, y + 80 * s, 360 * s, 14 * s, 2); }
function gauge(g, x, y, r, label, frac) {
  path(g, `M${x - r} ${y} A${r} ${r} 0 0 1 ${x + r} ${y}`, 3); line(g, x - r, y, x + r, y, 2);
  if (frac != null) { const a = Math.PI * (1 - frac); line(g, x, y, x + (r - 8) * Math.cos(a), y - (r - 8) * Math.sin(a), 4); }
  txt(g, x, y + 28, label, 24, 'middle', PEN, 700);
}
function checklist(g, x, y, states, s = 1) {
  const names = ['ít thành lạnh', 'giãn nhanh', 'giãn nhiều', 'áp suất cao'];
  rect(g, x, y, 220 * s, 170 * s, 2.5);
  for (let i = 0; i < 4; i++) {
    const yy = y + 22 * s + i * 38 * s; rect(g, x + 14 * s, yy, 24 * s, 24 * s, 2.5);
    if (states[i] === 1) path(g, `M${x + 18 * s} ${yy + 12 * s} l6 8 l12 -18`, 3.5);
    if (states[i] === 2) { line(g, x + 14 * s, yy, x + 38 * s, yy + 24 * s, 3, HOT); line(g, x + 38 * s, yy, x + 14 * s, yy + 24 * s, 3, HOT); }
    if (states[i] === 3) txt(g, x + 26 * s, yy + 20 * s, '!', 22 * s, 'middle', HOT, 700);
    txt(g, x + 48 * s, yy + 19 * s, `${i + 1}. ${names[i]}`, 19 * s, 'start');
  }
}
function year(g, x, y, s, extra) { txt(g, x, y, s, 30, 'end', PEN, 700); line(g, x - 130, y + 8, x, y + 8, 2); if (extra) txt(g, x - 140, y, extra, 22, 'end'); }
function car(g, x, y, s = 1, hood = false) { path(g, `M${x} ${y} h${260 * s} v${-40 * s} l${-40 * s} ${-10 * s} l${-30 * s} ${-40 * s} h${-110 * s} l${-40 * s} ${40 * s} l${-40 * s} ${10 * s} Z`, 3); circ(g, x + 55 * s, y, 24 * s, 3); circ(g, x + 205 * s, y, 24 * s, 3); if (hood) path(g, `M${x + 220 * s} ${y - 50 * s} l${50 * s} ${-60 * s}`, 3); }
function steam(g, x, y, s = 1) { rect(g, x, y, 90 * s, 70 * s, 3); flame(g, x + 45 * s, y + 46 * s, 0.7); txt(g, x + 45 * s, y + 100 * s, 'lò', 20); path(g, `M${x + 90 * s} ${y + 20 * s} h${50 * s}`, 3); rect(g, x + 140 * s, y - 10 * s, 50 * s, 90 * s, 3); }
function doc(g, x, y, s = 1) { path(g, `M${x} ${y} h${110 * s} l${30 * s} ${30 * s} v${130 * s} h${-140 * s} Z`, 3); for (let i = 0; i < 5; i++) line(g, x + 16 * s, y + 50 * s + i * 20 * s, x + 120 * s, y + 50 * s + i * 20 * s, 2, GREY); }
function scale(g, x, y, w, marks) { line(g, x, y, x + w, y, 3); for (const [v, lab] of marks) { const xx = x + w * v / 60; line(g, xx, y - 10, xx, y + 10, 3); txt(g, xx, y - 18, lab, 20); } }
function thermo(g, x, y, h) { rect(g, x, y, 34, h, 3); circ(g, x + 17, y + h + 22, 26, 3); dot(g, x + 17, y + h + 22, 'hot'); }
function bubble(g, x, y, s) { path(g, `M${x} ${y} q-40 0 -40 -30 q0 -30 50 -30 h60 q50 0 50 30 q0 30 -40 30 h-40 l-25 22 Z`, 2.5); txt(g, x + 30, y - 24, s, 22); }

// ---- Cháy trong xi lanh: chớp lửa quét kín buồng (không vẽ ngọn nến) ----
function flash(g, x, y, w, h, label = true) {
  const cx = x + w / 2, cy = y + 6;
  for (let i = 0; i < 13; i++) { const a = Math.PI * (0.08 + 0.84 * i / 12); const L = Math.min(w / 2 / Math.max(Math.abs(Math.cos(a)), 0.2), h) * 0.92;
    line(g, cx, cy, cx + L * Math.cos(a), cy + L * Math.sin(a), 2, HOT); }
  path(g, `M${x + 4} ${y + h - 4} Q${cx} ${y + h + 6} ${x + w - 4} ${y + h - 4}`, 2.5, HOT);
  if (label) txt(g, x + w + 8, y + h / 2 + 8, '≈2 ms', 16, 'start', HOT);
}
// ---- Nhân vật (phác) ----
function robotHow(g, x, y, h = 120, pose = 'stand') { // x = tâm, y = mặt đất
  const k = h / 120;
  rect(g, x - 26 * k, y - 78 * k, 52 * k, 46 * k, 3); rect(g, x - 12 * k, y - 72 * k, 24 * k, 30 * k, 2); rect(g, x - 9 * k, y - 62 * k, 18 * k, 8 * k, 2); hatch(g, x - 9 * k, y - 62 * k, 18 * k, 8 * k, 6);
  circ(g, x, y - 98 * k, 20 * k, 3); path(g, `M${x - 13 * k} ${y - 98 * k} A${13 * k} ${13 * k} 0 0 1 ${x + 13 * k} ${y - 98 * k}`, 1.5); line(g, x, y - 98 * k, x + 8 * k, y - 106 * k, 2.5);
  circ(g, x - 9 * k, y - 122 * k, 3.5 * k, 2); circ(g, x + 9 * k, y - 122 * k, 3.5 * k, 2);
  path(g, `M${x - 22 * k} ${y - 32 * k} Q${x} ${y - 16 * k} ${x + 22 * k} ${y - 32 * k}`, 2.5); line(g, x - 16 * k, y, x + 16 * k, y, 2, GREY);
  const ax = pose === 'point' ? 34 : 30, ay = pose === 'point' ? -96 : -40;
  line(g, x + 26 * k, y - 70 * k, x + ax * k + 14 * k, y + ay * k, 3.5); path(g, `M${x + (ax + 14) * k} ${y + ay * k} l${8 * k} ${-6 * k} m${-8 * k} ${6 * k} l${8 * k} ${6 * k}`, 3);
  line(g, x - 26 * k, y - 70 * k, x - 40 * k, y - 42 * k, 3.5); path(g, `M${x - 40 * k} ${y - 42 * k} l-4 7 m4 -7 l0 8 m0 -8 l4 7`, 2.5);
}
function robotWhy(g, x, y, h = 180, holding = true) {
  const k = h / 180;
  path(g, `M${x - 18 * k} ${y - 8 * k} V${y - 120 * k} Q${x} ${y - 140 * k} ${x + 18 * k} ${y - 120 * k} V${y - 8 * k} Z`, 3);
  rect(g, x - 13 * k, y - 104 * k, 26 * k, 14 * k, 2); txt(g, x, y - 93 * k, '18··', 11 * k, 'middle');
  path(g, `M${x - 14 * k} ${y - 8 * k} L${x} ${y + 8 * k - 22 * k} L${x + 14 * k} ${y - 8 * k}`, 2.5); line(g, x - 14 * k, y, x + 14 * k, y, 2, GREY);
  line(g, x, y - 134 * k, x, y - 144 * k, 3); circ(g, x, y - 160 * k, 18 * k, 3); circ(g, x, y - 160 * k, 10 * k, 2); circ(g, x, y - 160 * k, 4 * k, 0, PEN);
  line(g, x - 18 * k, y - 112 * k, x - 34 * k, y - 60 * k, 3); line(g, x + 18 * k, y - 112 * k, x + 34 * k, y - 66 * k, 3);
  if (holding) { rect(g, x + 26 * k, y - 82 * k, 30 * k, 38 * k, 2.5); for (let i = 0; i < 3; i++) line(g, x + 31 * k, y - 70 * k + i * 9 * k, x + 51 * k, y - 70 * k + i * 9 * k, 1.3, GREY); }
}
function badge(g, who, x = 8, y = 8) {
  const w = who.length * 74 + 4; rect(g, x, y, w, 40, 2, '#fff');
  who.forEach((c, i) => { const bx = x + 8 + i * 74; if (c === 'how') { circ(g, bx + 14, y + 20, 11, 2.5); line(g, bx + 14, y + 20, bx + 19, y + 14, 2); } else { circ(g, bx + 14, y + 20, 11, 2.5); circ(g, bx + 14, y + 20, 5, 1.5); }
    txt(g, bx + 30, y + 27, c.toUpperCase(), 18, 'start', PEN, 700); });
}

// ---- Đường, xe tải, triển lãm (phác) ----
function road(g, y1, y2, w = 600) { line(g, 0, y1, w, y1, 2.5); line(g, 0, y2, w, y2, 2.5); for (let x = 10; x < w; x += 60) line(g, x, (y1 + y2) / 2, x + 30, (y1 + y2) / 2, 2, GREY); }
function truck(g, x, y, s = 1) { // xe tải đầu quay trái; x = mép trái, y = mặt đường
  rect(g, x, y - 70 * s, 55 * s, 48 * s, 3); rect(g, x + 8 * s, y - 62 * s, 26 * s, 18 * s, 2);
  rect(g, x + 55 * s, y - 36 * s, 200 * s, 14 * s, 3);
  circ(g, x + 32 * s, y - 10 * s, 13 * s, 3); circ(g, x + 120 * s, y - 10 * s, 13 * s, 3); circ(g, x + 220 * s, y - 10 * s, 13 * s, 3);
}
function motorbike(g, x, y, s = 1) { circ(g, x, y - 10 * s, 10 * s, 2.5); circ(g, x + 44 * s, y - 10 * s, 10 * s, 2.5); path(g, `M${x} ${y - 10 * s} l${18 * s} ${-18 * s} h${16 * s} l${10 * s} ${18 * s}`, 2.5); circ(g, x + 22 * s, y - 40 * s, 6 * s, 2); line(g, x + 22 * s, y - 34 * s, x + 24 * s, y - 22 * s, 2.5); }
function carRobots(g, x, y, s = 1) { car(g, x, y, s); circ(g, x + 120 * s, y - 62 * s, 11 * s, 2.5); circ(g, x + 120 * s, y - 62 * s, 4 * s, 0, PEN); circ(g, x + 165 * s, y - 60 * s, 11 * s, 2.5); line(g, x + 165 * s, y - 60 * s, x + 171 * s, y - 66 * s, 2); }
function motionLines(g, x, y, n = 3, dir = 1) { for (let i = 0; i < n; i++) line(g, x, y + i * 12, x - dir * (30 + i * 8), y + i * 12, 2, GREY); }
