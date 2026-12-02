import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Maze Battle",
  description: "Watch BFS, DFS, Dijkstra and A* race through a maze you draw.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}