import { Grid } from "@/core/types";

const MAX_SIDE = 64;

/** Pack a grid into a short URL-safe string: size, start, exit, then 2 bits per cell. */
export function encodeGrid(grid: Grid): string {
  const { width, height, start, end, cells } = grid;
  const bytes: number[] = [width, height, start >> 8, start & 255, end >> 8, end & 255];
  for (let i = 0; i < cells.length; i += 4) {
    let b = 0;
    for (let k = 0; k < 4; k++) b |= (cells[i + k] ?? 0) << (k * 2);
    bytes.push(b);
  }
  const binary = String.fromCharCode(...bytes);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Reverse of encodeGrid. Returns null for anything malformed. */
export function decodeGrid(code: string): Grid | null {
  try {
    const b64 = code.replace(/-/g, "+").replace(/_/g, "/");
    const binary = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const [width, height] = bytes;
    if (!width || !height || width > MAX_SIDE || height > MAX_SIDE) return null;
    const size = width * height;
    if (bytes.length !== 6 + Math.ceil(size / 4)) return null;
    const start = (bytes[2] << 8) | bytes[3];
    const end = (bytes[4] << 8) | bytes[5];
    if (start >= size || end >= size || start === end) return null;
    const cells = new Uint8Array(size);
    for (let i = 0; i < size; i++) cells[i] = (bytes[6 + (i >> 2)] >> ((i & 3) * 2)) & 3;
    if (cells[start] === 1 || cells[end] === 1) return null;
    return { width, height, cells, start, end };
  } catch {
    return null;
  }
}
