import {
  BrainCircuit,
  GitCompare,
  IndianRupee,
  MessageSquareText,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { BlurFade, NumberTicker, SpotlightCard } from '../../components/animations/MotionPrimitives';

const BENTO_FEATURES = [
  {
    title: 'Understands natural language',
    description:
      'Describe real situations like coding on campus, low-light portraits, or long-haul flights—no filter gymnastics required.',
    icon: MessageSquareText,
    span: 'md:col-span-2',
    accent: true,
    stat: { value: 100, suffix: '%', label: 'Plain-English intent capture' },
  },
  {
    title: 'Recommends based on budget',
    description:
      'Hard price ceilings in INR are respected first, surfacing high-value contenders without upsell clutter.',
    icon: IndianRupee,
    span: 'md:col-span-1',
    accent: false,
  },
  {
    title: 'Compares specifications',
    description:
      'Pinpoints the exact winner across processor, battery endurance, camera optics, and weight.',
    icon: GitCompare,
    span: 'md:col-span-1',
    accent: false,
  },
  {
    title: 'Analyzes customer reviews',
    description:
      'Distills hundreds of verified buyer notes into concise praise and recurring critiques.',
    icon: Sparkles,
    span: 'md:col-span-2',
    accent: false,
    stat: { value: 4200, suffix: '+', label: 'Verified sentiment signals synthesized' },
  },
  {
    title: 'Explains product recommendations',
    description:
      'Every match includes a clear rationale grounded in real specs and honest tradeoffs.',
    icon: BrainCircuit,
    span: 'md:col-span-1',
    accent: false,
  },
  {
    title: 'Learns user preferences',
    description:
      'Remembers your saved shortlist, category focus, and target budget across sessions.',
    icon: SlidersHorizontal,
    span: 'md:col-span-2',
    accent: true,
  },
];

export function AiDifferenceBento() {
  return (
    <section className="py-16 md:py-22 bg-[#F0EDE6]/45 border-t border-[#E8E5DE]">
      <div className="max-w-[1280px] mx-auto px-5 md:px-8">
        <BlurFade>
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E85D36]">
              The Findora AI Difference
            </p>
            <h2 className="mt-2 font-display text-2xl md:text-4xl font-bold text-[#302B28]">
              Built for clarity, not endless product feeds.
            </h2>
          </div>
        </BlurFade>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {BENTO_FEATURES.map((item, idx) => {
            const Icon = item.icon;
            return (
              <BlurFade key={item.title} delay={idx * 0.04} className={item.span}>
                <SpotlightCard
                  className={`h-full rounded-2xl border p-6 md:p-7 ${
                    item.accent
                      ? 'bg-[#F3D8CB]/35 border-[#E85D36]/20'
                      : 'bg-white border-[#E8E5DE]'
                  }`}
                >
                  <div className="flex flex-col justify-between h-full gap-6">
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-[#F7F5F0] border border-[#E8E5DE] flex items-center justify-center text-[#E85D36]">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <h3 className="mt-4 font-display text-lg font-semibold text-[#302B28]">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm text-[#817970] leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    {item.stat && (
                      <div className="pt-4 border-t border-[#E8E5DE]/80 flex items-baseline gap-3">
                        <span className="font-display text-2xl font-bold text-[#302B28]">
                          <NumberTicker value={item.stat.value} suffix={item.stat.suffix} />
                        </span>
                        <span className="text-xs text-[#817970]">{item.stat.label}</span>
                      </div>
                    )}
                  </div>
                </SpotlightCard>
              </BlurFade>
            );
          })}
        </div>
      </div>
    </section>
  );
}
