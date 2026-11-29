// Vector drawings: the no-WebGL stand-ins for the 3D objects, and small line icons.

export function ChairArt() {
  return (
    <svg viewBox="0 0 220 300" width="220" height="300">
      <defs>
        <linearGradient id="ca-leather" x1="0" x2="1">
          <stop offset="0" stopColor="#2a140c" />
          <stop offset="0.45" stopColor="#5a2e1c" />
          <stop offset="1" stopColor="#24110a" />
        </linearGradient>
        <linearGradient id="ca-chrome" x1="0" x2="1">
          <stop offset="0" stopColor="#7d766d" />
          <stop offset="0.5" stopColor="#f1ebe2" />
          <stop offset="1" stopColor="#6f685f" />
        </linearGradient>
        <linearGradient id="ca-wood" x1="0" x2="1">
          <stop offset="0" stopColor="#3b2112" />
          <stop offset="0.5" stopColor="#6d4227" />
          <stop offset="1" stopColor="#3b2112" />
        </linearGradient>
      </defs>
      <ellipse cx="110" cy="288" rx="78" ry="9" fill="#000" opacity="0.5" />
      <rect x="40" y="272" width="140" height="12" rx="6" fill="url(#ca-chrome)" />
      <rect x="98" y="214" width="24" height="60" fill="url(#ca-chrome)" />
      <rect x="62" y="12" width="96" height="30" rx="14" fill="url(#ca-leather)" />
      <rect x="106" y="40" width="8" height="18" fill="url(#ca-chrome)" />
      <rect x="50" y="56" width="120" height="122" rx="20" fill="url(#ca-leather)" />
      {[[80, 86], [110, 86], [140, 86], [95, 118], [125, 118], [80, 150], [110, 150], [140, 150]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="2.5" fill="#1a0b06" />
      ))}
      <rect x="40" y="168" width="140" height="34" rx="14" fill="url(#ca-leather)" />
      <rect x="26" y="150" width="30" height="10" rx="5" fill="url(#ca-wood)" />
      <rect x="164" y="150" width="30" height="10" rx="5" fill="url(#ca-wood)" />
      <rect x="34" y="158" width="8" height="40" fill="url(#ca-chrome)" />
      <rect x="178" y="158" width="8" height="40" fill="url(#ca-chrome)" />
      <rect x="48" y="202" width="124" height="10" rx="4" fill="url(#ca-chrome)" />
      <path d="M78 212 L66 252 H154 L142 212" fill="none" stroke="url(#ca-chrome)" strokeWidth="5" />
      <rect x="58" y="250" width="104" height="7" rx="3" fill="url(#ca-chrome)" />
    </svg>
  );
}

export function CupArt() {
  return (
    <svg viewBox="0 0 260 220" width="260" height="220">
      <defs>
        <linearGradient id="cu-glaze" x1="0" x2="1">
          <stop offset="0" stopColor="#bfb3a1" />
          <stop offset="0.4" stopColor="#f6eee2" />
          <stop offset="1" stopColor="#b3a693" />
        </linearGradient>
        <radialGradient id="cu-crema">
          <stop offset="0" stopColor="#c88d55" />
          <stop offset="0.8" stopColor="#7a4424" />
          <stop offset="1" stopColor="#4e2814" />
        </radialGradient>
      </defs>
      <ellipse cx="130" cy="196" rx="118" ry="18" fill="#2b1910" />
      <ellipse cx="130" cy="192" rx="104" ry="12" fill="#3b241a" />
      <path d="M196 92 C236 92 236 150 186 150" fill="none" stroke="url(#cu-glaze)" strokeWidth="11" strokeLinecap="round" />
      <path d="M58 70 L74 176 Q130 196 186 176 L202 70 Z" fill="url(#cu-glaze)" />
      <ellipse cx="130" cy="70" rx="72" ry="16" fill="#e8dccb" />
      <ellipse cx="130" cy="72" rx="64" ry="12" fill="url(#cu-crema)" />
      <g fill="none" stroke="#f1e4d2" strokeWidth="3" strokeLinecap="round" opacity="0.35" className="cup-steam">
        <path d="M108 52 C98 34 118 26 108 6" />
        <path d="M132 50 C122 30 142 22 132 0" />
        <path d="M156 52 C146 34 166 26 156 8" />
      </g>
    </svg>
  );
}

const ICONS = {
  scissors: (
    <>
      <circle cx="6" cy="18" r="3" />
      <circle cx="6" cy="6" r="3" />
      <path d="M8.5 7.5 20 18M8.5 16.5 20 6" />
    </>
  ),
  razor: <path d="M3 15 14 4l3 3-8 8H3zM14 10l7 7-2 2-6-6" />,
  comb: <path d="M3 9h18v3H3zM5 12v6M8 12v6M11 12v6M14 12v6M17 12v6M20 12v4" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </>
  ),
  phone: <path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z" />,
  arrow: <path d="M4 12h15M13 6l6 6-6 6" />,
  back: <path d="M20 12H5M11 6l-6 6 6 6" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  check: <path d="M4 12.5 9.5 18 20 6.5" />,
  cup: (
    <>
      <path d="M4 8h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6z" />
      <path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H16M8 2.5c-.8 1 .8 2-.1 3M12 2.5c-.8 1 .8 2-.1 3" />
    </>
  ),
  bag: (
    <>
      <path d="M5 8h14l-1 12H6z" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </>
  ),
  rotateL: <path d="M4 4v6h6M5.5 15a7 7 0 1 0 1.6-7.4L4 10" />,
  rotateR: <path d="M20 4v6h-6M18.5 15a7 7 0 1 1-1.6-7.4L20 10" />,
  star: <path d="m12 3 2.7 5.6 6.1.8-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1-4.4-4.3 6.1-.8z" />,
};

export function Icon({ name, size = 18, className }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}
