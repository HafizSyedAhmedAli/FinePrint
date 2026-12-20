import type { SVGProps } from 'react';

/** A document under a magnifier with a shield and a light ring. Decorative. */
export function AnalyzeIllustration(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 420 270" fill="none" aria-hidden="true" {...props}>
      <defs>
        <linearGradient id="ai-paper" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f3f7f6" />
          <stop offset="1" stopColor="#9fb4ff" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id="ai-lens" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3df5b5" />
          <stop offset="1" stopColor="#0a7d62" />
        </linearGradient>
        <linearGradient id="ai-shield" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2fe9a6" />
          <stop offset="1" stopColor="#087a55" />
        </linearGradient>
        <radialGradient id="ai-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#34f5b4" stopOpacity="0.35" />
          <stop offset="1" stopColor="#34f5b4" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="210" cy="140" rx="200" ry="120" fill="url(#ai-glow)" className="fp-pulse" />
      {[
        [40, 100, 14],
        [60, 140, 10],
        [340, 50, 12],
        [372, 78, 9],
        [330, 200, 12],
      ].map(([x, y, s]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={s} height={s} fill="#1c8f6c" opacity="0.75" />
      ))}

      <ellipse
        cx="205"
        cy="168"
        rx="190"
        ry="52"
        stroke="#34f5b4"
        strokeOpacity="0.4"
        strokeWidth="2"
        transform="rotate(-8 205 168)"
      />

      <g className="fp-float" style={{ '--r': '0deg' } as React.CSSProperties}>
        <g transform="rotate(-9 150 130)">
          <rect x="60" y="30" width="170" height="200" rx="10" fill="url(#ai-paper)" />
          <rect x="60" y="30" width="170" height="200" rx="10" stroke="#fff" strokeOpacity="0.6" />
          {[62, 82, 102, 122, 142, 162].map((y, i) => (
            <rect
              key={y}
              x="82"
              y={y}
              width={i === 5 ? 80 : 126}
              height="8"
              rx="4"
              fill="#52627f"
              fillOpacity="0.5"
            />
          ))}
        </g>

        {/* magnifier */}
        <path d="M268 158l52 46" stroke="#233a6b" strokeWidth="22" strokeLinecap="round" />
        <circle cx="236" cy="110" r="62" fill="#a9fff0" fillOpacity="0.28" />
        <circle cx="236" cy="110" r="62" stroke="url(#ai-lens)" strokeWidth="18" />
        <path
          d="M196 90a44 44 0 0 1 30-26"
          stroke="#fff"
          strokeOpacity="0.7"
          strokeWidth="6"
          strokeLinecap="round"
        />

        {/* shield */}
        <g transform="translate(70 130)">
          <path
            d="M55 0l52 18v50c0 32-24 54-52 66C27 122 3 100 3 68V18z"
            fill="url(#ai-shield)"
            stroke="#9bffd9"
            strokeOpacity="0.85"
            strokeWidth="3"
            transform="scale(0.78) translate(4 4)"
          />
          <path
            d="M34 66l16 16 32-34"
            stroke="#eafff6"
            strokeWidth="9"
            strokeLinecap="round"
            strokeLinejoin="round"
            transform="translate(-2 -2)"
          />
        </g>
      </g>

      <path
        d="M10 150 C 80 215, 300 220, 410 130"
        stroke="#34f5b4"
        strokeWidth="4"
        strokeLinecap="round"
        opacity="0.9"
      />
      <path
        d="M10 150 C 80 215, 300 220, 410 130"
        stroke="#34f5b4"
        strokeWidth="10"
        strokeLinecap="round"
        opacity="0.16"
      />
    </svg>
  );
}
