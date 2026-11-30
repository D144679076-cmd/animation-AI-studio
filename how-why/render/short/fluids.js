// fluids.js · Khung chất lưu cho hoạt hình kỹ thuật (bổ sung cho physics.js). Dùng chung mọi kênh.
// Ý chính: khí và chất lỏng vẽ bằng HẠT. Mỗi hạt là một lượng khối lượng cố định, nên:
//  1) bảo toàn khối lượng: hạt chỉ sinh ra khi đi VÀO qua một cửa đang mở, chỉ mất đi khi đi RA qua một cửa đang mở;
//  2) chiều chảy luôn từ áp cao sang áp thấp; lưu lượng qua cửa tỉ lệ với tốc độ đổi thể tích (piston hút/đẩy);
//  3) khí nén được: toạ độ hạt tính theo toạ độ chuẩn hoá trong buồng (u, v ∈ [0,1]), nên buồng nhỏ lại thì hạt dồn chặt (mật độ ∝ 1/V);
//  4) dòng qua cửa là tia phụt (nhanh ở cửa, chậm dần, toả rộng ∝ √t), vào buồng thì cuộn xoáy (tumble) rồi tắt dần;
//  5) khí nóng (khói) nổi lên do lực đẩy, toả rộng ∝ √t và nhạt dần; chất lỏng không nén được: lưu lượng như nhau dọc một ống nối tiếp (v ∝ 1/A).
// Mọi hàm là hàm của góc trục khuỷu / thời gian (không trạng thái), nên khung nào cũng vẽ lại được y hệt.
(function (root) {
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
  // Thời điểm (góc) hạt thứ i đi qua cửa, sao cho lưu lượng tỉ lệ với tốc độ đổi thể tích: giải F(θ) = (i+½)/n với F là phần thể tích đã quét.
  function arrivals(F, a, b, n) {
    const out = [], steps = 400; let k = 0, prev = F(a);
    const span = F(b) - prev || 1;
    for (let j = 1; j <= steps && k < n; j++) {
      const th = a + (b - a) * j / steps, f = (F(th) - prev) / span;
      while (k < n && f >= (k + .5) / n) { out.push(th); k++; }
    }
    while (out.length < n) out.push(b);
    return out;
  }
  // Tia phụt qua cửa: vị trí sau tuổi τ (giây hoặc độ quy đổi), vận tốc đầu v0 giảm theo e^(−τ/τd), toả rộng σ ∝ √τ
  function jet(x0, y0, dx, dy, v0, tau, td, spread, r) {
    const s = v0 * td * (1 - Math.exp(-tau / td)), sig = spread * Math.sqrt(Math.max(tau, 0));
    return { x: x0 + dx * s - dy * sig * r, y: y0 + dy * s + dx * sig * r };
  }
  // Xoáy cuộn trong buồng (toạ độ chuẩn hoá): quay quanh tâm (.5,.5) với tốc độ góc giảm dần
  function tumble(u0, v0, ang, decay = 1) {
    const cu = u0 - .5, cv = v0 - .5, a = ang * decay;
    return { u: .5 + cu * Math.cos(a) - cv * Math.sin(a), v: .5 + cu * Math.sin(a) + cv * Math.cos(a) };
  }
  // Khói / khí nóng thoát ra ngoài: nổi lên (w giảm dần), toả ra theo √tuổi, nhạt dần
  function plume(x0, y0, age, r, o = {}) {
    const w = o.rise || 90, drift = o.drift || 25, D = o.D || 900;
    const up = w * (o.td || 2) * (1 - Math.exp(-age / (o.td || 2))), sig = Math.sqrt(2 * D * age);
    return { x: x0 + drift * age + sig * r, y: y0 - up, size: (o.size0 || 10) + .6 * sig, op: clamp(1 / (1 + age * (o.fade || 1.2))) };
  }
  // Chất lỏng trong ống nối tiếp: cùng lưu lượng Q ⇒ tốc độ ở đoạn có tiết diện A là Q/A. Trả quãng đã đi của "vạch" sau thời gian t.
  const pipeAdvance = (Q, A, t) => Q / A * t;
  // Mặt thoáng chất lỏng luôn nằm ngang; bình được rót từ đáy lên: mực = thể tích / diện tích đáy
  const liquidLevel = (V, Abase) => V / Abase;

  root.FLUID = { rng, arrivals, jet, tumble, plume, pipeAdvance, liquidLevel, clamp };
})(typeof window !== 'undefined' ? window : globalThis);
