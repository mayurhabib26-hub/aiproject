const MARQUEE_ITEMS = [
  'Natural-language search',
  'Budget-first ranking',
  'Side-by-side spec tables',
  'Verified review sentiment',
  'Smartphones & Laptops',
  'Travel Audio & Wearables',
  'Zero sponsored clutter',
  'Honest pros & tradeoffs',
];

export function TrustStrip() {
  return (
    <section className="border-y border-[#E8E5DE] bg-[#F0EDE6]/70 py-5 overflow-hidden">
      <div className="max-w-[1280px] mx-auto px-5 md:px-8 mb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <p className="font-display text-sm font-semibold text-[#302B28]">
          Less scrolling. Better decisions. Smarter shopping.
        </p>
        <p className="text-xs text-[#817970]">
          Curated sample catalog · Prices in INR
        </p>
      </div>

      <div className="relative overflow-hidden">
        <div className="animate-marquee flex items-center gap-8 text-sm text-[#817970]">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="inline-flex items-center gap-8 whitespace-nowrap shrink-0 font-medium"
            >
              <span className="text-[#302B28]">{item}</span>
              <span aria-hidden="true" className="text-[#E85D36]">
                /
              </span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
