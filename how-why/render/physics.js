// physics.js · Khung vật lý cho hoạt hình kỹ thuật (dùng chung mọi kênh).
// Mọi chuyển động trong cảnh phải lấy từ các hàm ở đây, không tự "ước chừng" bằng sin/lerp.
// Đơn vị: tuỳ cảnh (px hoặc m), góc bằng radian, thời gian bằng giây. Công thức và nguồn: physics.md.
(function (root) {
  const TAU = 2 * Math.PI;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

  // ---------- 1. Chuyển động thẳng ----------
  // Gia tốc không đổi: s = s0 + v0·t + ½·a·t², v = v0 + a·t
  function constAccel(t, s0 = 0, v0 = 0, a = 0) { return { s: s0 + v0 * t + 0.5 * a * t * t, v: v0 + a * t }; }
  // Hồ sơ tốc độ nhiều đoạn [{dur, a}] bắt đầu từ v0: trả quãng đường s(t) và v(t) liên tục.
  function profile(t, v0, phases) {
    let s = 0, v = v0, tt = t;
    for (const p of phases) {
      const d = Math.min(tt, p.dur); s += v * d + 0.5 * p.a * d * d; v += p.a * d; tt -= d;
      if (tt <= 0) return { s, v };
    }
    return { s: s + v * tt, v };
  }
  // Tăng tốc rồi giảm tốc đều để đi hết quãng D trong thời gian T (hình thang tốc độ, đoạn tăng/giảm = f·T).
  function trapezoid(t, D, T, f = 0.25) {
    const vmax = D / (T * (1 - f)), a = vmax / (f * T); t = clamp(t, 0, T);
    if (t < f * T) return 0.5 * a * t * t;
    if (t < (1 - f) * T) return 0.5 * a * (f * T) ** 2 + vmax * (t - f * T);
    const td = T - t; return D - 0.5 * a * td * td;
  }

  // ---------- 2. Lăn không trượt ----------
  // Bánh xe bán kính r đi được quãng s thì quay φ = s / r (rad). Dấu: đi sang phải (+x) → quay cùng chiều kim đồng hồ trên màn hình (y hướng xuống).
  const rollAngle = (s, r) => s / r;

  // ---------- 3. Cơ cấu tay quay – thanh truyền (piston) ----------
  // θ đo từ ĐCT. x = r·cosθ + √(l² − r²sin²θ) (khoảng tâm trục khuỷu → chốt piston)
  // v/ω = −r·sinθ − r²sinθcosθ/√(l² − r²sin²θ);  góc tay biên β = asin(r·sinθ / l)
  function sliderCrank(theta, r, l) {
    const s = Math.sin(theta), c = Math.cos(theta), q = Math.sqrt(l * l - r * r * s * s);
    return { x: r * c + q, vPerOmega: -r * s - (r * r * s * c) / q, rodAngle: Math.asin(r * s / l),
             pin: { x: r * s, y: -r * c } }; // chốt khuỷu, gốc tại tâm trục, trục piston hướng lên
  }
  // Hành trình từ ĐCT (dương = đi xuống): s = r + l − x
  const pistonDrop = (theta, r, l) => r + l - sliderCrank(theta, r, l).x;

  // ---------- 4. Xe: mô hình xe đạp động học (kinematic bicycle) ----------
  // ẋ = v·cosψ, ẏ = v·sinψ, ψ̇ = v·tanδ / L ⇒ bán kính quay R = L / tanδ.
  // Đường đi gồm các đoạn thẳng và cung tròn; pose(s) trả vị trí điểm giữa cầu sau và hướng ψ tại quãng s.
  // segs: [{line: len}] hoặc [{arc: R, turn: ±rad}] (turn > 0 = quay ngược chiều kim đồng hồ trên toạ độ toán; trên màn hình y-xuống thì đảo dấu).
  function makePath(x0, y0, psi0, segs) {
    const nodes = []; let x = x0, y = y0, psi = psi0, s = 0;
    for (const g of segs) {
      const len = g.line != null ? g.line : Math.abs(g.arc * g.turn);
      nodes.push({ s0: s, x, y, psi, g, len });
      if (g.line != null) { x += len * Math.cos(psi); y += len * Math.sin(psi); }
      else { const sg = Math.sign(g.turn), cx = x - sg * g.arc * Math.sin(psi), cy = y + sg * g.arc * Math.cos(psi); psi += g.turn; x = cx + sg * g.arc * Math.sin(psi); y = cy - sg * g.arc * Math.cos(psi); }
      s += len;
    }
    const total = s;
    function pose(sq) {
      sq = clamp(sq, 0, total);
      let n = nodes[nodes.length - 1]; for (const k of nodes) if (sq >= k.s0) n = k;
      const d = Math.min(sq - n.s0, n.len), g = n.g;
      if (g.line != null) return { x: n.x + d * Math.cos(n.psi), y: n.y + d * Math.sin(n.psi), psi: n.psi, steer: 0 };
      const sg = Math.sign(g.turn), cx = n.x - sg * g.arc * Math.sin(n.psi), cy = n.y + sg * g.arc * Math.cos(n.psi), p = n.psi + sg * d / g.arc;
      return { x: cx + sg * g.arc * Math.sin(p), y: cy - sg * g.arc * Math.cos(p), psi: p, R: g.arc, dir: sg };
    }
    return { pose, total, segs };
  }
  // Góc lái bánh trước cần cho bán kính R với chiều dài cơ sở L: δ = atan(L / R)
  const steerFor = (R, L) => Math.atan(L / R);

  // ---------- 5. Quay đều, bánh đà ----------
  const rpmToRad = rpm => rpm * TAU / 60;            // ω (rad/s)
  const crankAngle = (t, rpm, th0 = 0) => th0 + rpmToRad(rpm) * t;

  // ---------- 6. Phản hồi bậc hai (kim đồng hồ, vật nhẹ dừng lại) ----------
  // Lò xo – giảm chấn tới hạn: x(t) = x1 + (x0 − x1)(1 + ωt)e^(−ωt). Không vọt lố, dừng mượt.
  function settle(t, x0, x1, omega = 6) { if (t <= 0) return x0; return x1 + (x0 - x1) * (1 + omega * t) * Math.exp(-omega * t); }
  // Dao động tắt dần dưới tới hạn (kim rung nhẹ rồi đứng): ζ < 1
  function underdamped(t, x0, x1, omega = 9, zeta = 0.35) {
    if (t <= 0) return x0; const wd = omega * Math.sqrt(1 - zeta * zeta);
    return x1 + (x0 - x1) * Math.exp(-zeta * omega * t) * (Math.cos(wd * t) + zeta / Math.sqrt(1 - zeta * zeta) * Math.sin(wd * t));
  }
  // Quá trình bậc một (nhiệt độ, mực chất lỏng): x(t) = x1 + (x0 − x1)e^(−t/τ)
  const firstOrder = (t, x0, x1, tau) => t <= 0 ? x0 : x1 + (x0 - x1) * Math.exp(-t / tau);

  // ---------- 7. Rơi tự do, ném lên, piston tự do ----------
  // Ném lên với v0, giảm tốc a_up (trọng lực + chênh áp): đỉnh h = v0²/(2a_up) tại t = v0/a_up.
  // Rơi về với gia tốc a_dn (trọng lực + áp suất khí quyển trừ tải): t_dn = √(2h/a_dn).
  function freePiston(t, v0, aUp, aDn, dwell = 0) {
    const tUp = v0 / aUp, h = v0 * v0 / (2 * aUp), tDn = Math.sqrt(2 * h / aDn), T = tUp + tDn + dwell;
    const u = ((t % T) + T) % T;
    if (u < tUp) return { y: v0 * u - 0.5 * aUp * u * u, v: v0 - aUp * u, phase: 'up', T, h };
    if (u < tUp + tDn) { const w = u - tUp; return { y: h - 0.5 * aDn * w * w, v: -aDn * w, phase: 'down', T, h }; }
    return { y: 0, v: 0, phase: 'rest', T, h };
  }
  // Con lắc đơn biên độ nhỏ: θ(t) = θ0·cos(√(g/L)·t)
  const pendulum = (t, th0, Lm, g = 9.81) => th0 * Math.cos(Math.sqrt(g / Lm) * t);

  // ---------- 8. Nhiệt động học khí lý tưởng ----------
  // Đoạn nhiệt (nén/giãn nhanh): p·V^γ = hằng ⇒ p = p1·(V1/V)^γ ; T = T1·(V1/V)^(γ−1)
  const adiabaticP = (V, p1, V1, g = 1.35) => p1 * Math.pow(V1 / V, g);
  const adiabaticT = (V, T1, V1, g = 1.35) => T1 * Math.pow(V1 / V, g - 1);
  // Hiệu suất lý tưởng chu trình Otto: η = 1 − 1 / r^(γ−1)
  const ottoEff = (r, g = 1.4) => 1 - 1 / Math.pow(r, g - 1);
  // Thể tích xi lanh theo góc khuỷu: V(θ) = Vc + A·(r + l − x(θ)), Vc = Vd/(rc − 1)
  function cylVolume(theta, rc, r, l) { const Vd = 2 * r, Vc = Vd / (rc - 1); return Vc + pistonDrop(theta, r, l); }
  // Đường p–V của chu trình Otto lý tưởng (n điểm mỗi đoạn). Trả mảng [{V,p,phase}] chuẩn hoá V1 = 1, p1 = 1.
  function ottoLoop(rc, pr = 4, g = 1.35, n = 40) {
    const V1 = 1, V2 = 1 / rc, pts = [];
    for (let i = 0; i <= n; i++) { const V = V1 - (V1 - V2) * i / n; pts.push({ V, p: adiabaticP(V, 1, V1, g), phase: 'compress' }); }
    const p3 = adiabaticP(V2, 1, V1, g) * pr;
    for (let i = 0; i <= n; i++) { const V = V2 + (V1 - V2) * i / n; pts.push({ V, p: adiabaticP(V, p3, V2, g), phase: 'expand' }); }
    return pts;
  }
  // Lenoir (không nén): hút ở áp suất khí quyển tới nửa hành trình (V = 0,5), cháy đẳng tích, giãn tới V1.
  function lenoirLoop(pr = 4, g = 1.35, n = 40, Vign = 0.5) {
    const pts = [{ V: 0.08, p: 1, phase: 'intake' }, { V: Vign, p: 1, phase: 'intake' }];
    for (let i = 0; i <= n; i++) { const V = Vign + (1 - Vign) * i / n; pts.push({ V, p: Math.max(adiabaticP(V, pr, Vign, g), 0.0), phase: 'expand' }); }
    pts.push({ V: 1, p: 1, phase: 'exhaust' }); // mở xả: áp suất tụt về 1 atm, rồi đẩy khí ra ở 1 atm
    return pts;
  }

  // ---------- 9. Cháy trong xi lanh ----------
  // Hàm Wiebe: phần nhiên liệu đã cháy x_b(θ) = 1 − exp(−a·((θ−θ0)/Δθ)^(m+1)), a ≈ 5, m ≈ 2.
  function wiebe(theta, th0, dth, a = 5, m = 2) { if (theta <= th0) return 0; const u = (theta - th0) / dth; return 1 - Math.exp(-a * Math.pow(u, m + 1)); }
  // Bán kính mặt lửa (xấp xỉ cầu từ bugi, thể tích đã cháy ∝ r³): r = R·x_b^(1/3)
  const flameRadius = (xb, Rmax) => Rmax * Math.cbrt(clamp(xb));
  // Thời gian cháy theo góc: Δt = Δθ(độ) / (6·rpm)  (3000 vòng/phút, 40° ⇒ ≈ 2,2 ms)
  const burnTime = (dthDeg, rpm) => dthDeg / (6 * rpm);
  // Sóng áp suất kích nổ: lan với tốc độ âm thanh trong khí nóng c = √(γRT) (~ 900 m/s ở 2000 K)
  const soundSpeed = (T, g = 1.3, Rgas = 287) => Math.sqrt(g * Rgas * T);

  // ---------- 10. Chất lỏng chảy trong ống ----------
  // Lưu lượng không đổi Q = A·v ⇒ ống hẹp chảy nhanh hơn: v2 = v1·A1/A2. Vạch chảy dịch đi s = v·t.
  const flowSpeed = (v1, A1, A2) => v1 * A1 / A2;

  root.PHYS = { TAU, clamp, constAccel, profile, trapezoid, rollAngle, sliderCrank, pistonDrop, makePath, steerFor, rpmToRad, crankAngle,
    settle, underdamped, firstOrder, freePiston, pendulum, adiabaticP, adiabaticT, ottoEff, cylVolume, ottoLoop, lenoirLoop,
    wiebe, flameRadius, burnTime, soundSpeed, flowSpeed };

  // ================= HOW · bổ sung cơ học, chất lưu, nhiệt, sóng =================
  // Định luật II Newton: a = F/m. Ma sát: tĩnh F ≤ μs·N, trượt F = μk·N.
  const accel = (F, m) => F / m;
  const friction = (N, mu) => mu * N;
  // Chuyển động tròn: a_hướng tâm = v²/R = ω²R; v = ωR
  const centripetal = (v, R) => v * v / R;
  // Ném xiên (bỏ qua cản khí): x = v0x·t, y = v0y·t − ½g t²
  const projectile = (t, v0x, v0y, g = 9.81) => ({ x: v0x * t, y: v0y * t - 0.5 * g * t * t });
  // Va chạm một chiều với hệ số phục hồi e (0 = dính, 1 = đàn hồi): bảo toàn động lượng
  function collide1D(m1, v1, m2, v2, e = 1) { const P = m1 * v1 + m2 * v2, M = m1 + m2; return { v1: (P + m2 * e * (v2 - v1)) / M, v2: (P + m1 * e * (v1 - v2)) / M }; }
  // Bóng nảy: độ cao sau lần nảy thứ n: h_n = e^(2n)·h0
  const bounceHeight = (h0, e, n) => h0 * Math.pow(e, 2 * n);
  // Năng lượng: động năng ½mv², thế năng mgh, quay ½Iω²; công suất P = F·v = τ·ω
  const kinetic = (m, v) => 0.5 * m * v * v, rotKinetic = (I, w) => 0.5 * I * w * w, powerRot = (tau, w) => tau * w;
  // Truyền động: bánh răng/đai: ω2 = ω1·r1/r2 (= ω1·z1/z2); mô-men tăng ngược lại: τ2 = τ1·r2/r1 (bỏ qua tổn thất)
  const gearOmega = (w1, z1, z2) => w1 * z1 / z2, gearTorque = (t1, z1, z2) => t1 * z2 / z1;
  // Đòn bẩy: F1·d1 = F2·d2
  const lever = (F1, d1, d2) => F1 * d1 / d2;
  // Cản khí: F = ½ρC_dAv²; lực cản lăn: F = C_rr·m·g; vận tốc giới hạn khi rơi: v_t = √(2mg/(ρC_dA))
  const drag = (v, Cd, A, rho = 1.2) => 0.5 * rho * Cd * A * v * v;
  const rollingResistance = (m, Crr = 0.01, g = 9.81) => Crr * m * g;
  const terminalVelocity = (m, Cd, A, rho = 1.2, g = 9.81) => Math.sqrt(2 * m * g / (rho * Cd * A));
  // Áp suất thuỷ tĩnh p = p0 + ρgh; lực đẩy Archimedes F = ρ_lỏng·g·V_chìm
  const hydrostatic = (h, rho = 1000, p0 = 101325, g = 9.81) => p0 + rho * g * h;
  const buoyancy = (Vsub, rho = 1000, g = 9.81) => rho * g * Vsub;
  // Bernoulli (dòng ổn định, không nhớt): p + ½ρv² + ρgh = hằng ⇒ chỗ chảy nhanh áp suất thấp
  const bernoulliP = (p1, v1, v2, rho = 1000, h1 = 0, h2 = 0, g = 9.81) => p1 + 0.5 * rho * (v1 * v1 - v2 * v2) + rho * g * (h1 - h2);
  // Khí lý tưởng pV = nRT
  const idealGasP = (n, T, V, R = 8.314) => n * R * T / V;
  // Truyền nhiệt: dẫn (Fourier) q = k·A·ΔT/L; đối lưu (Newton) q = h·A·(Ts − T∞); bức xạ q = εσA(Ts⁴ − Tsur⁴)
  const conduction = (k, A, dT, Lth) => k * A * dT / Lth;
  const convection = (h, A, Ts, Tinf) => h * A * (Ts - Tinf);
  const radiation = (eps, A, Ts, Tsur) => eps * 5.67e-8 * A * (Math.pow(Ts, 4) - Math.pow(Tsur, 4));
  // Nguội/nóng dần theo Newton: T(t) = T∞ + (T0 − T∞)·e^(−t/τ), τ = m·c/(h·A)
  const newtonCooling = (t, T0, Tinf, tau) => Tinf + (T0 - Tinf) * Math.exp(-t / tau);
  // Màu vật nóng (ước lượng bức xạ nhiệt thấy được): < 525 °C không phát sáng; 700 °C đỏ thẫm; 1000 °C cam; 1300 °C vàng; > 1500 °C trắng
  function glowColor(Tc) { const st = [[525, [0, 0, 0, 0]], [700, [140, 20, 10, .6]], [900, [200, 50, 15, .8]], [1000, [235, 110, 30, .9]], [1300, [255, 200, 80, 1]], [1600, [255, 245, 220, 1]]];
    if (Tc <= st[0][0]) return 'rgba(0,0,0,0)'; for (let i = 1; i < st.length; i++) if (Tc <= st[i][0]) { const [t0, a] = st[i - 1], [t1, b] = st[i], u = (Tc - t0) / (t1 - t0); return `rgba(${a.map((x, j) => j < 3 ? Math.round(x + (b[j] - x) * u) : (x + (b[j] - x) * u).toFixed(2)).join(',')})`; }
    return 'rgba(255,245,220,1)'; }
  // Giãn nở nhiệt: ΔL = α·L·ΔT
  const thermalExpansion = (L0, alpha, dT) => alpha * L0 * dT;
  // Sóng: v = f·λ; âm thanh trong không khí ≈ 343 m/s ở 20 °C; Doppler nguồn chuyển động: f' = f·c/(c ∓ v_s)
  const doppler = (f, vs, c = 343, approaching = true) => f * c / (approaching ? c - vs : c + vs);
  // Dao động điều hoà: x = A·cos(ωt + φ); lò xo ω = √(k/m)
  const shm = (t, A, w, ph = 0) => A * Math.cos(w * t + ph);

  // ================= WHY · cơ chế hỏng =================
  // Ứng suất σ = F/A; biến dạng ε = σ/E (Hooke, vùng đàn hồi). Vượt giới hạn chảy σ_y ⇒ biến dạng dẻo vĩnh viễn.
  const stress = (F, A) => F / A, strain = (sig, E) => sig / E;
  // Ứng suất nhiệt khi bị ngàm cứng: σ = E·α·ΔT (sốc nhiệt: bề mặt đổi nhiệt đột ngột)
  const thermalStress = (E, alpha, dT) => E * alpha * dT;
  // Mỏi (Basquin, vùng chu kỳ cao): σ_a = σ'_f·(2N)^b ⇒ N = ½·(σ_a/σ'_f)^(1/b). Thép có giới hạn mỏi (~10⁶–10⁷ chu kỳ), nhôm thì không.
  const basquinLife = (sa, sf, b = -0.09) => 0.5 * Math.pow(sa / sf, 1 / b);
  // Tích luỹ hư hại Miner: D = Σ n_i/N_i; D ≥ 1 ⇒ hỏng
  const miner = pairs => pairs.reduce((d, [n, N]) => d + n / N, 0);
  // Nứt gãy (LEFM): K = Y·σ·√(πa); gãy giòn khi K ≥ K_Ic ⇒ vết nứt tới hạn a_c = (K_Ic/(Yσ))²/π
  const stressIntensity = (sig, a, Y = 1.12) => Y * sig * Math.sqrt(Math.PI * a);
  const criticalCrack = (KIc, sig, Y = 1.12) => Math.pow(KIc / (Y * sig), 2) / Math.PI;
  // Nứt lan do mỏi (Paris): da/dN = C·(ΔK)^m, ΔK tính bằng MPa·√m, a bằng m; σ, K_Ic nhập bằng Pa. Tích phân số từ a0 tới khi K_max ≥ K_Ic; trả số chu kỳ và lịch sử a(N).
  function parisGrowth(a0, dSig, KIc, C = 1e-11, m = 3, Y = 1.12, steps = 400) {
    let a = a0, N = 0; const hist = [[0, a0]]; const ac = criticalCrack(KIc, dSig, Y); const da = (ac - a0) / steps;
    for (let i = 0; i < steps && a < ac; i++) { const dK = Y * dSig * Math.sqrt(Math.PI * a) / 1e6; /* MPa·√m */ N += da / (C * Math.pow(dK, m)); a += da; hist.push([N, a]); }
    return { N, ac, hist };
  }
  // Rão (Norton + Arrhenius, giai đoạn ổn định): ε̇ = A·σ^n·exp(−Q/RT). Ba giai đoạn: sơ cấp (chậm dần) → ổn định → tam cấp (tăng tốc tới đứt).
  const creepRate = (A, sig, n, Q, T, R = 8.314) => A * Math.pow(sig, n) * Math.exp(-Q / (R * T));
  function creepCurve(u) { // hình dạng đường rão chuẩn hoá theo thời gian u ∈ [0,1] (1 = đứt): dùng để vẽ, không để tính tuổi thọ
    const prim = 0.25 * (1 - Math.exp(-u / 0.06)), sec = 0.5 * u, ter = 0.25 * Math.pow(Math.max(u - 0.75, 0) / 0.25, 3);
    return prim + sec + ter; }
  // Mòn trượt (Archard): V = K·W·s/H (thể tích mòn ∝ tải · quãng trượt / độ cứng vật mềm hơn)
  const archard = (K, W, s, H) => K * W * s / H;
  // Oằn cột (Euler): P_cr = π²EI/(K·L)²; K = 1 (hai đầu khớp), 0,5 (ngàm–ngàm), 0,7 (ngàm–khớp), 2 (ngàm–tự do)
  const eulerBuckling = (E, I, Lc, K = 1) => Math.PI * Math.PI * E * I / Math.pow(K * Lc, 2);
  // Cộng hưởng (dao động cưỡng bức có cản): hệ số khuếch đại MF = 1/√((1−r²)² + (2ζr)²), r = ω/ωn. Đỉnh ≈ 1/(2ζ) khi r ≈ 1.
  const magnification = (r, zeta) => 1 / Math.sqrt(Math.pow(1 - r * r, 2) + Math.pow(2 * zeta * r, 2));
  // Xâm thực (cavitation): bọt hơi sinh ra khi áp suất tĩnh < áp suất hơi bão hoà p_v; vỡ bọt khi sang vùng áp cao gây rỗ bề mặt.
  const cavitates = (pStatic, pVapor) => pStatic < pVapor;
  // Ăn mòn đều (tuyến tính theo thời gian, ước lượng): chiều dày mất = tốc độ ăn mòn (mm/năm) × số năm
  const corrosionLoss = (rateMmYr, years) => rateMmYr * years;
  // Hệ số an toàn: n = sức chịu / tải thực
  const safetyFactor = (capacity, load) => capacity / load;

  // ================= GIAO THÔNG · bám xe, chống va chạm =================
  // Intelligent Driver Model (Treiber, Hennecke & Helbing 2000; Treiber, Kesting & Helbing 2010, arXiv 0912.3613):
  //   dv/dt = a·[1 − (v/v0)^δ − (s*/s)²],   s*(v, Δv) = s0 + max(0, v·T + v·Δv / (2√(a·b)))
  //   s = khoảng hở cản–cản tới xe trước (m), Δv = v − v_trước (dương khi đang áp sát).
  // Tham số ô tô theo bảng 1 của bài 2010, riêng T = 2 s (luật 2 giây) và chặn phanh ở bmax = 4 m/s² (phanh mạnh, chưa tới mức khẩn cấp ~8 m/s²).
  const IDM_CAR = { v0: 13.9, T: 2.0, s0: 2.0, a: 1.4, b: 2.0, delta: 4, bmax: 4.0 };
  const IDM_TRUCK = { v0: 11, T: 2.0, s0: 4.0, a: 0.7, b: 2.0, delta: 4, bmax: 4.0 };
  function idm(v, s, dv, p) {
    p = Object.assign({}, IDM_CAR, p);
    const free = 1 - Math.pow(Math.max(v, 0) / p.v0, p.delta);
    if (s == null || !isFinite(s)) return clamp(p.a * free, -p.bmax, p.a);
    const sStar = p.s0 + Math.max(0, v * p.T + v * dv / (2 * Math.sqrt(p.a * p.b)));
    return clamp(p.a * (free - Math.pow(sStar / Math.max(s, 0.05), 2)), -p.bmax, p.a);
  }
  // Khoảng cách thời gian (giây) tới xe trước: gap / v. Luật 2 giây: ≥ 2.
  const timeGap = (gap, v) => v > 0.1 ? gap / v : Infinity;
  // Đèn phanh sáng khi xe giảm tốc rõ (a < −0,4 m/s²) — quy ước vẽ, không phải định luật.
  const braking = a => a < -0.4;

  // Mô phỏng một nhóm xe trên các đường makePath. Mỗi xe: {id, path, s0, v0, len, wid, rear (cầu sau → cản sau, m), wb (chiều dài cơ sở),
  //   idm: tham số IDM | null, accel: (t, me) => a (gia tốc định sẵn, cho xe dẫn), alat: gia tốc ngang tối đa trong cua (m/s²), bplan: mức phanh trước cua}
  // Xe trước = xe gần nhất nằm trong "hành lang" phía trước (chồng lấn theo bề ngang, trong 120 m). Gia tốc = min(IDM, giới hạn cua), kẹp [−bmax, a].
  // Tích phân Euler bán ẩn, dt = 1/120 s. Trả at(t) → mảng trạng thái {id, s, v, a, x, y, psi, cx, cy, brake, R, steer, alat, lead, gap}.
  function simTraffic(cars, Tend, dt = 1 / 120) {
    const N = Math.ceil(Tend / dt) + 2, st = cars.map(c => ({ s: c.s0 || 0, v: c.v0 || 0 })), hist = [];
    const poseOf = (c, s) => { const q = c.path.pose(s), mid = c.len / 2 - (c.rear || 0); return Object.assign({}, q, { cx: q.x + mid * Math.cos(q.psi), cy: q.y + mid * Math.sin(q.psi) }); };
    // giới hạn tốc độ do cua phía trước: v_c = √(alat·R); phanh đều để tới đầu cung đúng v_c
    const arcs = cars.map(c => { const out = []; let s = 0; for (const k of c.path.segs || []) { const len = k.line != null ? k.line : Math.abs(k.arc * k.turn); if (k.arc != null) out.push({ sa: s, sb: s + len, R: k.arc }); s += len; } return out; });
    for (let i = 0; i < N; i++) {
      const t = i * dt, P = cars.map((c, j) => poseOf(c, st[j].s)), rec = [];
      const acc = cars.map((c, j) => {
        const me = st[j], q = P[j], hx = Math.cos(q.psi), hy = Math.sin(q.psi);
        let lead = null, gap = Infinity, dv = 0;
        for (let k = 0; k < cars.length; k++) { if (k === j) continue;
          const o = P[k], dx = o.cx - q.cx, dy = o.cy - q.cy, along = dx * hx + dy * hy, lat = Math.abs(-dx * hy + dy * hx);
          const rel = Math.abs(Math.cos(o.psi - q.psi)), halfLenO = cars[k].len / 2 * rel + cars[k].wid / 2 * (1 - rel), halfWidO = cars[k].wid / 2 * rel + cars[k].len / 2 * (1 - rel);
          if (along <= 0 || along > 120 || lat > (c.wid + halfWidO * 2) / 2 + 0.3) continue;
          const g = along - c.len / 2 - halfLenO; if (g < gap) { gap = g; lead = cars[k].id; dv = me.v - st[k].v * Math.cos(o.psi - q.psi); } }
        let a = c.accel ? c.accel(t, me) : idm(me.v, lead ? gap : null, dv, c.idm || {});
        if (c.accel && c.idm && lead) a = Math.min(a, idm(me.v, gap, dv, c.idm)); // xe định sẵn vẫn không được đâm xe trước
        const alat = c.alat || 4.5, bplan = c.bplan || 2.5;
        for (const r of arcs[j]) { const vc = Math.sqrt(alat * r.R);
          if (me.s < r.sa && r.sa - me.s < 100 && me.v > vc) { const areq = (vc * vc - me.v * me.v) / (2 * Math.max(r.sa - me.s, 0.05)); if (areq < -bplan * 0.97) a = Math.min(a, areq); }
          if (me.s >= r.sa && me.s <= r.sb) a = Math.min(a, 2 * (vc - me.v)); }
        const bmax = (c.idm && c.idm.bmax) || 4; a = clamp(a, -bmax, (c.idm && c.idm.a) || 1.5);
        rec.push({ id: c.id, s: me.s, v: me.v, a, x: q.x, y: q.y, psi: q.psi, cx: q.cx, cy: q.cy, R: q.R || 0, dir: q.dir || 0,
          steer: q.R ? (q.dir || 1) * steerFor(q.R, c.wb || 2.7) : 0, alat: q.R ? me.v * me.v / q.R : 0, lead, gap: lead ? gap : null, len: c.len, wid: c.wid });
        return a;
      });
      hist.push(rec);
      cars.forEach((c, j) => { st[j].v = Math.max(0, st[j].v + acc[j] * dt); st[j].s += st[j].v * dt; });
    }
    function at(t) { const u = clamp(t / dt, 0, hist.length - 1.001), i = Math.floor(u), f = u - i, A = hist[i], B = hist[i + 1];
      return A.map((r, j) => { const b = B[j], o = Object.assign({}, r); for (const k of ['s', 'v', 'a', 'x', 'y', 'cx', 'cy', 'alat']) o[k] = r[k] + (b[k] - r[k]) * f;
        let dp = b.psi - r.psi; dp = ((dp + Math.PI) % TAU + TAU) % TAU - Math.PI; o.psi = r.psi + dp * f; o.brake = braking(o.a); return o; }); }
    // quãng đã đi (để quay bánh xe: φ = s / r)
    return { at, hist, dt, cars };
  }

  Object.assign(root.PHYS, { IDM_CAR, IDM_TRUCK, idm, timeGap, braking, simTraffic });

  Object.assign(root.PHYS, { accel, friction, centripetal, projectile, collide1D, bounceHeight, kinetic, rotKinetic, powerRot, gearOmega, gearTorque, lever,
    drag, rollingResistance, terminalVelocity, hydrostatic, buoyancy, bernoulliP, idealGasP, conduction, convection, radiation, newtonCooling, glowColor,
    thermalExpansion, doppler, shm, stress, strain, thermalStress, basquinLife, miner, stressIntensity, criticalCrack, parisGrowth, creepRate, creepCurve,
    archard, eulerBuckling, magnification, cavitates, corrosionLoss, safetyFactor });
})(typeof window !== 'undefined' ? window : globalThis);
