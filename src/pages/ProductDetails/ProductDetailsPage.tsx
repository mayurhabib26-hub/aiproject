import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ExternalLink,
  GitCompare,
  Heart,
  MinusCircle,
  PlusCircle,
  Sparkles,
  Star,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { ProductVisual } from '../../components/common/ProductVisual';
import { ProductCard } from '../../components/products/ProductCard';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import type { Product } from '../../types';
import { formatInr } from '../../utils/catalogEngine';

export function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const {
    products,
    savedProductIds,
    compareProductIds,
    toggleSaveProduct,
    toggleCompareProduct,
    recordProductView,
  } = useApp();

  const localProduct = products.find((p) => p.id === id) ?? null;
  const [product, setProduct] = useState<Product | null>(localProduct);
  const [similar, setSimilar] = useState<Product[]>([]);
  const [activeGalleryIdx, setActiveGalleryIdx] = useState(0);

  useEffect(() => {
    if (!id) return;
    setActiveGalleryIdx(0);
    recordProductView(id);

    const foundLocal = products.find((p) => p.id === id) ?? null;
    setProduct(foundLocal);
    if (foundLocal) {
      setSimilar(
        products.filter((p) => p.category === foundLocal.category && p.id !== foundLocal.id).slice(0, 3)
      );
    }

    api
      .getProductById(id)
      .then((res) => {
        setProduct(res.product);
        setSimilar(res.similar);
      })
      .catch(() => {
        // Already hydrated from local catalog
      });
  }, [id, products, recordProductView]);

  if (!product) {
    return (
      <div className="max-w-[1280px] mx-auto px-5 md:px-8 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-[#302B28]">Product not found</h1>
        <Link
          to="/explore"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#302B28] text-white text-sm font-medium"
        >
          Back to Explore
        </Link>
      </div>
    );
  }

  const isSaved = savedProductIds.includes(product.id);
  const isCompared = compareProductIds.includes(product.id);

  const specRows: Array<[string, string | undefined]> = [
    ['Processor / Architecture', product.specs.processor],
    ['Memory', product.specs.memory],
    ['Storage', product.specs.storage],
    ['Display / Optics', product.specs.display],
    ['Battery / Power', product.specs.battery],
    ['Camera', product.specs.camera],
    ['Weight / Dimensions', product.specs.weight],
    ['Connectivity / Features', product.specs.connectivity],
  ].filter((row): row is [string, string] => Boolean(row[1]));

  return (
    <div className="max-w-[1280px] mx-auto px-5 md:px-8 py-8 md:py-12 space-y-14">
      <div>
        <Link
          to="/explore"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#817970] hover:text-[#302B28]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to products</span>
        </Link>
      </div>

      {/* Main Contiguous Purchase & AI Insight Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Gallery */}
        <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-3">
          <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-[#F0EDE6] border border-[#E8E5DE]">
            <ProductVisual
              image={product.image}
              alt={`${product.brand} ${product.name}`}
              variant={product.visualVariant}
              className={activeGalleryIdx === 1 ? 'scale-105 transition-transform duration-300' : 'transition-transform duration-300'}
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            {['Studio Front', 'Detail View', 'Material Finish'].map((label, idx) => (
              <button
                key={label}
                type="button"
                onClick={() => setActiveGalleryIdx(idx)}
                className={`py-2 px-3 rounded-xl border text-xs font-medium cursor-pointer transition-colors ${
                  activeGalleryIdx === idx
                    ? 'bg-[#302B28] text-white border-[#302B28]'
                    : 'bg-white text-[#817970] border-[#E8E5DE] hover:text-[#302B28]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Right Details Module */}
        <div className="lg:col-span-6 space-y-7">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#817970]">
              <span>{product.brand}</span>
              <span aria-hidden="true">·</span>
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span>Sample Catalog Entry</span>
            </div>

            <h1 className="mt-2 font-display text-3xl md:text-4xl font-bold text-[#302B28]">
              {product.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-baseline gap-4">
              <span className="font-mono text-2xl md:text-3xl font-bold text-[#302B28] tabular-nums">
                {formatInr(product.priceInr)}
              </span>
              {product.originalPriceInr && (
                <span className="font-mono text-base text-[#817970] line-through tabular-nums">
                  {formatInr(product.originalPriceInr)}
                </span>
              )}
              <div className="inline-flex items-center gap-1.5 text-sm font-medium text-[#302B28] tabular-nums">
                <Star className="w-4 h-4 fill-[#D99A36] text-[#D99A36]" />
                <span>{product.rating.toFixed(1)}</span>
                <span className="text-[#817970]">({product.reviewCount} verified reviews)</span>
              </div>
            </div>

            <p className="mt-4 text-base text-[#817970] leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* AI Recommendation Explanation */}
          <div className="p-5 rounded-2xl bg-[#F3D8CB]/45 border border-[#E85D36]/20 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#E85D36]">
                <Sparkles className="w-3.5 h-3.5" />
                Findora AI Assessment
              </span>
              <span className="font-mono text-xs font-semibold text-[#302B28] tabular-nums">
                Value Score {product.specs.valueScore}/100
              </span>
            </div>
            <p className="text-sm text-[#302B28] leading-relaxed">{product.aiSummary}</p>
          </div>

          {/* Primary Actions */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => toggleCompareProduct(product.id)}
              className={`flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border text-sm font-medium cursor-pointer transition-colors ${
                isCompared
                  ? 'bg-[#F3D8CB]/70 border-[#E85D36]/40 text-[#302B28]'
                  : 'bg-white border-[#E8E5DE] text-[#302B28] hover:bg-[#F0EDE6]'
              }`}
            >
              {isCompared ? <Check className="w-4 h-4 text-[#E85D36]" /> : <GitCompare className="w-4 h-4" />}
              <span>{isCompared ? 'Added to Compare' : 'Add to Compare'}</span>
            </button>

            <button
              type="button"
              onClick={() => toggleSaveProduct(product.id)}
              className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border text-sm font-medium cursor-pointer transition-colors ${
                isSaved
                  ? 'bg-[#302B28] border-[#302B28] text-white'
                  : 'bg-white border-[#E8E5DE] text-[#302B28] hover:bg-[#F0EDE6]'
              }`}
            >
              <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
              <span>{isSaved ? 'Saved' : 'Save'}</span>
            </button>

            <a
              href={product.externalUrl}
              target="_blank"
              rel="noreferrer"
              title={`Visit ${product.retailerName}`}
              className="flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#E85D36] hover:bg-[#d4502b] text-white text-sm font-medium whitespace-nowrap shrink-0 transition-colors"
            >
              <span>Visit Official Store</span>
              <ExternalLink className="w-4 h-4 shrink-0" />
            </a>
          </div>

          {/* Specifications Table */}
          <div className="bg-white border border-[#E8E5DE] rounded-2xl overflow-hidden">
            <div className="px-5 py-3.5 bg-[#F7F5F0] border-b border-[#E8E5DE] font-display text-sm font-semibold text-[#302B28]">
              Technical Specifications
            </div>
            <dl className="divide-y divide-[#E8E5DE]">
              {specRows.map(([label, val]) => (
                <div key={label} className="px-5 py-3 flex items-start justify-between gap-4 text-sm">
                  <dt className="text-[#817970]">{label}</dt>
                  <dd className="text-right font-medium text-[#302B28] tabular-nums">{val}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      {/* Advantages / Disadvantages + Review Sentiment */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="bg-white border border-[#E8E5DE] rounded-2xl p-6 space-y-3">
            <h2 className="font-display text-base font-semibold text-[#27845B] flex items-center gap-2">
              <PlusCircle className="w-4 h-4" />
              <span>Advantages</span>
            </h2>
            <ul className="space-y-2.5 text-sm text-[#302B28]">
              {product.advantages.map((adv) => (
                <li key={adv} className="leading-relaxed">
                  {adv}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white border border-[#E8E5DE] rounded-2xl p-6 space-y-3">
            <h2 className="font-display text-base font-semibold text-[#D99A36] flex items-center gap-2">
              <MinusCircle className="w-4 h-4" />
              <span>Tradeoffs</span>
            </h2>
            <ul className="space-y-2.5 text-sm text-[#302B28]">
              {product.disadvantages.map((dis) => (
                <li key={dis} className="leading-relaxed">
                  {dis}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="lg:col-span-6 bg-white border border-[#E8E5DE] rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-base font-semibold text-[#302B28]">
              Customer Review Sentiment
            </h2>
            <span className="font-mono text-sm font-semibold text-[#27845B] tabular-nums">
              {product.reviewSentiment.positiveRatio}% Positive
            </span>
          </div>

          <div className="w-full h-2 rounded-full bg-[#F0EDE6] overflow-hidden">
            <div
              className="h-full bg-[#27845B] rounded-full"
              style={{ width: `${product.reviewSentiment.positiveRatio}%` }}
            />
          </div>

          <p className="text-sm text-[#817970] leading-relaxed">
            {product.reviewSentiment.summary}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-xs">
            <div>
              <p className="font-semibold text-[#27845B] mb-1.5">Most praised</p>
              <ul className="space-y-1 text-[#302B28]">
                {product.reviewSentiment.topPraise.map((t) => (
                  <li key={t}>· {t}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-semibold text-[#D99A36] mb-1.5">Common critiques</p>
              <ul className="space-y-1 text-[#302B28]">
                {product.reviewSentiment.topCritique.map((t) => (
                  <li key={t}>· {t}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Similar Products */}
      {similar.length > 0 && (
        <section className="space-y-6 pt-4 border-t border-[#E8E5DE]">
          <h2 className="font-display text-2xl font-bold text-[#302B28]">
            Similar {product.category} to consider
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {similar.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
