import { FeaturedRecommendations } from './FeaturedRecommendations';
import { HeroSection } from './HeroSection';
import { HowItWorks } from './HowItWorks';

export function HomePage() {
  return (
    <div>
      <HeroSection />
      <FeaturedRecommendations />
      <HowItWorks />
    </div>
  );
}
