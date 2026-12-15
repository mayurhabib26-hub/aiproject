import { useEffect, useState } from 'react';
import { ArrowRight, Compass, GitCompare, Search, Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { formatInr } from '../../utils/catalogEngine';

export function CommandMenu() {
  const { commandOpen, setCommandOpen, products, recentSearches } = useApp();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (!commandOpen) setQuery('');
  }, [commandOpen]);

  const trimmed = query.trim().toLowerCase();
  const matchedProducts = trimmed
    ? products
        .filter((p) =>
          `${p.name} ${p.brand} ${p.category} ${p.shortSpec}`
            .toLowerCase()
            .includes(trimmed)
        )
        .slice(0, 5)
    : products.slice(0, 4);

  const go = (to: string) => {
    setCommandOpen(false);
    navigate(to);
  };

  return (
    <AnimatePresence>
      {commandOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCommandOpen(false)}
            className="fixed inset-0 bg-[#302B28]/40 backdrop-blur-[2px]"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Search Findora AI"
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-xl bg-white border border-[#E8E5DE] rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#E8E5DE]">
              <Search className="w-4 h-4 text-[#817970] shrink-0" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setCommandOpen(false);
                  if (e.key === 'Enter' && query.trim()) {
                    go(`/assistant?q=${encodeURIComponent(query.trim())}`);
                  }
                }}
                placeholder="Search products or ask Findora AI..."
                aria-label="Command search input"
                className="flex-1 bg-transparent text-sm text-[#302B28] placeholder:text-[#817970] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setCommandOpen(false)}
                aria-label="Close search"
                className="p-1.5 rounded-lg text-[#817970] hover:text-[#302B28] hover:bg-[#F7F5F0] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-3 space-y-4">
              {query.trim() && (
                <button
                  type="button"
                  onClick={() => go(`/assistant?q=${encodeURIComponent(query.trim())}`)}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-[#F3D8CB]/60 hover:bg-[#F3D8CB] text-left transition-colors cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2 text-sm font-medium text-[#302B28]">
                    <Sparkles className="w-4 h-4 text-[#E85D36]" />
                    Ask AI Assistant: &ldquo;{query.trim()}&rdquo;
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#E85D36]" />
                </button>
              )}

              <div>
                <div className="px-2 pb-1.5 text-xs font-medium text-[#817970]">
                  {trimmed ? 'Matching products' : 'Popular products'}
                </div>
                <div className="space-y-1">
                  {matchedProducts.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => go(`/product/${p.id}`)}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-[#F7F5F0] text-left transition-colors cursor-pointer"
                    >
                      <div>
                        <div className="text-sm font-medium text-[#302B28]">{p.name}</div>
                        <div className="text-xs text-[#817970]">
                          {p.brand} · {p.category}
                        </div>
                      </div>
                      <span className="font-mono text-xs font-medium text-[#302B28] tabular-nums">
                        {formatInr(p.priceInr)}
                      </span>
                    </button>
                  ))}
                  {matchedProducts.length === 0 && (
                    <div className="px-3 py-2 text-xs text-[#817970]">
                      No exact catalog match. Press Enter to ask Findora AI.
                    </div>
                  )}
                </div>
              </div>

              {!trimmed && recentSearches.length > 0 && (
                <div>
                  <div className="px-2 pb-1.5 text-xs font-medium text-[#817970]">
                    Recent searches
                  </div>
                  <div className="space-y-1">
                    {recentSearches.slice(0, 3).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => go(`/assistant?q=${encodeURIComponent(s)}`)}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-[#F7F5F0] text-left text-sm text-[#302B28] cursor-pointer"
                      >
                        <span className="truncate">{s}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#817970] shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-2 border-t border-[#E8E5DE] flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => go('/explore')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#302B28] bg-[#F7F5F0] hover:bg-[#F0EDE6] cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5" /> Explore Catalog
                </button>
                <button
                  type="button"
                  onClick={() => go('/compare')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#302B28] bg-[#F7F5F0] hover:bg-[#F0EDE6] cursor-pointer"
                >
                  <GitCompare className="w-3.5 h-3.5" /> Compare Products
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
