import { COLORS, heatColor } from "@/lib/colors";
import { Term } from "@/components/ui/Term";

const ITEMS = [
  { label: "Start", color: COLORS.start },
  { label: "Exit", color: COLORS.end },
  { label: "Explored", color: COLORS.visited, term: "explored" as const },
  { label: "Frontier", color: COLORS.frontier, term: "frontier" as const },
  { label: "Path found", color: COLORS.path },
];

export function Legend({ heatmap = false }: { heatmap?: boolean }) {
  return (
    <ul className="legend" aria-label="Colour legend">
      {ITEMS.filter((item) => !(heatmap && item.label === "Explored")).map((item) => (
        <li key={item.label}>
          <i className="swatch" style={{ background: item.color }} />
          {item.term ? <Term term={item.term}>{item.label}</Term> : item.label}
        </li>
      ))}
      {heatmap && (
        <li>
          Explored
          <i
            className="heat-bar"
            style={{
              background: `linear-gradient(90deg, ${heatColor(0)}, ${heatColor(0.5)}, ${heatColor(1)})`,
            }}
          />
          <span>early → late</span>
        </li>
      )}
    </ul>
  );
}
