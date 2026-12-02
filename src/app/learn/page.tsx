import Link from "next/link";

export default function Learn() {
  return (
    <main className="page">
      <h1>How the algorithms differ</h1>
      <ul>
        <li><strong>BFS</strong>: fewest steps, ignores terrain cost.</li>
        <li><strong>DFS</strong>: finds some path fast, rarely the shortest.</li>
        <li><strong>Dijkstra</strong>: cheapest path, explores in every direction.</li>
        <li><strong>A*</strong>: cheapest path, guided toward the exit by a heuristic.</li>
        <li><strong>Greedy</strong>: chases the exit, fast but not always optimal.</li>
      </ul>
      <p><Link href="/">Back to the race</Link></p>
    </main>
  );
}
