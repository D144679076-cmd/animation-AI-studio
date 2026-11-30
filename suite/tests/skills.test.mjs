import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { existsSync, readFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { buildUnified, rewrite } from "../../scripts/build-unified-skill.mjs";
import { lintSkills, pathCandidates } from "../../scripts/lint-skills.mjs";
import { diffTrees, listSuiteSkills } from "../../scripts/sync-skills.mjs";

function makeProject(skills) {
  const root = mkdtempSync(join(tmpdir(), "skills-test-"));
  for (const [folder, body] of Object.entries(skills)) {
    mkdirSync(join(root, "skills/studio-suite", folder), { recursive: true });
    writeFileSync(join(root, "skills/studio-suite", folder, "SKILL.md"), body);
  }
  return root;
}
const skill = (name, description, text = "") => `---\nname: ${name}\ndescription: ${description}\n---\n\n${text}\n`;

test("bộ skill thật sạch lỗi", () => {
  assert.deepEqual(lintSkills(), []);
});

test("bộ skill thật có đủ các skill lõi và hai gói khổ", () => {
  const names = listSuiteSkills().map((dir) => dir.split("/").at(-1));
  for (const required of ["studio", "studio-script", "studio-assets", "studio-storyboard", "studio-voice", "studio-build", "studio-qa", "studio-release", "studio-long-documentary", "studio-short-9x16"]) {
    assert.ok(names.includes(required), `thiếu skill ${required}`);
  }
});

test("lint bắt tên lệch thư mục, thiếu mô tả và đường dẫn không có thật", () => {
  const root = makeProject({
    "a-skill": skill("other-name", "mô tả"),
    "b-skill": skill("b-skill", "", "xem `scripts/khong-co.mjs`"),
  });
  try {
    const errors = lintSkills(root);
    assert.ok(errors.some((e) => e.includes("khác tên thư mục")));
    assert.ok(errors.some((e) => e.includes("thiếu description")));
    assert.ok(errors.some((e) => e.includes("scripts/khong-co.mjs")));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("lint bỏ qua chỗ trống và đường dẫn dự án", () => {
  const candidates = pathCandidates("dùng `projects/<id>/a.json`, `scripts/<x>.mjs` và `node scripts/status.mjs approve p g`\n```\nnode tools/align.py x y\n```");
  const flat = candidates.flat();
  assert.deepEqual(flat.filter((p) => p.startsWith("scripts/")), ["scripts/status.mjs"]);
  assert.ok(flat.includes("tools/align.py"));
});

test("diffTrees báo thiếu, khác và thừa", () => {
  const root = makeProject({ one: skill("one", "d", "x") });
  const copy = mkdtempSync(join(tmpdir(), "copy-"));
  try {
    const source = join(root, "skills/studio-suite/one");
    assert.deepEqual(diffTrees(source, join(copy, "none")), ["thiếu bản chép"]);
    writeFileSync(join(copy, "SKILL.md"), "khác");
    writeFileSync(join(copy, "extra.md"), "thừa");
    const differences = diffTrees(source, copy);
    assert.ok(differences.includes("khác SKILL.md") && differences.includes("thừa extra.md"));
  } finally {
    rmSync(root, { recursive: true, force: true });
    rmSync(copy, { recursive: true, force: true });
  }
});

test("skill thống nhất: dựng sạch, đủ tham chiếu, không còn tên skill rời", () => {
  const projectRoot = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
  const target = mkdtempSync(join(tmpdir(), "unified-test-"));
  try {
    assert.deepEqual(buildUnified(projectRoot, target), []);
    assert.match(readFileSync(join(target, "SKILL.md"), "utf8"), /^name: video-studio$/m);
    for (const guide of ["script", "assets", "storyboard", "voice", "build", "qa", "release", "long-documentary", "short-9x16"]) {
      assert.ok(existsSync(join(target, "references", guide, "guide.md")), `thiếu references/${guide}/guide.md`);
    }
    assert.ok(existsSync(join(target, "references/script/lich-su-quoc-te.md")));
  } finally {
    rmSync(target, { recursive: true, force: true });
  }
});

test("viết lại đường dẫn: chéo gói, cùng gói, tên skill rời", () => {
  const names = new Set(["script", "long-documentary", "short-9x16"]);
  assert.equal(rewrite("xem `studio-long-documentary/references/style-bible.md`", "qa", names), "xem `references/long-documentary/style-bible.md`");
  assert.equal(rewrite("đọc `references/lich-su.md`", "script", names), "đọc `references/script/lich-su.md`");
  assert.equal(rewrite("việc của `studio-short-9x16` và studio-script", "qa", names), "việc của `references/short-9x16/guide.md` và references/script/guide.md");
});
