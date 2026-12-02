import { AlgorithmName, Grid } from "@/core/types";
import { solve } from "@/engine/runner";
import { cloneGrid } from "@/core/grid";
import { formatCost } from "@/lib/format";

export type PresetId = "open" | "sample" | "muddy" | "trap";

export interface Challenge {
  id: string;
  title: string;
  goal: string;
  hint: string;
  preset: PresetId;
  racers: AlgorithmName[];
  evaluate: (grid: Grid) => { passed: boolean; detail: string };
}

const run = (name: AlgorithmName, grid: Grid) => solve(name, cloneGrid(grid));

export const CHALLENGES: Challenge[] = [
  {
    id: "funnel",
    title: "Funnel BFS",
    goal: "Make BFS reach the exit while exploring fewer than 60 cells.",
    hint: "BFS spreads out in every direction. Draw walls so the only way forward is a narrow corridor.",
    preset: "open",
    racers: ["bfs"],
    evaluate: (g) => {
      const r = run("bfs", g);
      if (!r.found) return { passed: false, detail: "BFS can't reach the exit. Leave a way through." };
      return { passed: r.explored < 60, detail: `BFS explored ${r.explored} cells (it needs fewer than 60).` };
    },
  },
  {
    id: "costs",
    title: "Same steps, different cost",
    goal: "Build a maze where BFS finds a more expensive path than Dijkstra.",
    hint: "BFS ignores terrain. Paint a band of mud across the field and leave a gap to go around it.",
    preset: "open",
    racers: ["bfs", "dijkstra"],
    evaluate: (g) => {
      const b = run("bfs", g);
      const d = run("dijkstra", g);
      if (!b.found || !d.found) return { passed: false, detail: "Both need a path to the exit." };
      return {
        passed: b.cost > d.cost + 1e-9,
        detail: `BFS path cost ${formatCost(b.cost)}, Dijkstra path cost ${formatCost(d.cost)}.`,
      };
    },
  },
  {
    id: "fool-greedy",
    title: "Fool Greedy",
    goal: "Make Greedy's path cost at least 5 more than A*'s.",
    hint: "Greedy only follows its guess. Put mud directly between the start and the exit, with a clear way round.",
    preset: "open",
    racers: ["greedy", "astar"],
    evaluate: (g) => {
      const gr = run("greedy", g);
      const a = run("astar", g);
      if (!gr.found || !a.found) return { passed: false, detail: "Both need a path to the exit." };
      const diff = gr.cost - a.cost;
      return {
        passed: diff >= 5,
        detail: `Greedy cost ${formatCost(gr.cost)}, A* cost ${formatCost(a.cost)} (difference ${formatCost(diff)}, need 5).`,
      };
    },
  },
  {
    id: "dfs-beats-astar",
    title: "DFS beats A*",
    goal: "Build a maze where DFS explores fewer cells than A*.",
    hint: "A* is drawn toward the exit. Build a long wall in front of the exit with the only gap at the very bottom, so A* piles up against the wall while DFS happens to slip round it.",
    preset: "open",
    racers: ["dfs", "astar"],
    evaluate: (g) => {
      const d = run("dfs", g);
      const a = run("astar", g);
      if (!d.found || !a.found) return { passed: false, detail: "Both need a path to the exit." };
      return { passed: d.explored < a.explored, detail: `DFS explored ${d.explored} cells, A* explored ${a.explored}.` };
    },
  },
  {
    id: "trap",
    title: "Trap A*",
    goal: "Make A* explore at least 200 cells and still reach the exit.",
    hint: "A* is lured toward the exit. Wall the exit in so the only gap is far away. Or press 'A* trap' to see one.",
    preset: "open",
    racers: ["astar", "bfs"],
    evaluate: (g) => {
      const a = run("astar", g);
      if (!a.found) return { passed: false, detail: "A* can't reach the exit. Leave a way through." };
      return { passed: a.explored >= 200, detail: `A* explored ${a.explored} cells (it needs at least 200).` };
    },
  },
];
