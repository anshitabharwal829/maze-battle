"use client";

import { useEffect, useRef } from "react";

/** Calls `callback` roughly every `intervalMs` while `active` is true. */
export function useAnimationLoop(callback: () => void, active: boolean, intervalMs = 40): void {
  const saved = useRef(callback);

  useEffect(() => {
    saved.current = callback;
  });

  useEffect(() => {
    if (!active) return;
    let frame = 0;
    let last = 0;
    const loop = (time: number) => {
      if (time - last >= intervalMs) {
        last = time;
        saved.current();
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [active, intervalMs]);
}