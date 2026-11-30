// Composition Short 9:16: đọc storyboard (props) và dựng ảnh, chữ, số, nhân vật, phụ đề theo thời gian.
// Chạy: remotion render ShortFromStoryboard out.mp4 --props=storyboard.json --public-dir=projects/<id>
import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import "@fontsource/libre-baskerville/400.css";
import "@fontsource/libre-baskerville/700.css";
import { howWhy } from "./howwhy";
import { blueprintSvg, captionAccent } from "./blueprint";
import type { BlueprintLayer, CharacterLayer, Chunk, Layer, NumberLayer, PhotoLayer, ShortStoryboard, Shot, TitleLayer } from "./types";

const FONT = "'Libre Baskerville', Georgia, serif";
/** Vùng an toàn: phụ đề nằm quanh y=1700, tránh thanh giao diện của nền tảng ở đáy. */
const CAPTION_Y = 1700;
const CAPTION_SIZE = 62;
const SHOT_FADE_SECONDS = 0.18;
const CAPTION_MAX_WIDTH = 940;

type Palette = ShortStoryboard["palette"];

/** Tách `*từ*` thành đoạn nhấn; phần còn lại giữ nguyên. */
function emphasisParts(text: string): { text: string; strong: boolean }[] {
  return text.split(/(\*[^*]+\*)/).filter(Boolean).map((part) => (part.startsWith("*") && part.endsWith("*") && part.length > 2 ? { text: part.slice(1, -1), strong: true } : { text: part, strong: false }));
}

const Emphasis: React.FC<{ text: string; accent: string }> = ({ text, accent }) => (
  <>{emphasisParts(text).map((p, i) => <span key={i} style={p.strong ? { color: accent } : undefined}>{p.text}</span>)}</>
);

/** Độ hiện 0..1 của một lớp tính từ đầu shot (thời gian tương đối, giây). */
const useEntrance = (delaySeconds = 0): number => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - Math.round(delaySeconds * fps), fps, config: { damping: 18, stiffness: 120 } });
};

const Photo: React.FC<{ layer: PhotoLayer; durationSeconds: number }> = ({ layer, durationSeconds }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const zoom = interpolate(frame, [0, Math.max(1, durationSeconds * fps)], [layer.zoom_from ?? 1, layer.zoom_to ?? 1.1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Img src={staticFile(layer.file)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})` }} />
      {layer.credit ? <div style={{ position: "absolute", left: 40, top: 60, fontFamily: FONT, fontSize: 26, color: "#fff", opacity: 0.8, textShadow: "0 1px 4px #000" }}>{layer.credit}</div> : null}
    </AbsoluteFill>
  );
};

const Title: React.FC<{ layer: TitleLayer; palette: Palette }> = ({ layer, palette }) => {
  const enter = useEntrance(0.05);
  const size = layer.size ?? 120;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: layer.y ?? 520, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 1.1, color: palette.ink, opacity: enter, transform: `translateY(${(1 - enter) * 40}px)` }}>
      <Emphasis text={layer.text} accent={palette.accent} />
    </div>
  );
};

const NUMBER_COUNT_SECONDS = 1.2;
const Counter: React.FC<{ layer: NumberLayer; palette: Palette }> = ({ layer, palette }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = interpolate(frame, [0.1 * fps, (0.1 + NUMBER_COUNT_SECONDS) * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const eased = 1 - Math.pow(1 - progress, 3);
  const value = Math.round(layer.from + (layer.to - layer.from) * eased);
  const enter = useEntrance(0);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: layer.y ?? 600, textAlign: "center", fontFamily: FONT, color: palette.ink, opacity: enter }}>
      <div style={{ fontWeight: 700, fontSize: 230, lineHeight: 1 }}>
        {layer.prefix ?? ""}{value.toLocaleString("en-US")}<span style={{ color: palette.accent }}>{layer.suffix ?? ""}</span>
      </div>
      <div style={{ marginTop: 28, fontSize: 52, lineHeight: 1.25 }}>{layer.label}</div>
    </div>
  );
};

const Character: React.FC<{ layer: CharacterLayer }> = ({ layer }) => {
  const enter = useEntrance(0.05);
  const lib = howWhy();
  const { who, x = 540, y = 1500, height_px, ...options } = layer;
  const heightPx = height_px ?? 900;
  const scale = heightPx / lib.height_cm[who];
  const body = lib[who](options);
  const markup = `${lib.defs()}<g transform="translate(${x} ${y + (1 - enter) * 80}) scale(${scale})">${body}</g>`;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, opacity: enter }}
      // Chuỗi SVG sinh bởi thư viện nhân vật của repo (không nhận dữ liệu người dùng dạng chữ), nên nhúng trực tiếp là an toàn.
      dangerouslySetInnerHTML={{ __html: markup }} />
  );
};

const BLUEPRINT_DRAW_SECONDS = 1.4;
const Blueprint: React.FC<{ layer: BlueprintLayer }> = ({ layer }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = interpolate(frame, [0, (layer.draw_s ?? BLUEPRINT_DRAW_SECONDS) * fps], [0, 1], { extrapolateRight: "clamp" });
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}
      // Chuỗi SVG do blueprintSvg sinh; chữ người nhập đã qua escapeXml.
      dangerouslySetInnerHTML={{ __html: blueprintSvg(layer, progress, frame / fps) }} />
  );
};

const LayerView: React.FC<{ layer: Layer; shot: Shot; palette: Palette }> = ({ layer, shot, palette }) => {
  switch (layer.type) {
    case "photo": return <Photo layer={layer} durationSeconds={shot.end - shot.start} />;
    case "title": return <Title layer={layer} palette={palette} />;
    case "number": return <Counter layer={layer} palette={palette} />;
    case "character": return <Character layer={layer} />;
    case "blueprint": return <Blueprint layer={layer} />;
  }
};

const ShotView: React.FC<{ shot: Shot; palette: Palette }> = ({ shot, palette }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = Math.max(1, Math.round(SHOT_FADE_SECONDS * fps));
  const opacity = interpolate(frame, [0, fade], [0, 1], { extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ opacity }}>{shot.layers.map((layer, i) => <LayerView key={i} layer={layer} shot={shot} palette={palette} />)}</AbsoluteFill>;
};

const Caption: React.FC<{ chunk: Chunk; palette: Palette }> = ({ chunk, palette }) => (
  <div style={{ position: "absolute", left: (1080 - CAPTION_MAX_WIDTH) / 2, width: CAPTION_MAX_WIDTH, top: CAPTION_Y - CAPTION_SIZE, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: CAPTION_SIZE, lineHeight: 1.15, color: "#fff", textShadow: `0 0 12px ${palette.ink}, 0 2px 6px ${palette.ink}`, WebkitTextStroke: `2px ${palette.ink}`, paintOrder: "stroke fill" }}>
    <Emphasis text={chunk.text} accent={palette.accent} />
  </div>
);

/** Số khung của cả Short, dùng cho calculateMetadata. */
export const shortDurationInFrames = (storyboard: Pick<ShortStoryboard, "duration_s" | "fps">): number => Math.max(1, Math.round(storyboard.duration_s * storyboard.fps));

export const ShortFromStoryboard: React.FC<ShortStoryboard> = (storyboard) => {
  const { fps } = useVideoConfig();
  const { palette } = storyboard;
  const toFrame = (seconds: number) => Math.round(seconds * fps);
  return (
    <AbsoluteFill style={{ background: palette.background }}>
      {storyboard.shots.map((shot) => (
        <Sequence key={shot.id} from={toFrame(shot.start)} durationInFrames={Math.max(1, toFrame(shot.end) - toFrame(shot.start))} layout="none">
          <ShotView shot={shot} palette={palette} />
        </Sequence>
      ))}
      {storyboard.sentences.flatMap((sentence) => sentence.chunks.map((chunk, i) => (
        <Sequence key={`${sentence.id}-${i}`} from={toFrame(chunk.start)} durationInFrames={Math.max(1, toFrame(chunk.end) - toFrame(chunk.start))} layout="none">
          <Caption chunk={chunk} palette={{ ...palette, accent: captionAccent(storyboard.shots, chunk.start, palette.accent) }} />
        </Sequence>
      )))}
      {storyboard.audio ? <Audio src={staticFile(storyboard.audio)} /> : null}
    </AbsoluteFill>
  );
};
