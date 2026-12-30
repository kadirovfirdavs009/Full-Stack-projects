interface SeniorForgeIconProps {
  size?: number;
  className?: string;
}

export function SeniorForgeIcon({ size = 32, className = '' }: SeniorForgeIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label="ITGuide"
    >
      <defs>
        <linearGradient id="sfBg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1b1511" />
          <stop offset="55%" stopColor="#100d0b" />
          <stop offset="100%" stopColor="#21140c" />
        </linearGradient>
        <radialGradient id="sfGlow" cx="50%" cy="48%" r="46%">
          <stop offset="0%" stopColor="#f97316" stopOpacity="0.34" />
          <stop offset="65%" stopColor="#ea580c" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#0c0a09" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sfCream" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fbf3e6" />
          <stop offset="100%" stopColor="#e5d5bf" />
        </linearGradient>
        <linearGradient id="sfBase" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#f4e7d4" />
          <stop offset="65%" stopColor="#dac6aa" />
          <stop offset="100%" stopColor="#bfa686" />
        </linearGradient>
        <linearGradient id="sfScreen" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#151311" />
          <stop offset="100%" stopColor="#0d0b0a" />
        </linearGradient>
        <linearGradient id="sfOrange" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fb923c" />
          <stop offset="100%" stopColor="#ea580c" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="512" height="512" rx="112" fill="url(#sfBg)" />
      <rect x="8" y="8" width="496" height="496" rx="104" fill="none" stroke="#3b2b20" strokeWidth="4" />
      <circle cx="256" cy="248" r="220" fill="url(#sfGlow)" />

      <ellipse cx="256" cy="396" rx="178" ry="18" fill="#000000" opacity="0.55" />
      <rect x="92" y="122" width="328" height="226" rx="22" fill="url(#sfCream)" stroke="#cbb599" strokeWidth="3" />
      <circle cx="256" cy="139" r="4" fill="#8c7a66" />
      <rect x="114" y="154" width="284" height="174" rx="10" fill="url(#sfScreen)" stroke="#2d2620" strokeWidth="2" />

      <g opacity="0.5" strokeLinecap="round">
        <rect x="134" y="176" width="52" height="8" rx="4" fill="#f97316" />
        <rect x="196" y="176" width="84" height="8" rx="4" fill="#38bdf8" />
        <rect x="290" y="176" width="42" height="8" rx="4" fill="#fbbf24" />
        <rect x="150" y="198" width="76" height="8" rx="4" fill="#34d399" />
        <rect x="236" y="198" width="110" height="8" rx="4" fill="#a78bfa" />
        <rect x="150" y="220" width="46" height="8" rx="4" fill="#fb7185" />
        <rect x="206" y="220" width="96" height="8" rx="4" fill="#38bdf8" />
        <rect x="312" y="220" width="58" height="8" rx="4" fill="#fbbf24" />
        <rect x="166" y="242" width="102" height="8" rx="4" fill="#f59e0b" />
        <rect x="278" y="242" width="68" height="8" rx="4" fill="#34d399" />
        <rect x="150" y="264" width="64" height="8" rx="4" fill="#a78bfa" />
        <rect x="224" y="264" width="88" height="8" rx="4" fill="#f97316" />
        <rect x="322" y="264" width="44" height="8" rx="4" fill="#38bdf8" />
        <rect x="134" y="286" width="58" height="8" rx="4" fill="#fb7185" />
        <rect x="202" y="286" width="122" height="8" rx="4" fill="#34d399" />
        <rect x="134" y="308" width="40" height="8" rx="4" fill="#fbbf24" />
        <rect x="184" y="308" width="76" height="8" rx="4" fill="#38bdf8" />
      </g>

      <ellipse cx="256" cy="242" rx="92" ry="56" fill="#0d0b0a" opacity="0.68" />
      <g fill="none" stroke="url(#sfOrange)" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="212,210 176,242 212,274" />
        <line x1="270" y1="196" x2="242" y2="288" />
        <polyline points="300,210 336,242 300,274" />
      </g>
      <g fill="none" stroke="#fed7aa" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" opacity="0.5">
        <polyline points="210,212 179,242" />
        <line x1="268" y1="199" x2="255" y2="240" />
        <polyline points="302,212 333,242" />
      </g>

      <path d="M54 348 L458 348 L442 380 Q436 390 422 390 L90 390 Q76 390 70 380 Z" fill="url(#sfBase)" stroke="#b39a79" strokeWidth="3" />
      <rect x="92" y="346" width="328" height="4" fill="#a88f6e" opacity="0.65" />
      <path d="M214 348 L298 348 L292 361 Q289 366 282 366 L230 366 Q223 366 220 361 Z" fill="#a88f6e" />
    </svg>
  );
}
