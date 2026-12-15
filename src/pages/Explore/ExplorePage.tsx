import { useEffect, useMemo, useState } from 'react';
import { Filter, RotateCcw, Search, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Link, useSearchParams } from 'react-router-dom';
import { ProductCard } from '../../components/products/ProductCard';
import { useApp } from '../../context/AppContext';
import { CATEGORIES } from '../../data/products';
import type { FilterState, ProductCategory } from '../../types';
import { filterAndSortProducts, formatInr } from '../../utils/catalogEngine';

export function ExplorePage() {
  const { products } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const initialCategory = (searchParams.get('category') as ProductCategory | null) || 'All';
  const initialQuery = searchParams.get('q') || '';

  const [filters, setFilters] = useState<FilterState>({
    query: initialQuery,
    category: initialCategory,
    brands: [],
    maxPrice: 125000,
    minRating: 0,
    sortBy: 'recommended',
  });

  useEffect(() => {
    const cat = (searchParams.get('category') as ProductCategory | null) || 'All';
    setFilters((prev) => ({ ...prev, category: cat }));
  }, [searchParams]);

  const allBrands = useMemo(() => {
    const set = new Set(products.map((p) => p.brand));
    return Array.from(set).sort();
  }, [products]);

  const filteredProducts = useMemo(
    () => filterAndSortProducts(products, filters),
    [products, filters]
  );

  const toggleBrand = (brand: string) => {
    setFilters((prev) => ({
      ...prev,
      brands: prev.brands.includes(brand)
        ? prev.brands.filter((b) => b !== brand)
        : [...prev.brands, brand],
    }));
  };

  const resetFilters = () => {
    setSearchParams({});
    setFilters({
      query: '',
      category: 'All',
      brands: [],
      maxPrice: 125000,
      minRating: 0,
      sortBy: 'recommended',
    });
  };

  const FilterPanel = (
    <div className="space-y-7">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-[#302B28]">
          Filters
        </h2>
        <button
          type="button"
          onClick={resetFilters}
          className="inline-flex items-center gap-1 text-xs font-medium text-[#817970] hover:text-[#E85D36] cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          Reset
        </button>
      </div>

      {/* Category */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#817970] mb-3">
          Category
        </h3>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              setSearchParams({});
              setFilters((p) => ({ ...p, category: 'All' }));
            }}
            className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer ${
              filters.category === 'All'
                ? 'bg-[#302B28] text-white font-medium'
                : 'text-[#302B28] hover:bg-[#F0EDE6]'
            }`}
          >
            All Categories
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.name}
              type="button"
              onClick={() => {
                setSearchParams({ category: cat.name });
                setFilters((p) => ({ ...p, category: cat.name }));
              }}
              className={`w-full flex items-center justify-between text-left px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer ${
                filters.category === cat.name
                  ? 'bg-[#302B28] text-white font-medium'
                  : 'text-[#302B28] hover:bg-[#F0EDE6]'
              }`}
            >
              <span>{cat.name}</span>
              <span className="text-xs opacity-70 tabular-nums">{cat.itemCount}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#817970]">
            Max Budget
          </h3>
          <span className="font-mono text-xs font-semibold text-[#302B28] tabular-nums">
            {formatInr(filters.maxPrice)}
          </span>
        </div>
        <input
          type="range"
          min={3000}
          max={125000}
          step={1000}
          value={filters.maxPrice}
          aria-label="Maximum price in INR"
          onChange={(e) => setFilters((p) => ({ ...p, maxPrice: Number(e.target.value) }))}
          className="w-full accent-[#E85D36] cursor-pointer"
        />
        <div className="flex justify-between text-[11px] text-[#817970] font-mono mt-1 tabular-nums">
          <span>₹3,000</span>
          <span>₹1,25,000</span>
        </div>
      </div>

      {/* Minimum Rating */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#817970] mb-3">
          Minimum Rating
        </h3>
        <div className="grid grid-cols-3 gap-2">
          {[0, 4.5, 4.7].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setFilters((p) => ({ ...p, minRating: r }))}
              className={`py-2 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
                filters.minRating === r
                  ? 'bg-[#F3D8CB]/65 border-[#E85D36]/50 text-[#302B28]'
                  : 'bg-white border-[#E8E5DE] text-[#817970] hover:text-[#302B28]'
              }`}
            >
              {r === 0 ? 'Any' : `${r}+ ★`}
            </button>
          ))}
        </div>
      </div>

      {/* Brands */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#817970] mb-3">
          Brands
        </h3>
        <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
          {allBrands.map((brand) => {
            const checked = filters.brands.includes(brand);
            return (
              <label
                key={brand}
                className="flex items-center gap-2.5 text-sm text-[#302B28] cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleBrand(brand)}
                  className="rounded border-[#E8E5DE] accent-[#E85D36]"
                />
                <span>{brand}</span>
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-[1280px] mx-auto px-5 md:px-8 py-10">
      {/* Header + Search */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E8E5DE]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E85D36]">
            Explore Catalog
          </p>
          <h1 className="mt-2 font-display text-3xl md:text-4xl font-bold text-[#302B28]">
            {filters.category === 'All' ? 'All Curated Products' : filters.category}
          </h1>
          <p className="mt-1 text-sm text-[#817970]">
            Showing {filteredProducts.length} sample-verified products · Need tailored advice?{' '}
            <Link to="/assistant" className="text-[#E85D36] font-medium hover:underline">
              Ask Findora AI
            </Link>
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 sm:w-72">
            <Search className="w-4 h-4 text-[#817970] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filters.query}
              onChange={(e) => setFilters((p) => ({ ...p, query: e.target.value }))}
              placeholder="Search name, spec, use case..."
              aria-label="Search catalog products"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#E8E5DE] text-sm text-[#302B28] placeholder:text-[#817970] focus:outline-none focus:border-[#E85D36]"
            />
          </div>

          <select
            value={filters.sortBy}
            aria-label="Sort products"
            onChange={(e) =>
              setFilters((p) => ({ ...p, sortBy: e.target.value as FilterState['sortBy'] }))
            }
            className="px-3.5 py-2.5 rounded-xl bg-white border border-[#E8E5DE] text-sm text-[#302B28] focus:outline-none focus:border-[#E85D36] cursor-pointer"
          >
            <option value="recommended">AI Recommended</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
            <option value="popularity">Most Popular</option>
          </select>

          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="lg:hidden inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#E8E5DE] text-sm font-medium text-[#302B28]"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Filters</span>
          </button>
        </div>
      </div>

      {/* Main Layout */}
      <div className="pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Desktop Left Rail */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-24 bg-white border border-[#E8E5DE] rounded-2xl p-6">
            {FilterPanel}
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {filteredProducts.length === 0 ? (
            <div className="bg-white border border-[#E8E5DE] rounded-2xl p-12 text-center space-y-4">
              <Filter className="w-8 h-8 text-[#817970] mx-auto" />
              <h2 className="font-display text-xl font-semibold text-[#302B28]">
                No products match your current filters
              </h2>
              <p className="text-sm text-[#817970] max-w-md mx-auto">
                Try increasing your budget slider, clearing brand checkboxes, or asking the AI
                Assistant for personalized alternatives.
              </p>
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-4 py-2 rounded-lg bg-[#302B28] text-white text-sm font-medium cursor-pointer"
                >
                  Reset Filters
                </button>
                <Link
                  to={
                    filters.query
                      ? `/assistant?q=${encodeURIComponent(filters.query)}`
                      : '/assistant'
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E85D36] text-white text-sm font-medium"
                >
                  <Sparkles className="w-4 h-4" />
                  Ask AI Assistant
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  matchScore={
                    filters.sortBy === 'recommended' ? product.specs.valueScore : undefined
                  }
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Slide-Out Filter Drawer */}
      <AnimatePresence>
        {mobileFilterOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileFilterOpen(false)}
              className="fixed inset-0 bg-[#302B28]/45"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.22 }}
              className="relative z-10 w-80 max-w-[90vw] bg-[#F7F5F0] h-full overflow-y-auto p-6 border-l border-[#E8E5DE]"
            >
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#E8E5DE]">
                <span className="font-display font-semibold text-[#302B28]">Filter Products</span>
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  aria-label="Close filters"
                  className="p-1.5 rounded-lg hover:bg-[#E8E5DE]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {FilterPanel}
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="mt-6 w-full py-3 rounded-xl bg-[#E85D36] text-white text-sm font-medium"
              >
                Show {filteredProducts.length} Results
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
