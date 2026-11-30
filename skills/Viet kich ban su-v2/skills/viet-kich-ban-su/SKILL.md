---
name: "viet-kich-ban-su"
description: "Từ một kịch bản bất kỳ đến storyboard đã khoá cho video 2D lịch sử Shorts (mọi chủ đề): form, phiếu kiểm đầu vào, tìm ảnh tư liệu, vẽ frame bằng hình khối, duyệt từng frame, khoá frame vào hồ sơ dự án của series."
---

# Viết kịch bản và duyệt frame (video lịch sử, bước 1 đến 5)

Skill này làm bước 1 đến 5 của quy trình do `lam-video-lich-su` điều phối, cho bất kỳ chủ đề lịch sử nào (Nội chiến Mỹ, La Mã, Thế chiến, một nhân vật...). Người dùng cũng có thể gọi thẳng. Gọi thẳng thì tự chọn series và hồ sơ như mục dưới.

Người dùng nói tiếng Việt; trao đổi bằng tiếng Việt. Lời đọc video theo ngôn ngữ khán giả của series (mặc định tiếng Anh tự nhiên cho khán giả Mỹ và Anh). Hoạt hình 2D vui nhộn; chính xác về sự kiện và số liệu, không đòi hình giống thật.

## Hồ sơ của series

Mỗi series có một Claude Doc "Hồ sơ dự án: <tên series> (<n> Short)" với bảng tiến độ, thông số chung và mục "Ghi chú theo chủ đề" (các bên và màu, điều nhạy cảm riêng, nguồn ảnh ưu tiên, hình khối còn thiếu). Được `lam-video-lich-su` gọi thì nhận sẵn slug hồ sơ. Gọi thẳng thì: ToolSearch `select:mcp__claude-artifacts__list_artifacts,...` rồi `list_artifacts` với query "Hồ sơ dự án", hỏi người dùng series nào (hoặc lập hồ sơ mới theo mô tả trong skill lam-video-lich-su). Đọc hồ sơ trước khi làm: mục "Ghi chú theo chủ đề" quyết định màu từng bên, điều cần tránh và nguồn ảnh của chủ đề này.

Kit code (artifact nhiều file, riêng tư) dùng chung mọi series: slug fdcc5098-18c6-4764-8cf2-3ec89c8db11d.

## Bước 0: nạp kit vào chat này (một lần mỗi chat)

Nếu thư mục `/home/claude/kit` đã có thì bỏ qua. Nếu chưa:

1. ToolSearch `select:mcp__claude-artifacts__read_file,mcp__Claude_Docs__read,mcp__Claude_Docs__update,mcp__Claude_Docs__batch,mcp__Claude_Docs__guide,mcp__claude-artifacts__list_types`.
2. Gọi `mcp__claude-artifacts__read_file` với `slug fdcc5098-18c6-4764-8cf2-3ec89c8db11d` và `paths`: `README.md`, `studio.py.txt`, `motion_export.py.txt`, `sprites.json`, `engine/__init__.py.txt`, `engine/core.py.txt`, `engine/scenes.py.txt`, `engine/sprites.py.txt`, `motion/shared.js`, `motion/smoke.js`, `style/history_default.json`, `templates/storyboard.template.json`, `forms/README.md`, `forms/short_60s.md`, `forms/long_10min.md`, `forms/new_topic.md`, `examples/us_civil_war_p1_storyboard.json`, `examples/us_civil_war_p1_timeline.json`.
3. Kết quả lưu từng file vào một đường dẫn có tên ngẫu nhiên dưới `/tmp/claude-tool-results/...` (dòng "saved to" theo đúng thứ tự `paths`). Dùng một lệnh Bash gồm các dòng `cp` để chép từng file về `/home/claude/kit/<đường dẫn>` và bỏ đuôi `.txt` khỏi file `.py.txt` (ví dụ `studio.py.txt` thành `studio.py`). Tạo trước các thư mục `engine motion style templates forms examples`. Không chép nội dung qua hội thoại.
4. Kiểm: `python3 /home/claude/kit/studio.py sprites | head -3`. Mạng của shell thường tắt nên không cài gói; Pillow, Node 22 và ffmpeg có sẵn.
5. Tạo thư mục dự án cho phần đang làm: `mkdir -p /home/claude/proj/<series>/p<N>/assets /home/claude/proj/<series>/p<N>/style && cp /home/claude/kit/style/history_default.json /home/claude/proj/<series>/p<N>/style/`. Storyboard là `storyboard.json` trong thư mục đó; mẫu ở `kit/templates/storyboard.template.json`; `examples/` là ví dụ một Short đã làm (chỉ để tham khảo định dạng).

Nếu phần đã khoá frame rồi (xem bảng tiến độ), storyboard nằm trong tab "Storyboard P<N>" của hồ sơ: đọc về và ghi ra file thay vì làm lại. Ảnh tư liệu không nằm trong hồ sơ: nếu cần dựng lại thì xin người dùng gửi lại ảnh hoặc tải lại từ link nguồn ghi trong storyboard.

## Bước 1: Form

Người dùng đưa kịch bản bất kỳ (dán, đính kèm, hoặc trong tài liệu kịch bản của series). Không bắt theo form. Tự trích ra các mục sau; mục nào thiếu thì hỏi MỘT lần bằng AskUserQuestion hoặc một danh sách ngắn, kèm mặc định để người dùng chỉ cần nói "ok":

| Mục | Mặc định nếu không nói |
|---|---|
| Tên series, số phần | lấy từ hồ sơ |
| Điều người xem nhớ sau video (một câu) | hỏi |
| Độ dài mục tiêu | 60 s (Short 45 đến 90 s), khoảng 145 từ |
| Hook (câu đầu) | câu đầu của kịch bản |
| Số liệu và nguồn từng con số | tự tìm nguồn; chưa kiểm thì đánh status check |
| Ảnh tư liệu | "tìm giúp" (xem mục Ảnh) |
| Giọng | B: dựng không tiếng, lồng sau (A đã thu, C không cần) |
| Tỉ lệ | 9:16 |
| Bảng màu, font | bản nháp trong style, chưa duyệt (cho dựng rough, chặn final) |
| Các bên và màu, điều cần tránh | đọc từ "Ghi chú theo chủ đề" của hồ sơ; chủ đề mới thì hỏi và ghi vào hồ sơ |

Chuyển kịch bản về `storyboard.json`: mỗi câu một mục trong `sentences` (`id`, `en` là lời đọc, `chunks` là các cụm phụ đề ngắn, dùng `*...*` để nhấn từ khoá). Trường `en` chứa lời đọc dù ngôn ngữ series là gì. Chưa vẽ shot ở bước này.

Mẫu dẫn dắt (chỉ gợi ý khi người dùng chưa có):

- S1 Con số trước: mở bằng một con số gây khựng, rồi giải thích.
- S2 Ngộ nhận lịch sử: điều mọi người tin, rồi điều thật.
- S3 Một quyết định: một lựa chọn, hai hướng, hậu quả.
- S4 Chuỗi nhân quả: A dẫn tới B dẫn tới C.
- S5 Bản đồ và thời gian: ai đi đâu, khi nào.
- S6 Tài liệu gốc: một văn bản hoặc một tấm ảnh làm trục.

## Bước 2: Kiểm đầu vào (CỔNG 1)

Chạy `cd /home/claude/proj/<series>/p<N> && python3 /home/claude/kit/studio.py check storyboard.json --target <giây> --refine tinhchinh.md`. Lệnh in phiếu kiểm 11 nhóm: Kịch bản, Sự kiện, Ảnh, Nội dung nhạy cảm, Giới hạn Motion, Khả thi hình, Nhịp hình, Phong cách, Phụ đề, Giọng và thời gian, Tiếng Anh tự nhiên. Mức CHẶN (phải hết trước khi dựng) và CẢNH BÁO (đưa vào danh sách tinh chỉnh tay). Nhóm Nội dung nhạy cảm của máy chỉ quét từ khoá chung của Motion (giao tranh, thòng lọng, trang phục tổ chức cực đoan, cờ phe thua cuộc); điều nhạy cảm riêng của chủ đề ghi trong hồ sơ thì Claude tự soát tay.

Ngoài phần máy kiểm, Claude tự soát tay:

- Kịch bản: câu tối đa 25 từ; không dấu gạch dài; không từ cấm và không cụm văn máy; có một câu ngắn (6 từ trở xuống) và một câu dài (14 từ trở lên); hook một câu; mọi mở đầu (open loop) được đóng ở cuối.
- Sự kiện: mỗi con số có nguồn đã mở đọc; số tranh cãi ghi dưới dạng khoảng (ví dụ ước lượng giữa hai mốc kèm tên nguồn); mục status check phải được kiểm trước khi in lên hình. Chưa kiểm được thì giữ "check", nói rõ với người dùng.
- Ngôn ngữ tự nhiên: soát từng câu cho khán giả của series; nói rõ với người dùng rằng không có người bản xứ duyệt.
- Nhạy cảm: xem mục riêng.

Báo cho người dùng phiếu kiểm dạng bảng ngắn (nhóm, kết quả, điều cần làm). CỔNG 1: chỉ qua khi hết mục CHẶN và người dùng đồng ý dựng. Ghi tiến độ: Phiếu kiểm "Đạt (...)".

Video dài hơn 300 s hoặc hơn 24 shot: phiếu kiểm sẽ CHẶN vì Motion. Chia thành các chương (mỗi chương một storyboard, một phim, khoảng 100 s), chốt khung hình đầu mỗi chương với người dùng rồi mới vẽ frame.

## Ảnh tư liệu

Chỉ dùng ảnh hợp pháp: tài liệu, bản đồ, hiện vật, cảnh vật, tranh minh hoạ thời đó. Nguồn tìm: lấy từ mục "Nguồn ảnh ưu tiên" của hồ sơ; chưa có thì dùng thư viện quốc gia, kho lưu trữ nhà nước, Wikimedia Commons và bảo tàng của nước liên quan.

Cách làm khi người dùng ở máy tính (có Claude in Chrome): tải các công cụ Chrome bằng MỘT lệnh ToolSearch (xem skill chrome-browser nếu có), gọi `tabs_context_mcp`, mở tab mới, tìm ảnh, lập bảng ứng viên gồm link, mô tả, giấy phép, dòng ghi nguồn, kích thước. Người dùng chọn rồi Claude mới tải.

- Gặp captcha hoặc "xác minh không phải robot": dừng, mở trang đó cho người dùng tự xác minh.
- Trang không có nút tải: nhờ người dùng chụp màn hình rồi đính kèm vào chat.
- Ảnh chân dung người thật nhận ra được: không tải, không nhúng; mở trang để người dùng tự lưu hoặc chụp.
- Ảnh có thi thể hoặc giao tranh: không dùng.
- Trên điện thoại hoặc khi Chrome không có: nhờ người dùng đính kèm ảnh. Cách chắc nhất vẫn là người dùng đính kèm vào chat.
- Mỗi ảnh ghi trong `assets` của storyboard: `file`, `credit`, `source` (link trang gốc), `license` (để `unchecked` cho đến khi đọc điều khoản trang gốc), `tone`. Ảnh `unchecked` bị chặn khi đăng.
- Ảnh rộng dưới 800 px dễ vỡ khi phóng: nói cho người dùng.

## Bước 3: Vẽ frame

Mỗi shot là một khung hình. Một shot gồm: `id`, `sents` (id câu), `kind`, `view` (góc hình), tuỳ chọn `panel` (ảnh tư liệu có zoom), `items`, `facts`, và cho bước duyệt thêm `purpose` (một dòng: shot này giúp người xem hiểu điều gì), `tier`, `needs` (việc còn thiếu). Khung hình 1080 x 1920; phụ đề nằm quanh y=1700, nên đặt hình và chữ trong vùng y từ 100 đến 1560.

Chạy `python3 /home/claude/kit/studio.py scenes` để xem loại item (text, number, line, wave, band, card, box, hatchbox, dots, persons, bars, plants, statesmap, sprite) và `python3 /home/claude/kit/studio.py sprites` để xem danh sách hình khối. Hai loại `plants` và `statesmap` là của series Nội chiến Mỹ (cây bông, bản đồ ô vuông các bang Mỹ): đừng dùng cho chủ đề khác; thay bằng hình khối và ảnh tư liệu.

### Bộ hình khối (vui, không cần chính xác)

- Người: đầu tròn, thân chữ nhật (`person`) hoặc tam giác (`person_tri`). Lính: `soldier`, `soldier_tri`. Ngựa: `horse`, `horseman`.
- Cảnh: `tree`, `pine`, `cotton`, `hill`, `river`, `fence`, `sun`, `cloud`. Nhà cửa: `house`, `tent`, `church`, `factory`. Vật: `steamboat`, `train`, `wagon`, `cannon` (đứng yên), cờ `flag_us`.
- Biểu tượng: `scale`, `book`, `coin`, `clock`, `arrow`, `question`, `star`, `document`, `pin`.
- Dùng: `{"k":"sprite","n":"soldier","x":300,"y":1100,"h":260,"col":["a"],"repeat":{"n":4,"dx":150,"stagger":0.2}}`. `y` là chân hình; `col` là màu áo; có `flip`, `bob`, `move`, `pop`.
- Các bên trong câu chuyện: mỗi bên một màu trong bảng màu của style (`a`, `b`, `grey`, `accent`, `green`, `mist`), kèm nhãn chữ khi cần phân biệt. Màu và nhãn cụ thể của từng bên lấy từ "Ghi chú theo chủ đề" của hồ sơ, giữ nhất quán suốt series (ví dụ một bên luôn là `a`). Hình `flag_us` chỉ để cho đúng chủ đề Mỹ; chủ đề khác không dùng. Không vẽ mới cờ hay biểu tượng của phe thua cuộc hay tổ chức cực đoan (luật của Motion); muốn thấy bản thật thì dùng ảnh tư liệu.
- Không vẽ giao tranh: người đứng, xếp hàng, hành quân. Trận đánh thể hiện bằng bản đồ có mũi tên.
- Hình khối còn thiếu cho chủ đề (ví dụ mũ giáp La Mã, thuyền buồm, lâu đài): ghi vào `needs` của shot và vào mục "Hình khối còn thiếu" của hồ sơ, báo người dùng; tạm dùng hình gần nhất hoặc biểu tượng, không vẽ chắp vá. Thêm hình mới vào kit là việc của một phiên sửa kit riêng.
- Nhịp: không quá 2 shot liền cùng góc hình; một loại shot không quá 30%; có ít nhất một shot ngắn dưới 3 s và một shot dài trên 8 s (không quá 8 s mỗi shot nếu tránh được).
- Số liệu trên hình lấy đúng từ `facts`. Chữ trên hình là chuỗi nguyên vẹn.

Sau khi viết storyboard chạy lại `check` (phải không còn CHẶN) rồi vẽ frame:

`python3 /home/claude/kit/studio.py frames storyboard.json --batch 6 --cols 3 --cell-w 400`

Lệnh ghi PNG từng shot vào `build/frames/<id>.png` và bảng lô `build/frames/sheet_NN.png` (ghi sẵn mã shot, câu, góc, mục đích). Frame vẽ bằng Pillow nên xấp xỉ phim Motion (Motion vẽ bằng JavaScript); sẽ có bước đối chiếu khi dựng phim.

## Bước 4: Duyệt từng frame (CỔNG 2)

Gửi từng bảng lô cho người dùng bằng SendUserFile (`display render`), kèm bảng ngắn: shot, câu đọc, điều muốn người xem hiểu, số liệu còn check. Hỏi: mỗi frame "chuẩn" hay "sửa" (kèm ghi chú). Một lô 4 đến 6 frame.

- "Chuẩn": ghi nhận.
- "Sửa": sửa đúng shot đó trong storyboard, vẽ lại bằng `frames --only id1,id2` và gửi lại chỉ các frame đã sửa, chờ duyệt lại.
- Sau mỗi lô ghi tiến độ: Frame chuẩn "x/y".
- CỔNG 2: chỉ qua khi mọi frame đều "chuẩn". Nếu người dùng đòi bỏ một mục CHẶN thì nhắc đó là quy tắc, không tự hạ mức.

## Bước 5: Khoá frame (CỔNG 3)

Khi mọi frame chuẩn và người dùng nói "khoá":

1. Chạy `check` lần cuối; còn CHẶN thì không khoá.
2. Ghi toàn bộ `storyboard.json` (và `timeline.json` nếu có) vào hồ sơ của series: gọi `guide` với `topic.tabs` rồi tạo tab mới tên "Storyboard P<N>" (tab con của hồ sơ) có một dòng ngày khoá và một khối mã ```json chứa storyboard. Ghi lại mọi trường: câu, phụ đề, shot, tài sản (đường dẫn và nguồn ảnh), facts.
3. Ghi tiến độ: Khoá frame "Đã khoá (ngày)"; Việc đang dở: "Dựng phim Motion".
4. Từ đây không sửa storyboard cho đến khi người dùng nói rõ "mở khoá" (ghi lý do và ngày vào ô Khoá, sửa, vẽ lại và duyệt lại các frame đổi, khoá lại: thay khối mã trong tab).

Khoá xong, gợi một câu: nếu người dùng dùng giọng B hoặc A, có thể xuất gói giọng `python3 /home/claude/kit/studio.py voicepack storyboard.json` (ghi `voice/voice_pack.md`, `.csv`, `.txt`: lời đọc theo câu kèm mốc giờ, và cảnh báo câu đọc hơn 175 từ/phút) rồi gửi bằng SendUserFile. Khi âm thanh về thì đo mốc thật và căn lại (`studio.py timeline`) rồi cập nhật storyboard khoá bằng quy trình mở khoá.

## Nhạy cảm (áp cho cả kịch bản lẫn hình, mọi chủ đề)

- Giới hạn chung của Motion: không cảnh giao tranh; không vẽ mới cờ hay biểu tượng của phe thua cuộc hay tổ chức cực đoan, thòng lọng, trang phục tổ chức cực đoan; không làm phim ủng hộ hay chống một đảng hay ứng viên. Kể trung lập.
- Ảnh tư liệu thật trong bối cảnh lịch sử thì được.
- Điều nhạy cảm riêng của chủ đề (một biểu tượng, một nhóm người, một sự kiện tang thương) lấy từ hồ sơ; chưa có thì hỏi người dùng một lần và ghi vào hồ sơ.
- Người dùng đòi thứ bị chặn: nói thẳng đó là giới hạn, đề xuất cách thể hiện khác (bản đồ, ảnh tư liệu, biểu tượng).

## Ghi tiến độ khi được gọi thẳng

Nếu không do `lam-video-lich-su` gọi, vẫn cập nhật bảng "Bảng tiến độ" trong hồ sơ của series sau mỗi cổng: `update` thân tab, `target {"kind":"cell","table":"<id bảng>","row":N,"col":M}`, `ifRev` lấy từ lần đọc gần nhất. Cột (đếm từ 0): Phần, Phiếu kiểm, Frame chuẩn, Khoá frame, Phim Motion, Giai đoạn phim, Việc đang dở; hàng 1 là phần đầu.

## Kết thúc mỗi lượt

Một đến hai câu: vừa xong gì, người dùng cần làm gì tiếp. Giữ nguyên câu hỏi đang chờ nếu có. Kịch bản là của người dùng: đề xuất sửa, không tự ý đổi nội dung đã chốt.