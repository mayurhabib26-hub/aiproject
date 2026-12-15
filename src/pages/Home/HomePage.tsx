import { AiDifferenceBento } from './AiDifferenceBento';
import { CategoryDiscovery } from './CategoryDiscovery';
import { FeaturedRecommendations } from './FeaturedRecommendations';
import { FinalCtaSection } from './FinalCtaSection';
import { HeroSection } from './HeroSection';
import { HowItWorks } from './HowItWorks';
import { TrustStrip } from './TrustStrip';

export function HomePage() {
  return (
    <div>
      <HeroSection />
      <TrustStrip />
      <CategoryDiscovery />
      <HowItWorks />
      <FeaturedRecommendations />
      <AiDifferenceBento />
      <FinalCtaSection />
    </div>
  );
}
