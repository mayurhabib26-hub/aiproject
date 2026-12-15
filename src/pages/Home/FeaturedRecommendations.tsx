import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { ProductCard } from '../../components/products/ProductCard';

const COLLECTIONS = [
  { tag: 'For You', label: 'Featured' },
  { tag: 'Trending', label: 'Trending' },
  { tag: 'Best Value', label: 'Best Value' },
  { tag: 'Budget Picks', label: 'Budget Picks' },
] as const;

type Collection = (typeof COLLECTIONS)[number]['tag'];

export function FeaturedRecommendations() {
  const { products } = useApp();
  const [collection, setCollection] = useState<Collection>('For You');
  const items = products.filter((product) => product.collectionTags.includes(collection)).slice(0, 6);

  return (
    <section aria-labelledby="featured-recommendations" className="py-12 sm:py-16">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div>
            <h2 id="featured-recommendations" className="text-3xl font-bold leading-tight text-espresso sm:text-4xl">
              Product picks
            </h2>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#6F665D] sm:text-base">
              See each product’s strengths and tradeoffs before you compare.
            </p>
          </div>
          <Link
            to="/explore"
            className="inline-flex min-h-10 items-center gap-2 rounded-lg px-2 text-sm font-semibold text-espresso transition-colors hover:text-[#923B2B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
          >
            View all products
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mb-5 mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-t border-stone pt-4">
          <div role="group" aria-label="Product collections" className="flex flex-wrap gap-2">
            {COLLECTIONS.map(({ tag, label }) => {
              const isActive = collection === tag;

              return (
                <button
                  key={tag}
                  type="button"
                  aria-pressed={isActive}
                  aria-controls="featured-products"
                  onClick={() => setCollection(tag)}
                  className={`min-h-10 cursor-pointer rounded-full border px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso ${
                    isActive
                      ? 'border-[#B8826F] bg-[#F5DBCB] text-[#682D20]'
                      : 'border-stone bg-white text-espresso hover:border-[#BEB0A3] hover:bg-porcelain'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <p className="text-sm text-[#6F665D]" role="status">
            {items.length} {items.length === 1 ? 'pick' : 'picks'}
            {items.some((product) => product.isSampleData) && ' · Includes sample data'}
          </p>
        </div>

        <div id="featured-products" className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((product) => (
            <ProductCard key={product.id} product={product} variant="recommendation" />
          ))}
          {items.length === 0 && (
            <p className="col-span-full rounded-2xl border border-stone bg-white px-6 py-8 text-sm text-[#6F665D]">
              No picks in this collection yet. Try another collection or browse the catalog.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
