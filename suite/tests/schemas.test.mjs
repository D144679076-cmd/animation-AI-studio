import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { checkIntegrity, validateData } from "../../scripts/validate.mjs";

const examplesDir = join(dirname(fileURLToPath(import.meta.url)), "..", "examples");
const load = (name) => JSON.parse(readFileSync(join(examplesDir, name), "utf8"));
/** Bản sao sâu của ví dụ để sửa trong từng test. */
const clone = (name) => structuredClone(load(name));
const rejects = (schema, data, fragment) => {
  const errors = validateData(schema, data);
  assert.ok(errors.length > 0, "đáng lẽ bị từ chối");
  if (fragment) assert.ok(errors.some((e) => e.includes(fragment)), `thiếu lỗi chứa "${fragment}": ${errors.join(" | ")}`);
};

test("ba ví dụ hợp lệ", () => {
  assert.deepEqual(validateData("manifest", load("manifest.example.json")), []);
  assert.deepEqual(validateData("publish_result", load("publish_result.example.json")), []);
  assert.deepEqual(validateData("status", load("status.example.json")), []);
});

test("manifest: giấy phép chưa kiểm bị chặn", () => {
  const m = clone("manifest.example.json");
  m.rights.assets[0].license_status = "unchecked";
  rejects("manifest", m, "license_status");
});

test("manifest: chưa có người dùng duyệt thì từ chối", () => {
  const m = clone("manifest.example.json");
  m.approval.user_approved = false;
  rejects("manifest", m, "approval");
});

test("manifest: còn cờ KIỂM thì từ chối", () => {
  const m = clone("manifest.example.json");
  m.quality_gate.check_flags_open = 1;
  rejects("manifest", m, "quality_gate");
});

test("manifest: QA chưa đạt thì từ chối", () => {
  const m = clone("manifest.example.json");
  m.quality_gate.qa_passed = false;
  rejects("manifest", m, "quality_gate");
});

test("manifest: đường dẫn tuyệt đối, '..' hoặc ổ đĩa bị từ chối", () => {
  for (const bad of ["/etc/passwd", "../secret.mp4", "out/../../x.mp4", "C:/x.mp4", "out\\x.mp4"]) {
    const m = clone("manifest.example.json");
    m.outputs[0].path = bad;
    rejects("manifest", m, "path");
  }
});

test("manifest: không cho phép trường lạ như token", () => {
  const m = clone("manifest.example.json");
  m.access_token = "abc";
  rejects("manifest", m, "additional");
  const t = clone("manifest.example.json");
  t.requested_targets[0].access_token = "abc";
  rejects("manifest", t, "additional");
});

test("manifest: tài sản có nguồn ngoài thì bắt buộc source_url, tự cung cấp hoặc AI thì không", () => {
  const m = clone("manifest.example.json");
  delete m.rights.assets[0].source_url;
  rejects("manifest", m, "source_url");
  const ai = clone("manifest.example.json");
  ai.rights.assets[1].license_type = "ai_generated";
  assert.deepEqual(validateData("manifest", ai), []);
});

test("manifest: thiếu credit hoặc video thì từ chối", () => {
  const m = clone("manifest.example.json");
  m.rights.attribution_text = "";
  rejects("manifest", m, "attribution_text");
  const n = clone("manifest.example.json");
  n.outputs = [];
  rejects("manifest", n, "outputs");
});

test("publish_result: published thiếu url, failed thiếu error bị từ chối", () => {
  const r = clone("publish_result.example.json");
  delete r.results[0].url;
  rejects("publish_result", r, "url");
  const f = clone("publish_result.example.json");
  delete f.results[1].error;
  rejects("publish_result", f, "error");
});

test("publish_result: url phải là https", () => {
  const r = clone("publish_result.example.json");
  r.results[0].url = "http://example.com/x";
  rejects("publish_result", r, "url");
});

test("status: thiếu cổng hoặc stage lạ bị từ chối; cổng đã duyệt phải có thời điểm", () => {
  const s = clone("status.example.json");
  delete s.gates.publish;
  rejects("status", s, "publish");
  const t = clone("status.example.json");
  t.stage = "dang-do";
  rejects("status", t, "stage");
  const u = clone("status.example.json");
  delete u.gates.outline.at;
  rejects("status", u, "at");
});

test("toàn vẹn: file thật khớp sha256, sai hash hoặc thiếu file bị báo", async () => {
  const dir = mkdtempSync(join(tmpdir(), "studio-test-"));
  try {
    const manifest = clone("manifest.example.json");
    const content = Buffer.from("noi dung video thu");
    writeFileSync(join(dir, "main.mp4"), content);
    const good = createHash("sha256").update(content).digest("hex");
    manifest.outputs = [{ ...manifest.outputs[0], path: "main.mp4", sha256: good }];
    delete manifest.thumbnail;
    assert.deepEqual(await checkIntegrity(manifest, dir), []);

    manifest.outputs[0].sha256 = "d".repeat(64);
    assert.match((await checkIntegrity(manifest, dir))[0], /sha256 lệch/);

    manifest.outputs[0].path = "khong-co.mp4";
    assert.match((await checkIntegrity(manifest, dir))[0], /không tồn tại/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("CLI validate: đọc đúng tên schema khi không có --root", () => {
  const cli = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "scripts", "validate.mjs");
  const ok = spawnSync(process.execPath, [cli, "manifest", join(examplesDir, "manifest.example.json")], { encoding: "utf8" });
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /ĐẠT manifest/);
  const bad = spawnSync(process.execPath, [cli, "status", join(examplesDir, "manifest.example.json")], { encoding: "utf8" });
  assert.equal(bad.status, 1);
});
