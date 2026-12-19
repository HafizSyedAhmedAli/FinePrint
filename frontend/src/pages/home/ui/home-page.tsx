import { BilingualSupport } from './bilingual-support';
import { Faq } from './faq';
import { FactsStrip } from './facts-strip';
import { FinalCta } from './final-cta';
import { Hero } from './hero';
import { HowItWorks } from './how-it-works';
import { Backdrop } from './illustrations';
import { RiskCategories } from './risk-categories';
import { SiteFooter } from './site-footer';
import { SiteHeader } from './site-header';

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
