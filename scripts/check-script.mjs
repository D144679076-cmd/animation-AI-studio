// Soát lời đọc dạng văn bản thường (script.md và script_spoken.txt) theo quy tắc chung của studio.
// Không thay cho tools/check_script.py (soát file spec JSON của kênh How & Why).
// Dùng: node scripts/check-script.mjs <script.md> [--spoken script_spoken.txt] [--max-words 25]
//                                     [--target-words N] [--tolerance 0.05]
// Thoát 1 nếu có LỖI; cờ `[check: ...]` còn mở được đếm để ghi vào STATUS.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export const DEFAULT_MAX_WORDS = 25;
export const SHORT_SENTENCE_WORDS = 6;
export const LONG_SENTENCE_WORDS = 14;
export const DEFAULT_TOLERANCE = 0.05;
/** Cụm văn máy hay gặp; danh sách ngắn, chủ đề hoặc thị trường có thể thêm. */
export const MACHINE_PHRASES = ["in today's world", "in the ever-evolving", "let's dive in", "let's delve", "hãy cùng khám phá", "trong thế giới ngày nay"];

const CHECK_FLAG = /\[check:[^\]]*\]/gi;
const EM_DASH = /—/;
const DIGIT = /\d/;

/** Bỏ tiêu đề Markdown, ghi chú trong ngoặc vuông và dòng trống; trả về các dòng lời đọc. */
export function spokenLines(markdown) {
  return markdown
    .split(/\r?\n/)
    .map((line) => line.replace(CHECK_FLAG, "").trim())
    .filter((line) => line && !line.startsWith("#") && !line.startsWith(">") && !/^\[.*\]$/.test(line));
}

/** Tách câu theo dấu kết câu; giữ đơn giản và xác định. */
export function sentences(lines) {
  return lines.join(" ").split(/(?<=[.!?…])\s+/).map((s) => s.trim()).filter(Boolean);
}

export const wordCount = (text) => (text.match(/\S+/g) ?? []).length;

/**
 * Soát một lời đọc. `scriptText` là script.md; `spokenText` (tuỳ chọn) là script_spoken.txt.
 * Trả về `{ errors, warnings, stats }`.
 */
export function checkScript(scriptText, { spokenText, maxWords = DEFAULT_MAX_WORDS, targetWords, tolerance = DEFAULT_TOLERANCE } = {}) {
  const errors = [];
  const warnings = [];
  const lines = spokenLines(scriptText);
  const list = sentences(lines);
  const counts = list.map(wordCount);
  const totalWords = counts.reduce((a, b) => a + b, 0);
  const openFlags = (scriptText.match(CHECK_FLAG) ?? []).length;

  if (!list.length) errors.push("không có câu nào");
  list.forEach((sentence, i) => {
    if (counts[i] > maxWords) errors.push(`câu ${i + 1} dài ${counts[i]} từ (tối đa ${maxWords}): "${sentence.slice(0, 50)}…"`);
    if (EM_DASH.test(sentence)) errors.push(`câu ${i + 1} có dấu gạch dài`);
    const lower = sentence.toLowerCase();
    const phrase = MACHINE_PHRASES.find((p) => lower.includes(p));
    if (phrase) errors.push(`câu ${i + 1} có cụm văn máy "${phrase}"`);
  });
  if (list.length && !counts.some((n) => n <= SHORT_SENTENCE_WORDS)) warnings.push(`không có câu ngắn (${SHORT_SENTENCE_WORDS} từ trở xuống)`);
  if (list.length && !counts.some((n) => n >= LONG_SENTENCE_WORDS)) warnings.push(`không có câu dài (${LONG_SENTENCE_WORDS} từ trở lên)`);

  if (targetWords) {
    const low = Math.floor(targetWords * (1 - tolerance));
    const high = Math.ceil(targetWords * (1 + tolerance));
    if (totalWords < low || totalWords > high) errors.push(`${totalWords} từ, ngoài khoảng ${low} đến ${high} (mục tiêu ${targetWords} ±${Math.round(tolerance * 100)}%)`);
  }

  if (spokenText !== undefined) {
    spokenLines(spokenText).forEach((line, i) => {
      if (DIGIT.test(line)) errors.push(`script_spoken dòng ${i + 1} còn chữ số: số và ký hiệu phải viết ra như đọc`);
    });
    const spokenWords = wordCount(spokenLines(spokenText).join(" "));
    if (Math.abs(spokenWords - totalWords) > Math.max(10, totalWords * 0.15)) {
      warnings.push(`script_spoken ${spokenWords} từ lệch nhiều so với script ${totalWords} từ (số được đọc dài hơn là bình thường)`);
    }
  }
  if (openFlags > 0) warnings.push(`còn ${openFlags} cờ [check: ...] chưa gỡ: chưa được thu giọng`);

  return { errors, warnings, stats: { sentences: list.length, words: totalWords, openFlags } };
}

function flag(argv, name) {
  const at = argv.indexOf(name);
  return at >= 0 ? argv[at + 1] : undefined;
}

function main(argv) {
  const file = argv.find((a, i) => !a.startsWith("--") && !(i > 0 && argv[i - 1].startsWith("--")));
  if (!file) {
    console.error("Dùng: node scripts/check-script.mjs <script.md> [--spoken FILE] [--max-words N] [--target-words N] [--tolerance 0.05]");
    return 2;
  }
  const spokenFile = flag(argv, "--spoken");
  const result = checkScript(readFileSync(file, "utf8"), {
    spokenText: spokenFile ? readFileSync(spokenFile, "utf8") : undefined,
    maxWords: flag(argv, "--max-words") ? Number(flag(argv, "--max-words")) : DEFAULT_MAX_WORDS,
    targetWords: flag(argv, "--target-words") ? Number(flag(argv, "--target-words")) : undefined,
    tolerance: flag(argv, "--tolerance") ? Number(flag(argv, "--tolerance")) : DEFAULT_TOLERANCE,
  });
  const { sentences: n, words, openFlags } = result.stats;
  console.log(`${n} câu, ${words} từ, ${openFlags} cờ check mở`);
  for (const e of result.errors) console.error(`LỖI ${e}`);
  for (const w of result.warnings) console.warn(`CẢNH BÁO ${w}`);
  return result.errors.length ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exit(main(process.argv.slice(2)));
}
