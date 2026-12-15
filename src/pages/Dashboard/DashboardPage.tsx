import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Clock,
  GitCompare,
  LogOut,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { ProductCard } from '../../components/products/ProductCard';
import { useApp } from '../../context/AppContext';
import { CATEGORIES } from '../../data/products';
import type { ProductCategory } from '../../types';
import { formatInr } from '../../utils/catalogEngine';

export function DashboardPage() {
  const {
    products,
    user,
    savedProductIds,
    compareProductIds,
    recentSearches,
    recentlyViewedIds,
    preferences,
    updatePreferences,
    signOut,
  } = useApp();

  const navigate = useNavigate();
  const [selectedCats, setSelectedCats] = useState<ProductCategory[]>(
    preferences.preferredCategories
  );
  const [budgetMax, setBudgetMax] = useState<number>(preferences.defaultBudgetMax);
  const [prioritizeValue, setPrioritizeValue] = useState<boolean>(
    preferences.prioritizeValue
  );
  const [savingPrefs, setSavingPrefs] = useState(false);

  const savedProducts = useMemo(
    () =>
      savedProductIds
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p)),
    [products, savedProductIds]
  );

  const recentlyViewed = useMemo(
    () =>
      recentlyViewedIds
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
        .slice(0, 3),
    [products, recentlyViewedIds]
  );

  const personalizedRecs = useMemo(() => {
    return products
      .filter((p) => {
        const catOk =
          selectedCats.length === 0 || selectedCats.includes(p.category);
        const budgetOk = p.priceInr <= budgetMax;
        return catOk && budgetOk;
      })
      .sort((a, b) =>
        prioritizeValue
          ? b.specs.valueScore - a.specs.valueScore
          : b.rating - a.rating
      )
      .slice(0, 3);
  }, [budgetMax, prioritizeValue, products, selectedCats]);

  const togglePrefCategory = (cat: ProductCategory) => {
    setSelectedCats((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const handleSavePrefs = async () => {
    setSavingPrefs(true);
    try {
      await updatePreferences({
        preferredCategories: selectedCats,
        defaultBudgetMax: budgetMax,
        prioritizeValue,
      });
    } finally {
      setSavingPrefs(false);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-5 md:px-8 py-10 space-y-12">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E8E5DE]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E85D36]">
            Personal Workspace
          </p>
          <h1 className="mt-2 font-display text-3xl md:text-4xl font-bold text-[#302B28]">
            {user ? `Welcome back, ${user.name}.` : 'Your Shopping Workspace'}
          </h1>
          <p className="mt-1.5 text-sm text-[#817970]">
            {user
              ? `Signed in as ${user.email}. Your saved shortlist, comparisons, and search history sync automatically.`
              : 'Your shortlist and comparisons are saved locally. Sign in to sync across sessions.'}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {user ? (
            <button
              type="button"
              onClick={signOut}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E8E5DE] bg-white hover:bg-[#F0EDE6] text-sm font-medium text-[#302B28] cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          ) : (
            <Link
              to="/auth"
              className="px-4 py-2.5 rounded-xl border border-[#E8E5DE] bg-white hover:bg-[#F0EDE6] text-sm font-medium text-[#302B28]"
            >
              Sign In / Register
            </Link>
          )}
          <Link
            to="/assistant"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E85D36] hover:bg-[#d4502b] text-white text-sm font-medium"
          >
            <Sparkles className="w-4 h-4" />
            <span>New AI Search</span>
          </Link>
        </div>
      </div>

      {/* Top Row: Recent Searches, Active Comparisons & Preferences */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Searches */}
        <div className="lg:col-span-4 bg-white border border-[#E8E5DE] rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-[#302B28] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#E85D36]" />
              <span>Recent Searches</span>
            </h2>
          </div>

          <div className="space-y-2">
            {recentSearches.length > 0 ? (
              recentSearches.slice(0, 5).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => navigate(`/assistant?q=${encodeURIComponent(q)}`)}
                  className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#F7F5F0] hover:bg-[#F3D8CB]/55 text-left text-sm text-[#302B28] transition-colors cursor-pointer"
                >
                  <span className="truncate">{q}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#817970] shrink-0" />
                </button>
              ))
            ) : (
              <p className="text-sm text-[#817970]">
                Ask the AI Assistant a question to build your search history.
              </p>
            )}
          </div>
        </div>

        {/* Product Comparisons */}
        <div className="lg:col-span-4 bg-white border border-[#E8E5DE] rounded-2xl p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <h2 className="font-display text-base font-semibold text-[#302B28] flex items-center gap-2">
              <GitCompare className="w-4 h-4 text-[#E85D36]" />
              <span>Active Comparison ({compareProductIds.length}/4)</span>
            </h2>
            <div className="space-y-2">
              {compareProductIds.map((id) => {
                const item = products.find((p) => p.id === id);
                if (!item) return null;
                return (
                  <div
                    key={id}
                    className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-[#F7F5F0] text-sm"
                  >
                    <span className="font-medium text-[#302B28] truncate">{item.name}</span>
                    <span className="font-mono text-xs text-[#817970] tabular-nums ml-2">
                      {formatInr(item.priceInr)}
                    </span>
                  </div>
                );
              })}
              {compareProductIds.length === 0 && (
                <p className="text-sm text-[#817970]">No products selected for comparison.</p>
              )}
            </div>
          </div>

          <Link
            to="/compare"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#302B28] text-white text-sm font-medium hover:bg-[#47403c] transition-colors"
          >
            <span>Open Comparison Matrix</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Shopping Preferences */}
        <div className="lg:col-span-4 bg-white border border-[#E8E5DE] rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-[#302B28] flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#E85D36]" />
              <span>Shopping Preferences</span>
            </h2>
          </div>

          <div>
            <div className="flex justify-between text-xs text-[#817970] mb-1.5">
              <span>Target Max Budget</span>
              <span className="font-mono font-semibold text-[#302B28] tabular-nums">
                {formatInr(budgetMax)}
              </span>
            </div>
            <input
              type="range"
              min={5000}
              max={125000}
              step={5000}
              value={budgetMax}
              aria-label="Preferred maximum budget"
              onChange={(e) => setBudgetMax(Number(e.target.value))}
              className="w-full accent-[#E85D36] cursor-pointer"
            />
          </div>

          <div>
            <p className="text-xs text-[#817970] mb-2">Preferred Categories</p>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.slice(0, 6).map((cat) => {
                const active = selectedCats.includes(cat.name);
                return (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => togglePrefCategory(cat.name)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#F3D8CB]/75 border-[#E85D36]/40 text-[#302B28]'
                        : 'bg-[#F7F5F0] border-[#E8E5DE] text-[#817970]'
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-xs text-[#302B28] cursor-pointer">
            <input
              type="checkbox"
              checked={prioritizeValue}
              onChange={(e) => setPrioritizeValue(e.target.checked)}
              className="accent-[#E85D36]"
            />
            <span>Prioritize value-to-spec ratio over flagship pricing</span>
          </label>

          <button
            type="button"
            onClick={handleSavePrefs}
            disabled={savingPrefs}
            className="w-full py-2.5 rounded-xl bg-[#E85D36] hover:bg-[#d4502b] text-white text-xs font-medium transition-colors cursor-pointer disabled:opacity-50"
          >
            {savingPrefs ? 'Saving...' : 'Save Preferences'}
          </button>
        </div>
      </div>

      {/* Saved Products */}
      <section className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold text-[#302B28] flex items-center gap-2">
            <Bookmark className="w-5 h-5 text-[#E85D36]" />
            <span>Saved Shortlist ({savedProducts.length})</span>
          </h2>
          <Link to="/explore" className="text-sm font-medium text-[#E85D36] hover:underline">
            Explore more
          </Link>
        </div>

        {savedProducts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {savedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="bg-white border border-[#E8E5DE] rounded-2xl p-8 text-center text-sm text-[#817970]">
            No saved products yet. Tap the heart icon on any product card to save it here.
          </div>
        )}
      </section>

      {/* Personalized Recommendations */}
      {personalizedRecs.length > 0 && (
        <section className="space-y-5">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#302B28]">
              Matched to your preferences
            </h2>
            <p className="text-sm text-[#817970] mt-1">
              Curated under {formatInr(budgetMax)} across your selected categories
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {personalizedRecs.map((p) => (
              <ProductCard key={p.id} product={p} matchScore={p.specs.valueScore} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed */}
      {recentlyViewed.length > 0 && (
        <section className="space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#302B28]">Recently Viewed</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {recentlyViewed.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
