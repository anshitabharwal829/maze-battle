"use client";

import type { Brush } from "@/hooks/useGridEditor";
import { COLORS } from "@/lib/colors";

const BRUSHES: Array<{ id: Brush; label: string; color: string }> = [
  { id: "wall", label: "Wall", color: COLORS.wall },
  { id: "mud", label: "Mud (cost 5)", color: COLORS.mud },
  { id: "water", label: "Water (cost 10)", color: COLORS.water },
  { id: "erase", label: "Erase", color: COLORS.open },
  { id: "start", label: "Move start", color: COLORS.start },
  { id: "end", label: "Move exit", color: COLORS.end },
];

export function BrushPicker({ brush, onChange }: { brush: Brush; onChange: (b: Brush) => void }) {
  return (
    <div className="group" role="radiogroup" aria-label="Brush">
      <span className="group-label">Brush</span>
      {BRUSHES.map((b) => (
        <button
          key={b.id}
          role="radio"
          aria-checked={brush === b.id}
          className={brush === b.id ? "chip active" : "chip"}
          onClick={() => onChange(b.id)}
        >
          <i className="swatch" style={{ background: b.color }} />
          {b.label}
        </button>
      ))}
    </div>
  );
}