"use client";

import { useState } from "react";

/** Full-screen prompt shown until the player enters a name. */
export function NameGate({ onSubmit }: { onSubmit: (name: string) => void }) {
  const [value, setValue] = useState("");

  return (
    <div className="gate" role="dialog" aria-modal="true" aria-labelledby="gate-title">
      <form
        className="gate-card"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit(value);
        }}
      >
        <h2 id="gate-title">Welcome to Maze Battle</h2>
        <p>Enter your name to play or watch. It is remembered for 12 hours.</p>
        <input
          autoFocus
          value={value}
          maxLength={20}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Your name"
          aria-label="Your name"
        />
        <button type="submit" disabled={!value.trim()}>
          Let&apos;s go
        </button>
      </form>
    </div>
  );
}
