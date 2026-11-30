# Luật phong cách Vintage Dossier

Nguồn: `skills/VintageDossier-Pack/MASTER-PROMPT.md` mục 2, 3, 6, 7 và `00-setup/engine/src/styles/dossier/tokens.ts` (nguồn đúng cho màu, chữ, thời lượng). Phải cảm giác như nhau ở mọi video.

## Luật cứng
- 1920×1080, 16:9, 30 fps, H.264 + AAC. Độ dài = giọng đã cắt + 1,0 s.
- **Giọng điều khiển mọi thứ:** mốc từng từ; mọi hình và âm bắt đầu ở khung của từ (`round(giây × 30)`); không trôi. `timeline.json` (giây) là nguồn thời gian duy nhất.
- **Một thế giới liên tục mỗi chương:** phần tử nằm cố định trên bàn, máy quay lướt giữa chúng. Ảnh trước thu nhỏ và trượt sang bên khoảng 1 s trước khi ảnh sau đáp, máy quay lùi nhẹ rồi tiến vào ảnh mới. Bản đồ nằm trên cùng bàn; máy quay bay lên bản đồ (lùi → cung → tiến). Không cắt cứng, trừ một lần chớp sáng giữa các chương.
- **Không khuôn mẫu:** mỗi nhịp nghĩ 3 ý, chọn cái ít dùng nhất trong sổ; hai nhịp kề không chung bố cục, kiểu vào, chuyển động máy quay. Đổi mỗi video: seed bàn, bố cục thế giới, đường máy quay, vùng/thời kỳ bản đồ, bộ biểu tượng, thứ tự cơ chế.
- **Vệ sinh khung:** cách nhau ≥ 36 px giữa nhãn/phần tử; không cắt mép trừ khi đang trượt ra; không để nét vẽ dở khi nhịp kết thúc; không thêm gì mới trong 0,9 s cuối trước khi máy quay rời chỗ; không watermark, không giao diện debug. Tự xem ảnh khung trước khi cho người dùng xem.
- **Kỷ luật màu:** bàn than/nâu đỏ, giấy kem, mực, MỘT màu nhấn đỏ. Màu bản đồ chỉ cho nước đang nói tới (tấn công đỏ, bị tấn công xanh dương, đồng minh xanh lá, trung lập vàng đất). Không neon, không gradient hiện đại.
- **Trung thực:** điều chưa chắc trong nghiên cứu được nói rõ; không nghe được âm thanh (mức SFX đo bằng máy, tai người dùng quyết định); ảnh dưới 800 px nhìn mềm.
- **Sở hữu trí tuệ:** chỉ dùng ảnh công cộng/lưu trữ người dùng tải; không chép đồ hoạ, logo, nhạc của kênh khác.
- **Cấm:** slideshow cắt cứng; ảnh toàn màn hình phẳng không xử lý như bản in; giao diện hiện đại/neon/gradient; emoji; hiệu ứng "glitch" kiểu stock; nhạc nền; phụ đề/caption (chữ chỉ là nhãn máy chữ và thẻ ngày); hơn một màu nhấn ngoài bản đồ; hoạt hình NGƯỜI (biểu tượng chỉ là xe, vật, mũ); máu me.

## Phong cách
- **Bàn:** bề mặt than ấm lốm đốm (`desk.jpg`, seed mới mỗi video), tối góc nặng, hạt phim, nhấp nháy nhẹ, bụi, rung cổng phim.
- **Ảnh in:** viền kem 4,5%, nghiêng ±2 đến 6°, bóng sâu mềm, ghim đỏ trên đầu. Mặc định đơn sắc ấm; ảnh màu hoá giữ màu ấm (`prep_prints.py --color`). Đáp bằng cú rơi (scale 1,28 → 1, nghiêng rồi ổn định, bóng thu lại), spring damping 15, stiffness 140.
- **Nhãn máy chữ:** Courier Prime đậm, in hoa, giãn 0,08em, trên băng đen (#0e0c0a, chữ #efe6d2), 12 đến 30 ký tự/giây, con trỏ `_` nhấp nháy, tiếng gõ mỗi ký tự, chuông cuối dòng. Nhãn xếp chồng ở góc trên trái ảnh (tên / vai / ngày). Biến thể băng đỏ cho TARGET / KEY FACT.
- **Thẻ ngày:** ngày/tháng gõ nhỏ phía trên năm Libre Baskerville đậm cỡ 190 px; đường kẻ mảnh mọc ra; năm cuộn lên và đáp bằng dấu thịch; dấu chấm đỏ.
- **Bút đỏ:** ellipse run tay (0,5 s), gạch bỏ (0,3 s), gạch chân; tiếng bút.
- **Dây:** chỉ đỏ giữa các ghim, võng và đung đưa nhẹ, vẽ ra trong 0,4 s; có tiếng dây.
- **Dấu:** WAR DECLARED / CLASSIFIED / GUILTY / MISSING... Đập bằng spring, hoà multiply, rung nhẹ.
- **Bản đồ:** biên giới đúng năm (`fetch_basemap.sh <năm>` + `make_map.py`), tấm giấy cũ, lưới kinh vĩ, nhãn serif khắc. Khi nhắc một nước: viền sáng + màu loang (`CountryFocus`). Di chuyển = mũi tên đỏ (`Arrow`), tuyến (`RouteLine`), địa điểm nhấp nháy (`PulseMarker`). Biểu tượng hoạt hình cho hành động (xe tăng, máy bay ném bom, tàu, quân, tên lửa chỉ ở chủ đề hiện đại, lửa, nổ): mực và đỏ, phẳng, bóng mềm, bật vào kiểu nảy.
- **Máy quay:** luôn hơi động (tiến 3 đến 7% mỗi nhịp). Lướt giữa phần tử 0,5 đến 0,9 s ease-in-out (0,65, 0, 0,35, 1), điểm lùi giữa (zoom 0,55 đến 0,8), nghiêng 1 đến 2° tuỳ chọn; mờ theo tốc độ (tối đa 4 px). Rung va chạm cho tiếng súng/dấu (tắt dần 0,45 s).
- **Âm thanh:** nền máy chiếu −27 dB dưới mọi thứ; phím −17; chuông xuống dòng −22; giấy −14 đến −17; vút khi lướt −13 đến −19; bút −15; dây −15; dấu −9 đến −14; boom −8 (lớn) / nổ −15 đến −18 (bản đồ); máy bay −17; xe tăng −19; bíp −24 cho điểm nhấn. Giọng to nhất; mix cuối khoảng −16 đến −18 LUFS. Không nhạc.
- **Nhịp:** sự kiện hình mới mỗi 1,5 đến 3 s; máy quay đổi mỗi 4 đến 8 s; một khoảnh khắc bản đồ ít nhất mỗi phút khi địa lý quan trọng; thế giới mỗi chương 30 đến 120 s.

## Ngân hàng bố cục (xoay vòng, không bao giờ hai lần liền)
1 Thẻ ngày trên bàn trống · 2 Một ảnh chính + nhãn xếp chồng · 3 Hai ảnh cạnh nhau (so sánh) · 4 Ảnh thu sang bên, ảnh mới đáp (chuỗi) · 5 Bản đồ rộng → tiến vào vùng có sáng nước · 6 Bản đồ có mũi tên + biểu tượng (di chuyển/trận) · 7 Bảng chứng cứ: ảnh quanh thẻ giữa có dây · 8 Bảng ghim lên bản đồ (người ↔ nơi) · 9 Tài liệu/điện tín có gạch chân đỏ (trích dẫn) · 10 Thẻ số lớn cuộn (thương vong/tiền) · 11 Dải thời gian ảnh nhỏ có ngày dọc theo dây · 12 Dấu kết luận · 13 Bản đồ tuyến (trốn/hành trình) có chấm chạy · 14 Cắt cận trong ảnh có vòng đỏ (lộ chi tiết) · 15 Gạch bỏ lộ ra ("NOT X. Y.").

## Danh sách kiểm trước khi giao
Độ dài = giọng + 1 s · thử 10 từ: hình đáp đúng khung của từ · bảng khung mỗi 2 s của bản cuối và XEM (`contact_sheets.py out.mp4 qa --fps 0.5`) · không nhãn/mép bị cắt · không chồng chéo · không khung bàn trống quá 0,5 s · nước được tô sáng là nước đang nói · ngày, tên viết đúng (khớp `research.md`) · âm lượng −16 đến −18 LUFS, đỉnh thật dưới −1 dBTP · đã viết credits.

## Sự cố thường gặp
- `npm install` lỗi: kiểm đường tới registry (`npm run doctor`), thử lại; phiên bản được ghim.
- Thiếu font: font đến từ npm (@fontsource), không từ Google Fonts.
- Không thấy Chromium: `remotion.config.ts` tự tìm bản có sẵn; không có thì Remotion tải bản riêng.
- Máy chủ bản đồ bị chặn: xin người dùng ảnh bản đồ (gợi ý lệnh tạo ảnh: "antique 1930s engraved map of <vùng>, sepia paper, no text"), vẽ tô sáng bằng viền/điểm đặt tay.
- Căn mốc lỗi (pocketsphinx): xem mục `UNKNOWN WORDS`, thêm vào `spoken.json`; audio rất dài thì tách theo chương.
- React error #310: hook đứng sau `return null` sớm; chuyển hook lên trước.
- Render chậm hoặc bị giới hạn phiên: `render_long.sh` đoạn 60 s làm tiếp từ chỗ dừng.
- Container có thể tạm thời: bảo người dùng tải MP4 ngay khi giao.
