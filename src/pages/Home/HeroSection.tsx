import { useState, type FormEvent } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { HERO_PROMPTS } from '../../data/products';
import { ShimmerButton, WordRotate } from '../../components/animations/MotionPrimitives';

export function HeroSection() {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const navigate = useNavigate();

  const submitQuery = (text: string) => {
    const clean = text.trim();
    if (!clean) {
      navigate('/assistant');
      return;
    }
    navigate(`/assistant?q=${encodeURIComponent(clean)}`);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    submitQuery(query);
  };

  return (
    <section className="relative pt-10 pb-16 md:pt-14 md:pb-20 overflow-hidden">
      <div className="max-w-[1280px] mx-auto px-5 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Editorial Column */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="text-xs font-semibold tracking-[0.14em] uppercase text-[#E85D36]"
            >
              Your personal AI shopping expert
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
              className="mt-4 font-display font-bold text-[#302B28] leading-[1.08] tracking-tight"
              style={{
                fontSize: 'clamp(2.25rem, 4.1vw, 3.65rem)',
                textWrap: 'balance',
              }}
            >
              Find the right product.{' '}
              <span className="text-[#817970] font-semibold">
                <span className="whitespace-nowrap">Without the</span>{' '}
                <WordRotate
                  words={['endless searching.', 'spec guesswork.', 'paid bias.']}
                  className="text-[#302B28]"
                />
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="mt-5 text-base md:text-lg text-[#817970] max-w-xl leading-relaxed"
            >
              Tell us what you need, what you love, and what you want to spend. Let AI discover the
              products that make sense for you.
            </motion.p>

            {/* Conversational Search Component */}
            <motion.form
              onSubmit={handleSubmit}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
              className={`mt-8 bg-white rounded-2xl border p-2 transition-all ${
                focused
                  ? 'border-[#E85D36] shadow-[0_12px_36px_rgba(232,93,54,0.12)]'
                  : 'border-[#E8E5DE] shadow-[0_8px_24px_rgba(48,43,40,0.04)]'
              }`}
            >
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <div className="flex items-center gap-3 flex-1 px-3 py-2">
                  <Sparkles className="w-5 h-5 text-[#E85D36] shrink-0" aria-hidden="true" />
                  <input
                    type="text"
                    value={query}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="What are you looking for today?"
                    aria-label="Describe what product you are looking for"
                    className="w-full bg-transparent text-sm md:text-base text-[#302B28] placeholder:text-[#817970] focus:outline-none"
                  />
                </div>
                <ShimmerButton type="submit" className="py-3 px-5 rounded-xl">
                  <span>Ask Findora</span>
                  <ArrowRight className="w-4 h-4" />
                </ShimmerButton>
              </div>
            </motion.form>

            {/* Clickable Example Prompts */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.45, delay: 0.22 }}
              className="mt-4 flex flex-wrap items-center gap-2"
            >
              <span className="text-xs font-medium text-[#817970] mr-1">Try asking:</span>
              {HERO_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => submitQuery(prompt)}
                  className="px-3 py-1.5 rounded-lg bg-[#F0EDE6] hover:bg-[#F3D8CB] border border-[#E8E5DE] text-xs font-medium text-[#302B28] transition-colors cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </motion.div>
          </div>

          {/* Right Editorial Photography Composition */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 relative flex flex-col"
          >
            <div className="relative flex-1 min-h-[340px] lg:min-h-[440px] rounded-2xl overflow-hidden border border-[#E8E5DE] bg-[#F0EDE6]">
              <img
                src="/src/assets/images/hero_tech_flatlay_1797346039037.jpg"
                alt="Curated laptop, headphones, smartphone, and titanium smartwatch on warm travertine stone"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#302B28]/75 via-[#302B28]/15 to-transparent" />

              {/* Restrained editorial overlay notes */}
              <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                <div className="bg-white/92 backdrop-blur-sm border border-[#E8E5DE] rounded-lg px-3 py-1.5 text-xs font-medium text-[#302B28]">
                  Matched to your budget
                </div>
                <div className="bg-[#302B28]/88 backdrop-blur-sm text-white rounded-lg px-3 py-1.5 text-xs font-medium">
                  Best value found
                </div>
              </div>

              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
                <div className="text-white">
                  <p className="text-xs uppercase tracking-wider text-[#F3D8CB] font-medium">
                    AI Recommendation
                  </p>
                  <p className="mt-1 font-display text-lg font-semibold leading-snug">
                    16 curated hardware &amp; lifestyle essentials scored on real specs
                  </p>
                </div>
              </div>
            </div>

            {/* Subtle secondary inset photography strip */}
            <div className="mt-3 grid grid-cols-3 gap-3">
              {[
                {
                  img: '/src/assets/images/product_laptop_pro_1797346039080.jpg',
                  label: 'Laptops · From ₹52,490',
                  to: '/explore?category=Laptops',
                },
                {
                  img: '/src/assets/images/product_headphones_studio_1797346040755.jpg',
                  label: 'Audio · ANC Travel',
                  to: '/explore?category=Audio',
                },
                {
                  img: '/src/assets/images/product_running_sneakers_1797346041988.jpg',
                  label: 'Sports · From ₹2,899',
                  to: '/explore?category=Sports',
                },
              ].map((tile) => (
                <button
                  key={tile.label}
                  type="button"
                  onClick={() => navigate(tile.to)}
                  className="group relative aspect-[4/3] rounded-xl overflow-hidden border border-[#E8E5DE] bg-[#F0EDE6] text-left cursor-pointer"
                >
                  <img
                    src={tile.img}
                    alt={tile.label}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#302B28]/75 via-transparent to-transparent" />
                  <span className="absolute bottom-2 left-2.5 right-2 text-[11px] font-medium text-white truncate">
                    {tile.label}
                  </span>
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
