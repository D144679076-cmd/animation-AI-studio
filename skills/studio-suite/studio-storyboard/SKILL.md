---
name: studio-storyboard
description: Chia lời thành nhịp và hình, khoá storyboard (Short: storyboard.json có schema; phim dài: plan.md theo chương, thế giới, máy quay), kiểm nhịp và hợp đồng hình, rồi chờ người dùng duyệt. Dùng cho giai đoạn storyboard.
---

# Phân cảnh (dùng chung)

Đọc `STATUS.json`, `script.md`, `assets.md`, `rights.json`. Skill này làm giai đoạn `storyboard` và kết thúc ở cổng `storyboard`: sau khi duyệt, hình bị khoá. Phần riêng theo khổ ở gói khổ; chỉ có phần chung ở đây.

## Luật chung của mọi storyboard

1. **Mỗi shot bắt đầu ở một câu** và kéo tới câu bắt đầu của shot sau. Mọi câu của lời đều được phủ.
2. **Một shot một ý, một góc nhìn.** Đổi góc nhìn qua nhịp chuyển rõ, không đổi giữa câu.
3. **Nhịp:** không quá 2 shot liền cùng kiểu hoặc cùng góc; một kiểu không quá 30% số shot; có ít nhất một shot ngắn dưới 3 giây và một shot dài; tránh shot trên 8 giây (phim dài: có sự kiện hình mới mỗi 1,5 đến 3 giây).
4. **Hook:** khung đầu đã có chuyển động trong 0,5 giây; không logo hay thẻ tiêu đề trước giây thứ 10.
5. **Chữ trên hình là chuỗi nguyên vẹn** lấy từ lời hoặc `facts`; con số trên hình có nguồn như con số trong lời. Chưa có nguồn thì chỉ so sánh cao thấp, không in số.
6. **Chống khuôn mẫu:** mỗi video đổi bố cục chính, ẩn dụ hình hoặc thứ tự cơ chế so với video liền trước (sổ ở `skills/VintageDossier-Pack/02-videos/_ledger.md` cho phim dài).
7. **Mỗi shot nêu `purpose`**: một dòng, shot này giúp người xem hiểu điều gì. Shot không có mục đích thì bỏ.
8. Mọi ảnh dùng trong shot phải có trong `rights.json`. Ảnh `unchecked` đánh dấu "nháp" và không đi tiếp tới bản giao.

## Short (`short_9x16`)

Viết `projects/<id>/storyboard.json` theo `suite/schemas/short_storyboard.schema.json` (mẫu: `suite/examples/short_storyboard.example.json`). Kiểm:

```
node scripts/validate.mjs short_storyboard projects/<id>/storyboard.json
node scripts/check-storyboard.mjs projects/<id>/storyboard.json
```

Lệnh thứ hai kiểm thời gian liên tục không chồng, phủ hết thời lượng, nhịp (luật 3), phụ đề nằm trong vùng an toàn, ảnh có trong sổ giấy phép. Đạt cả hai mới gửi người dùng.

Duyệt theo lô 4 đến 6 shot: render ảnh khung từng shot (`studio-build`, lệnh `still`) và gửi kèm bảng ngắn: shot, câu đọc, mục đích, số liệu còn `check`. Người dùng đánh "chuẩn" hoặc "sửa" kèm ghi chú; chỉ sửa và vẽ lại shot bị sửa. Mọi shot chuẩn thì mới xin khoá.

## Phim dài (`long_16x9`)

Viết `projects/<id>/plan.md` ngắn theo `studio-long-documentary/references/build-pipeline.md` mục 3: chương (30 đến 120 giây, mỗi chương một "thế giới"), mỗi nhịp một dòng `từ → hình → mẫu bố cục → máy quay → âm thanh`, bố cục các phần tử cố định trong thế giới, các khoá máy quay. Không lặp mẫu bố cục, kiểu vào hay chuyển động máy quay giữa hai nhịp kề nhau; tránh bố cục đã dùng ở video trước (đọc sổ).

## Cổng và khoá

Gửi người dùng bản tóm tắt: số shot, thời lượng, bảng shot, điểm còn `check`, ảnh còn `unchecked`. Dừng chờ duyệt. Khi người dùng nói "khoá":

```
node scripts/status.mjs approve projects/<id> storyboard
```

Từ đây không sửa storyboard cho tới khi người dùng nói rõ "mở khoá": dùng `node scripts/status.mjs reopen projects/<id> storyboard --reason "..."`, sửa đúng chỗ đổi, duyệt lại các shot đổi, khoá lại. Mở khoá cũng đưa các cổng sau về `reopened` (máy tự làm).

## Kênh How & Why (Short có nhân vật HOW/WHY)

Hợp đồng shot (`view`, `tier`, `axes`, `motion`, `claims`, `refs`) và hậu kiểm bằng `tools/postcheck.py` thuộc quy trình riêng của kênh: xem `studio-short-9x16/references/how-why.md`. Hợp đồng đó chỉ áp cho Short có nhân vật.
