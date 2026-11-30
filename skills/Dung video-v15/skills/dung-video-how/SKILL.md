---
name: "dung-video"
description: "Dựng video animation 2D hoàn chỉnh (MP4) cho kênh How It Works & Why It Fails từ kịch bản và phác thảo đã duyệt: thư mục kênh giữ art bible, khung chung, nhân vật How/Why, cảnh dùng lại; tra kho kiến thức kỹ thuật dùng chung (studio/kb) trước khi tìm web, nghiên cứu kỹ thuật và bản vẽ cơ sở, chuẩn vẽ kỹ thuật, phân cảnh có hợp đồng shot, hai giọng, render, cổng khớp kịch bản và hậu kiểm năm lớp."
---

# Dựng video (kênh How It Works & Why It Fails)

Đầu vào:
- một kịch bản (text, .docx, hoặc `specs/<id>.json` do skill `viet-kich-ban` tạo);
- phác thảo cảnh đã duyệt (`sketches/<id>/`);
- **thư mục kênh** của người dùng (xem Bước 0).
Đầu ra: **mỗi thứ tiếng một file MP4 liền mạch** (16:9; 9:16 khi được yêu cầu), kèm báo cáo tự kiểm.

Người dùng muốn đi **từng bước, có điểm duyệt**, trình bày bằng **bảng và sơ đồ**, số liệu thật. Không nhảy bước, không dựng khi chưa duyệt.

```
Kịch bản ─► 0 Bộ dựng ─► 1 Chuẩn hoá ─► 2 Nghiên cứu kỹ thuật ─► 3 Phân cảnh + hợp đồng shot ─► 4 Cảnh mới ─► 5 Giọng ─► 6 Render ─► 7 Kiểm + hậu kiểm
                          báo lỗi        thư viện nguồn,     L1 chặn trước render         (ghi trạng   căn mốc   ghi trạng   L2–L5
                          không sửa      hồ sơ + bản vẽ cơ sở DUYỆT 1                     thái) DUYỆT             thái        DUYỆT 2
                          nội dung       DUYỆT 0
```

Lập task list theo các bước trên. Bước cuối của task list luôn là kiểm.

## Bước 0. Thư mục kênh và bộ dựng

**Thư mục kênh (bắt buộc).** Người dùng phải có một thư mục kênh trên máy. Đầu phiên, hỏi đường dẫn nếu chưa biết, xin quyền truy cập rồi liệt kê. Thư mục có `CLAUDE.md` hay `README` thì đọc và làm theo. Chưa có thư mục thì đề nghị tạo; không dựng khi chưa có, trừ khi người dùng nói rõ bỏ qua.

| Đường dẫn | Chứa gì |
|---|---|
| `style/<kênh>.json`, `style/frame.json`, `style/samples/` | Art bible, khung chung, khung mẫu |
| `tools/` | `check_script.py`, `postcheck.py`, `check_storyboard.py`, `build.py`… |
| `render/` hoặc `kit/` | Bộ dựng |
| `scenes/`, `bg/`, `refs/` | Thư viện cảnh, nền, tài liệu hình dùng lại theo mùa |
| `characters/` | Nhân vật dẫn chuyện HOW và WHY: vai trò, ngoại hình, bản thiết kế (model sheet), Voice ID |
| `specs/`, `sketches/`, `storyboards/` | Kịch bản, phác thảo, phân cảnh từng video |

Mọi thứ dùng lại được (bảng màu, khung chung, cảnh, nền, refs, script) phải lưu vào thư mục này ngay khi tạo hoặc sửa. Không ghi file video nặng hay khoá API vào đó, trừ khi người dùng muốn.

**Bộ dựng.** Tìm bộ dựng trong thư mục kênh trước: thư mục `kit/` hoặc `render/`, hay file `kit-render.zip` (project Remotion). Khi nói với người dùng, giải thích bằng lời thường: bộ dựng là bộ công cụ vẽ hoạt hình bằng code. Không có bộ dựng, hoặc không cài được Remotion, thì tự viết bộ dựng gọn: vẽ mỗi cảnh bằng SVG trong Chromium (Playwright), chụp khung, ghép bằng ffmpeg. Giữ đúng cấu trúc file ở trên, rồi lưu bộ dựng vào `render/` của thư mục kênh.

**Cảnh có sẵn.** Danh sách loại cảnh ở Bước 3 là thư viện của mùa trước (động cơ phản lực). Chủ đề mới thường phải dựng cảnh mới. Kiểm thư viện `scenes/` trong thư mục kênh trước; không ép kịch bản vào cảnh có sẵn khi cảnh đó không vẽ đúng cỗ máy.

Cấu trúc chính:

| Đường dẫn | Vai trò |
|---|---|
| `specs/<id>.json` | Kịch bản chuẩn hoá |
| `refs/<máy>.json` | Số liệu kỹ thuật + nguồn cho hình vẽ |
| `storyboards/<id>.json` | Phân cảnh: shot ↔ câu |
| `src/scenes/*.tsx` | Các loại cảnh (React/Remotion) |
| `tools/check_script.py`, `tools/check_storyboard.py` | Kiểm kịch bản, kiểm phân cảnh |
| `tools/build.py` | Ghép spec + storyboard (+ mốc giọng) → `src/scripts/generated/<id>.<lang>.json` |
| `tools/voice_placeholder.py` | Giọng tạm (flite, chỉ EN) + mốc từng câu |
| `qa/run.sh`, `qa/shoot.py` | Tự kiểm hình, ảnh tổng hợp |
| `qa/clip.tsx`, `qa/clip.py`, `qa/render_full.py` | Clip mẫu và render cả video không cần cài Remotion |

Kiểm môi trường: `node`, `esbuild`, Playwright Chromium, `ffmpeg`, Python + PIL. Nếu cài được Remotion (`npm install`) thì render bằng `npx remotion render`; nếu không có mạng thì render bằng shim (`preview/shim`) qua `qa/render_full.py`. Hai cách cho cùng kết quả hình.

**Khung vật lý (bắt buộc).** Bộ dựng phải nạp `tools/physics/physics.js` (đối tượng `PHYS`) trước thư viện vẽ, và đọc `tools/physics/physics.md` trước khi viết cảnh. File này gồm ba phần:
- **Luật dựng cảnh:** máy quay đứng yên thì nền không trôi; vận tốc tương đối; lăn không trượt φ = s/r; không đổi vận tốc tức thì; rẽ theo R = L/tanδ và gia tốc ngang ≤ ~5 m/s²; cơ cấu cứng giữ nguyên chiều dài; ghi "quay chậm" hoặc "tua nhanh" kèm số thật; chống chớp hình ở 12 khung/giây; màu nóng theo nhiệt độ.
- **HOW:** động học, Newton, ma sát, cản khí, quay, tay quay – thanh truyền, bánh răng, dao động, chất lưu, khí lý tưởng và đoạn nhiệt, truyền nhiệt, cháy theo hàm Wiebe, sóng.
- **WHY:** quá tải, mỏi (S–N, Basquin, Miner), nứt gãy (K = Yσ√(πa), Paris), rão, ứng suất nhiệt, mòn (Archard), ăn mòn, oằn (Euler), cộng hưởng, xâm thực, quá nhiệt, kích nổ.

Mọi vị trí, góc, tốc độ, màu nhiệt và đồ thị trong cảnh lấy từ hàm `PHYS`, không ước chừng bằng `sin`, `lerp` hay `ease` khi đã có định luật. Mỗi cảnh động ghi thang đo (px ↔ m) và công thức trong chú thích mã. Thiếu định luật nào thì tra nguồn cấp 1–3, thêm vào cả `physics.js` lẫn `physics.md` kèm nguồn, rồi mới dùng.

**Khí và chất lỏng (bắt buộc).** Nạp thêm `tools/physics/fluids.js` (đối tượng `FLUID`) và đọc `fluids.md` (quy tắc F1–F12). Không vẽ khí thành một mảng màu đều chỉ đổi độ đậm:
- Khí vẽ bằng hạt, mỗi hạt là một lượng khối lượng cố định. Hạt chỉ vào hoặc ra qua một cửa đang mở, nên khối lượng được bảo toàn.
- Lưu lượng qua cửa tỉ lệ với tốc độ đổi thể tích (`FLUID.arrivals`). Chiều chảy luôn từ áp cao sang áp thấp.
- Dòng qua cửa là tia phụt, toả rộng theo √t (`jet`). Vào buồng thì cuộn xoáy rồi tắt dần (`tumble`).
- Toạ độ hạt chuẩn hoá theo buồng, nên buồng nhỏ lại thì hạt dồn chặt (mật độ ∝ 1/V).
- Hạt đổi màu đúng lúc mặt lửa chạm tới nó.
- Máy 2 kỳ quét khí theo vòng, và một phần hỗn hợp mới lọt thẳng ra cửa xả.
- Khói nổi lên, toả rộng theo √t và nhạt dần (`plume`).
- Chất lỏng không nén được: dọc một ống nối tiếp, v = Q/A. Mặt thoáng luôn nằm ngang.

**Lời và cơ cấu khớp theo câu.** Cảnh giải thích chu kỳ (piston, van, cửa) lập lịch góc trục khuỷu theo câu (`KEYS`: câu → góc đầu, góc cuối), để kỳ nào được nói thì piston đang đi đúng kỳ đó. Góc chạy mượt qua cả câu lẫn khoảng nghỉ sau câu.

Các shot liền nhau của cùng một cỗ máy giữ nguyên vị trí và kích thước xi lanh. Khi chuyển từ bước chậm sang chạy đều, máy tăng tốc từ đúng góc vừa dừng.

## Bước 0b. Đọc art bible của kênh

Trước khi phân cảnh, thư mục kênh phải có `style/<kênh>.json` (art bible) và `style/frame.json` (khung chung). Khung chung gồm:
- vùng an toàn cho 16:9 và 9:16;
- phụ đề: vị trí, cỡ chữ, nền;
- vị trí cố định của bộ đếm năm, đồng hồ, bảng ghi và nhãn;
- lề nhãn;
- chỗ và thời lượng hiện thương hiệu ở cuối video.

Art bible ghi trước hết phong cách của kênh. Kênh How & Why dùng **bán tả thực kỹ thuật** (quyết định của người dùng ngày 27/11/2026): kim loại đổ bóng, chất liệu, tỉ lệ thật theo refs. Với phong cách này, art bible gồm bảng vật liệu (gang, thép, đồng thau, gỗ…), một hướng ánh sáng chính, mức đổ bóng, màu nghĩa cố định và font. Với phong cách phẳng, art bible gồm: bảng màu tối đa 4 màu mực + màu giấy, nghĩa cố định của từng màu (ví dụ xanh lam = khí lạnh, cam = lửa/khí nóng, vàng đất = kim loại, mực = nét và chữ), độ lệch in chồng, độ dày nét, font, nhịp vẽ lại (12 khung/giây) và quy tắc chuyển động. File style còn phải có `color_roles` (mỗi vai trò màu → mực + các loại đối tượng được phép dùng), `background_inks` (mực được dùng cho nền, mặc định mực nét và vàng đất) và `max_detail_share`. Ví dụ ở cuối skill (mục Script hậu kiểm). Chưa có thì không tự chọn phong cách. Vẽ 2–3 khung mẫu cùng một cảnh, khác bảng màu và font, ghi rõ "để duyệt phong cách". Người dùng chọn hoặc ghép; lưu lựa chọn vào `style/<kênh>.json` và `style/frame.json`, lưu khung mẫu vào `style/samples/` của thư mục kênh. Mọi cảnh đọc màu, nét, chữ từ style token này, không tự đặt màu; không dùng nền tối neon hay font mặc định. Gradient và đổ bóng chỉ dùng khi art bible là bán tả thực, và phải theo đúng hướng ánh sáng của nó.

**Nhân vật dẫn chuyện.** Đọc `characters/` trong thư mục kênh. Chưa có bản thiết kế đã duyệt thì vẽ bản thiết kế (mặt trước, nghiêng, sau, tỉ lệ với người và với máy, vài biểu cảm) để người dùng duyệt trước khi dựng; lưu vào `characters/`. Kiểm thiết kế không gợi tới robot nổi tiếng hay thương hiệu nào. Màu chính của nhân vật không trùng màu nghĩa (nóng, lạnh).

## Bước 0c. Chuẩn vẽ kỹ thuật và animation (bắt buộc, đọc trước khi viết bất kỳ cảnh nào)

Mục này có vì bản thử ice_engine (soi ngày 28/11/2026) hỏng ở phần vẽ, không phải ở kịch bản. Số đo gốc:

| Đo được | Hậu quả trên hình |
|---|---|
| 44 loại cảnh cho 79 shot; 2.559 con số gõ tay trong `scenes.js` | Mỗi cảnh là một bức tranh code riêng, không nhất quán, không dùng lại được |
| `refs/` và `bg/` trống | Máy vẽ theo cảm giác; nền là tường xám, nhà hộp giống hệt nhau |
| `PHYS` gọi 14 lần, `Math.sin` cũng 14 lần | Nhiều chuyển động vẫn ước chừng |
| `cylCut`: khoảng hở trên piston ở ĐCT 190 đơn vị, hành trình 120 | Tỉ số nén vẽ ra ≈ 1,6:1, trong khi code nhiệt dùng 10:1; hình phản lại ý "bước nén" |
| Xe tải h2 dựng bằng phép chiếu 3D, f = 800 px, lướt sát máy quay | Cabin bẹp thành tấm phẳng, tách khỏi thùng; bánh trước to gấp mấy lần bánh sau |
| Bản dài không nạp `fluids.js` | Khí là khối màu phẳng; lửa như ngọn nến |
| Máy Lenoir 1860 vẽ bằng cùng hàm xi lanh đứng có van nấm | Sai lịch sử, và xoá mất điểm khác biệt mà video muốn nói |

Các luật dưới đây chặn đúng những lỗi đó. Ghi chú nguồn ở mỗi nhóm luật. Con số ghi "(ngưỡng kênh)" là quy ước nội bộ, không phải tiêu chuẩn; người dùng chỉnh được.

### A. Cảnh là dữ liệu, vẽ là thư viện
- Mỗi vật (xe, máy, bộ phận, nhà, người, nhân vật) là một **rig** trong thư viện của thư mục kênh. Rig gồm: cây bộ phận có điểm xoay; các góc vẽ sẵn (ngang, ¾ trước, ¾ sau, trước, sau, trên, mặt cắt); tham số lấy từ `refs/<vật>.json#checks` và bản vẽ cơ sở đã duyệt ở Bước 2 (`refs/<vật>/drawings/`). Chưa có bản vẽ cơ sở thì chưa làm rig.
- Chọn góc vẽ theo góc lệch giữa vật và máy quay, làm tròn theo bậc 30° (ngưỡng kênh). **Phép chiếu chỉ quyết định vị trí và độ to, không sinh ra hình dạng.**
- Mức chi tiết theo độ to trên màn hình (ngưỡng kênh):
  - dưới 80 px: chỉ dáng;
  - 80–400 px: có cửa, đèn, bánh, khớp;
  - trên 400 px: có ốc, khe, nẹp, nhãn.
- **Vật mới phải có bản thiết kế được duyệt** trước khi vào cảnh: các góc, 3 mức chi tiết, kích thước đặt cạnh người cao 1,75 m. Lưu vào `scenes/` hoặc `rigs/` của thư mục kênh.
- **Nền là bộ mô-đun trong `bg/`:**
  - mặt nhà ghép từ tầng trệt, các tầng và mái, chọn bằng hạt giống ngẫu nhiên cố định để không lặp mà vẫn render lại y hệt;
  - gắn nhãn thời kỳ: `today`, `1860_paris`…;
  - 3–5 lớp xa gần.
- `scenes.js` chỉ còn đọc mô tả shot (rig, đường đi, máy quay, nhịp theo câu) rồi gọi thư viện. Cần tọa độ mới thì tính từ kích thước, không gõ số.

### B. Hình học máy theo tài liệu
- **Tỉ số nén:** CR = (Vd + Vc) / Vc, trong đó Vd là thể tích quét, Vc là thể tích còn lại khi piston ở ĐCT (Engineering ToolBox). Ở mặt cắt 2D cùng bề ngang, chiều cao khoảng hở ở ĐCT là `h_c = hành trình / (CR − 1)`.
  - Ví dụ: CR 13 thì h_c ≈ 8% hành trình.
  - Kiểm: (chiều cao khí ở ĐCD) / (chiều cao khí ở ĐCT) = CR, sai lệch tối đa ±5%.
- **Tỉ số tay biên / hành trình:** động cơ sản xuất thường từ khoảng 1,4 tới trên 1,8 (HP Academy). Refs không có thì dùng 1,7 và ghi "ước lượng".
- **Chiều cao cụm quay** = nửa hành trình + chiều dài tay biên + chiều cao nén piston (EngineLabs). Dùng công thức này để đặt nắp máy, không đặt chiều cao xi lanh bằng số cố định.
- **Refs mẫu đã kiểm:**
  - Toyota Dynamic Force 2.0 lít (M20A): 80,5 × 97,6 mm, CR 13 (bản hybrid 14), hiệu suất nhiệt tối đa 40% (hybrid 41%). Bản 2.5 lít (A25A): 87,5 × 103,4 mm. Hành trình/đường kính ≈ 1,2. Nguồn: global.toyota.
  - Lenoir 1860: động cơ hơi nước tác dụng kép được cải tiến, dùng van trượt để nạp hỗn hợp và xả khí. Không có kỳ nén: hỗn hợp được hút vào rồi đánh lửa ở giữa hành trình. Chỉ dùng được khoảng 4% năng lượng nhiên liệu. Nguồn: Britannica. Xi lanh nằm ngang (EBSCO). **Không vẽ Lenoir bằng xi lanh đứng có van nấm.**

### C. Nét
- **Hai độ dày nét, tỉ lệ 2:1** theo ISO 128 / BS 8888. Có thể thêm nét rất đậm để nhấn, theo thang 1 : 2 : 4 của ISO 7519.
  - Ở 1080p (ngưỡng kênh): nét mảnh 1,5 px, nét đậm 3 px, nét nhấn 6 px.
  - Viền ngoài và đường bao bề mặt bị cắt dùng nét đậm. Nét trong và nếp gấp dùng nét mảnh.
- **Nét giảm theo độ sâu:** gần thì đậm, xa thì mảnh. Đây là một quy ước nét phổ biến trong minh hoạ kỹ thuật (Gooch et al.).
- Có thể dùng nét trắng mảnh ở nếp gấp hướng về đèn thay cho nét đen, để làm điểm sáng.
- Đường chỉ nhãn phải mảnh hơn nét của vật.

### D. Mặt cắt và cắt lớp
- **Gạch mặt cắt:** nét mảnh, nghiêng 45°, khoảng cách đều.
  - Hai chi tiết sát nhau thì gạch ngược chiều hoặc đổi khoảng cách (ISO 128 / BS 8888). Các phần của cùng một chi tiết gạch giống nhau (EPO).
  - Khoảng cách càng thoáng càng tốt, miễn còn nhận ra là mặt cắt. Ở 1080p tối thiểu 8 px (ngưỡng kênh).
  - Khí và chất lỏng không gạch; vẽ bằng hạt (`FLUID`).
- **Cắt lớp theo hình dạng vật** (Li et al., SIGGRAPH 2007):
  - Phần hình hộp: hộp cắt đặt thẳng theo trục của vật.
  - Ống, trụ: cắt ngang vuông góc với trục, hoặc khoét một hình nêm để giữ lại nhiều ngữ cảnh hơn.
  - Vỏ mỏng (nắp capô, thân xe): khoét một cửa sổ. Mép cửa sổ gần viền ngoài chạy theo đường viền; phần còn lại uốn theo độ cong bề mặt. Mép răng cưa cho biết chỗ đó đã bị cắt.
  - Vật che phía trước bị cắt sâu hơn vật phía sau, tạo thành bậc thang. Độ lùi mặc định là 5% kích thước lớn nhất của phần bị cắt.
  - Xoá các mảnh vụn nhỏ còn sót lại sau khi cắt.
  - Chỗ hai mặt chênh độ sâu: tô tối một dải mảnh trên mặt phía xa.
  - Phần trọng tâm sáng hơn; phần còn lại giảm bão hoà.
  - Chọn góc nhìn có ít vật che nhất, rồi tới góc mà phần trọng tâm chiếm diện tích lớn nhất.

### E. Đổ bóng (bán tả thực)
- **Một nguồn sáng duy nhất** theo art bible. Phần lớn minh hoạ kỹ thuật dùng một nguồn sáng và ít khi có bóng đổ (Gooch). Vì vậy bóng đổ chỉ là bóng tiếp xúc mềm và ngắn, không được che chi tiết.
- **Tông chuyển từ lạnh sang ấm** theo hướng mặt so với đèn: mặt hướng về đèn ngả ấm, mặt quay đi ngả lạnh. Chỉ dùng dải tông giữa để nét đen và điểm sáng trắng vẫn nổi rõ (Gooch shading). Pha trộn theo `(1 + L·N) / 2`.
- **Kim loại tròn** (trục, piston, xi lanh, bánh đà) vẽ bằng các **dải sáng tối xen kẽ chạy dọc theo trục**, không dùng một lớp chuyển màu trơn. Đây là quy ước của người minh hoạ cho phản xạ dị hướng trên kim loại gia công.
- **Hình trụ có 3 tông:**
  - vùng sáng hơi lệch khỏi pháp tuyến hướng về đèn;
  - vùng tối hơi lệch khỏi đường tiếp tuyến;
  - một đường sáng nhỏ ở mép hướng về đèn (BYU Design Review).
- Vật liệu lấy từ `materials` của art bible; mỗi vật liệu có bộ 3 tông sáng–trung–tối.

### F. Không gian và máy quay
- **Méo phối cảnh do khoảng cách từ máy quay tới vật, không do tiêu cự** (B&H, ASC).
  - Luật: vật không được lại gần máy quay hơn 1,5 lần kích thước lớn nhất của chính nó (ngưỡng kênh). Gần hơn thì lùi máy quay hoặc cắt cảnh.
  - Độ to của một vật không đổi quá 8% mỗi khung (ngưỡng kênh).
  - Ống kính: POV tương đương 35 mm, cảnh chi tiết 50–85 mm (ngưỡng kênh).
- **Thị sai kiểu multiplane:** lớp càng xa trôi càng chậm (Wikipedia, Multiplane camera). Dùng 3–5 lớp.
- **Phối cảnh khí quyển:** vật càng xa càng giảm tương phản, giảm bão hoà, ngả về màu trời và bớt chi tiết (LibreTexts, Aerial perspective). Mức đề xuất: mỗi lớp xa hơn giảm khoảng 15% bão hoà (ngưỡng kênh).

### G. Chuyển động
- **12 nguyên tắc animation** (Thomas & Johnston, *The Illusion of Life*, 1981) áp cho nhân vật và chuyển động phụ. Cơ cấu máy vẫn chạy theo `PHYS`. Bắt buộc:
  - **staging:** mỗi lúc chỉ một ý, đọc được ngay cả khi chỉ nhìn hình bóng;
  - **anticipation → action → reaction;**
  - **follow through:** không gì dừng đột ngột;
  - **slow in / slow out;**
  - **arcs;**
  - **secondary action:** xe nhún, nhân vật nhấp nhô, máy quay rung nhẹ theo mặt đường.
- Chuyển động phụ dùng lò xo giảm chấn, cùng một bộ tham số cho mỗi loại hành động.
- **12 hình/giây** ("vẽ hàng hai", on twos) là nhịp phổ biến của hoạt hình 2D; giữ `redraw_fps` 12.
- **Chống hiệu ứng bánh xe quay ngược** (wagon-wheel, do lấy mẫu thời gian):
  - Vật có n nan quay với tốc độ góc ω (°/s) thì mỗi khung quay `Δθ = ω / 12`.
  - Nếu `Δθ > (360 / n) / 2` thì chuyển sang vẽ nan mờ hoặc đĩa mờ.
  - Kiểm tự động ở L5.

### H. Nhãn và đường chỉ
- Đường chỉ mảnh hơn nét vật. Đặt xiên so với nét chính, theo bội số 15° (BS ISO 128-22, theo cadsetterout).
- Đầu mũi tên dùng khi chỉ vào cạnh, chấm tròn dùng khi chỉ vào mặt.
- Đường chỉ không chạm nhau và không che chi tiết quan trọng. Chỗ đường chỉ cắt nét vật thì ngắt nét vật để chừa khoảng trắng (MIL-STD-38784).
- Đầu chỉ nằm trong khung bao của đúng vật được gọi tên (claim `label_at`).

### I. Khung chuẩn
- Mỗi loại cảnh có một **khung chuẩn đã duyệt**, lưu trong `style/golden/<loại>.png`. Ví dụ: xe chạy ngang, xi lanh cắt lớp cháy, nền phố, biểu đồ.
- Cảnh mới đặt cạnh khung chuẩn cùng loại. Kém hơn rõ rệt về nét, chi tiết hoặc ánh sáng thì chưa được gửi duyệt.
- Chưa có khung chuẩn cho loại cảnh đó thì làm một khung trước, ghi rõ "để duyệt chuẩn", và dừng chờ duyệt.

## Bước 1. Nhận và chuẩn hoá kịch bản

Chuyển kịch bản về `specs/<id>.json`:

```json
{"id": "jet_engine", "type": "how", "title_options": ["..."], "title_vi": "...",
 "segments": [{"id": "hook", "visual": "ghi chú hình (tuỳ chọn)", "en": "...", "vi": "...", "sources": ["..."], "short": true}]}
```

| Kịch bản cần có | Nếu thiếu |
|---|---|
| Lời đọc EN | Bắt buộc |
| Chia segment | Tự chia theo ý, 75–190 từ mỗi segment |
| Lời VI cùng số câu với EN | Tự dịch; nếu người dùng đưa VI lệch số câu thì báo câu nào lệch |
| Nguồn cho mọi con số | Tìm nguồn; không tìm được thì gắn `[KIỂM]` và báo |
| Ghi chú hình | Đề xuất ở bước 3 |

Chạy `python3 tools/check_script.py specs/<id>.json`. Gửi **danh sách lỗi** dạng bảng. Sửa được lỗi hình thức (tách câu, chia đoạn). **Không tự sửa nội dung** (con số, khẳng định, câu `[KIỂM]`): chỉ báo và đề xuất. Đếm từ bằng script, không ước lượng.

## Bước 2. Nghiên cứu kỹ thuật và bản vẽ cơ sở (DUYỆT 0)

Trước khi vẽ bất cứ thứ gì, phải hiểu cỗ máy hoặc vấn đề kỹ thuật mà video truyền tải. Từ đó rút ra những gì bắt buộc đúng trên hình, rồi làm **bản vẽ kỹ thuật cơ sở** cho từng máy và bộ phận cơ khí. Rig (Bước 0c-A), cảnh (Bước 4) và hậu kiểm (L3, L5) đều lấy kích thước từ bước này. Chưa có bản vẽ cơ sở được duyệt thì không làm rig, không dựng cảnh.

### 2a. Lập danh sách cần nghiên cứu
Đọc spec và phác thảo đã duyệt. Với mỗi câu, ghi vào `refs/<id>.research.md` một bảng: câu → máy → cơ cấu/hiện tượng → vấn đề kỹ thuật → người xem phải thấy gì.
- **Máy:** đúng đời, đúng phiên bản. Ví dụ Lenoir 1860, Otto 1876 và Toyota 2018 là ba máy khác nhau.
- **Cơ cấu hoặc hiện tượng:** ví dụ tay quay – thanh truyền, van, đánh lửa, nén, truyền nhiệt, nứt mỏi.
- **Vấn đề kỹ thuật:** video How là nguyên lý; video Why là kiểu hỏng, chỗ hỏng và điều kiện xảy ra.

### 2b. Tìm nguồn: kho kiến thức trước, web sau
Studio có **kho kiến thức kỹ thuật dùng chung mọi kênh**: `studio/kb/` (lõi chung + 18 ngành, mỗi mục có số liệu, tỉ lệ để vẽ, cách vẽ, nguồn) và công cụ `studio/tools/kb.py`. Cách dùng: `studio/kb/README.md`; tiến độ và việc còn lại: `studio/kb/PROGRESS.md`. (Thư viện cũ `refs/sources/` của kênh đã chuyển vào đây.)
1. **Tra kho trước:**
   - theo mã (nhanh và chắc nhất): `python3 ../tools/kb.py get automotive/component/piston`;
   - theo câu: `kb.py find "tỉ lệ van so với xi lanh" [--field automotive] [--status verified]`, thêm `--sources` để tìm cả thẻ nguồn;
   - nối một câu kịch bản với các mục liên quan: `kb.py link "<câu>"`.
2. **Dùng số theo trạng thái mục:**
   - `verified`: dùng thẳng cho hồ sơ và bộ vẽ, trích nguồn theo `src`;
   - `estimate` / `draft`: dùng được nhưng ghi "ước lượng" trong hồ sơ và báo người dùng; ưu tiên nâng mục đó lên verified trước khi dựng;
   - số trong `to_verify`: **không dùng** cho tới khi mở nguồn xác nhận;
   - số có `basis: reference_product` là của một mẫu cụ thể, không phải dải ngành: ghi rõ mẫu trong hồ sơ.
   Số của máy cụ thể trong video (`refs/<máy>.json`) luôn được ưu tiên hơn giá trị điển hình của kho.
3. **Thiếu thì tìm trên web** theo thứ tự tin cậy (nguồn tin cậy riêng của từng ngành ghi ở mục `<ngành>/field` trong kho):
   - Tier 1: TCDS EASA/FAA/CAA; báo cáo điều tra (ATSB, NTSB, BEA…); trang kỹ thuật hoặc thông cáo của hãng; tiêu chuẩn ISO (phần tóm tắt công khai).
   - Tier 2: bằng sáng chế (có hình vẽ bộ phận, tốt cho máy cổ); bài báo khoa học; sách kỹ thuật và giáo trình .edu; sách cũ đã hết bản quyền (Project Gutenberg).
   - Tier 3: bách khoa có biên tập (Britannica), bảo tàng, trang chuyên ngành.
   - Bản vẽ đo đạc HABS/HAER (Thư viện Quốc hội Mỹ) thuộc phạm vi công cộng, rất tốt cho cầu, nhà máy, máy hơi nước.
   Mở trang hoặc PDF để đọc, không dùng đoạn trích của kết quả tìm kiếm. Mỗi lượt chat chỉ có khoảng 200 lượt tìm web dùng chung (kể cả agent con): ưu tiên nguồn phủ nhiều mục.
4. **Ghi lại vào kho ngay:**
   - nguồn mới → thẻ `studio/kb/sources/cards/<id>.md` (số liệu diễn đạt lại, URL, tier, `license`, ngày mở; con số trích phải có trong thẻ);
   - kiến thức dùng lại được → sửa hoặc tạo mục (`kb.py new <ngành>/<loại>/<tên>`), mỗi số có `src`;
   - thuật ngữ mới → `studio/kb/glossary.tsv`;
   - chạy `kb.py check` (phải ĐẠT), rồi `kb.py pack` để gộp thẻ lẻ vào file gộp.
   Việc nâng nhiều mục cùng lúc (agent con, kiểm chéo số với thẻ nguồn, cách ly số đáng ngờ) theo `studio/tools/kb_research/` và hướng dẫn trong `studio/kb/PROGRESS.md`.
5. **Tài liệu dài** (sổ tay sửa chữa, báo cáo điều tra, sách cũ, bằng sáng chế): bỏ vào `studio/kb/sources/raw/` để tìm toàn văn. Chỉ được lưu nguyên văn khi `license` là `public_domain`, `official` hoặc `user_supplied`. Tài liệu có bản quyền thì chỉ lưu thẻ ghi chú.
   - Shell không tải được file từ web. Khi cần tài liệu dài, nhờ người dùng tải về `raw/`, rồi đưa vào phiên.
6. **Hai nguồn lệch nhau:** ghi cả hai và chọn nguồn tier thấp hơn (tin cậy hơn). Không có số liệu ngành thì dùng số của **một hãng / một mẫu sản phẩm rõ ràng nhất** và ghi rõ (quyết định của người dùng 28/11/2026). Không có cả hai thì ghi `"ước lượng"` kèm cách ước. Không bao giờ điền số theo cảm giác.
7. Ảnh và bản vẽ tìm được chỉ để tham khảo, phải vẽ lại. Không chép ảnh vào video, trừ khi giấy phép cho phép.

### 2c. Hồ sơ kỹ thuật `refs/<máy>.json`
Giữ 4 phần cũ: `sourced` (số liệu + tên nguồn), `urls`, `drawing_mm_approx` (vị trí ước lượng, ghi rõ là ước lượng) và `checks` (bất biến kiểm được bằng máy, mỗi mục `{"value", "source"}`). Thêm các phần sau, mỗi mục ghi id thẻ nguồn:

| Phần | Nội dung | Ví dụ (động cơ 4 kỳ) |
|---|---|---|
| `principle` | Nguyên lý trong 3–5 câu: chu trình, thứ tự sự kiện | nạp – nén – nổ – xả trong 720° trục khuỷu |
| `components` | Cây cụm → cụm con → chi tiết. Mỗi chi tiết ghi: chức năng, vật liệu, kiểu chuyển động (đứng yên, quay, tịnh tiến, lắc), nối với chi tiết nào | piston: tịnh tiến, hợp kim nhôm, nối tay biên qua chốt |
| `kinematics` | Các khớp (quay, trượt, cam, bánh răng), bậc tự do, khâu dẫn, tỉ số truyền | tay quay – thanh truyền – con trượt; trục cam quay bằng nửa trục khuỷu |
| `dimensions` | Kích thước chính và các tỉ lệ (mm), đánh dấu có nguồn hay ước lượng | đường kính × hành trình, tỉ số nén, tay biên/hành trình |
| `operating` | Thông số làm việc: vòng tua, áp suất, nhiệt độ, góc phối khí, góc đánh lửa | IO, IC, EO, EC theo độ trục khuỷu |
| `issue` | Vấn đề video truyền tải: cơ chế, vị trí, điều kiện, hậu quả, định luật trong `physics.md` | kích nổ: hỗn hợp cuối tự cháy khi nén cao |
| `must_show` | Những điều người xem phải thấy. Ở Bước 3 chúng thành claim | ở ĐCT piston gần chạm nắp (tỉ số nén 13) |
| `period_traits` | Đặc điểm của đời máy, để không vẽ lẫn | Lenoir: nằm ngang, tác dụng kép, van trượt, không nén |

Renderer đọc tham số vẽ từ `checks` và `dimensions`, không gõ cứng. Hậu kiểm L3 so hình với `checks`.

### 2d. Bản vẽ kỹ thuật cơ sở `refs/<máy>/drawings/`
Vẽ bằng SVG, đơn vị mm, **theo tỉ lệ thật**. Nét theo Bước 0c-C, gạch mặt cắt theo 0c-D. Mỗi máy tối thiểu có các bản vẽ dưới đây, chỉ những bản cần cho video:

| Bản vẽ | Dùng để | Quy ước |
|---|---|---|
| Hình chiếu vuông góc (đứng, cạnh, bằng) | dáng, tỉ lệ, các góc của rig | một phép chiếu cho cả bộ (góc thứ nhất hoặc góc thứ ba) theo ISO 5456-2, có ký hiệu; chỉ vẽ số hình chiếu cần thiết |
| Mặt cắt | bên trong máy, cảnh cắt lớp | gạch 45°; chi tiết kề nhau gạch ngược chiều; khí và chất lỏng để trống |
| Sơ đồ động học | khâu, khớp, chiều chuyển động; đầu vào cho `PHYS` | ký hiệu khớp và cơ cấu theo ISO 3952 (khớp quay, khớp trượt, cam, bánh răng) |
| Hình tách rời (exploded), khi cần | tên bộ phận, thứ tự lắp | tách dọc trục lắp, giữ thẳng hàng |
| Biểu đồ thời gian, khi máy có chu trình | khớp lời với pha máy (`KEYS`) | vòng phối khí theo độ trục khuỷu (IO, IC, EO, EC, đánh lửa); đồ thị p–V nếu cần |
| Bản vẽ vấn đề (video Why) | chỗ hỏng, kiểu hỏng, kích thước vết nứt | đánh dấu trên mặt cắt; ghi nguồn báo cáo |

- Mỗi bản vẽ ghi: kích thước chính (mm), id nguồn của từng kích thước, chữ **ƯỚC LƯỢNG** cạnh kích thước không có nguồn, ký hiệu phép chiếu, tên bộ phận.
- Kích thước trên bản vẽ phải khớp `checks` và `dimensions`. Máy kiểm đọc SVG và so số.
- Bản vẽ cơ sở là **nguồn hình học duy nhất**. Rig và cảnh đọc kích thước từ đây, không đo lại bằng mắt và không gõ số mới.
- Ghép một **trang tổng có chú thích** từng bộ phận (thay cho "ảnh mặt cắt có chú thích" trước đây) để người dùng đối chiếu.

### 2e. Kiểm và DUYỆT 0
- **Đối chiếu:**
  - mọi số trong `checks` và `dimensions` có thẻ nguồn mở được, hoặc ghi rõ ước lượng;
  - mọi câu có số, so sánh hay tên bộ phận đều có mục trong `must_show`;
  - `period_traits` không lẫn giữa các đời máy.
- **Kiểm độc lập:** nếu có công cụ subagent, một agent không làm hồ sơ kiểm lại `refs` với thẻ nguồn và URL. Lỗi số liệu phải xác nhận lại trước khi sửa.
- **Nguồn nói khác kịch bản** (con số, cơ chế): báo người dùng, không tự sửa lời (theo Bước 1). Nguồn gỡ được `[KIỂM]` thì báo kèm thẻ nguồn.
- **Gửi người dùng**, ghi rõ "bản vẽ kỹ thuật để duyệt":
  - bảng tóm tắt (máy → nguyên lý một câu → bộ phận chính → vấn đề cần truyền tải → điều phải thấy);
  - trang tổng bản vẽ;
  - danh sách ước lượng và các chỗ nguồn lệch nhau.
- **Dừng chờ duyệt** rồi mới sang Bước 3.

Quy tắc nhất quán: **hình và lời phải nói về cùng một cỗ máy**. Ví dụ: lời đọc nêu tốc độ của GE9X thì không để hình CFM56 mà không nói; video Why về Qantas 32 phải vẽ Trent 900 (3 trục), không dùng hình 2 trục.

## Bước 3. Phân cảnh (DUYỆT 1)

Phân cảnh xuất phát từ phác thảo truyện tranh đã duyệt (`sketches/<id>/`). Mỗi ô thành một hoặc vài shot, ghi id ô vào trường `sketch` của shot. Shot nào khác ý của ô thì nói rõ lý do trong bảng gửi duyệt. Chưa có phác thảo đã duyệt thì quay lại skill `viet-kich-ban`, mục 11b.

Viết `storyboards/<id>.json`:

```json
{"spec": "specs/<id>.json", "lang_timing": "en",
 "shots": [{"id": "fan-2", "seg": "fan", "from": 3, "type": "turbofan",
            "params": {"highlight": "bypass", "label": {"en": "Bypass duct", "vi": "Luồng khí vòng"}},
            "needs": "ghi chú việc còn thiếu (tuỳ chọn)", "fast": false}]}
```

Quy tắc:
- Mỗi shot ghi trường `cast`: nhân vật có mặt và việc của họ (nói, chỉ, cầm bảng ghi, phản ứng). Người đang nói (theo `who` của câu) phải có mặt, hoặc có huy hiệu nhỏ ở góc khi shot là chi tiết. Nhân vật không che bộ phận đang được giải thích.
- Mỗi shot bắt đầu ở một câu (`from` = chỉ số câu trong segment), kéo tới câu bắt đầu của shot sau. Shot đầu mỗi segment `from: 0`.
- Shot 2–12 giây (ước 150 từ/phút EN). Liệt kê nhanh thì đặt `"fast": true`.
- **Mọi chữ trên hình viết song ngữ** `{"en", "vi"}` (thêm `pt`/`es` khi làm các thứ tiếng đó). Tham số viết snake_case; build tự đổi sang camelCase.
- Con số trên hình cần nguồn như con số trong lời. Chưa có nguồn thì chỉ so sánh cao thấp (`show_values: false`).
- Shot liền nhau cùng loại cảnh sẽ chạy nối tiếp (không tắt/bật lại): tận dụng để video liền mạch.
- **Chống lặp:** không quá 2 shot liền nhau cùng một góc máy; một loại cảnh không quá 30% số shot; độ dài shot phải lệch (mỗi segment có ít nhất một shot dưới 3 giây và một shot trên 8 giây, và có khoảng lặng 1–2 giây sau ý quan trọng).
- **Hook:** khung đầu tiên đã có chuyển động trong 0,5 giây; không logo hay thẻ tiêu đề trước giây thứ 10; thương hiệu chỉ xuất hiện ở cuối, dưới 2 giây.
- **Thẻ biến thể** cho mỗi video (ghi trong storyboard): ẩn dụ hình riêng, bố cục chính riêng, một đoạn ghi chú viết tay mới; không trùng video liền trước để tránh bị coi là nội dung theo khuôn.

### 3a. Hợp đồng shot (bắt buộc)

Mỗi shot có trường `contract` khai báo hình sẽ nói gì để máy kiểm được:

| Trường | Giá trị | Ghi chú |
|---|---|---|
| `view` | side, top, front, section, schematic, chart, map, title | Một shot một góc nhìn |
| `tier` | setting (bối cảnh), context (ngữ cảnh), detail (chi tiết) | Xem 3c |
| `bg` | `paper` hoặc `env:<tên nền trong bg/>` | Giấy trơn chỉ cho detail, sơ đồ, biểu đồ, tiêu đề |
| `axes` | `{"x": "...", "y": "..."}` | Bắt buộc với side, top, map, chart; ghi nghĩa và đơn vị |
| `motion` | `[{"obj", "axis", "meaning"}]` | Nghĩa chuyển động phải trùng nghĩa trục |
| `colors` | `{"<đối tượng>": {"role", "kind"}}` | Vai trò lấy từ `color_roles` của style |
| `refs` | `{"<khoá>": "refs/<máy>.json#checks.<mục>"}` | Nguồn cho con số và số đếm trên hình |
| `claims` | danh sách khẳng định kiểm được | Xem bảng dưới |

| Loại claim | Ý nghĩa | Ví dụ |
|---|---|---|
| `count` | số bộ phận vẽ ra = giá trị trong refs | số trục = 3 |
| `exceeds` / `below` | lúc câu được đọc, giá trị vượt/dưới một vạch | kim vượt vạch giới hạn |
| `faster` | đối tượng a nhanh hơn b | khí ra nhanh hơn khí vào |
| `direction` | chiều chuyển động theo một thành phần (vx, vy) | dòng khí đi trái sang phải |
| `monotonic` | giá trị tăng (giảm) đều trong câu | độ cao tăng khi lấy độ cao |
| `visible` | đối tượng có mặt khi câu được đọc | ống dầu hiện khi lời nhắc ống dầu |
| `label_at` | đầu mũi tên nhãn nằm trong khung bao của vật | nhãn "Turbine" chỉ vào tuabin |
| `same_rotation` | giữ chiều quay giữa các shot | quạt không đổi chiều |

Quy tắc: mọi câu có con số, so sánh, chiều chuyển động hoặc số bộ phận phải có ít nhất một claim ở shot phủ câu đó (`"sent": <chỉ số câu>`, `"by": "start" | "end" | "all"`).

```json
{"id": "hook-1", "seg": "hook", "from": 0, "type": "climb_out",
 "contract": {"view": "side", "tier": "setting", "bg": "env:sky_city", "bg_inks": ["ink"],
   "axes": {"x": "ground distance", "y": "altitude, ft"},
   "motion": [{"obj": "plane", "axis": "y", "meaning": "altitude gain"}],
   "colors": {"flight_path": {"role": "annotation", "kind": "route"}},
   "claims": [{"id": "c1", "type": "monotonic", "obj": "plane.y_alt", "dir": "up"}]}}
```

### 3b. Quy tắc góc nhìn

| View | Trục | Được phép | Không được |
|---|---|---|---|
| side (nhìn ngang) | x: khoảng cách hoặc chiều dòng chảy; y: độ cao | trọng lực hướng xuống, lấy độ cao, dòng chảy theo một chiều cố định | vẽ vật nhìn từ trên rồi cho bay lên |
| top / map (nhìn từ trên, bản đồ) | x, y: mặt đất | đường đi, vòng bay chờ, vị trí | thể hiện độ cao bằng vị trí; độ cao chỉ ghi bằng chữ hoặc đồng hồ riêng |
| front (nhìn chính diện) | dọc trục máy | quay quanh tâm, đếm cánh, vòi | dòng chảy ngang khung; lần đầu phải ghi "nhìn từ phía trước" |
| section (mặt cắt) | theo mặt cắt | bên trong, tỉ lệ theo refs | bỏ vỏ mà không ghi "cắt" |
| schematic / chart | trục trừu tượng có đơn vị | chuỗi nhân quả, đồng hồ, mốc thời gian theo tỉ lệ ngày thật | cột không bắt đầu từ 0; mốc thời gian dàn đều khi ngày không đều |

- Một shot chỉ một góc nhìn. Đổi góc nhìn phải qua nhịp chuyển rõ (đẩy máy quay hoặc cắt kèm nhãn), không đổi giữa câu.
- Giữ chiều cố định trong cả video: dòng chảy đi một chiều, vật quay giữ chiều quay, màu giữ nghĩa ở mọi góc nhìn.

### 3c. Ba tầng cảnh và nền

| Tầng | Cho người xem biết | Nền |
|---|---|---|
| setting (bối cảnh) | ở đâu, lúc nào, to cỡ nào | môi trường đầy đủ: trời, mặt đất, thành phố, sân bay, xưởng |
| context (ngữ cảnh) | vật nằm ở đâu trong cỗ máy lớn | giản lược: cánh máy bay, vỏ máy cắt lớp, khung nhà |
| detail (chi tiết) | một bộ phận đang được giải thích | giấy trơn |

- Mỗi đoạn mở bằng setting hoặc context rồi đẩy máy vào detail; quay ra lại khi đổi sang bộ phận lớn khác.
- Detail ≤ `max_detail_share` (mặc định 60%) số shot. Mỗi đoạn có ít nhất một shot setting hoặc context, trừ đoạn toàn sơ đồ.
- Nền chỉ dùng mực trong `background_inks` (mặc định mực nét chấm halftone mật độ thấp ≤ 15% và vàng đất). Không dùng màu mang nghĩa (như cam = nóng, teal = lạnh) cho nền hay cho đường đi, mốc thời gian.
- Nền phải mang thông tin (nơi chốn, độ cao, quy mô, thời gian), không trang trí thuần. Không có hoa văn nền dưới nhãn, dưới vùng phụ đề, và trong 20 px quanh đối tượng chính.
- Chuyển động phụ (mây trôi, thị sai) chậm, ≤ 1/3 tốc độ chuyển động chính.
- Làm nền thành thư viện `bg/<tên>` dùng lại cho cả mùa; storyboard gọi bằng `bg: "env:<tên>"`.

### 3d. Kiểm hợp đồng (L1, trước render)

Chạy `python3 tools/postcheck.py storyboards/<id>.json --style style/<kênh>.json`. Phải 0 lỗi trước Duyệt 1. Bắt được: shot thiếu hợp đồng; nhìn từ trên mà có chuyển động độ cao; chuyển động không trùng nghĩa trục; nền giấy trơn ở cảnh bối cảnh; nền dùng mực mang nghĩa; đối tượng dùng sai vai trò màu (vd đường bay màu teal); refs không đọc được; claim sai loại; đoạn vào thẳng detail; detail quá tỉ lệ.

Chạy `python3 tools/check_storyboard.py storyboards/<id>.json --md` (kiểm phủ đủ câu, độ dài shot, loại cảnh có tồn tại, nhãn thiếu bản dịch). Gửi người dùng **bảng tóm tắt**: số shot, thời lượng, loại cảnh có sẵn / cần sửa / cần làm mới (kèm mô tả từng loại mới). **Dừng chờ duyệt.**

Loại cảnh có sẵn trong bộ dựng của mùa động cơ phản lực (tham số chính). Chủ đề khác thì xem thư viện `scenes/` của thư mục kênh:

| type | Tham số |
|---|---|
| `title` | title, subtitle |
| `turbofan` | highlight: all/fan/bypass/compressor/combustor/turbine/exhaust/shaft; label; spin (0 = đứng yên); broken; labels_cycle |
| `bars` | title, unit, items[{label, value, color: hot/cool}], show_values |
| `blade` | steps[], label (các bước hiện dần, shot sau giữ bước đã hiện) |
| `apu_start` | phase: apu/air_flow/ignite; labels{apu, starter, spark} |
| `compressor_zoom` | stages, particles: flow/squeeze, dense, in_label, out_label |
| `counter` | from, to, then, suffix, label (định dạng số theo ngôn ngữ tự động) |
| `ratio` | left, right, ratio, units[a, b] |
| `flame_vs_piston` | left, right |
| `loop` | steps[] |
| `thrust_arrows` | back, forward |
| `oil_pipe_crack` | phase: pipe/crack; thin_label, crack_label, design_label, actual_label |
| `machine`, `timeline`, `map`, `callouts` | xem `src/VideoFromScript.tsx` |

## Bước 4. Cảnh mới (chỉ khi cần)

- Viết component trong `src/scenes/`, đăng ký trong `SceneSpec` và `SceneView` của `src/VideoFromScript.tsx`, thêm vào `KNOWN` trong `check_storyboard.py`.
- Mỗi cảnh phải tự co giãn cho cả 16:9 và 9:16, và **9:16 có bố cục riêng** (ví dụ xoay máy đứng dọc), không thu nhỏ hình ngang.
- Hook không được gọi trong điều kiện (gọi hết rồi mới chọn giá trị).
- Chuyển động lặp (quạt quay, hạt khí) dùng `useGlobalFrame()` để không giật khi qua shot; hiệu ứng xuất hiện bỏ qua khi `useScene().continued`.
- Chữ trên hình đánh dấu `data-text` để máy kiểm đo được; nhãn dùng `Tag` (tự trượt vào trong khung).
- **Ghi trạng thái cho hậu kiểm:** mỗi cảnh ghi, ở mỗi khung vẽ (12 lần/giây), một dòng JSONL vào `qa/state/<id>.jsonl`: `{"t", "shot", "si" (câu đang đọc), "objs": {"<id>": {"value", "x", "y", "vx", "vy", "count", "angle_vel", "bbox", "tip"}}}` cho mọi đối tượng có trong `claims`. Tham số vẽ (số trục, số tầng, kích thước) đọc từ `refs/<máy>.json#checks`, không gõ cứng.
- Hiệu ứng, nhãn, chuyển cảnh trong shot chạy theo mốc câu (`si`, thời gian trong câu), không theo đồng hồ chung của video.
- **Kiểm vật lý trước khi gửi duyệt cảnh:** chụp 5 khung trải đều mỗi shot động, rồi soát theo luật dựng cảnh trong `physics.md`:
  - nền có trôi khi máy quay đứng yên không;
  - bánh xe quay có khớp quãng đường không;
  - xe có đâm xuyên vật khác không;
  - thanh, cần có đổi chiều dài không;
  - khí có nguội khi giãn không;
  - vòng p–V có khép đúng không;
  - hạt khí có vào và ra đúng cửa không, có dồn chặt khi nén không, có hạt nào xuyên thành không;
  - máy 2 kỳ: cửa xả có mở trước cửa chuyển không;
  - khói có nổi lên và toả rộng không;
  - kỳ đang chạy có trùng câu đang đọc không;
  - tỉ số nén đo trên hình (chiều cao khí ở ĐCD chia ĐCT) có bằng refs không (±5%); tỉ số tay biên/hành trình có đúng refs không, hoặc đúng 1,7 nếu đang ước lượng;
  - máy cổ có đúng kiểu của thời đó không (nằm ngang hay đứng, van trượt hay van nấm, có nén hay không);
  - cảnh có đạt chuẩn vẽ ở Bước 0c và ngang khung chuẩn cùng loại không.

  Sai thì sửa trước khi gửi.
- Gửi ảnh từng cảnh (16:9 + 9:16) và một **clip chuyển động ngắn**, ghi rõ là **"để duyệt"**. Dừng chờ duyệt nếu là loại cảnh mới.

- Cảnh mới, nền mới (`bg/`) và refs mới lưu vào thư mục kênh để mùa sau dùng lại.

## Bước 5. Giọng và mốc thời gian

- Kênh có hai giọng theo hai nhân vật: mỗi câu đọc bằng giọng của nhân vật ở `who`. Cần hai Voice ID, ghi trong `characters/`. File timings ghi thêm người nói cho từng câu. Khi đổi người nói, để khoảng nghỉ dài hơn một chút so với giữa hai câu của cùng một người.
- Giọng chính: **ElevenLabs Eleven v4 (`eleven_v4`) với bản clone chuyên nghiệp từ giọng của người dùng**, đọc cả EN, VI và PT/ES. Người dùng thu bản clone bằng tiếng Việt (giọng Việt giữ nguyên, các thứ tiếng khác ra accent bản xứ). Cần Voice ID từ người dùng; API key chỉ để trên máy họ, không đưa vào chat.
- Đầu ra của bước giọng luôn là: `public/audio/<id>.<lang>.mp3` và `audio/<id>.<lang>.timings.json` dạng `{"<seg>": [[start, end], ...mỗi câu]}`. Đọc từng câu riêng, nghỉ sau mỗi câu theo ý (ngắn sau câu nghi vấn, dài sau con số quan trọng; `GAP` chỉ là mức mặc định, ghi từng khoảng nghỉ vào timings), thêm `PAD_END` (0,6 giây) sau câu cuối mỗi segment (phải khớp `PAD_END` trong `build.py`).
- Chưa có Voice ID: dùng giọng tạm `python3 tools/voice_placeholder.py specs/<id>.json --lang en` để chạy thông quy trình. Tiếng Việt chưa có giọng tạm offline: render không tiếng, có phụ đề, và nói rõ.

### 5a. Tạo giọng bằng ElevenLabs (đã chạy thật)

Giọng đã chốt (ghi trong `characters/how_why.json`):

| Nhân vật | Giọng | Voice ID |
|---|---|---|
| HOW | Brian Scott, Conversational warmth | `nDMm8uCyjyUSJ3LIO1oD` |
| WHY | Jennica, người dẫn phim tài liệu, giọng tò mò | `GrGZY9w6IXhm3DAtiPXT` |

Model `eleven_v4`. Dự phòng bằng Grok: leo cho HOW, ara cho WHY. Khi chạy thật người dùng sẽ có tài khoản Premium và có thể có giọng clone; khi đó thay Voice ID trong `characters/`.

1. **Kiểm credit trước.**
   - Gọi `account_get_usage` trước mỗi đợt lớn.
   - Chi phí xấp xỉ 1 credit mỗi ký tự, nhân với số take. Ví dụ video 10 phút khoảng 7.500 ký tự: 2 take tốn khoảng 15.000 credit, vượt gói Free (10.000/tháng).
   - Không đủ credit thì báo người dùng **trước khi** chạy.
   - Nếu người dùng nói vẫn còn credit, đưa workspace ID và link flow để họ đối chiếu: connector có thể đang nối với một tài khoản khác với tài khoản họ mở trên trình duyệt.
2. **Mỗi đoạn chỉ tạo 1 take.**
   - Người dùng đã chốt: luôn truyền `generations_count: 1` cho mọi lần gọi `creative_generate_speech`.
   - Mặc định của công cụ là 2 take, tức hai bản đọc gần như giống nhau của cùng một đoạn. Như vậy tốn gấp đôi credit trong khi chỉ dùng một bản.
   - Chỉ tạo thêm take khi người dùng yêu cầu cho một đoạn cụ thể, ví dụ đoạn đọc sai nhấn.
   - Nếu một lần gọi bị ngắt giữa chừng, đọc `creative_get_flow` xem đã có node cho đoạn đó chưa. Chưa có thì gửi lại, đã có thì không gửi.
3. **Không đọc câu còn chỗ trống.** Câu có `[KIỂM]` hoặc thiếu dữ liệu (vd "That video comes out on [ngày]") phải được sửa thành câu đọc được trước khi tạo giọng. Sửa cùng lúc ở spec, CSV lồng tiếng và cả hai thứ tiếng, rồi báo người dùng đã sửa gì.
4. **Gom lời theo (đoạn, người nói).**
   - Mỗi lần tạo là một đoạn của một người nói, không phải từng lượt nói (video dài: 24 lần tạo thay cho 88 lượt nói).
   - Giữa các lượt nói trong cùng lần tạo, để một dòng trống.
   - Danh sách gom ghi vào `voice_chunks.<lang>.json`.
5. **Gửi lần lượt, mỗi lần một nhóm nhỏ.**
   - Gói Free: tối đa 2 lần tạo mỗi phút, gửi từng cái một (nghỉ khoảng 60 s giữa các nhóm).
   - Gửi 6 cái song song sẽ chạm giới hạn mỗi phút, rồi tài khoản bị khoá vì "hoạt động bất thường".
   - Ghi session id vào `voice_sessions.<lang>.txt` ngay sau mỗi lần gọi.
6. **Kiểm từng take.**
   - Lệnh gọi trả về thành công chưa có nghĩa là đã có giọng.
   - Sau mỗi nhóm, gọi `creative_get_flow_run_status` xem take là `completed` hay `failed` (lý do có thể là hết credit, bị khoá hoặc lỗi mô hình).
   - Không gọi lại một lần tạo đã bắt đầu.
7. **Tải về ngay.**
   - Link hết hạn sau khoảng 2–3 giờ (xem `Expires=` trong URL). Hết hạn thì lấy link mới bằng `creative_get_flow_run_status`, không tạo lại.
   - Chrome chặn tải nhiều file tự động, còn tải từ miền khác thì bị CORS chặn. Cách làm:
     - Trên trang thuộc chính miền `elevenlabsusercontent.com`, `fetch` tất cả file.
     - Ghép thành **một** blob: dòng đầu là JSON `[[tên, kích thước], …]`, sau đó là các file nối liền.
     - Chèn một nút lớn lên trang rồi **bấm bằng chuột thật** (`computer` → `left_click`).
     - Đưa file `.bin` từ `~/Downloads` về bằng `device_stage_files`, rồi tách theo phần đầu JSON.
   - Trình duyệt tích hợp trong app không lưu file vào `~/Downloads`. Gọi `a.click()` bằng script sẽ bị chặn.
8. **Cắt thành từng lượt nói.** `render/video/split_chunks.py` dùng `tools/align.py` tìm ranh giới câu, rồi cắt mỗi lượt nói thành `<file>.<lang>.wav` cho `build.py`. Lượt nào thiếu file thì `build.py` ước thời lượng và để im lặng (vẫn có phụ đề).
9. **Lưu file.** Lưu mp3 gốc vào `audio/<id>/` của thư mục kênh. Không lưu MP4 vào thư mục kênh.
10. **Khi dịch vụ chạm giới hạn:**
    - Dừng ngay, báo đã xong bao nhiêu đoạn và còn thiếu những đoạn nào.
    - Đưa hai lựa chọn: ghép bản nháp với phần đã có (thiếu tiếng nhưng có phụ đề), hoặc chờ thêm credit hay tài khoản.
    - Không tìm cách lách giới hạn.

### 5b. Khớp câu với giọng thật

- **Không tách câu bằng "N−1 khoảng lặng dài nhất".** Giọng thường nghỉ ở dấu phẩy trong câu ngắn ("Stroke three, power."), nên cách này tách sai. Dùng `tools/align.py`: quy hoạch động chọn ranh giới sao cho thời lượng mỗi câu gần với độ dài dự kiến (số chữ, cộng phần nghỉ ở dấu phẩy), ưu tiên khoảng lặng dài. `build.py` và `build_short.py` đều đã gọi `align`.
- **Kiểm sau khi tách:** in tốc độ đọc từng câu. Câu nhanh hơn khoảng 260 từ/phút hoặc chậm hơn khoảng 90 từ/phút thường là tách sai (câu liệt kê hoặc câu rất ngắn có thể chậm hơn bình thường).
- **Chụp khung ở giữa các câu quan trọng** (đang ở kỳ nào, cửa nào mở) rồi ghép thành ảnh tổng hợp để soát lời với hình.
- **Thời lượng theo giọng thật khác nhiều so với ước tính** (short ước 2:56, thật 2:24). Lịch quay máy `KEYS` phải bám theo mốc câu, không bám theo giây tuyệt đối.
- **Câu tả một khoảnh khắc thì giữ máy ở đúng pha đó.** Ví dụ "While the exhaust port is still open…" thì máy phải dừng chậm ở lúc cửa xả và cửa nạp cùng mở, không để chạy tự do.

## Bước 6. Ghép và render

```
python3 tools/build.py storyboards/<id>.json --lang en --timings audio/<id>.en.timings.json
python3 tools/build.py storyboards/<id>.json --lang vi            # không --timings thì ước theo tốc độ đọc
```

- Có Remotion: `npx remotion render src/index.ts <Composition> out/<id>.<lang>.16x9.mp4`.
- Không có: bundle `qa/clip.tsx` bằng esbuild (alias `remotion` → `preview/shim/remotion.tsx`, các font → `preview/shim/font.ts`, xem README), rồi `python3 qa/render_full.py src/scripts/generated/<id>.<lang>.json out/<id>.<lang>.16x9.mp4 [--vertical]`. Khoảng 10 phút cho video 5 phút; chạy nền và chờ xong rồi mới trả lời.
- Clip mẫu: render ở độ phân giải thật (1920×1080 hoặc 1080×1920) rồi mới thu nhỏ; render thẳng 720p làm chữ và phụ đề to bất thường.
- **Nối các đoạn render không dùng `concat -c copy`.** Cách này làm video ngắn đi (144 s còn 142,6 s), nên tiếng lệch dần khỏi hình. Phải encode lại với `-vf setpts=N/(FPS*TB) -r FPS`; `render.py` và `render_short.py` đều đã sửa. Trước khi ghép tiếng, kiểm `ffprobe` thời lượng đúng bằng số khung chia FPS.
- **Render dài có thể bị dừng khi môi trường khởi động lại** (video 9 phút cần khoảng 7 phút render). Sau mỗi lần render, so thời lượng MP4 với `total` của timeline. Lệch nghĩa là chưa xong, phải render lại. Không gửi file chưa kiểm.
- **Ghép tiếng:** `mux_short.py` / `mux_long.py` đặt từng file giọng đúng mốc `at` trong `clips.json`, chuẩn hoá loudnorm hai lượt về −14 LUFS (đỉnh thật −1,5 dB). Đo lại bằng `ebur128`.
- **Phụ đề trong suốt (mặc định của kênh):**
  - Không có hộp nền, không có chip tên người nói.
  - Chữ trắng, đậm 800, cỡ 52 px (video dọc).
  - Viền `#1F2328`, `stroke-width` 7, `paint-order="stroke"`.
  - Thêm `letter-spacing` 1 và `word-spacing` 12, vì viền dày làm mất khoảng trắng giữa các từ.
  - Sau khi đổi kiểu, cắt riêng vùng phụ đề ở độ phân giải thật để xem.

## Bước 7. Kiểm và giao (DUYỆT 2)

0. **Cổng chống "chất AI"** (làm trước các mục dưới): phong cách phẳng thì đếm màu mực trong ảnh chụp ≤ 4 cộng giấy và không có gradient; phong cách bán tả thực thì ánh sáng đúng một hướng và màu nghĩa (nóng, lạnh) chỉ nằm trên đối tượng đúng vai trò; nhân vật đúng bản thiết kế đã duyệt; không quá 2 shot liền cùng góc; một loại cảnh ≤ 30%; khung đầu có chuyển động; che tiêu đề và thương hiệu rồi xem một khung có nhận ra là video của kênh không; đọc to hook xem có giống đọc dàn ý không. Mục nào trượt thì sửa trước khi giao.

1. `sh qa/run.sh src/scripts/generated/<id>.<lang>.json 0.05,0.6` cho từng thứ tiếng: bắt khung trống, chữ tràn mép, chữ đè nhau (kể cả phụ đề), chữ < 28px. Sửa đến khi 0 lỗi.
2. Máy kiểm có điểm mù (chỉ vài thời điểm mỗi shot, chỉ 1080p, không thấy chuyển động). Tự xem ảnh tổng hợp và trích vài khung từ MP4 (`ffmpeg ... tile`), kiểm tiếng có thật (`volumedetect`), độ dài video = độ dài giọng.
3. **Đối chiếu video với kịch bản (cổng khớp kịch bản).** Làm sau mỗi lần render, trước khi đưa người dùng xem:
   - Tạo gói review cho từng segment: với mỗi câu, cắt 3 khung (đầu, giữa, cuối câu, theo mốc giọng thật hoặc ước 150 từ/phút), kèm `pack.json` (lời EN/VI, `visual`, `sources`, shot và `params`) và một ảnh tổng hợp mỗi câu một hàng (`tools/make_review_packs.py`).
   - Kiểm máy (`tools/check_video_vs_script.py`): độ dài shot, mức chuyển động giữa các khung (bắt shot đứng yên), thời lượng mỗi loại cảnh, con số trên hình có trong `sources` không.
   - Chấm từng câu theo 7 tiêu chí: khớp nội dung, đủ ý, đúng lúc, chữ trên hình, nhất quán, nhịp và lặp, phong cách. Mức lỗi: Cao (hình sai kỹ thuật, nói ngược lời, chữ sai hoặc số không nguồn, che phụ đề), TB (ý chính không có hình, trễ trên 1 s, đứng yên quá lâu), Thấp (thẩm mỹ). Mỗi lỗi kèm phương án làm được ngay: đổi `params` shot nào, tách shot ở `from` nào, cảnh mới nào, hoặc câu thay thế.
   - Nếu có công cụ subagent: chia segment cho 3–4 agent chấm song song theo cùng một file brief, mỗi agent ghi `review/findings/<seg>.md`. Lỗi mức Cao phải được tự xác nhận lại (đọc code renderer hoặc xem khung) trước khi đưa vào báo cáo, không để agent tự chấm chính phát hiện của mình.
   - Cổng (người dùng chỉnh được ngưỡng): câu khớp ≥ 90%; 0 lỗi Cao; 0 shot đứng yên quá 6 s; một mẫu cảnh không đứng liền quá 15 s; loại cảnh dùng nhiều nhất ≤ 30% thời lượng; 0 chữ trên hình còn `[KIỂM]` hay chưa có nguồn.
   - Chưa qua cổng thì tự sửa (renderer trước, vì một lỗi gốc ảnh hưởng nhiều shot, sau đó tới phân cảnh), render lại, chấm lại. Cần cảnh mới hoặc sửa lời thì dừng hỏi người dùng (Duyệt 1).
   - Qua cổng rồi mới viết **bản review** (doc) để người dùng duyệt: kết luận kèm điểm khớp, biểu đồ điểm theo segment so với ngưỡng, lỗi gốc đã sửa và còn lại, lỗi kịch bản và nguồn, giới hạn của cách chấm. Mỗi vòng cập nhật cùng doc đó, không tạo doc mới.
3b. **Hậu kiểm năm lớp** (sau cổng khớp kịch bản, trước khi giao):
   - **L1 Hợp đồng:** chạy lại L1 nếu phân cảnh đã đổi.
   - **L2 Vật lý** và **L3 Tài liệu:** `python3 tools/postcheck.py storyboards/<id>.json --style style/<kênh>.json --state qa/state/<id>.jsonl`. L2 kiểm claim trên trạng thái đã ghi (vượt vạch, nhanh hơn, chiều chuyển động, tăng đều, có mặt, nhãn chỉ đúng vật, chiều quay). L3 so số đếm và con số trên hình với `refs/<máy>.json#checks`.
   - **L4 Agent độc lập:** một agent không tham gia dựng xem khung đầu, giữa, cuối của mỗi câu, cùng lời, `contract` và `refs`. Nó kiểm năm nhóm: góc nhìn và trục, vật lý cơ bản (bảng dưới), khớp tài liệu, khớp lời, màu đúng vai trò. Mỗi lỗi phải ghi mốc thời gian và trái với tài liệu hay claim nào. Lỗi Cao phải được xác nhận lại bằng code hoặc khung hình trước khi chặn.
   - **L5 Đo hình bằng bộ đệm id.** Render thêm một lượt ẩn, mỗi vật tô một màu phẳng riêng, rồi đo từng vật ở từng khung (`tools/shape_check.py`, chưa có thì tạo và lưu vào `tools/`):

     | Kiểm | Cách đo | Ngưỡng (ngưỡng kênh) |
     |---|---|---|
     | Méo hình | tỉ lệ khung bao so với bản thiết kế ở cùng góc | ±10% |
     | Xuyên vật | hai vật rắn chồng điểm ảnh, trừ cặp được khai báo (tay cầm đồ) | 0 |
     | Chạm đất | đáy vật so với mặt đất hoặc độ cao lơ lửng khai báo | ±3 cm |
     | Vật chính đủ rõ | diện tích của vật được câu nhắc tới | ≥ 25% khung (bối cảnh), ≥ 50% (chi tiết) |
     | Bị che | phần vật chính bị vật khác che | ≤ 20% |
     | Nhân vật đè vật chính | chồng khung bao | 0 |
     | Giật, phình | thay đổi vị trí và độ to giữa hai khung | độ to ≤ 8% mỗi khung, không nhảy vị trí |
     | Bánh quay ngược mắt | `Δθ` mỗi khung so với nửa góc giữa hai nan | không vượt, hoặc đã vẽ nan mờ |
     | Hình học | chiều dài thanh, tỉ số nén, số bộ phận so với refs | khớp (tỉ số nén ±5%) |
     | Mức chi tiết | mật độ cạnh của vật so với mức yêu cầu theo độ to | đạt |

   - **Cổng:** L1–L3 hoặc L5 có lỗi thì không giao. L4 có lỗi Cao đã xác nhận thì không giao. Kết quả ghi vào bản review thành mục "Hậu kiểm", liệt kê lỗi theo lớp kèm phương án sửa.
   - Giới hạn cần nói với người dùng: L1–L3 chỉ kiểm được điều đã khai báo hoặc đã ghi; L4 có thể bỏ sót. Người xem cả video vẫn là bước cuối.

   Bộ luật vật lý cơ bản (chọn theo lĩnh vực, khai báo thành claim):

   | Luật | Kiểm thế nào |
   |---|---|
   | Trọng lực hướng xuống trong nhìn ngang | `direction` của vật rơi, `vy` dương (xuống) |
   | Bảo toàn dòng chảy: chỗ hẹp chảy nhanh; vào bao nhiêu ra bấy nhiêu | `faster` giữa đoạn hẹp và đoạn rộng |
   | Chiều dòng chảy cố định trong cả video | `direction` ở mọi shot có dòng chảy |
   | Vật quay giữ chiều quay | `same_rotation` |
   | Kích thước và số đếm theo tài liệu (±10% với kích thước) | `count`, so tỉ lệ với `checks` |
   | Đồng hồ, thanh đo khớp lời (vượt, dưới, tăng, giảm) | `exceeds`, `below`, `monotonic` |
   | Mốc thời gian theo tỉ lệ ngày thật, trái sang phải | `monotonic` trên vị trí x của các mốc |
   | Nhãn chỉ đúng vật được gọi tên | `label_at` |

4. Giao: file MP4 ghi rõ **"thành phẩm"**, kèm bảng ngắn: file, độ dài, có tiếng hay chưa, giới hạn còn lại (nhãn `[KIỂM]` chưa gỡ, phần hình ước lượng, chỗ hình và lời lệch máy). Người dùng xem cả video là bước duyệt cuối.

## Lỗi cần tránh

- Nhảy bước: dựng hình khi kịch bản, phác thảo hoặc phân cảnh chưa duyệt.
- Lưu bảng màu, khung chung, cảnh, nền hay refs ở chỗ tạm của phiên thay vì thư mục kênh: phiên sau mất hết.
- Coi danh sách cảnh có sẵn là đủ cho chủ đề mới, hoặc nói về bộ dựng như thể người dùng đã biết nó là gì.
- Vẽ máy theo cảm giác thay vì theo tài liệu.
- Cho vật chuyển động theo cảm giác thay vì theo `PHYS`. Các lỗi hay gặp:
  - piston chạy theo `sin` và tay biên co giãn;
  - nền trôi trong khi máy quay đứng yên;
  - xe xoay tại chỗ thay vì rẽ theo cung;
  - lửa cháy như ngọn nến thay vì chớp cháy khoảng 2 ms;
  - chuyển động dừng đột ngột;
  - khí là mảng màu đều tự hiện hoặc tự biến cả buồng;
  - hỗn hợp mới của máy 2 kỳ dâng như nước;
  - khói đi thẳng với kích thước cố định.
- Báo "video bị viền đen" mà chưa kiểm file. Khung xem trước của app nằm ngang nên tự chèn đen hai bên video dọc. Kiểm bằng `ffprobe` (1080×1920, SAR 1:1) và quét mép khung.
- Ước lượng độ dài, số câu, số từ thay vì đếm bằng script.
- Gửi ảnh duyệt hay clip mẫu mà không nói rõ, khiến người dùng tưởng là sản phẩm (sản phẩm luôn là một file MP4 liền mạch).
- Nhãn chỉ có tiếng Anh trong bản tiếng Việt; số viết kiểu 11,000 trong bản Việt.
- Shot cùng loại liền nhau mà cảnh bật lại từ đầu (giật, nháy).
- Hiệu ứng hoặc nhãn chạy theo đồng hồ chung của video (`int(t/1.5) % n`, nhãn đổi mỗi 2,2 s) thay vì theo mốc câu: hình sẽ nói khác lời.
- Mũi tên nhãn neo theo `highlight` thay vì theo bộ phận được nhãn gọi tên.
- Gộp nhiều câu có ý chính khác nhau vào một shot: chữ hiện trước lời và hình đứng yên quá lâu.
- Câu còn `[KIỂM]` đã được in thành nhãn trên hình.
- Gửi video cho người dùng review khi chưa qua cổng khớp kịch bản.
- Tự chọn màu, nền tối neon, hạt chấm đều và font mặc định thay vì đọc style token của kênh: đó là những dấu hiệu dễ nhận ra nhất của video làm bằng máy.
- Dùng chung một góc máy cho cả video (bản nháp đầu tiên lặp 28/64 shot một góc).
- Trộn phép chiếu trong một khung: máy bay vẽ nhìn từ trên nhưng bay lên trên một đường mặt đất.
- Cảnh bối cảnh dùng nền giấy trơn; nền hoặc đường đi dùng màu mang nghĩa (đường bay màu teal).
- Vẽ số bộ phận khác tài liệu (hai trục cho động cơ ba trục) vì tham số gõ cứng thay vì đọc `checks`.
- Kim đồng hồ chưa qua vạch trong khi lời nói "đã vượt giới hạn".
- Tạo giọng hàng loạt mà không kiểm credit trước, hoặc gửi nhiều lần tạo song song trên gói Free: tài khoản bị khoá giữa chừng.
- Coi lệnh gọi tạo giọng trả về thành công là đã có giọng, mà không kiểm trạng thái từng take.
- Tách câu theo khoảng lặng dài nhất, khiến phụ đề và kỳ máy lệch câu.
- Nối các đoạn render bằng `-c copy`, khiến tiếng trôi khỏi hình.
- Gửi MP4 khi chưa so thời lượng với timeline.
- Đọc thành giọng một câu còn `[KIỂM]` hoặc còn chỗ trống.
- Làm song song nhiều việc mà không theo thứ tự ưu tiên của người dùng. Lần này người dùng muốn xong video ngắn trước rồi mới đến video dài.
- Dựng hình dạng xe, nhà, máy bằng phép chiếu 3D tự tính, rồi để vật lướt sát máy quay. Kết quả là “mô phỏng 3D thô”, không phải animation (h2 bản thử ice_engine).
- Chiều cao xi lanh gõ cố định thay vì tính từ tỉ số nén và chiều cao cụm quay: hình cho tỉ số nén khoảng 1,6:1 trong khi lời nói về “bước nén”.
- Dùng một hàm xi lanh cho mọi đời máy (Lenoir 1860 vẽ giống máy 4 kỳ hôm nay).
- Kim loại tô một lớp chuyển màu dọc; mặt cắt không gạch; nét một độ dày cho mọi thứ.
- Nền là mảng xám trơn hoặc các khối nhà giống hệt nhau, không có lớp xa gần.
- Bản render dài quên nạp `fluids.js`, nên khí thành khối màu.
- Nhân vật dán đè lên cảnh POV hoặc chồng lên vật chính. Ở POV và cảnh chi tiết chỉ dùng huy hiệu góc.
- Gửi cảnh mới khi chưa đặt cạnh khung chuẩn cùng loại.
- Vẽ máy khi chưa có hồ sơ kỹ thuật và bản vẽ cơ sở được duyệt (Bước 2).
- Tìm lại trên web một nguồn đã có trong thư viện, hoặc dùng một nguồn mới mà không lưu thành thẻ. Phiên sau sẽ phải tìm lại và có thể ra số khác.
- Lưu nguyên văn tài liệu có bản quyền vào `studio/kb/sources/raw/`.
- Dùng số trong `to_verify` của kho, hoặc coi số `reference_product` là dải chung của ngành.
- Viết số vào mục kho mà thẻ nguồn không chứa con số đó (đổi đơn vị thì ghi cả số gốc hoặc đánh `derived`).

## Script hậu kiểm (`tools/postcheck.py`)

Tìm trong `tools/` của thư mục kênh trước. Chưa có thì tạo từ mã dưới đây và lưu vào đó. Đã thử: bắt đúng 5 lỗi thật của bản v4 (góc nhìn, nền, màu đường bay, số trục, kim đồng hồ) và không báo lỗi khi hợp đồng đúng.

Ví dụ `style/<kênh>.json` (phần dùng cho hậu kiểm):

```json
{"paper": "#F2EBDD",
 "color_roles": {
   "line":     {"ink": "ink",    "kinds": null},
   "annotation": {"ink": "ink",  "kinds": null},
   "hot_gas":  {"ink": "orange", "kinds": ["gas", "flame", "heat", "warning"]},
   "cool_air": {"ink": "teal",   "kinds": ["air", "coolant"]},
   "metal":    {"ink": "ochre",  "kinds": ["metal", "part", "ground"]}},
 "background_inks": ["ink", "ochre"],
 "max_detail_share": 0.6}
```

Ví dụ `refs/<máy>.json#checks`:

```json
{"checks": {"shafts": {"value": 3, "source": "EASA TCDS E.012"}, "fan_diameter_m": {"value": 2.95, "source": "EASA TCDS E.012"}}}
```

```python
#!/usr/bin/env python3
"""Hậu kiểm video theo hợp đồng shot (skill dung-video, Bước 3d và Bước 7 mục 3b).

L1  kiểm hợp đồng shot trong storyboard (chạy trước render):  postcheck.py storyboards/<id>.json --style style/<kênh>.json
L2+L3 kiểm trạng thái ghi lúc render + tài liệu:              postcheck.py storyboards/<id>.json --style ... --state qa/state/<id>.jsonl
Thoát mã 1 nếu còn lỗi. In bảng Markdown.

Hợp đồng mỗi shot (trường "contract"):
  view   : side | top | front | section | schematic | chart | map | title
  tier   : setting (bối cảnh) | context (ngữ cảnh) | detail (chi tiết)
  bg     : paper | env:<tên nền trong thư viện bg/>
  axes   : {"x": "...", "y": "..."}  (bắt buộc với side, top, map, chart)
  motion : [{"obj": "plane", "axis": "y", "meaning": "altitude"}]
  colors : {"<đối tượng>": {"role": "<vai trò trong style>", "kind": "<loại đối tượng>"}}
  refs   : {"<khoá>": "refs/<máy>.json#đường.dẫn"}
  claims : [{"id": "c1", "type": "...", ...}]   (xem CLAIM_TYPES)
Trạng thái (mỗi dòng JSONL): {"t": giây, "shot": id, "si": câu, "objs": {"<id>": {"value":.., "x":.., "y":.., "vx":.., "vy":.., "count":.., "angle_vel":.., "bbox":[x0,y0,x1,y1], "tip":[x,y]}}}
"""
import json, sys, argparse, re
from collections import defaultdict

VIEWS = {"side", "top", "front", "section", "schematic", "chart", "map", "title"}
TIERS = {"setting", "context", "detail"}
NEED_AXES = {"side", "top", "map", "chart"}
HEIGHT_WORDS = re.compile(r"altitude|height|elevation|độ cao|chiều cao", re.I)
CLAIM_TYPES = {"count", "exceeds", "below", "faster", "direction", "monotonic", "visible", "label_at", "same_rotation"}

def ref_value(path):
    f, _, key = path.partition("#")
    d = json.load(open(f, encoding="utf-8"))
    for k in key.split("."):
        d = d[k]
    return d["value"] if isinstance(d, dict) and "value" in d else d

def lint(sb, style):
    errs, warns = [], []
    roles = style.get("color_roles", {})          # vai trò -> mực, vd {"hot_gas": "orange", "route": "ink"}
    bg_inks = set(style.get("background_inks", ["ink", "ochre"]))
    shots = sb["shots"]
    by_seg = defaultdict(list)
    for s in shots: by_seg[s["seg"]].append(s)
    for s in shots:
        sid, c = s["id"], s.get("contract")
        if not c:
            errs.append((sid, "L1", "Thiếu contract")); continue
        v, tier, bg = c.get("view"), c.get("tier"), c.get("bg", "paper")
        if v not in VIEWS: errs.append((sid, "L1", f"view '{v}' không hợp lệ"))
        if v not in ("title", "chart", "schematic") and tier not in TIERS: errs.append((sid, "L1", "Thiếu tier (setting/context/detail)"))
        axes = c.get("axes", {})
        if v in NEED_AXES and not axes: errs.append((sid, "L1", f"view {v} phải khai báo axes"))
        if v in ("top", "map") and any(HEIGHT_WORDS.search(str(a)) for a in axes.values()):
            errs.append((sid, "L1", "Nhìn từ trên/bản đồ không có trục độ cao; đổi sang view side hoặc ghi độ cao bằng chữ"))
        for m in c.get("motion", []):
            mean, ax = m.get("meaning", ""), m.get("axis")
            if HEIGHT_WORDS.search(mean):
                if v in ("top", "map", "front"):
                    errs.append((sid, "L1", f"Chuyển động '{m.get('obj')}' mang nghĩa độ cao nhưng view là {v}"))
                elif v == "side" and not HEIGHT_WORDS.search(str(axes.get(ax, ""))):
                    errs.append((sid, "L1", f"Chuyển động độ cao trên trục {ax} nhưng axes.{ax} = '{axes.get(ax)}'"))
            elif ax and ax in axes and mean and mean.split()[0].lower() not in str(axes[ax]).lower():
                warns.append((sid, "L1", f"Chuyển động '{m.get('obj')}' ({mean}) không trùng nghĩa trục {ax} ('{axes[ax]}')"))
        for obj, spec in c.get("colors", {}).items():
            role, kind = (spec, None) if isinstance(spec, str) else (spec.get("role"), spec.get("kind"))
            r = roles.get(role)
            if r is None: errs.append((sid, "L1", f"Vai trò màu '{role}' của {obj} không có trong style")); continue
            kinds = r.get("kinds") if isinstance(r, dict) else None
            if kinds and kind and kind not in kinds:
                errs.append((sid, "L1", f"{obj} (loại '{kind}') dùng vai trò '{role}' ({r.get('ink')}), vốn chỉ dành cho {kinds}"))
        if bg == "paper" and tier in ("setting", "context"):
            errs.append((sid, "L1", "Nền giấy trơn chỉ dùng cho tier detail, sơ đồ, biểu đồ"))
        if bg.startswith("env:"):
            for ink in c.get("bg_inks", []):
                if ink not in bg_inks: errs.append((sid, "L1", f"Nền dùng mực '{ink}' (chỉ được {sorted(bg_inks)})"))
        for k, p in c.get("refs", {}).items():
            try: ref_value(p)
            except Exception as e: errs.append((sid, "L1", f"refs.{k} không đọc được ({p}): {e.__class__.__name__}"))
        for cl in c.get("claims", []):
            if cl.get("type") not in CLAIM_TYPES: errs.append((sid, "L1", f"claim {cl.get('id')} loại '{cl.get('type')}' không hỗ trợ"))
    for seg, ss in by_seg.items():
        first = next((s for s in ss if s.get("contract", {}).get("view") != "title"), None)
        if first and first.get("contract", {}).get("tier") == "detail":
            warns.append((first["id"], "L1", f"Đoạn '{seg}' vào thẳng tier detail; nên mở bằng setting/context rồi đẩy máy vào"))
    tiers = [s.get("contract", {}).get("tier") for s in shots]
    det = sum(1 for t in tiers if t == "detail") / max(1, len(tiers))
    if det > style.get("max_detail_share", 0.6):
        warns.append(("*", "L1", f"Tier detail chiếm {det:.0%} số shot (> {style.get('max_detail_share', 0.6):.0%})"))
    return errs, warns

def check_state(sb, state_path):
    errs = []
    rows = defaultdict(list)
    for ln in open(state_path, encoding="utf-8"):
        r = json.loads(ln); rows[r["shot"]].append(r)
    prev_rot = {}
    for s in sb["shots"]:
        c, sid = s.get("contract", {}), s["id"]
        R = sorted(rows.get(sid, []), key=lambda r: r["t"])
        if not R:
            if c.get("claims"): errs.append((sid, "L2", "Không có trạng thái ghi lại cho shot có claims"))
            continue
        def at(cl):   # các khung thuộc câu cl["sent"] (nếu có), lấy phần "by": start|end|all
            rr = [r for r in R if "sent" not in cl or r.get("si") == cl["sent"]] or R
            by = cl.get("by", "all")
            return rr[-max(1, len(rr) // 5):] if by == "end" else rr[:max(1, len(rr) // 5)] if by == "start" else rr
        def get(r, path):
            o, _, f = path.partition(".")
            return r["objs"].get(o, {}).get(f or "value")
        for cl in c.get("claims", []):
            t, cid = cl["type"], cl.get("id", "?")
            fr = at(cl)
            tgt = ref_value(c["refs"][cl["ref"]]) if cl.get("ref") in c.get("refs", {}) else cl.get("value")
            if t == "count":
                bad = [get(r, cl["obj"] + ".count") for r in fr if get(r, cl["obj"] + ".count") != tgt]
                if bad: errs.append((sid, "L3", f"{cid}: {cl['obj']} vẽ {bad[0]} nhưng tài liệu là {tgt}"))
            elif t in ("exceeds", "below"):
                a = get(fr[-1], cl["obj"]); b = get(fr[-1], cl["mark"]) if "mark" in cl else tgt
                if a is None or b is None or (a <= b if t == "exceeds" else a >= b):
                    errs.append((sid, "L2", f"{cid}: {cl['obj']}={a} chưa {'vượt' if t == 'exceeds' else 'dưới'} {cl.get('mark', 'giá trị')}={b} lúc câu nói"))
            elif t == "faster":
                fa = [abs(get(r, cl["a"] + ".vx") or 0) for r in fr]; fb = [abs(get(r, cl["b"] + ".vx") or 0) for r in fr]
                if sum(fa) <= sum(fb): errs.append((sid, "L2", f"{cid}: {cl['a']} không nhanh hơn {cl['b']}"))
            elif t == "direction":
                v = [get(r, cl["obj"] + "." + cl.get("comp", "vx")) or 0 for r in fr]
                if any((x > 0) != (cl.get("sign", 1) > 0) for x in v if abs(x) > 1e-6):
                    errs.append((sid, "L2", f"{cid}: {cl['obj']} đi sai chiều {cl.get('comp', 'vx')}"))
            elif t == "monotonic":
                v = [get(r, cl["obj"]) for r in fr if get(r, cl["obj"]) is not None]
                inc = cl.get("dir", "up") == "up"
                if any((b < a) if inc else (b > a) for a, b in zip(v, v[1:])):
                    errs.append((sid, "L2", f"{cid}: {cl['obj']} không {'tăng' if inc else 'giảm'} đều"))
            elif t == "visible":
                if any(cl["obj"] not in r["objs"] for r in fr): errs.append((sid, "L2", f"{cid}: {cl['obj']} không hiện khi câu {cl.get('sent')} được đọc"))
            elif t == "label_at":
                for r in fr:
                    tip = r["objs"].get(cl["label"], {}).get("tip"); bb = r["objs"].get(cl["obj"], {}).get("bbox")
                    if not tip or not bb or not (bb[0] - 8 <= tip[0] <= bb[2] + 8 and bb[1] - 8 <= tip[1] <= bb[3] + 8):
                        errs.append((sid, "L2", f"{cid}: mũi tên nhãn {cl['label']} không chỉ vào {cl['obj']}")); break
            elif t == "same_rotation":
                sgn = [1 if (get(r, cl["obj"] + ".angle_vel") or 0) > 0 else -1 for r in fr]
                k = cl["obj"]
                if k in prev_rot and sgn and sgn[0] != prev_rot[k]: errs.append((sid, "L2", f"{cid}: {k} đổi chiều quay so với shot trước"))
                if sgn: prev_rot[k] = sgn[-1]
    return errs

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("storyboard"); ap.add_argument("--style", required=True); ap.add_argument("--state")
    a = ap.parse_args()
    sb = json.load(open(a.storyboard, encoding="utf-8")); style = json.load(open(a.style, encoding="utf-8"))
    errs, warns = lint(sb, style)
    if a.state: errs += check_state(sb, a.state)
    print("| shot | lớp | mức | nội dung |\n|---|---|---|---|")
    for s, l, m in errs: print(f"| {s} | {l} | LỖI | {m} |")
    for s, l, m in warns: print(f"| {s} | {l} | lưu ý | {m} |")
    print(f"\nLỗi: {len(errs)} · Lưu ý: {len(warns)} · KẾT LUẬN: {'CHƯA ĐẠT' if errs else 'ĐẠT'}")
    return 1 if errs else 0

if __name__ == "__main__":
    sys.exit(main())
```

## Lưu ý về chi phí thời gian

Bước 4 (cảnh mới, máy mới) chiếm phần lớn thời gian. Kịch bản cùng chủ đề với cảnh đã có thì đi thẳng tới render. Khuyến nghị người dùng làm theo **mùa** (nhóm video cùng chủ đề) để dùng lại cảnh và `refs/`.