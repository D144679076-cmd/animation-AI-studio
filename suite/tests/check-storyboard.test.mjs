import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { checkShortStoryboard } from "../../scripts/check-storyboard.mjs";

const examples = join(dirname(fileURLToPath(import.meta.url)), "..", "examples");
const load = (path) => JSON.parse(readFileSync(join(examples, path), "utf8"));
const sample = () => structuredClone(load("short_storyboard.example.json"));
const rights = () => structuredClone(load("short_demo/rights.json"));
const hasError = (result, fragment) =>
  assert.ok(result.errors.some((e) => e.includes(fragment)), `thiếu lỗi "${fragment}": ${result.errors.join(" | ")}`);

test("ví dụ đạt, không lỗi, không cảnh báo", () => {
  const result = checkShortStoryboard(sample(), { rights: rights() });
  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.warnings, []);
  assert.equal(result.stats.shots, 7);
});

test("sai schema (trường lạ, khổ khác 1080x1920) bị từ chối", () => {
  const extra = sample();
  extra.token = "x";
  hasError(checkShortStoryboard(extra), "schema");
  const wide = sample();
  wide.width = 1920;
  hasError(checkShortStoryboard(wide), "schema");
});

test("shot hở hoặc chồng thời gian bị báo", () => {
  const gap = sample();
  gap.shots[1].start = 3.5;
  hasError(checkShortStoryboard(gap), "phải liền nhau");
  const short = sample();
  short.shots.at(-1).end = 20;
  hasError(checkShortStoryboard(short), "khác duration_s");
});

test("câu không thuộc shot nào hoặc nằm ngoài shot bị báo", () => {
  const orphan = sample();
  orphan.shots[0].sents = [];
  assert.ok(checkShortStoryboard(orphan).errors.some((e) => e.includes("schema")), "sents rỗng vi phạm schema");
  const moved = sample();
  moved.shots[0].sents = ["s1", "s2"];
  moved.shots[1].sents = ["s3"];
  hasError(checkShortStoryboard(moved), "ngoài shot");
  const missing = sample();
  missing.shots[1].sents = ["s9"];
  hasError(checkShortStoryboard(missing), "không có");
});

test("cụm phụ đề ngoài thời gian câu bị báo", () => {
  const sb = sample();
  sb.sentences[0].chunks[0].end = 99;
  hasError(checkShortStoryboard(sb), "ngoài thời gian của câu");
});

test("quá 2 shot liền cùng kiểu bị báo lỗi", () => {
  const sb = sample();
  for (const shot of sb.shots.slice(0, 3)) shot.kind = "title";
  hasError(checkShortStoryboard(sb), "liền cùng kiểu");
});

test("ảnh thiếu trong sổ giấy phép là lỗi; chưa kiểm là cảnh báo", () => {
  const ledger = rights();
  ledger.assets = [];
  hasError(checkShortStoryboard(sample(), { rights: ledger }), "không có trong rights.json");
  const unchecked = rights();
  unchecked.assets[0].license_status = "unchecked";
  const result = checkShortStoryboard(sample(), { rights: unchecked });
  assert.deepEqual(result.errors, []);
  assert.ok(result.warnings.some((w) => w.includes("chưa kiểm giấy phép")));
});

test("sự kiện còn check được đếm; đọc quá nhanh bị cảnh báo", () => {
  const sb = sample();
  sb.shots[3].facts[0].status = "check";
  assert.equal(checkShortStoryboard(sb).stats.openChecks, 1);
  const fast = sample();
  // Từ ngắn để không vượt maxLength 400 ký tự của schema.
  for (const sentence of fast.sentences) sentence.text += ` ${Array.from({ length: 30 }, () => "a").join(" ")}`;
  assert.ok(checkShortStoryboard(fast).warnings.some((w) => w.includes("từ/phút")));
});
