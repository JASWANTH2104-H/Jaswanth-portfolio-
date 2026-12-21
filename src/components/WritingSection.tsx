import { ArrowUpRight } from 'lucide-react';
import { ESSAYS, EssayItem } from '../data/portfolioData';

interface WritingSectionProps {
  onSelectEssay: (essay: EssayItem) => void;
}

export function WritingSection({ onSelectEssay }: WritingSectionProps) {
  return (
    <section
      id="notes"
      aria-labelledby="writing-heading"
      className="max-w-[1280px] mx-auto px-6 lg:px-10 py-16 lg:py-24 scroll-mt-20"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-zinc-200">
        <div>
          <p className="text-sm text-zinc-500 mb-2">Learning Notes</p>
          <h2
            id="writing-heading"
            className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-zinc-950"
          >
            Project Takeaways
          </h2>
        </div>
        <p className="text-sm text-zinc-600 max-w-[42ch]">
          Short reflections on what I learned while building Cryptography & Steganography,
          URL Analyzer, and Petis Care.
        </p>
      </div>

      <div className="divide-y divide-zinc-200 border-b border-zinc-200">
        {ESSAYS.map((essay) => (
          <button
            key={essay.id}
            type="button"
            onClick={() => onSelectEssay(essay)}
            className="w-full py-7 flex flex-col md:flex-row md:items-center justify-between gap-4 text-left group"
          >
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 text-xs text-zinc-500">
                <span>{essay.topic}</span>
                <span aria-hidden="true">·</span>
                <span>{essay.date}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{essay.readTime}</span>
              </div>
              <h3 className="mt-2 font-display text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950 group-hover:text-[#2563EB] transition-colors">
                {essay.title}
              </h3>
              <p className="mt-1.5 text-sm text-zinc-600 leading-relaxed">
                {essay.excerpt}
              </p>
            </div>

            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-700 group-hover:text-[#2563EB] transition-colors whitespace-nowrap shrink-0">
              Read note
              <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
