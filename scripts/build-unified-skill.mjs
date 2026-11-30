// Dựng MỘT skill thống nhất (video-studio) để import vào Claude (web/app) từ bộ skills/studio-suite.
// Nguồn: skills/unified/router.md (khung điều phối) + 9 skill thợ trong skills/studio-suite (thành references/<tên>/guide.md).
// Dùng: node scripts/build-unified-skill.mjs [--out <thư mục>]   (cần python3 để nén zip; mặc định ../dist/claude-skills)
// Không sửa tay bản sinh ra: sửa nguồn rồi chạy lại.
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SUITE = "skills/studio-suite";
const SKILL_NAME = "video-studio";
const ROUTER_NAME = "studio"; // skill điều phối: thay bằng router.md, không thành tham chiếu
const SHARED = [
  ["suite/schemas/status.schema.json", "references/schemas/status.schema.json"],
  ["suite/schemas/short_storyboard.schema.json", "references/schemas/short_storyboard.schema.json"],
  ["suite/schemas/manifest.schema.json", "references/schemas/manifest.schema.json"],
  ["suite/schemas/publish_result.schema.json", "references/schemas/publish_result.schema.json"],
  ["suite/examples/status.example.json", "references/schemas/status.example.json"],
  ["suite/examples/short_storyboard.example.json", "references/schemas/short_storyboard.example.json"],
  ["suite/examples/short_blueprint_example.json", "references/schemas/short_blueprint_example.json"],
  ["suite/examples/manifest.example.json", "references/schemas/manifest.example.json"],
  ["suite/examples/publish_result.example.json", "references/schemas/publish_result.example.json"],
  ["suite/docs/04-hop-dong-khe-dang.md", "references/release/contract.md"],
];

const shortName = (dirName) => dirName.replace(/^studio-/, "");
const stripFrontmatter = (text) => text.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n+/, "");

function listFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    return entry.isDirectory() ? listFiles(full) : [full];
  });
}

/** Đổi tên skill và đường dẫn của bộ rời thành đường dẫn tham chiếu trong skill thống nhất. */
export function rewrite(text, ownShort, names) {
  let out = text;
  // 1. studio-<gói>/references/<file>  ->  references/<gói>/<file>
  out = out.replace(/studio-([a-z0-9-]+)\/references\/([\w.-]+)/g, "references/$1/$2");
  // 2. references/<file>.md trong cùng skill  ->  references/<chính nó>/<file>.md
  out = out.replace(/(?<![\w/.-])references\/([\w.-]+\.md)/g, `references/${ownShort}/$1`);
  // 3. studio-<tên> (có hoặc không dấu huyền) -> đường dẫn guide của skill đó
  out = out.replace(/(?<![\w/-])studio-([a-z0-9]+(?:-[a-z0-9]*[a-z][a-z0-9]*|-9x16)*)(?![\w-])/g, (match, name) => (names.has(name) ? `references/${name}/guide.md` : match));
  // 4. đường dẫn schema, ví dụ và hợp đồng của repo
  out = out.replace(/suite\/docs\/04-hop-dong-khe-dang\.md/g, "references/release/contract.md");
  out = out.replace(/suite\/(?:schemas|examples)\/([\w.-]+\.json)/g, "references/schemas/$1");
  return out;
}

/** Dựng thư mục skill vào `target`. Trả về danh sách vấn đề (rỗng là sạch). */
export function buildUnified(projectRoot, target) {
  const suite = join(projectRoot, SUITE);
  const skillDirs = readdirSync(suite, { withFileTypes: true })
    .filter((e) => e.isDirectory() && existsSync(join(suite, e.name, "SKILL.md")))
    .map((e) => e.name)
    .filter((name) => name !== ROUTER_NAME)
    .sort();
  const names = new Set(skillDirs.map(shortName));

  rmSync(target, { recursive: true, force: true });
  mkdirSync(target, { recursive: true });
  writeFileSync(join(target, "SKILL.md"), readFileSync(join(projectRoot, "skills/unified/router.md"), "utf8"));

  for (const dirName of skillDirs) {
    const own = shortName(dirName);
    const dir = join(suite, dirName);
    for (const file of listFiles(dir)) {
      const rel = relative(dir, file).split("\\").join("/");
      const dest = rel === "SKILL.md" ? `references/${own}/guide.md` : rel.replace(/^references\//, `references/${own}/`);
      const text = rewrite(rel === "SKILL.md" ? stripFrontmatter(readFileSync(file, "utf8")) : readFileSync(file, "utf8"), own, names);
      mkdirSync(dirname(join(target, dest)), { recursive: true });
      writeFileSync(join(target, dest), text);
    }
  }
  for (const [from, to] of SHARED) {
    mkdirSync(dirname(join(target, to)), { recursive: true });
    if (to.endsWith(".md")) writeFileSync(join(target, to), rewrite(readFileSync(join(projectRoot, from), "utf8"), "release", names));
    else cpSync(join(projectRoot, from), join(target, to));
  }
  return checkUnified(target);
}

/** Tên skill rời còn sót, và đường dẫn `references/...` không có file. */
export function checkUnified(target) {
  const problems = [];
  const front = /^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(join(target, "SKILL.md"), "utf8"));
  const description = front && /^description:\s*(.+)$/m.exec(front[1]);
  if (!front || !/^name:\s*video-studio\s*$/m.test(front[1])) problems.push("SKILL.md thiếu name: video-studio");
  if (!description || description[1].length > 1000) problems.push("description thiếu hoặc quá 1000 ký tự");
  for (const file of listFiles(target).filter((f) => f.endsWith(".md"))) {
    const text = readFileSync(file, "utf8");
    const rel = relative(target, file);
    for (const match of text.matchAll(/`?studio-[a-z0-9-]+`?/g)) problems.push(`${rel}: còn tên skill rời "${match[0]}"`);
    for (const match of text.matchAll(/references\/[\w./-]+\.(?:md|json)/g)) {
      if (!existsSync(join(target, match[0]))) problems.push(`${rel}: đường dẫn không có file "${match[0]}"`);
    }
  }
  return problems;
}

function zipFolder(folder, zipFile) {
  const script = [
    "import sys, zipfile, pathlib",
    "folder, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])",
    "out.unlink(missing_ok=True)",
    "with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as zf:",
    "    for f in sorted(folder.rglob('*')):",
    "        if f.is_file(): zf.write(f, folder.name + '/' + f.relative_to(folder).as_posix())",
  ].join("\n");
  const run = spawnSync("python3", ["-I", "-c", script, folder, zipFile], { encoding: "utf8" });
  if (run.status !== 0) throw new Error(`Nén zip lỗi: ${run.stderr || run.error}`);
}

function main(argv) {
  const flag = argv.indexOf("--out");
  const outDir = resolve(flag >= 0 ? argv[flag + 1] : join(root, "..", "dist", "claude-skills"));
  const target = join(outDir, SKILL_NAME);
  const problems = buildUnified(root, target);
  if (problems.length) {
    for (const problem of problems) console.error(`LỖI ${problem}`);
    return 1;
  }
  const zipFile = join(outDir, `${SKILL_NAME}.zip`);
  zipFolder(target, zipFile);
  const files = listFiles(target).length;
  console.log(`ok ${SKILL_NAME}: ${files} file, ${(statSync(zipFile).size / 1024).toFixed(1)} KB -> ${zipFile}`);
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exit(main(process.argv.slice(2)));
