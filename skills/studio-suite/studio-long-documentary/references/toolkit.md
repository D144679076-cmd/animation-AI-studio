# Bộ thành phần `kit.tsx` và công thức bố cục

Nguồn: `skills/VintageDossier-Pack/.claude/skills/dossier-creative-toolkit`. Import từ `"../../styles/dossier/kit"` (file: `skills/VintageDossier-Pack/00-setup/engine/src/styles/dossier/kit.tsx`).

## Thế giới và máy quay
- `WorldCam keys={K[]}`: máy quay trên toạ độ thế giới; `K={t,x,y,z,r}`; mờ chuyển động tự động. `WorldDesk w h`: mặt bàn dưới mọi thứ.
- `Gate shakes={[giây,...]}`: rung cổng phim + rung va chạm (theo màn hình). `FilmLayer vignette`: hạt phim, nhấp nháy, bụi, tối góc (lớp trên cùng).
- `BurnFlash t dur`: chớp sáng cháy phim (đổi chương, tiếng súng). `Shutter t`: đen 2 khung.
- `kf(keys,s,prop)`: lấy mẫu một đường khoá bất kỳ. `useSec()` trả `{f,s,fps,fr}`; `useProg(t,dur)` trả 0..1.

## Ảnh in và giấy
- `WPrint src aspect w keys={K[] có s,r} t0 from=[dx,dy,drot]`: ảnh tư liệu trong thế giới; con là toạ độ cục bộ (nhãn, nét bút). Thu nhỏ sang bên: thêm khoá `{t:x-1, ...giữ nguyên}, {t:x-0.2, x:.., y:.., s:0.55, r:-6}`.
- `printBox(w,aspect)` trả `{b,W,H}`; `pinAt(w,aspect,keys,s)` trả điểm ghim trong thế giới (cho dây).
- `TypeLabel text t cps size style bar`: máy chữ (có băng hoặc trần). `Roll from to t t2`: số cuộn.
- `PenPath d t dur width` + `wobblyEllipse(cx,cy,rx,ry,seed)`: bút đỏ. `StringLine a b t dur sag`. `Stamp text t x y rot size`. `Pin x y`.

## Bản đồ
- `MapBase map x y s land svg children`: tờ bản đồ (dữ liệu từ make_map.py, import json). `mapXY(map,lon,lat)` trả px trên tấm.
- `CountryFocus d t rgb id` với `NATION.aggressor|defender|ally|neutral`: viền sáng + màu loang.
- `Arrow a c b t dur width` (bậc hai, có đầu mũi tên), `RouteLine d t dur` (đường đi đứt nét), `PulseMarker x y t`, `MapText x y text`.
- Biểu tượng (px tấm, bật vào): `TankIcon a c b t t2` (lăn theo tuyến), `PlaneIcon a b t t2`, `ShipIcon x y t`, `BurstIcon x y t size`, `MissileIcon a b t t2 arc` (chủ đề hiện đại), `FireIcon x y t`, `TroopsIcon a b t t2`.

## Công thức theo loại chuyện
- **Nguồn gốc chiến tranh:** thẻ ngày → ảnh chính của sự kiện châm ngòi (nhãn tên/vai/ngày) → vòng đỏ lên chi tiết → thu nhỏ sang bên → ảnh phản ứng → bay tới bản đồ thời kỳ: bên tấn công sáng, mũi tên + xe tăng/máy bay, bên bị tấn công sáng, nổ ở các thành phố → lùi ra: ảnh lãnh đạo ghim ở rìa bản đồ, dây tới ghim thủ đô → đóng dấu.
- **Vụ án:** nhãn máy chữ đầu hồ sơ (CASE NO. / DATE / CITY) → ảnh nạn nhân/nghi phạm có nhãn băng → bảng chứng cứ có dây → bản đồ vùng với RouteLine (đường trốn) + PulseMarker → tài liệu gạch chân đỏ → dấu phán quyết (GUILTY / UNSOLVED / CASE CLOSED).
- **Thuộc địa / Raj:** bản đồ nền 1880/1900/1914/1930 của Nam Á (lon 60-100, lat-top 38) → Raj thuộc Anh tô màu bên tấn công hoặc trung lập, các tiểu quốc là nhãn mờ → thành phố sự kiện bằng PulseMarker → điện tín/tài liệu → thẻ ngày.
- **Sự cố / thảm hoạ:** thẻ số lớn cuộn (thương vong/tiền) → bản đồ địa điểm PulseMarker + FireIcon → chuỗi ảnh thu sang bên dọc dây thời gian (bố cục 11) → gạch bỏ quan niệm sai.
- **Thập niên 80-90:** ảnh `--color` (màu phai), nhãn có ngày chính xác, bản đồ từ nền 1994.
- **Giải thích kỹ thuật dạng tài liệu:** sơ đồ/ảnh bản vẽ là bản in; thẻ số lớn cho thông số; dây nối nguyên nhân với hậu quả; dấu kết luận cuối.

Mẹo khung bản đồ: giữ vùng truyện ở 50% giữa tấm; đặt tờ bản đồ cách ảnh in ít nhất 600 px trên bàn để lướt có cảm giác di chuyển; tên nước trong make_map theo bản đồ nền (vd "USSR", "British Raj").
