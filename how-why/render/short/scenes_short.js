// Cảnh cho short two_four_stroke, khung dọc 1080×1920. Chuyển động lấy từ PHYS (tay quay – thanh truyền, Wiebe, đoạn nhiệt).
// Thang đo hình: lỗ xi lanh 300 px. Tỉ số nén vẽ 6:1 cho dễ nhìn (máy thật ~10:1), ghi rõ trên hình là "quay chậm".
(function (root) {
  const A = ART, { INK, HOT, COOL, GREY, R, Cc, P, L, T, g, ST, clamp, lerp } = A, M = A.M;
  const W = 1080, H = 1920, S = {};
  const fade = (x, a, b) => clamp((x - a) / (b - a));
  const bg = () => R(0, 0, W, H, '#EEF0F1') + `<rect width="${W}" height="${H}" fill="url(#v-studio)" opacity=".7"/>`;
  const sentT = c => c.sst; // giây từ đầu câu đang đọc
  const tagV = (px, py, tx, ty, text, op = 1, size = 34) => { // nhãn có đường dẫn; hộp chữ luôn nằm trong khung (40…1040)
    const bw = text.length * size * .56 + 24, right = tx > px;
    if (right) tx = Math.min(tx, 1040 - bw); else tx = Math.max(tx, 40 + bw);
    return g(L(px, py, tx, ty, INK, 2.5) + Cc(px, py, 6, INK) + R(right ? tx : tx - bw, ty - size * .9, bw, size * 1.35, '#FFFFFF', `rx="10" ${ST(2.5)}`) +
      T(tx + (right ? 12 : -12), ty + size * .18, text, size, { a: right ? 'start' : 'end', w: 600 }), '', op); };
  const header = (text, op = 1) => g(R(140, 120, 800, 120, '#FFFFFF', `rx="18" ${ST(3)}`) + T(540, 202, text, 58, { w: 800 }), '', op);
  const slow = () => T(540, 285, 'slowed way down', 30, { w: 600, c: GREY });

  // ---------- góc trục khuỷu theo lịch câu (build_short.py → TL.crank) ----------
  function crankAt(seg, t) {
    const L2 = TL.crank[seg]; let th = L2[0][2];
    for (const [t0, t1, a, b] of L2) { if (t >= t0) th = t >= t1 ? b : a + (b - a) * PHYS.trapezoid(t - t0, 1, t1 - t0, .2); }
    return th;
  }
  // chạy đều sau khi khởi động mượt (gia tốc không đổi trong 1 s): θ = θ0 + ½αt² rồi + ωt
  const spin = (th0, tt, w = 225, ramp = 1) => tt <= 0 ? th0 : tt < ramp ? th0 + .5 * (w / ramp) * tt * tt : th0 + .5 * w * ramp + w * (tt - ramp);

  // ---------- hình học chung ----------
  function geom(k, cx, head) {
    const bore = 300 * k, clear = 60 * k, rC = 150 * k, rod = 520 * k, ph = 110 * k, pin = 70 * k;
    const crankY = head + clear + pin + rod + rC;
    const pt = th => head + clear + PHYS.pistonDrop(th * Math.PI / 180, rC, rod);   // mép trên piston
    return { k, cx, head, bore, clear, rC, rod, ph, pin, crankY, pt, left: cx - bore / 2, right: cx + bore / 2, linerBot: head + clear + 2 * rC + ph };
  }
  function rotating(G, th) { // piston, tay biên, trục khuỷu (tay quay – thanh truyền thật)
    const { k, cx, ph, pin, crankY, rC } = G, a = th * Math.PI / 180, top = G.pt(th), py = top + pin;
    const cpx = cx + rC * Math.sin(a), cpy = crankY - rC * Math.cos(a);
    let s = Cc(cx, crankY, 175 * k, 'url(#v-ironH)', ST(3)) + P(`M${cx - 120 * k * Math.sin(a)} ${crankY + 120 * k * Math.cos(a)} m${-80 * k} 0 a${80 * k} ${80 * k} 0 1 0 ${160 * k} 0 a${80 * k} ${80 * k} 0 1 0 ${-160 * k} 0`, M.ironD, ST(2) + ' opacity=".55"');
    s += L(cx, py, cpx, cpy, M.steelD, 40 * k) + L(cx - 6 * k, py, cpx - 6 * k, cpy, M.steelL, 10 * k);
    s += R(G.left + 6 * k, top, G.bore - 12 * k, ph, 'url(#hw-steelV)', ST(2.5)) + [18, 34, 50].map(d => L(G.left + 6 * k, top + d * k, G.right - 6 * k, top + d * k, M.steelD, 2.5)).join('');
    s += Cc(cx, py, 16 * k, 'url(#hw-brassR)', ST(2)) + Cc(cpx, cpy, 24 * k, 'url(#hw-brassR)', ST(2)) + Cc(cx, crankY, 22 * k, M.ironD);
    return s;
  }
  function gasFill(x, y, w, h, kind, op) {
    if (h <= 1 || op <= 0) return '';
    const f = { mix: 'url(#v-mix)', hot: 'url(#v-hot)', exh: 'url(#v-exh)' }[kind];
    return R(x, y, w, h, f, `opacity="${clamp(op).toFixed(2)}"`);
  }
  function flame(cx, y, w, h, xb) { // mặt lửa lan từ bugi, r ∝ x_b^(1/3)
    const r = PHYS.flameRadius(xb, Math.hypot(w / 2, h) * 1.05), id = 'ff' + Math.round(cx) + Math.round(y);
    return `<clipPath id="${id}"><rect x="${cx - w / 2}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})">${Cc(cx, y, r, 'url(#v-hot)')}${Cc(cx, y, r, 'none', ST(5, '#FFE2B8') + ' opacity=".9"')}</g>`;
  }
  const spark = (x, y, k) => P(`M${x - 4 * k} ${y + 4 * k} l${-12 * k} ${20 * k} l${16 * k} ${-4 * k} l${-10 * k} ${22 * k}`, 'none', ST(5 * k, '#FFF1D6')) + Cc(x, y + 10 * k, 22 * k, 'url(#v-glow)');
  function flowArrow(x1, y1, x2, y2, c, op = 1, w = 7) { return op > 0 ? g(A.arrow(x1, y1, x2, y2, c, w), '', op) : ''; }


  // ---------- hạt khí (FLUID): mỗi hạt = một lượng khối lượng cố định ----------
  const PCOL = { mix: '#4E97C6', burn: HOT, burned: '#8A939B' };
  const dotP = (x, y, r, col, op = 1) => op > .02 ? Cc(x, y, r, col, `opacity="${clamp(op).toFixed(2)}"`) : '';
  function particles4(G, thDeg, N = 64) {
    const { k, cx, head, left, bore } = G, th = ((thDeg % 720) + 720) % 720, top = G.pt(thDeg), ch = Math.max(top - head, 6);
    const rnd = FLUID.rng(4242), P0 = [];
    const drop = a => PHYS.pistonDrop(a * Math.PI / 180, 1, 3.47);
    const tin = FLUID.arrivals(drop, 0, 180, N);                          // vào theo lưu lượng = tốc độ piston quét thể tích
    const tout = FLUID.arrivals(a => -drop(a), 540, 720, N);              // ra theo tốc độ piston đẩy
    const order = [...Array(N).keys()].map(i => [rnd(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    const xb = th >= 345 ? PHYS.wiebe(th, 345, 40) : 0, rf = PHYS.flameRadius(xb, Math.hypot(bore / 2, ch) * 1.05);
    const T = th < 540 && th >= 345 ? PHYS.adiabaticT(PHYS.cylVolume(th * Math.PI / 180, 6, 1, 3.47), 1, PHYS.cylVolume(0, 6, 1, 3.47), 1.35) : 0;
    let s = '';
    for (let i = 0; i < N; i++) {
      const u0 = .1 + .8 * rnd(), v0 = .1 + .8 * rnd(), side = rnd() * 2 - 1, ti = tin[i], to = tout[order[i]];
      if (th < ti) continue;
      const age = th - ti;
      // tia qua van nạp: đi xuống và lệch vào giữa, chậm dần, toả rộng ∝ √tuổi
      const vx = cx - 70 * k, vy = head + 10 * k;
      const jp = FLUID.jet(vx, vy, .35, .94, 9 * k, age, 22, 2.2 * k, side);
      const tb = FLUID.tumble(u0, v0, (1 - Math.exp(-age / 160)) * 5);       // xoáy cuộn tắt dần
      const bx = left + 8 + tb.u * (bore - 16), by = head + 6 + tb.v * (ch - 12);  // toạ độ chuẩn hoá ⇒ nén thì dồn lại
      const m = clamp(age / 45);
      let x = jp.x * (1 - m) + bx * m, y = Math.min(jp.y * (1 - m) + by * m, top - 6);
      let col = PCOL.mix, op = 1;
      if (th >= 345) { const burned = Math.hypot(x - cx, y - head) <= rf; if (burned) col = th < 540 ? (T > .55 ? PCOL.burn : PCOL.burned) : PCOL.burned; }
      if (th >= to) {   // ra qua van xả: tia đi lên theo ống xả rồi nhạt dần
        const a2 = th - to, ex = FLUID.jet(cx + 70 * k, head - 10 * k, .55, -.84, 10 * k, a2, 18, 2 * k, side);
        x = ex.x; y = ex.y; op = 1 - clamp(a2 / 60); col = PCOL.burned;
      }
      s += dotP(x, y, 7 * k, col, op);
    }
    return s;
  }
  function particles2(G, A, e, o = {}) {   // máy 2 kỳ: ba lứa hạt (đang trong cácte, đang trong xi lanh, đang ra)
    const { k, cx, head, left, right, bore } = G, N = 46, top = G.pt(A), ch = Math.max(top - head, 6);
    const drop = a => PHYS.pistonDrop(a * Math.PI / 180, 1, 3.47);
    const tin = FLUID.arrivals(a => -drop(a), 180, 360, N);
    const ttr = FLUID.arrivals(drop, TO, 180, N);
    const tex = FLUID.arrivals(a => a < TO ? .6 * (a - EO) / (TO - EO) : .6 + .4 * (a - TO) / (180 - TO), EO, 180, N);  // xả: phụt mạnh trước (áp cao), rồi bị quét
    const cyc = Math.floor(A / 360); let s = '';
    const cc = { x0: left - 20 * k, x1: right - 30 * k, y0: e.cTop + 30 * k, y1: G.crankY + 140 * k };
    for (let kk = cyc - 2; kk <= cyc; kk++) {
      const rnd = FLUID.rng(777 + ((kk % 7) + 7) % 7 * 13);
      const xb = PHYS.wiebe(A - 360 * (kk + 2), -12, 36), rf = PHYS.flameRadius(xb, Math.hypot(bore / 2, ch) * 1.05);
      for (let i = 0; i < N; i++) {
        const u0 = .1 + .8 * rnd(), v0 = .15 + .75 * rnd(), side = rnd() * 2 - 1, leak = rnd() < .18;
        const tI = 360 * kk + tin[i], tT = 360 * (kk + 1) + ttr[i], tB = 360 * (kk + 2), tE = 360 * (kk + 2) + tex[i];
        if (A < tI) continue;
        let x, y, col = PCOL.mix, op = 1;
        if (A < tT) {   // trong cácte: tia ngắn qua lưỡi gà rồi trôi, bị ép khi piston đi xuống
          const age = A - tI, jp = FLUID.jet(e.rx + 150 * k, e.ry, -1, 0, 8 * k, age, 20, 2 * k, side);
          const tb = FLUID.tumble(u0, v0, age / 90);
          const bx = cc.x0 + tb.u * (cc.x1 - cc.x0), by = cc.y0 + tb.v * (cc.y1 - cc.y0), m = clamp(age / 40);
          x = jp.x * (1 - m) + bx * m; y = jp.y * (1 - m) + by * m;
        } else {
          const age = A - tT, duct = clamp(age / 14), loop = clamp((age - 14) / 40);
          if (duct < 1) { x = left - 50 * k; y = lerp(e.cTop + 20 * k, (e.yTr + e.yBot) / 2, duct); }      // lên theo đường chuyển
          else {  // quét vòng (loop scavenging): lên dọc thành trái, vòng qua nắp, xuống phía cửa xả
            // vòng quét: vào ở chân thành trái, lên dọc thành trái, vòng qua nắp, xuống phía cửa xả (mỗi hạt một bán kính hơi khác)
            const ru = .38 + .08 * side, rv = .42 + .06 * side, phi = Math.PI + Math.PI * loop;
            const pu = .5 + ru * Math.cos(phi), pv = .58 + rv * Math.sin(phi) + .3 * (1 - clamp(loop * 4));
            const tb = FLUID.tumble(clamp(pu, .04, .96), clamp(pv, .04, .96), loop >= 1 ? (age - 54) / 160 : 0);
            x = left + 8 + tb.u * (bore - 16); y = Math.min(head + 6 + tb.v * (ch - 12), top - 6);
            if (leak && o.showLeak !== false && loop >= .85) {   // một phần hỗn hợp mới đi thẳng ra cửa xả khi cửa còn mở
              const a2 = age - 48; if (a2 > 0) { const ex = FLUID.jet(right, (e.yEx + e.yBot) / 2, .9, -.4, 10 * k, a2, 16, 2 * k, side); x = ex.x; y = ex.y; op = 1 - clamp(a2 / 50); col = o.leakCol || PCOL.mix; }
            }
          }
          if (leak && A > tT + 48 + 50) continue;
          if (A >= tB - 15 && Math.hypot(x - cx, y - head) <= rf) col = A - tB < EO ? PCOL.burn : PCOL.burned;
          if (A >= tB + EO) col = PCOL.burned;
          if (A >= tE) { const a2 = A - tE, ex = FLUID.jet(right, (e.yEx + e.yBot) / 2, .9, -.4, (tex[i] < TO ? 16 : 9) * k, a2, 16, 2 * k, side); x = ex.x; y = ex.y; op = 1 - clamp(a2 / 50); col = PCOL.burned; }
          if (A > tE + 50) continue;
        }
        s += dotP(x, y, 7 * k, col, op);
      }
    }
    return s;
  }
  // ---------- động cơ 4 kỳ ----------
  function engine4(G, thDeg, o = {}) {
    const th = ((thDeg % 720) + 720) % 720, { k, cx, head, left, right, bore } = G, top = G.pt(thDeg);
    let s = '';
    // thân máy, áo nước
    s += R(left - 70 * k, head - 10 * k, bore + 140 * k, G.linerBot - head + 10 * k, 'url(#hw-ironV)', ST(3));
    s += R(left - 50 * k, head + 20 * k, 24 * k, 250 * k, 'url(#v-cool)', 'opacity=".45"') + R(right + 26 * k, head + 20 * k, 24 * k, 250 * k, 'url(#v-cool)', 'opacity=".45"');
    s += R(left, head, bore, G.linerBot - head, 'url(#v-bore)', ST(2));
    // khí trong buồng (từ nắp tới mặt piston)
    const ch = top - head; let gas = '';
    const V = PHYS.cylVolume(th * Math.PI / 180, 6, 1, 3.47), Vt = PHYS.cylVolume(0, 6, 1, 3.47);
    if (th < 180) gas = gasFill(left + 3, head, bore - 6, ch, 'mix', .35 + .5 * th / 180);
    else if (th < 345) gas = gasFill(left + 3, head, bore - 6, ch, 'mix', .85 + .15 * (th - 180) / 165);
    else if (th < 390) { const xb = PHYS.wiebe(th, 345, 40); gas = gasFill(left + 3, head, bore - 6, ch, 'mix', 1 - xb) + flame(cx, head + 2, bore - 6, ch - 2, xb); }
    else if (th < 540) gas = gasFill(left + 3, head, bore - 6, ch, 'hot', .2 + .8 * PHYS.adiabaticT(V, 1, Vt, 1.35));
    else gas = gasFill(left + 3, head, bore - 6, ch, 'exh', .75 - .45 * (th - 540) / 180);
    s += `<g opacity=".35">${gas}</g>` + (o.particles === false ? '' : particles4(G, thDeg));
    // nắp máy, cửa nạp (trái) và cửa xả (phải), van đĩa theo cam: độ nâng = sin² trong khoảng mở
    const lift = (a, b) => th > a && th < b ? Math.pow(Math.sin(Math.PI * (th - a) / (b - a)), 2) : 0;
    const li = lift(0, 180), le = lift(540, 720), vmax = 34 * k;
    s += P(`M${left - 70 * k} ${head} V${head - 150 * k} H${right + 70 * k} V${head} H${right} H${left} Z`, 'url(#hw-iron)', ST(3));
    s += P(`M${cx - 70 * k} ${head} q-10 ${-60 * k} ${-130 * k} ${-110 * k} v${-34 * k} q${130 * k} ${40 * k} ${150 * k} ${144 * k} Z`, 'url(#v-bore)', ST(2));   // ống nạp
    s += P(`M${cx + 70 * k} ${head} q10 ${-60 * k} ${130 * k} ${-110 * k} v${-34 * k} q${-130 * k} ${40 * k} ${-150 * k} ${144 * k} Z`, 'url(#v-bore)', ST(2)); // ống xả
    const valve = (x, l) => L(x, head - 160 * k, x, head + l * vmax, M.steel, 12 * k) + P(`M${x - 46 * k} ${head + 4 * k + l * vmax} h${92 * k} l${-18 * k} ${-16 * k} h${-56 * k} Z`, 'url(#hw-steelV)', ST(2));
    s += valve(cx - 70 * k, li) + valve(cx + 70 * k, le);
    s += R(cx - 10 * k, head - 190 * k, 20 * k, 190 * k, '#E8E3D6', ST(2)) + R(cx - 16 * k, head - 210 * k, 32 * k, 26 * k, M.steel, ST(2));  // bugi
    if (th > 340 && th < 356) s += spark(cx, head, k);
    s += rotating(G, thDeg);
    // dòng khí
    if (o.arrows !== false) {
      s += flowArrow(cx - 220 * k, head - 120 * k, cx - 90 * k, head - 30 * k, COOL, li);
      s += flowArrow(cx + 90 * k, head - 30 * k, cx + 220 * k, head - 120 * k, GREY, le);
      if (th >= 390 && th < 520) s += flowArrow(right + 110 * k, top - 20 * k, right + 110 * k, top + 120 * k, HOT, 1, 9);
    }
    return s;
  }
  const stroke4 = th => { const t = ((th % 720) + 720) % 720; return t < 180 ? '1 · INTAKE' : t < 360 ? '2 · COMPRESSION' : t < 540 ? '3 · POWER' : '4 · EXHAUST'; };

  // ---------- động cơ 2 kỳ (nén cácte, cửa trên thành do piston che/mở) ----------
  const EO = 100, TO = 122;   // góc mở cửa xả / cửa chuyển sau ĐCT (ước lượng hình học điển hình, cửa xả mở trước)
  function engine2(G, thDeg, o = {}) {
    const th = ((thDeg % 360) + 360) % 360, { k, cx, head, left, right, bore } = G, top = G.pt(thDeg);
    const yEx = G.pt(EO), yTr = G.pt(TO), yBot = G.pt(180) + 6 * k;
    const exOpen = top > yEx, trOpen = top > yTr;
    const goingUp = th > 180;
    let s = '';
    // cácte bao quanh trục khuỷu
    const cTop = G.linerBot - 10 * k, cY = G.crankY;
    s += P(`M${left - 70 * k} ${cTop} V${cY + 120 * k} q0 ${110 * k} ${110 * k} ${110 * k} H${right - 40 * k} q${110 * k} 0 ${110 * k} ${-110 * k} V${cTop} Z`, 'url(#hw-ironV)', ST(3));
    s += P(`M${left - 40 * k} ${cTop} V${cY + 110 * k} q0 ${90 * k} ${90 * k} ${90 * k} H${right - 50 * k} q${90 * k} 0 ${90 * k} ${-90 * k} V${cTop} Z`, '#3A3F44', ST(2));
    // khí trong cácte: hút vào khi piston đi lên, bị ép khi đi xuống, đẩy lên khi cửa chuyển mở
    const ccFill = goingUp ? .25 + .6 * (th - 180) / 180 : trOpen ? .85 - .6 * clamp((th - TO) / (180 - TO)) : .85;
    s += P(`M${left - 40 * k} ${cTop} V${cY + 110 * k} q0 ${90 * k} ${90 * k} ${90 * k} H${right - 50 * k} q${90 * k} 0 ${90 * k} ${-90 * k} V${cTop} Z`, 'url(#v-mix)', `opacity="${(ccFill * .35).toFixed(2)}"`);
    // lưỡi gà cửa nạp bên phải cácte: mở khi piston đi lên (áp suất cácte thấp hơn ngoài trời)
    const reed = goingUp ? Math.sin(Math.PI * (th - 180) / 180) : 0;
    const rx = right + 40 * k, ry = cY - 40 * k;
    s += R(rx, ry - 50 * k, 150 * k, 100 * k, 'url(#v-bore)', ST(2)) + L(rx, ry - 40 * k, rx + 10 * k + 40 * k * reed, ry + 40 * k, M.steelD, 6 * k);
    // thân xi lanh, đường chuyển bên trái
    s += R(left - 70 * k, head - 10 * k, bore + 140 * k, G.linerBot - head, 'url(#hw-ironV)', ST(3));
    s += P(`M${left - 18 * k} ${yTr} H${left - 50 * k} V${cTop + 30 * k}`, 'none', ST(26 * k, '#3A3F44')) + P(`M${left - 18 * k} ${yTr} H${left - 50 * k} V${cTop + 30 * k}`, 'none', `stroke="url(#v-mix)" stroke-width="${18 * k}" opacity="${trOpen ? .9 : ccFill * .6}"`);
    s += R(left, head, bore, G.linerBot - head, 'url(#v-bore)', ST(2));
    // cửa (khe trên thành): xả bên phải, chuyển bên trái
    s += R(right - 4 * k, yEx, 80 * k, yBot - yEx, '#2A2E32', ST(2)) + R(left - 22 * k, yTr, 26 * k, yBot - yTr, '#2A2E32', ST(2));
    s += P(`M${right + 76 * k} ${yEx} q${60 * k} 0 ${90 * k} ${-60 * k} v${-90 * k} h${40 * k} v${100 * k} q${-20 * k} ${110 * k} ${-130 * k} ${120 * k + (yBot - yEx) - 60 * k} Z`, 'url(#hw-iron)', ST(2.5));   // ống xả
    // khí phía trên piston (lớp nền mờ; hạt khí vẽ riêng)
    const ch = top - head; const g0 = s.length;
    if (th < 25 || th > 345) {
      const u = th > 345 ? th - 360 : th, xb = PHYS.wiebe(u, -12, 36);
      s += gasFill(left + 3, head, bore - 6, ch, 'mix', 1 - xb) + flame(cx, head + 2, bore - 6, ch - 2, xb);
    } else if (th < EO) s += gasFill(left + 3, head, bore - 6, ch, 'hot', .3 + .7 * PHYS.adiabaticT(1 + PHYS.pistonDrop(th * Math.PI / 180, 1, 3.47), 1, 1, 1.35));
    else if (th <= 360 - EO) {
      const sc = trOpen ? clamp((th - TO) / (180 - TO)) : th > 180 ? 1 : 0;           // phần khí mới đã vào
      s += gasFill(left + 3, head, bore - 6, ch, 'exh', .6 * (1 - sc)) + gasFill(left + 3, top - ch * sc, bore - 6, ch * sc, 'mix', .8);
    } else s += gasFill(left + 3, head, bore - 6, ch, 'mix', .8 + .2 * (th - (360 - EO)) / (EO - 15));
    s = s.slice(0, g0) + `<g opacity=".3">${s.slice(g0)}</g>`;
    if (o.particles !== false) s += particles2(G, thDeg, { yEx, yTr, yBot, cTop, rx, ry }, { showLeak: true, leakCol: o.leakCol });
    // nắp máy + bugi (không có van)
    s += P(`M${left - 70 * k} ${head} V${head - 120 * k} H${right + 70 * k} V${head} H${right} q${-150 * k} ${-40 * k} ${-bore} 0 Z`, 'url(#hw-iron)', ST(3));
    s += R(cx - 10 * k, head - 170 * k, 20 * k, 160 * k, '#E8E3D6', ST(2)) + R(cx - 16 * k, head - 190 * k, 32 * k, 26 * k, M.steel, ST(2));
    if (th > 345 && th < 356) s += spark(cx, head - 8 * k, k);
    s += rotating(G, thDeg);
    // dòng khí
    if (o.arrows !== false) {
      const blow = exOpen && !goingUp ? 1 : exOpen ? .5 : 0;
      s += flowArrow(right + 10 * k, (yEx + yBot) / 2, right + 150 * k, (yEx + yBot) / 2 - 60 * k, GREY, blow);
      s += flowArrow(left - 50 * k, cTop + 10 * k, left - 50 * k, yTr + 30 * k, COOL, trOpen ? 1 : 0) + flowArrow(left + 10 * k, yTr + 20 * k, cx, yTr - 120 * k, COOL, trOpen ? 1 : 0);
      s += flowArrow(rx + 220 * k, ry, rx + 40 * k, ry, COOL, reed);
      // (hạt hỗn hợp mới lọt ra cửa xả đã do particles2 vẽ: luôn xảy ra khi cửa chuyển và cửa xả cùng mở)
    }
    return { svg: s, exOpen, trOpen, goingUp, yEx, yTr, yBot, top, cTop, rx, ry };
  }
  const phase2 = th => { const t = ((th % 360) + 360) % 360; return t > 180 ? 'UP · squeeze + suck in' : 'DOWN · power + swap'; };

  // ---------- bộ phận phụ ----------
  function dial(x, y, r, th, period, label, fires) {
    const a = (th % period) / period * 2 * Math.PI - Math.PI / 2;
    let s = Cc(x, y, r, '#FFFFFF', ST(4));
    for (let i = 0; i < period / 180; i++) { const b = -Math.PI / 2 + i * Math.PI * 2 / (period / 180); s += L(x, y, x + r * Math.cos(b), y + r * Math.sin(b), '#C9CED2', 2); }
    for (const f of fires) { const b = -Math.PI / 2 + f / period * 2 * Math.PI; s += Cc(x + (r - 16) * Math.cos(b), y + (r - 16) * Math.sin(b), 10, HOT); }
    s += L(x, y, x + (r - 10) * Math.cos(a), y + (r - 10) * Math.sin(a), INK, 7) + Cc(x, y, 9, INK);
    return s + T(x, y + r + 46, label, 34, { w: 700 });
  }
  function chainsaw(x, y, s, t) { // thân máy + lam xích; mắt xích chạy theo tốc độ (dịch đều)
    let o = P(`M0 0 h180 q30 0 30 30 v90 q0 30 -30 30 h-180 q-30 0 -30 -30 v-90 q0 -30 30 -30 Z`, '#9AA0A6', ST(3)) + P('M-30 20 q-70 0 -70 60 q0 50 60 50', 'none', ST(14, '#3A3E42'));
    o += P('M200 50 h420 q40 0 40 30 q0 30 -40 30 h-420 Z', 'url(#hw-steelV)', ST(3));
    const off = (t * 300) % 36;
    for (let xx = 200 + off; xx < 620; xx += 36) o += P(`M${xx} 48 l10 -10 l10 10 Z`, '#3A3E42') + P(`M${xx} 112 l10 10 l10 -10 Z`, '#3A3E42');
    o += R(40, 30, 110, 60, '#7E858C', 'rx="10"') + R(60, 44, 70, 32, 'url(#v-bore)', 'rx="6"');
    return g(o, `translate(${x} ${y}) scale(${s})`);
  }
  function jobs(x, y, n, labels, sz = 1) {
    return labels.map((t2, i) => g(R(x, y + i * 100 * sz, 380 * sz, 80 * sz, '#FFFFFF', `rx="16" ${ST(3)}`) + T(x + 190 * sz, y + i * 100 * sz + 54 * sz, t2, 44 * sz, { w: 700, c: i === 2 ? HOT : i === 0 ? COOL : INK }), '', clamp(n - i))).join('');
  }
  const JOBS = ['suck in', 'squeeze', 'burn', 'blow out'];

  // ---------- 1 · Hook ----------
  S.intro_machines = c => {
    let s = bg();
    s += chainsaw(160, 330, 1.05, c.tl) + T(540, 280, 'chainsaw', 44, { w: 700 });
    s += A.car(150, 1150, 1.35, { dist: c.tl * 260 }) + T(540, 880, 'car', 44, { w: 700 });
    const G1 = geom(.32, 900, 520), G2 = geom(.32, 900, 1020);   // vòng phóng to piston
    for (const [G, th] of [[G1, c.tl * 360], [G2, c.tl * 180]]) s += g(Cc(G.cx, G.head + 120, 150, '#FFFFFF', ST(4)) + engine4(G, th, { arrows: false }), '', .95);
    s += A.how(540, 1470, 1.3, c.tl, { needle: .3 });
    return s;
  };
  S.four_jobs = c => {
    let s = bg();
    const n = c.si === 1 ? 4 * clamp((c.sst - .5) / Math.max(c.d - 1.4, 1)) + .2 : 4;
    s += T(540, 300, 'Every engine repeats', 52, { w: 700 }) + T(540, 370, 'four jobs', 52, { w: 800 });
    s += jobs(350, 470, n, JOBS);
    const G = geom(.55, 540, 1030); s += g(engine4(G, c.tl * 150, { arrows: false }), '', .9);
    return s;
  };
  S.split_bars = c => {
    let s = bg();
    const x0 = 90, wAll = 900, y4 = 360, y2 = 700, sweep = (c.tl * .5) % 1;
    s += T(540, 300, '4-stroke', 56, { w: 800 }) + T(540, 640, '2-stroke', 56, { w: 800 });
    for (let i = 0; i < 4; i++) { const on = Math.floor(sweep * 4) === i; s += R(x0 + i * wAll / 4, y4, wAll / 4 - 12, 160, on ? '#FFF3EA' : '#FFFFFF', `rx="14" ${ST(on ? 5 : 3)}`) + T(x0 + i * wAll / 4 + wAll / 8 - 6, y4 + 96, JOBS[i], 38, { w: 700 }); }
    for (let i = 0; i < 2; i++) { const on = Math.floor(sweep * 2) === i; s += R(x0 + i * wAll / 2, y2, wAll / 2 - 12, 160, on ? '#FFF3EA' : '#FFFFFF', `rx="14" ${ST(on ? 5 : 3)}`) + T(x0 + i * wAll / 2 + wAll / 4 - 6, y2 + 70, i ? 'burn' : 'squeeze', 38, { w: 700 }) + T(x0 + i * wAll / 2 + wAll / 4 - 6, y2 + 122, i ? '+ blow out' : '+ suck in', 34, { w: 600, c: GREY }); }
    s += T(540, y4 + 210, '4 strokes = 2 crank turns', 34, { c: GREY, w: 600 }) + T(540, y2 + 210, '2 strokes = 1 crank turn', 34, { c: GREY, w: 600 });
    s += g(T(540, 1220, '?', 300, { w: 800 }), '', fade(c.ts, c.d - 3.2, c.d - 2.2));
    return s;
  };

  // ---------- 2 · Bốn kỳ ----------
  S.car_to_cyl4 = c => {
    let s = bg(); const z = fade(c.ts, 1.2, 3.2);
    s += g(A.car(150, 700, 1.35, {}), '', 1 - z);
    const G = geom(.95, 540, 520), th = 0;
    s += g(engine4(G, th, { arrows: false }), `translate(540 860) scale(${lerp(.35, 1, z)}) translate(-540 -860)`, z);
    if (c.si >= 1) { const o = clamp(c.sst / .6); s += tagV(G.cx - 70 * G.k, G.head - 100 * G.k, 140, 300, 'intake valve', o) + tagV(G.cx + 70 * G.k, G.head - 100 * G.k, 940, 300, 'exhaust valve', o) + tagV(G.cx, G.head - 200 * G.k, 820, 170, 'spark plug', o); }
    if (c.si === 0 && z > .9) s += tagV(G.cx, G.pt(0) + 50, 900, 820, 'piston', fade(c.ts, 3.2, 3.8)) + tagV(G.cx, G.crankY, 900, 1150, 'crankshaft', fade(c.ts, 3.6, 4.2));
    return s;
  };
  S.cyl4 = c => {
    let s = bg(); const th = crankAt('four_stroke', c.t), G = geom(.95, 540, 520);
    s += engine4(G, th) + header(stroke4(th)) + slow();
    s += dial(190, 400, 100, th, 720, '', [360]);
    const tt = ((th % 720) + 720) % 720;
    if (tt < 180) s += tagV(G.cx - 150 * G.k, G.head - 90 * G.k, 60, 600, 'air + fuel in', 1, 38);
    else if (tt < 340) s += tagV(G.cx - 70 * G.k, G.head + 10, 60, 600, 'both valves shut', 1, 38);
    else if (tt < 540) s += tagV(G.right + 20, G.pt(th) + 40, 1040, 1000, 'the only push', fade(tt, 380, 400), 38);
    else s += tagV(G.cx + 150 * G.k, G.head - 90 * G.k, 1040, 300, 'burned gas out', 1, 38);
    return s;
  };
  S.cyl4_dial = c => {
    let s = bg(); const th = spin(720, c.tl, 225), G = geom(.95, 540, 520); // cùng khung với cảnh trước để nối liền
    s += engine4(G, th, { arrows: false });
    const turns = (th - 720) / 360, fires = Math.floor((th - 720 + 360 - 360) / 720) + (th - 720 >= 0 ? (th % 720 >= 360 || th - 720 >= 720 ? 0 : 0) : 0);
    s += dial(190, 400, 100, th, 720, `${turns.toFixed(1)} turns`, [360]);
    const n = Math.floor((th - 720 + 360) / 720);
    s += g(T(190, 610, `fires: ${Math.max(0, n)}`, 46, { w: 800, c: HOT }) + T(190, 660, 'every 2 turns', 32, { w: 700 }), '', fade(c.ts, .5, 1));
    return s;
  };

  // ---------- 3 · Hai kỳ ----------
  S.tools_to_cyl2 = c => {
    let s = bg(); const z = fade(c.ts, 3.5, 5.5);
    const icons = chainsaw(120, 330, .55, c.tl) + A.scooter(420, 760, 1.6, { dist: c.tl * 120 }) + g(R(0, 0, 90, 120, '#9AA0A6', `rx="12" ${ST(3)}`) + R(36, 120, 18, 260, 'url(#hw-steelV)', ST(2)) + P('M10 380 h70 l-20 30 h-30 Z', M.steelD), 'translate(820 300)');
    s += g(icons + T(540, 240, 'chainsaws · scooters · outboards', 40, { w: 700 }), '', 1 - z);
    const G = geom(.85, 470, 560), th = crankAt('two_stroke', c.t);
    const e = engine2(G, th, { arrows: false });
    s += g(e.svg, `translate(470 900) scale(${lerp(.4, 1, z)}) translate(-470 -900)`, z);
    if (z > .9) {
      if (c.si >= 1) s += g(A.arrow(470, G.head - 330, 470, G.head - 220, HOT, 6) + T(470, G.head - 350, 'no valves', 44, { w: 800, c: HOT }), '', clamp(c.si > 1 ? 1 : c.sst / .5));
      if (c.si >= 2) { const o = c.si > 2 ? 1 : clamp(c.sst / .6); s += tagV(G.right + 40, (e.yEx + e.yBot) / 2, 960, e.yEx - 200, 'exhaust port', o) + tagV(G.left - 20, (e.yTr + e.yBot) / 2, 110, e.yTr - 240, 'transfer port', o); }
      if (c.si >= 3) s += tagV(G.cx, G.crankY + 120, 120, 1360, 'crankcase (sealed)', clamp(c.si > 3 ? 1 : c.sst / .6));
    }
    return s;
  };
  S.cyl2 = c => {
    let s = bg(); const th = crankAt('two_stroke', c.t), G = geom(.85, 470, 560);
    const e = engine2(G, th); s += e.svg + header(phase2(th)) + slow();
    s += dial(150, 400, 90, th, 360, '', [0]);
    const tt = ((th % 360) + 360) % 360;
    if (tt > 180 || tt < 5) { s += tagV(G.cx, G.head + 25, 980, 600, 'squeeze', 1, 38) + tagV(e.rx + 60, e.ry, 960, 1360, 'suck in below', 1, 38); }
    else {
      if (!e.exOpen) s += tagV(G.right, e.top + 20, 980, 600, 'push', 1, 38);
      if (e.exOpen) s += tagV(G.right + 60, (e.yEx + e.yBot) / 2, 980, 600, '① exhaust opens', 1, 38);
      if (e.trOpen) s += tagV(G.left - 40, e.yTr + 40, 120, 1360, '② fresh charge in', 1, 38);
    }
    return s;
  };
  S.cyl2_dial = c => {
    let s = bg(); const th = spin(540, c.tl, 225), G = geom(.85, 470, 560); // cùng khung với cảnh trước
    s += engine2(G, th, { arrows: false }).svg;
    const n = Math.floor((th - 540 + 180) / 360);
    s += dial(150, 400, 90, th, 360, `${((th - 540) / 360).toFixed(1)} turns`, [0]);
    s += g(T(150, 600, `fires: ${Math.max(0, n)}`, 46, { w: 800, c: HOT }) + T(150, 650, 'every turn', 32, { w: 700 }), '', fade(c.ts, .4, .9));
    return s;
  };

  // ---------- 4 · So sánh ----------
  S.both_run = c => {
    let s = bg(); const th = spin(0, c.tl, 200, 1.2);
    const G4 = geom(.42, 300, 360), G2 = geom(.42, 780, 380);
    s += T(300, 230, '4-stroke', 46, { w: 800 }) + T(780, 230, '2-stroke', 46, { w: 800 });
    s += engine4(G4, th, { arrows: false }) + engine2(G2, th + 180, { arrows: false }).svg;
    const f4 = Math.floor((th + 360 + 15) / 720), f2 = Math.floor((th + 180 + 15) / 360);
    s += T(300, 1010, `fires: ${f4}`, 50, { w: 800, c: HOT }) + T(780, 1010, `fires: ${f2}`, 50, { w: 800, c: HOT });
    s += T(540, 1110, `${(th / 360).toFixed(1)} crank turns`, 40, { w: 700 });
    if (c.si >= 1) s += g(chainsaw(300, 1180, .55, c.tl) + T(540, 1330, 'light and strong for its size', 38, { w: 700 }), '', clamp(c.sst / .6));
    return s;
  };
  S.cyl2_cost = c => {
    let s = bg(); const th = spin(110, c.tl, 70, .8), G = geom(.85, 470, 560);
    const e = engine2(G, th, { leak: c.si >= 3, t: c.tl }); s += e.svg;
    s += header('the cost', 1);
    if (c.si >= 3) s += tagV(G.right + 120, (e.yEx + e.yBot) / 2 - 30, 980, e.yEx - 260, 'fresh fuel slips out', clamp(c.si > 3 ? 1 : c.sst / .5), 36);
    if (c.si >= 4) { const o = clamp(c.si > 4 ? 1 : c.sst / .6); s += g(R(790, 1150, 180, 230, 'url(#v-iron)', `rx="20" ${ST(3)}`) + P('M880 1060 q-20 40 0 60 q20 -20 0 -60 Z', '#B8962E', ST(2)) + T(880, 1420, 'fuel + oil', 36, { w: 700 }), '', o); }
    if (c.si >= 5) { const o = clamp(c.si > 5 ? 1 : c.sst / .6); const rnd = FLUID.rng(99);
      for (let i = 0; i < 40; i++) { const born = i * .12, age = ((c.tl - born) % 4.8 + 4.8) % 4.8, r = rnd() * 2 - 1;   // khói nóng nổi lên, toả ∝ √tuổi, nhạt dần
        const pl = FLUID.plume(G.right + 190 * G.k, e.yEx - 140 * G.k, age, r, { rise: 70, drift: 18, D: 260, size0: 14, fade: .9 });
        s += Cc(pl.x, pl.y, pl.size, '#9FB0C4', `opacity="${(o * .5 * pl.op).toFixed(2)}"`); } s += T(800, e.yEx - 330, 'blue smoke', 44, { w: 800, c: '#5E6E80', op: o }); }
    return s;
  };
  S.outro = c => {
    let s = bg();
    s += T(540, 300, '4-stroke · cars', 52, { w: 800 }) + A.car(130, 640, 1.2, { dist: c.tl * 200 });
    s += T(540, 800, '2-stroke · small tools', 52, { w: 800 }) + chainsaw(200, 860, .75, c.tl);
    if (c.si >= 1) { const o = clamp(c.sst / .6);
      s += g(JOBS.map((t2, i) => R(60 + i * 245, 1120, 225, 90, '#FFFFFF', `rx="16" ${ST(3)}`) + T(172 + i * 245, 1180, t2, 40, { w: 700, c: i === 2 ? HOT : i === 0 ? COOL : INK })).join('') +
        T(540, 1310, 'in 4 strokes, or in 2', 50, { w: 800 }), '', o); }
    s += A.how(950, 1050, 1.4, c.tl, { needle: .3 });
    return s;
  };
  root.SCENES = S;
})(window);
