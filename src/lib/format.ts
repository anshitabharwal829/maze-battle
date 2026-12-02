/** Show costs without float noise: 44, 6.5, 5.66 -> "44", "6.5", "5.7". */
export function formatCost(cost: number): string {
  if (!Number.isFinite(cost)) return "none";
  return String(Number(cost.toFixed(1)));
}