import { ArrowRight, MessageSquare, SearchCheck, Scale } from 'lucide-react';
import { Link } from 'react-router-dom';

const STEPS = [
  {
    title: 'Describe what you need',
    description: 'Share your budget, what you’ll use the product for, and the features you care about.',
    icon: MessageSquare,
  },
  {
    title: 'Review your shortlist',
    description: 'See suggested products and what makes each option a fit for your search.',
    icon: SearchCheck,
  },
  {
    title: 'Compare your favorites',
    description: 'Put your top picks side by side to check prices, specs, and tradeoffs.',
    icon: Scale,
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-it-works-heading" className="scroll-mt-20 px-4 pb-14 sm:px-6 sm:pb-20 lg:px-8">
      <div className="mx-auto max-w-[1216px] rounded-[1.75rem] bg-espresso px-6 py-9 text-white sm:px-9 sm:py-12 lg:px-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id="how-it-works-heading" className="text-3xl font-bold leading-tight sm:text-4xl">
            How Findora works
          </h2>
          <Link to="/assistant" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/25 px-4 text-sm font-semibold transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
            Start a search
            <ArrowRight className="size-4 text-[#F5C9B4]" aria-hidden="true" />
          </Link>
        </div>

        <ol className="mt-6 grid gap-5 sm:mt-8 sm:grid-cols-3 sm:gap-6">
          {STEPS.map(({ title, description, icon: Icon }) => (
            <li key={title} className="border-t border-white/20 pt-5">
              <Icon className="size-5 text-[#F5C9B4]" aria-hidden="true" />
              <h3 className="mt-3 text-base font-bold sm:text-lg">{title}</h3>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#E5D5CA]">{description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
