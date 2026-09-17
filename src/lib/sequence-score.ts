/** A complete opening: arrive, open the image, hold the strongest composition. */
export const openingScore = { holdUntil: .16, settleAt: .68, scrollScreens: 1.65 } as const;
export function sequenceProgress(raw: number): number {
  const phase = Math.max(0, Math.min(1, (raw - openingScore.holdUntil) / (openingScore.settleAt - openingScore.holdUntil)));
  return phase * phase * (3 - 2 * phase);
}

/** Camera-fit distance: a selected native-format film always fits the viewing area. */
export function fittedDistance(width: number, height: number, aspect: number, fov = 48): number {
  const halfAngle = Math.tan(fov * Math.PI / 360);
  return Math.max(height / (2 * halfAngle), width / (2 * halfAngle * Math.max(.1, aspect))) * 1.16;
}
