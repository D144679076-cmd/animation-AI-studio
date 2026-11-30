---
name: "viet-kich-ban"
description: "Dựng kịch bản video kênh How It Works & Why It Fails: chọn mẫu dẫn dắt, dàn ý có sơ đồ, lời đọc hai nhân vật How/Why có nguồn, phác thảo cảnh dạng truyện tranh, quy tắc từng thị trường US/UK/Brazil/Mỹ Latinh/Việt Nam, script kiểm tự động; mọi file lưu trong thư mục kênh của người dùng."
---

# Dựng kịch bản How / Why (v6)

Dùng khi cần lên dàn ý, viết hoặc sửa kịch bản cho kênh hoạt hình 2D **How It Works & Why It Fails**:
- video **How** giải thích một cơ chế;
- video **Why** kể một vụ hỏng có báo cáo điều tra.

Skill dừng ở kịch bản đã duyệt. Phân cảnh, dựng hình, giọng đọc là các bước sau, thuộc skill `dung-video`. Mọi file dùng lại (script kiểm, art bible, khung chung, kịch bản, phác thảo) nằm trong **thư mục kênh** của người dùng (mục 0). Nếu người dùng đính kèm một file spec có sẵn (vd `jet_engine.json`), hoặc thư mục kênh đã có spec của chủ đề, thì tiếp tục từ file đó.

## Quy trình: 5 bước, có 3 điểm dừng chờ duyệt

0. **Mở thư mục kênh** (mục 0) trước mọi việc khác.

1. **Bước 0, hỏi đầu vào** (mục 1 và 2).
2. **Thu dữ liệu và nguồn** (mục 3).
3. **Lập dàn ý có ngân sách từ** (mục 5). Chạy script kiểm ở chế độ dàn ý. **Dừng chờ người dùng duyệt.**
4. **Viết kịch bản** theo dàn ý đã duyệt, chạy script kiểm (mục 12), sửa đến khi không còn lỗi ngoài [KIỂM].
5. **Phác thảo cảnh dạng truyện tranh** (mục 11b) cho từng đoạn. Tự đối chiếu phác thảo với lời và ý tưởng, chấm mức rủi ro dựng hình cho từng ô (mục 8b), rồi giao kịch bản kèm bảng phác thảo và **bảng cảnh báo trình bày** nếu có ô rủi ro. **Dừng chờ người dùng duyệt cảnh, trả lời giữ hay đổi từng ô bị cảnh báo, và chờ người duyệt kỹ thuật gỡ [KIỂM].** Chưa duyệt phác thảo thì chưa sang skill `dung-video`.

Chỉ bỏ điểm dừng khi người dùng nói rõ "chạy thẳng", và ghi lại điều đó trong `status`.

## 0. Thư mục kênh (bắt buộc)

Người dùng phải có một **thư mục kênh** trên máy. Đây là nơi giữ mọi thứ dùng chung giữa các video: bảng màu, khung chung, script kiểm, tài liệu hình, cảnh đã dựng, kịch bản.

- Đầu mỗi phiên: hỏi đường dẫn thư mục kênh nếu chưa biết, xin quyền truy cập, rồi liệt kê nội dung.
- Người dùng chưa có thư mục: đề nghị tạo theo cấu trúc dưới đây. Không làm tiếp khi chưa có thư mục, trừ khi người dùng nói rõ bỏ qua; khi đó ghi điều này vào `status` của spec.
- Thư mục có file quy tắc riêng (`CLAUDE.md`, `README`): đọc trước và làm theo. Quy tắc của thư mục thắng mặc định của skill khi hai bên khác nhau.

| Đường dẫn | Chứa gì |
|---|---|
| `style/<kênh>.json` | Art bible: bảng màu, nghĩa màu, font, độ dày nét, độ lệch in chồng |
| `style/frame.json` | Khung chung: vùng an toàn, phụ đề, vị trí bộ đếm năm, đồng hồ, nhãn, thương hiệu |
| `style/samples/` | Khung mẫu đã dùng để chọn phong cách |
| `tools/` | `check_script.py`, `postcheck.py` và các script khác |
| `specs/` | `<id>.json` và bản đọc `<id>.kich_ban.md` |
| `sketches/<id>/` | Phác thảo truyện tranh của từng video (mục 11b) |
| `characters/` | Nhân vật dẫn chuyện của kênh: `README.md` (vai trò, ngoại hình, quy tắc) và `<kênh>.json` |
| `refs/`, `bg/`, `scenes/`, `storyboards/` | Do skill `dung-video` dùng và ghi |

- Đọc trước khi làm: `style/`, `tools/`, `specs/` có sẵn.
- Ghi vào sau khi làm: spec, bản đọc, phác thảo, và script kiểm nếu vừa tạo hoặc sửa.
- Không ghi vào thư mục kênh: ghi chép nghiên cứu thô, file video nặng, khoá API. Không commit git trừ khi người dùng yêu cầu.

## 1. Bước 0: các câu phải hỏi

Hỏi trong một lần, dùng câu hỏi lựa chọn nếu có công cụ. Bỏ qua câu nào người dùng đã trả lời.

1. **Chủ đề, loại video (How hay Why), video đi cặp.**
1b. **Gộp hay tách.** Mặc định gộp How + Why thành một video (`type: "how_why"`, 1.800–2.250 từ, khoảng 12–15 phút; phần sự cố nén lại). Chỉ tách thành hai video khi người dùng muốn đi cặp.
1c. **Mẫu dẫn dắt (template).** Luôn hỏi, không tự chọn. Chạy ba câu chọn nhóm ở mục 5c trên chủ đề, đề xuất 1–2 mẫu hợp nhất kèm một câu lý do, để người dùng chốt. Ghi vào trường `template` của spec (vd `"A"`, hoặc `"A+D"` khi ghép). Các mẫu:
   - **Nhóm 1, sự cố:** A. Sự cố dẫn đầu; E. Điều tra ngược.
   - **Nhóm 2, tò mò:** B. Kể chuyện gợi mở; C. Ngộ nhận; D. Đoán trước.
   - **Nhóm 3, cơ chế thuần:** F. Tiến hoá thiết kế; G. Một hành trình; H. Bốn nhịp êm.
   - **Khác:** người dùng tự mô tả.
2. **Thị trường chính.** Mặc định: US/UK.
3. **Track nào viết tay, track nào lồng tiếng tự động.** Mặc định: tiếng Anh và tiếng Việt viết tay; tiếng Bồ Đào Nha (Brazil) và tiếng Tây Ban Nha (Mỹ Latinh) lồng tiếng tự động.
4. **Độ dài mục tiêu.** Mặc định: How 8–10 phút (1.200–1.500 từ), Why 10–12 phút (1.500–1.800 từ). Ghi vào `target_words` nếu người dùng chọn khác.
5. **Dữ liệu tìm kiếm đã có cho từng thị trường chưa.** Thị trường nào chưa có thì ghi "chưa đo".
6. **Ví dụ địa phương muốn dùng**, nếu có.

**Nếu người dùng không trả lời hoặc vắng mặt:** dùng mặc định. Ghi đúng những gì đã giả định vào trường `market_answers` của spec và nói rõ ở đầu câu trả lời.

## 2. Khán giả và giọng (chung mọi thị trường)

- **Khán giả chính:** người lớn tò mò 18–34 tuổi, không phải dân kỹ thuật. Học sinh, sinh viên tự tìm đến; không viết riêng cho họ. Chuyên gia là người duyệt, không phải khán giả.
- **Mức hiểu:** học sinh lớp 10 hiểu được, người lớn không thấy bị coi thường.
- **Không dùng giọng thiếu nhi.** Không gọi người xem là "kids", không nhân vật nói chuyện kiểu phim thiếu nhi. Kênh luôn đặt *not made for kids* (nội dung dành cho trẻ em bị tắt bình luận, quảng cáo cá nhân hóa, màn hình kết thúc theo luật COPPA).
- **Không công thức.** Dùng hình, so sánh đời thường, con số có ý nghĩa.
- **Giọng:** bình tĩnh, chính xác, tò mò. Không cường điệu ("insane", "mind-blowing", "crazy").
- **Hai nhân vật dẫn chuyện:** kênh có hai robot cơ khí HOW và WHY, đọc bằng hai giọng, chia lời theo vai. HOW lo cách hoạt động: bộ phận, từng bước, vật lý. WHY lo ý nghĩa và lý do: bối cảnh từng thời kỳ, vì sao cần tiến bộ, cái "nhưng", bài học. Chi tiết và quy tắc nằm trong `characters/` của thư mục kênh; đọc trước khi viết.

## 3. Thu dữ liệu và nguồn

**Dữ liệu tìm kiếm (đầu vào bắt buộc cho thị trường chính và tiếng Việt):**
- Lấy gợi ý tìm kiếm YouTube cho câu có ý cơ chế, không dùng từ trơn. Ví dụ: "how does a X", "X hoạt động như thế nào", "nguyên lý hoạt động của X", "como funciona X".
- Từ trơn trên YouTube hay mang nghĩa khác: "elevator" là nhạc và game, "jet engine" là phim Thomas, "ponte" là điện tử và nha khoa.
- Nếu người dùng có script `research_how.py` hoặc file dữ liệu, dùng kết quả đó. Nếu không, lấy qua trình duyệt nếu được cho phép. Không lấy được thì ghi "chưa đo" và không đoán.
- Ghi lại: các bộ phận người ta hỏi, câu hỏi lạ, địa danh, và nhóm nhiễu.

**Ví dụ địa phương cho track tiếng Việt:** tìm bằng từ khóa tiếng Việt (gợi ý tìm kiếm, báo chí, nguồn chính thức Việt Nam). Chỉ dùng ví dụ có nguồn. Không có thì ghi "không dùng ví dụ địa phương".

**Nguồn chính thức:**
- Why: báo cáo điều tra (NTSB, ATSB, BEA, KNKT, AAIB, RAIB, CENIPA…).
- How: tài liệu nhà sản xuất, trang của cơ quan nhà nước hoặc đại học (vd NASA Glenn), giáo trình, bằng sáng chế.

**Bình luận ở video đối thủ (nếu có):** câu hỏi họ chưa trả lời là góc khác biệt của mình.

## 4. Quy tắc theo thị trường

Sự thật kỹ thuật giống nhau ở mọi thị trường. Thứ được đổi là câu mở, ví dụ, tiêu đề, đơn vị và cách xưng hô.

- **Track lồng tiếng tự động** chỉ dịch lời đọc tiếng Anh. Phần chỉnh theo thị trường đưa vào tiêu đề, mô tả, chữ thumbnail, bình luận ghim.
- **Mọi track nằm chung một video**, nên giờ đăng do thị trường chính quyết định.
- **Thị trường có nhu cầu thấp** với chủ đề này (≤ 2 gợi ý): chỉ dịch tiêu đề và mô tả, không đầu tư thêm.

### US (tiếng Anh Mỹ), thị trường chính. Mức chắc chắn: trung bình

- **Chính tả:** Mỹ (color, aluminum, elevator).
- **Đơn vị:** đọc hệ mét trước, hệ Mỹ sau cho con số chính.
- **Họ quan tâm:** từng bộ phận (máy nén, buồng đốt, phanh an toàn, cửa) và câu hỏi lạ ("how does a jet engine not melt"). Mỗi bộ phận là một chương; câu hỏi lạ làm hook.
- **Mẫu tiêu đề:** "Why Doesn't X …?", "How X Actually Works", "What's Inside X".
- **Nguồn địa phương:** NTSB, FAA.
- **Giờ đăng:** tối giờ miền Đông (19:00 ET).
- **Nhạy cảm:** trung lập chính trị; không gán lỗi theo quốc tịch hay hãng ngoài kết luận của báo cáo.

### UK (tiếng Anh Anh). Mức chắc chắn: thấp, chưa đo

- **Dùng chung track tiếng Anh với US.** Chọn từ trung tính. Khi Anh và Mỹ gọi khác nhau, nói cả hai lần đầu ("an elevator, or a lift").
- **Đơn vị:** hệ mét là chính; dặm/giờ chỉ cho tốc độ xe đường bộ.
- **Nguồn địa phương:** AAIB, RAIB, MAIB.

### Brazil (tiếng Bồ Đào Nha Brazil). Mức chắc chắn: thấp–trung bình

- **Cách làm track:** lồng tiếng tự động, có người nói tiếng Bồ nghe kiểm.
- **Họ quan tâm:** công trình nổi tiếng trong nước (Elevador Lacerda, cầu Rio–Niterói), biến thể của cơ chế ("hidráulico", "por dentro"), câu hỏi "por que".
- **Bẫy từ khóa:** tiêu đề phải ghi rõ loại công trình.
- **Mẫu tiêu đề:** "Como funciona X por dentro", "Por que X …?".
- **Nguồn địa phương:** CENIPA (hàng không); kiểm lại trước khi dẫn.

### Mỹ Latinh (tiếng Tây Ban Nha). Mức chắc chắn: rất thấp, chưa đo

- **Cách làm track:** lồng tiếng tự động bằng tiếng Tây Ban Nha Mỹ Latinh.
- **Mẫu tiêu đề (giả thuyết):** "Cómo funciona X", "¿Por qué X …?".
- **Chưa có dữ liệu:** chỉ dịch tiêu đề đúng mẫu câu, không thêm ví dụ địa phương.

### Việt Nam (tiếng Việt). Mức chắc chắn: trung bình

- **Cách làm track:** viết tay, không dịch từng câu. Được viết lại câu mở và ví dụ nếu có ví dụ địa phương có nguồn.
- **Họ quan tâm:** "nguyên lý hoạt động" của đồ trong nhà (máy lạnh, tủ lạnh, bếp từ, máy phát điện); đồ tự chế và mini; địa danh trong nước và kỷ lục; câu hỏi "vì sao, nguyên nhân" khi có sự cố.
- **Mẫu tiêu đề:** "X hoạt động như thế nào?", "Nguyên lý hoạt động của X", "Vì sao X …?".
- **Xưng hô:** "bạn". Không dùng "các em", tránh giọng giảng bài.
- **Thuật ngữ:** từ phổ thông trước, thuật ngữ sau. Lần đầu có thể kèm tên tiếng Anh.
- **Nhạy cảm:** sự cố trong nước chỉ dùng kết luận của cơ quan có thẩm quyền. Bản đồ Việt Nam phải thể hiện đầy đủ chủ quyền theo quy định.
- **Đơn vị:** hệ mét, độ C.

## 5. Dàn ý (giao trước, chờ duyệt)

Dàn ý mở đầu bằng **sơ đồ cấu trúc** (mục 5b), rồi mới tới các bảng. Dàn ý gồm:
- **3 phương án tiêu đề** tiếng Anh, mỗi phương án ≤ 70 ký tự, và ý tưởng thumbnail.
- **Câu mở** viết nguyên văn, ≤ 50 từ, ghi rõ lấy từ dữ liệu nào.
- **Bảng đoạn.** Mỗi đoạn có:
  - tên;
  - ý chính một câu;
  - **số từ dự kiến**: hook ≤ 50, các đoạn khác 75–190; tổng phải nằm trong độ dài mục tiêu;
  - hình cần thấy;
  - nguồn dự kiến;
  - dữ liệu tìm kiếm nào sinh ra đoạn này.
- **Nếu tổng số từ dự kiến thiếu:** đề xuất chương thêm từ dữ liệu tìm kiếm, hoặc hỏi hạ độ dài mục tiêu. **Không độn chữ.**
- **Bảng "Điều chỉnh theo thị trường":** mỗi thị trường một dòng, gồm tiêu đề, câu mở riêng (nếu có), ví dụ địa phương có nguồn, mức chắc chắn.
- **Chỗ chưa có nguồn**, ghi trước.
- **Ý cho bản dọc.**

### 5b. Sơ đồ cấu trúc (bắt buộc, ở cả bước dàn ý và lúc giao kịch bản)

Người dùng nắm ý nhanh nhất qua hình, nên mỗi lần giao dàn ý hoặc kịch bản đều đặt **sơ đồ trước, bảng và lời sau**. Sơ đồ là một hình duy nhất cho cả video:

- **Nút** = một đoạn. Trong nút ghi: tên đoạn, ý chính ≤ 8 từ, số từ (dự kiến ở dàn ý, thực tế ở kịch bản), và dấu ⚠ nếu đoạn còn `[KIỂM]`.
- **Mũi tên liền** = thứ tự kể, đi từ trên xuống hoặc trái sang phải. Chương nối tiếp theo dòng chảy vật lý thì xếp thành một hàng.
- **Mũi tên đứt** = vòng mở: câu hỏi đặt ra ở đâu và được trả lời ở đâu (vd hook → "trả lời câu hỏi lạ"; sự cố mở màn → "chuỗi nguyên nhân"). Mỗi vòng mở ở hook phải có một mũi tên đứt khép lại. Thiếu thì sơ đồ tự lộ lỗ hổng.
- **Màu theo vai trò, tối đa 4 màu:** mở/hook, giải thích cơ chế (How), sự cố và nguyên nhân (Why), đóng (trả lời, đã sửa thế nào, tóm lại). Ghi chú màu ngay dưới hình.
- **Nhóm theo các nhịp** của mẫu dẫn dắt đã chọn (A–H ở mục 5c). Ví dụ mẫu A: Sự cố → Cơ chế → Gốc rễ → Đã sửa. Dùng cùng bốn màu vai trò với thư viện mẫu: câu hỏi/tò mò, cơ chế, sự cố/nghịch lý, đã sửa/kết.
- Dưới hình viết 1–2 câu đọc sơ đồ: điểm căng thẳng nằm ở đâu, vòng nào khép muộn nhất.

Cách vẽ:
- Có công cụ vẽ inline (Visualizer, SVG) thì vẽ trực tiếp trong câu trả lời.
- Không có thì đưa một khối ```mermaid (flowchart, `-.->` cho mũi tên đứt).
- Lưu sơ đồ ở dạng Mermaid vào trường `diagram` của spec để lần sau vẽ lại được.
- Khi người dùng đổi flow, vẽ lại sơ đồ trước rồi mới sửa bảng và lời.

### Khung How

| Đoạn | Việc phải làm |
| --- | --- |
| Hook (≤ 50 từ) | Câu hỏi lạ có thật trong dữ liệu hoặc sự thật nghịch lý. Không chào kênh. Mở bằng khoảnh khắc nghịch lý có số liệu từ nguồn, vào thẳng trong câu đầu; không câu dẫn kiểu "to see how, let's…". Phải trả lời được tiêu đề trong 10 giây đầu. Câu cuối chỉ hứa đúng điều video sẽ trả lời (ví dụ "the reason is hiding inside the blades"), rồi đóng vòng mở này đúng lúc đã hứa |
| Bức tranh tổng | Tóm cơ chế trong 3–5 bước hoặc một câu dễ nhớ |
| Các chương | Mỗi bộ phận người ta hỏi nhiều là một chương, xếp theo dòng chảy vật lý. Mỗi chương: làm gì, vì sao phải thế, một con số hoặc so sánh |
| Trả lời câu hỏi lạ | Quay lại hook, trả lời đầy đủ, sau khi người xem đã có đủ nền |
| Tóm lại | Nhắc lại câu dễ nhớ |
| Cầu sang Why | Một bộ phận ít ai thấy và một vụ hỏng có thật của cơ chế này. Chỉ đặt câu hỏi. Ngày đăng video Why do người dùng cung cấp; chưa có thì để trống, ghi `[KIỂM]` và hỏi, không tự điền thứ trong tuần |

### 5d. Quy trình kể chuyện 7 lượt (bắt buộc, làm sau khi dàn ý được duyệt, trước khi viết lời)

Đọc `story/ky_thuat_ke_chuyen.md` trong thư mục kênh. File này gồm bộ công cụ, ví dụ và nguồn. Bộ công cụ gồm:
- ABT (And · But · Therefore);
- nối các nhịp bằng "nhưng / vì vậy";
- khoảng trống tò mò và vòng mở;
- Story Spine;
- nêu ngộ nhận trước;
- cài và trả;
- hộp bí ẩn;
- vào giữa sự việc hoặc góc nhìn thứ nhất;
- SUCCESs;
- Kishōtenketsu;
- pho mát Thuỵ Sĩ kèm nhịp phim tài liệu sự cố (cho video Why);
- WHY hỏi thay người xem.

Ghi kết quả vào khối `story` của spec:
1. **ABT** cho cả video (`story.abt`) và cho mỗi chương. Phải có "nhưng".
2. **Khung** (`story.frame`).
   - How: mẫu A–H, thêm Story Spine hoặc Kishōtenketsu.
   - Why: dựng lại sự cố → manh mối → phát hiện → khuyến nghị, mỗi lớp phòng vệ là một chương.
3. **Bảng vòng mở** (`story.loops`: câu hỏi, mở ở đâu, khép ở đâu).
   - Vòng lớn mở ở hook.
   - Vòng nhỏ mở khoảng 45–60 giây một lần.
   - Không quãng nào > 90 giây mà không có vòng nào đang mở.
4. **Bảng cài–trả** (`story.plants`). Mọi cài có trả; không có lời giải nào thiếu cài.
5. **Chuỗi nhịp** (`story.beats`): mỗi nhịp một câu, nối bằng `but` hoặc `therefore`. Không có ranh giới "và rồi".
6. **Mở đầu:** vào giữa sự việc, ưu tiên góc nhìn thứ nhất khi câu chuyện cho phép.
   - WHY nói đúng câu người xem đang nghĩ, trước giây thứ 10.
   - Khung đầu tiên đã có chuyển động.
7. **Ngộ nhận** (`story.misconceptions`), lấy từ dữ liệu tìm kiếm, kèm quan sát phản chứng. Lời sai nói tối đa 2 lần.

Chấm thêm SUCCESs cho ý chính mỗi chương (≥ 4/6).

Script kiểm báo lỗi khi:
- câu ABT thiếu "nhưng";
- có nhịp nối sai;
- có vòng chưa khép;
- có cài chưa trả.

Script cảnh báo khi trong lời có "and then / và rồi".

Giao chuỗi nhịp và hai bảng (vòng mở, cài–trả) cùng sơ đồ cấu trúc để người dùng duyệt.

### 5c. Thư viện mẫu dẫn dắt (chọn ở Bước 0, câu 1c)

**Chọn nhóm:** hỏi ba câu theo đúng thứ tự, dừng ở câu "có" đầu tiên.
1. Chủ đề có một sự cố đã có báo cáo điều tra không? Có thì chọn **nhóm 1**: A nếu muốn dạy cơ chế trước, E nếu muốn giải thích cơ chế theo từng manh mối.
2. Người xem có hay hiểu sai hoặc đoán sai không? Có thì chọn **nhóm 2**: C nếu có một lời giải thích sai phổ biến, D nếu có kết quả trái trực giác, B nếu chỉ có một câu hỏi đời thường.
3. Không thuộc hai trường hợp trên thì chọn **nhóm 3**: F nếu thiết kế đã thay đổi qua nhiều đời, G nếu máy có dòng chảy qua từng chặng, H nếu là đồ quen thuộc không có kịch tính.

**Nhịp của từng mẫu.** Tỉ lệ tính trên `target_words` trừ hook (hook luôn ≤ 50 từ). Mỗi đoạn vẫn 75–190 từ, nhịp dài thì chia nhiều đoạn.

| Mẫu | Dùng khi | Nhịp (tỉ lệ từ) | Vòng mở bắt buộc | Bẫy cần tránh |
| --- | --- | --- | --- | --- |
| A. Sự cố dẫn đầu | Sự cố có báo cáo; muốn dạy cơ chế trước | Hook: khoảnh khắc sự cố theo mốc báo cáo → Hậu quả ~5% → Cơ chế ~55% → Gốc rễ ~20% → Đã sửa ~15% → Kết ~5% | Hook (thứ hỏng trước là gì) → Gốc rễ. Mỗi chương cơ chế cài ít nhất một chi tiết được dùng lại ở Gốc rễ | Phần cơ chế dài làm người xem quên sự cố: nhắc lại sự cố ít nhất một lần giữa chừng |
| B. Kể chuyện gợi mở | Câu hỏi đời thường có thật trong dữ liệu tìm kiếm | Hook: một cảnh cụ thể rồi câu hỏi → Bức tranh tổng ~10% → Cơ chế ~50% → Trả lời ~15% → Khi hỏng ~15% (tuỳ chọn) → Tóm ~10% | Câu hỏi → Trả lời | Mở bằng "Have you ever wondered"; trả lời trước khi người xem có đủ nền |
| C. Ngộ nhận | Có một lời giải thích sai phổ biến, và có nguồn chỉ ra nó sai | Hook: lời sai, nói công bằng như người tin nó → Phản chứng: một quan sát lời sai không giải thích được ~15% → Mô hình đúng ~45% → Thử lại: dùng mô hình đúng giải thích chính quan sát đó ~20% → Tóm ~20% | Lời sai → Thử lại | Chế giễu người tin; nêu lời sai mà phản chứng mờ nhạt khiến người xem nhớ nhầm. Nói lời sai tối đa hai lần, lời đúng nhiều hơn |
| D. Đoán trước | Có một kết quả trái trực giác thể hiện được bằng hình | Hook: câu đố với 2–3 lựa chọn, chừa 1–2 giây cho người xem đoán → Nền cơ chế đủ để tự suy ~35% → Kết quả ~10% → Giải thích vì sao ~35% → Áp dụng hoặc sự cố thật ~20% | Câu đố → Kết quả | Đáp án phải có nguồn; không đố mẹo hay chơi chữ |
| E. Điều tra ngược | Sự cố có nhiều phát hiện nối tiếp trong báo cáo | Hook: khoảnh khắc sự cố → Diễn biến ~10% → Manh mối 1 kèm đúng phần cơ chế cần ~20% → Manh mối 2 ~20% (thêm manh mối 3 nếu có) → Gốc rễ ~25% → Đã sửa ~20% → Kết ~5% | Hook → Gốc rễ. Mỗi manh mối loại bớt một giả thuyết | Manh mối và giả thuyết chỉ lấy từ findings của báo cáo, không dựng giả thuyết báo cáo không xét; không kịch tính hoá thương vong |
| F. Tiến hoá thiết kế | Thiết kế có các đời rõ ràng, có nguồn lịch sử | Hook: bài toán cần giải → Bản 1 ~25% → "Nhưng" giới hạn của bản 1 ~15% → Bản 2 ("vì vậy") ~35% → Ngày nay và giới hạn còn lại ~25% | Bài toán → Ngày nay | Nối các đời bằng "và rồi" thay vì "nhưng/vì vậy"; ngày tháng và tên người phải có nguồn |
| G. Một hành trình | Máy có dòng chảy hoặc quy trình tuần tự | Hook: chọn một "hạt" (khí, nước, dòng điện) và hỏi nó sẽ ra sao → Chặng 1..n, mỗi chặng một việc và một con số ~60% → Chặng khó nhất ~20% → Ra ngoài và tóm ~20% | Hạt → Ra ngoài | Quá 6 chặng; đồng hồ thời gian hay quãng đường trên hình không có nguồn |
| H. Bốn nhịp êm | Đồ quen thuộc, không có xung đột | Hook: thứ ai cũng thấy → Giới thiệu ~20% → Phát triển: bên trong ~35% → Chuyển góc: đổi tỉ lệ hoặc góc nhìn bất ngờ ~25% → Hợp lại ~20% | Giới thiệu → Chuyển góc | "Chuyển góc" chỉ là cảm xúc, không phải một sự thật có nguồn |

**Quy tắc chung cho mọi mẫu:**
- **Ghép mẫu:** mẫu chính quyết định hook và đoạn đóng; mẫu phụ chỉ chèn một nhịp. Ví dụ A+D: chèn một câu đố ngay trước Gốc rễ.
- **Nối đoạn theo "nhưng" hoặc "vì vậy"**, không nối bằng "và rồi". Câu cuối mỗi đoạn phải tạo lý do để xem đoạn sau.
- **Câu hỏi mở đặt ở vùng "biết một nửa":** người xem đã biết vật đó nhưng chưa biết cơ chế. Câu hỏi quá xa lạ hoặc đã quá quen đều không gây tò mò.
- **Bỏ chi tiết thừa:** chi tiết hay nhưng không phục vụ vòng mở nào thì cắt.
- Ghi tên các nhịp của mẫu vào sơ đồ cấu trúc (mục 5b) và vào bảng đoạn.

Lưu ý chung:
- Câu mở mẫu B phải là cảnh và câu hỏi cụ thể. Không mở bằng công thức chung chung kiểu "Have you ever wondered" / "Bạn có bao giờ thắc mắc": đây là lối mở khuôn mẫu, dễ bị coi là nội dung hàng loạt.
- Video gộp thì bỏ dòng "Cầu sang Why" và bỏ yêu cầu hẹn ngày video Why.
- Mọi quy tắc riêng của video Why (số người chết, không gán lỗi cho cá nhân, không affiliate) vẫn áp dụng cho phần sự cố, và cho mọi mẫu có nhịp sự cố (A, E, chương "Khi hỏng" của B, nhịp Áp dụng của D).

### Khung Why

| Đoạn | Việc phải làm |
| --- | --- |
| Khoảnh khắc | Giây phút mọi thứ bắt đầu sai, theo mốc thời gian của báo cáo. Không mô tả thương tích |
| Lẽ ra phải thế nào | Nhắc ngắn cơ chế bình thường, dẫn lại video How đi cặp |
| Diễn biến | Theo dòng thời gian của báo cáo |
| Chuỗi nguyên nhân | Đi ngược từ hậu quả về gốc rễ, theo phần "findings" của báo cáo |
| Phần còn tranh cãi | Các cơ quan kết luận khác nhau thì nêu cả hai, ghi rõ ai kết luận gì |
| Điều đã thay đổi | Chỉ gồm hành động khắc phục do nhà sản xuất, cơ quan quản lý hoặc cơ quan điều tra đưa ra và đã công bố. Mỗi mục ghi rõ: ai làm, ngày, nội dung, và ATSB/cơ quan điều tra đã đánh giá chưa. Mục chỉ do nhà sản xuất tự báo thì ghi "nhà sản xuất cho biết". Không tự suy ra thay đổi thiết kế nếu nguồn không nói. Đọc trang gốc, không dùng đoạn trích tìm kiếm |
| Kết | Một câu bài học kỹ thuật, không lên lớp đạo đức |

**Riêng video Why:**
- Số người chết và bị thương lấy đúng báo cáo chính thức.
- Không gán lỗi cho cá nhân ngoài những gì báo cáo viết.
- Không gắn link affiliate trong video có người chết.
- Vụ còn đang điều tra thì chỉ nói điều đã công bố, và nói rõ báo cáo cuối chưa ra.

## 6. Nguồn và sự thật

- **Mọi con số, ngày tháng, tên riêng, trích dẫn** có nguồn trong `sources` của đoạn đó. Ghi cả dữ liệu tìm kiếm đã sinh ra đoạn.
- **Thứ tự tin cậy:**
  1. báo cáo điều tra;
  2. tài liệu nhà sản xuất hoặc cơ quan nhà nước;
  3. giáo trình, bài báo khoa học, bằng sáng chế;
  4. báo lớn;
  5. Wikipedia, chỉ để dẫn đường.
- **Chưa có nguồn thì vẫn viết, nhưng gắn `[KIỂM]`** trong lời đọc (cả `en` và `vi`) và ghi lý do trong `sources`. Kịch bản còn `[KIỂM]` thì chưa được thu giọng.
- **Câu không khớp nguồn thì viết lại cho khớp**, đừng ép nguồn. Ví dụ: NASA chỉ nói turbofan lấy lực đẩy từ cả lõi và quạt, nên không được viết "phần lớn" nếu chỉ có nguồn đó.
- **Giải thích phổ biến nhưng sai** thì nói rõ là sai và dẫn nguồn sửa.
- **Nguồn cho khoảng giá trị** thì dùng "more than", "around".

## 6b. Chia lời cho HOW và WHY

- Mỗi câu có người nói. Ghi vào mỗi đoạn trường `who`: danh sách `how` hoặc `why`, mỗi câu một mục, theo thứ tự câu. Bản `vi` dùng cùng `who`, nên câu thứ n của bản Việt phải do cùng nhân vật nói.
- **Ai nói gì:**
  - câu cơ chế, bộ phận, con số kỹ thuật của cỗ máy đang nói: HOW;
  - năm, nơi chốn, nhân vật lịch sử, cái "nhưng", so sánh qua các đời, câu chốt bài học: WHY;
  - câu hỏi mở đầu đoạn thường là WHY, câu trả lời cơ chế là HOW.
- Đổi người nói ở ranh giới ý, không đổi sau mỗi câu. Một lượt thường 1–5 câu; một lượt dài quá khoảng 110 từ thì chia hoặc cho nhân vật kia một câu chốt.
- Đối đáp ngắn, giọng người lớn. Không đùa kiểu phim thiếu nhi, không gọi tên nhau quá vài lần mỗi video, không giả vờ không biết để hỏi. WHY không giải thích cơ chế thay HOW; HOW không chốt bài học thay WHY.
- Video Why (sự cố): WHY dẫn diễn biến và chuỗi nguyên nhân theo báo cáo; HOW giải thích bộ phận hỏng hoạt động thế nào. Không nhân vật nào gán lỗi cho cá nhân ngoài báo cáo.
- Bản dọc (`short_script`) cũng chia vai: ghi `short_who`.

## 7. Viết để đọc thành tiếng

- Câu trung bình 10–16 từ, không câu nào quá 25 từ. Mỗi câu một ý, không ngoặc đơn.
- Số khó đọc viết bằng chữ ("eleven thousand times a minute"). Năm viết bằng số.
- Chữ viết tắt: lần đầu đọc đầy đủ.
- Mỗi đoạn kết bằng một câu dẫn sang đoạn sau.
- **Không để lộ chất AI trong lời đọc.** Cấm: dấu gạch dài (—); mẫu "not just X but Y" quá một lần mỗi video; cụm "Here's the surprise/catch", "Think about what that means", "Hold that thought", "The catch?", "Let's dive"; liệt kê ba ý quá hai lần mỗi video.
- **Nhịp câu phải lệch.** Mỗi đoạn có ít nhất một câu ≤ 6 từ và một câu ≥ 14 từ. Cho phép một khoảng lặng chủ ý sau ý quan trọng bằng một câu rất ngắn.
- Đọc to hook một lần: nếu nghe như người dẫn chương trình đọc dàn ý thì viết lại.

## 8. Hình cần thấy

Mỗi đoạn có một dòng `visual` mô tả bằng lời thường người xem cần thấy gì để hiểu. Không chọn loại cảnh, không nghĩ tới bộ dựng. Nhãn chữ trên hình tối đa 7 từ.

Trong `visual`, ghi thêm ba thứ để bước dựng không đoán sai:
- **Góc nhìn mong muốn:** nhìn ngang (có độ cao), nhìn từ trên (bản đồ), nhìn chính diện, cắt lớp, hay sơ đồ. Một ý cần cả độ cao lẫn vị trí trên bản đồ thì tách thành hai hình.
- **Tầng cảnh:** bối cảnh (ở đâu, lúc nào), ngữ cảnh (vật nằm trong cỗ máy lớn), hay chi tiết (một bộ phận). Mỗi đoạn nên có ít nhất một hình bối cảnh hoặc ngữ cảnh trước khi vào chi tiết.
- Mọi con số, số bộ phận, chiều chuyển động mà lời nêu ra phải kiểm được trên hình; ghi chúng vào `visual` để bước dựng biến thành claim.

## 8b. Giới hạn trình bày hình: cảnh báo và hỏi người dùng

Bộ dựng hiện tại không vẽ tốt mọi kiểu hình. Bản thử ice_engine cho thấy: cảnh góc nhìn thứ nhất trong xe và xe tải lướt sát cửa sổ bị méo, trông như mô phỏng 3D thô. Phố, nhà và người thì thành các khối hộp phẳng. Vì vậy mỗi `visual` và mỗi ô phác thảo phải được chấm mức rủi ro dựng hình. Gặp cách trình bày rủi ro thì **cảnh báo người dùng và hỏi có muốn giữ không**. Không tự ý đổi, cũng không lặng lẽ giữ.

Nếu thư mục kênh có `render/kha_nang.md` thì dùng danh sách trong file đó (bộ dựng nâng cấp thì cập nhật file đó). Nếu không thì dùng bảng dưới.

| Mức | Cách trình bày | Phương án an toàn gợi ý |
|---|---|---|
| **An toàn** | Nhìn ngang hoặc chính diện, vật ở cự ly vừa; cắt lớp máy đã có `refs/`; sơ đồ, biểu đồ, đồng hồ, bộ đếm; bản đồ nhìn từ trên; nhân vật đứng cạnh máy ở nền studio hoặc xưởng đơn giản | — |
| **Rủi ro** (dựng được nhưng dễ xấu hoặc sai, tốn thêm thời gian) | Góc nhìn thứ nhất: trong xe, qua kính lái, qua cửa sổ | Nhìn ngang chiếc xe đang chạy, thấy nhân vật qua cửa kính |
| | Vật lao tới hoặc lướt sát máy quay | Vật lướt ngang khung ở cự ly vừa |
| | Góc ba phần tư của xe hoặc máy | Nhìn ngang hoặc chính diện |
| | Phố đông, nhiều xe, nhiều người, đám đông | Phố vắng: 1–2 xe, người ở xa, nhỏ |
| | Máy hoặc công trình chưa có `refs/` hoặc chưa có trong thư viện cảnh | Sơ đồ khối có nhãn cho tới khi có tài liệu |
| | Bối cảnh lịch sử cần kiến trúc và trang phục thời kỳ | Nền giản lược có bộ đếm năm và một vật đặc trưng (đèn gas, xe ngựa) |
| | Nhân vật cầm nắm hoặc tương tác trực tiếp với vật | Nhân vật chỉ tay; vật tự chuyển động |
| | Nhiều góc máy liên tiếp của cùng một cảnh động (vd buồng lái → cửa sổ → nhìn từ trên) | Một góc máy chính và một hình chèn sơ đồ |
| **Chưa làm được** | Mặt người tả thực cận cảnh; động vật; thiên nhiên chi tiết (sóng, cháy rừng, nước chảy rối); vỡ nát, nổ nhiều mảnh; ảnh hoặc phim tư liệu thật thay cho hình vẽ | Ẩn dụ bằng sơ đồ, hình bóng (silhouette), hoặc một vật trung gian (đồng hồ, bảng ghi) |

Cách làm:
- Khi viết `visual` (mục 8) và khi vẽ phác thảo (mục 11b), ghi cho mỗi ô `render_risk`: `an_toan`, `rui_ro` hoặc `chua_lam_duoc`, kèm một dòng lý do và phương án an toàn.
- Ô nào là `rui_ro` hoặc `chua_lam_duoc` thì không bỏ qua. Ở điểm dừng bước 5, đưa **bảng cảnh báo** ngắn gồm các cột: ô, cách trình bày, vì sao dễ hỏng, phương án an toàn.
- **Hỏi người dùng** giữ hay đổi. Dùng câu hỏi trắc nghiệm nếu có công cụ, mỗi câu tối đa 4 ô, lựa chọn "Đổi sang phương án an toàn" đặt đầu. Nếu một kiểu trình bày lặp ở nhiều ô, hỏi một lần cho cả nhóm.
- **Giữ ô `rui_ro`:** ghi rõ hậu quả là cần vẽ thêm vật hoặc nền mới, có bản thiết kế phải duyệt ở `dung-video` Bước 4, và tốn thêm thời gian dựng.
- **Giữ ô `chua_lam_duoc`:** nói thẳng bộ dựng hiện chưa làm được. Ô đó sẽ là việc phải làm thêm trước khi dựng, không hứa chất lượng.
- **Chọn đổi:** sửa `visual` và vẽ lại ô phác thảo theo phương án an toàn, rồi mới giao lại.
- Ghi mọi quyết định vào spec: `"visual_decisions": [{"panel": "1.1", "risk": "rui_ro", "what": "góc nhìn thứ nhất trong xe", "choice": "giữ" | "đổi", "note": "...", "date": "YYYY-MM-DD"}]`. Skill `dung-video` đọc trường này: ô đã chọn giữ thì phải làm bản thiết kế cho vật hoặc nền mới trước khi dựng.
- Người dùng đã trả lời cho một kiểu trình bày thì không hỏi lại kiểu đó trong cùng video, trừ khi ô mới khác hẳn.

## 9. Track tiếng Việt (`vi`)

- Dịch ý, câu ngắn, giữ nguyên `[KIỂM]` đúng chỗ.
- Áp quy tắc thị trường Việt Nam ở mục 4.
- Thời lượng tương đương bản tiếng Anh. Phép kiểm thời lượng tiếng Việt hiện chỉ để làm lưu ý, chưa chặn. Tốc độ 200 âm tiết/phút là ước lượng, cần đo lại bằng giọng tiếng Việt đã chọn rồi sửa hằng số `VI_SPM`.

## 10. Bản dọc

- Viết riêng trường `short_script` (tiếng Anh, ≤ 150 từ ≈ 60 giây) và `short_script_vi`. Không chỉ đánh dấu đoạn có sẵn.
- Câu đầu là câu hỏi hoặc sự thật gây tò mò. Câu cuối mời xem video dài.
- Mọi sự thật trong bản dọc phải có trong kịch bản dài, cùng nguồn.

## 11. Định dạng đầu ra

File `specs/<id>.json`:

```json
{
  "id": "jet_engine",
  "channel": "engineering",
  "type": "how",
  "pair_why": "Qantas 32 (2010)",
  "target_words": [1200, 1500],
  "title_options": ["...", "...", "..."],
  "title_vi": "...",
  "thumbnail": "...",
  "status": "Bản nháp 1 – chờ người duyệt kỹ thuật",
  "market_answers": {"primary": "US", "handwritten": ["en", "vi"], "autodub": ["pt-BR", "es-419"], "data": {"US": "...", "VN": "...", "BR": "...", "GB": "chưa đo", "MX": "chưa đo"}},
  "markets": {
    "US": {"title": "...", "hook_note": "..."},
    "GB": {"title": "dùng chung US", "note": "chưa đo"},
    "VN": {"title": "...", "hook": "câu mở riêng nếu khác", "local_example": "... (có nguồn) hoặc 'không dùng'", "pinned_comment": "..."},
    "BR": {"title": "...", "note": "...", "pinned_comment": "..."},
    "MX": {"title": "...", "note": "chưa đo"}
  },
  "characters": {"how": "characters/how_why.json#characters.how", "why": "characters/how_why.json#characters.why"},
  "short_script": "...",
  "short_who": ["why", "how", "..."],
  "short_script_vi": "...",
  "segments": [
    {"id": "hook", "visual": "...", "en": "...", "vi": "...", "who": ["why", "how", "..."], "sources": ["..."]}
  ]
}
```

Khi giao, đặt **sơ đồ cấu trúc** (mục 5b) lên đầu, cập nhật số từ thực tế và đánh dấu ⚠ ở các đoạn còn `[KIỂM]`. Ngay sau sơ đồ là **bảng phác thảo truyện tranh** (mục 11b). Sau đó là bảng tóm tắt cho người duyệt: từng đoạn, số từ, số giây, số [KIỂM], và danh sách mọi chỗ [KIỂM]. Dùng chính đầu ra của script kiểm. Lưu spec, bản đọc `<id>.kich_ban.md` và phác thảo vào thư mục kênh (mục 0).

## 11b. Phác thảo cảnh dạng truyện tranh (bắt buộc khi giao kịch bản)

Kịch bản thuần chữ khó soát. Vì vậy mỗi kịch bản giao kèm một bảng phác thảo, trình bày như trang truyện tranh, để kiểm xem cảnh có khớp ý tưởng và lời không. Đây chỉ là phác thảo, không phải hình cuối.

- **Số ô:** mỗi đoạn 2–4 ô, đoạn trên 150 từ có ít nhất 3 ô. Mỗi ô là một ý hình, sau này thành một hoặc vài shot.
- **Nét vẽ:** mực đen hoặc xám trên nền trắng, khối đơn giản, mũi tên, người que. Không tô màu, không dựng theo phong cách cuối. Chỉ được chấm một điểm màu nhỏ khi cần đánh dấu "nóng" hay "lạnh".
- **Mỗi ô ghi:**
  - số đoạn–ô (vd `3.2`);
  - góc nhìn: ngang, từ trên, chính diện, cắt lớp hoặc sơ đồ;
  - tầng: bối cảnh, ngữ cảnh hoặc chi tiết;
  - các câu mà ô phủ (vd "câu 4–6");
  - một dòng tiếng Việt tóm ý lời;
  - **mục đích của cảnh**: một câu nói ô này giúp người xem hiểu hoặc cảm thấy điều gì, và ô phục vụ vòng mở hay nhịp nào của mẫu dẫn dắt. Ví dụ: "Cho thấy máy Lenoir đốt mà không nén, để cái 'nhưng' ở đoạn sau có chỗ bám." Viết theo điều người xem nhận được, không tả lại hình.
- **Nhân vật:** mỗi ô ghi ai đang nói (HOW hoặc WHY). Ô bối cảnh, chuyển đoạn, hook và kết vẽ nhân vật đang làm gì (chỉ tay, cầm bảng ghi, đứng cạnh máy). Ô chi tiết chỉ cần huy hiệu nhỏ của người nói ở góc, không che máy.
- **Đúng bản chất vật lý ngay từ phác thảo:** vẽ hiện tượng đúng tốc độ và hình dạng thật. Ví dụ cháy trong xi lanh là chớp lửa quét kín buồng đốt trong vài phần nghìn giây, không vẽ như ngọn nến đứng cháy.
- **Chuyển động** vẽ bằng mũi tên. **Con số còn `[KIỂM]`** vẽ thành dấu "?", không in số chưa có nguồn.
- **Nối cảnh:** vẽ cả các hình nối xuyên suốt (khung cố định, đồng hồ, bộ đếm năm…). Ô cuối của một đoạn và ô đầu của đoạn sau đặt cạnh nhau phải đọc được là nối liền.
- **Cách làm:** vẽ bằng SVG hoặc HTML rồi chụp PNG. Xuất mỗi đoạn một dải ô `sketches/<id>/<seg>.png` và một trang tổng `sketches/<id>/contact.png`. Ghi vào mỗi đoạn của spec trường `sketch`: danh sách ô `{id, view, tier, sents, idea, purpose}`.
- **Tự soát trước khi giao:**
  - mỗi câu có con số, so sánh, chiều chuyển động hoặc tên bộ phận đều có ô thể hiện;
  - không ô nào vẽ thứ mà lời không nói;
  - không đổi góc nhìn giữa một câu;
  - mỗi đoạn có ít nhất một ô bối cảnh hoặc ngữ cảnh;
  - không ô nào in con số còn `[KIỂM]`;
  - ô nào cũng nêu được mục đích riêng. Hai ô cùng mục đích thì gộp lại. Ô không nêu được mục đích thì bỏ, hoặc vẽ lại cho có việc;
  - hình trong ô phục vụ đúng mục đích đã ghi: người xem nhìn ô đó có nhận ra điều ô muốn nói không;
  - mỗi ô có `render_risk` (mục 8b); ô `rui_ro` hoặc `chua_lam_duoc` có phương án an toàn và nằm trong bảng cảnh báo để hỏi người dùng.

  Ghi lại lỗi tìm được và sửa trước khi giao.
- **Khi giao:** ghi rõ "phác thảo để duyệt cảnh". Người dùng duyệt phác thảo trước khi sang skill `dung-video`; phân cảnh ở đó dựa trên các ô đã duyệt.

## 12. Script kiểm tự động

Tìm `tools/check_script.py` trong thư mục kênh trước. Chưa có thì tạo từ mã dưới đây và lưu vào `<thư mục kênh>/tools/`.

**Cách chạy:**
- Kiểm kịch bản: `python3 tools/check_script.py specs/<id>.json`.
- Kiểm ở bước dàn ý: đặt chữ giữ chỗ có đúng số từ dự kiến vào `en`, hoặc tự cộng ngân sách từ theo đúng ngưỡng của script.

**Quy tắc giao:**
- Chỉ giao khi mọi lỗi đã hết, trừ lỗi [KIỂM]; [KIỂM] là việc của người duyệt.
- Các dòng "Lưu ý" thì giải thích hoặc sửa.

```python
#!/usr/bin/env python3
"""Kiểm kịch bản theo skill viet-kich-ban-how-why. Thoát mã 1 nếu còn lỗi (kể cả [KIỂM])."""
import json, re, sys

EN_WPM = 150   # tốc độ TTS tiếng Anh
VI_SPM = 200   # âm tiết/phút tiếng Việt (ước lượng, đo lại với giọng thật)
BANNED = ["insane", "mind-blowing", "mind blowing", "crazy", "kids", "guys", "smash that"]
TICS = [r"here'?s the (surprise|catch|thing)", r"think about (what|that)", r"hold that thought", r"the catch\?", r"let'?s dive", r"not just [^.]{0,40} but"]
LIMITS = {"how": (1200, 1500), "why": (1500, 1800), "how_why": (1800, 2250)}

def words(t):
    return re.findall(r"[\w'’-]+", t.replace("[KIỂM]", ""), flags=re.UNICODE)

def sentences(t):
    t = t.replace("[KIỂM]", "")
    return [s.strip() for s in re.split(r"(?<=[.!?])\s+", t) if s.strip()]

def check(spec):
    issues, warns, rows = [], [], []
    typ = spec.get("type", "how")
    lo, hi = spec.get("target_words") or LIMITS.get(typ, LIMITS["how"])
    opts = spec.get("title_options", [])
    if len(opts) < 3:
        issues.append(f"Cần 3 phương án tiêu đề, đang có {len(opts)}")
    for o in opts:
        if len(o) > 70:
            issues.append(f"Tiêu đề quá 70 ký tự: {o}")
    if not spec.get("title_vi"):
        issues.append("Thiếu tiêu đề tiếng Việt")
    if not spec.get("thumbnail"):
        warns.append("Thiếu ý tưởng thumbnail")
    mk = spec.get("markets")
    if not mk:
        issues.append("Thiếu phần 'markets'")
    else:
        for k, v in mk.items():
            if not v.get("title"):
                issues.append(f"Thị trường {k} thiếu tiêu đề")
            note, le = (v.get("note") or "").lower(), (v.get("local_example") or "").lower()
            if "chưa đo" in note and le and not le.startswith("không"):
                issues.append(f"Thị trường {k} chưa đo nhưng có ví dụ địa phương")
    segs = spec.get("segments", [])
    total_en, total_vi_sec, short_words, kiem = 0, 0.0, 0, 0
    for i, s in enumerate(segs):
        en, vi = s.get("en", ""), s.get("vi", "")
        we, wv = len(words(en)), len(words(vi))
        total_en += we
        sec_en, sec_vi = we / EN_WPM * 60, wv / VI_SPM * 60
        total_vi_sec += sec_vi
        sents = sentences(en)
        longest = max((len(words(x)) for x in sents), default=0)
        avg = round(sum(len(words(x)) for x in sents) / max(1, len(sents)), 1)
        k_en, k_vi = en.count("[KIỂM]"), vi.count("[KIỂM]")
        kiem += k_en
        sid = s.get("id", str(i))
        if i == 0:
            if we > 50:
                issues.append(f"Hook {we} từ (tối đa 50)")
        elif not (75 <= we <= 190):
            issues.append(f"Đoạn '{sid}' {we} từ (cần 75–190)")
        if longest > 25:
            issues.append(f"Đoạn '{sid}' có câu {longest} từ (tối đa 25)")
        if not s.get("visual"):
            issues.append(f"Đoạn '{sid}' thiếu 'visual'")
        if not vi:
            issues.append(f"Đoạn '{sid}' thiếu track tiếng Việt")
        who = s.get("who")
        if spec.get("characters") and not who:
            issues.append(f"Đoạn '{sid}' thiếu 'who' (người nói từng câu)")
        if who:
            if len(who) != len(sents):
                issues.append(f"Đoạn '{sid}': 'who' có {len(who)} mục, lời en có {len(sents)} câu")
            bad = sorted({w for w in who if w not in (spec.get("characters") or {"how": 1, "why": 1})})
            if bad:
                issues.append(f"Đoạn '{sid}': người nói không hợp lệ {bad}")
            turn, turn_words = None, 0
            for w, x in zip(who, sents):
                turn_words = turn_words + len(words(x)) if w == turn else len(words(x))
                turn = w
                if turn_words > 110:
                    warns.append(f"Đoạn '{sid}': {w} nói một lượt quá 110 từ; cân nhắc chia lượt")
                    break
        if k_en != k_vi:
            issues.append(f"Đoạn '{sid}': số [KIỂM] lệch en ({k_en}) / vi ({k_vi})")
        if vi and len(sentences(en)) != len(sentences(vi)):
            issues.append(f"Đoạn '{sid}': số câu en {len(sentences(en))} / vi {len(sentences(vi))} lệch")
        if "—" in en or "—" in vi:
            issues.append(f"Đoạn '{sid}' có dấu gạch dài (em dash)")
        for pat in TICS:
            if re.search(pat, en, re.I):
                issues.append(f"Đoạn '{sid}' có cụm hay gặp ở văn máy: {pat}")
        lens = [len(words(x)) for x in sents]
        if len(lens) >= 4 and (min(lens) > 6 or max(lens) < 14):
            warns.append(f"Đoạn '{sid}': nhịp câu đều (ngắn nhất {min(lens)}, dài nhất {max(lens)} từ); cần một câu ≤ 6 và một câu ≥ 14")
        if vi and sec_en and abs(sec_vi / sec_en - 1) > 0.15:
            warns.append(f"Đoạn '{sid}': thời lượng vi {sec_vi:.0f}s / en {sec_en:.0f}s")
        digits = [d for d in re.findall(r"\b\d[\d,.]*\b", en) if not re.fullmatch(r"(19|20)\d\d", d)]
        if digits:
            warns.append(f"Đoạn '{sid}': nên viết bằng chữ {digits}")
        if (re.search(r"\d", en) or re.search(r"\b(hundred|thousand|million|times|percent)\b", en, re.I)) and not s.get("sources"):
            issues.append(f"Đoạn '{sid}' có con số nhưng không có nguồn")
        for b in BANNED:
            if re.search(r"\b" + re.escape(b) + r"\b", en.lower()):
                issues.append(f"Đoạn '{sid}' dùng từ cấm '{b}'")
        if s.get("short"):
            short_words += we
        rows.append((sid, we, round(sec_en), wv, round(sec_vi), avg, longest, k_en))
    if not (lo <= total_en <= hi):
        issues.append(f"Tổng {total_en} từ tiếng Anh (cần {lo}–{hi})")
    if spec.get("short_script"):
        short_words = len(words(spec["short_script"]))
    if short_words == 0:
        issues.append("Chưa có short_script cho bản dọc")
    elif short_words > 150:
        issues.append(f"Bản dọc {short_words} từ (tối đa 150)")
    last = segs[-1].get("en", "").lower() if segs else ""
    if typ == "how" and not re.search(r"\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday|next)\b", last):
        warns.append("Đoạn cuối chưa hẹn ngày video Why")
    if kiem:
        issues.append(f"Còn {kiem} chỗ [KIỂM] (chặn thu giọng)")
    return rows, total_en, total_vi_sec, issues, warns

def main():
    failed = False
    for path in sys.argv[1:]:
        rows, total, vi_sec, issues, warns = check(json.load(open(path, encoding="utf-8")))
        print(f"\n=== {path} ===")
        print(f"{'đoạn':<12}{'từ en':>6}{'s en':>6}{'từ vi':>7}{'s vi':>6}{'TB câu':>8}{'câu dài nhất':>14}{'[KIỂM]':>8}")
        for r in rows:
            print(f"{r[0]:<12}{r[1]:>6}{r[2]:>6}{r[3]:>7}{r[4]:>6}{r[5]:>8}{r[6]:>14}{r[7]:>8}")
        print(f"Tổng: {total} từ ≈ {total / EN_WPM:.1f} phút (en); vi ≈ {vi_sec / 60:.1f} phút")
        print(f"Lỗi ({len(issues)}):")
        for x in issues:
            print("  ✗", x)
        print(f"Lưu ý ({len(warns)}):")
        for x in warns:
            print("  •", x)
        print("KẾT LUẬN:", "CHƯA ĐẠT" if issues else "ĐẠT")
        failed = failed or bool(issues)
    return 1 if failed else 0

if __name__ == "__main__":
    sys.exit(main())
```

## 13. Tự kiểm trước khi giao

- [ ] Đã hỏi bước 0, hoặc ghi rõ mặc định đã dùng trong `market_answers`.
- [ ] Dàn ý có ngân sách từ và đã được duyệt trước khi viết.
- [ ] Dàn ý và kịch bản đều giao kèm sơ đồ cấu trúc đặt ở đầu. Mọi vòng mở ở hook có mũi tên đứt khép lại, và `diagram` trong spec khớp với sơ đồ.
- [ ] Các chương khớp với dữ liệu tìm kiếm; câu hỏi ở hook được trả lời đầy đủ.
- [ ] Script kiểm không còn lỗi ngoài [KIỂM].
- [ ] Mỗi thị trường có tiêu đề theo đúng mẫu câu; thị trường chưa đo không có ví dụ địa phương tự nghĩ ra.
- [ ] Track `vi` có ví dụ địa phương có nguồn, hoặc ghi rõ "không dùng".
- [ ] `short_script` ≤ 150 từ, mọi sự thật có trong kịch bản dài.
- [ ] How có cầu sang Why; Why có dẫn lại How.
- [ ] Không giọng trẻ con, không chi tiết thương tích, không affiliate ở video có người chết.
- [ ] Có bảng phác thảo truyện tranh (mục 11b): mọi câu có số, so sánh, chuyển động đều có ô; mỗi ô nêu mục đích của cảnh; không ô nào in số còn `[KIỂM]`.
- [ ] Mọi ô đã chấm `render_risk` (mục 8b). Ô rủi ro hoặc chưa làm được đã được cảnh báo, người dùng đã chọn giữ hay đổi, và quyết định ghi vào `visual_decisions`.
- [ ] Đã chạy quy trình kể chuyện 7 lượt (5d):
  - có câu ABT có "nhưng";
  - chuỗi nhịp không có "và rồi";
  - mọi vòng mở đã khép và mọi cài đã trả;
  - hook vào giữa sự việc và WHY hỏi thay người xem trước giây thứ 10.
- [ ] Spec, bản đọc, phác thảo và script kiểm đã lưu vào thư mục kênh.