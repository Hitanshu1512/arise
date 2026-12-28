"use client";

import { useEffect } from "react";

/**
 * One pointer listener for the whole app (cheap, rAF-throttled):
 * - a soft glow that follows the cursor across the background (--cx/--cy on <html>)
 * - cards marked data-spotlight (or .spotlight) light up where you point (--mx/--my on the card)
 * - cards marked data-tilt lean slightly toward the cursor (--rx/--ry)
 * Only for a mouse or trackpad. Turned off by the "Cursor effects" setting;
 * tilt also stops when motion is reduced.
 */
export function PointerEffects() {
  useEffect(() => {
    const html = document.documentElement;
    if (html.dataset.cursor === "off") return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const motionReduced = () => html.dataset.motion === "reduce" || reduceQuery.matches;

    let frame = 0;
    let last: PointerEvent | null = null;
    let tilted: HTMLElement | null = null;

    const resetTilt = () => {
      if (tilted) {
        tilted.style.setProperty("--rx", "0deg");
        tilted.style.setProperty("--ry", "0deg");
        tilted = null;
      }
    };

    const apply = () => {
      frame = 0;
      const e = last;
      if (!e) return;
      html.style.setProperty("--cx", `${e.clientX}px`);
      html.style.setProperty("--cy", `${e.clientY}px`);
      html.dataset.pointer = "active";

      const target = e.target instanceof Element ? e.target : null;
      const spot = target?.closest<HTMLElement>("[data-spotlight], .spotlight");
      if (spot) {
        const r = spot.getBoundingClientRect();
        spot.style.setProperty("--mx", `${e.clientX - r.left}px`);
        spot.style.setProperty("--my", `${e.clientY - r.top}px`);
      }

      const tilt = motionReduced() ? null : target?.closest<HTMLElement>("[data-tilt]") ?? null;
      if (tilt !== tilted) resetTilt();
      if (tilt) {
        const r = tilt.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        tilt.style.setProperty("--rx", `${(-py * 6).toFixed(2)}deg`);
        tilt.style.setProperty("--ry", `${(px * 8).toFixed(2)}deg`);
        tilted = tilt;
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      last = e;
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const onLeave = () => {
      html.dataset.pointer = "idle";
      resetTilt();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      if (frame) cancelAnimationFrame(frame);
      resetTilt();
    };
  }, []);

  return null;
}
