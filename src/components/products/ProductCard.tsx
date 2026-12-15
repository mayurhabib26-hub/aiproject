import { ArrowRight, Check, Heart, Minus, Plus, Star } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import type { Product } from '../../types';
import { formatInr } from '../../utils/catalogEngine';
import { ProductVisual } from '../common/ProductVisual';

export function ProductCard({
  product,
  matchScore,
  reason,
  variant = 'standard',
}: {
  product: Product;
  matchScore?: number;
  reason?: string;
  variant?: 'standard' | 'recommendation';
}) {
  const { savedProductIds, compareProductIds, toggleSaveProduct, toggleCompareProduct } =
    useApp();
  const isSaved = savedProductIds.includes(product.id);
  const isCompared = compareProductIds.includes(product.id);
  const isRecommendation = variant === 'recommendation';
  const [advantage] = product.advantages;
  const [tradeoff] = product.disadvantages;

  return (
    <motion.article
      whileHover={{ y: -2 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      className={`group flex min-w-0 flex-col overflow-hidden border border-stone bg-white transition-shadow hover:shadow-[0_12px_32px_rgba(48,43,40,0.08)] ${
        isRecommendation ? 'rounded-2xl' : 'rounded-xl'
      }`}
    >
      {/* Image Zone */}
      <div
        className={`relative bg-[#F0EDE6] overflow-hidden ${
          isRecommendation ? 'aspect-[16/9]' : 'aspect-[4/3]'
        }`}
      >
        <Link
          to={`/product/${product.id}`}
          aria-label={`View ${product.name}`}
          className="block h-full w-full focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-espresso"
        >
          <ProductVisual
            image={product.image}
            alt={`${product.brand} ${product.name}`}
            variant={product.visualVariant}
            className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </Link>

        {/* Save toggle button */}
        <button
          type="button"
          onClick={() => toggleSaveProduct(product.id)}
          aria-label={`Save ${product.name}`}
          aria-pressed={isSaved}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E85D36] ${
            isSaved
              ? 'bg-[#E85D36] border-[#E85D36] text-white'
              : 'bg-white/90 border-[#E8E5DE] text-[#302B28] hover:bg-white'
          }`}
        >
          <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Content Zone */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-[#817970]">
            <span className="font-medium tracking-wide uppercase">
              {product.brand} · {product.category}
            </span>
            {typeof matchScore === 'number' && (
              <span className="font-mono font-medium text-[#E85D36] tabular-nums">
                {matchScore}% match
              </span>
            )}
          </div>

          <h3 className="mt-2 text-lg font-semibold leading-snug text-espresso">
            <Link to={`/product/${product.id}`} className="transition-colors hover:text-[#A23B21]">
              {product.name}
            </Link>
          </h3>

          <p className="mt-1.5 text-sm text-[#817970] leading-relaxed line-clamp-2">
            {reason || product.shortSpec}
          </p>

          {isRecommendation && (advantage || tradeoff) && (
            <div className="mt-4 space-y-2 rounded-xl bg-porcelain px-3 py-3 text-sm leading-snug text-espresso">
              {advantage && (
                <p className="flex items-start gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-[#236647]" aria-hidden="true" />
                  <span><span className="font-semibold">Strength:</span> {advantage}</span>
                </p>
              )}
              {tradeoff && (
                <p className="flex items-start gap-2">
                  <Minus className="mt-0.5 size-4 shrink-0 text-[#A23B21]" aria-hidden="true" />
                  <span><span className="font-semibold">Tradeoff:</span> {tradeoff}</span>
                </p>
              )}
            </div>
          )}
        </div>

        <div className="mt-5 pt-4 border-t border-[#E8E5DE]">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <div className="flex flex-wrap items-baseline gap-x-2">
              <span className={`font-mono font-semibold text-espresso tabular-nums ${isRecommendation ? 'text-xl' : 'text-base'}`}>
                {formatInr(product.priceInr)}
              </span>
              {product.originalPriceInr && (
                <span className="font-mono text-xs text-[#817970] line-through tabular-nums">
                  {formatInr(product.originalPriceInr)}
                </span>
              )}
            </div>
            <div className="inline-flex items-center gap-1 text-xs font-medium text-[#302B28] tabular-nums">
              <Star className="w-3.5 h-3.5 fill-[#D99A36] text-[#D99A36]" aria-hidden="true" />
              <span>{product.rating.toFixed(1)}</span>
              <span className="text-[#817970]">({product.reviewCount})</span>
            </div>
          </div>

          <div className="mt-3.5 flex items-center gap-2">
            <button
              type="button"
              onClick={() => toggleCompareProduct(product.id)}
              aria-pressed={isCompared}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E85D36] ${
                isRecommendation ? 'min-h-11' : ''
              } ${
                isCompared
                  ? 'bg-[#F3D8CB]/65 border-[#E85D36]/40 text-[#302B28]'
                  : 'bg-[#F7F5F0] border-[#E8E5DE] text-[#302B28] hover:bg-[#F0EDE6]'
              }`}
            >
              {isCompared ? <Check className="w-3.5 h-3.5 text-[#E85D36]" /> : <Plus className="w-3.5 h-3.5" />}
              <span>{isCompared ? 'Comparing' : 'Compare'}</span>
            </button>

            <Link
              to={`/product/${product.id}`}
              aria-label={`Details for ${product.name}`}
              className={`inline-flex items-center justify-center gap-1 px-3.5 py-2 text-xs font-medium rounded-lg bg-espresso text-white hover:bg-[#463f3b] transition-colors whitespace-nowrap shrink-0 ${isRecommendation ? 'min-h-11' : ''}`}
            >
              <span>Details</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
