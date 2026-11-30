// Skill đăng GIẢ, chỉ để thử khe cắm đầu-cuối. Không gọi mạng, không cần token.
// Đọc release/manifest.json, kiểm schema và sha256, ghi release/publish_result.json.
// Đăng lại cùng khoá idempotency thì bỏ qua (không đăng đôi), đúng như skill thật phải làm.
// Dùng: node scripts/dummy-publisher.mjs <thư mục dự án> [--fail <platform>:<channel_ref>]...
import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { idempotencyKey, MANIFEST_FILE, RELEASE_DIR, RESULT_FILE } from "./release.mjs";
import { checkIntegrity, validateData } from "./validate.mjs";

const SUCCESS = ["published", "scheduled"];

/** Chạy một lượt đăng giả. `failTargets` là danh sách "platform:channel_ref" cho thất bại (có thể thử lại). */
export async function publishDummy(projectDir, { failTargets = [], at = new Date().toISOString() } = {}) {
  const manifest = JSON.parse(readFileSync(join(projectDir, RELEASE_DIR, MANIFEST_FILE), "utf8"));
  const errors = validateData("manifest", manifest);
  if (!errors.length) errors.push(...(await checkIntegrity(manifest, projectDir)));
  if (errors.length) throw new Error(`manifest không đạt: ${errors.join("; ")}`);

  const resultFile = join(projectDir, RELEASE_DIR, RESULT_FILE);
  const previous = existsSync(resultFile) ? JSON.parse(readFileSync(resultFile, "utf8")) : null;
  const kept = previous?.release_id === manifest.release_id ? previous.results : [];
  const results = [];
  for (const target of manifest.requested_targets ?? []) {
    const key = idempotencyKey(manifest.release_id, target.platform, target.channel_ref);
    const earlier = kept.find((r) => r.idempotency_key === key && SUCCESS.includes(r.status));
    if (earlier) {
      results.push(earlier);
      continue;
    }
    const base = { platform: target.platform, channel_ref: target.channel_ref, idempotency_key: key };
    if (failTargets.includes(`${target.platform}:${target.channel_ref}`)) {
      results.push({ ...base, status: "failed", error: { code: "dummy_failure", message: "Thất bại giả để thử.", retryable: true } });
    } else if (target.schedule_at) {
      results.push({ ...base, status: "scheduled", post_id: `dummy-${key.length}`, scheduled_at: target.schedule_at });
    } else {
      const id = `dummy-${manifest.release_id}-${target.platform}`;
      results.push({ ...base, status: "published", post_id: id, url: `https://example.invalid/${id}`, published_at: at });
    }
  }
  const result = { schema_version: "1", release_id: manifest.release_id, recorded_at: at, results };
  const resultErrors = validateData("publish_result", result);
  if (resultErrors.length) throw new Error(`kết quả giả không hợp lệ: ${resultErrors.join("; ")}`);
  const temp = `${resultFile}.tmp`;
  writeFileSync(temp, `${JSON.stringify(result, null, 2)}\n`);
  renameSync(temp, resultFile);
  return result;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const argv = process.argv.slice(2);
  const dir = argv[0];
  if (!dir) {
    console.error("Dùng: node scripts/dummy-publisher.mjs <thư mục dự án> [--fail platform:channel]");
    process.exit(2);
  }
  const failTargets = argv.flatMap((arg, i) => (arg === "--fail" ? [argv[i + 1]] : []));
  try {
    const result = await publishDummy(dir, { failTargets });
    for (const r of result.results) console.log(`${r.platform}/${r.channel_ref}: ${r.status}`);
  } catch (error) {
    console.error(`LỖI ${error.message}`);
    process.exit(1);
  }
}
