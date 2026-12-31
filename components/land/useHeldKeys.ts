import { RefObject, useEffect, useRef } from "react";
import { ZOOM_KEYS } from "./zoom";

export const isTyping = (event: KeyboardEvent) =>
  event.target instanceof HTMLElement &&
  /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName);

/** How each key turns the view: [left, up]. */
export const LOOK_KEYS: Record<string, [number, number]> = {
  KeyA: [1, 0],
  KeyD: [-1, 0],
  KeyW: [0, 1],
  KeyS: [0, -1],
};

/** Adds up the directions of all the keys being held. */
export function sumKeys(
  held: Map<string, string>,
  directions: Record<string, [number, number]>,
): [number, number] {
  const total: [number, number] = [0, 0];
  held.forEach((name) => {
    const direction = directions[name];
    if (!direction) return;
    total[0] += direction[0];
    total[1] += direction[1];
  });
  return total;
}

/**
 * The keys held down right now, by position on the keyboard. The zoom keys
 * move around between keyboard layouts, so those go by what they type.
 * Only listens while `isActive`.
 */
export function useHeldKeys(
  isActive: boolean,
): RefObject<Map<string, string>> {
  const held = useRef(new Map<string, string>());

  useEffect(() => {
    if (!isActive) return;
    const keys = held.current;
    const onKeyDown = (event: KeyboardEvent) => {
      if (isTyping(event) || event.metaKey || event.ctrlKey) return;
      // Stop the arrows from also scrolling the page.
      if (event.code.startsWith("Arrow")) event.preventDefault();
      keys.set(event.code, ZOOM_KEYS[event.key] ?? event.code);
    };
    const onKeyUp = (event: KeyboardEvent) => keys.delete(event.code);
    const release = () => keys.clear();

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", release);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", release);
      release();
    };
  }, [isActive]);

  return held;
}
