// Soát bộ skill: frontmatter đúng, tên khớp thư mục, và các đường dẫn trong tài liệu có thật.
// Dùng: node scripts/lint-skills.mjs      (thoát 1 nếu có lỗi)
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { listSuiteSkills } from "./sync-skills.mjs";

const defaultRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
/** Đường dẫn bắt đầu bằng các thư mục này (tính từ gốc studio) được kiểm là có thật. */
const CHECKED_PREFIXES = ["skills/", "scripts/", "suite/", "tools/", "how-why/"];
const MAX_DESCRIPTION_LENGTH = 1024;
const PLACEHOLDER = /[<>$*{}]|\.\.\./;

function frontmatter(text) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);
  if (!match) return null;
  const field = (key) => {
    const found = new RegExp(`^${key}:\\s*(.*)$`, "m").exec(match[1]);
    return found ? found[1].replace(/^"(.*)"$/, "$1").trim() : "";
  };
  return { name: field("name"), description: field("description") };
}

function markdownFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return markdownFiles(full);
    return entry.name.endsWith(".md") ? [full] : [];
  });
}

/** Các đường dẫn cần kiểm trong một file markdown: danh sách các phương án (đúng một cái tồn tại là đạt). */
export function pathCandidates(text) {
  const candidates = [];
  const startsChecked = (value) => CHECKED_PREFIXES.some((prefix) => value.startsWith(prefix));
  const clean = (value) => value.replace(/[.,;:)]+$/, "");
  let inFence = false;
  for (const line of text.split(/\r?\n/)) {
    if (line.trimStart().startsWith("```")) { inFence = !inFence; continue; }
    const pieces = inFence ? [line] : [...line.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
    for (const piece of pieces) {
      if (PLACEHOLDER.test(piece)) {
        // Một mảnh có chỗ trống vẫn có thể chứa đường dẫn đầy đủ ở phần khác: xét từng từ.
        for (const word of piece.split(/\s+/)) if (startsChecked(word) && !PLACEHOLDER.test(word)) candidates.push([clean(word)]);
        continue;
      }
      const words = piece.split(/\s+/).map(clean);
      if (!inFence && startsChecked(piece)) candidates.push([clean(piece), words[0]]);
      else for (const word of words) if (startsChecked(word)) candidates.push([word]);
    }
  }
  return candidates;
}

/** Trả về danh sách lỗi (chữ) của bộ skill dưới `projectRoot`. */
export function lintSkills(projectRoot = defaultRoot) {
  const errors = [];
  for (const dir of listSuiteSkills(projectRoot)) {
    const folder = dir.split("/").at(-1);
    const front = frontmatter(readFileSync(join(dir, "SKILL.md"), "utf8"));
    if (!front) { errors.push(`${folder}: SKILL.md thiếu frontmatter`); continue; }
    if (front.name !== folder) errors.push(`${folder}: name "${front.name}" khác tên thư mục`);
    if (!front.description) errors.push(`${folder}: thiếu description`);
    if (front.description.length > MAX_DESCRIPTION_LENGTH) errors.push(`${folder}: description dài hơn ${MAX_DESCRIPTION_LENGTH} ký tự`);
    for (const file of markdownFiles(dir)) {
      const shown = file.slice(projectRoot.length + 1);
      for (const options of pathCandidates(readFileSync(file, "utf8"))) {
        const exists = options.some((rel) => existsSync(join(projectRoot, rel)) || existsSync(join(projectRoot, "skills/studio-suite", rel)) || existsSync(join(dir, rel)));
        if (!exists) errors.push(`${shown}: đường dẫn không có thật: ${options[0]}`);
      }
    }
  }
  return errors;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const errors = lintSkills();
  for (const error of errors) console.error(`LỖI ${error}`);
  console.log(errors.length ? `${errors.length} lỗi` : "bộ skill sạch");
  process.exit(errors.length ? 1 : 0);
}
