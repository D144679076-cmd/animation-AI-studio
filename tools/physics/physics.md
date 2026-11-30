# Khung vật lý cho kênh How & Why

Kênh có hai nửa, nên khung này cũng có hai phần:
- **HOW (cách hoạt động):** các định luật để vẽ máy *chạy đúng*.
- **WHY (vì sao hỏng):** các cơ chế khiến máy *hỏng đúng*.

Mọi chuyển động, đồ thị và hiệu ứng trong video lấy số từ `physics.js` (đối tượng `PHYS`). Không tự "ước chừng" bằng `sin`, `lerp` hay `ease` khi đã có định luật.

> Quy ước toạ độ màn hình: x sang phải, **y hướng xuống**. Góc tính bằng radian. Thời gian tính bằng giây.
> Mỗi cảnh có **thang đo** ghi trong chú thích, ví dụ "thân xe 240 px ≈ 4,6 m". Dùng thang đo đó để quy tốc độ thật ra px/s.

---

## 0. Luật dựng cảnh (áp dụng cho mọi cảnh)

1. **Máy quay đứng yên thì nền đứng yên.** Nền chỉ trôi khi máy quay bám theo vật.
   - Lúc đó nền trôi đúng bằng tốc độ vật: mặt đường 1:1, cảnh xa chậm hơn theo thị sai (nhà phía xa ≈ 0,25).
   - Vật cận cảnh không được đứng yên trong khi nền trôi.
2. **Vận tốc tương đối.** Hai xe ngược chiều lướt qua nhau với tốc độ v₁ + v₂. Hai xe cùng chiều thì v₁ − v₂.
3. **Lăn không trượt.** Góc quay bánh φ = s / r, trong đó s là quãng đường *so với mặt đất*, không phải so với khung hình (`rollAngle`).
4. **Không có gì đổi vận tốc tức thì.**
   - Vật có khối lượng phải tăng hoặc giảm tốc (`trapezoid`, `profile`).
   - Kim đồng hồ và vật nhẹ dừng theo lò xo giảm chấn (`settle`, `underdamped`).
   - Nhiệt độ và mực chất lỏng đổi theo quá trình bậc một (`firstOrder`, `newtonCooling`).
5. **Rẽ, quay đầu.**
   - Hướng xe luôn bám tiếp tuyến đường đi (`makePath`).
   - Bán kính quay tối thiểu R = L/tanδ_max; ô tô con khoảng 4,5–5,5 m.
   - Tốc độ trong cua giới hạn bởi gia tốc ngang v²/R ≤ ~5 m/s² khi lái bình thường.
   - Bánh trước nghiêng góc lái δ = atan(L/R).
6. **Cơ cấu nối cứng giữ nguyên chiều dài.**
   - Tay biên, thanh truyền, xích, đai không được co giãn khi chuyển động.
   - Vị trí piston tính bằng `sliderCrank`. Hàm `sin` đơn thuần sai vì bỏ qua độ nghiêng của tay biên.
7. **Thời gian thật và quay chậm.**
   - Chuyện xảy ra nhanh (cháy ≈ 2 ms, sóng kích nổ) phải ghi rõ trên hình là "quay chậm" và ghi số thật (`burnTime`).
   - Chuyện xảy ra chậm (rão, mòn, ăn mòn) phải ghi rõ là "tua nhanh" và ghi thang thời gian.
8. **Chớp hình (stroboscopic).** Ở 12 hình/giây, vật lặp lại có chu kỳ không gian P không được dịch quá P/2 mỗi hình. Nếu không, mắt thấy nó chạy lùi. Muốn nhanh hơn thì giãn vạch kẻ đường hoặc vẽ vệt mờ.
9. **Màu là đại lượng vật lý.**
   - Cam = khí nóng hoặc cháy. Xanh = không khí, hỗn hợp, nước làm mát. Xám = khí đã cháy.
   - Kim loại phát sáng theo nhiệt độ (`glowColor`): dưới ~525 °C không sáng, ~700 °C đỏ thẫm, ~1000 °C cam, ~1300 °C vàng.
10. **Mỗi cảnh động ghi công thức trong chú thích mã nguồn**, để người duyệt kiểm được.
11. **Cảnh có từ hai phương tiện trở lên phải chống va chạm.**
    - Mọi xe chạy theo mô hình bám xe IDM (`simTraffic`, mục 1.11). Xe dẫn được phép có gia tốc định sẵn nhưng vẫn bị IDM chặn khi áp sát.
    - Xe giảm tốc (a < −0,4 m/s²) phải sáng **đèn phanh** (`braking`).
    - Mọi phương tiện được vẽ đều ghi khung bao vào `window.__vehicles`; chạy `check_collisions.py` phải ra **0 lỗi** trước khi render.

---

## 1. HOW: các định luật để máy chạy đúng

### 1.1 Chuyển động thẳng và rơi
| Quy tắc | Công thức | Hàm |
|---|---|---|
| Gia tốc không đổi | s = s₀ + v₀t + ½at² ; v = v₀ + at | `constAccel`, `profile` |
| Đi hết quãng D trong T, khởi động và dừng mượt | tăng tốc → đều → giảm tốc | `trapezoid` |
| Ném xiên, rơi tự do (bỏ qua cản khí) | x = v₀ₓt ; y = v₀ᵧt − ½gt², g = 9,81 m/s² | `projectile` |
| Vận tốc giới hạn khi rơi | v_t = √(2mg/(ρC_dA)) | `terminalVelocity` |

### 1.2 Lực (Newton)
- **I.** Không có lực tổng hợp thì vật đứng yên hoặc đi thẳng đều.
- **II.** F = m·a (`accel`).
- **III.** Lực tác dụng luôn có phản lực bằng và ngược chiều. Ví dụ: khí đẩy piston xuống thì cũng đẩy nắp máy lên.
- **Ma sát:** ma sát tĩnh F ≤ μₛN, ma sát trượt F = μₖN (`friction`). Lốp trên đường khô có μ ≈ 0,7–1.
- **Cản khí:** F = ½ρC_dAv², với ρ_khí = 1,2 kg/m³; ô tô C_d ≈ 0,25–0,3 (`drag`). Cản tăng theo *bình phương* tốc độ.
- **Cản lăn:** F = C_rr·m·g, ô tô C_rr ≈ 0,01 (`rollingResistance`).

### 1.3 Quay, máy cơ
| Quy tắc | Công thức | Hàm |
|---|---|---|
| Quay đều | θ = θ₀ + ωt ; ω = 2π·rpm/60 | `crankAngle`, `rpmToRad` |
| Lăn không trượt | v = ωr ; φ = s/r | `rollAngle` |
| Hướng tâm | a = v²/R = ω²R | `centripetal` |
| Tay quay – thanh truyền | x = r·cosθ + √(l² − r²sin²θ) | `sliderCrank`, `pistonDrop` |
| Bánh răng, đai | ω₂ = ω₁·z₁/z₂ ; τ₂ = τ₁·z₂/z₁ | `gearOmega`, `gearTorque` |
| Đòn bẩy | F₁d₁ = F₂d₂ | `lever` |
| Công suất | P = F·v = τ·ω | `powerRot` |
| Năng lượng | ½mv², mgh, ½Iω² | `kinetic`, `rotKinetic` |
| Va chạm | bảo toàn động lượng, hệ số phục hồi e | `collide1D`, `bounceHeight` |

- Động cơ 4 kỳ: 4 hành trình ứng với **2 vòng trục khuỷu**; θ chạy từ 0 đến 4π.
- Van mở hoặc đóng theo cam, và mỗi xi lanh chỉ cháy một lần mỗi 720°.

### 1.4 Xe (mô hình xe đạp động học)
- ẋ = v·cosψ ; ẏ = v·sinψ ; ψ̇ = v·tanδ/L. Bán kính quay R = L/tanδ (`makePath`, `steerFor`).
- Toạ độ gốc của xe là **giữa cầu sau**.

### 1.5 Dao động
- Điều hoà: x = A·cos(ωt + φ); với lò xo ω = √(k/m) (`shm`).
- Con lắc: θ = θ₀·cos(√(g/L)·t) (`pendulum`).
- Tắt dần: tới hạn thì không vọt lố (`settle`); dưới tới hạn thì rung nhẹ rồi đứng (`underdamped`).

### 1.6 Chất lưu
| Quy tắc | Công thức | Hàm |
|---|---|---|
| Áp suất thuỷ tĩnh | p = p₀ + ρgh | `hydrostatic` |
| Archimedes | F = ρ_lỏng·g·V_chìm | `buoyancy` |
| Liên tục | A₁v₁ = A₂v₂ (ống hẹp chảy nhanh hơn) | `flowSpeed` |
| Bernoulli | p + ½ρv² + ρgh = hằng (chảy nhanh thì áp thấp) | `bernoulliP` |

### 1.7 Nhiệt động học
| Quy tắc | Công thức | Hàm |
|---|---|---|
| Khí lý tưởng | pV = nRT | `idealGasP` |
| Nén hoặc giãn nhanh (đoạn nhiệt) | pV^γ = hằng ; T·V^(γ−1) = hằng ; γ ≈ 1,3–1,4 | `adiabaticP`, `adiabaticT` |
| Hiệu suất Otto lý tưởng | η = 1 − 1/r^(γ−1) | `ottoEff` |
| Đồ thị p–V | Otto: nén đoạn nhiệt → cháy đẳng tích → giãn đoạn nhiệt. Lenoir: hút ở 1 atm tới nửa hành trình → cháy → giãn | `ottoLoop`, `lenoirLoop`, `cylVolume` |
- Nén thì nóng lên, giãn thì nguội đi. Khí cháy phải *nhạt dần* khi piston đi xuống.

### 1.8 Truyền nhiệt (ba cách)
| Cách | Công thức | Hàm |
|---|---|---|
| Dẫn nhiệt (Fourier) | q = k·A·ΔT/L | `conduction` |
| Đối lưu (Newton) | q = h·A·(T_s − T_∞) | `convection` |
| Bức xạ (Stefan–Boltzmann) | q = εσA(T_s⁴ − T_xq⁴), σ = 5,67·10⁻⁸ W/m²K⁴ | `radiation` |
| Nguội dần | T(t) = T_∞ + (T₀ − T_∞)e^(−t/τ) | `newtonCooling` |
| Giãn nở nhiệt | ΔL = α·L·ΔT (thép α ≈ 12·10⁻⁶/K, nhôm ≈ 23·10⁻⁶/K) | `thermalExpansion` |

### 1.9 Cháy
- **Hàm Wiebe** cho phần đã cháy: x_b = 1 − exp(−a·((θ−θ₀)/Δθ)^(m+1)), với a ≈ 5, m ≈ 2 (`wiebe`).
- Mặt lửa lan từ bugi, bán kính r ∝ x_b^(1/3) (`flameRadius`).
- Thời gian cháy: Δt = Δθ/(6·rpm). Ở 3000 vòng/phút, Δθ ≈ 40° thì Δt ≈ 2,2 ms (`burnTime`).
- Cháy bình thường là **mặt lửa có trật tự**. Kích nổ là **phần khí cuối tự bốc cháy**, sinh sóng áp suất lan với tốc độ âm thanh trong khí nóng, c = √(γRT) ≈ 900 m/s (`soundSpeed`).

### 1.10 Sóng, âm
- v = f·λ. Âm thanh trong không khí ≈ 343 m/s ở 20 °C.
- Doppler: f' = f·c/(c ∓ v_s) (`doppler`). Còi xe lại gần thì cao, đi xa thì trầm.

### 1.11 Bám xe, chống va chạm (Intelligent Driver Model)
- Gia tốc của xe theo sau:
  dv/dt = a·[1 − (v/v₀)^δ − (s*/s)²],  với khoảng cách mong muốn s*(v, Δv) = s₀ + v·T + v·Δv / (2√(a·b))
  - s: khoảng hở cản sau xe trước – cản trước xe mình (m); Δv = v − v_trước (dương khi đang áp sát).
  - v₀ tốc độ mong muốn, T khoảng cách thời gian mong muốn, s₀ khoảng hở tối thiểu khi đứng, a gia tốc tối đa, b mức phanh dễ chịu, δ = 4.
  - Số hạng v·Δv/(2√(ab)) làm xe phanh sớm và êm khi tới gần xe chậm hơn; khi xe trước phanh gấp, mức phanh của IDM vượt b để tránh đâm.
- Tham số dùng (`IDM_CAR`, `IDM_TRUCK`): ô tô a = 1,4 m/s², b = 2 m/s², s₀ = 2 m; xe tải a = 0,7 m/s², s₀ = 4 m (bảng 1 của Treiber, Kesting & Helbing 2010). Kênh chọn **T = 2 s** (luật 2 giây) và **kẹp phanh ở 4 m/s²** (phanh mạnh; phanh khẩn cấp vật lý tối đa ≈ 8 m/s²).
- Xe trước = xe gần nhất nằm trong hành lang phía trước (chồng lấn bề ngang, trong 120 m), nên xe đang quay đầu cắt ngang làn cũng được xe sau nhường.
- Trước cua: tốc độ giới hạn v_c = √(a_ngang·R) với a_ngang = 4,5 m/s²; xe phanh đều để vào cung đúng v_c. Gia tốc thực = min(IDM, giới hạn cua).
- Khoảng cách thời gian: t_gap = s / v (`timeGap`). Đèn phanh: a < −0,4 m/s² (`braking`, quy ước vẽ).
- Tích phân Euler bán ẩn, dt = 1/120 s; các shot đọc trạng thái nội suy theo thời gian (`simTraffic(...).at(t)`).
- Kiểm tự động: `check_collisions.py` quét mọi khung hình (hộp chữ nhật xoay, định lý trục tách) và quét dày mô phỏng; báo chồng lấn, gia tốc ngang > 5 m/s², phanh > 4 m/s².
- Ví dụ trong `world_hook.js` (cảnh mở ice_engine): đường 2 + 2 làn rộng 3,5 m; xe mình lệch phải 0,85 m trong làn rồi quay cung 180° R = 4,0 m (bánh trước δ = atan(2,7/4) ≈ 34°, v ≈ 4,2 m/s, a_ngang ≈ 4,5 m/s²) vào làn ngoài ngược chiều, sau đó bám xe tải bằng IDM. Quay đầu 180° đòi bề ngang 2R = 8 m, nên không thể quay từ làn trong sang làn trong ngược chiều (chỉ cách 3,5 m) với R ≥ 4 m.

---

## 2. WHY: các cơ chế làm máy hỏng

Khi vẽ, mỗi cơ chế cần thể hiện rõ ba thứ:
- **Tải gì:** lực, nhiệt, chu kỳ hay môi trường.
- **Dấu hiệu nhìn thấy:** vết nứt, biến dạng, mòn, rỗ.
- **Thang thời gian:** tức thì hay sau hàng triệu chu kỳ.

| Cơ chế | Quy tắc, công thức | Dấu hiệu khi vẽ | Hàm |
|---|---|---|---|
| **Quá tải (chảy dẻo, đứt)** | σ = F/A ; vùng đàn hồi ε = σ/E (Hooke) ; vượt σ_y thì biến dạng vĩnh viễn ; hệ số an toàn n = sức chịu/tải | chi tiết cong vĩnh viễn, thắt lại rồi đứt | `stress`, `strain`, `safetyFactor` |
| **Mỏi** | Đường S–N (Wöhler); Basquin σ_a = σ'_f(2N)^b ; thép có giới hạn mỏi (~10⁶–10⁷ chu kỳ), nhôm thì không ; tích luỹ hư hại Miner Σn/N ≥ 1 | vết nứt nhỏ ở chỗ tập trung ứng suất (rãnh, lỗ, góc), lớn dần theo từng chu kỳ; mặt gãy có "vân bãi biển" | `basquinLife`, `miner` |
| **Nứt lan, gãy giòn** | K = Yσ√(πa) ; gãy khi K ≥ K_Ic ; vết nứt tới hạn a_c = (K_Ic/Yσ)²/π ; lan do mỏi theo Paris da/dN = C(ΔK)^m | nứt dài chậm, rồi **gãy đột ngột** khi a = a_c | `stressIntensity`, `criticalCrack`, `parisGrowth` |
| **Rão (creep)** | ở T > ~0,4·T_nóng chảy và tải kéo dài: ε̇ = Aσⁿexp(−Q/RT) ; ba giai đoạn: sơ cấp → ổn định → tam cấp | chi tiết dài ra hoặc võng dần (cánh tua-bin dài ra, ống võng), cuối cùng đứt | `creepRate`, `creepCurve` |
| **Ứng suất nhiệt, sốc nhiệt** | bị ngàm: σ = EαΔT ; mỏi nhiệt khi nóng–nguội lặp lại | nứt mạng ở bề mặt nóng (đầu piston, mặt máy, đĩa phanh), cong vênh | `thermalStress`, `thermalExpansion` |
| **Mòn** | Archard V = K·W·s/H (thể tích mòn ∝ tải × quãng trượt / độ cứng) | bề mặt mòn mất vật liệu, khe hở tăng, mạt kim loại | `archard` |
| **Ăn mòn** | điện hoá, cần nước và oxy hoặc điện ly ; ước lượng mm/năm | rỗ, gỉ, thành mỏng dần | `corrosionLoss` |
| **Oằn (mất ổn định)** | Euler P_cr = π²EI/(KL)² ; K = 1 (khớp–khớp), 0,5 (ngàm–ngàm), 0,7, 2 | thanh mảnh **đột ngột cong ngang** khi tải vượt P_cr, dù vật liệu chưa chảy | `eulerBuckling` |
| **Cộng hưởng** | MF = 1/√((1−r²)² + (2ζr)²), r = ω/ωₙ ; đỉnh ≈ 1/(2ζ) | biên độ rung tăng vọt khi tần số kích trùng tần số riêng | `magnification` |
| **Xâm thực (cavitation)** | p_tĩnh < p_hơi thì sinh bọt; vào vùng áp cao thì bọt vỡ | rỗ tổ ong trên cánh bơm hoặc chân vịt, tiếng như sỏi | `cavitates`, `bernoulliP` |
| **Quá nhiệt, nóng chảy** | so T với nhiệt độ nóng chảy (nhôm ≈ 660 °C, gang/thép ≈ 1150–1500 °C) và nhiệt độ mất bền | phát sáng theo nhiệt độ, chảy, bó máy | `glowColor` |
| **Kích nổ (động cơ)** | phần khí cuối tự bốc cháy, sóng áp suất | rỗ hoặc mòn đỉnh piston và mép buồng đốt, bugi quá nhiệt | `chamber_top` (mode knock) |

**Lưu ý khi kể "vì sao":** một sự cố thật hầu như luôn là *chuỗi* sự kiện. Ví dụ:
- khuyết tật nhỏ → mỏi tạo vết nứt → nứt lan theo Paris → gãy khi a = a_c → hư hại dây chuyền.

Vẽ từng mắt xích theo đúng thang thời gian của nó, và chỉ khẳng định điều có trong báo cáo điều tra.

---

## 3. Nguồn đã đối chiếu
- Piston: *Piston motion equations*, Wikipedia; Engineering ToolBox, *Connecting rod mechanism*.
- Xe: MathWorks, *bicycleKinematics*; arXiv 2611.07965 (mô hình xe đạp, R = L/tanδ).
- Otto–Langen: Old Machine Press; Engine Labs (piston tự do, ly hợp một chiều, rơi nhờ trọng lượng + áp suất khí quyển).
- Chu trình Otto: MIT 16.Unified, NASA Glenn *Engine thermodynamic analysis*.
- Cháy, kích nổ: MIT OCW 2.61 (đã dùng trong kịch bản); hàm Wiebe là mô hình tiêu chuẩn trong giáo trình động cơ đốt trong.
- Bám xe (IDM): M. Treiber, A. Hennecke, D. Helbing, *Congested traffic states in empirical observations and microscopic simulations*, Phys. Rev. E 62, 1805 (2000); M. Treiber, A. Kesting, D. Helbing, *Enhanced intelligent driver model to access the impact of driving strategies on traffic capacity*, Phil. Trans. R. Soc. A 368 (2010), arXiv:0912.3613 (công thức, bảng tham số ô tô/xe tải, phanh khẩn cấp ≈ 8 m/s²).
- Lăn, quay: OpenStax *University Physics* v1 §11.1.
- Cản khí, cản lăn: NASA Glenn *Drag equation*; UChicago GEOS24705 *Air and rolling resistance*.
- Truyền nhiệt: BYU ME340 *Heat transfer modes*.
- Ứng suất nhiệt: Wikipedia *Thermal stress*.
- Mỏi: COMSOL *Stress-life models*; SOLIDWORKS *S-N curve / Basquin*.
- Nứt gãy: MIT OCW 2.002 lec 20 (K = Qσ√(πa), K_Ic, Paris).
- Rão: DoITPoMS *Constitutive laws for creep*.
- Mòn: DoITPoMS *Archard equation*.
- Oằn: Purdue ME323 *Column buckling*.
- Cộng hưởng: Penn State Mechanics Map *Viscous damped harmonic forced vibrations*.
- Xâm thực: Xylem *Pump cavitation and how to avoid it*.
