import type { SVGProps } from 'react';

type P = SVGProps<SVGSVGElement>;

/** Faint green light streaks behind the page, like the ribbons in the mockup. */
export function Backdrop() {
  return (
    <div className="fp-backdrop" aria-hidden="true">
      <svg
        className="absolute top-0 right-0 h-[900px] w-[1100px] max-w-none opacity-80"
        viewBox="0 0 1100 900"
        fill="none"
      >
        <defs>
          <linearGradient id="bk1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#34f5b4" stopOpacity="0" />
            <stop offset="0.5" stopColor="#34f5b4" stopOpacity="0.55" />
            <stop offset="1" stopColor="#34f5b4" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path
            key={i}
            d={`M ${380 + i * 26} 40 C ${560 + i * 40} 230, ${300 + i * 55} 420, ${640 + i * 30} 640 S ${900 + i * 20} 800, 1100 ${700 + i * 14}`}
            stroke="url(#bk1)"
            strokeWidth="1.2"
            opacity={0.9 - i * 0.12}
          />
        ))}
      </svg>
      <svg
        className="absolute top-[34rem] -left-40 h-[500px] w-[800px] max-w-none opacity-60"
        viewBox="0 0 800 500"
        fill="none"
      >
        <defs>
          <linearGradient id="bk2" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#34f5b4" stopOpacity="0" />
            <stop offset="0.6" stopColor="#34f5b4" stopOpacity="0.5" />
            <stop offset="1" stopColor="#34f5b4" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3].map((i) => (
          <path
            key={i}
            d={`M 0 ${120 + i * 30} C 220 ${40 + i * 40}, 420 ${300 + i * 20}, 800 ${200 + i * 36}`}
            stroke="url(#bk2)"
            strokeWidth="1.2"
          />
        ))}
      </svg>
      <svg
        className="absolute right-0 bottom-[22rem] h-[460px] w-[700px] max-w-none opacity-50"
        viewBox="0 0 700 460"
        fill="none"
      >
        {[0, 1, 2, 3].map((i) => (
          <path
            key={i}
            d={`M 700 ${60 + i * 26} C 520 ${20 + i * 30}, 300 ${360 - i * 16}, 0 ${300 + i * 30}`}
            stroke="#34f5b4"
            strokeOpacity={0.35 - i * 0.06}
            strokeWidth="1.2"
          />
        ))}
      </svg>
    </div>
  );
}

/** Tilted paper floating above the hero card. */
export function FloatingDoc(props: P) {
  return (
    <svg viewBox="0 0 240 200" fill="none" {...props}>
      <defs>
        <linearGradient id="fd" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f4f7f6" />
          <stop offset="1" stopColor="#9db0aa" />
        </linearGradient>
      </defs>
      <rect x="20" y="20" width="190" height="170" rx="14" fill="url(#fd)" />
      <rect x="20" y="20" width="190" height="170" rx="14" stroke="#fff" strokeOpacity="0.5" />
      {[52, 78, 104, 130].map((y, i) => (
        <rect
          key={y}
          x="46"
          y={y}
          width={i === 3 ? 90 : 138}
          height="9"
          rx="4.5"
          fill="#6f817b"
          fillOpacity="0.55"
        />
      ))}
    </svg>
  );
}

/** Stack of papers with a glowing shield, for the bilingual section. */
export function DocShield(props: P) {
  return (
    <svg viewBox="0 0 280 240" fill="none" overflow="visible" {...props}>
      <defs>
        <linearGradient id="ds-paper" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f2f6f5" />
          <stop offset="1" stopColor="#a9bbb5" />
        </linearGradient>
        <linearGradient id="ds-shield" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2fe9a6" />
          <stop offset="1" stopColor="#0a7d58" />
        </linearGradient>
        <radialGradient id="ds-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#34f5b4" stopOpacity="0.55" />
          <stop offset="1" stopColor="#34f5b4" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="150" cy="140" rx="110" ry="84" fill="url(#ds-glow)" className="fp-pulse" />
      <g transform="rotate(-8 90 120)">
        <rect x="40" y="30" width="120" height="150" rx="10" fill="url(#ds-paper)" />
        {[56, 76, 96].map((y) => (
          <rect
            key={y}
            x="58"
            y={y}
            width="84"
            height="8"
            rx="4"
            fill="#6f817b"
            fillOpacity="0.5"
          />
        ))}
      </g>
      <g transform="rotate(5 130 120)">
        <rect x="80" y="44" width="120" height="150" rx="10" fill="url(#ds-paper)" />
        {[70, 90, 110].map((y) => (
          <rect
            key={y}
            x="98"
            y={y}
            width="84"
            height="8"
            rx="4"
            fill="#6f817b"
            fillOpacity="0.5"
          />
        ))}
      </g>
      <path
        d="M185 100l50 18v42c0 30-22 52-50 64-28-12-50-34-50-64v-42z"
        fill="url(#ds-shield)"
        stroke="#9bffd9"
        strokeOpacity="0.8"
        strokeWidth="2"
      />
      <path
        d="M162 158l17 17 32-34"
        stroke="#eafff6"
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <g className="fp-orbit" style={{ transformBox: 'fill-box' }}>
        <ellipse
          cx="160"
          cy="150"
          rx="128"
          ry="34"
          stroke="#34f5b4"
          strokeOpacity="0.55"
          strokeWidth="2"
          transform="rotate(-18 160 150)"
        />
      </g>
    </svg>
  );
}

/** Large outlined shield for the facts strip. */
export function BigShield(props: P) {
  return (
    <svg viewBox="0 0 200 220" fill="none" {...props}>
      <defs>
        <radialGradient id="bs-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#34f5b4" stopOpacity="0.4" />
          <stop offset="1" stopColor="#34f5b4" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="bs-line" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6dffd0" />
          <stop offset="1" stopColor="#0fbf86" />
        </linearGradient>
      </defs>
      <circle cx="100" cy="112" r="96" fill="url(#bs-glow)" className="fp-pulse" />
      <path
        d="M100 22l66 24v52c0 46-28 78-66 98-38-20-66-52-66-98V46z"
        fill="#04251d"
        fillOpacity="0.7"
        stroke="url(#bs-line)"
        strokeWidth="7"
        strokeLinejoin="round"
      />
      <path
        d="M100 40l50 18v42c0 36-21 62-50 78-29-16-50-42-50-78V58z"
        stroke="#34f5b4"
        strokeOpacity="0.4"
        strokeWidth="2"
      />
      <path
        d="M72 114l20 20 38-42"
        stroke="url(#bs-line)"
        strokeWidth="12"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Stack of books with a question bubble, for the FAQ. */
export function BooksBubble(props: P) {
  return (
    <svg viewBox="0 0 260 260" fill="none" {...props}>
      <defs>
        <linearGradient id="bb-g1" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#1fb97f" />
          <stop offset="1" stopColor="#0c7a54" />
        </linearGradient>
        <linearGradient id="bb-g2" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#4f6f66" />
          <stop offset="1" stopColor="#2c4a41" />
        </linearGradient>
        <linearGradient id="bb-bub" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7ff7cf" />
          <stop offset="1" stopColor="#20c58c" />
        </linearGradient>
      </defs>
      <ellipse cx="130" cy="236" rx="100" ry="14" fill="#34f5b4" fillOpacity="0.18" />
      <g>
        <path d="M30 200l110-26 90 22v26l-90 20-110-22z" fill="url(#bb-g1)" />
        <path d="M30 200l110 22 90-20" stroke="#bfffe6" strokeOpacity="0.5" />
        <path d="M40 168l100-22 80 20v22l-80 18-100-20z" fill="url(#bb-g2)" />
        <path d="M52 140l88-20 66 18v22l-66 16-88-18z" fill="url(#bb-g1)" />
        <path d="M52 140l88 18 66-16" stroke="#bfffe6" strokeOpacity="0.5" />
      </g>
      <g className="fp-float" style={{ '--r': '0deg' } as React.CSSProperties}>
        <path
          d="M100 18h70a28 28 0 0 1 28 28v10a28 28 0 0 1-28 28h-34l-22 20 2-20h-16a28 28 0 0 1-28-28V46a28 28 0 0 1 28-28z"
          fill="url(#bb-bub)"
        />
        <text
          x="134"
          y="68"
          textAnchor="middle"
          fontSize="52"
          fontWeight="700"
          fill="#04251d"
          fontFamily="system-ui, sans-serif"
        >
          ?
        </text>
      </g>
    </svg>
  );
}

export function Rocket(props: P) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path
        d="M72 18c18 4 28 14 30 30 0 14-10 28-26 38L54 64 36 46C46 30 58 20 72 18z"
        fill="#fff"
        fillOpacity="0.12"
      />
      <circle cx="74" cy="44" r="7" />
      <path d="M36 46l-14 3 10-14 14-2M54 64l-3 14 14-10 2-14M30 78c-8 2-14 10-14 24 14 0 22-6 24-14M24 96l-6 6" />
      <path d="M92 20l8-6M104 34l8-2M80 8l2-8" strokeOpacity="0.6" />
    </svg>
  );
}
