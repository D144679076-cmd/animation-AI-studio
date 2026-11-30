// Kiểm file theo schema của bộ studio.
// Dùng: node scripts/validate.mjs <manifest|publish_result|status|short_storyboard> <file.json> [--root <thư mục chứa video>]
// Với manifest, --root bật kiểm toàn vẹn: file có thật và sha256 khớp.
import { createHash } from "node:crypto";
import { createReadStream, existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import Ajv2020 from "ajv/dist/2020.js";

const suiteRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..", "suite");
export const SCHEMA_NAMES = ["manifest", "publish_result", "status", "short_storyboard"];

// strictRequired tắt: schema dùng `if/then { required }` có chủ ý, thuộc tính đã khai báo ở cấp cha.
const ajv = new Ajv2020({ allErrors: true, strict: true, strictRequired: false });
const validators = new Map();

function loadValidator(schemaName) {
  if (!SCHEMA_NAMES.includes(schemaName)) {
    throw new Error(`Schema không có: ${schemaName} (có: ${SCHEMA_NAMES.join(", ")})`);
  }
  if (!validators.has(schemaName)) {
    const schema = JSON.parse(readFileSync(join(suiteRoot, "schemas", `${schemaName}.schema.json`), "utf8"));
    validators.set(schemaName, ajv.compile(schema));
  }
  return validators.get(schemaName);
}

/** Trả về danh sách lỗi dạng chữ; rỗng nghĩa là hợp lệ. */
export function validateData(schemaName, data) {
  const validate = loadValidator(schemaName);
  if (validate(data)) return [];
  return validate.errors.map((e) => `${e.instancePath || "(gốc)"} ${e.message}`);
}

function sha256Of(file) {
  return new Promise((resolveHash, reject) => {
    const hash = createHash("sha256");
    createReadStream(file).on("data", (chunk) => hash.update(chunk)).on("end", () => resolveHash(hash.digest("hex"))).on("error", reject);
  });
}

/** Kiểm file trong manifest có thật và đúng sha256. Đọc theo luồng, không nạp cả video vào bộ nhớ. */
export async function checkIntegrity(manifest, rootDir) {
  const files = [...manifest.outputs, ...(manifest.thumbnail ? [manifest.thumbnail] : [])];
  const errors = [];
  for (const entry of files) {
    const full = resolve(rootDir, entry.path);
    if (!existsSync(full)) { errors.push(`${entry.path}: file không tồn tại`); continue; }
    const actual = await sha256Of(full);
    if (actual !== entry.sha256) errors.push(`${entry.path}: sha256 lệch (manifest ${entry.sha256.slice(0, 12)}…, thực tế ${actual.slice(0, 12)}…)`);
  }
  return errors;
}

async function main(argv) {
  const rootFlag = argv.indexOf("--root");
  const rootDir = rootFlag >= 0 ? argv[rootFlag + 1] : null;
  const rootValueIndex = rootFlag >= 0 ? rootFlag + 1 : -1;
  const [schemaName, file] = argv.filter((a, i) => !a.startsWith("--") && i !== rootValueIndex);
  if (!schemaName || !file) {
    console.error("Dùng: node scripts/validate.mjs <manifest|publish_result|status|short_storyboard> <file.json> [--root DIR]");
    return 2;
  }
  const data = JSON.parse(readFileSync(file, "utf8"));
  const errors = validateData(schemaName, data);
  if (!errors.length && rootDir && schemaName === "manifest") errors.push(...(await checkIntegrity(data, rootDir)));
  if (errors.length) {
    for (const e of errors) console.error(`LỖI ${e}`);
    return 1;
  }
  console.log(`ĐẠT ${schemaName}: ${file}`);
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exit(await main(process.argv.slice(2)));
}
