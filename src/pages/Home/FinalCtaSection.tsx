import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BlurFade } from '../../components/animations/MotionPrimitives';

export function FinalCtaSection() {
  return (
    <section className="py-16 md:py-22">
      <div className="max-w-[1280px] mx-auto px-5 md:px-8">
        <BlurFade>
          <div className="bg-[#302B28] text-white rounded-3xl px-6 py-14 md:px-14 md:py-16 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#F3D8CB]">
                Start Discovering
              </p>
              <h2
                className="mt-3 font-display text-3xl md:text-4xl font-bold leading-tight text-white"
                style={{ textWrap: 'balance' }}
              >
                Your next great purchase starts with one question.
              </h2>
              <p className="mt-3 text-base text-[#E8E5DE]/80">
                Let Findora AI help you discover the right product, compare every spec, and buy
                without second-guessing.
              </p>
            </div>

            <div className="shrink-0">
              <Link
                to="/assistant"
                className="inline-flex items-center gap-2.5 px-7 py-4 rounded-xl bg-[#E85D36] hover:bg-[#d4502b] text-white font-medium text-base transition-colors whitespace-nowrap"
              >
                <span>Try Your AI Assistant</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </BlurFade>
      </div>
    </section>
  );
}
