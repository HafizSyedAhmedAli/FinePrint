import type { SVGProps } from 'react';

/** A contract wrapped by a glowing shield and two light rings. Decorative. */
export function ContractIllustration(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 520 280" fill="none" aria-hidden="true" {...props}>
      <defs>
        <linearGradient id="ci-paper" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f3f7f6" />
          <stop offset="1" stopColor="#9fb1ff" stopOpacity="0.85" />
        </linearGradient>
        <linearGradient id="ci-shield" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2fe9a6" />
          <stop offset="1" stopColor="#087a55" />
        </linearGradient>
        <radialGradient id="ci-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#34f5b4" stopOpacity="0.35" />
          <stop offset="1" stopColor="#34f5b4" stopOpacity="0" />
        </radialGradient>
        <pattern id="ci-dots" width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.2" fill="#34f5b4" fillOpacity="0.45" />
        </pattern>
      </defs>

      <rect x="0" y="40" width="90" height="80" fill="url(#ci-dots)" opacity="0.6" />
      <rect x="400" y="170" width="90" height="80" fill="url(#ci-dots)" opacity="0.6" />
      <ellipse cx="240" cy="150" rx="230" ry="110" fill="url(#ci-glow)" className="fp-pulse" />

      {/* back half of the ring */}
      <ellipse
        cx="230"
        cy="168"
        rx="215"
        ry="52"
        stroke="#34f5b4"
        strokeOpacity="0.35"
        strokeWidth="2"
        transform="rotate(-8 230 168)"
      />

      <g className="fp-float" style={{ '--r': '0deg' } as React.CSSProperties}>
        <g transform="rotate(-14 170 130)">
          <rect x="70" y="40" width="190" height="200" rx="10" fill="url(#ci-paper)" />
          <rect x="70" y="40" width="190" height="200" rx="10" stroke="#fff" strokeOpacity="0.6" />
          <text
            x="165"
            y="86"
            textAnchor="middle"
            fontSize="17"
            fontWeight="800"
            letterSpacing="1.5"
            fill="#3d4f7a"
            fontFamily="system-ui, sans-serif"
          >
            CONTRACT
          </text>
          {[108, 128, 148, 168, 188].map((y, i) => (
            <rect
              key={y}
              x="96"
              y={y}
              width={i === 4 ? 70 : 138}
              height="8"
              rx="4"
              fill="#52627f"
              fillOpacity="0.6"
            />
          ))}
        </g>
        <path
          d="M262 112l78 28v66c0 40-34 70-78 88-44-18-78-48-78-88v-66z"
          transform="translate(40 -26) scale(0.92)"
          fill="url(#ci-shield)"
          stroke="#9bffd9"
          strokeOpacity="0.85"
          strokeWidth="3"
        />
        <path
          d="M268 190l24 24 46-50"
          stroke="#eafff6"
          strokeWidth="12"
          strokeLinecap="round"
          strokeLinejoin="round"
          transform="translate(-6 -4)"
        />
      </g>

      {/* front half of the ring, brighter, drawn over the paper */}
      <path
        d="M20 190 C 120 250, 380 240, 480 160"
        stroke="#34f5b4"
        strokeWidth="4"
        strokeLinecap="round"
        opacity="0.9"
      />
      <path
        d="M20 190 C 120 250, 380 240, 480 160"
        stroke="#34f5b4"
        strokeWidth="10"
        strokeLinecap="round"
        opacity="0.18"
      />
    </svg>
  );
}
