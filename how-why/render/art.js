// Thư viện vẽ bán tả thực cho kênh How & Why (dùng chung giữa các video).
// Toạ độ khung 1920×1080. Ánh sáng chính từ trên bên trái. Màu nghĩa: HOT = lửa/khí nóng, COOL = khí/hỗn hợp/nước làm mát, GREY = khí đã cháy.
(function (root) {
  const INK = '#1F2328', HOT = '#E0643A', COOL = '#3C8DBC', GREY = '#8A939B', PAPER = '#E9ECEE';
  const M = HowWhy.colors;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = x => { x = clamp(x); return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; };
  const lerp = (a, b, k) => a + (b - a) * k;
  const fmt = n => Math.round(n * 100) / 100;
  const g = (inner, tr = '', op = 1) => `<g${tr ? ` transform="${tr}"` : ''}${op < 1 ? ` opacity="${fmt(op)}"` : ''}>${inner}</g>`;
  const R = (x, y, w, h, fill, o = '') => `<rect x="${fmt(x)}" y="${fmt(y)}" width="${fmt(w)}" height="${fmt(h)}" fill="${fill}" ${o}/>`;
  const Cc = (x, y, r, fill, o = '') => `<circle cx="${fmt(x)}" cy="${fmt(y)}" r="${fmt(r)}" fill="${fill}" ${o}/>`;
  const P = (d, fill = 'none', o = '') => `<path d="${d}" fill="${fill}" ${o}/>`;
  const L = (x1, y1, x2, y2, c = INK, w = 3, o = '') => `<line x1="${fmt(x1)}" y1="${fmt(y1)}" x2="${fmt(x2)}" y2="${fmt(y2)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${o}/>`;
  const ST = (w = 2.5, c = INK) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round"`;
  const T = (x, y, s, size = 34, o = {}) => `<text x="${fmt(x)}" y="${fmt(y)}" font-family="${o.font || 'Inter, sans-serif'}" font-size="${size}" font-weight="${o.w || 500}" text-anchor="${o.a || 'middle'}" fill="${o.c || INK}"${o.op != null ? ` opacity="${fmt(o.op)}"` : ''} data-text="1">${s}</text>`;
  function defs() {
    const lg = (id, stops, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;
    const rg = (id, stops, cx = .5, cy = .45, r = .7) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</radialGradient>`;
    return HowWhy.defs().replace('</defs>', '') +
      rg('v-studio', [[0, '#F4F5F6'], [.6, '#E6E9EB'], [1, '#CDD2D6']], .45, .35, .85) +
      lg('v-sky', [[0, '#C9D0D5'], [1, '#EEF0F1']]) + lg('v-skyOld', [[0, '#D3CEC4'], [1, '#EEEAE2']]) +
      lg('v-road', [[0, '#6A6E72'], [1, '#4B4F53']]) + lg('v-walk', [[0, '#B8B4AC'], [1, '#9E9A93']]) +
      lg('v-wall', [[0, '#E7E1D6'], [1, '#D3CBBE']]) + lg('v-floor', [[0, '#C8BEAF'], [1, '#A89E90']]) +
      lg('v-brick', [[0, '#A88A78'], [1, '#7E6354']]) + lg('v-woodWall', [[0, '#6E5038'], [1, '#4A3426']]) + lg('v-woodFloor', [[0, '#8C6A4C'], [1, '#5E4532']]) +
      lg('v-stone', [[0, '#D8CFBF'], [1, '#B9AE9C']]) + lg('v-concrete', [[0, '#C9CBCC'], [1, '#A6A9AB']]) +
      lg('v-carBody', [[0, '#D9DDE0'], [.5, '#A9AFB5'], [1, '#6B7177']]) + lg('v-glassDark', [[0, '#7F8B93'], [1, '#3E474E']]) +
      lg('v-truck', [[0, '#D8D2C2'], [1, '#9C9584']]) + lg('v-iron', [[0, '#7E868D'], [.5, '#4F555B'], [1, '#2E3236']], 1, 1) +
      rg('v-hot', [[0, '#FFF1D6', .95], [.35, '#F6A15F', .9], [1, HOT, .75]], .5, .1, .9) +
      rg('v-glow', [[0, '#FFFFFF', .55], [1, '#FFFFFF', 0]]) +
      lg('v-cool', [[0, '#8EC3DF'], [1, COOL]]) + lg('v-mix', [[0, '#BFDDEE', .85], [1, '#7FB3D3', .85]]) +
      lg('v-exh', [[0, '#B5BABF', .8], [1, '#8A939B', .8]]) +
      lg('v-bore', [[0, '#2B2F33'], [.5, '#50565C'], [1, '#1E2124']], 1, 0) +
      lg('v-steelH', [[0, M.steelL], [.5, M.steel], [1, M.steelD]], 1, 0) + lg('v-ironH', [[0, M.ironL], [.5, M.iron], [1, M.ironD]], 1, 0) +
      lg('v-brassH', [[0, M.brassL], [.5, M.brass], [1, M.brassD]], 1, 0) + lg('v-paperDoc', [[0, '#FBF8F0'], [1, '#E9E2D2']]) +
      lg('v-dash', [[0, '#5B6168'], [.25, '#3A3E42'], [1, '#202326']]) + lg('v-door', [[0, '#4A4E52'], [1, '#26292C']]) +
      lg('v-glassSide', [[0, '#DCE5EA'], [1, '#7E8B93']], 1, 1) +
      `<filter id="v-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>` +
      `<filter id="v-blur2"><feGaussianBlur stdDeviation="2"/></filter></defs>`;
  }
  const shadowE = (x, y, rx, op = .3) => `<ellipse cx="${fmt(x)}" cy="${fmt(y)}" rx="${fmt(rx)}" ry="${fmt(rx * .12)}" fill="#000" opacity="${op}" filter="url(#v-soft)"/>`;

  // ---------- môi trường ----------
  function env(name, t = 0, o = {}) {
    const scroll = o.scroll || 0;
    switch (name) {
      case 'studio': return R(0, 0, 1920, 1080, 'url(#v-studio)');
      case 'studio_floor': return R(0, 0, 1920, 1080, 'url(#v-studio)') + R(0, 780, 1920, 300, '#D9DDE0') + L(0, 780, 1920, 780, '#BFC5CA', 2);
      case 'street': {
        let s = R(0, 0, 1920, 1080, 'url(#v-sky)');
        const bx = (-scroll * .25) % 480;
        for (let i = -1; i < 6; i++) { const x = bx + i * 480; s += R(x + 20, 260, 200, 380, '#C3BFB8') + R(x + 240, 330, 170, 310, '#B5B1AA') + R(x + 420, 300, 120, 340, '#CBC7C0');
          for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) s += R(x + 45 + c * 55, 290 + r * 60, 32, 36, '#9FA4A8', 'opacity=".55"'); }
        s += R(0, 640, 1920, 60, 'url(#v-walk)') + R(0, 700, 1920, 240, 'url(#v-road)');
        const d = (-scroll) % 160; for (let x = d - 160; x < 2000; x += 160) s += R(x, 816, 80, 8, '#E5E2DA', 'opacity=".8"');
        return s + R(0, 936, 1920, 144, '#3E4245');
      }
      case 'street_top': {
        let s = R(0, 0, 1920, 1080, '#6A6E72') + R(0, 0, 1920, 150, '#9E9A93') + R(0, 780, 1920, 300, '#9E9A93');
        for (let x = (-scroll) % 160 - 160; x < 2000; x += 160) s += R(x, 462, 80, 8, '#E5E2DA', 'opacity=".8"');
        return s + L(0, 150, 1920, 150, '#5A5E62', 4) + L(0, 780, 1920, 780, '#5A5E62', 4);
      }
      case 'hall': case 'hall_old': {
        let s = R(0, 0, 1920, 1080, 'url(#v-wall)') + R(0, 760, 1920, 320, 'url(#v-floor)');
        for (let i = 0; i < 12; i++) s += L(960, 760, -400 + i * 250, 1080, '#9C9284', 1.5, 'opacity=".5"');
        if (name === 'hall_old') { for (let i = 0; i < 5; i++) s += P(`M${80 + i * 400} 760 V260 Q${280 + i * 400} 60 ${480 + i * 400} 260 V760`, 'none', ST(10, '#8C8579') + ' opacity=".55"'); }
        else { for (let i = 0; i < 4; i++) s += P(`M${300 + i * 440} 0 L${200 + i * 440} 760 L${420 + i * 440} 760 Z`, 'url(#v-glow)', 'opacity=".35"'); }
        return s + L(0, 760, 1920, 760, '#9C9284', 3);
      }
      case 'garage': return R(0, 0, 1920, 1080, 'url(#v-concrete)') + R(0, 760, 1920, 320, '#9A9D9F') + L(0, 760, 1920, 760, '#7E8285', 3) + R(1400, 120, 380, 260, '#B7BBBE', ST(3, '#8C9093'));
      case 'paris': case 'street_old': {
        let s = R(0, 0, 1920, 1080, 'url(#v-skyOld)');
        const bx = (-scroll * .2) % 520;
        for (let i = -1; i < 5; i++) { const x = bx + i * 520; s += R(x, 200, 500, 520, 'url(#v-stone)', ST(2, '#A79C8A'));
          for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) s += R(x + 40 + c * 115, 250 + r * 110, 60, 80, '#6F675C', 'opacity=".55"') + R(x + 34 + c * 115, 332 + r * 110, 72, 8, '#CFC5B4'); }
        s += R(0, 720, 1920, 360, '#A39A8C');
        for (let y = 740; y < 1080; y += 26) for (let x = (y / 26 % 2) * 22; x < 1920; x += 44) s += `<ellipse cx="${x}" cy="${y}" rx="18" ry="9" fill="#B4AB9D" opacity=".6"/>`;
        return s + L(0, 720, 1920, 720, '#8C8376', 3);
      }
      case 'workshop': case 'factory': case 'factory_old': {
        let s = R(0, 0, 1920, 1080, 'url(#v-brick)');
        for (let y = 20; y < 760; y += 36) for (let x = (y / 36 % 2) * 40; x < 1920; x += 80) s += R(x, y, 76, 32, '#000', 'opacity=".05"');
        if (name !== 'workshop') for (let i = 0; i < 4; i++) s += R(180 + i * 440, 80, 260, 300, '#D9DCD8', ST(6, '#5E4A40')) + L(310 + i * 440, 80, 310 + i * 440, 380, '#5E4A40', 5);
        else s += R(1380, 120, 360, 320, '#D9DCD8', ST(8, '#5E4A40')) + L(1560, 120, 1560, 440, '#5E4A40', 6) + L(1380, 280, 1740, 280, '#5E4A40', 6);
        return s + R(0, 760, 1920, 320, name === 'workshop' ? 'url(#v-woodFloor)' : '#8E8579') + L(0, 760, 1920, 760, '#3E2E24', 3);
      }
      case 'study': return R(0, 0, 1920, 1080, 'url(#v-woodWall)') + R(0, 760, 1920, 320, 'url(#v-woodFloor)') + R(1300, 120, 420, 340, '#CFD2CC', ST(10, '#3A2A1E')) + L(1510, 120, 1510, 460, '#3A2A1E', 8);
      case 'bay': return R(0, 0, 1920, 1080, 'url(#v-studio)') + R(0, 820, 1920, 260, '#D3D7DA');
      case 'lab': { let s = R(0, 0, 1920, 1080, '#D9DDE0') + R(0, 760, 1920, 320, '#B9BEC2'); for (let i = 0; i < 9; i++) s += R(40 + i * 210, 80, 190, 600, '#CED3D6', ST(2, '#AEB4B9')); return s + L(0, 760, 1920, 760, '#8E959B', 3); }
      default: return R(0, 0, 1920, 1080, PAPER);
    }
  }

  // ---------- máy móc ----------
  // ---------- phương tiện (nhìn ngang): thân vẽ bằng bezier, lốp có vành và gân, đèn pha / đèn hậu / đèn phanh ----------
  // Ghi khung bao mọi phương tiện vào window.__vehicles để script kiểm va chạm quét (check_collisions.py).
  function reg(o) { if (typeof window === 'undefined') return; (window.__vehicles = window.__vehicles || []).push(Object.assign({ shot: window.__curShot || '' }, o)); }
  // Lốp: gân trên mặt lốp và nan vành quay đúng góc lăn φ = s / r (PHYS.rollAngle).
  function wheel(x, y, r, ang = 0, o = {}) {
    let s = Cc(x, y, r, '#232629', ST(2.2)) + Cc(x, y, r * .86, 'none', `stroke="#3A3E42" stroke-width="${fmt(r * .05)}"`);
    for (let i = 0; i < 16; i++) { const a = ang + i * Math.PI / 8; s += L(x + r * .9 * Math.cos(a), y + r * .9 * Math.sin(a), x + r * .99 * Math.cos(a), y + r * .99 * Math.sin(a), '#121416', Math.max(1.2, r * .07)); }
    s += Cc(x, y, r * .64, o.rim || 'url(#v-steelH)', ST(1.5)) + Cc(x, y, r * .52, '#5E656B', 'opacity=".55"');
    for (let i = 0; i < 5; i++) { const a = ang + i * 2 * Math.PI / 5; s += P(`M${fmt(x + r * .14 * Math.cos(a - .5))} ${fmt(y + r * .14 * Math.sin(a - .5))} L${fmt(x + r * .56 * Math.cos(a - .16))} ${fmt(y + r * .56 * Math.sin(a - .16))} L${fmt(x + r * .56 * Math.cos(a + .16))} ${fmt(y + r * .56 * Math.sin(a + .16))} L${fmt(x + r * .14 * Math.cos(a + .5))} ${fmt(y + r * .14 * Math.sin(a + .5))} Z`, M.steelL, ST(1, M.steelD)); }
    return s + Cc(x, y, r * .15, M.steel, ST(1)) + Cc(x - r * .04, y - r * .04, r * .06, '#FFFFFF', 'opacity=".5"');
  }
  const glow = (x, y, r, c, op = .55) => Cc(x, y, r, c, `opacity="${fmt(op)}" filter="url(#v-soft)"`);
  // Ô tô con nhìn ngang. x = cản sau, y = mặt đường, đầu xe hướng phải (o.flip quay trái). Dài 580·s px; bánh tại x+115·s và x+470·s, r = 36·s.
  function car(x, y, s = 1, o = {}) {
    const k = s, X = v => fmt(x + v * k), Y = v => fmt(y - v * k);
    const ang = PHYS.rollAngle(o.dist || 0, 36 * s); // lăn không trượt
    const paint = o.paint || 'url(#v-carBody)';
    const body = `M${X(10)} ${Y(30)} C${X(-2)} ${Y(56)} ${X(-2)} ${Y(86)} ${X(14)} ${Y(96)} L${X(72)} ${Y(104)} C${X(112)} ${Y(110)} ${X(150)} ${Y(160)} ${X(204)} ${Y(167)} ` +
      `C${X(262)} ${Y(173)} ${X(330)} ${Y(173)} ${X(382)} ${Y(166)} C${X(412)} ${Y(150)} ${X(440)} ${Y(118)} ${X(460)} ${Y(108)} C${X(500)} ${Y(104)} ${X(542)} ${Y(100)} ${X(568)} ${Y(92)} ` +
      `C${X(584)} ${Y(86)} ${X(588)} ${Y(58)} ${X(580)} ${Y(32)} L${X(518)} ${Y(28)} A${fmt(48 * k)} ${fmt(48 * k)} 0 0 0 ${X(422)} ${Y(28)} L${X(163)} ${Y(28)} A${fmt(48 * k)} ${fmt(48 * k)} 0 0 0 ${X(67)} ${Y(28)} Z`;
    let sv = shadowE(x + 290 * k, y + 4, 300 * k, .35) + P(body, paint, ST(2.5));
    sv += P(`M${X(132)} ${Y(110)} C${X(160)} ${Y(148)} ${X(190)} ${Y(158)} ${X(222)} ${Y(160)} L${X(292)} ${Y(161)} L${X(292)} ${Y(110)} Z M${X(306)} ${Y(110)} L${X(306)} ${Y(161)} L${X(372)} ${Y(160)} C${X(398)} ${Y(148)} ${X(426)} ${Y(126)} ${X(444)} ${Y(110)} Z`, 'url(#v-glassDark)', ST(2));
    sv += P(`M${X(150)} ${Y(150)} L${X(200)} ${Y(158)} M${X(316)} ${Y(156)} L${X(360)} ${Y(156)}`, 'none', 'stroke="#FFFFFF" stroke-width="3" opacity=".25"');      // phản chiếu kính
    sv += P(`M${X(40)} ${Y(98)} C${X(160)} ${Y(104)} ${X(400)} ${Y(104)} ${X(560)} ${Y(90)}`, 'none', 'stroke="#FFFFFF" stroke-width="2.5" opacity=".45"');    // vệt sáng vai xe (sáng từ trên trái)
    sv += P(`M${X(300)} ${Y(106)} L${X(300)} ${Y(36)} M${X(446)} ${Y(104)} C${X(440)} ${Y(80)} ${X(430)} ${Y(60)} ${X(426)} ${Y(40)} M${X(120)} ${Y(100)} L${X(120)} ${Y(64)}`, 'none', 'stroke="#5E656B" stroke-width="2"');
    sv += R(x + 330 * k, y - 92 * k, 34 * k, 6 * k, '#5E656B', 'rx="3"') + R(x + 196 * k, y - 92 * k, 34 * k, 6 * k, '#5E656B', 'rx="3"');                       // tay nắm cửa
    sv += P(`M${X(436)} ${Y(116)} l${fmt(18 * k)} ${fmt(-12 * k)} l${fmt(8 * k)} ${fmt(10 * k)} Z`, '#6B7177', ST(1.5));                                           // gương
    // đèn hậu (sáng mờ) / đèn phanh (sáng rực khi giảm tốc)
    const br = !!o.brake;
    sv += P(`M${X(2)} ${Y(86)} L${X(24)} ${Y(92)} L${X(26)} ${Y(72)} L${X(0)} ${Y(70)} Z`, br ? '#FF4A3A' : '#8E2E22', ST(1.5));
    if (br) sv += glow(x + 10 * k, y - 80 * k, 26 * k, '#FF5A40', .7);
    sv += P(`M${X(560)} ${Y(92)} L${X(582)} ${Y(84)} L${X(583)} ${Y(70)} L${X(556)} ${Y(76)} Z`, '#F3EFE4', ST(1.5));
    if (o.lights) sv += glow(x + 600 * k, y - 80 * k, 40 * k, '#FFF4CF', .6);
    sv += R(x + 548 * k, y - 50 * k, 36 * k, 14 * k, '#3A3E42', 'rx="4"') + R(x - 2 * k, y - 52 * k, 30 * k, 14 * k, '#3A3E42', 'rx="4"');                         // cản
    let heads = '';
    if (o.robots) heads = Cc(x + 228 * k, y - 128 * k, 17 * k, 'url(#hw-brassR)', ST(1.5)) + Cc(x + 228 * k, y - 128 * k, 13 * k, 'url(#hw-dial)') + L(x + 228 * k, y - 128 * k, x + 222 * k, y - 138 * k, INK, 2) +
      Cc(x + 340 * k, y - 132 * k, 18 * k, 'url(#hw-obrassR)', ST(1.5)) + Cc(x + 340 * k, y - 132 * k, 11 * k, '#1A1B1D');
    const inner = sv + heads + wheel(x + 115 * k, y - 36 * k, 36 * k, ang) + wheel(x + 470 * k, y - 36 * k, 36 * k, ang);
    reg({ space: 'side', lane: Math.round(y), id: o.id || 'car', x0: x, x1: x + 586 * k, y0: y - 173 * k, y1: y });
    return o.flip ? g(inner, `translate(${fmt(2 * x + 586 * k)} 0) scale(-1 1)`) : inner;
  }
  // Xe tải thùng phẳng nhìn ngang, đầu xe quay trái (o.right để quay phải). x = cản trước, y = mặt đường, dài 700·s px. o.cargo = svg đặt trên sàn thùng (gốc tại x+180·s, y−96·s).
  function truck(x, y, s = 1, o = {}) {
    const k = s, X = v => fmt(x + v * k), Y = v => fmt(y - v * k);
    const ang = -PHYS.rollAngle(o.dist || 0, 40 * s);
    let sv = shadowE(x + 350 * k, y + 4, 360 * k, .35);
    sv += R(x + 150 * k, y - 74 * k, 545 * k, 26 * k, '#33383D', ST(2));                                                                                       // khung gầm
    sv += P(`M${X(12)} ${Y(40)} L${X(4)} ${Y(140)} C${X(4)} ${Y(196)} ${X(26)} ${Y(218)} ${X(74)} ${Y(220)} L${X(150)} ${Y(220)} C${X(166)} ${Y(220)} ${X(174)} ${Y(210)} ${X(174)} ${Y(194)} L${X(174)} ${Y(40)} Z`, o.paint || 'url(#v-truck)', ST(2.5));
    sv += P(`M${X(12)} ${Y(146)} C${X(14)} ${Y(186)} ${X(30)} ${Y(204)} ${X(64)} ${Y(206)} L${X(64)} ${Y(146)} Z M${X(78)} ${Y(206)} L${X(156)} ${Y(206)} L${X(156)} ${Y(146)} L${X(78)} ${Y(146)} Z`, 'url(#v-glassDark)', ST(2));
    sv += P(`M${X(20)} ${Y(190)} L${X(46)} ${Y(198)}`, 'none', 'stroke="#FFFFFF" stroke-width="3" opacity=".3"') + L(x + 72 * k, y - 140 * k, x + 72 * k, y - 50 * k, '#7E7868', 2) + R(x + 120 * k, y - 128 * k, 30 * k, 6 * k, '#6E6858', 'rx="3"');
    sv += R(x - 6 * k, y - 74 * k, 22 * k, 34 * k, '#3A3E42', 'rx="4"') + P(`M${X(2)} ${Y(98)} L${X(14)} ${Y(98)} L${X(14)} ${Y(80)} L${X(0)} ${Y(80)} Z`, '#F3EFE4', ST(1.5));      // cản trước, đèn pha
    if (o.lights) sv += glow(x - 10 * k, y - 88 * k, 40 * k, '#FFF4CF', .6);
    sv += R(x + 180 * k, y - 96 * k, 515 * k, 22 * k, 'url(#hw-woodV)', ST(2));                                                                                // sàn thùng
    if (o.cargo) sv += g(o.cargo, `translate(${fmt(x + 180 * k)} ${fmt(y - 96 * k)})`);
    sv += R(x + 180 * k, y - 128 * k, 515 * k, 32 * k, 'url(#hw-woodV)', ST(2) + ' opacity=".92"');                                                         // thành thùng thấp
    for (let i = 0; i <= 5; i++) sv += R(x + (180 + i * 101) * k, y - 132 * k, 8 * k, 38 * k, '#33383D');
    const br = !!o.brake;
    sv += R(x + 690 * k, y - 94 * k, 10 * k, 20 * k, br ? '#FF4A3A' : '#8E2E22', ST(1.2)); if (br) sv += glow(x + 700 * k, y - 84 * k, 24 * k, '#FF5A40', .7);
    sv += P(`M${X(46)} ${Y(40)} A${fmt(52 * k)} ${fmt(52 * k)} 0 0 1 ${X(146)} ${Y(40)}`, 'none', ST(5 * k, '#33383D'));                                     // vè bánh trước
    sv += P(`M${X(448)} ${Y(74)} C${X(460)} ${Y(104)} ${X(640)} ${Y(104)} ${X(652)} ${Y(74)}`, '#3A3E42', ST(2));                                              // vè bánh sau
    sv += wheel(x + 96 * k, y - 40 * k, 40 * k, ang) + wheel(x + 500 * k, y - 40 * k, 40 * k, ang) + wheel(x + 600 * k, y - 40 * k, 40 * k, ang);
    reg({ space: 'side', lane: Math.round(y), id: o.id || 'truck', x0: x - 6 * k, x1: x + 700 * k, y0: y - 220 * k, y1: y });
    return o.right ? g(sv, `translate(${fmt(2 * x + 700 * k)} 0) scale(-1 1)`) : sv;
  }
  // Xe máy tay ga nhìn ngang có người lái, đầu xe hướng phải. x = sau bánh sau, y = mặt đường.
  function scooter(x, y, s = 1, o = {}) {
    const k = s, X = v => fmt(x + v * k), Y = v => fmt(y - v * k);
    const ang = PHYS.rollAngle(o.dist || 0, 22 * s);
    let sv = shadowE(x + 80 * k, y + 3, 90 * k, .3);
    sv += P(`M${X(14)} ${Y(44)} C${X(10)} ${Y(70)} ${X(30)} ${Y(86)} ${X(60)} ${Y(86)} L${X(98)} ${Y(84)} C${X(110)} ${Y(70)} ${X(118)} ${Y(56)} ${X(126)} ${Y(48)} L${X(140)} ${Y(118)} L${X(152)} ${Y(118)} L${X(150)} ${Y(66)} C${X(158)} ${Y(56)} ${X(160)} ${Y(42)} ${X(150)} ${Y(34)} L${X(40)} ${Y(30)} Z`, o.paint || '#9EA4AA', ST(2));
    sv += P(`M${X(34)} ${Y(86)} C${X(40)} ${Y(98)} ${X(92)} ${Y(98)} ${X(98)} ${Y(86)} Z`, '#2E3236', ST(1.5));                                                  // yên
    sv += L(x + 146 * k, y - 118 * k, x + 128 * k, y - 124 * k, '#33383D', 5 * k) + P(`M${X(150)} ${Y(112)} l${fmt(8 * k)} ${fmt(-4 * k)} l0 ${fmt(10 * k)} Z`, '#F3EFE4', ST(1));
    sv += R(x + 2 * k, y - 72 * k, 8 * k, 10 * k, o.brake ? '#FF4A3A' : '#8E2E22', ST(1)); if (o.brake) sv += glow(x + 4 * k, y - 66 * k, 16 * k, '#FF5A40', .7);
    if (o.rider !== false) sv += P(`M${X(56)} ${Y(92)} C${X(52)} ${Y(130)} ${X(62)} ${Y(160)} ${X(80)} ${Y(168)} L${X(96)} ${Y(162)} C${X(110)} ${Y(150)} ${X(124)} ${Y(134)} ${X(132)} ${Y(124)} L${X(124)} ${Y(116)} C${X(110)} ${Y(126)} ${X(96)} ${Y(136)} ${X(88)} ${Y(140)} L${X(90)} ${Y(96)} Z`, '#6E7378', ST(2)) +
      P(`M${X(86)} ${Y(96)} L${X(118)} ${Y(62)} L${X(126)} ${Y(66)}`, 'none', ST(9 * k, '#4A4E52')) + Cc(x + 84 * k, y - 182 * k, 17 * k, '#5D6166', ST(2)) + P(`M${X(70)} ${Y(186)} C${X(76)} ${Y(204)} ${X(100)} ${Y(202)} ${X(101)} ${Y(184)} Z`, '#3A3E42', ST(1.5));
    sv += wheel(x + 24 * k, y - 22 * k, 22 * k, ang) + wheel(x + 140 * k, y - 22 * k, 22 * k, ang);
    reg({ space: 'side', lane: Math.round(y), id: o.id || 'scooter', x0: x, x1: x + 162 * k, y0: y - 200 * k, y1: y });
    return sv;
  }

  // ---------- phương tiện nhìn từ trên (top view). Gốc = tâm thân xe, đầu xe hướng +x cục bộ; k = px/m. ----------
  function lightsTop(len, wid, k, brake) {
    const a = -len / 2 * k, b = wid / 2 * k;
    return P(`M${fmt(a + 1)} ${fmt(-b + 3)} q0 ${fmt(.22 * k)} ${fmt(.12 * k)} ${fmt(.3 * k)} h${fmt(-.12 * k + 2)} Z`, 'none') +
      R(a - 1, -b + 2, .12 * k, .32 * k, brake ? '#FF4A3A' : '#8E2E22', 'rx="2"') + R(a - 1, b - 2 - .32 * k, .12 * k, .32 * k, brake ? '#FF4A3A' : '#8E2E22', 'rx="2"') +
      (brake ? glow(a, -b + .2 * k, .55 * k, '#FF5A40', .8) + glow(a, b - .2 * k, .55 * k, '#FF5A40', .8) : '');
  }
  function carTop(x, y, psi, k, o = {}) {
    const Ln = (o.len || 4.6) * k, W = (o.wid || 1.8) * k, a = Ln / 2, b = W / 2, wb = (o.wb || 2.7) * k, ra = -a + (o.rear || .95) * k, fa = ra + wb;
    const st = (o.steer || 0) * 180 / Math.PI, tw = .62 * k, th = .22 * k;
    const tyre = (cx, cy, ang) => g(R(-tw / 2, -th / 2, tw, th, '#1E2023', 'rx="2"'), `translate(${fmt(cx)} ${fmt(cy)}) rotate(${fmt(ang)})`);
    let s = tyre(ra, -b + th / 2, 0) + tyre(ra, b - th / 2, 0) + tyre(fa, -b + th / 2, st) + tyre(fa, b - th / 2, st);
    const body = `M${fmt(-a + .2 * k)} ${fmt(-b)} C${fmt(-a + .02 * k)} ${fmt(-b + .05 * k)} ${fmt(-a)} ${fmt(-b + .3 * k)} ${fmt(-a)} ${fmt(-b + .5 * k)} L${fmt(-a)} ${fmt(b - .5 * k)} C${fmt(-a)} ${fmt(b - .3 * k)} ${fmt(-a + .02 * k)} ${fmt(b - .05 * k)} ${fmt(-a + .2 * k)} ${fmt(b)} ` +
      `L${fmt(a - .7 * k)} ${fmt(b)} C${fmt(a - .2 * k)} ${fmt(b - .02 * k)} ${fmt(a)} ${fmt(b - .3 * k)} ${fmt(a)} ${fmt(b - .6 * k)} L${fmt(a)} ${fmt(-b + .6 * k)} C${fmt(a)} ${fmt(-b + .3 * k)} ${fmt(a - .2 * k)} ${fmt(-b + .02 * k)} ${fmt(a - .7 * k)} ${fmt(-b)} Z`;
    s += P(body, o.paint || 'url(#v-carBody)', ST(2.2));
    const rw = -a + .75 * k, rf = -a + 1.15 * k, fr = a - 1.75 * k, fw = a - 1.2 * k;                                                                      // kính sau, nóc, kính lái
    s += P(`M${fmt(rw)} ${fmt(-b + .2 * k)} L${fmt(rf)} ${fmt(-b + .28 * k)} L${fmt(rf)} ${fmt(b - .28 * k)} L${fmt(rw)} ${fmt(b - .2 * k)} Z M${fmt(fr)} ${fmt(-b + .28 * k)} L${fmt(fw)} ${fmt(-b + .16 * k)} L${fmt(fw)} ${fmt(b - .16 * k)} L${fmt(fr)} ${fmt(b - .28 * k)} Z`, 'url(#v-glassDark)', ST(1.2));
    s += R(rf, -b + .28 * k, fr - rf, W - .56 * k, o.roof || '#B8BEC3', ST(1.2) + ' rx="4"') + L(rf + 4, -b + .34 * k, fr - 4, -b + .34 * k, '#FFFFFF', 1.5, 'opacity=".5"');
    s += P(`M${fmt(fw - .1 * k)} ${fmt(-b)} l${fmt(.12 * k)} ${fmt(-.2 * k)} l${fmt(.14 * k)} 0 l0 ${fmt(.2 * k)} Z M${fmt(fw - .1 * k)} ${fmt(b)} l${fmt(.12 * k)} ${fmt(.2 * k)} l${fmt(.14 * k)} 0 l0 ${fmt(-.2 * k)} Z`, '#6B7177', ST(1));
    s += R(a - .12 * k, -b + .14 * k, .1 * k, .35 * k, '#F3EFE4', 'rx="2"') + R(a - .12 * k, b - .49 * k, .1 * k, .35 * k, '#F3EFE4', 'rx="2"');
    s += lightsTop(o.len || 4.6, o.wid || 1.8, k, o.brake);
    if (o.label) s += g(T(0, 6, o.label, Math.min(.5 * k, 30), { w: 800, c: '#F4F0E6' }), `rotate(${fmt(-psi * 180 / Math.PI)})`);
    return g(shadowE(0, b + 4, a * 1.05, .25) + s, `translate(${fmt(x)} ${fmt(y)}) rotate(${fmt(psi * 180 / Math.PI)})`);
  }
  function truckTop(x, y, psi, k, o = {}) {
    const Ln = (o.len || 8) * k, W = (o.wid || 2.45) * k, a = Ln / 2, b = W / 2, cab = 2.1 * k;
    let s = '';
    for (const ax of [-a + 1.2 * k, -a + 2.3 * k, a - 1.0 * k]) s += R(ax - .45 * k, -b - 1, .9 * k, .28 * k, '#1E2023', 'rx="2"') + R(ax - .45 * k, b - .28 * k + 1, .9 * k, .28 * k, '#1E2023', 'rx="2"');
    s += R(-a, -b + .1 * k, Ln - cab - .1 * k, W - .2 * k, 'url(#hw-woodV)', ST(2.2)) + R(-a + 2, -b + .1 * k + 2, Ln - cab - .1 * k - 4, W - .2 * k - 4, 'none', ST(5, '#5E4532'));    // sàn + thành
    for (let i = 1; i < 6; i++) s += L(-a + i * (Ln - cab) / 6, -b + .2 * k, -a + i * (Ln - cab) / 6, b - .2 * k, '#3E2E24', 1, 'opacity=".4"');
    // hàng trên thùng: máy 1860 nằm ngang (khối xi lanh + bệ) và bánh đà đứng ở phía trái xe (nhìn từ trên thấy là một dải hẹp)
    const ex = -a + 1.0 * k;
    s += R(ex, -.35 * k, 3.2 * k, 1.0 * k, 'url(#v-iron)', ST(2) + ' rx="3"') + R(ex + .5 * k, -.25 * k, 1.4 * k, .8 * k, 'url(#hw-ironV)', ST(1.5)) + R(ex + .7 * k, -.15 * k, .9 * k, .3 * k, 'url(#hw-brass)', ST(1));
    s += R(ex + 2.05 * k, -b + .12 * k, 1.56 * k, .22 * k, '#4F555B', ST(1.5) + ' rx="3"') + L(ex + 2.83 * k, -b + .3 * k, ex + 2.83 * k, -.3 * k, M.steelD, .16 * k);
    s += P(`M${fmt(a - cab)} ${fmt(-b)} L${fmt(a - .3 * k)} ${fmt(-b)} C${fmt(a - .05 * k)} ${fmt(-b)} ${fmt(a)} ${fmt(-b + .25 * k)} ${fmt(a)} ${fmt(-b + .5 * k)} L${fmt(a)} ${fmt(b - .5 * k)} C${fmt(a)} ${fmt(b - .25 * k)} ${fmt(a - .05 * k)} ${fmt(b)} ${fmt(a - .3 * k)} ${fmt(b)} L${fmt(a - cab)} ${fmt(b)} Z`, o.paint || 'url(#v-truck)', ST(2.2));
    s += R(a - .55 * k, -b + .15 * k, .3 * k, W - .3 * k, 'url(#v-glassDark)', 'rx="3"') + R(a - cab + .2 * k, -b + .2 * k, cab - .9 * k, W - .4 * k, '#CFC9B8', ST(1) + ' rx="4"');
    s += R(a - .1 * k, -b + .1 * k, .08 * k, .4 * k, '#F3EFE4') + R(a - .1 * k, b - .5 * k, .08 * k, .4 * k, '#F3EFE4');
    s += lightsTop(o.len || 8, o.wid || 2.45, k, o.brake);
    if (o.label) s += g(R(-34, -18, 68, 32, '#F4F0E6', `rx="5" ${ST(1.5)}`) + T(0, 7, o.label, 20, { w: 800 }), `translate(${fmt(-a + 3.6 * k)} ${fmt(b * .45)}) rotate(${fmt(-psi * 180 / Math.PI)})`);
    return g(shadowE(0, b + 4, a * 1.05, .25) + s, `translate(${fmt(x)} ${fmt(y)}) rotate(${fmt(psi * 180 / Math.PI)})`);
  }
  function scooterTop(x, y, psi, k, o = {}) {
    const a = (o.len || 1.9) / 2 * k, b = (o.wid || .75) / 2 * k;
    let s = R(-a, -.06 * k, .5 * k, .12 * k, '#1E2023', 'rx="2"') + R(a - .5 * k, -.06 * k, .5 * k, .12 * k, '#1E2023', 'rx="2"');
    s += P(`M${fmt(-a + .2 * k)} ${fmt(-b * .55)} C${fmt(-a)} ${fmt(-b * .5)} ${fmt(-a)} ${fmt(b * .5)} ${fmt(-a + .2 * k)} ${fmt(b * .55)} L${fmt(a - .3 * k)} ${fmt(b * .4)} C${fmt(a)} ${fmt(b * .3)} ${fmt(a)} ${fmt(-b * .3)} ${fmt(a - .3 * k)} ${fmt(-b * .4)} Z`, '#9EA4AA', ST(1.5));
    s += L(a - .45 * k, -b, a - .45 * k, b, '#33383D', .07 * k) + Cc(-.05 * k, 0, .22 * k, '#5D6166', ST(1.5)) + R(-a - 1, -.08 * k, .08 * k, .16 * k, o.brake ? '#FF4A3A' : '#8E2E22');
    return g(s, `translate(${fmt(x)} ${fmt(y)}) rotate(${fmt(psi * 180 / Math.PI)})`);
  }

  // ---------- phối cảnh 3D cho góc nhìn thứ nhất (pinhole) ----------
  // Máy quay: {x, y, z (độ cao mắt), psi (hướng nhìn), f (tiêu cự px), cx, cy (tâm ảnh, cy = đường chân trời)}.
  // Toạ độ máy quay: tiến = d·(cosψ, sinψ), phải = d·(−sinψ, cosψ), lên = Z − z. Chiếu: u = cx + f·phải/tiến, v = cy − f·lên/tiến.
  // Đa giác bị cắt ở mặt phẳng gần (tiến ≥ 0,35 m) theo Sutherland–Hodgman, nên đường dài chạy qua sau lưng máy quay vẫn đúng.
  const NEAR = .35;
  function toCam(cam, X, Y, Z) { const dx = X - cam.x, dy = Y - cam.y, c = Math.cos(cam.psi), s = Math.sin(cam.psi); return [dx * c + dy * s, -dx * s + dy * c, Z - cam.z]; }
  function projC(cam, p) { return [cam.cx + cam.f * p[1] / p[0], cam.cy - cam.f * p[2] / p[0]]; }
  function clipNear(ps) { const out = []; for (let i = 0; i < ps.length; i++) { const A = ps[i], B = ps[(i + 1) % ps.length], ia = A[0] >= NEAR, ib = B[0] >= NEAR;
      if (ia) out.push(A); if (ia !== ib) { const u = (NEAR - A[0]) / (B[0] - A[0]); out.push([NEAR, A[1] + u * (B[1] - A[1]), A[2] + u * (B[2] - A[2])]); } } return out; }
  function poly3(cam, pts, fill, extra = '') { // pts: [[X,Y,Z],...] thế giới → {d, svg}
    const cs = pts.map(p => toCam(cam, p[0], p[1], p[2])); const cl = clipNear(cs); if (cl.length < 3) return null;
    const pr = cl.map(p => projC(cam, p)); let minu = 1e9, maxu = -1e9, minv = 1e9, maxv = -1e9;
    for (const [u, v] of pr) { minu = Math.min(minu, u); maxu = Math.max(maxu, u); minv = Math.min(minv, v); maxv = Math.max(maxv, v); }
    if (maxu < -50 || minu > cam.W + 50 || maxv < -50 || minv > cam.H + 50) return null;
    const d = cs.reduce((a, p) => a + p[0], 0) / cs.length;
    return { d, svg: `<path d="M${pr.map(p => fmt(p[0]) + ' ' + fmt(p[1])).join(' L')} Z" fill="${fill}" ${extra}/>` };
  }
  const hex2 = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const shade = (h, k) => '#' + hex2(h).map(v => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, '0')).join('');
  const LIGHT = (() => { const v = [-.45, -.35, .82], n = Math.hypot(...v); return v.map(x => x / n); })(); // ánh sáng chính từ trên bên trái (phía −x, −y)
  // Vật thể đùn: mặt cắt dọc (a, z) đùn theo bề ngang b ∈ [b0, b1], đặt tại (cx, cy, ψ). Chỉ vẽ mặt quay về máy quay (vật lồi). Trả mảng mặt {d, svg}.
  function extrude(cam, cx, cy, psi, prof, b0, b1, color, o = {}) {
    const c = Math.cos(psi), s = Math.sin(psi), W = (a, b, z) => [cx + a * c - b * s, cy + a * s + b * c, z];
    const cen = prof.reduce((q, p) => [q[0] + p[0] / prof.length, q[1] + p[1] / prof.length], [0, 0]), C = W(cen[0], (b0 + b1) / 2, cen[1]);
    const faces = [], E = [cam.x, cam.y, cam.z];
    const add = (pts, col, tag) => {
      const u = pts[1].map((v, i) => v - pts[0][i]), v = pts[2].map((x, i) => x - pts[0][i]);
      let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const nl = Math.hypot(...n) || 1; n = n.map(x => x / nl);
      const F = pts.reduce((q, p) => q.map((x, i) => x + p[i] / pts.length), [0, 0, 0]);
      if (n[0] * (F[0] - C[0]) + n[1] * (F[1] - C[1]) + n[2] * (F[2] - C[2]) < 0) n = n.map(x => -x);
      if (n[0] * (E[0] - F[0]) + n[1] * (E[1] - F[1]) + n[2] * (E[2] - F[2]) <= 1e-6) return;
      const lit = .62 + .38 * Math.max(0, -(n[0] * LIGHT[0] + n[1] * LIGHT[1]) + n[2] * LIGHT[2]);
      const fill = col.startsWith('#') ? shade(col, lit) : col;
      const f = poly3(cam, pts, fill, o.stroke || `stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"`); if (f) { f.tag = tag; f.n = n; faces.push(f); }
    };
    add(prof.map(p => W(p[0], b0, p[1])), color, 'sideL'); add(prof.map(p => W(p[0], b1, p[1])), color, 'sideR');
    for (let i = 0; i < prof.length; i++) { const A = prof[i], B = prof[(i + 1) % prof.length]; const col = (o.edgeColors && o.edgeColors[i]) || color;
      add([W(A[0], b0, A[1]), W(B[0], b0, B[1]), W(B[0], b1, B[1]), W(A[0], b1, A[1])], col, 'e' + i); }
    return faces;
  }
  const box3 = (cam, cx, cy, psi, a0, a1, b0, b1, z0, z1, color, o) => extrude(cam, cx, cy, psi, [[a0, z0], [a1, z0], [a1, z1], [a0, z1]], b0, b1, color, o);
  // đĩa thẳng đứng trong mặt phẳng (a, z) tại bề ngang b (bánh xe, bánh đà); n điểm. Dùng chung cho lốp và vành.
  function disc3(cam, cx, cy, psi, a, b, z, r, fill, n = 18, extra = '') {
    const c = Math.cos(psi), s = Math.sin(psi), pts = [];
    for (let i = 0; i < n; i++) { const t = i * 2 * Math.PI / n; const aa = a + r * Math.cos(t), zz = z + r * Math.sin(t); pts.push([cx + aa * c - b * s, cy + aa * s + b * c, zz]); }
    return poly3(cam, pts, fill, extra);
  }
  function spokes3(cam, cx, cy, psi, a, b, z, r, ang, k = 5, col = M.steelL, w = 2) {
    const c = Math.cos(psi), s = Math.sin(psi); let out = '';
    const pt = (aa, zz) => { const p = toCam(cam, cx + aa * c - b * s, cy + aa * s + b * c, zz); return p[0] < NEAR ? null : projC(cam, p); };
    const o = pt(a, z); if (!o) return '';
    for (let i = 0; i < k; i++) { const t = ang + i * 2 * Math.PI / k, q = pt(a + r * Math.cos(t), z + r * Math.sin(t)); if (q) out += L(o[0], o[1], q[0], q[1], col, w); }
    return out;
  }
  // Bánh xe 3D: lốp + vành + nan quay theo góc lăn; chỉ vẽ bánh phía máy quay nhìn thấy.
  function wheel3(cam, V, a, side, r, wid, ang) {
    const b = side * (wid / 2 + .02), c = Math.cos(V.psi), s = Math.sin(V.psi);
    const wx = V.cx + a * c - b * s, wy = V.cy + a * s + b * c, nx = -s * side, ny = c * side;
    if (nx * (cam.x - wx) + ny * (cam.y - wy) <= 0) return null;
    const t = disc3(cam, V.cx, V.cy, V.psi, a, b, r, r, '#202326', 20, `stroke="${INK}" stroke-width="1.2"`); if (!t) return null;
    const rim = disc3(cam, V.cx, V.cy, V.psi, a, b + side * .01, r, r * .6, '#9AA3AB', 14, `stroke="${M.steelD}" stroke-width="1"`);
    return { d: t.d - .2, svg: t.svg + (rim ? rim.svg : '') + spokes3(cam, V.cx, V.cy, V.psi, a, b + side * .02, r, r * .55, ang, 5, M.steelD, Math.max(1, cam.f * .03 / t.d)) };
  }
  // tấm biển phẳng có chữ, nằm trên mặt bên (a0..a1, z0..z1) tại bề ngang b, chữ không bị lật gương
  function sign3(cam, V, a0, a1, z0, z1, b, text, o = {}) {
    const c = Math.cos(V.psi), s = Math.sin(V.psi), W = (a, z) => [V.cx + a * c - b * s, V.cy + a * s + b * c, z];
    const f = poly3(cam, [W(a0, z0), W(a1, z0), W(a1, z1), W(a0, z1)], o.fill || '#F4F0E6', `stroke="${INK}" stroke-width="1.5"`); if (!f) return null;
    const P0 = toCam(cam, ...W(a0, z1)), P1 = toCam(cam, ...W(a1, z1)), P2 = toCam(cam, ...W(a0, z0)); if (Math.min(P0[0], P1[0], P2[0]) < NEAR) return f;
    let [tl, tr, bl] = [projC(cam, P0), projC(cam, P1), projC(cam, P2)];
    let m = [(tr[0] - tl[0]) / 100, (tr[1] - tl[1]) / 100, (bl[0] - tl[0]) / 40, (bl[1] - tl[1]) / 40, tl[0], tl[1]];
    if (m[0] * m[3] - m[1] * m[2] < 0) { const br = projC(cam, toCam(cam, ...W(a1, z0))); m = [(tl[0] - tr[0]) / 100, (tl[1] - tr[1]) / 100, (br[0] - tr[0]) / 40, (br[1] - tr[1]) / 40, tr[0], tr[1]]; }
    f.svg += `<g transform="matrix(${m.map(fmt).join(' ')})"><text x="50" y="31" font-family="Inter, sans-serif" font-size="28" font-weight="800" text-anchor="middle" fill="${INK}">${text}</text></g>`;
    return f;
  }
  // đèn (hậu/phanh/pha) dạng ô nhỏ trên mặt trước/sau; sáng rực + quầng khi o.on
  function lamp3(cam, V, a, b, z, w, h, col, on, glowCol) {
    const c = Math.cos(V.psi), s = Math.sin(V.psi), W = (bb, zz) => [V.cx + a * c - bb * s, V.cy + a * s + bb * c, zz];
    const f = poly3(cam, [W(b - w / 2, z - h / 2), W(b + w / 2, z - h / 2), W(b + w / 2, z + h / 2), W(b - w / 2, z + h / 2)], col, `stroke="${INK}" stroke-width=".8"`);
    if (!f) return null; f.d -= .05;
    if (on) { const p = toCam(cam, ...W(b, z)); if (p[0] > NEAR) { const q = projC(cam, p), r = Math.max(6, cam.f * .35 / p[0]); f.svg += glow(q[0], q[1], r, glowCol, .75); } }
    return f;
  }
  // Ô tô 3D. V = {cx, cy, psi, s (quãng đã đi), brake}. Mặt cắt dọc kiểu sedan, đơn vị m, gốc tại tâm thân xe trên mặt đất.
  const CAR_PROF = [[-2.3, .3], [2.3, .3], [2.32, .62], [2.2, .86], [1.35, 1.02], [.45, 1.45], [-.9, 1.45], [-1.6, 1.03], [-2.2, .98], [-2.32, .8]];
  function car3(cam, V, o = {}) {
    const col = o.color || '#9EA4AA', parts = [];
    const glass = 'url(#v-glassDark)';
    const faces = extrude(cam, V.cx, V.cy, V.psi, CAR_PROF, -.9, .9, col, { edgeColors: { 4: glass, 6: glass } });
    const sideWin = side => { const c = Math.cos(V.psi), s = Math.sin(V.psi), b = side * .905, W = (a, z) => [V.cx + a * c - b * s, V.cy + a * s + b * c, z];
      const nx = -s * side, ny = c * side; if (nx * (cam.x - V.cx) + ny * (cam.y - V.cy) <= 0) return null;
      return poly3(cam, [W(-1.5, 1.05), W(-.88, 1.4), W(.42, 1.41), W(1.25, 1.05)], glass, `stroke="${INK}" stroke-width="1"`); };
    for (const side of [-1, 1]) { const w = sideWin(side); if (w) { w.d -= .1; faces.push(w); } }
    const ang = PHYS.rollAngle(V.s || 0, .32);
    for (const a of [-1.35, 1.35]) for (const side of [-1, 1]) { const w = wheel3(cam, V, a, side, .32, 1.8, ang); if (w) parts.push(w); }
    for (const side of [-1, 1]) {
      const t = lamp3(cam, V, -2.33, side * .68, .72, .32, .14, V.brake ? '#FF4A3A' : '#8E2E22', V.brake, '#FF5A40'); if (t) faces.push(t);
      const h = lamp3(cam, V, 2.33, side * .66, .66, .3, .12, '#F3EFE4', o.lights, '#FFF4CF'); if (h) faces.push(h);
    }
    const all = faces.concat(parts); all.sort((p, q) => q.d - p.d);
    const d = all.length ? Math.min(...all.map(x => x.d)) : 1e9;
    return { d, svg: all.map(x => x.svg).join('') };
  }
  // Xe tải thùng phẳng 3D chở máy 1860 (bánh đà đứng ở phía trái xe — phía tâm đường).
  function truck3(cam, V, o = {}) {
    const parts = [], push = f => { if (f) { if (Array.isArray(f)) parts.push(...f); else parts.push(f); } };
    const glass = 'url(#v-glassDark)', tc = '#CFC6B0';
    // cabin thấp (nóc 2,35 m) để bánh đà cao 2,73 m nhô lên trên nóc khi nhìn từ phía trước
    push(extrude(cam, V.cx, V.cy, V.psi, [[1.95, .55], [4.0, .55], [4.0, 1.3], [3.7, 2.25], [3.45, 2.35], [1.95, 2.35]], -1.2, 1.2, tc, { edgeColors: { 2: glass } }));
    for (const side of [-1, 1]) { const c = Math.cos(V.psi), sn = Math.sin(V.psi), b = side * 1.21, Wp = (a, z) => [V.cx + a * c - b * sn, V.cy + a * sn + b * c, z];
      if ((-sn * side) * (cam.x - V.cx) + (c * side) * (cam.y - V.cy) > 0) { const f = poly3(cam, [Wp(2.6, 1.4), Wp(3.75, 1.4), Wp(3.5, 2.15), Wp(2.6, 2.15)], glass, `stroke="${INK}" stroke-width="1"`); if (f) { f.d -= .1; parts.push(f); } } }
    push(box3(cam, V.cx, V.cy, V.psi, -4.0, 1.95, -.85, .85, .45, .95, '#3A3E42'));
    push(box3(cam, V.cx, V.cy, V.psi, -4.0, 1.9, -1.22, 1.22, .95, 1.15, '#7A5A40'));
    const eng = [], E = f => { if (f) eng.push(...(Array.isArray(f) ? f : [f])); };
    E(box3(cam, V.cx, V.cy, V.psi, -3.4, .6, -.55, .55, 1.15, 1.35, '#5B6168'));            // bệ gang
    E(box3(cam, V.cx, V.cy, V.psi, -3.2, -1.6, -.42, .42, 1.35, 2.05, '#6B7177'));           // khối xi lanh nằm ngang
    E(box3(cam, V.cx, V.cy, V.psi, -2.9, -1.9, -.3, .3, 2.05, 2.22, '#B08A3E'));             // hộp van đồng thau
    E(box3(cam, V.cx, V.cy, V.psi, -1.6, -.1, -.12, .12, 1.62, 1.78, '#9AA3AB'));            // cần piston
    const fw = b => { const out = [], ring = disc3(cam, V.cx, V.cy, V.psi, .3, b, 1.95, .78, '#4F555B', 28, `stroke="${INK}" stroke-width="1.4"`);
      if (!ring) return out; const hole = disc3(cam, V.cx, V.cy, V.psi, .3, b, 1.95, .64, '#2B2F33', 28, `stroke="${INK}" stroke-width="1"`);
      ring.svg += (hole ? hole.svg : '') + spokes3(cam, V.cx, V.cy, V.psi, .3, b, 1.95, .64, .35, 6, '#6B7177', Math.max(1.5, cam.f * .07 / ring.d)) +
        (disc3(cam, V.cx, V.cy, V.psi, .3, b, 1.95, .1, '#B08A3E', 10, `stroke="${INK}" stroke-width="1"`) || { svg: '' }).svg; out.push(ring); return out; };
    E(fw(-.72)); E(box3(cam, V.cx, V.cy, V.psi, .1, .5, -.75, .55, 1.15, 1.95, '#4F555B'));
    eng.sort((p, q) => q.d - p.d); const engD = Math.min(...eng.map(x => x.d).concat([1e9]));
    parts.push({ d: engD + .01, svg: eng.map(x => x.svg).join('') });
    for (const side of [-1, 1]) push(box3(cam, V.cx, V.cy, V.psi, -4.0, 1.9, side * 1.22 - .05, side * 1.22 + .05, 1.15, 1.5, '#6E5038'));  // thành thùng thấp
    { const f = sign3(cam, V, -3.95, -2.35, 1.45, 2.1, -1.3, '1860'); if (f) { f.d -= .6; parts.push(f); } }  // biển dựng trên thành thùng, phía tâm đường
    const ang = PHYS.rollAngle(V.s || 0, .5);
    for (const a of [-2.7, -1.6, 2.9]) for (const side of [-1, 1]) push(wheel3(cam, V, a, side, .5, 2.3, ang));
    for (const side of [-1, 1]) { push(lamp3(cam, V, -4.03, side * 1.0, 1.0, .25, .16, V.brake ? '#FF4A3A' : '#8E2E22', V.brake, '#FF5A40')); push(lamp3(cam, V, 4.04, side * .9, 1.05, .32, .18, '#F3EFE4', o.lights, '#FFF4CF')); }
    parts.sort((p, q) => q.d - p.d);
    return { d: Math.min(...parts.map(x => x.d).concat([1e9])), svg: parts.map(x => x.svg).join('') };
  }
  function scooter3(cam, V) {
    const parts = [];
    const push = f => { if (f) { if (Array.isArray(f)) parts.push(...f); else parts.push(f); } };
    push(extrude(cam, V.cx, V.cy, V.psi, [[-.95, .25], [.75, .25], [.9, 1.0], [.7, 1.05], [.3, .5], [-.4, .55], [-.95, .8]], -.3, .3, '#9EA4AA'));
    push(box3(cam, V.cx, V.cy, V.psi, -.45, .05, -.22, .22, .8, 1.45, '#8A939B'));
    const hp = toCam(cam, V.cx, V.cy, 1.62); if (hp[0] > NEAR) { const q = projC(cam, hp); parts.push({ d: hp[0] - .1, svg: Cc(q[0], q[1], cam.f * .15 / hp[0], '#5D6166', ST(1.2)) }); }
    const ang = PHYS.rollAngle(V.s || 0, .27);
    for (const a of [-.65, .65]) for (const side of [-1, 1]) push(wheel3(cam, V, a, side, .27, .2, ang));
    push(lamp3(cam, V, -.97, 0, .72, .16, .1, V.brake ? '#FF4A3A' : '#8E2E22', V.brake, '#FF5A40'));
    parts.sort((p, q) => q.d - p.d);
    return { d: Math.min(...parts.map(x => x.d).concat([1e9])), svg: parts.map(x => x.svg).join('') };
  }
  // Đường phố phối cảnh: bầu trời, mặt đường 2+2 làn, vạch, vỉa hè, nhà hai bên, cột đèn. Vạch đứt cố định trong thế giới (dài 3 m, chu kỳ 12 m) nên trôi về phía người xem đúng tốc độ xe.
  const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  function street3(cam, vehicles, o = {}) {
    const W = cam.W, H = cam.H, x0 = cam.x - 160, x1 = cam.x + 220;
    let s = R(0, 0, W, cam.cy + 1, 'url(#v-sky)') + R(0, cam.cy, W, H - cam.cy, '#8E9194');
    const gnd = (xa, xb, ya, yb, fill, ex = '') => { const f = poly3(cam, [[xa, ya, 0], [xb, ya, 0], [xb, yb, 0], [xa, yb, 0]], fill, ex); return f ? f.svg : ''; };
    s += gnd(x0, x1, -7, 7, '#5A5E62') + gnd(x0, x1, 7, 10.5, '#A9A59D') + gnd(x0, x1, -10.5, -7, '#A9A59D') + gnd(x0, x1, 6.85, 7.05, '#7E7A73') + gnd(x0, x1, -7.05, -6.85, '#7E7A73');
    s += gnd(x0, x1, -.2, -.08, '#CDBE93') + gnd(x0, x1, .08, .2, '#CDBE93') + gnd(x0, x1, 6.6, 6.72, '#E5E2DA') + gnd(x0, x1, -6.72, -6.6, '#E5E2DA');
    for (let k = Math.floor(x0 / 12); k * 12 < x1; k++) for (const y of [-3.5, 3.5]) s += gnd(k * 12, k * 12 + 3, y - .07, y + .07, '#E5E2DA');
    if (o.gate) s += gnd(o.gate[0], o.gate[1], -10.5, -7, '#8E9194');
    const objs = [], bld = [];   // nhà luôn ở sau vỉa hè nên vẽ trước mọi vật trên đường (cột đèn, xe)
    // nhà: khối 16 m + hẻm 4 m, cao 8–20 m, mặt tiền cách tim đường 11 m
    for (let i = Math.floor(x0 / 20); i * 20 < x1; i++) for (const side of [-1, 1]) {
      const h = 8 + 12 * hash(i * 2 + (side > 0 ? 1 : 0)), xa = i * 20, xb = xa + 16, y0 = side * 11, y1 = side * 24;
      if (o.gate && side < 0 && xb > o.gate[0] - 4 && xa < o.gate[1] + 4) continue;
      const tone = ['#C3BFB8', '#B5B1AA', '#CBC7C0', '#BDB5A8'][Math.floor(hash(i * 7 + side) * 4)];
      const f = box3(cam, (xa + xb) / 2, (y0 + y1) / 2, 0, -(xb - xa) / 2, (xb - xa) / 2, -Math.abs(y1 - y0) / 2, Math.abs(y1 - y0) / 2, 0, h, tone, { stroke: 'stroke="#8C8880" stroke-width="1"' });
      if (!f.length) continue;
      let win = ''; const facade = toCam(cam, (xa + xb) / 2, y0, h / 2);
      if (facade[0] > 2 && facade[0] < 110) for (let r = 0; r < Math.floor((h - 2) / 3.2); r++) for (let cI = 0; cI < 4; cI++) {
        const wx = xa + 1.4 + cI * 3.7, wz = 2.6 + r * 3.2, q = poly3(cam, [[wx, y0 - side * .02, wz], [wx + 2, y0 - side * .02, wz], [wx + 2, y0 - side * .02, wz + 1.7], [wx, y0 - side * .02, wz + 1.7]], '#8F969B', 'opacity=".7"'); if (q) win += q.svg; }
      f.sort((p, q) => q.d - p.d); bld.push({ d: f.reduce((a, x) => a + x.d, 0) / f.length, svg: f.map(x => x.svg).join('') + win });
    }
    if (o.gate) { const f = sign3(cam, { cx: (o.gate[0] + o.gate[1]) / 2, cy: -11, psi: 0 }, -3, 3, 3.2, 4.6, 0, o.gateText || ''); if (f) objs.push(f); }
    // cột đèn mỗi 30 m ở mép vỉa hè
    for (let k = Math.floor(x0 / 30); k * 30 < x1; k++) for (const side of [-1, 1]) {
      const px = k * 30 + (side > 0 ? 0 : 15), py = side * 7.7, a = toCam(cam, px, py, 0), b = toCam(cam, px, py, 7.5), c2 = toCam(cam, px, py - side * 1.6, 7.4);
      if (a[0] < NEAR + .2) continue; const A = projC(cam, a), B = projC(cam, b), C = projC(cam, c2);
      if (A[0] < -100 || A[0] > W + 100) continue;
      const w = Math.max(1.5, cam.f * .14 / a[0]);
      objs.push({ d: a[0], svg: L(A[0], A[1], B[0], B[1], '#4A4E52', w) + L(B[0], B[1], C[0], C[1], '#4A4E52', w * .7) + Cc(C[0], C[1] + w, w * 1.3, '#E9E6DA', `stroke="${INK}" stroke-width="1"`) });
    }
    for (const V of vehicles) { const fn = V.kind === 'truck' ? truck3 : V.kind === 'scooter' ? scooter3 : car3; const r = fn(cam, V, V); if (r.svg) objs.push(r); }
    bld.sort((p, q) => q.d - p.d); objs.sort((p, q) => q.d - p.d);
    return s + bld.map(x => x.svg).join('') + objs.map(x => x.svg).join('');
  }

  // ---------- buồng lái (góc nhìn thứ nhất từ ghế lái, xe tay lái bên trái) ----------
  // o.view: 'front' (nhìn kính lái) | 'left' (nhìn qua cửa sổ trái). o.mirror: svg đã dựng cho gương chiếu hậu (khung 400×130).
  // o.speed: km/h trên đồng hồ tốc độ; o.steer: góc vô lăng (rad).
  function cockpit(o = {}) {
    const dash = '#3A3E42', dashL = '#4F555B', trim = '#2B2F33';
    if (o.view === 'left') {
      let s = `<path d="M0 0 H1920 V1080 H0 Z M150 150 C170 110 220 96 300 94 L1480 86 C1530 86 1560 110 1580 150 L1690 640 C1696 676 1680 700 1640 702 L190 712 C150 712 128 690 126 650 Z" fill="${trim}" fill-rule="evenodd" ${ST(3)}/>`;
      s += P('M1480 86 C1540 80 1590 100 1620 150 L1800 760 L1700 780 L1580 150 Z', '#33383D', ST(2.5));                                                                  // cột A
      s += P('M1700 780 L1800 760 L1920 700 L1920 1080 L1540 1080 Z', `url(#v-dash)`, ST(2.5)) + P('M1700 780 L1800 760 L1920 700', 'none', 'stroke="#6B7177" stroke-width="4" opacity=".7"');
      s += P('M0 760 C400 740 1200 730 1660 760 L1600 1080 L0 1080 Z', `url(#v-door)`, ST(2.5)) + P('M60 860 C500 830 1100 830 1500 850 L1490 900 C1100 880 500 880 70 910 Z', dashL, ST(2)) +
        R(980, 800, 160, 24, '#6B7177', `rx="10" ${ST(1.5)}`);                                                                                                         // tấm cửa, tay vịn, tay nắm
      s += P('M150 150 C170 110 220 96 300 94 L1480 86 C1530 86 1560 110 1580 150', 'none', 'stroke="#FFFFFF" stroke-width="3" opacity=".12"');
      return s;
    }
    let s = '';
    s += P('M0 0 H1920 V70 C1500 48 420 48 0 74 Z', trim, ST(2.5));                                                                                                       // trần, mép kính trên
    s += P('M0 0 L210 0 C260 0 300 30 330 120 L470 720 L360 760 L0 790 Z', '#33383D', ST(2.5)) + P('M210 0 C260 0 300 30 330 120 L470 720', 'none', 'stroke="#6B7177" stroke-width="5" opacity=".6"'); // cột A trái
    s += P('M0 120 L0 0 L60 0 C90 60 130 170 190 380 L240 560 L0 640 Z', `url(#v-glassSide)`, 'opacity=".35"');                                                         // kính cửa trái (ngoài cột A)
    s += P('M1920 0 L1860 0 C1840 50 1830 120 1830 200 L1920 220 Z', '#33383D', ST(2));
    // gương chiếu hậu
    const mx = 1160, my = 78, mw = 420, mh = 130;
    s += L(1370, 40, 1370, my + 6, '#2B2F33', 18) + `<clipPath id="mclip"><rect x="${mx + 10}" y="${my + 10}" width="${mw - 20}" height="${mh - 20}" rx="22"/></clipPath>`;
    s += R(mx, my, mw, mh, '#2B2F33', `rx="30" ${ST(3)}`) + `<g clip-path="url(#mclip)">${R(mx, my, mw, mh, '#C9D0D5')}${o.mirror ? `<g transform="translate(${mx + 10} ${my + 10})">${o.mirror}</g>` : ''}${R(mx + 10, my + 10, mw - 20, mh - 20, 'url(#hw-glass)', 'opacity=".35"')}</g>`;
    // táp-lô
    s += P('M0 790 C300 760 560 724 700 712 C800 668 1120 668 1220 712 C1420 724 1700 750 1920 770 L1920 1080 L0 1080 Z', 'url(#v-dash)', ST(2.5));
    s += P('M0 790 C300 760 560 724 700 712 C800 668 1120 668 1220 712 C1420 724 1700 750 1920 770', 'none', 'stroke="#7E868D" stroke-width="4" opacity=".55"');
    s += P('M560 740 C700 735 760 712 790 700 M1130 700 C1160 712 1220 735 1360 740', 'none', 'stroke="#22262A" stroke-width="5" stroke-linecap="round"');                       // cần gạt nước
    s += R(1420, 800, 260, 26, '#2B2F33', `rx="8" ${ST(1.5)}`) + R(1440, 806, 220, 6, '#55595D', 'rx="3"');                                                              // khe gió
    // đồng hồ tốc độ (km/h) sau vô lăng: kim theo tốc độ thật của xe
    const spd = Math.max(0, o.speed || 0), sa = (-120 + 240 * Math.min(spd, 120) / 120) * Math.PI / 180;
    s += Cc(960, 800, 92, '#1C1F22', ST(2.5)) + Cc(960, 800, 80, '#24282C');
    for (let i = 0; i <= 12; i++) { const a = (-120 + 20 * i) * Math.PI / 180; s += L(960 + 66 * Math.sin(a), 800 - 66 * Math.cos(a), 960 + 76 * Math.sin(a), 800 - 76 * Math.cos(a), '#D9DCD8', i % 2 ? 1.5 : 3); }
    s += L(960, 800, 960 + 62 * Math.sin(sa), 800 - 62 * Math.cos(sa), HOT, 4) + Cc(960, 800, 8, '#9AA3AB') + T(960, 846, 'km/h', 16, { c: '#D9DCD8', w: 600 }) + T(960, 778, String(Math.round(spd)), 22, { c: '#F3EFE4', w: 700, font: "'DejaVu Sans Mono', monospace" });
    // vô lăng (góc vô lăng = góc lái bánh × tỉ số lái 15)
    const rot = (o.steer || 0) * 15 * 180 / Math.PI;
    s += g(`<ellipse cx="0" cy="0" rx="330" ry="290" fill="none" stroke="#1E2124" stroke-width="54"/><ellipse cx="0" cy="0" rx="330" ry="290" fill="none" stroke="#3A3E42" stroke-width="40"/>` +
      `<ellipse cx="-6" cy="-6" rx="330" ry="290" fill="none" stroke="#6B7177" stroke-width="4" opacity=".5"/>` +
      P('M-318 40 C-200 70 -120 90 -80 120 L80 120 C120 90 200 70 318 40 L318 80 C200 110 130 130 90 170 L-90 170 C-130 130 -200 110 -318 80 Z', '#2B2F33', ST(2)) +
      `<ellipse cx="0" cy="150" rx="120" ry="80" fill="#2B2F33" ${ST(2)}/>` + Cc(0, 140, 34, '#3A3E42', ST(1.5)), `translate(960 1120) rotate(${fmt(rot)})`);
    return s;
  }
  function lenoir(x, y, s = 1, t = 0, o = {}) { // động cơ Lenoir nằm ngang trên bệ gang; y = mặt sàn
    // Bánh đà quay đều ω = 4,2 rad/s (≈ 40 vòng/phút cho dễ nhìn); con trượt theo cơ cấu tay quay – thanh truyền (PHYS.sliderCrank).
    const k = s, ang = o.running ? (o.angle != null ? o.angle : t * 4.2) : 0;
    const fx = x + 600 * k, fy = y - 150 * k, r = 34 * k, rodL = 220 * k;
    const sc = PHYS.sliderCrank(ang, r, rodL);
    const xh = fx - sc.x;                                   // con trượt (đầu cần piston)
    const cpx = fx - r * Math.cos(ang), cpy = fy - r * Math.sin(ang); // chốt khuỷu
    let sdw = shadowE(x + 330 * k, y + 2, 360 * k, .3);
    let bed = P(`M${x} ${y} v${-60 * k} h${700 * k} v${60 * k} Z`, 'url(#v-iron)', ST(2.5)) + L(x + 20 * k, y - 46 * k, x + 680 * k, y - 46 * k, M.ironL, 2);
    let cyl = R(x + 40 * k, y - 210 * k, 260 * k, 120 * k, 'url(#hw-ironV)', ST(2.5)) + R(x + 30 * k, y - 220 * k, 20 * k, 140 * k, 'url(#hw-iron)', ST(2)) + R(x + 290 * k, y - 220 * k, 20 * k, 140 * k, 'url(#hw-iron)', ST(2)) +
      R(x + 100 * k, y - 238 * k, 140 * k, 28 * k, 'url(#hw-brass)', ST(2)) + Cc(x + 70 * k, y - 236 * k, 10 * k, 'url(#hw-brassR)', ST(1.5));
    if (o.jacket) cyl += R(x + 50 * k, y - 204 * k, 240 * k, 108 * k, 'none', ST(9 * k, COOL) + ' opacity=".55"');
    let guide = R(x + 320 * k, fy - 22 * k, 120 * k, 44 * k, 'none', ST(3, M.ironD)); // rãnh dẫn con trượt
    let rod = L(x + 310 * k, fy, xh, fy, M.steelD, 14 * k) + L(x + 310 * k, fy - 3 * k, xh, fy - 3 * k, M.steelL, 4 * k) +
      R(xh - 14 * k, fy - 16 * k, 28 * k, 32 * k, 'url(#hw-steelV)', ST(1.5)) +
      L(xh, fy, cpx, cpy, M.steel, 12 * k) + Cc(cpx, cpy, 8 * k, 'url(#hw-brassR)', ST(1));
    let fw = Cc(fx, fy, 140 * k, 'none', ST(18 * k, M.ironD)) + Cc(fx, fy, 140 * k, 'none', ST(10 * k, M.iron));
    for (let i = 0; i < 6; i++) { const a = ang + i * Math.PI / 3; fw += L(fx, fy, fx + 132 * k * Math.cos(a), fy + 132 * k * Math.sin(a), M.iron, 9 * k); }
    fw += L(fx, fy, fx, y - 60 * k, M.ironD, 22 * k) + Cc(fx, fy, 18 * k, 'url(#hw-brassR)', ST(2));
    return sdw + bed + fw + cyl + guide + rod;
  }
  function block4(x, y, s = 1, o = {}) { // khối máy 4 xi lanh hiện đại; y = đáy
    const k = s; let st = shadowE(x + 220 * k, y + 2, 240 * k, .3);
    st += P(`M${x} ${y} v${-170 * k} h${440 * k} v${170 * k} Z`, 'url(#hw-ironV)', ST(2.5)) + R(x - 20 * k, y - 230 * k, 480 * k, 60 * k, 'url(#v-steelH)', ST(2.5));
    for (let i = 0; i < 4; i++) st += R(x + 30 * k + i * 100 * k, y - 222 * k, 70 * k, 44 * k, '#4B5157', ST(1.5)) + Cc(x + 65 * k + i * 100 * k, y - 200 * k, 9 * k, 'url(#hw-brassR)', ST(1));
    st += Cc(x + 220 * k, y - 40 * k, 50 * k, 'url(#v-steelH)', ST(2.5)) + Cc(x + 220 * k, y - 40 * k, 12 * k, M.ironD);
    return st;
  }
  // Xi lanh cắt lớp động: theta (rad) 0..4π cho bốn kỳ; o.fixed = chỉ vẽ 1 kỳ.
  function cylCut(cx, top, s = 1, theta = 0, o = {}) {
    const k = s, W = 230 * k, Hc = 360 * k, bore = cx - W / 2, rC = 60 * k, rodL = 190 * k;
    const th = ((theta % (4 * Math.PI)) + 4 * Math.PI) % (4 * Math.PI);
    const xp = rC * Math.cos(th) + Math.sqrt(rodL * rodL - Math.pow(rC * Math.sin(th), 2)); // khoảng từ tâm trục khuỷu tới chốt piston
    const crankY = top + Hc + 120 * k, pinY = crankY - xp, pistonTop = pinY - 40 * k;
    const deg = th * 180 / Math.PI;
    const intakeOpen = deg < 180, exhaustOpen = deg > 540;
    let s1 = '';
    // khối và thành xi lanh
    s1 += R(bore - 50 * k, top - 20 * k, W + 100 * k, Hc + 40 * k, 'url(#hw-ironV)', ST(2.5));
    if (o.jacket !== false) s1 += R(bore - 36 * k, top + 20 * k, 22 * k, Hc * .62, 'url(#v-cool)', 'opacity=".55"') + R(bore + W + 14 * k, top + 20 * k, 22 * k, Hc * .62, 'url(#v-cool)', 'opacity=".55"');
    s1 += R(bore, top, W, Hc, 'url(#v-bore)', ST(2));
    // khí trong buồng
    const chamberH = Math.max(pistonTop - top, 4);
    let gas = '';
    if (deg < 180) gas = R(bore + 3, top + 3, W - 6, chamberH - 3, 'url(#v-mix)', `opacity="${.3 + .5 * deg / 180}"`);
    else if (deg < 345) gas = R(bore + 3, top + 3, W - 6, chamberH - 3, 'url(#v-mix)', `opacity="${.8 + .2 * (deg - 180) / 165}"`);
    else if (deg < 400) { const xb = PHYS.wiebe(deg, 345, 40); // phần đã cháy (Wiebe), cháy hết trong ~40° ≈ 2 ms ở 3000 vòng/phút
      gas = R(bore + 3, top + 3, W - 6, chamberH - 3, 'url(#v-mix)', `opacity="${1 - xb}"`) + flashFront(cx, top + 6, W - 6, chamberH - 6, xb); }
    else if (deg < 540) { // khí giãn đoạn nhiệt nên nguội dần: T/T_đỉnh = (V_ĐCT / V)^(γ−1)
      const Vtdc = PHYS.cylVolume(0, 10, rC, rodL), V = PHYS.cylVolume(th, 10, rC, rodL); // tỉ số nén 10:1
      const Tr = PHYS.adiabaticT(V, 1, Vtdc, 1.35); gas = R(bore + 3, top + 3, W - 6, chamberH - 3, 'url(#v-hot)', `opacity="${clamp(.2 + .8 * Tr)}"`); }
    else gas = R(bore + 3, top + 3, W - 6, chamberH - 3, 'url(#v-exh)', `opacity="${.75 - .5 * (deg - 540) / 180}"`);
    if (o.mixture === false) gas = '';
    s1 += gas;
    // nắp máy, van, bugi
    s1 += R(bore - 60 * k, top - 70 * k, W + 120 * k, 52 * k, 'url(#hw-iron)', ST(2.5));
    const vL = (intakeOpen ? 16 : 0) * k * Math.sin(Math.min(deg, 180) * Math.PI / 180), vR = (exhaustOpen ? 16 : 0) * k * Math.sin((deg - 540) * Math.PI / 180);
    s1 += valve(cx - 60 * k, top, k, vL) + valve(cx + 60 * k, top, k, vR);
    s1 += R(cx - 7 * k, top - 92 * k, 14 * k, 74 * k, '#E8E3D6', ST(1.5)) + R(cx - 10 * k, top - 104 * k, 20 * k, 16 * k, M.steel, ST(1.5));
    if (deg > 340 && deg < 352) s1 += P(`M${cx - 4 * k} ${top + 2} l-8 12 l10 -2 l-6 12`, 'none', ST(3, '#FFF1D6'));
    if (intakeOpen && o.arrows !== false) s1 += arrow(cx - 60 * k, top - 140 * k, cx - 60 * k, top - 10 * k, COOL, 5);
    if (exhaustOpen && o.arrows !== false) s1 += arrow(cx + 60 * k, top - 10 * k, cx + 60 * k, top - 140 * k, GREY, 5);
    // piston, tay biên, trục khuỷu
    const cpx = cx + rC * Math.sin(th), cpy = crankY - rC * Math.cos(th);
    s1 += L(cx, pinY, cpx, cpy, M.steelD, 26 * k) + L(cx - 4 * k, pinY, cpx - 4 * k, cpy, M.steelL, 7 * k);
    s1 += R(bore + 6, pistonTop, W - 12, 64 * k, 'url(#hw-steelV)', ST(2)) + L(bore + 6, pistonTop + 14 * k, bore + W - 6, pistonTop + 14 * k, M.steelD, 2) + L(bore + 6, pistonTop + 24 * k, bore + W - 6, pistonTop + 24 * k, M.steelD, 2) + Cc(cx, pinY, 9 * k, 'url(#hw-brassR)', ST(1.5));
    s1 += R(bore - 50 * k, top + Hc + 20 * k, W + 100 * k, 200 * k, 'url(#hw-iron)', ST(2.5) + ' opacity=".35"');
    s1 += Cc(cx, crankY, 70 * k, 'url(#v-ironH)', ST(2.5)) + Cc(cpx, cpy, 14 * k, 'url(#hw-brassR)', ST(1.5)) + Cc(cx, crankY, 14 * k, M.ironD);
    return { svg: s1, pistonTop, crankY, bore, W, top, deg };
  }
  function valve(x, top, k, open) { return L(x, top - 120 * k, x, top - 6 * k + open, M.steel, 9 * k) + P(`M${x - 34 * k} ${top - 4 * k + open} h${68 * k} l${-12 * k} ${-12 * k} h${-44 * k} Z`, 'url(#hw-steelV)', ST(1.5)); }
  function flashFront(cx, y, w, h, f) { // chớp cháy quét từ bugi ra kín buồng
    const r = PHYS.flameRadius(f, Math.hypot(w / 2, h) * 1.05); // f = phần đã cháy x_b; thể tích cháy ∝ r³
    return `<clipPath id="cf${Math.round(cx)}${Math.round(y)}"><rect x="${cx - w / 2}" y="${y}" width="${w}" height="${h}"/></clipPath>` +
      `<g clip-path="url(#cf${Math.round(cx)}${Math.round(y)})">${Cc(cx, y, r, 'url(#v-hot)')}${Cc(cx, y, r, 'none', ST(4, '#FFE2B8') + ' opacity=".9"')}</g>`;
  }
  function arrow(x1, y1, x2, y2, c = INK, w = 4, dash) {
    const a = Math.atan2(y2 - y1, x2 - x1), l = 18 + w * 2;
    return L(x1, y1, x2, y2, c, w, dash ? `stroke-dasharray="${dash}"` : '') + P(`M${x2 - l * Math.cos(a - .42)} ${y2 - l * Math.sin(a - .42)} L${x2} ${y2} L${x2 - l * Math.cos(a + .42)} ${y2 - l * Math.sin(a + .42)}`, 'none', ST(w, c) + ' stroke-linecap="round"');
  }
  // nhãn có mũi tên chỉ (chữ không nằm dưới vùng phụ đề)
  function tag(px, py, tx, ty, text, o = {}) {
    const op = o.op ?? 1, size = o.size || 34, w = text.length * size * .52 + 34, left = tx < px;
    const bx = left ? tx - w : tx, by = Math.min(ty, 900) - size * .9;
    return g(L(px, py, left ? tx : tx, ty, INK, 3) + Cc(px, py, 6, INK) + R(bx, by, w, size * 1.45, '#FFFFFF', `rx="8" opacity=".92" ${ST(2)}`) + T(bx + w / 2, by + size * 1.05, text, size, { w: 600 }), '', op);
  }
  function caption(x, y, text, size = 44, o = {}) { return T(x, y, text, size, Object.assign({ w: 700 }, o)); }
  function gauge(x, y, r, value, label, o = {}) { // value 0..1 hoặc null (= '?')
    let s = Cc(x, y, r + 10, 'url(#hw-brassR)', ST(2.5)) + Cc(x, y, r, 'url(#hw-dial)', ST(1.5));
    for (let i = 0; i <= 10; i++) { const a = (-135 + 27 * i) * Math.PI / 180, r1 = r * (i % 5 ? .84 : .74); s += L(x + r1 * Math.sin(a), y - r1 * Math.cos(a), x + r * .94 * Math.sin(a), y - r * .94 * Math.cos(a), INK, i % 5 ? 2 : 3.5); }
    if (value != null) { const a = (-135 + 270 * clamp(value)) * Math.PI / 180; s += L(x, y, x + r * .8 * Math.sin(a), y - r * .8 * Math.cos(a), INK, 5); }
    s += Cc(x, y, r * .1, 'url(#hw-brassR)', ST(1));
    s += T(x, y + r * .55, value == null ? '?' : (o.text || Math.round(value * 100) + '%'), r * .42, { w: 700 });
    if (label) s += T(x, y + r + 48, label, 30, { w: 600 });
    return s;
  }
  function yearCounter(x, y, year, o = {}) {
    const ys = String(year).padStart(4, ' '); const fw = 46, fh = 64;
    let s = R(x - 12, y - 12, ys.length * (fw + 8) + 16, fh + 24, 'url(#hw-obrass)', `rx="8" ${ST(2.5)}`);
    for (let i = 0; i < ys.length; i++) s += R(x + i * (fw + 8), y, fw, fh, '#26282B', `rx="5" ${ST(1.5)}`) + L(x + i * (fw + 8), y + fh / 2, x + i * (fw + 8) + fw, y + fh / 2, '#000', 2) + T(x + i * (fw + 8) + fw / 2, y + fh * .78, ys[i], 52, { font: "'DejaVu Sans Mono', monospace", c: '#F2EEE2', w: 400 });
    return s;
  }
  function checklist(x, y, states, sc = 1, o = {}) {
    const names = o.names || ['ít thành lạnh', 'giãn nhanh', 'giãn nhiều', 'áp suất cao lúc bắt đầu'];
    let s = R(x, y, 560 * sc, 400 * sc, 'url(#hw-wood)', `rx="${14 * sc}" ${ST(3)}`) + R(x + 22 * sc, y + 40 * sc, 516 * sc, 340 * sc, 'url(#v-paperDoc)', ST(2)) + R(x + 230 * sc, y + 14 * sc, 100 * sc, 40 * sc, 'url(#hw-brass)', `rx="6" ${ST(2)}`);
    for (let i = 0; i < 4; i++) {
      const yy = y + (72 + i * 76) * sc, show = o.reveal ? o.reveal[i] : 1; if (!show) continue;
      s += g(R(x + 44 * sc, yy, 46 * sc, 46 * sc, '#FFFFFF', ST(3)) +
        (states[i] === 1 ? P(`M${x + 52 * sc} ${yy + 24 * sc} l${12 * sc} ${14 * sc} l${22 * sc} ${-30 * sc}`, 'none', ST(6 * sc, INK)) : '') +
        (states[i] === 3 ? T(x + 67 * sc, yy + 40 * sc, '!', 44 * sc, { w: 800, c: HOT }) : '') +
        T(x + 108 * sc, yy + 34 * sc, `${i + 1}. ${names[i]}`, 32 * sc, { a: 'start', w: 600 }), '', show);
    }
    return s;
  }
  function person(x, y, h = 170, s = 1) { const u = h * s / 170; return g(`<circle cx="${x}" cy="${y - 157 * u}" r="${12 * u}"/><path d="M${x - 20 * u} ${y - 140 * u} h${40 * u} l${6 * u} ${62 * u} h${-10 * u} l${-4 * u} ${78 * u} h${-12 * u} l${-2 * u} ${-58 * u} l${-2 * u} ${58 * u} h${-12 * u} l${-4 * u} ${-78 * u} h${-10 * u} Z"/>`, '') .replace('<g>', `<g fill="#7D848B" stroke="${INK}" stroke-width="2">`); }
  // nhân vật: x,y = điểm chạm đất (bóng), k = px/cm
  function how(x, y, k, t, o = {}) { const bob = 2.5 * Math.sin(t * 2 * Math.PI / 2.6 + (o.phase || 0)); return g(HowWhy.how(Object.assign({ bob }, o)), `translate(${fmt(x)} ${fmt(y)}) scale(${k})`); }
  function why(x, y, k, t, o = {}) { const bob = 2.5 * Math.sin(t * 2 * Math.PI / 2.9 + 1.3 + (o.phase || 0)); return g(HowWhy.why(Object.assign({ bob, pendulum: 10 * Math.sin(t * 2.2) }, o)), `translate(${fmt(x)} ${fmt(y)}) scale(${k})`); }
  function bubble(x, y, text, size = 38) { const w = text.length * size * .52 + 60; return P(`M${x - w / 2} ${y - 50} h${w} q16 0 16 16 v52 q0 16 -16 16 h${-w / 2 + 40} l-34 34 l6 -34 h${-w / 2 + 6} q-16 0 -16 -16 v-52 q0 -16 16 -16 Z`, '#FFFFFF', ST(3)) + T(x, y + 8, text, size, { w: 600 }); }
  root.ART = { reg, carTop, truckTop, scooterTop, toCam, projC, poly3, extrude, box3, disc3, car3, truck3, scooter3, street3, cockpit, shade, hash, INK, HOT, COOL, GREY, PAPER, M, clamp, ease, lerp, g, R, Cc, P, L, T, ST, defs, env, shadowE, car, truck, scooter, lenoir, block4, cylCut, flashFront, arrow, tag, caption, gauge, yearCounter, checklist, person, how, why, bubble, wheel, valve };
})(window);
