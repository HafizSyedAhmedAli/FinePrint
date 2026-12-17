import { getScoreLabel, messages, type Language } from '@/entities/analysis';

const COLOR = { 'Low risk': '#ca8a04', 'Medium risk': '#ea580c', 'High risk': '#dc2626' };
const ARC = 'M 10 60 A 50 50 0 0 1 110 60';

export function ScoreGauge({ score, language }: { score: number; language: Language }) {
  const t = messages[language];
  const label = getScoreLabel(score);
  return (
    <div className="flex flex-col items-center">
      <div
        role="meter"
        aria-label={t.riskScore}
        aria-valuemin={1}
        aria-valuemax={10}
        aria-valuenow={score}
        aria-valuetext={`${score} / 10, ${t.scoreLabel[label]}`}
        className="w-52"
      >
        <svg viewBox="0 0 120 70" aria-hidden="true">
          <path d={ARC} fill="none" stroke="#d4d4d4" strokeWidth="10" />
          <path
            d={ARC}
            fill="none"
            stroke={COLOR[label]}
            strokeWidth="10"
            pathLength="10"
            strokeDasharray={`${score} 10`}
          />
          <text x="60" y="58" textAnchor="middle" fontSize="20" fill="currentColor">
            {score}/10
          </text>
        </svg>
      </div>
      <p className="text-xl font-bold">{t.scoreLabel[label]}</p>
      <p className="text-sm">{t.scale}</p>
    </div>
  );
}
