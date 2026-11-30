import assert from "node:assert/strict";
import { test } from "node:test";
import { checkScript, sentences, spokenLines, wordCount } from "../../scripts/check-script.mjs";

const GOOD = `# Chương 1
Một chiếc tàu rời cảng lúc nửa đêm. Nó biến mất. Nhưng để hiểu vì sao, ta phải quay về mùa đông năm đó, khi cảng bị đóng băng suốt nhiều tuần.
`;

test("tách dòng: bỏ tiêu đề, ghi chú, cờ check", () => {
  const lines = spokenLines("# Tiêu đề\n> ghi chú\n[ghi chú riêng]\nCâu một. [check: nguồn?]\n\nCâu hai.");
  assert.deepEqual(lines, ["Câu một.", "Câu hai."]);
  assert.deepEqual(sentences(lines), ["Câu một.", "Câu hai."]);
  assert.equal(wordCount("a b  c"), 3);
});

test("lời hợp lệ: không lỗi, đủ câu ngắn và dài", () => {
  const r = checkScript(GOOD);
  assert.deepEqual(r.errors, []);
  assert.deepEqual(r.warnings, []);
  assert.equal(r.stats.sentences, 3);
});

test("câu quá dài, gạch dài và cụm văn máy bị báo lỗi", () => {
  const long = Array.from({ length: 30 }, () => "từ").join(" ") + ".";
  assert.match(checkScript(long).errors[0], /dài 30 từ/);
  assert.match(checkScript("Đó là — một điều lạ.").errors[0], /gạch dài/);
  assert.match(checkScript("Let's dive in and see.").errors[0], /cụm văn máy/);
});

test("mục tiêu số từ có dung sai", () => {
  assert.deepEqual(checkScript(GOOD, { targetWords: wordCount(GOOD.replace("# Chương 1", "")) }).errors, []);
  assert.match(checkScript(GOOD, { targetWords: 1000 }).errors[0], /ngoài khoảng/);
});

test("script_spoken còn chữ số thì lỗi", () => {
  const r = checkScript(GOOD, { spokenText: "Năm 1939 tàu rời cảng." });
  assert.match(r.errors[0], /còn chữ số/);
  assert.deepEqual(checkScript(GOOD, { spokenText: "Năm một chín ba chín tàu rời cảng." }).errors, []);
});

test("cờ check mở được đếm và cảnh báo", () => {
  const r = checkScript("Tàu chìm năm đó. [check: ngày?] Rồi mọi thứ im lặng. [check: số nạn nhân?]");
  assert.equal(r.stats.openFlags, 2);
  assert.match(r.warnings.at(-1), /2 cờ/);
});

test("lời rỗng bị báo lỗi", () => {
  assert.match(checkScript("# Chỉ có tiêu đề").errors[0], /không có câu nào/);
});
