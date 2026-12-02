/** The Maze Battle logo. Same artwork as app/icon.svg (the browser-tab icon). */
export function Logo({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Maze Battle logo" className="logo">
      <defs>
        <linearGradient id="logo-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4b43c4" />
          <stop offset="1" stopColor="#1d9e75" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill="url(#logo-g)" />
      <path
        d="M14 50V14h36v30H30V28h10M22 50V22h20"
        fill="none"
        stroke="#fff"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="50" cy="50" r="5" fill="#ef9f27" />
    </svg>
  );
}
