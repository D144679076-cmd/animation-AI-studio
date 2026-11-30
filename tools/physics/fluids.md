# Khung chất lưu: khí và chất lỏng chuyển động đúng vật lý

File này bổ sung cho `physics.md`; mã nằm ở `fluids.js` (đối tượng `FLUID`). Dùng chung cho mọi kênh.

## Lỗi cũ (vì sao phải đổi)

Trước đây khí trong xi lanh được vẽ thành một mảng màu đều, chỉ tăng giảm độ đậm, và dòng khí chỉ là mũi tên. Cách vẽ đó sai ở năm chỗ:

1. **Không bảo toàn khối lượng.** Khí như tự hiện ra hoặc tự biến mất cả buồng cùng lúc, chứ không đi vào hay đi ra qua cửa.
2. **Không có hướng lan.** Hỗn hợp mới phải bắt đầu từ chỗ van hoặc cửa rồi lan dần vào buồng, không phải phủ đều ngay.
3. **Không thấy nén.** Khí bị nén thì cùng một lượng khí phải chiếm chỗ nhỏ hơn và trông đặc hơn.
4. **Quét khí ở máy 2 kỳ vẽ như lớp nước dâng.** Thực tế hỗn hợp mới đi thành vòng: lên dọc thành, qua nắp, xuống phía cửa xả. Một phần lọt thẳng ra cửa xả.
5. **Khói đi thẳng.** Khói phải nổi lên, toả rộng dần và nhạt đi.

## Quy tắc (bắt buộc khi vẽ khí và chất lỏng)

| # | Quy tắc | Công thức hoặc cách làm | Hàm |
|---|---|---|---|
| F1 | **Khí vẽ bằng hạt; mỗi hạt là một lượng khối lượng cố định.** Hạt chỉ sinh ra khi đi *vào* qua một cửa đang mở, chỉ mất đi khi đi *ra* qua một cửa đang mở | Bảo toàn khối lượng: dm/dt = ṁ_vào − ṁ_ra | (cách vẽ) |
| F2 | **Lưu lượng qua cửa tỉ lệ với tốc độ đổi thể tích** mà piston tạo ra | Hạt thứ i đi qua cửa tại góc θᵢ sao cho F(θᵢ) = (i + ½)/n, với F là phần thể tích đã quét | `arrivals` |
| F3 | **Chiều chảy luôn từ áp cao sang áp thấp.** Máy 2 kỳ khi mở cửa xả: khí còn áp cao phụt ra rất nhanh trước, phần còn lại bị hỗn hợp mới quét ra sau | Vận tốc qua cửa: v ≈ √(2Δp/ρ) (Bernoulli). Thời điểm ra có trọng số: 60% ra trong lúc phụt, 40% ra lúc bị quét | `arrivals` có trọng số, `PHYS.bernoulliP` |
| F4 | **Tia phụt qua cửa:** nhanh ở miệng cửa, chậm dần, toả rộng | s = v₀τ_d(1 − e^(−t/τ_d)); bề rộng σ ∝ √t | `jet` |
| F5 | **Vào buồng thì cuộn xoáy rồi tắt dần** | Góc xoáy = Ω(1 − e^(−t/τ)) quanh tâm buồng | `tumble` |
| F6 | **Khí nén được:** toạ độ hạt tính theo toạ độ chuẩn hoá của buồng (u, v ∈ [0, 1]). Buồng nhỏ lại thì hạt dồn chặt, mật độ tăng theo 1/V | ρ = m/V | (cách vẽ) |
| F7 | **Cháy lan theo mặt lửa:** hạt đổi màu đúng lúc mặt lửa từ bugi chạm tới nó. Khí giãn thì nguội dần | r_lửa = R·x_b^(1/3) (Wiebe); T ∝ V^−(γ−1) | `PHYS.wiebe`, `flameRadius`, `adiabaticT` |
| F8 | **Quét vòng ở máy 2 kỳ:** hỗn hợp mới vào từ cửa chuyển, đi lên dọc thành đối diện cửa xả, qua nắp, xuống phía cửa xả. Khoảng 15–20% lọt thẳng ra cửa xả khi hai cửa cùng mở | Vẽ hạt theo cung, mỗi hạt một bán kính hơi khác nhau | (cách vẽ) |
| F9 | **Khói và khí nóng ra ngoài nổi lên do lực đẩy,** toả rộng theo √tuổi và nhạt dần | y = y₀ − wτ(1 − e^(−t/τ)); σ = √(2Dt); độ đậm ∝ 1/(1 + kt) | `plume` |
| F10 | **Chất lỏng không nén được:** trong một ống nối tiếp, lưu lượng ở mọi đoạn như nhau, nên chỗ hẹp chảy nhanh hơn | v = Q/A. Vạch chảy dịch đi s = (Q/A)·t | `pipeAdvance`, `PHYS.flowSpeed` |
| F11 | **Mặt thoáng chất lỏng luôn nằm ngang** (khi đứng yên). Bình được rót đầy từ đáy lên | mực = V/A_đáy | `liquidLevel` |
| F12 | **Mọi hạt là hàm của góc trục khuỷu hoặc thời gian** (không giữ trạng thái), nên khung nào render lại cũng ra y hệt | seed cố định theo chu kỳ | `rng` |

## Cách soát trên ảnh chụp
- Đầu kỳ nạp: hạt xuất hiện ngay dưới van nạp, chưa có hạt ở đáy buồng.
- Cuối kỳ nén: hạt dồn chặt sát nắp; đếm thì vẫn đủ số hạt.
- Kỳ xả: hạt ra qua van xả hoặc cửa xả rồi nhạt dần; không hạt nào xuyên qua thành.
- Máy 2 kỳ:
  - Khí xả bắt đầu ra *trước* khi cửa chuyển mở.
  - Hỗn hợp mới đi theo vòng.
  - Có vài hạt xanh lọt ra cửa xả.
- Khói: đi lên, to ra và nhạt dần, không đi theo đường thẳng có kích thước cố định.

## Nguồn
- Bảo toàn khối lượng, Bernoulli, lưu lượng Q = Av: NASA Glenn *Beginner's Guide*; OpenStax *University Physics* v1, chương 14.
- Quét khí máy 2 kỳ (cửa xả mở trước cửa chuyển, một phần hỗn hợp mới đi thẳng ra cửa xả): US patent 7246577; CAR South Africa *two-stroke*; Wikipedia *Two-stroke engine*.
- Mặt lửa theo hàm Wiebe: giáo trình động cơ đốt trong (Heywood, *Internal Combustion Engine Fundamentals*).
- Khói nổi lên và toả rộng (plume, khuếch tán ∝ √t): định luật Fick; mô hình plume nổi do lực đẩy.
