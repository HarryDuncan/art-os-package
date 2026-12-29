import { describe, expect, it } from "vitest";
import { Asset } from "../../assets/types";
import { ASSET_TYPES } from "../../assets/consts";
import {
  overlayIdFromAsset,
  playbackFromOverlayDocument,
} from "./overlayDocument";

const overlayAsset = (path: string): Asset => ({
  guid: "overlay-guid",
  name: "Titles",
  assetType: ASSET_TYPES.OVERLAY,
  path,
});

describe("overlayDocument", () => {
  it("reads the overlay id from the png path", () => {
    expect(
      overlayIdFromAsset(
        overlayAsset("assets/overlays/b206e64a100b40279302d7c78b3c0db6.png"),
      ),
    ).toBe("b206e64a100b40279302d7c78b3c0db6");
  });

  it("turns an editor document into playback and drops selection", () => {
    const playback = playbackFromOverlayDocument({
      shapes: [
        {
          id: "shape-1",
          type: "text",
          x: 10,
          y: 20,
          width: 30,
          height: 40,
          color: "#ffffff",
          isSelected: true,
          rotation: 0,
          opacity: 1,
          text: "ID",
        },
      ],
      canvas: { width: 800, height: 600 },
      timeline: { duration: 4, repeat: "loop", keyframes: [] },
    });

    expect(playback?.canvas).toEqual({ width: 800, height: 600 });
    expect(playback?.shapes[0].text).toBe("ID");
    expect(playback?.shapes[0]).not.toHaveProperty("isSelected");
    expect(playback?.timeline.repeat).toBe("loop");
  });
});
