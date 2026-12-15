import { useState } from 'react';
import { Check, MessageSquare, SearchCheck, Scale } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { BlurFade } from '../../components/animations/MotionPrimitives';

const STEPS = [
  {
    number: '01',
    title: 'Describe',
    heading: 'Tell us your needs, budget, and preferences.',
    body: 'Write naturally—whether you need a quiet programming laptop under ₹60,000 or breathable travel headphones for long flights.',
    icon: MessageSquare,
    previewLabel: 'Natural language parsing',
    previewContent: {
      prompt: '“A laptop under ₹60,000 for programming with good battery”',
      chips: ['Category: Laptops', 'Max Budget: ₹60,000', 'Priority: Productivity & Battery'],
    },
  },
  {
    number: '02',
    title: 'Discover',
    heading: 'AI searches and evaluates products that match your requirements.',
    body: 'Findora AI calls verified catalog tools, scores specifications against your budget, and filters out mismatched options.',
    icon: SearchCheck,
    previewLabel: 'Catalog scoring & matching',
    previewContent: {
      prompt: 'Evaluated 16 curated essentials · Ranked top 2 under ₹60,000',
      chips: ['ZenBook Air 14 OLED · 95% match', 'ThinkCraft E14 Gen 5 · 91% match'],
    },
  },
  {
    number: '03',
    title: 'Decide',
    heading: 'Compare your options and choose confidently.',
    body: 'Inspect side-by-side spec tables, review sentiment summaries, and clear tradeoffs before clicking through to purchase.',
    icon: Scale,
    previewLabel: 'Objective comparison verdict',
    previewContent: {
      prompt: 'ZenBook Air 14 leads in screen & battery; ThinkCraft leads in keyboard ergonomics & upgradeability.',
      chips: ['91% Positive Review Sentiment', 'Clear Pros & Cons'],
    },
  },
];

export function HowItWorks() {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = STEPS[activeIndex];

  return (
    <section id="how-it-works" className="py-16 md:py-22 bg-[#F0EDE6]/60 border-y border-[#E8E5DE]">
      <div className="max-w-[1280px] mx-auto px-5 md:px-8">
        <BlurFade>
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E85D36]">
              How It Works
            </p>
            <h2 className="mt-2 font-display text-2xl md:text-4xl font-bold text-[#302B28]">
              From a plain-English question to a confident decision.
            </h2>
          </div>
        </BlurFade>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Interactive Step List */}
          <div className="lg:col-span-6 space-y-3">
            {STEPS.map((step, idx) => {
              const Icon = step.icon;
              const isActive = idx === activeIndex;
              return (
                <button
                  key={step.number}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  onMouseEnter={() => setActiveIndex(idx)}
                  className={`w-full text-left p-5 md:p-6 rounded-2xl border transition-all cursor-pointer ${
                    isActive
                      ? 'bg-white border-[#302B28]/25 shadow-[0_10px_28px_rgba(48,43,40,0.06)]'
                      : 'bg-transparent border-transparent hover:bg-white/60'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <span
                      className={`font-mono text-xs font-semibold px-2.5 py-1 rounded-md shrink-0 ${
                        isActive
                          ? 'bg-[#E85D36] text-white'
                          : 'bg-[#E8E5DE] text-[#817970]'
                      }`}
                    >
                      {step.number}
                    </span>
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#817970]">
                          {step.title}
                        </span>
                        <Icon
                          className={`w-4 h-4 ${isActive ? 'text-[#E85D36]' : 'text-[#817970]'}`}
                          aria-hidden="true"
                        />
                      </div>
                      <h3 className="mt-1.5 font-display text-lg font-semibold text-[#302B28]">
                        {step.heading}
                      </h3>
                      <p className="mt-1.5 text-sm text-[#817970] leading-relaxed">
                        {step.body}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Sticky Editorial Storytelling Visual */}
          <div className="lg:col-span-6 lg:sticky lg:top-24">
            <div className="bg-white border border-[#E8E5DE] rounded-2xl p-6 md:p-8 shadow-[0_12px_36px_rgba(48,43,40,0.05)]">
              <div className="flex items-center justify-between pb-4 border-b border-[#E8E5DE]">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#E85D36]">
                  Step {current.number} · {current.title}
                </span>
                <span className="text-xs text-[#817970]">{current.previewLabel}</span>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={current.number}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className="pt-6 space-y-5"
                >
                  <div className="p-5 rounded-xl bg-[#F7F5F0] border border-[#E8E5DE]">
                    <p className="text-xs font-medium text-[#817970] mb-1.5">
                      Live workflow snapshot
                    </p>
                    <p className="font-display text-base md:text-lg font-semibold text-[#302B28] leading-snug">
                      {current.previewContent.prompt}
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    {current.previewContent.chips.map((line) => (
                      <div
                        key={line}
                        className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[#F3D8CB]/40 border border-[#F3D8CB]"
                      >
                        <Check className="w-4 h-4 text-[#27845B] shrink-0" />
                        <span className="text-sm font-medium text-[#302B28]">{line}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
