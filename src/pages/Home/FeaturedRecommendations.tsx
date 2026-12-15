import { useState } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { AnimatedTabs, BlurFade } from '../../components/animations/MotionPrimitives';
import { ProductCard } from '../../components/products/ProductCard';

type CollectionTab = 'For You' | 'Trending' | 'Best Value' | 'Budget Picks';

const TABS: CollectionTab[] = ['For You', 'Trending', 'Best Value', 'Budget Picks'];

export function FeaturedRecommendations() {
  const { products } = useApp();
  const [activeTab, setActiveTab] = useState<CollectionTab>('For You');

  const items = products
    .filter((p) => p.collectionTags.includes(activeTab))
    .slice(0, 5);

  return (
    <section className="py-16 md:py-22">
      <div className="max-w-[1280px] mx-auto px-5 md:px-8">
        <BlurFade>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E85D36]">
                Featured Recommendations
              </p>
              <h2 className="mt-2 font-display text-2xl md:text-4xl font-bold text-[#302B28]">
                Products worth your attention.
              </h2>
              <p className="mt-2 text-sm md:text-base text-[#817970]">
                Handpicked matches based on quality, value, and your preferences.
              </p>
            </div>

            <AnimatedTabs
              tabs={TABS}
              activeTab={activeTab}
              onChange={setActiveTab}
              layoutGroupId="featured-collection"
            />
          </div>
        </BlurFade>

        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {items.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              matchScore={product.specs.valueScore}
              featured={index === 0}
            />
          ))}
        </motion.div>

        <div className="mt-10 text-center">
          <Link
            to="/explore"
            className="inline-flex items-center justify-center px-6 py-3 rounded-xl border border-[#E8E5DE] bg-white hover:bg-[#F0EDE6] text-sm font-medium text-[#302B28] transition-colors"
          >
            Browse full catalog ({products.length} products)
          </Link>
        </div>
      </div>
    </section>
  );
}
