import * as THREE from "three";

/** How quickly holding a button or key zooms. */
const HOLD_SPEED = 1.1;
/** How far a single press zooms, even a very quick one. */
const PRESS_STEP = 0.18;

/** The names given to the zoom keys, wherever they are on the keyboard. */
export const ZOOM_KEYS: Record<string, string> = {
  "+": "ZoomIn",
  "=": "ZoomIn",
  "-": "ZoomOut",
  _: "ZoomOut",
};

/** What the zoom buttons are asking for: 1 is closer, -1 is further away. */
const buttons = { held: 0, remaining: 0 };

export function pressZoom(direction: 1 | -1) {
  buttons.held = direction;
  buttons.remaining += direction * PRESS_STEP;
}

export function releaseZoom() {
  buttons.held = 0;
}

/** The camera distance after one frame of the zoom buttons and keys. */
export function zoomDistance(
  distance: number,
  held: Map<string, string>,
  delta: number,
  min: number,
  max: number,
) {
  let direction = buttons.held;
  held.forEach((name) => {
    if (name === "ZoomIn") direction += 1;
    if (name === "ZoomOut") direction -= 1;
  });
  const step = buttons.remaining * (1 - Math.exp(-delta * 12));
  buttons.remaining -= step;
  const amount = THREE.MathUtils.clamp(direction, -1, 1) * HOLD_SPEED * delta;
  return THREE.MathUtils.clamp(
    distance * Math.exp(-amount - step),
    min,
    max,
  );
}
