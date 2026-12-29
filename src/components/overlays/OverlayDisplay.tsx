import { useEffect, useState } from "react";
import { Asset } from "../../assets/types";
import { OverlayPlaybackLayer } from "./OverlayPlaybackLayer";
import {
  overlayIdFromAsset,
  playbackFromOverlayDocument,
} from "./overlayDocument";
import { OverlayPlayback } from "./types";

interface OverlayDisplayProps {
  overlays: Asset[];
}

const imageStyle = {
  position: "absolute" as const,
  top: 0,
  left: 0,
  width: "100%",
  height: "100%",
  zIndex: 1000,
  pointerEvents: "none" as const,
};

/**
 * Prefer the shape timeline. Scene files only store a PNG path, and that PNG
 * is often missing — the overlay JSON next to it is what the editor saved.
 * Exported scenes already carry `overlayPlayback`, so they skip the fetch.
 */
const useOverlayPlayback = (
  overlay: Asset,
): OverlayPlayback | null | undefined => {
  const embedded = overlay.overlayPlayback;
  const [playback, setPlayback] = useState<OverlayPlayback | null | undefined>(
    embedded ?? undefined,
  );

  useEffect(() => {
    if (embedded) {
      setPlayback(embedded);
      return;
    }

    const overlayId = overlayIdFromAsset(overlay);
    if (!overlayId) {
      setPlayback(null);
      return;
    }

    let cancelled = false;
    setPlayback(undefined);
    fetch(`/overlays/${overlayId}.json`)
      .then((response) => (response.ok ? response.json() : null))
      .then((document) => {
        if (!cancelled) setPlayback(playbackFromOverlayDocument(document));
      })
      .catch(() => {
        if (!cancelled) setPlayback(null);
      });

    return () => {
      cancelled = true;
    };
  }, [embedded, overlay.fileName, overlay.guid, overlay.path]);

  return playback;
};

const OverlayItem = ({ overlay }: { overlay: Asset }) => {
  const playback = useOverlayPlayback(overlay);

  if (playback) {
    return <OverlayPlaybackLayer key={overlay.guid} playback={playback} />;
  }

  if (playback === undefined || !overlay.path) return null;

  return (
    <img
      key={overlay.guid}
      src={overlay.path}
      alt={overlay.name}
      style={imageStyle}
    />
  );
};

export const OverlayDisplay = ({ overlays }: OverlayDisplayProps) => {
  if (!overlays.length) return null;
  return (
    <>
      {overlays.map((overlay) => (
        <OverlayItem key={overlay.guid} overlay={overlay} />
      ))}
    </>
  );
};
