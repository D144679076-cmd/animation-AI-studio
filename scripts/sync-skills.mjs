// Đồng bộ bộ skill studio vào .claude/skills/ của project để Claude Code tự nạp.
// Nguồn duy nhất: skills/studio-suite/<tên>/ (mỗi thư mục con có SKILL.md). .claude/skills/ là bản sinh ra, không sửa tay.
// Dùng: node scripts/sync-skills.mjs          chép skill (và dọn bản sinh cũ không còn nguồn)
//       node scripts/sync-skills.mjs --check  báo lỗi nếu bản chép lệch nguồn
// Các thư mục skills/ khác (Viet kich ban, Dung video, VintageDossier-Pack...) là tư liệu gốc, không được cài.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SUITE_DIR = "skills/studio-suite";
const OUT_DIR = ".claude/skills";
const NAME_PATTERN = /^[a-z0-9][a-z0-9-]*$/;

/** Đọc `name` trong frontmatter của SKILL.md. */
export function skillName(skillDir) {
  const text = readFileSync(join(skillDir, "SKILL.md"), "utf8");
  const front = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);
  const name = front && /^name:\s*"?([^"\n]+?)"?\s*$/m.exec(front[1]);
  if (!name || !NAME_PATTERN.test(name[1])) throw new Error(`SKILL.md thiếu hoặc sai trường name: ${skillDir}`);
  return name[1];
}

/** Thư mục skill nguồn: mọi thư mục con của skills/studio-suite có SKILL.md, theo thứ tự tên. */
export function listSuiteSkills(projectRoot = root) {
  const suite = join(projectRoot, SUITE_DIR);
  return readdirSync(suite, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(join(suite, entry.name, "SKILL.md")))
    .map((entry) => join(suite, entry.name))
    .sort();
}

function listFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    return entry.isDirectory() ? listFiles(full) : [full];
  });
}

/** So hai thư mục theo từng file (đường dẫn tương đối và nội dung). Trả về danh sách khác biệt. */
export function diffTrees(source, copy) {
  if (!existsSync(copy)) return ["thiếu bản chép"];
  const left = new Map(listFiles(source).map((f) => [relative(source, f), f]));
  const right = new Map(listFiles(copy).map((f) => [relative(copy, f), f]));
  const differences = [];
  for (const [rel, file] of left) {
    if (!right.has(rel)) differences.push(`thiếu ${rel}`);
    else if (!readFileSync(file).equals(readFileSync(right.get(rel)))) differences.push(`khác ${rel}`);
  }
  for (const rel of right.keys()) if (!left.has(rel)) differences.push(`thừa ${rel}`);
  return differences;
}

function main(argv) {
  const checkOnly = argv.includes("--check");
  const outDir = join(root, OUT_DIR);
  const sources = listSuiteSkills();
  if (!sources.length) throw new Error(`Không có skill nào trong ${SUITE_DIR}`);
  const wanted = new Map(sources.map((dir) => [skillName(dir), dir]));
  for (const [name, dir] of wanted) {
    if (name !== dir.split("/").at(-1)) throw new Error(`name "${name}" khác tên thư mục ${dir}`);
  }

  // Bản sinh cũ: thư mục trong .claude/skills không còn nguồn trong bộ.
  const stale = existsSync(outDir)
    ? readdirSync(outDir, { withFileTypes: true }).filter((e) => e.isDirectory() && !wanted.has(e.name)).map((e) => e.name)
    : [];

  if (checkOnly) {
    let problems = 0;
    for (const [name, src] of wanted) {
      const differences = diffTrees(src, join(outDir, name));
      if (differences.length) { problems += 1; console.error(`LỆCH ${name}: ${differences.slice(0, 3).join("; ")}`); }
    }
    for (const name of stale) { problems += 1; console.error(`THỪA ${name}: không còn nguồn trong ${SUITE_DIR}`); }
    console.log(problems ? `${problems} vấn đề: chạy npm run skills:sync` : `skill khớp nguồn (${wanted.size})`);
    return problems ? 1 : 0;
  }

  mkdirSync(outDir, { recursive: true });
  for (const name of stale) {
    const target = join(outDir, name);
    if (statSync(target).isDirectory()) rmSync(target, { recursive: true, force: true });
    console.log(`bỏ ${name} (bản sinh cũ)`);
  }
  for (const [name, src] of wanted) {
    const dest = join(outDir, name);
    rmSync(dest, { recursive: true, force: true });
    cpSync(src, dest, { recursive: true });
    console.log(`ok ${name}`);
  }
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exit(main(process.argv.slice(2)));
}
