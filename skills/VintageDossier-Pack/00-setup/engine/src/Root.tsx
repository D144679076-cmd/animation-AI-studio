import React from "react";
import { Composition } from "remotion";
import { SelfTest } from "./selftest/SelfTest";
import { ShortFromStoryboard, shortDurationInFrames } from "./short/ShortFromStoryboard";
import type { ShortStoryboard } from "./short/types";
import exampleStoryboard from "../../../../../suite/examples/short_storyboard.example.json";
// VIDEO-REGISTRY: Claude adds one <Composition> per video below (id = slug in PascalCase, duration from timeline.json).
export const Root: React.FC = () => <>
  <Composition id="SelfTest" component={SelfTest} width={1920} height={1080} fps={30} durationInFrames={120} />
  {/* Short 9:16: props thật truyền bằng --props=storyboard.json; mẫu chỉ để xem trước trong Studio. */}
  <Composition id="ShortFromStoryboard" component={ShortFromStoryboard} width={1080} height={1920} fps={30}
    durationInFrames={shortDurationInFrames(exampleStoryboard as unknown as ShortStoryboard)}
    defaultProps={exampleStoryboard as unknown as ShortStoryboard}
    calculateMetadata={({ props }) => ({ durationInFrames: shortDurationInFrames(props), fps: props.fps })} />
</>;
