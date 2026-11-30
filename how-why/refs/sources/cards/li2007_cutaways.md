---
id: li2007_cutaways
title: Li, Ritchie, Agrawala, Curless, Salesin — Automatic Cutaway Illustrations of Complex 3D Models (SIGGRAPH 2007)
url: https://grail.cs.washington.edu/projects/cutaways/cutaways-SIG07.pdf
publisher: ACM SIGGRAPH 2007
tier: 2
license: notes
accessed: 2026-11-28
topics: cắt lớp, cutaway, cắt ống, cắt nêm, cửa sổ, bậc thang, góc nhìn
---
## Quy ước cắt lớp (diễn đạt lại)
- Phần hình hộp: hộp cắt thẳng theo trục chính của chi tiết.
- Ống dài hoặc vật đối xứng tròn: cắt ngang vuông góc trục (hướng cắt gợi chiều ống chạy tiếp); hoặc khoét hình nêm để giữ nhiều ngữ cảnh hơn.
- Vỏ mỏng (da, thân xe): khoét cửa sổ; mép gần đường viền đi theo đường viền, mép xa uốn theo độ cong bề mặt; minh hoạ kỹ thuật hay dùng mép răng cưa để báo đã cắt.
- Vật che phía trước cắt nhiều hơn vật phía sau, tạo bậc thang thể hiện thứ tự lớp; độ lùi mặc định 5% kích thước lớn nhất của khối cắt.
- Góc nhìn: đặt vật trọng tâm ở giữa, ít vật che nhất; xếp hạng góc theo số vật che trước, rồi theo diện tích chiếu của vật trọng tâm.
- Chỗ chênh độ sâu: tô tối một dải mảnh trên mặt phía xa (gần nhau thì dải hẹp đậm, xa nhau thì rộng mềm). Làm mờ và giảm bão hoà theo khoảng cách. Vật trọng tâm sáng hơn, phần khác giảm bão hoà.
- Bỏ mảnh vụn nhỏ còn lại sau cắt (bài báo dùng ngưỡng 10% thể tích khung bao mô hình).
