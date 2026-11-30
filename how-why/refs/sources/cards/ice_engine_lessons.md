---
id: ice_engine_lessons
title: Bài học bản thử ice_engine (đo nội bộ, 28/11/2026)
url: file://studio/how-why/render
publisher: How & Why (nội bộ)
tier: 4
license: notes
accessed: 2026-11-28
topics: lỗi vẽ, xi lanh, tỉ số nén, phép chiếu, xe tải, khí, Lenoir
---
## Số đo
- 44 loại cảnh / 79 shot; 2.559 con số gõ tay trong scenes.js; refs/ và bg/ trống; PHYS gọi 14 lần, Math.sin 14 lần.
- cylCut: Hc = 360k, rC = 60k, rodL = 190k → khoảng hở ở ĐCT 190k, hành trình 120k → tỉ số nén vẽ ra ≈ 1,6:1 (code nhiệt dùng 10:1).
- h2: xe tải dựng bằng phép chiếu 3D f = 800 px, lướt sát máy quay → cabin bẹp, tách thùng, bánh trước to gấp mấy lần bánh sau.
- Bản dài không nạp fluids.js → khí là khối màu phẳng.
- Máy Lenoir 1860 vẽ bằng cùng hàm xi lanh đứng có van nấm (sai đời máy).
