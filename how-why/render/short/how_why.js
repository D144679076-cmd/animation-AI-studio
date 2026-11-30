// HOW & WHY — thư viện nhân vật bán tả thực kỹ thuật cho kênh How It Works & Why It Fails.
// Đơn vị: cm. Gốc toạ độ ở mặt đất, giữa hai chân; y âm là hướng lên. Ánh sáng chính từ trên bên trái.
// Mỗi bộ phận nằm trong <g id="..."> riêng, có tâm xoay ghi trong PIVOTS, để bộ dựng làm chuyển động.
// Dùng: HowWhy.how({view, needle, lamps, armR, armL}) và HowWhy.why({view, iris, pendulum, year, armR, armL, tilt})
//        trả về chuỗi SVG <g> (đặt vào <svg> có HowWhy.defs()).
(function (root) {
  const C = {
    ink: '#1F2328',
    ironL: '#8A939B', iron: '#5B6168', ironD: '#33383D',
    steelL: '#D3D9DE', steel: '#9AA3AB', steelD: '#5E666D',
    brassL: '#E6C886', brass: '#B08A3E', brassD: '#715420',
    oldBrassL: '#D2B36E', oldBrass: '#9C7B3A', oldBrassD: '#5F4720',
    woodL: '#77563D', wood: '#4A3426', woodD: '#2A1C13',
    dial: '#F3EFE4', glass: '#DCE5EA', lamp: '#FFF4CF', lampOff: '#8D8A80',
    paper: '#F6F1E4', flap: '#26282B',
  };
  const lin = (id, a, b, c, x2 = 1, y2 = 0) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset=".45" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
  const rad = (id, a, b, c) => `<radialGradient id="${id}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`;
  function defs() {
    return `<defs>
      ${lin('hw-iron', C.ironL, C.iron, C.ironD)}${lin('hw-ironV', C.ironL, C.iron, C.ironD, 0, 1)}
      ${lin('hw-steel', C.steelL, C.steel, C.steelD)}${lin('hw-steelV', C.steelL, C.steel, C.steelD, 0, 1)}
      ${lin('hw-brass', C.brassL, C.brass, C.brassD)}${rad('hw-brassR', C.brassL, C.brass, C.brassD)}
      ${lin('hw-obrass', C.oldBrassL, C.oldBrass, C.oldBrassD)}${rad('hw-obrassR', C.oldBrassL, C.oldBrass, C.oldBrassD)}
      ${lin('hw-wood', C.woodL, C.wood, C.woodD)}${lin('hw-woodV', C.woodL, C.wood, C.woodD, 0, 1)}
      ${rad('hw-dial', '#FFFFFF', C.dial, '#CFC8B6')}${rad('hw-lamp', '#FFFFFF', C.lamp, '#E2C98A')}${rad('hw-lampOff', '#B9B6AD', C.lampOff, '#5E5C56')}
      <radialGradient id="hw-glass" cx=".3" cy=".25" r=".9"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".9"/><stop offset=".4" stop-color="${C.glass}" stop-opacity=".35"/><stop offset="1" stop-color="#7E8B93" stop-opacity=".45"/></radialGradient>
      <linearGradient id="hw-bore" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2B2F33"/><stop offset=".5" stop-color="#4A5056"/><stop offset="1" stop-color="#1E2124"/></linearGradient>
      <radialGradient id="hw-shadow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
    </defs>`;
  }
  const S = (w = 0.6) => `stroke="${C.ink}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  // ống kim loại có khối: viền tối, thân, vệt sáng
  function tube(x1, y1, x2, y2, w, mat = 'steel') {
    const m = { steel: [C.steelD, C.steel, C.steelL], brass: [C.brassD, C.brass, C.brassL], obrass: [C.oldBrassD, C.oldBrass, C.oldBrassL] }[mat];
    const a = Math.atan2(y2 - y1, x2 - x1), ox = -Math.sin(a) * w * 0.22, oy = Math.cos(a) * w * 0.22;
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${C.ink}" stroke-width="${w + 1.2}" stroke-linecap="round"/>
      <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${m[0]}" stroke-width="${w}" stroke-linecap="round"/>
      <line x1="${x1 - ox}" y1="${y1 - oy}" x2="${x2 - ox}" y2="${y2 - oy}" stroke="${m[1]}" stroke-width="${w * 0.55}" stroke-linecap="round"/>
      <line x1="${x1 - ox * 1.6}" y1="${y1 - oy * 1.6}" x2="${x2 - ox * 1.6}" y2="${y2 - oy * 1.6}" stroke="${m[2]}" stroke-width="${w * 0.18}" stroke-linecap="round" opacity=".9"/>`;
  }
  const bolt = (x, y, r = 1.4, fill = 'url(#hw-brassR)') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${S(0.35)}/><line x1="${x - r * .6}" y1="${y}" x2="${x + r * .6}" y2="${y}" stroke="${C.brassD}" stroke-width=".35"/>`;
  const ball = (x, y, r, fill = 'url(#hw-brassR)') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${S(0.5)}/>`;
  function shadow(w, lift = 0) { const k = Math.max(0.55, 1 - lift / 60); return `<ellipse cx="0" cy="0.5" rx="${w * k}" ry="${w * 0.12 * k}" fill="url(#hw-shadow)" opacity="${k}"/>`; }
  const lifted = (bob, g) => `<g transform="translate(0 ${-bob})">${g}</g>`;

  // ---------- HOW ----------
  // Tâm xoay (cm): đầu quay quanh cổ, tay quanh vai, kim quanh tâm mặt đồng hồ.
  const HOW_PIVOTS = { head: [0, -84], needle: [0, -98], shoulderR: [50, -74], shoulderL: [-50, -74], piston: [0, -61] };
  function dialTicks(cx, cy, r) {
    let s = '';
    for (let i = 0; i <= 10; i++) { const a = (-135 + 27 * i) * Math.PI / 180; const r1 = r * (i % 5 ? 0.82 : 0.74);
      s += `<line x1="${cx + r1 * Math.sin(a)}" y1="${cy - r1 * Math.cos(a)}" x2="${cx + r * .94 * Math.sin(a)}" y2="${cy - r * .94 * Math.cos(a)}" stroke="${C.ink}" stroke-width="${i % 5 ? .45 : .8}"/>`; }
    return s;
  }
  function howArm(side, pose) {
    const sx = side === 'R' ? 50 : -50, sy = -74, d = side === 'R' ? 1 : -1;
    let ex, ey, hx, hy;
    if (pose === 'point') { ex = sx + 12 * d; ey = sy - 10; hx = sx + 26 * d; hy = sy - 22; }
    else if (pose === 'up') { ex = sx + 8 * d; ey = sy - 16; hx = sx + 12 * d; hy = sy - 32; }
    else { ex = sx + 6 * d; ey = sy + 16; hx = sx + 9 * d; hy = sy + 32; }
    let hand;
    const a = Math.atan2(hy - ey, hx - ex), ca = Math.cos(a), sa = Math.sin(a);
    const P = (u, v) => `${hx + u * ca - v * sa} ${hy + u * sa + v * ca}`;
    if (side === 'R') { // cờ lê điều chỉnh: hàm mở
      hand = `<path d="M${P(-2, -3.2)} L${P(6, -4)} L${P(9, -1.6)} L${P(5, -1.2)} L${P(5, 1.2)} L${P(9, 1.6)} L${P(6, 4)} L${P(-2, 3.2)} Z" fill="url(#hw-steel)" ${S(.5)}/>
              <circle cx="${hx + 1.5 * ca}" cy="${hy + 1.5 * sa}" r="1.3" fill="url(#hw-brassR)" ${S(.3)}/>`;
    } else { // bàn tay ba ngón khớp ốc, xoè ra
      hand = [-0.5, 0, 0.5].map(da => tube(hx, hy, hx + 7 * Math.cos(a + da), hy + 7 * Math.sin(a + da), 1.8, 'steel')).join('') + ball(hx, hy, 2.8, 'url(#hw-steel)');
    }
    return `<g id="how-arm${side}">${tube(sx - 9 * d, sy, sx, sy, 4.5)}${tube(sx, sy, ex, ey, 5.5)}${ball(ex, ey, 3.2)}${tube(ex, ey, hx, hy, 4.5)}${hand}${ball(sx, sy, 4.2)}</g>`;
  }
  function how(o = {}) {
    const view = o.view || 'front', needle = o.needle ?? 0.3, lamps = o.lamps ?? 1, piston = o.piston ?? 0.5;
    if (view === 'side') return howSide(o);
    if (view === 'back') return howBack(o);
    const na = (-135 + 270 * needle);
    const lampFill = lamps > 0.5 ? 'url(#hw-lamp)' : 'url(#hw-lampOff)';
    const glow = lamps > 0.5 ? `<circle cx="-8" cy="-116" r="5.5" fill="${C.lamp}" opacity="${.35 * lamps}"/><circle cx="8" cy="-116" r="5.5" fill="${C.lamp}" opacity="${.35 * lamps}"/>` : '';
    const py = -66 + piston * 12;
    const bob = o.bob ?? 0;
    return `<g class="how">${shadow(40, 25 + bob)}<g transform="translate(0 ${-bob})">
      <g id="how-base">
        <rect x="-36" y="-41" width="72" height="6" rx="1.5" fill="url(#hw-ironV)" ${S()}/>
        <path d="M-30 -35 H30 Q28 -27 16 -25 H-16 Q-28 -27 -30 -35 Z" fill="url(#hw-iron)" ${S(.6)}/>
        <ellipse cx="0" cy="-25.5" rx="9" ry="2.2" fill="url(#hw-brass)" ${S(.4)}/>
      </g>
      <g id="how-body">
        ${[0, 1, 2].map(i => `<rect x="-47" y="${-74 + i * 9}" width="8" height="3.6" rx="1" fill="url(#hw-iron)" ${S(.35)}/><rect x="39" y="${-74 + i * 9}" width="8" height="3.6" rx="1" fill="url(#hw-iron)" ${S(.35)}/>`).join('')}
        <rect x="-40" y="-82" width="80" height="42" rx="5" fill="url(#hw-iron)" ${S(.7)}/>
        <rect x="-40" y="-82" width="80" height="5" rx="2.5" fill="${C.ironL}" opacity=".45"/>
        ${bolt(-35, -77)}${bolt(35, -77)}${bolt(-35, -45)}${bolt(35, -45)}
        <g id="how-window">
          <rect x="-16" y="-78" width="32" height="34" rx="2.5" fill="url(#hw-brass)" ${S(.5)}/>
          <rect x="-13" y="-75" width="26" height="28" rx="1.5" fill="url(#hw-bore)"/>
          <g id="how-piston"><rect x="-10" y="${py}" width="20" height="7" rx="1" fill="url(#hw-steelV)" ${S(.35)}/>
            <line x1="-10" y1="${py + 2}" x2="10" y2="${py + 2}" stroke="${C.steelD}" stroke-width=".4"/><line x1="-10" y1="${py + 3.6}" x2="10" y2="${py + 3.6}" stroke="${C.steelD}" stroke-width=".4"/>
            ${tube(0, py + 7, 0, -48, 2.4)}</g>
          <rect x="-13" y="-75" width="26" height="28" rx="1.5" fill="url(#hw-glass)"/>
          <path d="M-10 -73 L-4 -73 L-11 -55 Z" fill="#FFFFFF" opacity=".25"/>
        </g>
      </g>
      <g id="how-head">
        <rect x="-6" y="-86" width="12" height="4" fill="url(#hw-steel)" ${S(.4)}/><rect x="-9" y="-88" width="18" height="2.5" rx="1" fill="url(#hw-brass)" ${S(.4)}/>
        <circle cx="0" cy="-102" r="17" fill="url(#hw-brassR)" ${S(.7)}/>
        <circle cx="0" cy="-102" r="14" fill="url(#hw-dial)" ${S(.45)}/>
        ${dialTicks(0, -102, 14)}
        <text x="0" y="-94" font-family="Inter, sans-serif" font-size="3.2" text-anchor="middle" fill="${C.ink}">%</text>
        <g id="how-needle" transform="rotate(${na} 0 -102)"><path d="M-0.9 -101 L0 -113.5 L0.9 -101 Z" fill="${C.ink}"/></g>
        <circle cx="0" cy="-102" r="1.8" fill="url(#hw-brassR)" ${S(.3)}/>
        <path d="M-11 -112 A14 14 0 0 1 4 -116" stroke="#FFFFFF" stroke-width="1.2" fill="none" opacity=".55"/>
        ${glow}<g id="how-lamps"><circle cx="-8" cy="-116" r="3.2" fill="url(#hw-brassR)" ${S(.4)}/><circle cx="-8" cy="-116.6" r="2.2" fill="${lampFill}"/>
        <circle cx="8" cy="-116" r="3.2" fill="url(#hw-brassR)" ${S(.4)}/><circle cx="8" cy="-116.6" r="2.2" fill="${lampFill}"/></g>
      </g>
      ${howArm('L', o.armL || 'down')}${howArm('R', o.armR || 'down')}
    </g></g>`;
  }
  function howSide(o) {
    const needle = o.needle ?? 0.3;
    return `<g class="how-side">${shadow(28, 25)}
      <path d="M-20 -35 H20 Q18 -27 10 -25 H-10 Q-18 -27 -20 -35 Z" fill="url(#hw-iron)" ${S(.6)}/>
      <rect x="-22" y="-41" width="44" height="6" rx="1.5" fill="url(#hw-ironV)" ${S()}/>
      <rect x="-30" y="-74" width="8" height="26" rx="2" fill="url(#hw-iron)" ${S(.5)}/>${[0, 1, 2, 3].map(i => `<line x1="-29" y1="${-70 + i * 6}" x2="-23" y2="${-70 + i * 6}" stroke="${C.ironD}" stroke-width=".6"/>`).join('')}
      <rect x="-24" y="-82" width="48" height="42" rx="5" fill="url(#hw-iron)" ${S(.7)}/>${bolt(-19, -77)}${bolt(19, -77)}${bolt(-19, -45)}${bolt(19, -45)}
      ${tube(-24, -50, -34, -50, 3.6, 'steel')}${tube(-34, -50, -34, -60, 3.6, 'steel')}
      ${ball(0, -74, 4.2)}${tube(0, -74, 6, -58, 5.5)}${ball(6, -58, 3.2)}${tube(6, -58, 9, -42, 4.5)}
      <rect x="-6" y="-86" width="12" height="4" fill="url(#hw-steel)" ${S(.4)}/>
      <rect x="-6" y="-119" width="15" height="34" rx="7" fill="url(#hw-brass)" ${S(.7)}/>
      <ellipse cx="9" cy="-102" rx="3" ry="14" fill="url(#hw-dial)" ${S(.45)}/>
      <circle cx="1" cy="-118" r="3" fill="url(#hw-brassR)" ${S(.4)}/><circle cx="2" cy="-118.6" r="2" fill="url(#hw-lamp)"/>
    </g>`;
  }
  function howBack() {
    return `<g class="how-back">${shadow(40, 25)}
      <rect x="-36" y="-41" width="72" height="6" rx="1.5" fill="url(#hw-ironV)" ${S()}/>
      <path d="M-30 -35 H30 Q28 -27 16 -25 H-16 Q-28 -27 -30 -35 Z" fill="url(#hw-iron)" ${S(.6)}/>
      ${tube(-50, -74, -56, -58, 5.5)}${tube(50, -74, 56, -58, 5.5)}${tube(-50, -74, -41, -74, 4.5)}${tube(50, -74, 41, -74, 4.5)}${ball(-50, -74, 4.2)}${ball(50, -74, 4.2)}
      <rect x="-40" y="-82" width="80" height="42" rx="5" fill="url(#hw-iron)" ${S(.7)}/>
      <circle cx="-12" cy="-61" r="12" fill="${C.ironD}" ${S(.5)}/>${[0, 60, 120].map(a => `<path d="M-12 -61 l${10 * Math.cos(a * Math.PI / 180)} ${10 * Math.sin(a * Math.PI / 180)} a4 4 0 0 0 -4 6 Z" fill="url(#hw-steel)" ${S(.3)}/>`).join('')}
      ${[0, 1, 2, 3, 4].map(i => `<line x1="-24" y1="${-73 + i * 6}" x2="0" y2="${-73 + i * 6}" stroke="${C.ironD}" stroke-width=".6" opacity=".6"/>`).join('')}
      ${tube(18, -50, 18, -86, 4.5, 'steel')}<ellipse cx="18" cy="-86" rx="2.6" ry="1" fill="#2B2F33" ${S(.3)}/>
      <rect x="-6" y="-86" width="12" height="4" fill="url(#hw-steel)" ${S(.4)}/>
      <circle cx="0" cy="-102" r="17" fill="url(#hw-brassR)" ${S(.7)}/><circle cx="0" cy="-102" r="11" fill="none" stroke="${C.brassD}" stroke-width=".6"/>
      ${bolt(0, -112)}${bolt(0, -92)}${bolt(-10, -102)}${bolt(10, -102)}
      <circle cx="-8" cy="-116" r="3.2" fill="url(#hw-brassR)" ${S(.4)}/><circle cx="8" cy="-116" r="3.2" fill="url(#hw-brassR)" ${S(.4)}/>
    </g>`;
  }

  // ---------- WHY ----------
  const WHY_PIVOTS = { head: [0, -151], pendulum: [0, -108], shoulderR: [22, -132], shoulderL: [-22, -132], iris: [0, -166] };
  function irisBlades(cx, cy, r, ap) {
    let s = '';
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, b = a + Math.PI / 3;
      s += `<path d="M${cx + r * Math.cos(a)} ${cy + r * Math.sin(a)} L${cx + r * Math.cos(b)} ${cy + r * Math.sin(b)} L${cx + ap * Math.cos(b + .5)} ${cy + ap * Math.sin(b + .5)} L${cx + ap * Math.cos(a + .5)} ${cy + ap * Math.sin(a + .5)} Z" fill="${i % 2 ? '#2A2C2F' : '#35383C'}" stroke="#141517" stroke-width=".25"/>`; }
    return s + `<circle cx="${cx}" cy="${cy}" r="${ap}" fill="#0E0F10"/>`;
  }
  function whyArm(side, pose) {
    const sx = side === 'R' ? 22 : -22, sy = -132, d = side === 'R' ? 1 : -1;
    let ex, ey, hx, hy;
    if (pose === 'hold') { ex = sx + 12 * d; ey = sy + 24; hx = sx + 14 * d; hy = sy + 48; }
    else if (pose === 'write') { ex = sx + 14 * d; ey = sy + 22; hx = sx + 4 * d; hy = sy + 40; }
    else if (pose === 'raise') { ex = sx + 14 * d; ey = sy - 12; hx = sx + 24 * d; hy = sy - 26; }
    else { ex = sx + 7 * d; ey = sy + 28; hx = sx + 9 * d; hy = sy + 56; }
    const a = Math.atan2(hy - ey, hx - ex), ca = Math.cos(a), sa = Math.sin(a);
    const fingers = [-2.2, -0.7, 0.8, 2.3].map(v => tube(hx, hy, hx + 7 * ca - v * sa, hy + 7 * sa + v * ca, 1.1, 'obrass')).join('');
    let prop = '';
    if (pose === 'hold') prop = `<g id="why-clipboard"><rect x="${hx - 6 * d - 9}" y="${hy - 6}" width="18" height="24" rx="1.5" fill="url(#hw-wood)" ${S(.5)}/>
        <rect x="${hx - 6 * d - 7.5}" y="${hy - 3}" width="15" height="19.5" fill="${C.paper}" ${S(.3)}/>${[0, 1, 2, 3, 4].map(i => `<line x1="${hx - 6 * d - 6}" y1="${hy + 1 + i * 3.4}" x2="${hx - 6 * d + 5}" y2="${hy + 1 + i * 3.4}" stroke="#9A958A" stroke-width=".4"/>`).join('')}
        <rect x="${hx - 6 * d - 4}" y="${hy - 7.5}" width="8" height="4" rx="1" fill="url(#hw-brass)" ${S(.35)}/></g>`;
    if (pose === 'write') prop = tube(hx + 2 * ca, hy + 2 * sa, hx + 12 * ca, hy + 12 * sa, 1.2, 'brass');
    return `<g id="why-arm${side}">${tube(sx, sy, ex, ey, 3.4, 'obrass')}${ball(ex, ey, 2.4, 'url(#hw-obrassR)')}${tube(ex, ey, hx, hy, 2.9, 'obrass')}${fingers}${ball(hx, hy, 2.2, 'url(#hw-obrassR)')}${prop}${ball(sx, sy, 3.2, 'url(#hw-obrassR)')}</g>`;
  }
  function flaps(x, y, year) {
    return String(year).padStart(4, ' ').split('').map((ch, i) => `<rect x="${x + i * 7.4}" y="${y}" width="6.6" height="10" rx=".8" fill="${C.flap}" ${S(.3)}/>
      <line x1="${x + i * 7.4}" y1="${y + 5}" x2="${x + i * 7.4 + 6.6}" y2="${y + 5}" stroke="#000" stroke-width=".35"/>
      <text x="${x + i * 7.4 + 3.3}" y="${y + 8.3}" font-family="'DejaVu Sans Mono', monospace" font-size="8" text-anchor="middle" fill="#F2EEE2">${ch}</text>`).join('');
  }
  function why(o = {}) {
    const view = o.view || 'front', iris = o.iris ?? 4.5, sw = o.pendulum ?? 0, year = o.year ?? 1860, tilt = o.tilt ?? 0;
    if (view === 'side') return whySide(o);
    if (view === 'back') return whyBack(o);
    const bob = o.bob ?? 0;
    return `<g class="why">${shadow(24, 25 + bob)}<g transform="translate(0 ${-bob})">
      <g id="why-base"><path d="M-13 -41 L13 -41 L4 -31 L-4 -31 Z" fill="url(#hw-obrass)" ${S(.5)}/><circle cx="0" cy="-28.5" r="3" fill="url(#hw-obrassR)" ${S(.4)}/></g>
      ${whyArm('L', o.armL || 'down')}
      <g id="why-body">
        <rect x="-25" y="-48" width="50" height="7" rx="1.5" fill="url(#hw-woodV)" ${S(.6)}/><rect x="-25" y="-48" width="50" height="1.4" fill="url(#hw-obrass)"/>
        <path d="M-21 -48 V-140 Q-21 -150 0 -153 Q21 -150 21 -140 V-48 Z" fill="url(#hw-wood)" ${S(.7)}/>
        <path d="M-21 -140 Q-21 -150 0 -153 Q21 -150 21 -140" fill="none" stroke="url(#hw-obrass)" stroke-width="2"/>
        <line x1="-19" y1="-142" x2="-19" y2="-50" stroke="${C.woodL}" stroke-width="1.2" opacity=".6"/>
        <rect x="-18" y="-138" width="36" height="16" rx="1.5" fill="url(#hw-obrass)" ${S(.5)}/>${flaps(-14.8, -135, year)}
        <g id="why-door"><rect x="-13" y="-116" width="26" height="62" rx="12" fill="url(#hw-obrass)" ${S(.5)}/>
          <rect x="-10.5" y="-113.5" width="21" height="57" rx="10" fill="#1B1511"/>
          <g id="why-pendulum" transform="rotate(${sw} 0 -108)">${tube(0, -108, 0, -70, 1.2, 'obrass')}<circle cx="0" cy="-66" r="6" fill="url(#hw-obrassR)" ${S(.4)}/></g>
          <rect x="-10.5" y="-113.5" width="21" height="57" rx="10" fill="url(#hw-glass)"/></g>
        ${bolt(-16, -144, 1.1, 'url(#hw-obrassR)')}${bolt(16, -144, 1.1, 'url(#hw-obrassR)')}
      </g>
      <g id="why-head" transform="rotate(${tilt} 0 -151)">
        ${tube(0, -151, 0, -156, 4, 'obrass')}
        <circle cx="0" cy="-166" r="14" fill="url(#hw-obrassR)" ${S(.7)}/>
        ${[...Array(24)].map((_, i) => { const a = i * Math.PI / 12; return `<line x1="${12.6 * Math.cos(a)}" y1="${-166 + 12.6 * Math.sin(a)}" x2="${13.8 * Math.cos(a)}" y2="${-166 + 13.8 * Math.sin(a)}" stroke="${C.oldBrassD}" stroke-width=".35"/>`; }).join('')}
        <circle cx="0" cy="-166" r="11" fill="#2E2A25" ${S(.4)}/>
        <g id="why-iris">${irisBlades(0, -166, 9.5, iris)}</g>
        <circle cx="0" cy="-166" r="9.5" fill="url(#hw-glass)"/>
        <path d="M-7 -171 A9 9 0 0 1 1 -175" stroke="#FFFFFF" stroke-width="1" fill="none" opacity=".7"/>
        <path d="M-15 -176 Q0 -186 15 -176" fill="none" stroke="url(#hw-obrass)" stroke-width="2.2" ${''}/>
      </g>
      ${whyArm('R', o.armR || 'hold')}
    </g></g>`;
  }
  function whySide(o) {
    const iris = o.iris ?? 4.5;
    return `<g class="why-side">${shadow(14, 25)}
      <path d="M-7 -41 L7 -41 L3 -31 L-3 -31 Z" fill="url(#hw-obrass)" ${S(.5)}/><circle cx="0" cy="-28.5" r="3" fill="url(#hw-obrassR)" ${S(.4)}/>
      <rect x="-13" y="-48" width="26" height="7" rx="1.5" fill="url(#hw-woodV)" ${S(.6)}/>
      <path d="M-11 -48 V-142 Q-11 -151 0 -152 Q11 -151 11 -142 V-48 Z" fill="url(#hw-wood)" ${S(.7)}/>
      <rect x="-14" y="-112" width="3" height="40" rx="1" fill="url(#hw-obrass)" ${S(.4)}/>${bolt(-12.5, -92, 1.6, 'url(#hw-obrassR)')}
      ${tube(0, -132, 4, -104, 3.4, 'obrass')}${ball(0, -132, 3.2, 'url(#hw-obrassR)')}${ball(4, -104, 2.4, 'url(#hw-obrassR)')}${tube(4, -104, 6, -78, 2.9, 'obrass')}
      ${tube(0, -151, 0, -156, 4, 'obrass')}
      <rect x="-8" y="-180" width="22" height="28" rx="6" fill="url(#hw-obrass)" ${S(.7)}/>
      <ellipse cx="14" cy="-166" rx="3" ry="11" fill="#2E2A25" ${S(.5)}/><ellipse cx="15" cy="-166" rx="1.6" ry="${iris}" fill="#0E0F10"/>
    </g>`;
  }
  function whyBack() {
    return `<g class="why-back">${shadow(24, 25)}
      <path d="M-13 -41 L13 -41 L4 -31 L-4 -31 Z" fill="url(#hw-obrass)" ${S(.5)}/><circle cx="0" cy="-28.5" r="3" fill="url(#hw-obrassR)" ${S(.4)}/>
      ${tube(-22, -132, -29, -104, 3.4, 'obrass')}${tube(22, -132, 29, -104, 3.4, 'obrass')}${tube(-29, -104, -31, -76, 2.9, 'obrass')}${tube(29, -104, 31, -76, 2.9, 'obrass')}
      <rect x="-25" y="-48" width="50" height="7" rx="1.5" fill="url(#hw-woodV)" ${S(.6)}/>
      <path d="M-21 -48 V-140 Q-21 -150 0 -153 Q21 -150 21 -140 V-48 Z" fill="url(#hw-wood)" ${S(.7)}/>
      <rect x="-11" y="-120" width="22" height="50" rx="2" fill="url(#hw-woodV)" ${S(.5)}/><circle cx="7" cy="-95" r="1.6" fill="url(#hw-obrassR)" ${S(.3)}/>
      <circle cx="0" cy="-132" r="3.5" fill="url(#hw-obrassR)" ${S(.4)}/><rect x="-1" y="-135" width="2" height="6" fill="${C.oldBrassD}"/>
      ${tube(0, -151, 0, -156, 4, 'obrass')}<circle cx="0" cy="-166" r="14" fill="url(#hw-obrassR)" ${S(.7)}/><circle cx="0" cy="-166" r="6" fill="none" stroke="${C.oldBrassD}" stroke-width=".7"/>
    </g>`;
  }
  root.HowWhy = { defs, how, why, colors: C, pivots: { how: HOW_PIVOTS, why: WHY_PIVOTS }, height_cm: { how: 120, why: 180 } };
})(typeof window !== 'undefined' ? window : globalThis);
