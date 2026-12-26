'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Logo } from './logo';

type Variant = 'screen' | 'overlay' | 'inline';

type Props = {
  /** What is happening, in a few words. Shown under "Loading…". */
  message: string;
  /**
   * "screen" fills the page, for a whole page that is not ready. "overlay" covers the page that is
   * already there, for a task in progress. "inline" sits inside a layout, for one panel.
   */
  variant?: Variant;
  /** Show nothing for this long first, so a quick wait does not flash a loading screen. */
  delayMs?: number;
};

/** A document under a shield, ringed by light. */
function Mark({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 400 250" fill="none" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id="ls-stroke" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7dffd6" />
          <stop offset="1" stopColor="#14d393" />
        </linearGradient>
        <radialGradient id="ls-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#34f5b4" stopOpacity="0.35" />
          <stop offset="1" stopColor="#34f5b4" stopOpacity="0" />
        </radialGradient>
        <filter id="ls-blur" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>
      <ellipse cx="200" cy="130" rx="190" ry="110" fill="url(#ls-glow)" className="fp-pulse" />
      <g className="fp-orbit" style={{ transformBox: 'fill-box' }}>
        <ellipse
          cx="200"
          cy="132"
          rx="165"
          ry="50"
          stroke="#34f5b4"
          strokeOpacity="0.55"
          strokeWidth="2.5"
          transform="rotate(-20 200 132)"
        />
      </g>
      <g className="fp-float" style={{ '--r': '0deg' } as React.CSSProperties}>
        <g filter="url(#ls-blur)" opacity="0.55">
          <path
            d="M120 30h78l40 40v110a14 14 0 0 1-14 14H120a14 14 0 0 1-14-14V44a14 14 0 0 1 14-14z"
            stroke="#34f5b4"
            strokeWidth="10"
          />
        </g>
        <path
          d="M120 30h78l40 40v110a14 14 0 0 1-14 14H120a14 14 0 0 1-14-14V44a14 14 0 0 1 14-14z"
          fill="#052b21"
          stroke="url(#ls-stroke)"
          strokeWidth="10"
          strokeLinejoin="round"
        />
        <path
          d="M198 30v30a10 10 0 0 0 10 10h30"
          stroke="url(#ls-stroke)"
          strokeWidth="9"
          strokeLinejoin="round"
        />
        {[72, 98, 124, 150].map((y, i) => (
          <rect
            key={y}
            x="132"
            y={y}
            width={i === 0 ? 40 : i === 3 ? 44 : 70}
            height="9"
            rx="4.5"
            fill="url(#ls-stroke)"
          />
        ))}
        <path
          d="M240 110l44 17v38c0 28-20 46-44 56-24-10-44-28-44-56v-38z"
          fill="#052b21"
          stroke="url(#ls-stroke)"
          strokeWidth="9"
          strokeLinejoin="round"
        />
        <path
          d="M222 166l15 15 30-32"
          stroke="url(#ls-stroke)"
          strokeWidth="9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

/** Waves, dots and a faint grid behind the full-page version. */
function Backdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <svg
        className="absolute inset-0 size-full"
        viewBox="0 0 1672 941"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <defs>
          <linearGradient id="lb-fill" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#10b981" stopOpacity="0.28" />
            <stop offset="1" stopColor="#10b981" stopOpacity="0" />
          </linearGradient>
          <pattern id="lb-dots" width="26" height="26" patternUnits="userSpaceOnUse">
            <rect width="6" height="6" rx="1" fill="#34f5b4" fillOpacity="0.4" />
          </pattern>
          <pattern id="lb-grid" width="64" height="64" patternUnits="userSpaceOnUse">
            <path d="M64 0H0V64" stroke="#34f5b4" strokeOpacity="0.06" />
          </pattern>
        </defs>
        <rect width="1672" height="941" fill="url(#lb-grid)" />
        <path d="M0 0H820C640 20 560 90 440 102C260 120 170 280 0 286Z" fill="url(#lb-fill)" />
        <path
          d="M0 286C170 280 260 120 440 102C560 90 640 20 820 0"
          stroke="#34f5b4"
          strokeOpacity="0.75"
          strokeWidth="2"
        />
        <path
          d="M0 360C200 330 300 150 480 118"
          stroke="#34f5b4"
          strokeOpacity="0.3"
          strokeWidth="1.5"
        />
        <path
          d="M1672 941H850C1050 905 1250 850 1450 805C1560 780 1620 700 1672 690Z"
          fill="url(#lb-fill)"
        />
        <path
          d="M850 941C1050 905 1250 850 1450 805C1560 780 1620 700 1672 690"
          stroke="#34f5b4"
          strokeOpacity="0.8"
          strokeWidth="2.5"
        />
        <path
          d="M1180 941C1330 860 1500 800 1672 770"
          stroke="#34f5b4"
          strokeOpacity="0.3"
          strokeWidth="1.5"
        />
        <rect x="1470" y="10" width="200" height="130" fill="url(#lb-dots)" opacity="0.7" />
        <rect x="0" y="780" width="260" height="160" fill="url(#lb-dots)" opacity="0.7" />
      </svg>
    </div>
  );
}

export function LoadingScreen({ message, variant = 'screen', delayMs = 0 }: Props) {
  const [visible, setVisible] = useState(delayMs === 0);
  useEffect(() => {
    if (delayMs === 0) return;
    const id = setTimeout(() => setVisible(true), delayMs);
    return () => clearTimeout(id);
  }, [delayMs]);
  if (!visible) return null;
  // The overlay has to sit on the page itself. Inside a panel with a blur or a transform, "fixed"
  // would be measured from that panel instead of the window, so it is moved to <body>.
  if (variant === 'overlay' && typeof document === 'undefined') return null;

  const inline = variant === 'inline';
  const frame = {
    screen: 'fp-loading relative flex min-h-screen flex-col',
    overlay: 'fp-loading fixed inset-0 z-50 flex flex-col',
    inline: 'fp-glass flex flex-col rounded-3xl',
  }[variant];

  const screen = (
    <div className={`${frame} fp-rise`}>
      {!inline && <Backdrop />}
      {!inline && (
        <div className="relative z-10 px-8 py-6">
          <Logo />
        </div>
      )}
      <div
        role="status"
        aria-live="polite"
        className={`relative z-10 flex flex-1 flex-col items-center justify-center px-6 text-center ${inline ? 'py-14' : 'pb-24'}`}
      >
        <Mark className={inline ? 'w-60' : 'w-72 sm:w-96'} />
        <p className={`mt-2 font-bold tracking-tight ${inline ? 'text-3xl' : 'text-5xl'}`}>
          Loading…
        </p>
        <p className={`mt-3 text-white/80 ${inline ? 'text-base' : 'text-xl'}`}>{message}</p>

        <div
          aria-hidden="true"
          className={`mt-9 h-3.5 w-[min(88vw,44rem)] overflow-hidden rounded-full bg-white/10 ring-1 ring-white/5 ${inline ? 'max-w-sm' : ''}`}
        >
          <div className="fp-bar h-full w-[55%] rounded-full bg-gradient-to-r from-[#00f5a0] via-[#14d393] to-transparent shadow-[0_0_22px_rgb(0_245_160/0.75)]" />
        </div>

        <div aria-hidden="true" className="mt-14 flex items-center gap-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <span
              key={i}
              className="fp-dot size-2.5 rounded-full bg-[#1f6b52]"
              style={{ '--i': i } as React.CSSProperties}
            />
          ))}
        </div>
      </div>
    </div>
  );

  return variant === 'overlay' ? createPortal(screen, document.body) : screen;
}
