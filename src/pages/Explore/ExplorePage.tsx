import { useRef, useState } from 'react';
import { ArrowUpRight, Search, SlidersHorizontal, Sparkles, Star, X } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { ProductCard } from '../../components/products/ProductCard';
import { useApp } from '../../context/AppContext';
import { CATEGORIES } from '../../data/products';
import type { FilterState } from '../../types';
import { filterAndSortProducts, formatInr } from '../../utils/catalogEngine';

const DEFAULT_FILTERS = {
  brands: [],
  maxPrice: 0,
  minRating: 0,
  sortBy: 'recommended',
} satisfies Pick<FilterState, 'brands' | 'maxPrice' | 'minRating' | 'sortBy'>;

const CATEGORY_OPTIONS = [{ name: 'All', label: 'All products' }, ...CATEGORIES.map(({ name }) => ({ name, label: name }))] as const;

const CONTROL = 'min-h-11 rounded-xl border border-[#DAD0C4] bg-white text-sm text-espresso focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracotta';

export function ExplorePage() {
  const { products } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const [refinements, setRefinements] = useState<Omit<FilterState, 'query' | 'category'>>(DEFAULT_FILTERS);
  const filterDialog = useRef<HTMLDialogElement>(null);

  const query = searchParams.get('q') ?? '';
  const category = CATEGORIES.find(({ name }) => name === searchParams.get('category'))?.name ?? 'All';
  const filters: FilterState = { ...refinements, query, category };
  const filteredProducts = filterAndSortProducts(products, filters);
  const brands = [...new Set(products.map(({ brand }) => brand))].sort((a, b) => a.localeCompare(b));
  const count = filteredProducts.length;
  const resultLabel = `${count} ${count === 1 ? 'product' : 'products'}`;
  const assistantLink = query.trim() ? `/assistant?q=${encodeURIComponent(query.trim())}` : '/assistant';

  function updateQuery(value: string) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set('q', value);
    else next.delete('q');
    setSearchParams(next, { replace: true });
  }

  function updateCategory(value: string) {
    const next = new URLSearchParams(searchParams);
    if (value === 'All') next.delete('category');
    else next.set('category', value);
    setSearchParams(next);
  }

  function toggleBrand(brand: string) {
    setRefinements((current) => ({
      ...current,
      brands: current.brands.includes(brand)
        ? current.brands.filter((item) => item !== brand)
        : [...current.brands, brand],
    }));
  }

  function resetFilters() {
    setSearchParams({});
    setRefinements(DEFAULT_FILTERS);
  }

  const activeFilters = filters.brands.map((brand) => ({
    key: `brand-${brand}`,
    label: brand,
    clear: () => toggleBrand(brand),
  }));
  if (filters.maxPrice > 0) {
    activeFilters.unshift({
      key: 'budget',
      label: `Up to ${formatInr(filters.maxPrice)}`,
      clear: () => setRefinements((current) => ({ ...current, maxPrice: 0 })),
    });
  }
  if (filters.minRating > 0) {
    activeFilters.push({
      key: 'rating',
      label: `${filters.minRating}+ stars`,
      clear: () => setRefinements((current) => ({ ...current, minRating: 0 })),
    });
  }

  const filterControls = (
    <div className="space-y-5">
      <label className="block">
        <span className="text-sm font-semibold text-espresso">Maximum budget</span>
        <span className="mt-2 flex items-center gap-1.5 rounded-xl border border-[#DAD0C4] bg-white px-3 text-sm focus-within:outline-2 focus-within:outline-[#923B2B]">
          <span className="font-medium text-[#6F665D]" aria-hidden="true">₹</span>
          <input
            type="number"
            min={0}
            inputMode="numeric"
            value={filters.maxPrice || ''}
            placeholder="No limit"
            onChange={(event) => setRefinements((current) => ({ ...current, maxPrice: Math.max(0, Number(event.target.value) || 0) }))}
            className="min-h-11 w-full min-w-0 bg-transparent outline-none placeholder:text-[#6F665D]"
          />
        </span>
      </label>

      <fieldset className="border-b border-stone pb-5">
        <legend className="mb-2 text-sm font-semibold text-espresso">Minimum rating</legend>
        <div className="grid grid-cols-3 gap-1.5">
          {[0, 4.5, 4.7].map((rating) => (
            <button
              key={rating}
              type="button"
              aria-pressed={filters.minRating === rating}
              aria-label={rating ? `${rating} stars and above` : 'Any rating'}
              onClick={() => setRefinements((current) => ({ ...current, minRating: rating }))}
              className={`inline-flex min-h-9 cursor-pointer items-center justify-center gap-1 rounded-lg border px-1 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#923B2B] ${
                filters.minRating === rating ? 'border-[#B8826F] bg-[#F5DBCB] text-[#682D20]' : 'border-stone bg-white hover:bg-porcelain'
              }`}
            >
              {rating ? <>{rating}+ <Star className="size-3" aria-hidden="true" /></> : 'Any'}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-espresso">Brands</legend>
        <div className="max-h-56 space-y-0.5 overflow-y-auto pr-1">
          {brands.map((brand) => (
            <label key={brand} className="flex min-h-8 cursor-pointer items-center gap-2.5 rounded-lg px-1 text-sm text-espresso hover:bg-porcelain">
              <input type="checkbox" checked={filters.brands.includes(brand)} onChange={() => toggleBrand(brand)} className="size-4 shrink-0 accent-[#923B2B]" />
              <span>{brand}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );

  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-16 pt-5 sm:px-6 sm:pt-8 lg:px-8">
      <section aria-labelledby="explore-title" className="grid overflow-hidden rounded-[1.75rem] bg-clay md:grid-cols-[minmax(0,1fr)_minmax(260px,36%)]">
        <div className="min-w-0 px-5 py-7 sm:px-8 sm:py-9 lg:px-10">
          <h1 id="explore-title" className="text-4xl font-bold leading-none tracking-[-0.045em] text-espresso sm:text-5xl lg:text-6xl">
            Explore products
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-[#5D453B] sm:text-base">
            Browse by category, narrow by budget, and compare the products that catch your eye.
          </p>
          <div className="mt-5 flex min-h-12 max-w-xl items-center gap-2.5 rounded-xl border border-[#D5A998] bg-white px-3.5 focus-within:outline-2 focus-within:outline-[#923B2B]">
            <Search className="size-5 shrink-0 text-[#923B2B]" aria-hidden="true" />
            <input
              type="text"
              value={query}
              onChange={(event) => updateQuery(event.target.value)}
              placeholder="Search name, brand, or spec"
              aria-label="Search catalog products"
              className="min-h-12 w-full min-w-0 bg-transparent text-base text-espresso outline-none placeholder:text-[#71645D] sm:text-sm"
            />
            {query && (
              <button type="button" onClick={() => updateQuery('')} aria-label="Clear search" className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg hover:bg-porcelain focus-visible:outline-2 focus-visible:outline-[#923B2B]">
                <X className="size-4" aria-hidden="true" />
              </button>
            )}
          </div>
          <Link to={assistantLink} className="mt-3 inline-flex min-h-9 items-center gap-2 rounded-lg text-sm font-semibold text-[#682D20] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#923B2B]">
            <Sparkles className="size-4" aria-hidden="true" />
            Ask Findora for help
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
        <div className="relative hidden bg-[#D1B9A6] md:block">
          <img src="/src/assets/images/product_headphones_studio_1797346040755.jpg" alt="" fetchPriority="high" className="absolute inset-0 size-full object-cover" />
        </div>
      </section>

      <div role="group" aria-label="Product categories" className="mt-6 flex gap-2 overflow-x-auto pb-2 lg:flex-wrap">
        {CATEGORY_OPTIONS.map(({ name, label }) => (
          <button
            key={name}
            type="button"
            onClick={() => updateCategory(name)}
            aria-pressed={category === name}
            className={`min-h-10 shrink-0 cursor-pointer whitespace-nowrap rounded-full border px-3.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#923B2B] ${
              category === name ? 'border-espresso bg-espresso text-white' : 'border-stone bg-white hover:border-[#B8826F] hover:bg-[#FFF3EB]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-3 grid items-start gap-5 border-t border-stone pt-5 lg:grid-cols-[224px_minmax(0,1fr)] xl:grid-cols-[244px_minmax(0,1fr)]">
        <aside aria-label="Product filters" className="hidden rounded-2xl border border-stone bg-white p-4 lg:sticky lg:top-20 lg:block xl:p-5">
          <div className="mb-5 flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-base font-bold"><SlidersHorizontal className="size-4" aria-hidden="true" /> Filters</h2>
            <button type="button" onClick={resetFilters} className="cursor-pointer rounded text-xs font-semibold text-[#923B2B] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2">Reset all</button>
          </div>
          {filterControls}
        </aside>

        <section aria-label="Catalog results" className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div role="status" className="min-w-0">
              <h2 className="text-lg font-bold leading-tight text-espresso sm:text-xl">{resultLabel}</h2>
              {products.some((product) => product.isSampleData) && <p className="mt-1 text-xs text-[#6F665D]">Includes sample prices and ratings</p>}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => filterDialog.current?.showModal()} className={`${CONTROL} inline-flex cursor-pointer items-center gap-2 px-3 font-semibold lg:hidden`}>
                <SlidersHorizontal className="size-4" aria-hidden="true" /> Filters{activeFilters.length > 0 && ` (${activeFilters.length})`}
              </button>
              <select
                value={filters.sortBy}
                aria-label="Sort products"
                onChange={(event) => setRefinements((current) => ({ ...current, sortBy: event.target.value as FilterState['sortBy'] }))}
                className={`${CONTROL} max-w-full cursor-pointer px-3`}
              >
                <option value="recommended">Recommended</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
                <option value="rating">Highest rated</option>
                <option value="popularity">Most popular</option>
              </select>
            </div>
          </div>

          {activeFilters.length > 0 && (
            <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Active filters">
              {activeFilters.map(({ key, label, clear }) => (
                <button key={key} type="button" onClick={clear} aria-label={`Remove filter: ${label}`} className="inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-lg border border-[#D5A998] bg-[#F5DBCB] px-2.5 text-xs font-semibold text-[#682D20] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#923B2B]">
                  {label} <X className="size-3.5" aria-hidden="true" />
                </button>
              ))}
            </div>
          )}

          {count > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filteredProducts.map((product) => <ProductCard key={product.id} product={product} />)}
            </div>
          ) : (
            <div className="rounded-2xl border border-stone bg-white px-5 py-12 text-center sm:px-8">
              <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-[#F5DBCB] text-[#923B2B]"><Search className="size-5" aria-hidden="true" /></div>
              <h3 className="mt-4 text-xl font-bold">No matching products</h3>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[#6F665D]">
                Try a shorter search term, a higher budget, or fewer filters.
              </p>
              <button type="button" onClick={resetFilters} className="mt-5 min-h-11 cursor-pointer rounded-xl bg-espresso px-4 text-sm font-semibold text-white hover:bg-[#50352C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#923B2B]">Reset filters</button>
            </div>
          )}
        </section>
      </div>

      <dialog ref={filterDialog} aria-labelledby="explore-filter-title" className="fixed inset-x-0 bottom-0 top-auto m-0 max-h-[85dvh] w-full max-w-none overflow-y-auto overscroll-contain rounded-t-[1.5rem] bg-white p-5 text-espresso shadow-xl backdrop:bg-espresso/55 sm:inset-0 sm:m-auto sm:max-w-md sm:rounded-2xl sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 id="explore-filter-title" className="text-xl font-bold">Product filters</h2>
          <button type="button" onClick={() => filterDialog.current?.close()} aria-label="Close filters" className="grid size-10 cursor-pointer place-items-center rounded-lg hover:bg-porcelain focus-visible:outline-2 focus-visible:outline-[#923B2B]">
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
        {filterControls}
        <div className="mt-5 flex items-center justify-between gap-3 border-t border-stone pt-4">
          <button type="button" onClick={resetFilters} className="min-h-11 cursor-pointer rounded-lg px-2 text-sm font-semibold text-[#923B2B] hover:underline focus-visible:outline-2 focus-visible:outline-[#923B2B]">Reset all</button>
          <button type="button" onClick={() => filterDialog.current?.close()} className="min-h-11 cursor-pointer rounded-xl bg-espresso px-4 text-sm font-semibold text-white hover:bg-[#50352C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#923B2B]">Show {resultLabel}</button>
        </div>
      </dialog>
    </div>
  );
}
