// Kiểu dữ liệu của storyboard Short. Khớp suite/schemas/short_storyboard.schema.json (schema là nguồn đúng).
export type CharacterWho = "how" | "why";
export type Arm = "down" | "point" | "up" | "hold" | "write" | "raise";

export type PhotoLayer = { type: "photo"; file: string; rights_id: string; credit?: string; zoom_from?: number; zoom_to?: number };
export type TitleLayer = { type: "title"; text: string; y?: number; size?: number };
export type NumberLayer = { type: "number"; from: number; to: number; label: string; prefix?: string; suffix?: string; y?: number };
export type CharacterLayer = {
  type: "character"; who: CharacterWho; x?: number; y?: number; height_px?: number; view?: "front" | "side" | "back";
  needle?: number; lamps?: number; piston?: number; iris?: number; tilt?: number; pendulum?: number; year?: number; armR?: Arm; armL?: Arm;
};
export type Layer = PhotoLayer | TitleLayer | NumberLayer | CharacterLayer;

export type Chunk = { text: string; start: number; end: number };
export type Sentence = { id: string; start: number; end: number; text: string; chunks: Chunk[]; speaker?: CharacterWho };
export type Shot = { id: string; start: number; end: number; sents: string[]; kind: "photo" | "title" | "number" | "characters"; purpose: string; layers: Layer[] };

export type ShortStoryboard = {
  schema_version: "1"; id: string; lang: string; fps: number; width: 1080; height: 1920; duration_s: number; audio?: string;
  palette: { background: string; ink: string; accent: string; paper?: string };
  sentences: Sentence[]; shots: Shot[];
};
