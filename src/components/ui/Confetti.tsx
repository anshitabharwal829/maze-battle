"use client";

import { useEffect, useRef } from "react";

const PALETTE = ["#E24B4A", "#EF9F27", "#1D9E75", "#378ADD", "#7F77DD", "#F06FB0", "#1FA8B8"];

interface Piece {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  color: string;
}

/** Party confetti falling behind the page. Skipped when the user prefers reduced motion. */
export function Confetti() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const make = (fromTop: boolean): Piece => ({
      x: Math.random() * canvas.width,
      y: fromTop ? -20 : Math.random() * canvas.height,
      w: 6 + Math.random() * 6,
      h: 10 + Math.random() * 8,
      vx: (Math.random() - 0.5) * 1.2,
      vy: 1.2 + Math.random() * 2.2,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.2,
      color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
    });
    const pieces = Array.from({ length: 90 }, () => make(false));

    let raf = 0;
    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < pieces.length; i++) {
        const p = pieces[i];
        p.x += p.vx + Math.sin(p.y / 40) * 0.5;
        p.y += p.vy;
        p.rot += p.vr;
        if (p.y > canvas.height + 20) pieces[i] = make(true);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={ref} className="confetti" aria-hidden="true" />;
}
