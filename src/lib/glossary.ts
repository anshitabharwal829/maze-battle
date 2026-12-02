export const GLOSSARY = {
  frontier: "Cells the algorithm has spotted but not looked at yet. It picks its next cell from here.",
  explored: "Cells the algorithm has already looked at. More explored cells means more work.",
  heuristic: "A quick guess of how far a cell is from the exit. A* and Greedy use it to head the right way.",
  cost: "How hard a path is to walk. Open ground costs 1, mud 5, water 10. Diagonal steps cost about 1.4× more.",
  optimal: "Guaranteed to find the cheapest possible path, not just any path.",
} as const;

export type GlossaryTerm = keyof typeof GLOSSARY;
