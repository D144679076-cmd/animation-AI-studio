// Kiểm máy có đủ công cụ ngoài Node để chạy các skill. Dùng: npm run doctor
import { spawnSync } from "node:child_process";

/** Chạy một lệnh với danh sách đối số (không qua shell), trả về dòng đầu của đầu ra hoặc null. */
function probe(command, args) {
  const run = spawnSync(command, args, { encoding: "utf8", timeout: 15000 });
  if (run.error || run.status !== 0) return null;
  return (run.stdout || run.stderr).split("\n")[0].trim();
}

const MIN_NODE_MAJOR = 18;
const nodeMajor = Number(process.versions.node.split(".")[0]);

const checks = [
  { name: "node", need: "bắt buộc", result: nodeMajor >= MIN_NODE_MAJOR ? `v${process.versions.node}` : null, hint: `cần Node >= ${MIN_NODE_MAJOR}` },
  { name: "python3", need: "bắt buộc", result: probe("python3", ["--version"]), hint: "các tool kiểm kịch bản, kb, căn giọng viết bằng Python" },
  { name: "ffmpeg", need: "bắt buộc", result: probe("ffmpeg", ["-version"]), hint: "cắt giọng, trộn tiếng, ghép video (apt install ffmpeg / brew install ffmpeg)" },
  { name: "ffprobe", need: "bắt buộc", result: probe("ffprobe", ["-version"]), hint: "đi kèm ffmpeg" },
  { name: "numpy + pillow", need: "bắt buộc", result: probe("python3", ["-c", "import numpy, PIL; print('ok')"]), hint: "python3 -m pip install numpy pillow" },
  { name: "pocketsphinx", need: "tuỳ chọn", result: probe("python3", ["-c", "import pocketsphinx; print('ok')"]), hint: "căn từng từ; thiếu thì dùng bản ước lượng theo khoảng lặng" },
  {
    name: "chrome/chromium",
    need: "tuỳ chọn",
    result: ["google-chrome", "chromium", "chromium-browser"].map((c) => probe(c, ["--version"])).find(Boolean) ?? null,
    hint: "thiếu thì Remotion tự tải trình duyệt riêng lần render đầu",
  },
];

let missingRequired = 0;
for (const c of checks) {
  const state = c.result ? "ok     " : c.need === "bắt buộc" ? "THIẾU  " : "không có";
  console.log(`${state} ${c.name.padEnd(16)} ${c.result ?? c.hint}`);
  if (!c.result && c.need === "bắt buộc") missingRequired += 1;
}
console.log(missingRequired ? `\n${missingRequired} công cụ bắt buộc còn thiếu.` : "\nĐủ công cụ bắt buộc.");
process.exit(missingRequired ? 1 : 0);
