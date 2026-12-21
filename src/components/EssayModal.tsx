import { useEffect } from 'react';
import { X } from 'lucide-react';
import { EssayItem } from '../data/portfolioData';

interface EssayModalProps {
  essay: EssayItem | null;
  onClose: () => void;
}

export function EssayModal({ essay, onClose }: EssayModalProps) {
  useEffect(() => {
    if (!essay) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [essay, onClose]);

  if (!essay) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="essay-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/65 backdrop-blur-sm p-4 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-[720px] max-h-[88vh] bg-white rounded-2xl border border-zinc-200 overflow-hidden flex flex-col">
        <div className="flex items-center justify-between gap-4 px-6 sm:px-8 py-4 border-b border-zinc-200 shrink-0">
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <span>{essay.topic}</span>
            <span aria-hidden="true">·</span>
            <span>{essay.date}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{essay.readTime}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close essay reader"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-zinc-100 text-zinc-800 hover:bg-zinc-950 hover:text-white transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <article className="overflow-y-auto px-6 sm:px-10 py-8 sm:py-10">
          <h2
            id="essay-modal-title"
            className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-zinc-950"
          >
            {essay.title}
          </h2>
          <p className="mt-3 text-base text-zinc-500 leading-relaxed max-w-[60ch]">
            {essay.excerpt}
          </p>

          <div className="mt-8 pt-8 border-t border-zinc-200 space-y-5 text-[15px] sm:text-base leading-[1.7] text-zinc-700 max-w-[65ch]">
            {essay.paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          <div className="mt-10 pt-6 border-t border-zinc-100 flex items-center justify-between text-xs text-zinc-500">
            <span>Written by Jaswanth Seemala</span>
            <button
              type="button"
              onClick={onClose}
              className="font-medium text-zinc-900 hover:text-[#2563EB] transition-colors"
            >
              Close article
            </button>
          </div>
        </article>
      </div>
    </div>
  );
}
