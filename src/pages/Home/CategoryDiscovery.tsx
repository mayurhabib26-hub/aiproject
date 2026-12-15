import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CATEGORIES } from '../../data/products';
import { BlurFade, SpotlightCard } from '../../components/animations/MotionPrimitives';
import { ProductVisual } from '../../components/common/ProductVisual';

export function CategoryDiscovery() {
  return (
    <section id="categories" className="py-16 md:py-22">
      <div className="max-w-[1280px] mx-auto px-5 md:px-8">
        <BlurFade>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E85D36]">
                Category Discovery
              </p>
              <h2 className="mt-2 font-display text-2xl md:text-4xl font-bold text-[#302B28]">
                Browse by what you need next.
              </h2>
            </div>
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#302B28] hover:text-[#E85D36] transition-colors whitespace-nowrap shrink-0"
            >
              <span>View all products</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </BlurFade>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {CATEGORIES.map((cat, idx) => (
            <BlurFade key={cat.name} delay={idx * 0.04}>
              <Link
                to={`/explore?category=${encodeURIComponent(cat.name)}`}
                className="block group h-full"
              >
                <SpotlightCard className="h-full bg-white border border-[#E8E5DE] rounded-xl overflow-hidden transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-[0_12px_30px_rgba(48,43,40,0.06)]">
                  <div className="aspect-[4/3] bg-[#F0EDE6] overflow-hidden">
                    <ProductVisual
                      image={cat.image}
                      alt={cat.name}
                      variant={cat.visualVariant}
                      className="transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="p-4 flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-base font-semibold text-[#302B28] group-hover:text-[#E85D36] transition-colors">
                        {cat.name}
                      </h3>
                      <p className="mt-1 text-xs text-[#817970] leading-relaxed">
                        {cat.subtitle}
                      </p>
                    </div>
                    <span className="mt-0.5 text-xs font-mono text-[#817970] tabular-nums shrink-0">
                      {cat.itemCount}
                    </span>
                  </div>
                </SpotlightCard>
              </Link>
            </BlurFade>
          ))}
        </div>
      </div>
    </section>
  );
}
