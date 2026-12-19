'use client';

import { useState } from 'react';
import { Globe } from '@/shared/ui';
import { DocShield } from './illustrations';

type Lang = 'en' | 'ur';

const EXAMPLE = {
  en: 'This clause may automatically renew your subscription.',
  ur: 'یہ شق آپ کی سبسکرپشن کو خودکار طور پر تجدید کر سکتی ہے۔',
};

export function BilingualSupport() {
  const [lang, setLang] = useState<Lang>('en');
  const pill =
    'fp-btn justify-center border border-white/25 bg-white/[0.04] px-7 py-3 font-medium hover:border-[#34f5b4] aria-pressed:border-transparent aria-pressed:bg-gradient-to-b aria-pressed:from-[#3df5b5] aria-pressed:to-[#14d393] aria-pressed:text-[#03140f] aria-pressed:shadow-[0_10px_28px_-8px_rgb(16_231_160/0.7)]';

  return (
    <section className="mx-auto max-w-6xl px-5 py-10">
      <div className="fp-glass fp-glow fp-reveal grid items-center gap-8 bg-gradient-to-br from-[#34f5b4]/[0.12] to-transparent p-7 sm:p-9 md:grid-cols-[250px_1fr_1fr]">
        <DocShield className="mx-auto hidden w-full max-w-[260px] md:block" aria-hidden="true" />
        <div>
          <h2 className="text-4xl font-bold">
            <span className="fp-grad-text">Bilingual</span> Support
          </h2>
          <p className="mt-3 max-w-xs text-lg leading-snug text-white/85">
            Get explanations in both English and Urdu, with easy-to-understand summaries.
          </p>
          <div role="group" aria-label="Example language" dir="ltr" className="mt-6 flex gap-3">
            <button
              type="button"
              aria-pressed={lang === 'en'}
              onClick={() => setLang('en')}
              className={pill}
            >
              <Globe className="size-5" /> English
            </button>
            <button
              type="button"
              lang="ur"
              aria-pressed={lang === 'ur'}
              onClick={() => setLang('ur')}
              className={pill}
            >
              اردو
            </button>
          </div>
        </div>
        <div className="rounded-xl bg-[#02100d]/70 p-5 ring-1 ring-[#34f5b4]/25">
          <p className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-[#34f5b4]/20 px-3 py-1 text-xs font-medium text-[#6dffd0]">
            <span aria-hidden="true">✦</span> Example Explanation
          </p>
          <p
            key={lang}
            lang={lang}
            dir={lang === 'ur' ? 'rtl' : 'ltr'}
            className="fp-rise min-h-20 border-l-2 border-[#34f5b4] pl-4 text-lg leading-snug text-white/90 rtl:border-r-2 rtl:border-l-0 rtl:pr-4 rtl:pl-0"
          >
            {EXAMPLE[lang]}
          </p>
        </div>
      </div>
    </section>
  );
}
