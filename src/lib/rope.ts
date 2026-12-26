// Geometry of the slack rope the homepage store tags hang from: pinned at both ends and in
// the middle, sagging in between. The rope and every tag's loop use the same curve, so they
// always meet, whatever the screen width.
export const ROPE_HEIGHT = 64;
const PIN_Y = 8;
const SAG = 48;

/** Rope height (px from the top) at a horizontal position 0–1. */
export function ropeY(x: number): number {
  const t = (x * 2) % 1;
  return PIN_Y + 4 * SAG * t * (1 - t);
}

/** SVG path in a 1000 × ROPE_HEIGHT box, stretched to the rail's width. */
export const ROPE_PATH = `M0 ${PIN_Y}Q250 ${PIN_Y + 2 * SAG} 500 ${PIN_Y}Q750 ${PIN_Y + 2 * SAG} 1000 ${PIN_Y}`;
