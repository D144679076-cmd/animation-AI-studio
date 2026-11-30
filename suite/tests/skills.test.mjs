import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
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
