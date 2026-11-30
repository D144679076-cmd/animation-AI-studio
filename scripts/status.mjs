// Máy trạng thái của một video: STATUS.json, sáu cổng duyệt, các giai đoạn.
// Luật chuyển trạng thái nằm ở đây (không nằm trong lời skill) để mọi thể loại đi cùng một đường.
// Dùng:
//   node scripts/status.mjs init <thư mục> --id X --genre G --format F --title T --voice M
//   node scripts/status.mjs show <thư mục>
//   node scripts/status.mjs approve <thư mục> <cổng> [--note "..."]
//   node scripts/status.mjs reopen <thư mục> <cổng> --reason "..."
//   node scripts/status.mjs advance <thư mục> <giai đoạn>
//   node scripts/status.mjs set <thư mục> [--check-flags N] [--license-unchecked N] [--working-on "..."]
import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { validateData } from "./validate.mjs";

/** Thứ tự cổng duyệt. Duyệt cổng sau chỉ khi cổng trước đã duyệt. */
export const GATES = ["outline", "script", "assets", "storyboard", "final", "publish"];
/** Thứ tự giai đoạn. */
export const STAGES = ["intake", "research", "script", "assets", "storyboard", "voice", "build", "qa", "release", "published"];

/** Cổng phải đã duyệt thì mới được VÀO giai đoạn tương ứng. */
const GATE_REQUIRED_FOR_STAGE = {
  script: "outline",
  assets: "script",
  storyboard: "assets",
  voice: "storyboard",
  build: "storyboard",
  qa: "storyboard",
  release: "final",
  published: "publish",
};
/** Mở lại cổng thì giai đoạn lùi về đây (nếu đang ở sau nó). */
const STAGE_AFTER_REOPEN = { outline: "research", script: "script", assets: "assets", storyboard: "storyboard", final: "qa", publish: "release" };
/** Với chế độ giọng này thì bước `voice` được bỏ qua. */
const VOICE_SKIPPED_MODES = ["later", "none"];

export class StatusError extends Error {}

const nowIso = () => new Date().toISOString();

function stamp(status, event, at) {
  status.updated_at = at;
  status.history = [...(status.history ?? []), { at, event }];
  return status;
}

/** Tạo STATUS mới: mọi cổng `pending`, giai đoạn `intake`. */
export function createStatus({ id, genre, format, title, voice, series, at = nowIso() }) {
  const status = {
    schema_version: "1",
    project_id: id,
    genre,
    format,
    title,
    ...(series ? { series } : {}),
    voice_mode: voice,
    stage: "intake",
    gates: Object.fromEntries(GATES.map((gate) => [gate, { state: "pending" }])),
    counters: { check_flags_open: 0, license_unchecked: 0 },
    working_on: null,
    updated_at: at,
    history: [{ at, event: "Tạo dự án" }],
  };
  assertValid(status);
  return status;
}

function assertValid(status) {
  const errors = validateData("status", status);
  if (errors.length) throw new StatusError(`STATUS không hợp lệ: ${errors.join("; ")}`);
}

function requireGate(name) {
  if (!GATES.includes(name)) throw new StatusError(`Cổng lạ: ${name} (có: ${GATES.join(", ")})`);
}

/** Điều kiện số đếm phải bằng 0 trước các cổng/giai đoạn cuối. */
function requireClean(status, what) {
  const { check_flags_open = 0, license_unchecked = 0 } = status.counters ?? {};
  if (check_flags_open > 0) throw new StatusError(`${what}: còn ${check_flags_open} cờ check chưa gỡ`);
  if (license_unchecked > 0) throw new StatusError(`${what}: còn ${license_unchecked} tài sản chưa kiểm giấy phép`);
}

/** Duyệt một cổng. Trả về STATUS mới. */
export function approveGate(status, gate, { note, at = nowIso() } = {}) {
  requireGate(gate);
  const index = GATES.indexOf(gate);
  const blocker = GATES.slice(0, index).find((earlier) => status.gates[earlier].state !== "approved");
  if (blocker) throw new StatusError(`Không duyệt "${gate}": cổng "${blocker}" chưa được duyệt`);
  if (gate === "final" || gate === "publish") requireClean(status, `Cổng "${gate}"`);
  if (gate === "final" && STAGES.indexOf(status.stage) < STAGES.indexOf("qa")) {
    throw new StatusError(`Cổng "final" cần đã qua giai đoạn qa (đang ở ${status.stage})`);
  }
  const next = structuredClone(status);
  next.gates[gate] = { state: "approved", at, ...(note ? { note } : {}) };
  stamp(next, `Duyệt cổng ${gate}`, at);
  assertValid(next);
  return next;
}

/**
 * Mở lại một cổng đã duyệt (người dùng nói rõ "mở khoá"). Mọi cổng sau nó đã duyệt cũng thành `reopened`,
 * và giai đoạn lùi về giai đoạn của cổng.
 */
export function reopenGate(status, gate, { reason, at = nowIso() } = {}) {
  requireGate(gate);
  if (!reason) throw new StatusError("Mở lại cổng phải có lý do (--reason)");
  if (status.gates[gate].state !== "approved") throw new StatusError(`Cổng "${gate}" chưa duyệt, không có gì để mở lại`);
  const next = structuredClone(status);
  const index = GATES.indexOf(gate);
  for (const later of GATES.slice(index)) {
    if (next.gates[later].state === "approved") {
      next.gates[later] = { state: "reopened", at, note: later === gate ? reason : `do mở lại ${gate}: ${reason}` };
    }
  }
  const fallback = STAGE_AFTER_REOPEN[gate];
  if (STAGES.indexOf(next.stage) > STAGES.indexOf(fallback)) next.stage = fallback;
  stamp(next, `Mở lại cổng ${gate}: ${reason}`, at);
  assertValid(next);
  return next;
}

/** Chuyển sang giai đoạn kế tiếp (không nhảy cóc; `voice` được bỏ qua khi giọng là later/none). */
export function advanceStage(status, target, { at = nowIso() } = {}) {
  if (!STAGES.includes(target)) throw new StatusError(`Giai đoạn lạ: ${target} (có: ${STAGES.join(", ")})`);
  const from = STAGES.indexOf(status.stage);
  const to = STAGES.indexOf(target);
  const skipsVoice = VOICE_SKIPPED_MODES.includes(status.voice_mode) && status.stage === "storyboard" && target === "build";
  if (to !== from + 1 && !skipsVoice) {
    throw new StatusError(`Không nhảy từ ${status.stage} sang ${target}; bước kế là ${STAGES[from + 1] ?? "(hết)"}`);
  }
  const needed = GATE_REQUIRED_FOR_STAGE[target];
  if (needed && status.gates[needed].state !== "approved") {
    throw new StatusError(`Vào "${target}" cần cổng "${needed}" đã duyệt (đang ${status.gates[needed].state})`);
  }
  if (target === "voice") requireClean(status, "Giai đoạn voice (còn cờ check thì không thu giọng)");
  if (target === "release") requireClean(status, "Giai đoạn release");
  const next = structuredClone(status);
  next.stage = target;
  stamp(next, `Sang giai đoạn ${target}`, at);
  assertValid(next);
  return next;
}

/** Cập nhật số đếm và việc đang dở. */
export function updateFields(status, { checkFlags, licenseUnchecked, workingOn }, at = nowIso()) {
  const next = structuredClone(status);
  next.counters = { ...(next.counters ?? {}) };
  if (checkFlags !== undefined) next.counters.check_flags_open = checkFlags;
  if (licenseUnchecked !== undefined) next.counters.license_unchecked = licenseUnchecked;
  if (workingOn !== undefined) next.working_on = workingOn || null;
  stamp(next, "Cập nhật số đếm hoặc việc đang dở", at);
  assertValid(next);
  return next;
}

export const statusPath = (projectDir) => join(projectDir, "STATUS.json");

export function readStatus(projectDir) {
  const file = statusPath(projectDir);
  if (!existsSync(file)) throw new StatusError(`Không thấy ${file}. Chạy: node scripts/status.mjs init <thư mục> ...`);
  const status = JSON.parse(readFileSync(file, "utf8"));
  assertValid(status);
  return status;
}

/** Ghi qua file tạm rồi đổi tên, để phiên bị ngắt không để lại file nửa vời. */
export function writeStatus(projectDir, status) {
  assertValid(status);
  const file = statusPath(projectDir);
  const temp = `${file}.tmp`;
  writeFileSync(temp, `${JSON.stringify(status, null, 2)}\n`);
  renameSync(temp, file);
}

function flag(argv, name) {
  const at = argv.indexOf(name);
  return at >= 0 ? argv[at + 1] : undefined;
}

/** Đọc cờ --series/--series-title/--episode/--series-total; không có --series thì không thuộc series nào. */
function seriesFromFlags(argv) {
  const id = flag(argv, "--series");
  if (!id) return undefined;
  const total = flag(argv, "--series-total");
  return {
    id,
    title: flag(argv, "--series-title") ?? id,
    episode: Number(flag(argv, "--episode") ?? 1),
    ...(total === undefined ? {} : { total: Number(total) }),
  };
}

function summary(status) {
  const gates = GATES.map((g) => `${g}:${status.gates[g].state}`).join(" ");
  return [
    `${status.project_id} (${status.genre}, ${status.format}, giọng ${status.voice_mode})`,
    ...(status.series ? [`series: ${status.series.title}, tập ${status.series.episode}${status.series.total ? `/${status.series.total}` : ""}`] : []),
    `giai đoạn: ${status.stage}`,
    `cổng: ${gates}`,
    `check mở: ${status.counters?.check_flags_open ?? 0}, giấy phép chưa kiểm: ${status.counters?.license_unchecked ?? 0}`,
    `đang dở: ${status.working_on ?? "không có"}`,
  ].join("\n");
}

function main(argv) {
  const [command, dir, arg] = argv;
  if (!command || !dir) {
    console.error("Dùng: node scripts/status.mjs <init|show|approve|reopen|advance|set> <thư mục> ...");
    return 2;
  }
  try {
    if (command === "init") {
      if (existsSync(statusPath(dir))) throw new StatusError(`${statusPath(dir)} đã có; không ghi đè`);
      const status = createStatus({
        id: flag(argv, "--id"),
        genre: flag(argv, "--genre"),
        format: flag(argv, "--format"),
        title: flag(argv, "--title"),
        voice: flag(argv, "--voice"),
        series: seriesFromFlags(argv),
      });
      writeStatus(dir, status);
      console.log(summary(status));
      return 0;
    }
    let status = readStatus(dir);
    if (command === "show") {
      console.log(summary(status));
      return 0;
    }
    if (command === "approve") status = approveGate(status, arg, { note: flag(argv, "--note") });
    else if (command === "reopen") status = reopenGate(status, arg, { reason: flag(argv, "--reason") });
    else if (command === "advance") status = advanceStage(status, arg);
    else if (command === "set") {
      const number = (name) => (flag(argv, name) === undefined ? undefined : Number(flag(argv, name)));
      status = updateFields(status, {
        checkFlags: number("--check-flags"),
        licenseUnchecked: number("--license-unchecked"),
        workingOn: flag(argv, "--working-on"),
      });
    } else throw new StatusError(`Lệnh lạ: ${command}`);
    writeStatus(dir, status);
    console.log(summary(status));
    return 0;
  } catch (error) {
    if (error instanceof StatusError) {
      console.error(`LỖI ${error.message}`);
      return 1;
    }
    throw error;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exit(main(process.argv.slice(2)));
}
