"use client";

import { useEffect, useRef, useState } from "react";

const PALETTE = ["#E24B4A", "#EF9F27", "#FFD84D", "#1D9E75", "#378ADD", "#7F77DD", "#F06FB0"];
const DURATION_MS = 3000;

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

/** Firecracker bursts over the whole screen for 3 seconds, then it removes itself. */
export function Firecrackers() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDone(true);
      return;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const sparks: Spark[] = [];
    const burst = () => {
      const cx = canvas.width * (0.15 + Math.random() * 0.7);
      const cy = canvas.height * (0.15 + Math.random() * 0.5);
      const color = PALETTE[Math.floor(Math.random() * PALETTE.length)];
      for (let i = 0; i < 46; i++) {
        const a = (i / 46) * Math.PI * 2;
        const v = 2 + Math.random() * 4;
        sparks.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, color });
      }
    };

    const start = performance.now();
    let last = 0;
    let raf = 0;
    const tick = (now: number) => {
      const t = now - start;
      if (t > DURATION_MS) {
        setDone(true);
        return;
      }
      if (t < DURATION_MS - 800 && now - last > 280) {
        burst();
        last = now;
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const s of sparks) {
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.07;
        s.vx *= 0.985;
        s.life -= 0.014;
        if (s.life <= 0) continue;
        ctx.globalAlpha = s.life;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  if (done) return null;
  return <canvas ref={ref} className="firecrackers" aria-hidden="true" />;
}
