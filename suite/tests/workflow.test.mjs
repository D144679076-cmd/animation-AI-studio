import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { publishDummy } from "../../scripts/dummy-publisher.mjs";
import { buildManifest, ingestResult, ReleaseError } from "../../scripts/release.mjs";
import {
  advanceStage, approveGate, createStatus, readStatus, reopenGate, StatusError, updateFields, writeStatus,
} from "../../scripts/status.mjs";

const fresh = (voice = "tts") => createStatus({ id: "demo", genre: "history_long", format: "long_16x9", title: "Demo", voice });

/** Đi thẳng tới giai đoạn qa với mọi cổng trước `final` đã duyệt. */
function toQa(status) {
  let s = status;
  s = advanceStage(s, "research");
  s = approveGate(s, "outline");
  s = advanceStage(s, "script");
  s = approveGate(s, "script");
  s = advanceStage(s, "assets");
  s = approveGate(s, "assets");
  s = advanceStage(s, "storyboard");
  s = approveGate(s, "storyboard");
  s = advanceStage(s, "voice");
  s = advanceStage(s, "build");
  return advanceStage(s, "qa");
}

const rejectsWith = (fn, fragment) =>
  assert.throws(fn, (error) => error instanceof StatusError && error.message.includes(fragment), `cần lỗi chứa "${fragment}"`);

test("cổng phải duyệt theo thứ tự", () => {
  rejectsWith(() => approveGate(fresh(), "script"), 'cổng "outline" chưa được duyệt');
  rejectsWith(() => approveGate(fresh(), "mơ"), "Cổng lạ");
});

test("giai đoạn không nhảy cóc và cần cổng trước", () => {
  rejectsWith(() => advanceStage(fresh(), "build"), "Không nhảy");
  rejectsWith(() => advanceStage(advanceStage(fresh(), "research"), "script"), 'cần cổng "outline"');
});

test("còn cờ check thì không vào voice; hết cờ thì vào được", () => {
  let s = fresh();
  s = advanceStage(s, "research");
  s = approveGate(s, "outline");
  s = advanceStage(s, "script");
  s = approveGate(s, "script");
  s = advanceStage(s, "assets");
  s = approveGate(s, "assets");
  s = advanceStage(s, "storyboard");
  s = approveGate(s, "storyboard");
  const flagged = updateFields(s, { checkFlags: 2 });
  rejectsWith(() => advanceStage(flagged, "voice"), "2 cờ check");
  assert.equal(advanceStage(updateFields(flagged, { checkFlags: 0 }), "voice").stage, "voice");
});

test("giọng later/none được bỏ qua bước voice; tts thì không", () => {
  const upTo = (voice) => {
    let s = fresh(voice);
    for (const [stage, gate] of [["research", "outline"], ["script", "script"], ["assets", "assets"], ["storyboard", "storyboard"]]) {
      s = advanceStage(s, stage);
      s = approveGate(s, gate);
    }
    return s;
  };
  assert.equal(advanceStage(upTo("later"), "build").stage, "build");
  assert.equal(advanceStage(upTo("none"), "build").stage, "build");
  rejectsWith(() => advanceStage(upTo("tts"), "build"), "Không nhảy");
});

test("final: chưa tới qa thì từ chối; còn giấy phép chưa kiểm thì từ chối", () => {
  let s = fresh();
  s = advanceStage(s, "research");
  s = approveGate(s, "outline");
  s = advanceStage(s, "script");
  s = approveGate(s, "script");
  s = advanceStage(s, "assets");
  s = approveGate(s, "assets");
  s = advanceStage(s, "storyboard");
  s = approveGate(s, "storyboard");
  rejectsWith(() => approveGate(s, "final"), "qa");
  const atQa = updateFields(toQa(fresh()), { licenseUnchecked: 1 });
  rejectsWith(() => approveGate(atQa, "final"), "chưa kiểm giấy phép");
});

test("mở lại cổng cần lý do, đẩy cổng sau thành reopened và lùi giai đoạn", () => {
  let s = approveGate(toQa(fresh()), "final");
  rejectsWith(() => reopenGate(s, "storyboard", {}), "lý do");
  s = reopenGate(s, "storyboard", { reason: "đổi cảnh 3" });
  assert.equal(s.gates.storyboard.state, "reopened");
  assert.equal(s.gates.final.state, "reopened");
  assert.equal(s.gates.assets.state, "approved");
  assert.equal(s.stage, "storyboard");
  rejectsWith(() => reopenGate(fresh(), "outline", { reason: "x" }), "chưa duyệt");
});

test("ghi và đọc STATUS.json khứ hồi, đúng schema", () => {
  const dir = mkdtempSync(join(tmpdir(), "studio-status-"));
  try {
    const s = advanceStage(fresh(), "research");
    writeStatus(dir, s);
    assert.deepEqual(readStatus(dir), s);
    assert.throws(() => readStatus(join(dir, "khong-co")), StatusError);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// ---------- khe đăng đầu-cuối ----------

const RIGHTS = {
  assets: [{
    id: "photo-1", kind: "photo", license_status: "verified", license_type: "public_domain",
    source_url: "https://commons.wikimedia.org/wiki/File:Example.jpg", credit: "Wikimedia Commons", verified_at: "2026-11-29",
  }],
  attribution_text: "Ảnh: Wikimedia Commons (public domain).",
};

function releaseInput(extra = {}) {
  return {
    approved_by: "owner",
    outputs: [{ path: "out/demo.mp4", lang: "en", aspect: "16:9", width: 1920, height: 1080, fps: 30, duration_s: 61.5, has_audio: true, role: "main" }],
    metadata: [{ lang: "en", market: "US", title: "Demo", description: "Mô tả." }],
    requested_targets: [
      { platform: "youtube", channel_ref: "main", visibility: "private" },
      { platform: "tiktok", channel_ref: "tt", visibility: "private" },
    ],
    disclosure: { ai_generated_content: true, synthetic_voice: true, made_for_kids: false },
    ...extra,
  };
}

/** Dựng thư mục dự án ở giai đoạn release, đã duyệt đủ cổng. */
function releaseProject({ rights = RIGHTS, approvePublish = true } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "studio-release-"));
  mkdirSync(join(dir, "out"));
  mkdirSync(join(dir, "qa"));
  mkdirSync(join(dir, "release"));
  writeFileSync(join(dir, "out", "demo.mp4"), "video thu");
  writeFileSync(join(dir, "qa", "report.md"), "# QA\nđạt\n");
  writeFileSync(join(dir, "rights.json"), JSON.stringify(rights));
  writeFileSync(join(dir, "release", "release.input.json"), JSON.stringify(releaseInput()));
  let s = approveGate(toQa(fresh()), "final");
  s = advanceStage(s, "release");
  if (approvePublish) s = approveGate(s, "publish", { note: "Duyệt đăng." });
  writeStatus(dir, s);
  return dir;
}

test("khe đăng: build, đăng giả, ingest, đăng lại không đăng đôi", async () => {
  const dir = releaseProject();
  try {
    const manifest = await buildManifest(dir, { at: "2026-11-30T10:00:00Z" });
    assert.equal(manifest.release_id, "demo-20261130");
    assert.equal(manifest.outputs[0].sha256.length, 64);
    assert.equal(manifest.approval.approved_by, "owner");

    const first = await publishDummy(dir, { failTargets: ["tiktok:tt"], at: "2026-11-30T11:00:00Z" });
    assert.deepEqual(first.results.map((r) => r.status), ["published", "failed"]);
    const partial = ingestResult(dir);
    assert.equal(partial.done, false);
    assert.match(partial.problems[0], /tiktok\/tt: failed.*thử lại được/);
    assert.equal(readStatus(dir).stage, "release");

    const second = await publishDummy(dir, { at: "2026-11-30T12:00:00Z" });
    assert.deepEqual(second.results.map((r) => r.status), ["published", "published"]);
    assert.equal(second.results[0].published_at, "2026-11-30T11:00:00Z", "đích đã đăng phải giữ nguyên, không đăng lại");
    assert.deepEqual(ingestResult(dir), { done: true, problems: [] });
    assert.equal(readStatus(dir).stage, "published");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("series: STATUS giữ series, manifest mang theo; series sai bị từ chối", async () => {
  const series = { id: "how-history-moved", title: "How History Moved", episode: 2, total: 6 };
  const status = createStatus({ id: "demo", genre: "history_long", format: "long_16x9", title: "Demo", voice: "tts", series });
  assert.deepEqual(status.series, series);
  assert.throws(() => createStatus({ id: "demo", genre: "history_long", format: "long_16x9", title: "Demo", voice: "tts", series: { ...series, episode: 0 } }), StatusError);
  assert.throws(() => createStatus({ id: "demo", genre: "history_long", format: "long_16x9", title: "Demo", voice: "tts", series: { ...series, id: "Bad Id" } }), StatusError);
  const dir = releaseProject();
  try {
    writeStatus(dir, { ...readStatus(dir), series });
    const manifest = await buildManifest(dir, { at: "2026-11-30T10:00:00Z" });
    assert.deepEqual(manifest.series, series);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("khe đăng: giấy phép chưa kiểm hoặc chưa duyệt đăng thì không dựng manifest", async () => {
  const unchecked = releaseProject({ rights: { ...RIGHTS, assets: [{ ...RIGHTS.assets[0], license_status: "unchecked" }] } });
  try {
    await assert.rejects(buildManifest(unchecked), (e) => e instanceof ReleaseError && e.message.includes("photo-1"));
  } finally {
    rmSync(unchecked, { recursive: true, force: true });
  }
  const unapproved = releaseProject({ approvePublish: false });
  try {
    await assert.rejects(buildManifest(unapproved), (e) => e instanceof ReleaseError && e.message.includes("cổng publish chưa duyệt"));
  } finally {
    rmSync(unapproved, { recursive: true, force: true });
  }
});

test("khe đăng: manifest bị sửa file sau khi dựng thì skill đăng từ chối", async () => {
  const dir = releaseProject();
  try {
    await buildManifest(dir);
    writeFileSync(join(dir, "out", "demo.mp4"), "video bi sua");
    await assert.rejects(publishDummy(dir), /sha256 lệch/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("khe đăng: kết quả sai release_id hoặc sai khoá idempotency bị từ chối", async () => {
  const dir = releaseProject();
  try {
    await buildManifest(dir);
    await publishDummy(dir);
    const file = join(dir, "release", "publish_result.json");
    const result = JSON.parse(readFileSync(file, "utf8"));
    result.results[0].idempotency_key = "khoa-sai-nhung-du-dai-hop-le";
    writeFileSync(file, JSON.stringify(result));
    assert.match(ingestResult(dir).problems[0], /idempotency_key phải là demo-/);
    result.release_id = "release-khac-hop-le";
    writeFileSync(file, JSON.stringify(result));
    assert.throws(() => ingestResult(dir), /release_id lệch/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
