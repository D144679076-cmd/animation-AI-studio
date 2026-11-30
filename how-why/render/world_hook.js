// world_hook.js · Thế giới chung của ba shot mở (1.1 buồng lái, 1.2 cửa sổ trái, 1.3 quay đầu nhìn từ trên).
// Một mô phỏng duy nhất, đơn vị mét và giây; t = 0 là khung đầu video. Các shot chỉ đặt máy quay khác nhau vào cùng thế giới này.
// Toạ độ: x dọc đường (xe mình ban đầu chạy về +x), y ngang, dương = bên phải xe mình (màn hình nhìn từ trên: y hướng xuống).
// Đường 2 + 2 làn, mỗi làn 3,5 m: làn mình y = +1,75 (trong) và +5,25 (ngoài); làn ngược chiều −1,75 và −5,25. Vỉa hè |y| 7–10,5 m.
// Chống va chạm: mọi xe chạy theo IDM (PHYS.idm, T = 2 s, phanh ≤ 4 m/s²); xe dẫn chạy theo gia tốc định sẵn nhưng vẫn bị IDM chặn.
// Quay đầu: mô hình xe đạp động học (PHYS.makePath). Xe mình lệch phải 0,85 m trong làn (hai cung R = 30 m) rồi quay cung 180° R = 4,0 m,
// vào làn ngoài ngược chiều (y = 2,6 − 2·4,0 = −5,4) — đúng làn xe tải. Tốc độ trong cua v = √(4,5·4,0) ≈ 4,2 m/s ⇒ gia tốc ngang 4,5 m/s² ≤ 5.
(function (root) {
  const P = root.PHYS;
  const CAR = { len: 4.6, wid: 1.8, rear: 0.95, wb: 2.7 }, TRUCK = { len: 8.0, wid: 2.45, rear: 1.7, wb: 4.6 }, SCOOT = { len: 1.9, wid: 0.75, rear: 0.35, wb: 1.3 };
  const Rs = 30, swing = 0.85, al = Math.acos(1 - swing / (2 * Rs)), RU = 4.0;
  const SW0 = 36;                                                     // quãng (cầu sau) bắt đầu lệch phải
  const egoPath = P.makePath(0, 1.75, 0, [{ line: SW0 }, { arc: Rs, turn: al }, { arc: Rs, turn: -al }, { arc: RU, turn: -Math.PI }, { line: 300 }]);
  const straight = (x, y, psi) => P.makePath(x, y, psi, [{ line: 400 }]);
  // xe tải: chạy đều 6,5 m/s, từ t = 7,0 s phanh 1,5 m/s² xuống 2,5 m/s (chuẩn bị rẽ vào cổng triển lãm)
  const truckAcc = (t, me) => (t > 7.0 && me.v > 2.5 ? -1.5 : 0);
  // xe dẫn trong làn mình: rà phanh nhẹ 1,2 m/s² trong 1,3 s (đèn phanh sáng) rồi tăng tốc lại 0,6 m/s²
  const leadAcc = (t, me) => (t > 1.4 && t < 2.7 ? -1.2 : t >= 2.7 && me.v < 8.3 ? 0.6 : 0);
  const cars = [
    Object.assign({ id: 'ego', path: egoPath, s0: 0, v0: 8.3, idm: { v0: 10 }, alat: 4.5, bplan: 2.5 }, CAR),
    Object.assign({ id: 'lead', path: straight(30.3, 1.75, 0), s0: 0, v0: 8.3, accel: leadAcc, idm: { v0: 10 } }, CAR),
    Object.assign({ id: 'follow', path: straight(-26.6, 1.75, 0), s0: 0, v0: 8.3, idm: { v0: 10 } }, CAR),
    Object.assign({ id: 'scoot', path: straight(22, 5.25, 0), s0: 0, v0: 7, idm: { v0: 7, a: 1.2, s0: 1.5 } }, SCOOT),
    Object.assign({ id: 'oncar', path: straight(20, -1.75, Math.PI), s0: 0, v0: 9.5, idm: { v0: 10 } }, CAR),
    Object.assign({ id: 'truck', path: straight(72.2, -5.25, Math.PI), s0: 0, v0: 6.5, accel: truckAcc, idm: P.IDM_TRUCK }, TRUCK),
  ];
  let SIM = null;
  const world = () => (SIM || (SIM = P.simTraffic(cars, 16)));
  root.HOOK = { world, cars, egoPath, RU, SW0, CAR, TRUCK, SCOOT, LANES: [-5.25, -1.75, 1.75, 5.25], ROAD: 7, WALK: 10.5,
    state: t => { const w = world().at(t), o = {}; for (const r of w) o[r.id] = r; return o; } };
})(typeof window !== 'undefined' ? window : globalThis);
