"use client";

import { useCallback, useEffect, useState } from "react";

const KEY = "maze-battle:player:v1";
const TTL_MS = 12 * 60 * 60 * 1000; // the name is remembered for 12 hours

function load(): { name: string; expires: number } | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (v && typeof v.name === "string" && typeof v.expires === "number" && v.expires > Date.now()) return v;
  } catch {
    /* ignore */
  }
  localStorage.removeItem(KEY);
  return null;
}

/** The player's name, kept for 12 hours and then forgotten. */
export function usePlayerName() {
  const [name, setName] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [expires, setExpires] = useState<number | null>(null);

  useEffect(() => {
    const v = load();
    setName(v?.name ?? null);
    setExpires(v?.expires ?? null);
    setReady(true);
  }, []);

  // Ask again when the 12 hours run out, even if the page stays open.
  useEffect(() => {
    if (expires === null) return;
    const timer = setTimeout(() => {
      localStorage.removeItem(KEY);
      setName(null);
      setExpires(null);
    }, Math.max(0, Math.min(expires - Date.now(), 2 ** 31 - 1)));
    return () => clearTimeout(timer);
  }, [expires]);

  const save = useCallback((value: string) => {
    const clean = value.trim().slice(0, 20);
    if (!clean) return;
    const exp = Date.now() + TTL_MS;
    try {
      localStorage.setItem(KEY, JSON.stringify({ name: clean, expires: exp }));
    } catch {
      /* ignore */
    }
    setName(clean);
    setExpires(exp);
  }, []);

  const forget = useCallback(() => {
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
    setName(null);
    setExpires(null);
  }, []);

  return { name, ready, save, forget };
}
