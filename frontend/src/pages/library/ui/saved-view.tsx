'use client';

import { useState } from 'react';
import { messages, type Language, type SavedDetail } from '@/entities/analysis';
import { LanguageToggle } from '@/features/toggle-language';
import { CategoryCards, ScoreGauge } from '@/widgets/analysis-summary';

export function SavedView({ detail }: { detail: SavedDetail }) {
  const [language, setLanguage] = useState<Language>('en');

  return (
    <section
      aria-label="Saved analysis"
      lang={language}
      dir={language === 'ur' ? 'rtl' : 'ltr'}
      className="flex flex-col gap-4"
    >
      <LanguageToggle language={language} onChange={setLanguage} />
      <h2 className="text-xl font-bold" dir="auto">
        {detail.summary.title}
      </h2>
      <ScoreGauge score={detail.summary.score} language={language} />
      <CategoryCards result={detail} language={language} />
      <p className="text-sm font-medium">{messages[language].disclaimer}</p>
    </section>
  );
}
