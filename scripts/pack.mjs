// Gói cả project thành một file .zip thường (không mã hoá) để chép sang máy khác: giải nén rồi npm install.
// Dùng: npm run pack [-- --out <thư mục>]   (cần python3; mặc định ghi vào ../dist)
// Không gói: .git, node_modules, .claude/skills ở gốc project (sinh lại khi npm install; skill nguồn lồng trong skills/ vẫn được gói),
// file render và cache.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { createReadStream, mkdirSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outFlag = process.argv.indexOf("--out");
const outDir = resolve(outFlag >= 0 ? process.argv[outFlag + 1] : join(root, "..", "dist"));
const archiveTop = "video-studio";
const stamp = new Date().toISOString().slice(0, 10);
const archive = join(outDir, `${archiveTop}-${stamp}.zip`);

/** Tên thư mục/file bị bỏ ở mọi cấp. */
const EXCLUDED_NAMES = [".git", "node_modules", "__pycache__", "out", "render_cache", "dist", ".DS_Store"];
/** Đường dẫn (tính từ gốc project) bị bỏ. */
// how-why/audio (giọng), mẫu giọng how_en_sample.mp3 và sketches (nháp) không đi theo gói. characters/ (nhân vật HOW/WHY) ở lại vì Short dùng.
const EXCLUDED_PATHS = [".claude/skills", "how-why/audio", "how-why/sketches", "how-why/characters/voice/how_en_sample.mp3"];

// Chạy bằng python3 -I (không nạp module từ thư mục hiện tại); tham số truyền theo danh sách, không qua shell.
const ZIP_SCRIPT = `
import json, os, sys, zipfile
root, archive, top, names, paths = sys.argv[1], sys.argv[2], sys.argv[3], set(json.loads(sys.argv[4])), set(json.loads(sys.argv[5]))
with zipfile.ZipFile(archive, "w", zipfile.ZIP_DEFLATED) as z:
    for cur, dirs, files in os.walk(root):
        rel = os.path.relpath(cur, root).replace(os.sep, "/")
        dirs[:] = [d for d in dirs if d not in names and (d if rel == "." else rel + "/" + d) not in paths]
        for f in files:
            if f in names or f.endswith(".pyc") or (f if rel == "." else rel + "/" + f) in paths:
                continue
            full = os.path.join(cur, f)
            if os.path.islink(full):
                continue
            z.write(full, top + "/" + os.path.relpath(full, root).replace(os.sep, "/"))
`;

mkdirSync(outDir, { recursive: true });
const zip = spawnSync(
  "python3",
  ["-I", "-c", ZIP_SCRIPT, root, archive, archiveTop, JSON.stringify(EXCLUDED_NAMES), JSON.stringify(EXCLUDED_PATHS)],
  { encoding: "utf8" },
);
if (zip.error || zip.status !== 0) {
  console.error(`zip lỗi: ${zip.error?.message ?? zip.stderr.trim()}`);
  process.exit(1);
}

const digest = await new Promise((done, fail) => {
  const hash = createHash("sha256");
  createReadStream(archive).on("data", (c) => hash.update(c)).on("end", () => done(hash.digest("hex"))).on("error", fail);
});
writeFileSync(`${archive}.sha256`, `${digest}  ${basename(archive)}\n`);
console.log(`${archive}\nsha256 ${digest}`);
