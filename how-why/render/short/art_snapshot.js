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
  function wheel(x, y, r, ang, mat = 'tyre') {
    let s = Cc(x, y, r, mat === 'tyre' ? '#2A2D30' : 'url(#hw-iron)', ST(2.5)) + Cc(x, y, r * .62, mat === 'tyre' ? 'url(#v-steelH)' : M.iron, ST(1.5));
    for (let i = 0; i < 5; i++) { const a = ang + i * 2 * Math.PI / 5; s += L(x, y, x + r * .58 * Math.cos(a), y + r * .58 * Math.sin(a), M.steelD, r * .09); }
    return s + Cc(x, y, r * .14, M.steel, ST(1));
  }
  function car(x, y, s = 1, o = {}) { // y = mặt đường, đầu xe hướng phải (o.flip để quay trái)
    const ang = PHYS.rollAngle(o.dist || 0, 36 * s); // lăn không trượt
    const body = P(`M${x} ${y - 40 * s} q0 -48 ${40 * s} -54 l${80 * s} -12 l${70 * s} -62 h${190 * s} l${80 * s} ${60 * s} l${70 * s} ${10 * s} q${34 * s} ${8 * s} ${30 * s} ${58 * s} Z`, 'url(#v-carBody)', ST(2.5)) +
      P(`M${x + 135 * s} ${y - 108 * s} l${58 * s} -50 h${80 * s} v50 Z M${x + 290 * s} ${y - 108 * s} v-50 h${92 * s} l${60 * s} ${50 * s} Z`, 'url(#v-glassDark)', ST(2)) +
      L(x + 60 * s, y - 66 * s, x + 520 * s, y - 66 * s, '#5E656B', 2) + R(x + 505 * s, y - 92 * s, 22 * s, 10 * s, '#EDEDE4', ST(1.5));
    let heads = '';
    if (o.robots) heads = Cc(x + 228 * s, y - 128 * s, 17 * s, 'url(#hw-brassR)', ST(1.5)) + Cc(x + 228 * s, y - 128 * s, 13 * s, 'url(#hw-dial)') + L(x + 228 * s, y - 128 * s, x + 222 * s, y - 138 * s, INK, 2) +
      Cc(x + 340 * s, y - 132 * s, 18 * s, 'url(#hw-obrassR)', ST(1.5)) + Cc(x + 340 * s, y - 132 * s, 11 * s, '#1A1B1D');
    const inner = shadowE(x + 290 * s, y + 4, 300 * s, .35) + body + heads + wheel(x + 115 * s, y - 34 * s, 36 * s, ang) + wheel(x + 470 * s, y - 34 * s, 36 * s, ang);
    return o.flip ? g(inner, `translate(${2 * x + 580 * s} 0) scale(-1 1)`) : inner;
  }
  function truck(x, y, s = 1, o = {}) { // đầu xe quay trái
    const ang = -PHYS.rollAngle(o.dist || 0, 36 * s);
    return shadowE(x + 330 * s, y + 4, 340 * s, .35) + P(`M${x} ${y - 40 * s} v${-120 * s} q0 -20 ${20 * s} -22 h${110 * s} l${40 * s} ${60 * s} v${80 * s} Z`, 'url(#v-truck)', ST(2.5)) +
      P(`M${x + 20 * s} ${y - 140 * s} v-30 h${80 * s} l${26 * s} ${30 * s} Z`, 'url(#v-glassDark)', ST(2)) +
      R(x + 170 * s, y - 70 * s, 500 * s, 30 * s, 'url(#v-iron)', ST(2.5)) + R(x + 170 * s, y - 40 * s, 500 * s, 8 * s, '#3A3E42') +
      wheel(x + 80 * s, y - 34 * s, 36 * s, ang) + wheel(x + 470 * s, y - 34 * s, 36 * s, ang) + wheel(x + 590 * s, y - 34 * s, 36 * s, ang);
  }
  function scooter(x, y, s = 1, o = {}) {
    const ang = PHYS.rollAngle(o.dist || 0, 22 * s);
    return shadowE(x + 70 * s, y + 3, 80 * s, .3) + P(`M${x + 10 * s} ${y - 40 * s} q20 -40 ${60 * s} -40 h${40 * s} l${30 * s} ${-50 * s} h${12 * s} l${-20 * s} ${70 * s} q${10 * s} ${10 * s} 0 ${20 * s} Z`, '#8E8A82', ST(2)) +
      P(`M${x + 70 * s} ${y - 82 * s} q${-10 * s} ${-60 * s} ${10 * s} ${-80 * s} q${24 * s} ${0} ${20 * s} ${40 * s} l${-6 * s} ${40 * s} Z`, '#6E7378', ST(2)) + Cc(x + 82 * s, y - 172 * s, 16 * s, '#5D6166', ST(2)) +
      wheel(x + 20 * s, y - 22 * s, 22 * s, ang) + wheel(x + 130 * s, y - 22 * s, 22 * s, ang);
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
  root.ART = { INK, HOT, COOL, GREY, PAPER, M, clamp, ease, lerp, g, R, Cc, P, L, T, ST, defs, env, shadowE, car, truck, scooter, lenoir, block4, cylCut, flashFront, arrow, tag, caption, gauge, yearCounter, checklist, person, how, why, bubble, wheel, valve };
})(window);
