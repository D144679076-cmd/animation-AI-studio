// Khe đăng mạng xã hội, phía studio: dựng release/manifest.json và đọc lại release/publish_result.json.
// Studio không giữ token và không biết nền tảng; skill đăng bên ngoài chỉ đọc manifest, ghi kết quả.
// Dùng:
//   node scripts/release.mjs build  <thư mục dự án>      dựng manifest từ STATUS.json, release/release.input.json, rights.json
//   node scripts/release.mjs ingest <thư mục dự án>      đọc publish_result.json, cập nhật STATUS.json
import { createHash } from "node:crypto";
import { createReadStream, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { advanceStage, readStatus, StatusError, writeStatus } from "./status.mjs";
import { checkIntegrity, validateData } from "./validate.mjs";

export const RELEASE_DIR = "release";
export const MANIFEST_FILE = "manifest.json";
export const RESULT_FILE = "publish_result.json";
export const INPUT_FILE = "release.input.json";
const DEFAULT_QA_REPORT = "qa/report.md";
const OK_RESULT_STATUSES = ["published", "scheduled"];

export class ReleaseError extends Error {}

const nowIso = () => new Date().toISOString();

function readJson(file, what) {
  if (!existsSync(file)) throw new ReleaseError(`Thiếu ${what}: ${file}`);
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch (error) {
    throw new ReleaseError(`${what} không phải JSON hợp lệ: ${error.message}`);
  }
}

function writeJsonAtomic(file, data) {
  mkdirSync(resolve(file, ".."), { recursive: true });
  const temp = `${file}.tmp`;
  writeFileSync(temp, `${JSON.stringify(data, null, 2)}\n`);
  renameSync(temp, file);
}

function sha256Of(file) {
  return new Promise((done, fail) => {
    const hash = createHash("sha256");
    createReadStream(file).on("data", (chunk) => hash.update(chunk)).on("end", () => done(hash.digest("hex"))).on("error", fail);
  });
}

/** Khoá chống đăng đôi cho một đích. */
export const idempotencyKey = (releaseId, platform, channelRef) => `${releaseId}:${platform}:${channelRef}`;

async function withHash(projectDir, entry) {
  const full = resolve(projectDir, entry.path);
  if (!existsSync(full)) throw new ReleaseError(`File không tồn tại: ${entry.path}`);
  return { ...entry, sha256: await sha256Of(full) };
}

/** Điều kiện chặn trước khi dựng manifest: trả về danh sách lý do (rỗng là qua). */
export function releaseBlockers(status, rights) {
  const blockers = [];
  if (status.stage !== "release") blockers.push(`giai đoạn phải là release (đang ${status.stage})`);
  for (const gate of ["final", "publish"]) {
    if (status.gates[gate].state !== "approved") blockers.push(`cổng ${gate} chưa duyệt`);
  }
  const { check_flags_open = 0, license_unchecked = 0 } = status.counters ?? {};
  if (check_flags_open > 0) blockers.push(`còn ${check_flags_open} cờ check`);
  if (license_unchecked > 0) blockers.push(`STATUS ghi còn ${license_unchecked} tài sản chưa kiểm giấy phép`);
  const unchecked = (rights.assets ?? []).filter((asset) => asset.license_status !== "verified").map((asset) => asset.id);
  if (unchecked.length) blockers.push(`tài sản chưa kiểm giấy phép: ${unchecked.join(", ")}`);
  return blockers;
}

/** Dựng manifest. Ném ReleaseError nếu bị chặn hoặc kết quả không hợp lệ. Trả về manifest đã ghi. */
export async function buildManifest(projectDir, { at = nowIso() } = {}) {
  const status = readStatus(projectDir);
  const input = readJson(join(projectDir, RELEASE_DIR, INPUT_FILE), "release.input.json");
  const rights = readJson(join(projectDir, "rights.json"), "rights.json");
  const blockers = releaseBlockers(status, rights);
  if (blockers.length) throw new ReleaseError(`Không dựng manifest: ${blockers.join("; ")}`);
  if (!input.approved_by) throw new ReleaseError("release.input.json thiếu approved_by (ai đã duyệt đăng)");

  const publishGate = status.gates.publish;
  const manifest = {
    schema_version: "1",
    release_id: input.release_id ?? `${status.project_id}-${at.slice(0, 10).replaceAll("-", "")}`,
    video_id: status.project_id,
    genre: status.genre,
    ...(status.series ? { series: status.series } : {}),
    created_at: at,
    outputs: await Promise.all(input.outputs.map((entry) => withHash(projectDir, entry))),
    ...(input.thumbnail ? { thumbnail: await withHash(projectDir, input.thumbnail) } : {}),
    metadata: input.metadata,
    ...(input.publish_hints ? { publish_hints: input.publish_hints } : {}),
    ...(input.requested_targets ? { requested_targets: input.requested_targets } : {}),
    disclosure: input.disclosure,
    rights: { assets: rights.assets, attribution_text: rights.attribution_text },
    quality_gate: {
      qa_passed: true,
      check_flags_open: status.counters?.check_flags_open ?? 0,
      report: input.qa_report ?? DEFAULT_QA_REPORT,
    },
    approval: {
      user_approved: true,
      approved_at: publishGate.at,
      approved_by: input.approved_by,
      ...(publishGate.note ? { note: publishGate.note } : {}),
    },
    ...(input.cost ? { cost: input.cost } : {}),
  };

  const errors = validateData("manifest", manifest);
  if (!errors.length) errors.push(...(await checkIntegrity(manifest, projectDir)));
  if (!errors.length && !existsSync(resolve(projectDir, manifest.quality_gate.report))) {
    errors.push(`báo cáo QA không tồn tại: ${manifest.quality_gate.report}`);
  }
  if (errors.length) throw new ReleaseError(`Manifest không hợp lệ:\n- ${errors.join("\n- ")}`);
  writeJsonAtomic(join(projectDir, RELEASE_DIR, MANIFEST_FILE), manifest);
  return manifest;
}

/**
 * Đọc kết quả đăng và cập nhật STATUS. Trả về `{ done, problems }`.
 * `done` khi mọi đích yêu cầu đã published hoặc scheduled; khi đó STATUS sang `published`.
 */
export function ingestResult(projectDir, { at = nowIso() } = {}) {
  const manifest = readJson(join(projectDir, RELEASE_DIR, MANIFEST_FILE), "manifest.json");
  const result = readJson(join(projectDir, RELEASE_DIR, RESULT_FILE), "publish_result.json");
  const errors = validateData("publish_result", result);
  if (errors.length) throw new ReleaseError(`publish_result không hợp lệ: ${errors.join("; ")}`);
  if (result.release_id !== manifest.release_id) {
    throw new ReleaseError(`release_id lệch: manifest ${manifest.release_id}, kết quả ${result.release_id}`);
  }
  const problems = [];
  for (const entry of result.results) {
    const expected = idempotencyKey(result.release_id, entry.platform, entry.channel_ref);
    if (entry.idempotency_key !== expected) problems.push(`${entry.platform}/${entry.channel_ref}: idempotency_key phải là ${expected}`);
  }
  const targets = manifest.requested_targets ?? [];
  for (const target of targets) {
    const found = result.results.find((r) => r.platform === target.platform && r.channel_ref === target.channel_ref);
    if (!found) problems.push(`${target.platform}/${target.channel_ref}: chưa có kết quả`);
    else if (!OK_RESULT_STATUSES.includes(found.status)) {
      const why = found.error ? ` (${found.error.code}${found.error.retryable ? ", thử lại được" : ""})` : "";
      problems.push(`${target.platform}/${target.channel_ref}: ${found.status}${why}`);
    }
  }
  if (!targets.length && !result.results.some((r) => OK_RESULT_STATUSES.includes(r.status))) {
    problems.push("không có đích nào đăng được");
  }
  const done = problems.length === 0;
  if (done) {
    const status = readStatus(projectDir);
    if (status.stage === "release") writeStatus(projectDir, advanceStage(status, "published", { at }));
  }
  return { done, problems };
}

async function main(argv) {
  const [command, dir] = argv;
  if (!["build", "ingest"].includes(command) || !dir) {
    console.error("Dùng: node scripts/release.mjs <build|ingest> <thư mục dự án>");
    return 2;
  }
  try {
    if (command === "build") {
      const manifest = await buildManifest(dir);
      console.log(`ĐẠT manifest ${manifest.release_id}: ${join(dir, RELEASE_DIR, MANIFEST_FILE)}`);
      return 0;
    }
    const { done, problems } = ingestResult(dir);
    if (done) console.log("Đã đăng mọi đích; STATUS sang published.");
    else for (const p of problems) console.error(`CHƯA XONG ${p}`);
    return done ? 0 : 1;
  } catch (error) {
    if (error instanceof ReleaseError || error instanceof StatusError) {
      console.error(`LỖI ${error.message}`);
      return 1;
    }
    throw error;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exit(await main(process.argv.slice(2)));
}
