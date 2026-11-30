// Cảnh bản vẽ xanh (blueprint) cho tầng detail của Short: hàm thuần sinh SVG, không phụ thuộc React để test bằng Node.
// Bảng màu phản chiếu khối `blueprint` trong how-why/style/how_why.json; test kiểm hai nơi khớp nhau.
import type { BlueprintLayer, BlueprintPart, BlueprintFill, PartMotion, Shot } from "./types";

export const BLUEPRINT = {
  bg: ["#0F5AA3", "#0A3A70"],
  grid: { minor: 20, major: 100, minorOpacity: 0.1, majorOpacity: 0.22, minorWidth: 0.6, majorWidth: 1.4 },
  line: { color: "#EAF6FF", width: 2.6, center: "22 6 4 6", hidden: "6 5" },
  hatch: { color: "#9FE0FF", opacity: 0.9, pitch: 10, width: 1.6 },
  text: { main: "#EAF6FF", sub: "#8FE0FF" },
  fills: { hot: "#FFC24A", cool: "#8FE0FF", burned: "#B7C4D0" } as Record<Exclude<BlueprintFill, "none" | "hatch">, string>,
} as const;

const WIDTH = 1080;
const HEIGHT = 1920;
const FILL_OPACITY = 0.55;
const LABEL_SIZE = 30;
const TITLE_BLOCK = { x: 600, y: 1470, w: 440, h: 90 };
const HALO = `stroke="${BLUEPRINT.bg[1]}" stroke-width="6" stroke-linejoin="round" paint-order="stroke"`; // viền cùng màu nền để chữ không chìm vào nét vẽ
const FONT = "'Courier Prime', 'Courier New', monospace";

/** Thoát ký tự đặc biệt của XML: nhãn do người viết storyboard nhập, SVG được nhúng thẳng vào trang. */
export function escapeXml(text: string): string {
  return text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);
}

const num = (value: number): string => String(Math.round(value * 100) / 100);

function gridLines(step: number, opacity: number, width: number): string {
  const vertical = Array.from({ length: Math.floor(WIDTH / step) + 1 }, (_, i) => `M${i * step} 0V${HEIGHT}`);
  const horizontal = Array.from({ length: Math.floor(HEIGHT / step) + 1 }, (_, i) => `M0 ${i * step}H${WIDTH}`);
  return `<path d="${[...vertical, ...horizontal].join("")}" stroke="#fff" stroke-opacity="${opacity}" stroke-width="${width}" fill="none"/>`;
}

const CLOSED_SHAPES = new Set(["rect", "circle", "polygon"]);
const pointList = (points: [number, number][]): string => points.map(([x, y]) => `${num(x)},${num(y)}`).join(" ");

/** Điểm trên đường tròn tâm (cx,cy), bán kính r, góc theo độ (0° hướng phải, 90° hướng xuống). */
const onCircle = (cx: number, cy: number, r: number, deg: number): string => `${num(cx + r * Math.cos((deg * Math.PI) / 180))} ${num(cy + r * Math.sin((deg * Math.PI) / 180))}`;

function shapeTag(part: BlueprintPart, attrs: string): string {
  switch (part.shape) {
    case "rect": return `<rect x="${num(part.x)}" y="${num(part.y)}" width="${num(part.w)}" height="${num(part.h)}" ${attrs}/>`;
    case "circle": return `<circle cx="${num(part.cx)}" cy="${num(part.cy)}" r="${num(part.r)}" ${attrs}/>`;
    case "line": return `<line x1="${num(part.x1)}" y1="${num(part.y1)}" x2="${num(part.x2)}" y2="${num(part.y2)}" ${attrs}/>`;
    case "polyline": return `<polyline points="${pointList(part.points)}" ${attrs}/>`;
    case "polygon": return `<polygon points="${pointList(part.points)}" ${attrs}/>`;
    case "arc": {
      const sweep = Math.min(359.9, Math.max(0.1, part.to_deg - part.from_deg));
      return `<path d="M${onCircle(part.cx, part.cy, part.r, part.from_deg)}A${num(part.r)} ${num(part.r)} 0 ${sweep > 180 ? 1 : 0} 1 ${onCircle(part.cx, part.cy, part.r, part.from_deg + sweep)}" ${attrs}/>`;
    }
    case "curve": return `<path d="M${num(part.x1)} ${num(part.y1)}C${num(part.c1x)} ${num(part.c1y)} ${num(part.c2x)} ${num(part.c2y)} ${num(part.x2)} ${num(part.y2)}" ${attrs}/>`;
  }
}

/** Phép biến đổi SVG của chuyển động tại `seconds` kể từ đầu shot (hàm thuần: cùng thời gian, cùng kết quả). */
export function motionTransform(motion: PartMotion | undefined, seconds: number): string {
  if (!motion) return "";
  if (motion.type === "rotate") return `rotate(${num(motion.deg_per_s * seconds)} ${num(motion.cx)} ${num(motion.cy)})`;
  const wave = Math.sin((2 * Math.PI * seconds) / motion.period_s);
  return `translate(${num(motion.dx * wave)} ${num(motion.dy * wave)})`;
}

function partMarkup(part: BlueprintPart, progress: number, seconds: number): string {
  const dash = part.line ?? "solid";
  const fill = part.fill ?? "none";
  // Nét liền vẽ dần bằng pathLength; nét đứt (tâm, khuất) chỉ hiện dần vì dash đã chiếm stroke-dasharray.
  const strokeAttrs = dash === "solid"
    ? `pathLength="1" stroke-dasharray="1" stroke-dashoffset="${num(1 - progress)}"`
    : `stroke-dasharray="${dash === "center" ? BLUEPRINT.line.center : BLUEPRINT.line.hidden}" opacity="${num(progress)}"`;
  const stroke = `stroke="${BLUEPRINT.line.color}" stroke-width="${BLUEPRINT.line.width}" stroke-linecap="round" stroke-linejoin="round" ${strokeAttrs}`;
  const fillOpacity = num(progress * progress);
  const fillAttrs = !CLOSED_SHAPES.has(part.shape) || fill === "none" ? `fill="none"` : fill === "hatch" ? `fill="url(#bp-hatch)" fill-opacity="${fillOpacity}"` : `fill="${BLUEPRINT.fills[fill]}" fill-opacity="${num(FILL_OPACITY * progress * progress)}"`;
  const tag = shapeTag(part, `${fillAttrs} ${stroke}`);
  const copies = part.repeat
    ? Array.from({ length: part.repeat.count }, (_, i) => `<g transform="rotate(${num((360 * i) / part.repeat!.count)} ${num(part.repeat!.cx)} ${num(part.repeat!.cy)})">${tag}</g>`).join("")
    : tag;
  const motion = motionTransform(part.motion, seconds);
  const body = motion ? `<g transform="${motion}">${copies}</g>` : copies;
  const label = part.label ? `<text x="${num(part.label.x)}" y="${num(part.label.y)}" ${HALO} font-family="${FONT}" font-size="${LABEL_SIZE}" fill="${BLUEPRINT.text.sub}" opacity="${num(progress)}">${escapeXml(part.label.text)}</text>` : "";
  return `${body}${label}`;
}

function titleBlock(layer: BlueprintLayer): string {
  const { x, y, w, h } = TITLE_BLOCK;
  const rows = [layer.name, layer.scale ? `SCALE ${layer.scale}` : undefined].filter((v): v is string => Boolean(v));
  if (!rows.length) return "";
  const text = rows.map((row, i) => `<text x="${x + 14}" y="${y + 36 + i * 34}" ${HALO} font-family="${FONT}" font-size="${i === 0 ? 30 : 24}" fill="${i === 0 ? BLUEPRINT.text.main : BLUEPRINT.text.sub}">${escapeXml(row)}</text>`).join("");
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${BLUEPRINT.line.color}" stroke-width="2"/>${text}`;
}

/** SVG đầy khung 1080x1920 của một lớp bản vẽ; `progress` 0..1 là mức vẽ dần, `seconds` là thời gian từ đầu shot cho chuyển động. */
export function blueprintSvg(layer: BlueprintLayer, progress: number, seconds = 0): string {
  const p = Math.min(1, Math.max(0, progress));
  const { grid, hatch } = BLUEPRINT;
  const defs = `<defs><linearGradient id="bp-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${BLUEPRINT.bg[0]}"/><stop offset="1" stop-color="${BLUEPRINT.bg[1]}"/></linearGradient>`
    + `<pattern id="bp-hatch" width="${hatch.pitch}" height="${hatch.pitch}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="${hatch.pitch}" stroke="${hatch.color}" stroke-opacity="${hatch.opacity}" stroke-width="${hatch.width}"/></pattern></defs>`;
  const section = layer.section_label ? `<text x="60" y="1470" ${HALO} font-family="${FONT}" font-size="34" fill="${BLUEPRINT.text.sub}" opacity="${num(p)}">${escapeXml(layer.section_label)}</text>` : "";
  return `${defs}<rect width="${WIDTH}" height="${HEIGHT}" fill="url(#bp-bg)"/>${gridLines(grid.minor, grid.minorOpacity, grid.minorWidth)}${gridLines(grid.major, grid.majorOpacity, grid.majorWidth)}`
    + `${layer.parts.map((part) => partMarkup(part, p, seconds)).join("")}${section}${titleBlock(layer)}`;
}

/**
 * Màu nhấn của phụ đề tại thời điểm `seconds`: trên shot bản vẽ dùng hổ phách của bảng blueprint,
 * vì cam #E0643A của palette chỉ đạt tương phản 2,0:1 với đầu sáng của nền xanh; ngoài ra giữ màu palette.
 */
export function captionAccent(shots: Pick<Shot, "start" | "end" | "kind">[], seconds: number, paletteAccent: string): string {
  const onBlueprint = shots.some((shot) => shot.kind === "blueprint" && seconds >= shot.start && seconds < shot.end);
  return onBlueprint ? BLUEPRINT.fills.hot : paletteAccent;
}
