// Cảnh cho video ice_engine. Mỗi cảnh: (c) => chuỗi SVG 1920×1080.
// c: {ts: giây từ đầu shot, d: độ dài shot, tl: giây từ đầu chuỗi shot cùng loại, si: câu đang đọc (trong đoạn), sst: giây từ đầu câu đó, p: params, lang}
(function (root) {
  const A = ART, { INK, HOT, COOL, GREY, R, Cc, P, L, T, g, ST, env, tag, caption, gauge, clamp, ease, lerp } = A;
  const V = (c, vi, en) => (c.lang === 'en' ? en : vi);
  const CK = c => ({ names: c.lang === 'en' ? ['little cold wall', 'expand fast', 'expand a lot', 'high pressure at the start'] : undefined });
  const at = (c, si) => c.si >= si;                     // từ câu si trở đi
  const fadeAt = (c, si, dur = .5) => c.si > si ? 1 : c.si === si ? clamp(c.sst / dur) : 0;
  const cam = (inner, z = 1, fx = 960, fy = 540) => z === 1 ? inner : g(inner, `translate(${fx} ${fy}) scale(${z}) translate(${-fx} ${-fy})`);
  const push = (c, from = 1, to = 1.08) => lerp(from, to, ease(c.ts / Math.max(c.d, .1)));
  const S = {};

  // ---------- 1 · Hook ----------
  // Ba shot 1.1–1.3 cùng nhìn vào một thế giới mô phỏng (world_hook.js): HOOK.state(t) cho vị trí, tốc độ, gia tốc mọi xe.
  // Thời gian thế giới wt = p.wt0 + ts (build.py đặt wt0 để thời gian thế giới không chạy lùi qua các cú cắt).
  const KIND = { truck: 'truck', scoot: 'scooter' }, PAINT = { lead: '#8E959B', follow: '#B9BEC3', oncar: '#B8A27A', ego: '#A99A7A' };
  const hookVehicles = (st, skip) => Object.values(st).filter(r => r.id !== skip).map(r => ({ id: r.id, kind: KIND[r.id] || 'car', cx: r.cx, cy: r.cy, psi: r.psi, s: r.s, brake: r.brake, color: PAINT[r.id] }));
  const regHook = (st) => { for (const r of Object.values(st)) A.reg({ space: 'world:hook', id: r.id, cx: r.cx, cy: r.cy, psi: r.psi, len: r.len, wid: r.wid, v: r.v, a: r.a, alat: r.alat, gap: r.gap, lead: r.lead }); };
  const eyeOf = e => ({ x: e.x + 1.0 * Math.cos(e.psi) + .37 * Math.sin(e.psi), y: e.y + 1.0 * Math.sin(e.psi) - .37 * Math.cos(e.psi) }); // mắt người lái: trước cầu sau 1,0 m, lệch trái 0,37 m
  // Gương chiếu hậu: máy quay đặt tại mắt, nhìn ra sau (ψ + π), ảnh lật trái–phải như gương phẳng. Khung trong gương: viền kính sau + hai tựa đầu.
  function mirrorView(st, W, H, f) {
    const e = st.ego, eye = eyeOf(e), cam = { x: eye.x, y: eye.y, z: 1.2, psi: e.psi + Math.PI, f, cx: W / 2, cy: H * .48, W, H };
    const img = A.street3(cam, hookVehicles(st, 'ego'));
    const frame = `<path d="M0 0 H${W} V${H} H0 Z M${W * .06} ${H * .12} Q${W * .5} ${H * .02} ${W * .94} ${H * .12} L${W * .9} ${H * .8} Q${W * .5} ${H * .86} ${W * .1} ${H * .8} Z" fill="#26292C" fill-rule="evenodd" opacity=".92"/>` +
      R(W * .2, H * .66, W * .14, H * .34, '#3A3E42', `rx="${H * .08}"`) + R(W * .66, H * .66, W * .14, H * .34, '#3A3E42', `rx="${H * .08}"`);
    return g(img, `translate(${W} 0) scale(-1 1)`) + frame;
  }
  S.pov_drive = c => { // 1.1 · ngồi ghế lái nhìn qua kính lái. Máy quay = mắt người lái, đi theo xe mình nên đường trôi đúng tốc độ xe (luật 0.1).
    // Thang đo: pinhole f = 900 px, mắt cao 1,2 m; vạch đứt 3 m / chu kỳ 12 m cố định trên mặt đường ⇒ ở 8,3 m/s mỗi khung dịch 0,69 m < 6 m (không bị chớp hình lùi, luật 0.8).
    const wt = (c.p.wt0 || 0) + c.ts, st = HOOK.state(wt), e = st.ego, eye = eyeOf(e);
    regHook(st);
    const cam = { x: eye.x, y: eye.y, z: 1.2, psi: e.psi, f: 900, cx: 960, cy: 430, W: 1920, H: 1080 };
    let s = A.street3(cam, hookVehicles(st, 'ego'));
    s += A.cockpit({ view: 'front', speed: e.v * 3.6, steer: e.steer, mirror: mirrorView(st, 400, 110, 520) });
    // WHY ở ghế phụ (mép phải), tay trái giơ chỉ về xe tải bên trái
    s += A.why(1790, 1270, 4.2, c.tl, { armL: 'raise', armR: 'down', iris: 7.5 });
    return s;
  };
  S.pov_window = c => { // 1.2 · quay đầu nhìn qua cửa sổ trái (lệch 70° so với hướng xe), f = 800 px. Xe tải lướt qua với vận tốc tương đối v_mình + v_tải (tự có từ mô phỏng).
    const wt = (c.p.wt0 || 0) + c.ts, st = HOOK.state(wt), e = st.ego, eye = eyeOf(e);
    regHook(st);
    const cam = { x: eye.x, y: eye.y, z: 1.2, psi: e.psi - 70 * Math.PI / 180, f: 800, cx: 960, cy: 400, W: 1920, H: 1080 };
    let s = A.street3(cam, hookVehicles(st, 'ego'));
    s += A.cockpit({ view: 'left' });
    s += A.how(1800, 800, 2.6, c.tl, { armL: 'point', needle: .3 }); // HOW ngồi trên góc táp-lô
    return s;
  };
  S.uturn_top = c => { // 1.3 · nhìn từ trên, máy quay đứng yên (nền đứng yên). Thang đo: 27,4 px = 1 m (xe con 4,6 m ≈ 126 px).
    // Quay đầu: cung R = 4,0 m theo mô hình xe đạp động học; bánh trước nghiêng δ = atan(L/R) = atan(2,7/4) ≈ 34°. Bám xe tải bằng IDM (T = 2 s).
    const wt = (c.p.wt0 || 0) + c.ts, st = HOOK.state(wt), e = st.ego;
    regHook(st);
    const k = 27.4, X = x => (x + 8) * k, Y = y => 540 + y * k;
    let s = R(0, 0, 1920, 1080, '#9E9A93');
    for (let i = -1; i < 4; i++) for (const side of [-1, 1]) { const xa = i * 20, xb = xa + 16; if (side < 0 && xa < 2) continue;
      const y0 = side < 0 ? -24 : 11, tone = ['#C3BFB8', '#B5B1AA', '#CBC7C0', '#BDB5A8'][Math.floor(A.hash(i * 7 + side) * 4)];
      s += R(X(xa) + 10, Y(y0) + 10, (xb - xa) * k, 13 * k, '#000', 'opacity=".12" filter="url(#v-soft)"') + R(X(xa), Y(y0), (xb - xa) * k, 13 * k, tone, ST(2, '#8C8880')) + R(X(xa) + 20, Y(y0) + 20, (xb - xa) * k - 40, 13 * k - 40, 'none', ST(2, '#A8A39A')); }
    s += R(0, Y(-7), 1920, 14 * k, '#5A5E62') + L(0, Y(-7), 1920, Y(-7), '#7E7A73', 4) + L(0, Y(7), 1920, Y(7), '#7E7A73', 4);
    s += L(0, Y(-.14), 1920, Y(-.14), '#CDBE93', 3) + L(0, Y(.14), 1920, Y(.14), '#CDBE93', 3) + L(0, Y(-6.66), 1920, Y(-6.66), '#E5E2DA', 3) + L(0, Y(6.66), 1920, Y(6.66), '#E5E2DA', 3);
    for (let x = -12; x < 64; x += 12) for (const y of [-3.5, 3.5]) s += R(X(x), Y(y) - 2, 3 * k, 4, '#E5E2DA');
    for (let x = -15; x < 64; x += 30) s += Cc(X(x + 15), Y(-7.7), 7, '#4A4E52') + Cc(X(x), Y(7.7), 7, '#4A4E52');
    // cổng triển lãm ở mép trái phía trên: lối vào cắt qua vỉa hè
    s += R(0, Y(-10.5), X(-1), 3.5 * k, '#7E8285') + R(10, Y(-23), X(-1) - 20, 10 * k, '#D3CBBE', ST(2.5, '#8C8579'));
    s += T(X(-4.5), Y(-15.2), V(c, 'TRIỂN LÃM', 'EXHIBITION'), 26, { w: 800 }) + A.arrow(X(-1.5), Y(-13), X(-7), Y(-13), INK, 4);
    // đường đi dự kiến của xe mình (nét đứt mờ): phần còn lại của cung quay đầu
    const P0 = HOOK.egoPath, sEnd = HOOK.SW0 + 2 * 30 * Math.acos(1 - .85 / 60) + Math.PI * HOOK.RU + 6;
    if (e.s < sEnd - 4) { let d = ''; for (let q = e.s; q <= sEnd; q += .5) { const p = P0.pose(q); d += (d ? 'L' : 'M') + X(p.x).toFixed(1) + ' ' + Y(p.y).toFixed(1); } s += P(d, 'none', ST(4, '#F1EEE6') + ' stroke-dasharray="12 10" opacity=".55"'); }
    const arcS = HOOK.SW0 + 2 * 30 * Math.acos(1 - .85 / 60), arcC = P0.pose(arcS), ok = e.s > HOOK.SW0 - 10 && e.s < sEnd;
    if (ok) s += g(L(X(arcC.x), Y(arcC.y - HOOK.RU), X(arcC.x), Y(arcC.y), '#F1EEE6', 3) + Cc(X(arcC.x), Y(arcC.y - HOOK.RU), 5, '#F1EEE6') +   // bán kính: từ tâm cung tới điểm vào cua
      T(X(arcC.x) - 18, Y(arcC.y - HOOK.RU / 2) + 10, 'R = 4 m', 30, { a: 'end', w: 700, c: '#F1EEE6' }), '', Math.min(clamp((e.s - HOOK.SW0 + 10) / 6), 1 - clamp((e.s - arcS - Math.PI * HOOK.RU) / 3)));
    // phương tiện
    for (const r of Object.values(st)) {
      const x = X(r.cx), y = Y(r.cy);
      if (r.id === 'truck') s += A.truckTop(x, y, r.psi, k, { brake: r.brake, label: '1860' });
      else if (r.id === 'scoot') s += A.scooterTop(x, y, r.psi, k, { brake: r.brake });
      else s += A.carTop(x, y, r.psi, k, { brake: r.brake, steer: r.steer, paint: PAINT[r.id] });
    }
    // khoảng cách tới xe tải khi đã bám: hiện số mét và giây (luật 2 giây)
    if (e.lead === 'truck' && e.gap != null) { const tr = st.truck, xa = X(tr.cx + 4), xb = X(e.cx - 2.3 * Math.cos(e.psi)), yy = Y(-5.25) - 60, op = clamp((Math.abs(e.psi) - 2.9) * 5);
      s += g(L(xa, yy, xb, yy, '#F1EEE6', 3) + L(xa, yy - 12, xa, yy + 12, '#F1EEE6', 3) + L(xb, yy - 12, xb, yy + 12, '#F1EEE6', 3) +
        T((xa + xb) / 2, yy - 16, `${Math.round(e.gap)} m · ${PHYS.timeGap(e.gap, e.v).toFixed(1)} s`, 28, { w: 700, c: '#F1EEE6' }), '', op); }
    // gương chiếu hậu phóng to ở góc trên trái: thấy xe tải đi xa (hiện trong 1,8 s đầu rồi mờ đi)
    const mo = 1 - clamp((c.ts - 1.8) / .4);
    if (mo > 0) { const mw = 560, mh = 180, mx = 70, my = 50;
      s += g(R(mx - 14, my - 14, mw + 28, mh + 28, '#2B2F33', `rx="40" ${ST(3)}`) + `<clipPath id="mclip2"><rect x="${mx}" y="${my}" width="${mw}" height="${mh}" rx="28"/></clipPath>` +
        `<g clip-path="url(#mclip2)"><g transform="translate(${mx} ${my})">${mirrorView(st, mw, mh, 700)}</g>${R(mx, my, mw, mh, 'url(#hw-glass)', 'opacity=".3"')}</g>` +
        T(mx + mw / 2, my + mh + 52, V(c, 'gương chiếu hậu', 'rear-view mirror'), 30, { w: 700, c: '#F1EEE6' }), '', mo); }
    s += T(1880, 900, V(c, 'nhìn từ trên', 'top view'), 30, { a: 'end', w: 600, c: '#F1EEE6' });
    return s;
  };
  S.expo = c => { // 1.4–1.5 · gian triển lãm: máy 1860 đang chạy (bánh đà quay đều, con trượt theo tay quay – thanh truyền), khối máy Toyota 2018 trên bệ.
    const close = c.p.cam === 'close';
    let m = env('hall', c.tl);
    m += R(170, 610, 670, 60, '#8C7D6A', ST(2.5)) + R(150, 660, 710, 100, '#6E6152', ST(2.5)) + g(A.lenoir(0, 0, .74, c.tl, { running: true }), 'translate(200 610)');
    m += R(240, 690, 150, 50, '#F4F0E6', `rx="6" ${ST(2)}`) + T(315, 728, '1860', 34, { w: 700 });
    m += A.gauge(450, 250, 70, null, '');
    const kT = close ? 1 : clamp((c.si > 2 ? 99 : c.sst - 3.4) / .5);                         // Toyota hiện khi câu nói tới "Toyota… 2018"
    m += g(R(1360, 620, 480, 50, '#8C7D6A', ST(2.5)) + R(1340, 670, 520, 90, '#6E6152', ST(2.5)) + g(A.block4(0, 0, .9), 'translate(1402 620)') +
      R(1440, 690, 360, 50, '#F4F0E6', `rx="6" ${ST(2)}`) + T(1620, 728, 'Toyota 2018', 32, { w: 700 }) + A.gauge(1600, 250, 70, .40, '', { text: '40%' }), '', kT);
    const k = 2.5;
    // HOW đứng cạnh máy 1860, mặt đồng hồ chỉ "?" (con số 4% còn đang kiểm nguồn)
    const hx = 1000, hy = 905, how = A.how(hx, hy, k, c.tl, { armL: close ? 'down' : 'point', needle: .3 });
    const qd = Cc(hx, hy - 102 * k - 2.5 * Math.sin(c.tl * 2 * Math.PI / 2.6) * k, 12.5 * k, '#F3EFE4', ST(1.5)) + T(hx, hy - 93 * k - 2.5 * Math.sin(c.tl * 2 * Math.PI / 2.6) * k, '?', 22 * k, { w: 800 });
    // WHY: 1.4 đứng nhìn máy; 1.5 quay sang HOW (nhìn nghiêng, mặt hướng trái) và hỏi
    const wx = 1215, wy = 905;
    const why = close ? g(HowWhy.why({ view: 'side', iris: 7 }), `translate(${wx} ${wy - 2.5 * Math.sin(c.tl * 2 * Math.PI / 2.9 + 1.3)}) scale(${-k} ${k})`) : A.why(wx, wy, k, c.tl, { armR: 'down', armL: 'down', iris: 6 });
    m += how + qd + why;
    let s = close ? cam(m, 1.3, 1100, 640) : m;
    if (close && c.p.ask && c.ts > .5) s += A.bubble(1200, 250, V(c, 'Nó hoạt động thế nào?', 'How does it work?'));
    return s;
  };
  S.exhibition = c => { // gian triển lãm, máy 1860 đang chạy; ô tô đỗ ngoài cửa
    let s = env('hall', c.tl);
    s += R(1560, 260, 300, 500, '#C9CFD3', ST(6, '#8C8579')) + g(A.car(0, 0, .42, {}), `translate(1580 720)`);
    s += R(330, 610, 760, 60, '#8C7D6A', ST(2.5)) + R(310, 660, 800, 100, '#6E6152', ST(2.5)) + g(A.lenoir(0, 0, .78, c.tl, { running: true }), `translate(380 610)`);
    s += R(260, 750, 900, 6, '#5E5346') + R(1180, 640, 140, 60, '#F4F0E6', `rx="6" ${ST(2)}`) + T(1250, 682, '1860', 34, { w: 700 });
    s += A.person(1420, 900, 175, 1.05) + A.person(180, 900, 165, 1.0);
    const k = 2.6;
    if (c.p.point) { s += A.why(560, 905, k, c.tl, { armR: 'down', armL: 'down', iris: 6 }) + A.how(820, 905, k, c.tl, { armR: 'point', needle: .5 }); }
    else { s += A.why(560, 905, k, c.tl, { armR: 'raise', armL: 'down', iris: 7.5 }) + A.how(820, 905, k, c.tl, { needle: .3 }); if (c.p.ask && c.ts > .6) s += A.bubble(560, 330, V(c, 'Nó hoạt động thế nào?', 'How does it work?')); }
    return s;
  };
  S.cyl_pair = c => { // hai xi lanh: 1860 và xe hôm nay
    let s = env('studio');
    const th = c.tl * 2.2;
    const a = A.cylCut(600, 260, .9, th + .6, { arrows: false }), b = A.cylCut(1320, 260, .9, th, { arrows: false });
    s += a.svg + b.svg + T(600, 230 - 60, '1860', 40, { w: 700 }) + T(1320, 230 - 60, V(c, 'xe hôm nay', 'today'), 40, { w: 700 });
    const qa = c.p.q_at || 4, ta = c.p.tag_at || 5;                // dấu hỏi khi hỏi "cái gì đã đổi?", nhãn "bước nén" ở câu trả lời
    if (at(c, qa)) s += g(T(960, 520, '?', 260, { w: 800, c: INK }), '', fadeAt(c, qa));
    if (at(c, ta)) s += tag(1320, 330, 1600, 330, V(c, 'bước nén', 'the squeeze'), { op: fadeAt(c, ta) });
    return s;
  };

  // ---------- 2 · Xi lanh hôm nay ----------
  S.car_hood = c => {
    let s = env('garage');
    const k = 1.25, hx = 260 + 460 * k, hy = 860 - 108 * k, Lh = 90 * k;          // bản lề nắp capo ở chân kính, nắp quay quanh bản lề
    const phi = PHYS.settle(c.ts - .2, -0.14, 0.95, 4);                                // mở rồi dừng mượt (lò xo giảm chấn tới hạn)
    s += A.car(260, 860, k, {});
    s += L(hx, hy, hx + Lh * Math.cos(phi), hy - Lh * Math.sin(phi), '#8C9298', 10) + Cc(hx, hy, 6, A.M.steelD);
    const z = clamp((c.ts - 1.6) / 1.2);
    if (z > 0) { s += g(Cc(1430, 420, 250, '#EEF0F1', ST(4)) + g(A.block4(0, 0, .9), `translate(1240 560)`), '', z) + L(hx + 40, hy - 20, 1210, 560, INK, 3, `opacity="${z}"`); }
    s += A.how(240, 900, 2.6, c.tl, { armR: 'point', needle: .3 });
    if (at(c, 1)) s += tag(1430, 360, 1730, 220, V(c, 'xi lanh', 'cylinders'), { op: fadeAt(c, 1) });
    return s;
  };
  S.cyl_run = c => {
    let s = env('studio');
    const th = c.tl * (c.p.speed ? 6.28 * c.p.speed : 2);
    const r = A.cylCut(960, 250, 1.05, th, {});
    s += cam(r.svg, push(c, 1, 1.06), 960, 400);
    if (at(c, 2)) s += tag(1010, 300, 1420, 200, V(c, c.p.label || 'đốt TRONG', 'burns INSIDE'), { op: fadeAt(c, 2) });
    if (at(c, 3)) s += caption(960, 120, V(c, 'Đốt trong = cháy ngay trong xi lanh', 'Internal combustion = burning inside the cylinder'), 46, { op: fadeAt(c, 3) });
    return s;
  };
  S.steam_vs_ice = c => {
    let s = env('studio');
    // máy hơi nước: lò riêng → ống dẫn → xi lanh
    s += R(180, 520, 260, 220, 'url(#v-brick)', ST(3)) + R(240, 620, 140, 90, '#2A1E16', ST(2));
    const fl = 1 + .1 * Math.sin(c.tl * 9);
    s += g(P('M0 0 q-34 -30 -10 -80 q10 30 20 16 q8 -26 4 -40 q34 40 -14 104 Z', 'url(#v-hot)', ST(2, HOT)), `translate(310 700) scale(${fl})`);
    s += R(470, 420, 150, 70, 'url(#hw-brassH)', ST(2.5)) + L(440, 560, 470, 455, M_STEEL(), 18) + R(620, 380, 160, 260, 'url(#hw-ironV)', ST(2.5));
    s += T(480, 830, V(c, 'máy hơi nước: lò đốt riêng', 'steam: separate furnace'), 36, { w: 600 });
    s += L(960, 200, 960, 880, '#B9BEC3', 3);
    const r = A.cylCut(1450, 300, .85, c.tl * 2.4, { arrows: false });
    s += r.svg + T(1450, 830, V(c, 'đốt trong: lửa ngay trong xi lanh', 'internal: fire inside'), 36, { w: 600 });
    if (at(c, 5)) s += A.arrow(1150, 380, 1330, 380, HOT, 6);
    return s;
  };
  const M_STEEL = () => A.M.steel;
  S.crank_focus = c => {
    let s = env('studio');
    const th = Math.PI * 2 + c.tl * 1.6;
    const r = A.cylCut(960, 170, 1.1, th, { arrows: false });
    s += r.svg;
    const k = fadeAt(c, 7);
    s += g(P(`M${960 - 120} ${r.crankY + 120} A120 120 0 1 0 ${960 + 120} ${r.crankY + 120}`, 'none', ST(6, INK)) + A.arrow(1080, r.crankY + 118, 1082, r.crankY + 100, INK, 6), '', k);
    s += tag(960, r.crankY - 120, 1400, r.crankY - 220, V(c, 'tay biên', 'connecting rod'), { op: fadeAt(c, 7) }) + tag(990, r.crankY, 1400, r.crankY + 40, V(c, 'trục khuỷu quay', 'crankshaft spins'), { op: k });
    if (at(c, 6) && !at(c, 7)) s += tag(1060, r.pistonTop + 20, 1400, r.pistonTop - 40, V(c, 'khí nóng đẩy xuống', 'hot gas pushes down'), { op: fadeAt(c, 6) });
    return s;
  };
  S.rewind = c => {
    let s = env('studio');
    const k = ease(clamp(c.ts / Math.max(c.d - .6, .5)));
    const year = Math.round(lerp(2018, 1860, k));
    s += g(A.cylCut(760, 300, .9, -c.tl * 6, { arrows: false }).svg, '', 1 - k) + g(A.lenoir(0, 0, .95, -c.tl, { running: true }), 'translate(420 720)', k);
    s += A.yearCounter(1280, 160, year) + T(1395, 300, V(c, 'tua lại', 'rewind'), 40, { w: 700 });
    for (let i = 0; i < 3; i++) s += A.arrow(1600 - i * 60, 420, 1440 - i * 60, 420, INK, 6);
    return s;
  };

  // ---------- 3 · Lenoir ----------
  S.paris_street = c => {
    let s = env('paris', 0, { scroll: 0 }); // máy quay đứng yên: nền và vật cận cảnh không trôi lệch nhau
    for (const x of [300, 900, 1500]) s += L(x, 720, x, 380, '#3A3530', 10) + R(x - 26, 330, 52, 60, '#F2E8C8', ST(3, '#3A3530')) + Cc(x, 360, 46, 'url(#v-glow)');
    s += R(1040, 420, 360, 300, '#6F675C', ST(3)) + g(A.lenoir(0, 0, .42, c.tl, { running: true }), 'translate(1080 700)') + R(1040, 380, 360, 40, '#3A3530') + T(1220, 410, 'LENOIR', 28, { c: '#E9E2D2', w: 700 });
    s += A.why(620, 960, 2.4, c.tl, { year: 1860, iris: 6, armR: 'down' });
    s += T(160, 130, 'Paris · 1860', 52, { a: 'start', w: 700 });
    return s;
  };
  S.lenoir_cut = c => { // máy Lenoir tác dụng kép: piston do tay quay – thanh truyền dẫn, mỗi phía: hút nửa hành trình → đánh lửa → cháy đẩy → về thì xả
    let s = env('studio');
    const z = c.p.cam === 'close' ? 1.25 : 1, w = 1.6;        // ω bánh đà (rad/s), chậm để dễ nhìn
    const th = c.tl * w + Math.PI, r = 1, l = 3.5;
    const sc = PHYS.sliderCrank(th, r, l), frac = (sc.x - (l - r)) / (2 * r);  // 0 = sát trái, 1 = sát phải
    const movingRight = sc.vPerOmega > 0;
    const pistonX = 330 + frac * 700;
    let m = R(260, 330, 1000, 300, 'url(#hw-ironV)', ST(3)) + R(300, 370, 920, 220, 'url(#v-bore)', ST(2));
    const leftW = pistonX - 302, rightX = pistonX + 160, rightW = 1218 - rightX;
    // trạng thái từng buồng theo vị trí piston (phase) và chiều chạy
    const chamber = (x, w, expanding, f) => {
      if (!expanding) return R(x, 372, w, 216, 'url(#v-exh)', `opacity="${.25 + .5 * (1 - f)}"`);            // đang xả
      if (f < .5) return R(x, 372, w, 216, 'url(#v-mix)', `opacity="${.3 + .8 * f}"`);                        // đang hút hỗn hợp
      const xb = PHYS.wiebe(f, .5, .18);                                                                         // cháy sau khi đánh lửa ở nửa hành trình
      const T = PHYS.adiabaticT(Math.max(f, .5), 1, .5, 1.35);                                                   // giãn nên nguội dần
      return R(x, 372, w, 216, 'url(#v-mix)', `opacity="${.7 * (1 - xb)}"`) + R(x, 372, w, 216, 'url(#v-hot)', `opacity="${xb * clamp(.3 + .7 * T)}"`);
    };
    const fL = movingRight ? frac : 1 - frac, fR = movingRight ? frac : 1 - frac;
    m += chamber(302, Math.max(leftW, 0), movingRight, fL) + chamber(rightX, Math.max(rightW, 0), !movingRight, fR);
    m += R(pistonX, 376, 160, 208, 'url(#hw-steelV)', ST(2)) + L(pistonX + 160, 480, pistonX + 640, 480, A.M.steelD, 26) + L(pistonX + 160, 474, pistonX + 640, 474, A.M.steelL, 7); // cần piston gắn cứng với piston: dài không đổi
    m += R(400, 250, 720, 80, 'url(#hw-brassH)', ST(2.5)) + T(760, 302, V(c, 'van trượt', 'slide valve'), 34, { w: 600 });
    const sparkLeft = movingRight, fNow = movingRight ? frac : 1 - frac, sparkX = sparkLeft ? 330 : 1190;
    if (fNow > .5 && fNow < .56) m += P(`M${sparkX} 420 l-14 24 l18 -4 l-10 26`, 'none', ST(6, HOT));
    m += A.arrow(560, 160, 560, 245, COOL, 6) + T(560, 140, V(c, 'khí than + không khí', 'coal gas + air'), 32, { w: 600 });
    s += cam(m, z, 760, 480);
    if (at(c, 4)) s += tag(sparkX, 420, sparkLeft ? 260 : 1460, 760, V(c, 'tia lửa điện', 'electric spark'), { op: fadeAt(c, 4) });
    if (at(c, 5)) s += A.arrow(pistonX + 80, 680, pistonX + 80 + (movingRight ? 120 : -120), 680, INK, 6) + T(760, 760, V(c, 'đẩy cả hai phía', 'pushes both ways'), 36, { w: 600 });
    if (c.p.nocomp && at(c, 7)) s += g(R(1300, 160, 520, 120, '#FFFFFF', `rx="12" ${ST(4, HOT)}`) + T(1560, 238, V(c, 'KHÔNG NÉN', 'NO SQUEEZE'), 60, { w: 800, c: HOT }), '', fadeAt(c, 6));
    return s;
  };
  S.lenoir_uses = c => {
    let s = env('workshop', c.tl);
    // máy bơm nước
    s += g(A.lenoir(0, 0, .5, c.tl, { running: true }), 'translate(140 760)') + R(560, 560, 120, 200, 'url(#hw-ironV)', ST(2.5)) + L(620, 560, 620, 470, A.M.steel, 16);
    const wv = Math.sin(c.tl * 6) * 6; s += P(`M680 700 q40 ${-20 + wv} 80 0 t80 0`, 'none', ST(8, COOL));
    s += T(420, 860, V(c, 'bơm nước', 'pumping water'), 40, { w: 700, c: '#F4F0E6' });
    // máy in
    s += R(1100, 520, 520, 240, '#3A3E42', ST(3)) + Cc(1200, 520, 60, 'url(#v-steelH)', ST(2.5)) + Cc(1520, 520, 60, 'url(#v-steelH)', ST(2.5));
    const px = (c.tl * 120) % 420; s += R(1150 + px, 470, 100, 8, '#F4F0E6', ST(1.5));
    s += T(1360, 860, V(c, 'máy in', 'printing press'), 40, { w: 700, c: '#F4F0E6' });
    return s;
  };
  S.lenoir_jacket = c => {
    let s = env('workshop', c.tl);
    s += g(A.lenoir(0, 0, 1.05, c.tl, { running: true, jacket: true }), 'translate(260 760)');
    s += tag(500, 560, 420, 300, V(c, 'áo nước làm mát', 'cooling water jacket'), { op: fadeAt(c, 9) });
    if (at(c, 10)) s += caption(560, 180, V(c, 'Hãy nhớ lớp áo này', 'Remember this jacket'), 50, { op: fadeAt(c, 10), c: '#F4F0E6' });
    s += A.gauge(1700, 230, 92, null, V(c, 'hiệu suất', 'efficiency'));
    if (at(c, 11)) { const k = fadeAt(c, 11); s += g(R(1560, 520, 220, 280, 'url(#v-iron)', `rx="16" ${ST(3)}`) + R(1580, 520 + 280 * (1 - (1 - k * .8)), 180, 0, '#000') + T(1670, 840, V(c, 'tốn gas', 'thirsty'), 40, { w: 700, c: '#F4F0E6' }) + R(1585, 540 + 200 * k, 170, 240 - 200 * k, 'url(#v-cool)', 'opacity=".55"'), '', k); }
    return s;
  };

  // ---------- 4 · Beau de Rochas ----------
  S.desk_1862 = c => {
    let s = env('study', c.tl);
    s += R(380, 600, 1100, 40, '#5E4532', ST(3)) + R(420, 640, 40, 260, '#4A3426') + R(1400, 640, 40, 260, '#4A3426');
    const k = ease(c.ts / Math.max(c.d, .1));
    s += g(R(-180, -130, 360, 260, 'url(#v-paperDoc)', ST(2)) + [0, 1, 2, 3, 4, 5].map(i => L(-150, -90 + i * 36, -150 + 300 * clamp(k * 1.4 - i * .15), -90 + i * 36, '#6E6A60', 3)).join(''), 'translate(930 520) rotate(-4)');
    s += P(`M${1080 + 120 * k} 420 l60 -150`, 'none', ST(5, '#3A2A1E'));
    s += A.yearCounter(1460, 120, c.ts < 1 ? 1860 : 1862);
    s += A.why(250, 900, 2.5, c.tl, { armR: 'hold', iris: 5, year: 1862 });
    s += T(960, 960 - 100, 'Alphonse Beau de Rochas', 40, { w: 700, c: '#F4F0E6' });
    return s;
  };
  S.checklist = c => {
    let s = env('studio');
    const p = c.p;
    let states = p.state || [0, 0, 0, 0], reveal = [1, 1, 1, 1];
    if (p.reveal) reveal = p.reveal.map(si => (c.si > si ? 1 : c.si === si ? clamp(c.sst / .5) : 0));
    if (p.flag4_at != null && at(c, p.flag4_at)) states = [0, 0, 0, 3];
    if (p.tick_at != null && at(c, p.tick_at)) states = [0, 0, 0, 1];
    const big = p.cam === 'close' ? 1.35 : 1.2;
    s += A.checklist(960 - 280 * big, 170, states, big, Object.assign({ reveal }, CK(c)));
    s += A.why(1560, 940, 2.2, c.tl, { armR: 'hold', iris: 5.5, year: p.lenoir ? 1862 : undefined });
    if (p.lenoir) s += g(A.lenoir(0, 0, .5, c.tl, { running: true }), 'translate(80 880)') + (at(c, p.flag4_at || 99) ? A.arrow(460, 700, 560, 620, HOT, 6) : '');
    if (p.note) s += T(1500, 330, p.note, 64, { w: 800, c: HOT });
    if (p.back_arrow && at(c, 9)) s += A.arrow(1520, 420, 1240, 620, INK, 6, '16 12') + T(1560, 470, V(c, 'quay lại: nén', 'back to: squeeze'), 40, { a: 'start', w: 600 });
    return s;
  };
  S.squeeze_idea = c => {
    let s = env('studio');
    const k = (c.tl * .5) % 1, th = Math.PI + k * Math.PI; // kỳ nén lặp lại
    const r = A.cylCut(720, 260, 1, th, { arrows: false });
    s += r.svg + A.arrow(1000, r.pistonTop + 60, 1000, r.pistonTop - 40, INK, 7) + tag(720, r.top + 20, 1100, 200, V(c, 'nén trước khi châm lửa', 'squeeze before lighting'), { op: fadeAt(c, 8) });
    if (at(c, 9)) { s += g(R(1280, 420, 460, 320, 'url(#v-paperDoc)', ST(2)) + [0, 1, 2, 3].map(i => R(1320 + i * 104, 520, 80, 150, '#FFFFFF', ST(2)) + T(1360 + i * 104, 710, String(i + 1), 34, { w: 700 })).join('') + T(1510, 480, V(c, 'bốn hành trình', 'four strokes'), 38, { w: 700 }), '', fadeAt(c, 9)); }
    return s;
  };
  S.patent_shelf = c => {
    let s = env('study', c.tl);
    s += g(R(-200, -140, 400, 280, 'url(#v-paperDoc)', ST(2)) + Cc(110, 70, 50, '#8E2E22', 'opacity=".75"') + T(0, -70, V(c, 'BẰNG SÁNG CHẾ 1862', 'PATENT 1862'), 30, { w: 700 }), 'translate(560 420) rotate(-3)');
    if (at(c, 10)) s += g(P('M1100 520 l140 -140 l30 30 l-140 140 Z', 'url(#v-steelH)', ST(2.5)) + L(1060, 360, 1300, 600, HOT, 10) + L(1300, 360, 1060, 600, HOT, 10), '', fadeAt(c, 10));
    if (at(c, 11)) s += g(A.person(1560, 900, 175, 1.1) + R(1660, 300, 90, 600, 'url(#hw-ironV)', ST(2.5) + ' opacity=".6"'), '', fadeAt(c, 11) * .85) + R(1400, 180, 400, 76, '#1F2328', 'rx="10" opacity=".8"') + T(1600, 232, V(c, 'người khác…', 'someone else…'), 44, { w: 700, c: '#F4F0E6' });
    return s;
  };

  // ---------- 5 · Otto–Langen ----------
  S.cologne = c => {
    let s = env('street_old', 0, { scroll: 0 });
    s += A.person(560, 960, 175, 1.15) + R(600, 830, 70, 50, '#5E4532', ST(2)) + A.person(760, 960, 180, 1.18);
    s += g(A.lenoir(0, 0, .55, c.tl, { running: true }), 'translate(1080 950)');
    s += T(160, 130, 'Cologne', 52, { a: 'start', w: 700 }) + T(500, 700, 'Nicolaus Otto', 34, { w: 700, c: INK }) + T(830, 650, 'Eugen Langen', 34, { w: 700, c: INK, op: fadeAt(c, 1) });
    s += A.yearCounter(1500, 110, 1864);
    return s;
  };
  S.otto_langen = c => { // piston tự do: cháy hất lên (bánh cóc nhả), rồi trọng lượng + áp suất khí quyển ép xuống, lúc rơi mới quay trục qua ly hợp một chiều
    let s = env('workshop', c.tl);
    const H = 540, aUp = 3000, aDn = 600, v0 = Math.sqrt(2 * aUp * H), dwell = .6, rp = 60, w0 = 1.2; // px, px/s², rad/s
    const fp = PHYS.freePiston(c.tl, v0, aUp, aDn, dwell), py = 760 - fp.y;
    // góc trục: bánh đà quay trơn ω0; khi thanh răng đi xuống nhanh hơn trục thì ly hợp ăn khớp: ω = |v|/r
    let ang = 0; for (let t = 0, dt = 1 / 48; t < c.tl; t += dt) { const q = PHYS.freePiston(t, v0, aUp, aDn, dwell); ang += Math.max(w0, q.phase === 'down' ? -q.v / rp : 0) * dt; }
    const top = 120, bot = 860;
    s += R(820, top, 200, bot - top, 'url(#hw-ironV)', ST(3)) + R(840, top + 20, 160, bot - top - 40, 'url(#v-bore)', ST(2));
    s += R(845, py, 150, 70, 'url(#hw-steelV)', ST(2)) + R(905, 60, 30, py - 60, '#3A3E42');                  // piston + thanh răng
    for (let yy = 70; yy < py; yy += 22) s += L(935, yy, 947, yy + 6, '#2A2D30', 4);
    const u = fp.phase === 'up' ? clamp(fp.v / v0) : 0;
    if (fp.phase === 'up') s += R(842, py + 70, 156, Math.max(760 - py, 0), 'url(#v-hot)', `opacity="${.25 + .7 * u}"`);
    else if (fp.phase === 'down') s += R(842, py + 70, 156, Math.max(760 - py, 0), 'url(#v-exh)', 'opacity=".35"');
    s += Cc(1160, 220, 140, 'none', ST(16, A.M.ironD)) + Cc(1160, 220, 40, 'url(#hw-brassR)', ST(2));
    for (let i = 0; i < 6; i++) { const a = ang + i * Math.PI / 3; s += L(1160, 220, 1160 + 132 * Math.cos(a), 220 + 132 * Math.sin(a), A.M.iron, 8); }
    if (fp.phase === 'down') for (const x of [760, 1080]) s += A.arrow(x, 140, x, 260, INK, 5);
    s += A.person(640, 900, 175, 1.05);
    if (at(c, 3)) s += tag(1080, 200, 1420, 300, V(c, 'không khí ép xuống', 'air pushes down'), { op: fadeAt(c, 3) });
    if (at(c, 2) && !at(c, 3)) s += tag(1000, 700, 1420, 600, V(c, 'chớp cháy hất lên', 'burn flings up'), { op: fadeAt(c, 2) });
    return s;
  };
  S.paris1867 = c => {
    let s = env('hall_old', c.tl);
    s += Cc(520, 400, 130, 'url(#hw-brassR)', ST(4)) + Cc(520, 400, 100, 'none', ST(3, A.M.brassD)) + T(520, 420, '1867', 52, { w: 800 }) + P('M450 520 l-50 180 l80 -40 l40 70 l20 -200 Z M590 520 l50 180 l-80 -40 l-40 70 l-20 -200 Z', '#8E2E22', ST(2));
    if (at(c, 5)) { const k = fadeAt(c, 5);
      const can = (x, fill, lab) => R(x, 400, 220, 360, 'url(#v-iron)', `rx="18" ${ST(3)}`) + R(x + 20, 760 - 320 * fill, 180, 320 * fill, 'url(#v-cool)', 'opacity=".6"') + T(x + 110, 820, lab, 36, { w: 700 });
      s += g(can(1060, 1, 'Lenoir') + can(1400, .5 * k + .5 * (1 - k), 'Otto–Langen') + T(1510, 360, '≈ ½', 60, { w: 800 }), '', k); }
    s += T(960, 130, V(c, 'Triển lãm Paris 1867', 'Paris Exhibition 1867'), 52, { w: 700 });
    return s;
  };

  // ---------- 6 · Otto 1876 ----------
  S.deutz = c => {
    let s = env('factory', c.tl);
    s += g(A.lenoir(0, 0, c.p.cam === 'close' ? 1.1 : .85, c.tl * 1.4, { running: true }), `translate(${c.p.cam === 'close' ? 200 : 300} 760)`);
    s += A.yearCounter(1480, 110, 1876) + R(130, 70, 420, 80, '#1F2328', 'rx="10" opacity=".8"') + T(160, 126, 'Deutz · Cologne', 44, { a: 'start', w: 700, c: '#F4F0E6' });
    if (c.p.car) { const k = fadeAt(c, 1); s += g(A.car(1260, 930, .7, {}) + A.arrow(1100, 640, 1300, 760, '#F4F0E6', 6, '14 10') + T(1460, 700, V(c, 'xe của bạn', 'your car'), 40, { w: 700, c: '#F4F0E6' }), '', k); }
    s += A.how(1720, 900, 2.0, c.tl, { needle: .3, armR: c.p.car ? 'point' : 'down' });
    return s;
  };
  S.stroke = c => { // một kỳ của chu trình bốn kỳ, piston đi theo tiến độ shot
    let s = env('studio');
    const st = c.p.stroke, k = clamp(c.ts / Math.max(c.d - .4, .5));
    let th = (st - 1) * Math.PI + k * Math.PI;
    if (st === 2 && c.p.ignite) th = Math.PI + Math.PI * (.75 + .25 * k);
    if (st === 3) th = 2 * Math.PI + k * Math.PI;
    const z = c.p.close ? 1.18 : 1, fy = c.p.close ? 360 : 500;
    const r = A.cylCut(820, 240, 1.05, th, {});
    s += cam(r.svg, z, 820, fy);
    const names = { 1: V(c, 'Kỳ 1 · NẠP', 'Stroke 1 · INTAKE'), 2: V(c, 'Kỳ 2 · NÉN', 'Stroke 2 · COMPRESSION'), 3: V(c, 'Kỳ 3 · CHÁY', 'Stroke 3 · POWER'), 4: V(c, 'Kỳ 4 · XẢ', 'Stroke 4 · EXHAUST') };
    s += R(1180, 150, 680, 110, '#FFFFFF', `rx="12" ${ST(3)}`) + T(1520, 225, names[st], 48, { w: 800 });
    for (let i = 1; i <= 4; i++) s += Cc(1340 + (i - 1) * 60, 310, 16, i === st ? INK : '#FFFFFF', ST(3));
    if (st === 1) s += tag(r.bore + 40, r.top + 60, 1300, 470, V(c, 'van nạp mở', 'intake valve open'), {}) + tag(820, r.pistonTop + 30, 1300, 620, V(c, 'piston đi xuống', 'piston moves down'), { op: fadeAt(c, 3) });
    if (st === 2) s += tag(820, r.top + 30, 1300, 470, V(c, 'hai van đóng', 'both valves closed'), {}) + (c.p.ignite ? tag(820, r.top - 30, 1300, 620, V(c, 'châm lửa gần đỉnh', 'lit near the top'), {}) : '');
    if (st === 2 && c.p.flame_note_at && at(c, c.p.flame_note_at)) s += T(1520, 780, V(c, '1876: ngọn lửa nhỏ · nay: bugi', '1876: small flame · today: spark plug'), 34, { w: 600, op: fadeAt(c, c.p.flame_note_at) });
    if (st === 3) s += tag(820, r.pistonTop + 30, 1300, 470, V(c, 'khí cháy đẩy piston', 'burning gas drives piston'), {}) + (at(c, c.p.power_at || 99) ? g(R(1260, 600, 520, 100, HOT, 'rx="12" opacity=".9"') + T(1520, 668, V(c, 'kỳ duy nhất sinh công', 'the only power stroke'), 40, { w: 800, c: '#FFFFFF' }), '', fadeAt(c, c.p.power_at)) : '');
    if (st === 4) s += tag(r.bore + r.W - 40, r.top + 60, 1300, 470, V(c, 'van xả mở', 'exhaust valve open'), {});
    return s;
  };
  S.crank_turns = c => {
    let s = env('studio');
    const turns = PHYS.trapezoid(c.ts, 2, Math.max(c.d * .7, .5), .2); // đúng 2 vòng, khởi động và dừng mượt
    s += Cc(620, 520, 200, 'url(#v-ironH)', ST(3)) + L(620, 520, 620 + 180 * Math.sin(turns * 2 * Math.PI), 520 - 180 * Math.cos(turns * 2 * Math.PI), A.M.steelD, 22) + Cc(620, 520, 26, 'url(#hw-brassR)', ST(2));
    s += P(`M620 270 A250 250 0 ${turns > .5 ? 1 : 0} 1 ${620 + 250 * Math.sin(Math.min(turns, .999) * 2 * Math.PI)} ${520 - 250 * Math.cos(Math.min(turns, .999) * 2 * Math.PI)}`, 'none', ST(6, INK));
    s += T(620, 870, V(c, `${(turns).toFixed(1).replace('.', ',')} vòng · 4 kỳ = 2 vòng`, `${turns.toFixed(1)} turns · 4 strokes = 2 turns`), 44, { w: 700 });
    s += A.checklist(1180, 230, at(c, c.p.tick_at || 99) ? [0, 0, 0, 1] : [0, 0, 0, 0], .95, CK(c));
    return s;
  };

  // ---------- 7 · Vì sao nén có lời ----------
  S.pv_chart = c => { // p–V tính từ pV^γ (γ = 1,35). Trục áp suất thang log để thấy cả hai vòng.
    let s = env('studio');
    const ox = 300, oy = 820, W = 1100, H = 620, ph = c.p.phase;
    const X = V => ox + 60 + V * 1000, Y = p => oy - 30 - Math.log10(Math.max(p, .5)) * 300;
    s += L(ox, oy, ox + W, oy, INK, 4) + L(ox, oy, ox, oy - H, INK, 4) + T(ox + W, oy + 50, V(c, 'thể tích', 'volume'), 36, { a: 'end', w: 600 }) + T(ox - 20, oy - H - 20, V(c, 'áp suất (thang log)', 'pressure (log scale)'), 36, { a: 'start', w: 600 });
    for (const pv of [1, 10]) s += L(ox - 12, Y(pv), ox, Y(pv), INK, 3) + T(ox - 20, Y(pv) + 10, pv === 1 ? '1 atm' : '10', 26, { a: 'end', w: 600 });
    const poly = pts => pts.map((q, i) => `${i ? 'L' : 'M'}${X(q.V).toFixed(1)} ${Y(q.p).toFixed(1)}`).join(' ') + ' Z';
    const len = PHYS.lenoirLoop(4), otto = PHYS.ottoLoop(8, 3.2);
    s += P(poly(len), 'rgba(138,147,155,.25)', ST(3)) + T(X(.78), Y(1.6) - 14, 'Lenoir', 30, { w: 700, c: '#5E656B' });
    if (ph >= 1) { const k = ph > 1 ? 1 : clamp(c.ts / 1);
      s += g(P(poly(otto), 'rgba(224,100,58,.22)', ST(4)), '', k);
      const a = otto[8], b = otto[30], e1 = otto[44], e2 = otto[62];
      s += g(A.arrow(X(a.V), Y(a.p) - 14, X(b.V), Y(b.p) - 14, INK, 5) + T(X(.55), Y(1.4) + 50, V(c, 'nén: tốn ít', 'squeeze: costs a little'), 32, { w: 700 }) +
        A.arrow(X(e1.V) + 20, Y(e1.p), X(e2.V) + 20, Y(e2.p), HOT, 8) + T(X(.42), Y(25), V(c, 'giãn: được nhiều', 'expand: gets a lot back'), 38, { w: 800, c: HOT }), '', k); }
    if (ph === 0) s += T(1560, 420, '?', 200, { w: 800 });
    if (ph >= 2) s += tag(X(.6), Y(4), 1520, 300, V(c, 'giãn dài hơn', 'longer expansion'), { op: fadeAt(c, 4) });
    if (ph >= 2 && at(c, c.p.q_at || 5)) s += g(R(1440, 560, 360, 120, '#FFFFFF', `rx="12" ${ST(3)}`) + T(1620, 638, V(c, 'nguồn: đang kiểm', 'source: checking'), 30, { w: 600 }), '', fadeAt(c, 5));
    return s;
  };
  S.diesel_1897 = c => {
    let s = env('factory_old', c.tl);
    s += R(820, 160, 260, 600, 'url(#hw-ironV)', ST(3)) + P('M760 760 L840 300 L860 300 L800 760 Z M1140 760 L1060 300 L1040 300 L1100 760 Z', 'url(#hw-ironV)', ST(2.5)) + R(860, 120, 180, 60, 'url(#hw-brassH)', ST(2.5));
    const a = c.tl * 3; s += Cc(1300, 680, 120, 'none', ST(16, A.M.ironD)) + L(1300, 680, 1300 + 110 * Math.cos(a), 680 + 110 * Math.sin(a), A.M.iron, 10);
    s += L(700, 160, 700, 760, INK, 3) + L(680, 160, 720, 160, INK, 3) + L(680, 760, 720, 760, INK, 3) + T(660, 470, '≈3 m', 34, { a: 'end', w: 700, c: '#F4F0E6' });
    s += A.person(560, 760, 175, 1.0) + A.how(420, 780, 1.9, c.tl, { needle: .26 });
    if (at(c, 8)) s += g(R(1300, 200, 420, 110, '#FFFFFF', `rx="12" ${ST(3)}`) + T(1510, 275, V(c, 'không bugi', 'no spark plug'), 50, { w: 800 }), '', fadeAt(c, 8));
    if (at(c, 7)) s += tag(950, 250, 1400, 420, V(c, 'nén không khí rất mạnh', 'air squeezed very hard'), { op: fadeAt(c, 7) });
    s += A.yearCounter(1480, 820 - 700 + 0, 1897);
    return s;
  };
  S.gauge_era = c => {
    let s = env('studio');
    const k = at(c, 10) ? PHYS.settle(c.sst, .26, .30, 5) : PHYS.underdamped(c.ts, 0, .26, 7, .45); // kim vọt nhẹ rồi đứng (giảm chấn dưới tới hạn)
    s += A.gauge(700, 520, 230, k, V(c, 'Diesel · Augsburg 1897', 'Diesel · Augsburg 1897'), { text: Math.round(k * 100) + '%' });
    if (at(c, 10)) s += g(A.gauge(1380, 560, 140, .15, V(c, 'máy xăng cùng thời', 'gasoline engines then'), { text: '× ½' }), '', fadeAt(c, 10));
    return s;
  };

  // ---------- 8 · Kích nổ ----------
  S.talk = c => {
    let s = env('studio_floor');
    s += A.why(700, 930, 3.1, c.tl, { armR: 'raise', iris: 7 }) + A.how(1240, 930, 3.1, c.tl, { needle: .3 });
    if (at(c, 1)) s += g(T(960, 260, V(c, c.p.headline || 'BÙM?', c.p.headline_en || 'BOOM?'), 140, { w: 800, c: INK }) + T(960, 340, V(c, '“xe chạy nhờ những vụ nổ nhỏ”', '“cars run on tiny explosions”'), 40, { w: 600 }), '', fadeAt(c, 1));
    return s;
  };
  S.chamber_top = c => { // buồng đốt nhìn từ trên, quay chậm. Cháy theo hàm Wiebe; mặt lửa r ∝ x_b^(1/3)
    let s = env('studio');
    const cx = 760, cy = 500, Rr = 330, z = c.p.cam === 'close' ? 1.15 : 1;
    let m = Cc(cx, cy, Rr + 30, 'url(#hw-ironV)', ST(3)) + Cc(cx, cy, Rr, '#2E3237', ST(2)) + Cc(cx, cy, Rr - 6, 'url(#v-mix)', 'opacity=".55"');
    m += P(`M${cx - 150} ${cy - 120} a70 70 0 1 0 1 0`, '#3E444A', ST(2)) + P(`M${cx + 150} ${cy - 120} a70 70 0 1 0 1 0`, '#3E444A', ST(2)) + Cc(cx, cy, 18, '#E8E3D6', ST(2));
    const cyc = (c.tl * .5) % 1;                              // một chu kỳ cháy kéo dài 2 s trên màn (quay chậm ~1000 lần)
    const xb = PHYS.wiebe(cyc, .05, .55);                     // phần hỗn hợp đã cháy
    const fade = 1 - clamp((cyc - .75) / .25);                 // khí cháy bị đẩy ra ở cuối chu kỳ
    m += `<clipPath id="ct"><circle cx="${cx}" cy="${cy}" r="${Rr - 6}"/></clipPath><g clip-path="url(#ct)">`;
    const ex = cx + 230, ey = cy - 170, dEnd = Math.hypot(230, 170);
    if (c.p.mode === 'normal') {
      const rf = PHYS.flameRadius(xb, Rr * 1.02);
      m += Cc(cx, cy, rf, 'url(#v-hot)', `opacity="${.95 * fade}"`) + Cc(cx, cy, rf, 'none', ST(5, '#FFE2B8') + ` opacity="${fade * (1 - xb * .7)}"`);
    } else {
      // kích nổ: phần khí cuối (xa bugi) bị nén và nung bởi mặt lửa, tự bốc cháy khi mặt lửa mới đi ~60%.
      const xk = .45, rf = PHYS.flameRadius(Math.min(xb, xk), Rr * 1.02);
      m += Cc(cx, cy, rf, 'url(#v-hot)', `opacity="${.9 * fade}"`) + Cc(cx, cy, rf, 'none', ST(5, '#FFE2B8') + ` opacity="${fade}"`);
      if (xb > xk) {
        const tk = (cyc - (.05 + .55 * Math.pow(-Math.log(1 - xk) / 5, 1 / 3))) * 2; // giây trên màn kể từ lúc tự cháy
        const kern = Math.min(160, 40 + tk * 900);             // nhân tự cháy lan cực nhanh
        m += Cc(ex, ey, kern, HOT, `opacity="${.95 * fade}"`);
        // sóng áp suất lan với tốc độ âm thanh, dội qua lại giữa thành: vẽ vòng đồng tâm cách đều nhau
        for (let i = 0; i < 5; i++) { const rr = tk * 700 - i * 70; if (rr > 0 && rr < 2 * Rr) m += Cc(ex, ey, rr, 'none', ST(5, '#FFFFFF') + ` opacity="${(.7 - i * .12) * fade}"`); }
      }
    }
    m += '</g>';
    s += cam(m, z, cx, cy) + T(cx, 880, V(c, 'nhìn từ trên', 'top view'), 30, { w: 600 });
    if (c.p.mode === 'normal') {
      if (c.p.watch) s += g(Cc(1480, 320, 110, '#FFFFFF', ST(5)) + L(1480, 320, 1480 + 80 * Math.sin(xb * 6.28), 320 - 80 * Math.cos(xb * 6.28), INK, 6) + T(1480, 490, '≈ 2 ms', 60, { w: 800, c: HOT }) + T(1480, 545, V(c, 'ở 3.000 vòng/phút', 'at 3,000 rpm'), 32, { w: 600 }), '', fadeAt(c, 3));
      if (at(c, 4)) s += tag(cx + 120, cy + 40, 1400, 720, V(c, 'mặt lửa có trật tự', 'orderly flame front'), { op: fadeAt(c, 4) });
    } else {
      if (at(c, 5)) s += tag(ex, ey, 1350, 240, V(c, 'tự bốc cháy trước', 'ignites on its own'), { op: fadeAt(c, 5) });
      if (at(c, 7)) s += g(T(1500, 520, V(c, 'cốc cốc', 'knock knock'), 80, { w: 800 }) + T(1500, 580, V(c, 'đây mới là nổ thật', 'this is the real explosion'), 36, { w: 600 }), '', fadeAt(c, 7));
      if (c.p.damage) s += tag(cx - 300, cy + 120, 1350, 780, V(c, 'bugi quá nhiệt · thành bị mòn', 'hot plug · worn walls'), { op: fadeAt(c, 8) });
    }
    return s;
  };
  S.compression_ceiling = c => {
    let s = env('studio');
    const h = c.p.heat ? 560 : 560 * ease(clamp(c.ts / 1.5));
    s += R(520, 820 - h, 220, h, 'url(#v-steelH)', ST(3)) + L(380, 250, 900, 250, HOT, 8) + T(640, 220, V(c, 'giới hạn kích nổ', 'knock limit'), 40, { w: 700, c: HOT }) + T(630, 880, V(c, 'độ nén', 'squeeze'), 40, { w: 700 });
    if (c.p.octane_at && at(c, c.p.octane_at)) s += g(R(1180, 420, 200, 330, 'url(#v-iron)', `rx="16" ${ST(3)}`) + P('M1380 470 q80 0 80 80 v90', 'none', ST(12, '#3A3E42')) + T(1280, 800, V(c, 'octane cao', 'high octane'), 38, { w: 700 }) + T(1280, 850, V(c, 'chống kích nổ tốt hơn', 'resists knock better'), 32, { w: 600 }), '', fadeAt(c, c.p.octane_at));
    if (c.p.heat) { const k = clamp(c.ts / Math.max(c.d, .5)); for (let i = 0; i < 8; i++) s += P(`M${200 + i * 220} ${900 - 300 * k} q20 -40 0 -80 q-20 -40 0 -80`, 'none', ST(6, HOT) + ` opacity="${.25 + .6 * k}"`); if (at(c, 12)) s += caption(960, 140, V(c, 'Mọi thứ nóng lên', 'Everything gets hotter'), 60, { c: HOT, op: fadeAt(c, 12) }); }
    return s;
  };

  // ---------- 9 · Nhiệt ----------
  S.thermo = c => {
    let s = env('studio');
    const st = c.p.step;
    s += R(440, 140, 90, 640, '#FFFFFF', `rx="45" ${ST(4)}`) + Cc(485, 830, 80, HOT, ST(4));
    const lvl = st === 0 ? .2 : st === 1 ? PHYS.firstOrder(c.ts, .2, 1, .5) : 1; // cột chất lỏng dâng theo quá trình bậc một
    s += R(465, 780 - 600 * lvl, 40, 600 * lvl + 20, HOT);
    const mk = (y, txt, op) => g(L(540, y, 620, y, INK, 4) + T(640, y + 14, txt, 44, { a: 'start', w: 700 }), '', op);
    if (st === 0) s += caption(1200, 400, V(c, 'Vì sao động cơ không chảy?', 'Why doesn’t an engine melt?'), 56, { op: fadeAt(c, 1) });
    if (st >= 1) s += mk(180, V(c, 'khí cháy ≈ 2.200 °C', 'burning gas ≈ 2,200 °C'), st > 1 ? 1 : fadeAt(c, 2)) + T(1290, 194 + 50, V(c, '≈ 4.000 °F', '≈ 4,000 °F'), 36, { w: 600, op: st > 1 ? 1 : fadeAt(c, 3) });
    if (st >= 2) s += mk(780 - 600 * (1535 / 2230), V(c, 'sắt chảy ≈ 1.500 °C', 'iron melts ≈ 1,500 °C'), fadeAt(c, 5)) + mk(780 - 600 * (660 / 2230), V(c, 'nhôm chảy ≈ 660 °C', 'aluminum melts ≈ 660 °C'), fadeAt(c, 4));
    return s;
  };
  S.jacket_compare = c => {
    let s = env('studio');
    s += g(A.lenoir(0, 0, .8, c.tl, { running: true, jacket: true }), 'translate(120 720)') + T(420, 820, '1860', 48, { w: 800 });
    s += A.cylCut(1420, 260, .8, c.tl * 2.2, { arrows: false }).svg + T(1420, 880, V(c, 'hôm nay', 'today'), 48, { w: 800 });
    s += tag(1250, 360, 1000, 220, V(c, 'vẫn là áo nước', 'still a water jacket'), {});
    return s;
  };
  S.cooling_loop = c => {
    let s = env('bay');
    const z = c.p.cam === 'close' ? 1.25 : 1;
    let m = P('M200 760 q0 -80 120 -100 l260 -40 l220 -170 h520 l240 170 l200 30 q80 10 80 110 Z', 'url(#v-carBody)', ST(3) + ' opacity=".35"');
    m += g(A.block4(0, 0, 1), 'translate(820 700)') + R(1560, 380, 70, 300, 'url(#v-iron)', ST(3));
    for (let i = 0; i < 9; i++) m += L(1560, 400 + i * 32, 1630, 400 + i * 32, A.M.steelD, 2);
    const loop = 'M1260 520 H1500 V400 H1560 M1630 640 H1700 V760 H760 V560 H820';
    m += P(loop, 'none', ST(16, '#2F3B44')) + P(loop, 'none', `stroke="${COOL}" stroke-width="10" stroke-dasharray="40 30" stroke-dashoffset="${-c.tl * 120}"`);
    for (let i = 0; i < 3; i++) m += A.arrow(1840, 430 + i * 90, 1660, 430 + i * 90, GREY, 5);
    s += cam(m, z, 1300, 560);
    if (!c.p.cam || c.p.cam === 'wide') s += tag(1600, 520, 1720, 240, V(c, 'két nước', 'radiator'), {}) + tag(860, 600, 520, 300, V(c, 'nước làm mát', 'coolant'), {});
    else s += T(960, 140, V(c, 'nước làm mát rút nhiệt liên tục', 'coolant pulls heat away nonstop'), 44, { w: 700 });
    return s;
  };
  S.heat_loss = c => {
    let s = env('studio');
    const r = A.cylCut(760, 260, .95, c.tl * 2.2, { arrows: false });
    s += r.svg;
    for (let i = 0; i < 4; i++) { const o = ((c.tl * .8 + i * .25) % 1); s += A.arrow(940 + 60 * o, 300 + i * 90, 1100 + 260 * o, 300 + i * 90, HOT, 7); }
    s += T(1480, 520, V(c, 'năng lượng không đẩy piston', 'energy that never pushes'), 44, { w: 700, c: HOT });
    return s;
  };

  // ---------- 10 · Ngày nay ----------
  S.toyota = c => {
    let s = env('studio_floor');
    s += g(A.block4(0, 0, c.p.cam === 'close' ? 1.4 : 1.2), `translate(${c.p.cam === 'close' ? 300 : 360} 800)`);
    s += T(620, 300, V(c, 'Toyota 2.0 lít (2018)', 'Toyota 2.0 L (2018)'), 44, { w: 700 });
    if (at(c, 1)) s += g(T(1180, 480, V(c, 'nén 13 : 1', 'compression 13:1'), 56, { a: 'start', w: 800 }), '', fadeAt(c, 1));
    if (at(c, 3)) s += g(T(1180, 560, V(c, 'hybrid 14 : 1', 'hybrid 14:1'), 48, { a: 'start', w: 700 }), '', fadeAt(c, 3));
    if (c.p.gauge) s += A.gauge(1560, 760 - 100, 110, at(c, 3) ? .41 : .40, '', { text: at(c, 3) ? '41%' : '40%' });
    return s;
  };
  S.dyno = c => {
    let s = env('lab');
    s += R(300, 640, 900, 120, 'url(#v-iron)', ST(3)) + R(420, 470, 360, 170, 'url(#hw-ironV)', ST(3)) + L(780, 555, 960, 555, A.M.steel, 30) + R(960, 480, 220, 160, 'url(#v-steelH)', ST(3));
    const a = c.tl * 30; s += L(1070, 560, 1070 + 50 * Math.cos(a), 560 + 50 * Math.sin(a), INK, 6);
    s += A.gauge(1520, 420, 150, .5 + .02 * Math.sin(c.tl * 4), V(c, 'Formula One · băng thử 2017', 'Formula One · test bench 2017'), { text: '> 50%' });
    if (at(c, 5)) s += g(R(280, 180, 640, 110, '#FFFFFF', `rx="12" ${ST(3)}`) + T(600, 255, V(c, 'điều kiện tốt nhất', 'best case'), 50, { w: 800 }), '', fadeAt(c, 5));
    return s;
  };
  S.road_losses = c => {
    let s = env('street', c.tl, { scroll: 0 });
    s += A.car(520, 930, 1.1, {}) + R(1300, 420, 60, 300, '#3A3E42', ST(3)) + R(1280, 300, 100, 220, '#2A2D30', `rx="14" ${ST(3)}`) + Cc(1330, 350, 30, '#8E2E22') + Cc(1330, 420, 30, '#4A4E52') + Cc(1330, 490, 30, '#4A4E52');
    const items = [[6, V(c, 'chạy không tải', 'idling')], [7, V(c, 'bơm khí vào ra', 'pumping air')], [7, V(c, 'ma sát', 'friction')], [6, V(c, 'nhiệt', 'heat')]];
    items.forEach(([si, txt], i) => { const op = fadeAt(c, si); const o = ((c.tl * .6 + i * .3) % 1); s += g(A.arrow(800 + i * 90, 760, 560 + i * 190, 520 - 60 * o, i === 3 ? HOT : GREY, 6) + T(560 + i * 190, 470 - 60 * o - (i % 2) * 40, txt, 32, { w: 700, c: i === 3 ? HOT : INK }), '', op * (1 - o * .5)); });
    return s;
  };
  S.eff_scale = c => {
    let s = env('studio');
    const x0 = 240, w = 1440, y = 520, X = v => x0 + w * v / 60;
    s += L(x0, y, x0 + w, y, INK, 6);
    const marks = [[4, '?', '1860'], [26, '26%', '1897'], [40, '40%', '2018'], [50, '> 50%', V(c, 'F1 băng thử', 'F1 bench')]];
    marks.forEach(([v, lab, sub], i) => { const op = clamp(c.ts / .4 - i * .5); s += g(L(X(v), y - 30, X(v), y + 30, INK, 6) + T(X(v), y - 60, lab, 52, { w: 800 }) + T(X(v), y + 80, sub, 32, { w: 600 }), '', op); });
    if (at(c, 9)) { const k = fadeAt(c, 9); s += g(R(X(12), y + 140, X(30) - X(12), 60, '#9AA1A7', 'rx="10"') + T((X(12) + X(30)) / 2, y + 250, V(c, 'trên đường: 12–30%', 'on the road: 12–30%'), 46, { w: 800 }), '', k); }
    if (at(c, 10)) s += caption(960, 900 - 60, V(c, 'Phần còn lại: chủ yếu là nhiệt', 'The rest: mostly heat'), 44, { c: HOT, op: fadeAt(c, 10) });
    return s;
  };

  // ---------- 11 · Đóng khung ----------
  S.compare_mix = c => {
    let s = env('studio');
    s += R(200, 330, 560, 260, 'url(#hw-ironV)', ST(3)) + R(230, 360, 500, 200, 'url(#v-bore)');
    let seed = 3; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 18; i++) s += Cc(250 + rnd() * 330, 380 + rnd() * 160, 7, COOL, 'opacity=".8"');
    s += R(600, 362, 120, 196, 'url(#hw-steelV)', ST(2)) + T(480, 680, V(c, 'Lenoir: thưa, không nén', 'Lenoir: loose, unsqueezed'), 40, { w: 700 });
    const r = A.cylCut(1380, 240, .85, Math.PI * 1.97, { arrows: false });
    s += r.svg + T(1380, 900 - 40, V(c, 'nay: dồn chặt ở đỉnh', 'today: packed at the top'), 40, { w: 700 });
    if (at(c, 5)) s += tag(1380, r.top + 20, 1460, 200, V(c, 'sát ngưỡng kích nổ', 'near the knock limit'), { op: fadeAt(c, 5) });
    return s;
  };
  S.strokes_loop = c => {
    let s = env('studio');
    const names = [V(c, 'nạp', 'intake'), V(c, 'nén', 'compression'), V(c, 'cháy', 'power'), V(c, 'xả', 'exhaust')];
    for (let i = 0; i < 4; i++) { const r = A.cylCut(330 + i * 420, 300, .55, i * Math.PI + Math.PI * .5, { arrows: false, jacket: false }); s += r.svg + T(330 + i * 420, 210, names[i], 44, { w: 800 }); if (i < 3) s += A.arrow(470 + i * 420, 500, 560 + i * 420, 500, INK, 5); }
    s += T(960, 880, V(c, 'bốn kỳ · hai vòng trục khuỷu', 'four strokes · two crank turns'), 46, { w: 700, op: fadeAt(c, 7) });
    return s;
  };

  // ---------- 12 · Cầu sang Why ----------
  S.part_zoom = c => {
    if (c.p.cam === 'wide') { let s = env('bay'); s += g(A.block4(0, 0, 1.3), 'translate(620 760)'); for (let i = 0; i < 6; i++) s += P(`M${700 + i * 90} ${420 - (c.tl * 40 + i * 30) % 80} q20 -30 0 -60 q-20 -30 0 -60`, 'none', ST(5, HOT) + ' opacity=".6"'); return s + A.why(1600, 930, 2.3, c.tl, { iris: 3 }); }
    let s = env('studio');
    const r = A.cylCut(700, 260, 1, c.tl * 2, { arrows: false });
    s += r.svg + Cc(1380, 460, 220, '#FFFFFF', ST(5)) + T(1380, 520, '?', 200, { w: 800 }) + L(820, 330, 1170, 400, INK, 3);
    return s;
  };
  S.report = c => {
    let s = env('studio');
    s += g(R(-230, -300, 460, 600, 'url(#v-paperDoc)', ST(3)) + [...Array(9)].map((_, i) => L(-180, -200 + i * 50, 180 - (i % 3) * 60, -200 + i * 50, '#8E897E', 5)).join('') + T(0, -240, V(c, 'BÁO CÁO ĐIỀU TRA', 'INVESTIGATION REPORT'), 30, { w: 800 }), 'translate(620 520) rotate(-3)');
    const mx = 700 + 60 * Math.sin(c.tl * .9); s += Cc(mx, 470, 110, 'url(#hw-glass)', ST(6, A.M.brassD)) + L(mx + 80, 550, mx + 190, 680, A.M.brassD, 22);
    if (at(c, 4)) s += T(1420, 360, V(c, 'Thứ gì hỏng trước?', 'What broke first?'), 50, { w: 800, op: fadeAt(c, 4) });
    if (at(c, 5)) s += T(1420, 460, V(c, 'Vì sao không ai phát hiện kịp?', 'Why did no one catch it?'), 40, { w: 700, op: fadeAt(c, 5) });
    if (c.p.date) s += g(R(1220, 600, 400, 120, '#FFFFFF', `rx="12" ${ST(3)}`) + T(1420, 680, V(c, 'ngày: ?', 'date: ?'), 56, { w: 800 }), '', fadeAt(c, 6));
    s += A.why(1660, 960, 2.0, c.tl, { armR: 'hold', iris: 4 });
    return s;
  };
  S.listen = c => {
    let s = env('street', c.tl, { scroll: 0 });
    s += A.car(260, 930, 1.15, {}) + A.how(1080, 940, 2.3, c.tl, { needle: .3 }) + A.why(1400, 940, 2.3, c.tl, { iris: 6.5 });
    const k = (c.tl * 1.2) % 1; for (let i = 1; i <= 3; i++) s += P(`M${900 + i * 30} ${640 - i * 30} a${40 + i * 20} ${40 + i * 20} 0 0 1 0 ${2 * (40 + i * 20)}`, 'none', ST(5, INK) + ` opacity="${(1 - k) * (1 - i * .2)}"`);
    s += T(980, 500, V(c, 'cốc… cốc…', 'knock… knock…'), 52, { w: 800 });
    return s;
  };
  root.SCENES = S;
})(window);
