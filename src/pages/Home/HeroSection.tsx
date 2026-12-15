import { useState, type FormEvent } from 'react';
import { ArrowRight, ArrowUpRight, Sparkles } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { HERO_PROMPTS } from '../../data/products';

export function HeroSection() {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = query.trim();
    navigate(text ? `/assistant?q=${encodeURIComponent(text)}` : '/assistant');
  }

  return (
    <section aria-labelledby="home-heading" className="mx-auto max-w-[1280px] px-4 pt-5 sm:px-6 sm:pt-8 lg:px-8">
      <div className="grid overflow-hidden rounded-[1.75rem] bg-[#F5DBCB] lg:grid-cols-[1.14fr_1fr]">
        <div className="min-w-0 px-5 py-8 sm:px-9 sm:py-11 xl:px-12 xl:py-13">
          <h1 id="home-heading" className="text-[clamp(2.45rem,5.6vw,5.2rem)] font-bold leading-[0.98] tracking-[-0.055em] text-espresso">
            Find the right{' '}
            <span className="block text-[#923B2B]">product.</span>
          </h1>
          <p className="mt-5 max-w-sm text-base leading-relaxed text-[#5D453B] sm:text-lg">
            Tell Findora what you need and what you want to spend. Get a shortlist you can compare side by side.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 grid gap-2 rounded-2xl border border-[#D5A998] bg-white p-2 shadow-[0_8px_28px_rgba(70,39,26,0.08)] focus-within:border-[#923B2B] sm:grid-cols-[minmax(0,1fr)_auto]">
            <div className="flex min-w-0 items-center gap-2.5 px-2.5">
              <Sparkles className="size-5 shrink-0 text-[#923B2B]" aria-hidden="true" />
              <label htmlFor="home-shopping-query" className="sr-only">What are you shopping for?</label>
              <input
                id="home-shopping-query"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="A laptop under ₹60,000…"
                className="min-h-11 w-full min-w-0 bg-transparent text-base text-espresso outline-none placeholder:text-[#71645D] sm:text-sm"
              />
            </div>
            <button type="submit" className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-espresso px-4 text-sm font-semibold text-white transition-colors hover:bg-[#50352C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso">
              Ask Findora
              <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          </form>

          <div className="mt-5">
            <p className="mb-2 text-sm font-semibold text-[#5D453B]">Try an example</p>
            <div className="flex flex-wrap gap-2">
              {HERO_PROMPTS.map(({ label, query: exampleQuery }) => (
                <Link
                  key={label}
                  to={`/assistant?q=${encodeURIComponent(exampleQuery)}`}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[#CA9B89] px-2.5 py-1.5 text-xs font-medium text-[#50362E] transition-colors hover:bg-white/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
                >
                  {label}
                  <ArrowUpRight className="size-3 shrink-0" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="relative min-h-[240px] overflow-hidden bg-[#D1B9A6] sm:min-h-[340px]">
          <img
            src="/src/assets/images/hero_tech_flatlay_1797346039037.jpg"
            alt="Laptop, headphones, smartphone, and smartwatch on a stone tabletop"
            fetchPriority="high"
            className="absolute inset-0 size-full object-cover"
          />
          <Link
            to="/explore"
            className="absolute bottom-4 right-4 inline-flex min-h-11 items-center gap-4 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-espresso shadow-md transition-colors hover:bg-[#FFF1E8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso sm:bottom-6 sm:right-6"
          >
            Browse the catalog
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
