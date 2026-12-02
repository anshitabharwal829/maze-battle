"use client";

import { useCallback, useEffect, useState } from "react";

const KEY = "maze-battle:challenges:v1";

/** Ids of challenges the student has passed, kept in localStorage. */
export function useCompletedChallenges() {
  const [done, setDone] = useState<string[]>([]);

  useEffect(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem(KEY) ?? "[]");
      if (Array.isArray(parsed)) setDone(parsed.filter((x): x is string => typeof x === "string"));
    } catch {
      /* ignore */
    }
  }, []);

  const complete = useCallback((id: string) => {
    setDone((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  return { done, complete };
}
