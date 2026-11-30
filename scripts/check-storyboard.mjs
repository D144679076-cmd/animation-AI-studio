// Kiểm storyboard Short (sau khi đã qua schema): thời gian liên tục, phủ hết lời, nhịp, giấy phép ảnh.
// Dùng: node scripts/check-storyboard.mjs <storyboard.json> [--rights rights.json]
// Thoát 1 nếu có LỖI. Cờ `check` còn mở được đếm để ghi vào STATUS.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { validateData } from "./validate.mjs";

/** Sai số thời gian chấp nhận được giữa hai shot kề nhau (giây). */
export const TIME_EPSILON = 0.001;
/** Một kiểu shot không quá tỉ lệ này khi có từ MIN_SHOTS_FOR_SHARE shot trở lên. */
export const MAX_KIND_SHARE = 0.3;
export const MIN_SHOTS_FOR_SHARE = 5;
export const MAX_SAME_KIND_IN_ROW = 2;
export const SHORT_SHOT_SECONDS = 3;
export const LONG_SHOT_SECONDS = 8;
export const MAX_WORDS_PER_MINUTE = 175;

const near = (a, b, eps = TIME_EPSILON) => Math.abs(a - b) <= eps;
const words = (text) => (text.match(/\S+/g) ?? []).length;

/** Soát một storyboard. `rights` (tuỳ chọn) là nội dung rights.json. Trả về `{ errors, warnings, stats }`. */
export function checkShortStoryboard(storyboard, { rights } = {}) {
  const errors = validateData("short_storyboard", storyboard).map((e) => `schema: ${e}`);
  if (errors.length) return { errors, warnings: [], stats: {} };
  const warnings = [];
  const { shots, sentences, duration_s: duration } = storyboard;

  // Thời gian liên tục, không chồng, phủ hết thời lượng.
  if (!near(shots[0].start, 0)) errors.push(`shot ${shots[0].id} phải bắt đầu ở 0 s (đang ${shots[0].start})`);
  shots.forEach((shot, i) => {
    if (shot.end <= shot.start) errors.push(`shot ${shot.id}: end phải lớn hơn start`);
    const next = shots[i + 1];
    if (next && !near(shot.end, next.start)) errors.push(`shot ${shot.id} kết thúc ${shot.end} nhưng ${next.id} bắt đầu ${next.start}: phải liền nhau`);
  });
  const last = shots.at(-1);
  if (Math.abs(last.end - duration) > 0.05) errors.push(`shot cuối kết thúc ${last.end}, khác duration_s ${duration}`);

  // Câu: thứ tự, không chồng, cụm phụ đề nằm trong câu.
  sentences.forEach((s, i) => {
    if (s.end <= s.start) errors.push(`câu ${s.id}: end phải lớn hơn start`);
    if (i > 0 && s.start < sentences[i - 1].end - TIME_EPSILON) errors.push(`câu ${s.id} chồng lên câu ${sentences[i - 1].id}`);
    if (s.end > duration + 0.05) errors.push(`câu ${s.id} vượt duration_s`);
    s.chunks.forEach((c, j) => {
      if (c.end <= c.start) errors.push(`câu ${s.id} cụm ${j + 1}: end phải lớn hơn start`);
      if (c.start < s.start - TIME_EPSILON || c.end > s.end + TIME_EPSILON) errors.push(`câu ${s.id} cụm ${j + 1} nằm ngoài thời gian của câu`);
      if (j > 0 && c.start < s.chunks[j - 1].end - TIME_EPSILON) errors.push(`câu ${s.id} cụm ${j + 1} chồng cụm trước`);
    });
  });

  // Phủ lời: mọi câu thuộc ít nhất một shot, và shot đó bao trùm thời điểm bắt đầu câu.
  const sentenceById = new Map(sentences.map((s) => [s.id, s]));
  for (const shot of shots) {
    for (const id of shot.sents) if (!sentenceById.has(id)) errors.push(`shot ${shot.id} nhắc câu không có: ${id}`);
  }
  for (const s of sentences) {
    const owner = shots.find((shot) => shot.sents.includes(s.id));
    if (!owner) errors.push(`câu ${s.id} không thuộc shot nào`);
    else if (s.start < owner.start - TIME_EPSILON || s.start >= owner.end) {
      errors.push(`câu ${s.id} bắt đầu ${s.start} ngoài shot ${owner.id} (${owner.start} đến ${owner.end})`);
    }
  }

  // Nhịp.
  let run = 1;
  shots.forEach((shot, i) => {
    run = i > 0 && shot.kind === shots[i - 1].kind ? run + 1 : 1;
    if (run > MAX_SAME_KIND_IN_ROW) errors.push(`shot ${shot.id}: quá ${MAX_SAME_KIND_IN_ROW} shot liền cùng kiểu "${shot.kind}"`);
  });
  if (shots.length >= MIN_SHOTS_FOR_SHARE) {
    const counts = shots.reduce((m, s) => m.set(s.kind, (m.get(s.kind) ?? 0) + 1), new Map());
    for (const [kind, n] of counts) {
      if (n / shots.length > MAX_KIND_SHARE) warnings.push(`kiểu "${kind}" chiếm ${Math.round((100 * n) / shots.length)}% số shot (tối đa ${MAX_KIND_SHARE * 100}%)`);
    }
  }
  const lengths = shots.map((s) => s.end - s.start);
  if (!lengths.some((l) => l < SHORT_SHOT_SECONDS)) warnings.push(`không có shot ngắn dưới ${SHORT_SHOT_SECONDS} s`);
  for (const shot of shots) {
    if (shot.end - shot.start > LONG_SHOT_SECONDS) warnings.push(`shot ${shot.id} dài ${(shot.end - shot.start).toFixed(1)} s (nên tránh trên ${LONG_SHOT_SECONDS} s)`);
  }
  const totalWords = sentences.reduce((n, s) => n + words(s.text), 0);
  const wpm = (totalWords / duration) * 60;
  if (wpm > MAX_WORDS_PER_MINUTE) warnings.push(`tốc độ đọc ${Math.round(wpm)} từ/phút vượt ${MAX_WORDS_PER_MINUTE}`);

  // Giấy phép ảnh và cờ check.
  const ledger = rights ? new Map(rights.assets.map((a) => [a.id, a])) : null;
  let unverifiedPhotos = 0;
  for (const shot of shots) {
    for (const layer of shot.layers) {
      if (layer.type !== "photo") continue;
      if (!ledger) continue;
      const entry = ledger.get(layer.rights_id);
      if (!entry) errors.push(`shot ${shot.id}: ảnh ${layer.file} có rights_id "${layer.rights_id}" không có trong rights.json`);
      else if (entry.license_status !== "verified") unverifiedPhotos += 1;
    }
  }
  if (unverifiedPhotos) warnings.push(`${unverifiedPhotos} lớp ảnh còn chưa kiểm giấy phép: chỉ là bản nháp, chưa được giao`);
  const openChecks = shots.flatMap((s) => s.facts ?? []).filter((f) => f.status === "check").length;
  if (openChecks) warnings.push(`${openChecks} sự kiện còn "check": phải mở nguồn kiểm trước khi in lên hình và trước khi thu giọng`);

  return {
    errors,
    warnings,
    stats: { shots: shots.length, duration, words: totalWords, wordsPerMinute: Math.round(wpm), openChecks, unverifiedPhotos },
  };
}

function flag(argv, name) {
  const at = argv.indexOf(name);
  return at >= 0 ? argv[at + 1] : undefined;
}

function main(argv) {
  const file = argv.find((a, i) => !a.startsWith("--") && !(i > 0 && argv[i - 1].startsWith("--")));
  if (!file) {
    console.error("Dùng: node scripts/check-storyboard.mjs <storyboard.json> [--rights rights.json]");
    return 2;
  }
  const rightsFile = flag(argv, "--rights");
  const result = checkShortStoryboard(JSON.parse(readFileSync(file, "utf8")), {
    rights: rightsFile ? JSON.parse(readFileSync(rightsFile, "utf8")) : undefined,
  });
  const { stats } = result;
  if (stats.shots) console.log(`${stats.shots} shot, ${stats.duration} s, ${stats.words} từ (${stats.wordsPerMinute}/phút), ${stats.openChecks} check mở`);
  for (const e of result.errors) console.error(`LỖI ${e}`);
  for (const w of result.warnings) console.warn(`CẢNH BÁO ${w}`);
  return result.errors.length ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exit(main(process.argv.slice(2)));
}
