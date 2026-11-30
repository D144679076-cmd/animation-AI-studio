import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { validateData } from "../../scripts/validate.mjs";
import { BLUEPRINT, blueprintSvg, captionAccent, escapeXml, motionTransform } from "../../skills/VintageDossier-Pack/00-setup/engine/src/short/blueprint.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const style = JSON.parse(readFileSync(join(root, "how-why/style/how_why.json"), "utf8"));
const example = () => structuredClone(JSON.parse(readFileSync(join(root, "suite/examples/short_storyboard.example.json"), "utf8")));

const layer = () => ({
  type: "blueprint", name: "ICE ENGINE", scale: "1:2", section_label: "SECTION A-A",
  parts: [
    { shape: "rect", x: 300, y: 400, w: 480, h: 600, fill: "hatch" },
    { shape: "circle", cx: 540, cy: 700, r: 120, fill: "hot", label: { text: "piston", x: 560, y: 560 } },
    { shape: "line", x1: 540, y1: 300, x2: 540, y2: 1100, line: "center" },
    { shape: "polyline", points: [[300, 1100], [780, 1100]], line: "hidden" },
  ],
});
const withBlueprint = (bp) => {
  const sb = example();
  sb.shots[1] = { ...sb.shots[1], kind: "blueprint", layers: [bp] };
  return sb;
};

// Độ sáng tương đối và tỉ lệ tương phản theo WCAG 2.x.
const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

test("schema nhận lớp blueprint hợp lệ", () => {
  assert.deepEqual(validateData("short_storyboard", withBlueprint(layer())), []);
});

test("schema nhận cung, đường cong, đa giác, repeat và motion; từ chối giá trị sai", () => {
  const extra = [
    { shape: "arc", cx: 540, cy: 700, r: 200, from_deg: -30, to_deg: 90 },
    { shape: "curve", x1: 100, y1: 100, c1x: 200, c1y: 50, c2x: 300, c2y: 150, x2: 400, y2: 100 },
    { shape: "polygon", points: [[100, 100], [200, 100], [150, 200]], fill: "hot" },
    { shape: "line", x1: 540, y1: 700, x2: 700, y2: 700, repeat: { count: 8, cx: 540, cy: 700 }, motion: { type: "rotate", cx: 540, cy: 700, deg_per_s: 90 } },
    { shape: "rect", x: 100, y: 100, w: 50, h: 50, motion: { type: "slide", dx: 0, dy: 40, period_s: 2 } },
  ];
  const bp = layer();
  bp.parts.push(...extra);
  assert.deepEqual(validateData("short_storyboard", withBlueprint(bp)), []);
  const bad = (part) => {
    const copy = layer();
    copy.parts.push(part);
    assert.ok(validateData("short_storyboard", withBlueprint(copy)).length > 0, JSON.stringify(part));
  };
  bad({ shape: "arc", cx: 1, cy: 1, r: 10, from_deg: 0 });
  bad({ shape: "curve", x1: 1, y1: 1 });
  bad({ shape: "polygon", points: [[1, 1]] });
  bad({ shape: "rect", x: 1, y: 1, w: 5, h: 5, repeat: { count: 1, cx: 1, cy: 1 } });
  bad({ shape: "rect", x: 1, y: 1, w: 5, h: 5, motion: { type: "slide", dx: 0, dy: 10, period_s: 0 } });
  bad({ shape: "rect", x: 1, y: 1, w: 5, h: 5, motion: { type: "spin" } });
});

test("Short chỉ có HOW: who và speaker khác how bị từ chối", () => {
  const speaker = example();
  speaker.sentences[0].speaker = "why";
  assert.ok(validateData("short_storyboard", speaker).length > 0);
  const who = example();
  who.shots[1].layers[0].who = "why";
  assert.ok(validateData("short_storyboard", who).length > 0);
  const retired = example();
  retired.shots[1].layers[0].iris = 3;
  assert.ok(validateData("short_storyboard", retired).length > 0, "tham số riêng của WHY đã bỏ");
});

test("ví dụ short_blueprint_example hợp lệ và đạt kiểm storyboard", () => {
  const demo = JSON.parse(readFileSync(join(root, "suite/examples/short_blueprint_example.json"), "utf8"));
  assert.deepEqual(validateData("short_storyboard", demo), []);
  const run = spawnSync("node", [join(root, "scripts/check-storyboard.mjs"), join(root, "suite/examples/short_blueprint_example.json")], { encoding: "utf8" });
  assert.equal(run.status, 0, run.stdout + run.stderr);
});

test("SVG: cung, đường cong, đa giác, bản sao quay và chuyển động theo thời gian", () => {
  const bp = layer();
  bp.parts = [
    { shape: "arc", cx: 500, cy: 500, r: 100, from_deg: 0, to_deg: 90 },
    { shape: "curve", x1: 1, y1: 2, c1x: 3, c1y: 4, c2x: 5, c2y: 6, x2: 7, y2: 8 },
    { shape: "polygon", points: [[0, 0], [10, 0], [5, 9]], fill: "hot" },
    { shape: "line", x1: 540, y1: 700, x2: 700, y2: 700, repeat: { count: 4, cx: 540, cy: 700 }, motion: { type: "rotate", cx: 540, cy: 700, deg_per_s: 90 } },
  ];
  const svg = blueprintSvg(bp, 1, 2);
  assert.match(svg, /M600 500A100 100 0 0 1 500 600/, "cung 0° đến 90°: từ phải sang dưới");
  assert.match(svg, /M1 2C3 4 5 6 7 8/);
  assert.match(svg, /<polygon points="0,0 10,0 5,9"[^>]*fill="#FFC24A"/);
  assert.equal((svg.match(/rotate\((?:0|90|180|270) 540 700\)/g) ?? []).length, 5, "4 bản sao cách 90° và 1 phép quay chuyển động (180° sau 2 s)");
  assert.match(svg, /<g transform="rotate\(180 540 700\)">/, "motion quay 90°/s sau 2 s");
  assert.equal(blueprintSvg(bp, 1, 2), svg, "cùng thời gian cho cùng kết quả");
  assert.notEqual(blueprintSvg(bp, 1, 3), svg);
  const big = { shape: "arc", cx: 500, cy: 500, r: 100, from_deg: 0, to_deg: 270 };
  assert.match(blueprintSvg({ ...bp, parts: [big] }, 1), /A100 100 0 1 1 /, "cung trên 180° dùng cờ large-arc");
});

test("motionTransform: slide dao động quanh 0 và quay tuyến tính", () => {
  assert.equal(motionTransform(undefined, 5), "");
  assert.equal(motionTransform({ type: "slide", dx: 0, dy: 80, period_s: 2 }, 0), "translate(0 0)");
  assert.equal(motionTransform({ type: "slide", dx: 0, dy: 80, period_s: 2 }, 0.5), "translate(0 80)");
  assert.equal(motionTransform({ type: "rotate", cx: 1, cy: 2, deg_per_s: 30 }, 2), "rotate(60 1 2)");
});

test("schema từ chối hình lạ, toạ độ ngoài khung, quá 40 phần, thiếu trường", () => {
  const bad = (mutate) => {
    const bp = layer();
    mutate(bp);
    assert.ok(validateData("short_storyboard", withBlueprint(bp)).length > 0);
  };
  bad((bp) => { bp.parts[0].shape = "star"; });
  bad((bp) => { bp.parts[0].x = 5000; });
  bad((bp) => { bp.parts = Array.from({ length: 61 }, () => bp.parts[2]); });
  bad((bp) => { delete bp.parts[1].r; });
  bad((bp) => { bp.parts[0].fill = "pink"; });
  bad((bp) => { bp.extra = 1; });
});

test("SVG: gạch chéo, đường tâm, khung tên, mức vẽ dần", () => {
  const start = blueprintSvg(layer(), 0);
  const done = blueprintSvg(layer(), 1);
  assert.match(done, /fill="url\(#bp-hatch\)"/);
  assert.match(done, new RegExp(`stroke-dasharray="${BLUEPRINT.line.center}"`));
  assert.match(done, /ICE ENGINE/);
  assert.match(done, /SECTION A-A/);
  assert.match(start, /stroke-dashoffset="1"/);
  assert.match(done, /stroke-dashoffset="0"/);
  assert.equal(blueprintSvg(layer(), 7), done, "progress ngoài khoảng được kẹp về 1");
});

test("SVG: nhãn do người nhập bị thoát, không chèn được thẻ", () => {
  const bp = layer();
  bp.parts[1].label.text = `<script>alert("x")</script>&`;
  bp.name = "<img src=x onerror=1>";
  const svg = blueprintSvg(bp, 1);
  assert.ok(!svg.includes("<script>") && !svg.includes("<img"));
  assert.ok(svg.includes("&lt;script&gt;") && svg.includes("&amp;"));
  assert.equal(escapeXml(`a'b`), "a&#39;b");
});

test("bảng màu trong engine khớp khối blueprint của how_why.json", () => {
  const spec = style.blueprint;
  assert.deepEqual([...BLUEPRINT.bg], spec.bg_gradient);
  assert.equal(BLUEPRINT.line.color, spec.line.color);
  assert.equal(BLUEPRINT.line.width, spec.line.width_px);
  assert.equal(BLUEPRINT.line.center, spec.line.centerline);
  assert.equal(BLUEPRINT.line.hidden, spec.line.hidden);
  assert.equal(BLUEPRINT.hatch.color, spec.section_hatch.color);
  assert.equal(BLUEPRINT.hatch.pitch, spec.section_hatch.pitch_px);
  assert.equal(BLUEPRINT.grid.minor, spec.grid.minor_px);
  assert.equal(BLUEPRINT.grid.major, spec.grid.major_px);
  assert.equal(BLUEPRINT.text.main, spec.text.main);
  assert.equal(BLUEPRINT.text.sub, spec.text.sub);
  for (const role of ["hot", "cool", "burned"]) {
    const jsonRole = { hot: "hot_gas", cool: "cool_air", burned: "burned" }[role];
    assert.equal(BLUEPRINT.fills[role], spec.role_inks[jsonRole], role);
  }
});

test("tương phản mực trên nền xanh đủ đọc ở cả hai đầu gradient", () => {
  const { text, line, hatch, fills } = BLUEPRINT;
  for (const bg of BLUEPRINT.bg) {
    assert.ok(contrast(text.main, bg) >= 4.5, `chữ chính trên ${bg}`);
    assert.ok(contrast(text.sub, bg) >= 4.5, `chữ phụ trên ${bg}`);
    assert.ok(contrast(line.color, bg) >= 3, `nét trên ${bg}`);
    assert.ok(contrast(hatch.color, bg) >= 3, `gạch chéo trên ${bg}`);
    for (const [role, color] of Object.entries(fills)) assert.ok(contrast(color, bg) >= 3, `${role} trên ${bg}`);
  }
});

test("postcheck: nền blueprint ở tier setting bị chặn, ở detail thì qua", () => {
  const dir = mkdtempSync(join(tmpdir(), "bp-"));
  try {
    const storyboard = JSON.parse(readFileSync(join(root, "how-why/storyboards/ice_engine.json"), "utf8"));
    const run = (tier) => {
      const copy = structuredClone(storyboard);
      const shot = copy.shots.find((s) => s.contract?.tier === tier);
      assert.ok(shot, `ice_engine không có shot tier ${tier}`);
      shot.contract.bg = "blueprint";
      const file = join(dir, `${tier}.json`);
      writeFileSync(file, JSON.stringify(copy));
      return spawnSync("python3", ["-I", join(root, "tools/postcheck.py"), file, "--style", join(root, "how-why/style/how_why.json")], { encoding: "utf8" });
    };
    const bad = run("setting");
    assert.equal(bad.status, 1);
    assert.match(bad.stdout, /blueprint/);
    assert.ok(!/Nền 'blueprint'/.test(run("detail").stdout));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("màu nhấn phụ đề: hổ phách trên shot blueprint, palette ở nơi khác, và đủ tương phản", () => {
  const shots = [{ start: 0, end: 3, kind: "title" }, { start: 3, end: 7, kind: "blueprint" }];
  assert.equal(captionAccent(shots, 1, "#E0643A"), "#E0643A");
  assert.equal(captionAccent(shots, 3, "#E0643A"), BLUEPRINT.fills.hot);
  assert.equal(captionAccent(shots, 7, "#E0643A"), "#E0643A", "cuối shot là mốc loại trừ");
  // Phụ đề 62 px đậm là chữ lớn: WCAG đòi 3:1.
  for (const bg of BLUEPRINT.bg) assert.ok(contrast(BLUEPRINT.fills.hot, bg) >= 3, bg);
  assert.ok(contrast("#E0643A", BLUEPRINT.bg[0]) < 3, "cam palette không đọc được trên nền xanh: lý do có hàm này");
});
