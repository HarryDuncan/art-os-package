/**
 * Characters revealed so far.
 * Waits `startDelay`, types one character per step, then holds the full line
 * for `endDelay` (or one step when that hold is zero) before starting again.
 */
export const typewriterVisibleText = (
  text: string,
  elapsedSeconds: number,
  secondsPerChar: number,
  startDelay = 0,
  endDelay = 0,
): string => {
  const source = text || "";
  if (!source) return "";
  const step = Math.max(0.05, secondsPerChar || 0);
  const start = Math.max(0, startDelay || 0);
  const end = Math.max(0, endDelay || 0);
  const hold = end > 0 ? end : step;
  const typing = source.length * step;
  const local = Math.max(0, elapsedSeconds) % (start + typing + hold);
  if (local < start) return "";
  const typed = local - start;
  if (typed >= typing) return source;
  return source.slice(0, Math.floor(typed / step));
};

/**
 * Opacity for one flash. The shape stays visible through the start delay,
 * flashes for `flashSeconds`, then stays visible through the end delay.
 */
export const blinkOpacity = (
  elapsedSeconds: number,
  flashSeconds: number,
  startDelay = 0,
  endDelay = 0,
): number => {
  const flash = Math.max(0.2, flashSeconds || 1);
  const start = Math.max(0, startDelay || 0);
  const end = Math.max(0, endDelay || 0);
  const local = Math.max(0, elapsedSeconds) % (start + flash + end);
  if (local < start || local >= start + flash) return 1;
  const t = (local - start) / flash;
  if (t < 0.42) return 1;
  if (t < 0.5) return 1 - (t - 0.42) / 0.08;
  if (t < 0.92) return 0;
  return (t - 0.92) / 0.08;
};

export const fontFamilyForAsset = (assetId: string): string =>
  `art-os-font-${assetId}`;
