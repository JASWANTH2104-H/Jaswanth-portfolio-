import { useEffect } from 'react';
import { X, ArrowLeft } from 'lucide-react';
import { ProjectItem } from '../data/portfolioData';
import { CryptoStegDemo } from './demos/CryptoStegDemo';
import { UrlAnalyzerDemo } from './demos/UrlAnalyzerDemo';
import { PetisCareDemo } from './demos/PetisCareDemo';

interface LiveDemoModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onOpenDetails: (project: ProjectItem) => void;
}

export function LiveDemoModal({ project, onClose, onOpenDetails }: LiveDemoModalProps) {
  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="live-demo-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/75 backdrop-blur-sm p-4 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-[920px] max-h-[92vh] bg-white rounded-2xl border border-zinc-200 overflow-hidden flex flex-col">
        <div className="flex items-center justify-between gap-4 px-5 sm:px-8 py-4 border-b border-zinc-200 shrink-0">
          <div className="min-w-0">
            <p className="text-[11px] font-mono text-[#2563EB]">Interactive Live Demo</p>
            <h2
              id="live-demo-modal-title"
              className="font-display text-lg sm:text-xl font-semibold text-zinc-950 truncate"
            >
              {project.title}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onOpenDetails(project)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-700 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Overview
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close live demo modal"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-zinc-100 text-zinc-800 hover:bg-zinc-950 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto p-5 sm:p-8 flex-1">
          {project.id === 'cryptography-steganography' && <CryptoStegDemo />}
          {project.id === 'url-analyzer' && <UrlAnalyzerDemo />}
          {project.id === 'petis-care' && <PetisCareDemo />}
        </div>
      </div>
    </div>
  );
}
