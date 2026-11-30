---
id: gooch1998_shading
title: Gooch, Gooch, Shirley, Cohen — A Non-Photorealistic Lighting Model for Automatic Technical Illustration (SIGGRAPH 1998)
url: https://users.cs.northwestern.edu/~bgooch/PDFs/gooch98.pdf
publisher: ACM SIGGRAPH 1998
tier: 2
license: notes
accessed: 2026-11-28
topics: đổ bóng lạnh ấm, kim loại, dải sáng tối, nét viền, nét trắng, một nguồn sáng
---
## Quy ước (diễn đạt lại)
- Đổ bóng lạnh–ấm (Gooch shading): mặt hướng về đèn ngả ấm (vàng/cam), mặt quay đi ngả lạnh (xanh), chỉ dùng tông giữa để nét đen và điểm sáng trắng vẫn nổi.
- Công thức phổ biến: I = (1 + L·N)/2 · K_cool + (1 − (1 + L·N)/2) · K_warm (ghi chú bài giảng NPR, Stony Brook).
- Kim loại: người minh hoạ vẽ các dải sáng tối xen kẽ, mô phỏng phản xạ dị hướng của kim loại gia công; dải chạy theo trục, dùng cả cho kim loại trơn.
- Nét: nét đen cho đường bao, đường viền và nếp gấp; đôi khi nét trắng ở nếp gấp bên trong như điểm sáng. Ba kiểu độ dày nét: một độ dày; đường ngoài đậm hơn; đổi độ dày dọc nét để nhấn phối cảnh.
- Hầu hết dùng một nguồn sáng và hiếm khi có bóng đổ.
- Trang luận văn: https://users.cs.northwestern.edu/~ago820/thesis/node12.html
