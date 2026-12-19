import { Backdrop, SiteFooter, SiteHeader } from '@/widgets/site-chrome';
import { BilingualSupport } from './bilingual-support';
import { Faq } from './faq';
import { FactsStrip } from './facts-strip';
import { FinalCta } from './final-cta';
import { Hero } from './hero';
import { HowItWorks } from './how-it-works';
import { RiskCategories } from './risk-categories';

export function HomePage() {
  return (
    <div className="fp-page">
      <Backdrop />
      <SiteHeader />
      <main>
        <Hero />
        <HowItWorks />
        <RiskCategories />
        <BilingualSupport />
        <FactsStrip />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
    </div>
  );
}
