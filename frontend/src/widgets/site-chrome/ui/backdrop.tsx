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
