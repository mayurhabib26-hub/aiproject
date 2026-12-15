import { useMemo, useState } from 'react';
import { AlertCircle, Check, Plus, Sparkles, Star, X } from 'lucide-react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ProductVisual } from '../../components/common/ProductVisual';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import {
  buildDeterministicComparisonSummary,
  computeComparisonWinners,
  formatInr,
} from '../../utils/catalogEngine';

export function ComparePage() {
  const {
    products,
    compareProductIds,
    toggleCompareProduct,
    removeCompareProduct,
    clearCompareProducts,
  } = useApp();

  const [aiVerdict, setAiVerdict] = useState<{
    summary: string;
    bestOverallId: string;
    keyTakeaways: string[];
  } | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [selectedToAdd, setSelectedToAdd] = useState('');

  const comparedItems = useMemo(
    () =>
      compareProductIds
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p)),
    [compareProductIds, products]
  );

  const availableToAdd = useMemo(
    () => products.filter((p) => !compareProductIds.includes(p.id)),
    [products, compareProductIds]
  );

  const winners = useMemo(() => computeComparisonWinners(comparedItems), [comparedItems]);
  const baseSummary = useMemo(
    () => buildDeterministicComparisonSummary(comparedItems),
    [comparedItems]
  );

  const handleRequestAiVerdict = async () => {
    if (comparedItems.length < 2) return;
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await api.compareProducts(
        comparedItems.map((i) => i.id),
        true
      );
      if (res.aiComparison) {
        setAiVerdict(res.aiComparison);
      }
    } catch (err) {
      setAiError((err as Error).message || 'Could not generate AI verdict.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-5 md:px-8 py-10 space-y-10">
      {/* Header & Add Selector */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#E8E5DE]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E85D36]">
            Side-by-Side Comparison
          </p>
          <h1 className="mt-2 font-display text-3xl md:text-4xl font-bold text-[#302B28]">
            Compare up to 4 products.
          </h1>
          <p className="mt-1 text-sm text-[#817970]">
            Best-in-class specifications are highlighted automatically so trade-offs stay clear.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {comparedItems.length < 4 && (
            <div className="flex items-center gap-2">
              <select
                value={selectedToAdd}
                onChange={(e) => setSelectedToAdd(e.target.value)}
                aria-label="Choose a product to add to comparison"
                className="px-3.5 py-2.5 rounded-xl bg-white border border-[#E8E5DE] text-sm text-[#302B28] max-w-[240px]"
              >
                <option value="">Add a product...</option>
                {availableToAdd.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({formatInr(p.priceInr)})
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={!selectedToAdd}
                onClick={() => {
                  if (selectedToAdd) {
                    toggleCompareProduct(selectedToAdd);
                    setSelectedToAdd('');
                    setAiVerdict(null);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#302B28] text-white text-sm font-medium disabled:opacity-40 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add</span>
              </button>
            </div>
          )}

          {comparedItems.length > 0 && (
            <button
              type="button"
              onClick={() => {
                clearCompareProducts();
                setAiVerdict(null);
              }}
              className="px-3.5 py-2.5 rounded-xl border border-[#E8E5DE] bg-white text-xs font-medium text-[#817970] hover:text-[#302B28] cursor-pointer"
            >
              Clear all
            </button>
          )}
        </div>
      </div>

      {comparedItems.length < 2 ? (
        <div className="bg-white border border-[#E8E5DE] rounded-2xl p-12 text-center space-y-4">
          <h2 className="font-display text-xl font-semibold text-[#302B28]">
            Select at least 2 products to compare
          </h2>
          <p className="text-sm text-[#817970] max-w-md mx-auto">
            Add products from the dropdown above, Explore catalog, or AI Shopping Assistant.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={async () => {
                await toggleCompareProduct('lp-zenbook-14');
                await toggleCompareProduct('lp-thinkcraft-e14');
              }}
              className="px-5 py-2.5 rounded-xl bg-[#E85D36] text-white text-sm font-medium cursor-pointer hover:bg-[#d4502b] transition-colors"
            >
              Compare Coding Laptops
            </button>
            <Link
              to="/explore"
              className="px-5 py-2.5 rounded-xl border border-[#E8E5DE] bg-[#F7F5F0] text-[#302B28] text-sm font-medium"
            >
              Browse Catalog
            </Link>
            <Link
              to="/assistant"
              className="px-5 py-2.5 rounded-xl border border-[#E8E5DE] bg-[#F7F5F0] text-[#302B28] text-sm font-medium"
            >
              Ask AI Assistant
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          {/* AI Comparison Summary Card */}
          <div className="p-6 md:p-7 rounded-2xl bg-[#F3D8CB]/40 border border-[#E85D36]/25 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#E85D36]">
                <Sparkles className="w-4 h-4" />
                <span>Findora Comparison Verdict</span>
              </div>
              <button
                type="button"
                onClick={handleRequestAiVerdict}
                disabled={aiLoading}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#302B28] hover:bg-[#463f3b] text-white text-xs font-medium cursor-pointer disabled:opacity-50 self-start sm:self-auto"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#F3D8CB]" />
                <span>{aiLoading ? 'Analyzing...' : 'Generate Gemini Verdict'}</span>
              </button>
            </div>

            <p className="text-sm md:text-base text-[#302B28] leading-relaxed">
              {aiVerdict ? aiVerdict.summary : baseSummary}
            </p>

            {aiVerdict && aiVerdict.keyTakeaways.length > 0 && (
              <ul className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
                {aiVerdict.keyTakeaways.map((point) => (
                  <li
                    key={point}
                    className="bg-white/85 border border-[#E8E5DE] rounded-xl px-4 py-3 text-xs text-[#302B28]"
                  >
                    {point}
                  </li>
                ))}
              </ul>
            )}

            {aiError && (
              <div className="flex items-center gap-2 text-xs text-[#E85D36]">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{aiError}</span>
              </div>
            )}
          </div>

          {/* Animated Side-by-Side Table */}
          <LayoutGroup>
            <div className="bg-white border border-[#E8E5DE] rounded-2xl overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#E8E5DE]">
                    <th className="w-48 p-5 align-bottom text-xs font-semibold uppercase tracking-wider text-[#817970]">
                      Specification
                    </th>
                    <AnimatePresence>
                      {comparedItems.map((item) => (
                        <motion.th
                          layout
                          key={item.id}
                          initial={{ opacity: 0, scale: 0.96 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.96 }}
                          className="p-5 align-top font-normal border-l border-[#E8E5DE] min-w-[220px]"
                        >
                          <div className="flex items-start justify-between gap-2 mb-3">
                            <span className="text-xs font-medium text-[#817970]">
                              {item.brand}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                removeCompareProduct(item.id);
                                setAiVerdict(null);
                              }}
                              aria-label={`Remove ${item.name} from comparison`}
                              className="p-1 rounded-lg text-[#817970] hover:text-[#302B28] hover:bg-[#F7F5F0] cursor-pointer"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                          <Link
                            to={`/product/${item.id}`}
                            className="block aspect-[4/3] rounded-xl overflow-hidden bg-[#F0EDE6] border border-[#E8E5DE] mb-3"
                          >
                            <ProductVisual
                              image={item.image}
                              alt={item.name}
                              variant={item.visualVariant}
                            />
                          </Link>
                          <Link
                            to={`/product/${item.id}`}
                            className="font-display text-base font-semibold text-[#302B28] hover:text-[#E85D36]"
                          >
                            {item.name}
                          </Link>
                        </motion.th>
                      ))}
                    </AnimatePresence>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#E8E5DE] text-sm">
                  {/* Price Row */}
                  <tr>
                    <td className="p-5 font-medium text-[#817970]">Price (INR)</td>
                    {comparedItems.map((item) => {
                      const isBest = winners?.lowestPriceId === item.id;
                      return (
                        <td
                          key={item.id}
                          className={`p-5 border-l border-[#E8E5DE] font-mono font-semibold tabular-nums ${
                            isBest ? 'bg-[#27845B]/5 text-[#27845B]' : 'text-[#302B28]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span>{formatInr(item.priceInr)}</span>
                            {isBest && (
                              <span className="inline-flex items-center gap-1 text-xs font-sans font-semibold text-[#27845B]">
                                <Check className="w-3.5 h-3.5" /> Best price
                              </span>
                            )}
                          </div>
                        </td>
                      );
                    })}
                  </tr>

                  {/* Rating Row */}
                  <tr>
                    <td className="p-5 font-medium text-[#817970]">Rating</td>
                    {comparedItems.map((item) => {
                      const isBest = winners?.highestRatingId === item.id;
                      return (
                        <td
                          key={item.id}
                          className={`p-5 border-l border-[#E8E5DE] tabular-nums ${
                            isBest ? 'bg-[#27845B]/5' : ''
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1 font-medium text-[#302B28]">
                              <Star className="w-4 h-4 fill-[#D99A36] text-[#D99A36]" />
                              {item.rating.toFixed(1)} ({item.reviewCount})
                            </span>
                            {isBest && (
                              <span className="text-xs font-semibold text-[#27845B]">Top rated</span>
                            )}
                          </div>
                        </td>
                      );
                    })}
                  </tr>

                  {/* Performance Score */}
                  <tr>
                    <td className="p-5 font-medium text-[#817970]">Performance Score</td>
                    {comparedItems.map((item) => {
                      const isBest = winners?.bestPerformanceId === item.id;
                      return (
                        <td
                          key={item.id}
                          className={`p-5 border-l border-[#E8E5DE] font-mono tabular-nums ${
                            isBest ? 'bg-[#27845B]/5 text-[#27845B] font-semibold' : 'text-[#302B28]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span>{item.specs.performanceScore}/100</span>
                            {isBest && <span className="font-sans text-xs">Best</span>}
                          </div>
                        </td>
                      );
                    })}
                  </tr>

                  {/* Battery Score */}
                  <tr>
                    <td className="p-5 font-medium text-[#817970]">Battery &amp; Endurance</td>
                    {comparedItems.map((item) => {
                      const isBest = winners?.bestBatteryId === item.id;
                      return (
                        <td
                          key={item.id}
                          className={`p-5 border-l border-[#E8E5DE] ${
                            isBest ? 'bg-[#27845B]/5' : ''
                          }`}
                        >
                          <div className="font-medium text-[#302B28]">
                            {item.specs.battery || `${item.specs.batteryScore}/100`}
                          </div>
                          {isBest && (
                            <span className="text-xs font-semibold text-[#27845B]">
                              Longest endurance
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>

                  {/* Camera */}
                  <tr>
                    <td className="p-5 font-medium text-[#817970]">Camera / Optics</td>
                    {comparedItems.map((item) => {
                      const isBest = winners?.bestCameraId === item.id;
                      return (
                        <td
                          key={item.id}
                          className={`p-5 border-l border-[#E8E5DE] ${
                            isBest ? 'bg-[#27845B]/5' : ''
                          }`}
                        >
                          <div className="text-[#302B28]">
                            {item.specs.camera || '—'}
                          </div>
                          {isBest && (
                            <span className="text-xs font-semibold text-[#27845B]">
                              Best camera
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>

                  {/* Core Specs */}
                  <tr>
                    <td className="p-5 font-medium text-[#817970]">Key Specs</td>
                    {comparedItems.map((item) => (
                      <td key={item.id} className="p-5 border-l border-[#E8E5DE] text-[#302B28]">
                        {item.shortSpec}
                      </td>
                    ))}
                  </tr>

                  {/* Advantages */}
                  <tr>
                    <td className="p-5 font-medium text-[#817970] align-top">Advantages</td>
                    {comparedItems.map((item) => (
                      <td key={item.id} className="p-5 border-l border-[#E8E5DE] align-top">
                        <ul className="space-y-1.5 text-xs text-[#302B28]">
                          {item.advantages.map((a) => (
                            <li key={a}>+ {a}</li>
                          ))}
                        </ul>
                      </td>
                    ))}
                  </tr>

                  {/* Disadvantages */}
                  <tr>
                    <td className="p-5 font-medium text-[#817970] align-top">Tradeoffs</td>
                    {comparedItems.map((item) => (
                      <td key={item.id} className="p-5 border-l border-[#E8E5DE] align-top">
                        <ul className="space-y-1.5 text-xs text-[#817970]">
                          {item.disadvantages.map((d) => (
                            <li key={d}>− {d}</li>
                          ))}
                        </ul>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </LayoutGroup>
        </div>
      )}
    </div>
  );
}
