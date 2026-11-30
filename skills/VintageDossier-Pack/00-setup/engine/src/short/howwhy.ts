// Nạp thư viện nhân vật HOW/WHY dùng chung với kênh (how-why/characters/how_why.js, gốc studio/).
// File JS tự gắn `HowWhy` vào window; ở đây chỉ bọc kiểu.
import "../../../../../../how-why/characters/how_why.js";

type CharacterOptions = Record<string, unknown>;
export type HowWhyLib = {
  defs: () => string;
  how: (options: CharacterOptions) => string;
  why: (options: CharacterOptions) => string;
  height_cm: { how: number; why: number };
};

/** Thư viện nhân vật; ném lỗi rõ ràng nếu file JS không nạp được (thay vì vẽ khung trống). */
export function howWhy(): HowWhyLib {
  const lib = (globalThis as { HowWhy?: HowWhyLib }).HowWhy;
  if (!lib) throw new Error("Không nạp được how-why/characters/how_why.js: kiểm đường dẫn import trong src/short/howwhy.ts");
  return lib;
}
