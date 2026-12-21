// Largest backing store an animation canvas gets on either side. The site's canvases are a few
// hundred pixels wide, so this only matters when a browser reports a runaway box size.
const MAX_CANVAS_SIDE = 4096;

export interface CanvasSize {
  width: number;
  height: number;
}

/**
 * Sizes a canvas's pixels to its on-screen box times `dpr` and scales the context to match.
 * Returns the box size in CSS pixels, or null when there is nothing to draw on: an empty box,
 * or a browser that refuses to create the canvas (Firefox throws "Canvas exceeds max size" then,
 * and every later call on the context throws too).
 */
export const fitCanvas = (
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  dpr: number
): CanvasSize | null => {
  const rect = canvas.getBoundingClientRect();
  if (!(rect.width > 0 && rect.height > 0)) return null;

  const scale = Math.min(dpr, MAX_CANVAS_SIDE / rect.width, MAX_CANVAS_SIDE / rect.height);
  const pixelWidth = Math.max(1, Math.round(rect.width * scale));
  const pixelHeight = Math.max(1, Math.round(rect.height * scale));
  // Only touch the size when it changed: setting it clears the canvas and can retrigger observers
  if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
  if (canvas.height !== pixelHeight) canvas.height = pixelHeight;

  try {
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
  } catch {
    return null;
  }
  return { width: rect.width, height: rect.height };
};
