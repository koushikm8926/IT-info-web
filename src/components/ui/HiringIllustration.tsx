/** Magnifier over candidate cards, used in the staffing hero. Decorative only. */
export function HiringIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 520 420" fill="none" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id="hi-person" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#4f8df5" />
          <stop offset="1" stopColor="#1d56c5" />
        </linearGradient>
        <linearGradient id="hi-rim" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#2a5cc0" />
          <stop offset="1" stopColor="#0b1b4b" />
        </linearGradient>
        <linearGradient id="hi-card" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#fff" />
          <stop offset="1" stopColor="#e6f0ff" />
        </linearGradient>
        <filter id="hi-shadow" x="-30%" y="-30%" width="160%" height="170%">
          <feDropShadow dx="0" dy="10" stdDeviation="12" floodColor="#17439f" floodOpacity=".18" />
        </filter>
      </defs>

      <circle cx="260" cy="205" r="172" stroke="#2f6fe4" strokeWidth="2" strokeDasharray="7 9" opacity=".55" />

      {[20, 370].map((x) => (
        <g key={x} filter="url(#hi-shadow)">
          <rect x={x} y="125" width="130" height="150" rx="14" fill="url(#hi-card)" />
          <circle cx={x + 65} cy="172" r="19" fill="#6f9bdc" />
          <path d={`M${x + 30} 234c0-22 14-35 35-35s35 13 35 35z`} fill="#6f9bdc" />
          <rect x={x + 26} y="250" width="78" height="6" rx="3" fill="#b9d2f8" />
        </g>
      ))}

      <path d="M330 262l84 78" stroke="url(#hi-rim)" strokeWidth="30" strokeLinecap="round" />
      <circle cx="260" cy="180" r="98" fill="#fff" fillOpacity=".88" stroke="url(#hi-rim)" strokeWidth="17" />
      <circle cx="260" cy="150" r="29" fill="url(#hi-person)" />
      <path d="M205 240c0-35 22-54 55-54s55 19 55 54z" fill="url(#hi-person)" />

      <g filter="url(#hi-shadow)">
        <rect x="165" y="290" width="180" height="112" rx="14" fill="#fff" />
        {[310, 354].map((y) => (
          <g key={y}>
            <rect x="185" y={y} width="28" height="28" rx="6" fill="#dce9ff" />
            <path d={`M192 ${y + 14}l6 6 11-12`} stroke="#17439f" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="230" y={y + 4} width="88" height="6" rx="3" fill="#93b9fa" />
            <rect x="230" y={y + 18} width="58" height="6" rx="3" fill="#bcd4fd" />
          </g>
        ))}
      </g>
    </svg>
  );
}
