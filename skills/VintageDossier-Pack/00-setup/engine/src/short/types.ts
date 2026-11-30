// Kiểu dữ liệu của storyboard Short. Khớp suite/schemas/short_storyboard.schema.json (schema là nguồn đúng).
export type CharacterWho = "how";
export type Arm = "down" | "point" | "up" | "hold" | "write" | "raise";

export type PhotoLayer = { type: "photo"; file: string; rights_id: string; credit?: string; zoom_from?: number; zoom_to?: number };
export type TitleLayer = { type: "title"; text: string; y?: number; size?: number };
export type NumberLayer = { type: "number"; from: number; to: number; label: string; prefix?: string; suffix?: string; y?: number };
export type CharacterLayer = {
  type: "character"; who: CharacterWho; x?: number; y?: number; height_px?: number; view?: "front" | "side" | "back";
  needle?: number; lamps?: number; piston?: number; armR?: Arm; armL?: Arm;
};
export type BlueprintFill = "none" | "hatch" | "hot" | "cool" | "burned";
export type PartMotion = { type: "rotate"; cx: number; cy: number; deg_per_s: number } | { type: "slide"; dx: number; dy: number; period_s: number };
type PartCommon = {
  fill?: BlueprintFill; line?: "solid" | "center" | "hidden"; label?: { text: string; x: number; y: number };
  repeat?: { count: number; cx: number; cy: number }; motion?: PartMotion;
};
export type BlueprintPart = PartCommon & (
  | { shape: "rect"; x: number; y: number; w: number; h: number }
  | { shape: "circle"; cx: number; cy: number; r: number }
  | { shape: "line"; x1: number; y1: number; x2: number; y2: number }
  | { shape: "polyline"; points: [number, number][] }
  | { shape: "polygon"; points: [number, number][] }
  | { shape: "arc"; cx: number; cy: number; r: number; from_deg: number; to_deg: number }
  | { shape: "curve"; x1: number; y1: number; c1x: number; c1y: number; c2x: number; c2y: number; x2: number; y2: number }
);
export type BlueprintLayer = { type: "blueprint"; parts: BlueprintPart[]; name?: string; scale?: string; section_label?: string; draw_s?: number };
export type Layer = PhotoLayer | TitleLayer | NumberLayer | CharacterLayer | BlueprintLayer;

export type Chunk = { text: string; start: number; end: number };
export type Sentence = { id: string; start: number; end: number; text: string; chunks: Chunk[]; speaker?: CharacterWho };
export type Shot = { id: string; start: number; end: number; sents: string[]; kind: "photo" | "title" | "number" | "characters" | "blueprint"; purpose: string; layers: Layer[] };

export type ShortStoryboard = {
  schema_version: "1"; id: string; lang: string; fps: number; width: 1080; height: 1920; duration_s: number; audio?: string;
  palette: { background: string; ink: string; accent: string; paper?: string };
  sentences: Sentence[]; shots: Shot[];
};
