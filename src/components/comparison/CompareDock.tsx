import { GitCompare, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';

export function CompareDock() {
  const { products, compareProductIds, removeCompareProduct } = useApp();
  const location = useLocation();

  const showDock =
    location.pathname.startsWith('/explore') ||
    location.pathname.startsWith('/product');

  if (compareProductIds.length === 0 || !showDock) {
    return null;
  }

  const items = compareProductIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  if (items.length === 0) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 w-[calc(100%-2rem)] max-w-2xl"
      >
        <div className="bg-[#302B28] text-white rounded-2xl px-4 py-2.5 shadow-xl border border-[#4A433E] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            <span className="text-xs font-medium text-[#F3D8CB] whitespace-nowrap shrink-0">
              Compare ({items.length}/4)
            </span>
            {items.map((item) => (
              <div
                key={item.id}
                className="inline-flex items-center gap-1.5 bg-[#433C38] rounded-lg pl-2.5 pr-1.5 py-1 text-xs whitespace-nowrap shrink-0"
              >
                <span className="max-w-[110px] truncate">{item.name}</span>
                <button
                  type="button"
                  onClick={() => removeCompareProduct(item.id)}
                  aria-label={`Remove ${item.name} from compare`}
                  className="p-0.5 rounded hover:bg-[#574E49] cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>

          <Link
            to="/compare"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#E85D36] hover:bg-[#d4502b] text-white text-xs font-medium whitespace-nowrap shrink-0 transition-colors"
          >
            <GitCompare className="w-3.5 h-3.5" />
            <span>Compare Now</span>
          </Link>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
