import { useEffect } from 'react';
import { X, ArrowLeft, ArrowRight, Play, Github, MessageSquare } from 'lucide-react';
import { ProjectItem } from '../data/portfolioData';
import { SmartImage } from './SmartImage';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onNavigate: (direction: 'prev' | 'next') => void;
  onInquire: (topic: string) => void;
  onOpenDemo: (project: ProjectItem) => void;
}

export function ProjectModal({ project, onClose, onNavigate, onInquire, onOpenDemo }: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowLeft') onNavigate('prev');
      if (event.key === 'ArrowRight') onNavigate('next');
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose, onNavigate]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/70 backdrop-blur-sm p-4 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-[960px] max-h-[92vh] bg-white rounded-2xl border border-zinc-200 overflow-hidden flex flex-col">
        {/* Top Modal Controls */}
        <div className="flex items-center justify-between gap-4 px-5 sm:px-8 py-4 border-b border-zinc-200 shrink-0">
          <div className="flex items-center gap-2 text-xs text-zinc-500 min-w-0 truncate">
            <span className="font-mono tabular-nums text-zinc-800">{project.index}</span>
            <span aria-hidden="true">·</span>
            <span>{project.typeLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{project.year}</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('prev')}
              aria-label="Previous project"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-zinc-200 text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('next')}
              aria-label="Next project"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-zinc-200 text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950 transition-colors"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project detail modal"
              className="ml-1 inline-flex items-center justify-center w-9 h-9 rounded-lg bg-zinc-100 text-zinc-800 hover:bg-zinc-950 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto flex-1">
          <div className="w-full aspect-[16/9] max-h-[380px] bg-zinc-100 overflow-hidden border-b border-zinc-200">
            <SmartImage
              src={project.imageUrl}
              alt={project.imageAlt}
              fallbackTitle={project.title}
              fallbackSubtitle={project.category}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="p-6 sm:p-10 space-y-8">
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
              <div className="max-w-2xl">
                <h2
                  id="project-modal-title"
                  className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-zinc-950"
                >
                  {project.title}
                </h2>
                <p className="mt-3 text-base leading-relaxed text-zinc-600">
                  {project.fullSummary}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => onOpenDemo(project)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#2563EB] rounded-lg hover:bg-[#1D4ED8] transition-colors whitespace-nowrap"
                >
                  <Play className="w-4 h-4" aria-hidden="true" />
                  Try Live Demo
                </button>
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-zinc-800 border border-zinc-200 rounded-lg hover:border-zinc-400 hover:bg-zinc-50 transition-colors whitespace-nowrap"
                >
                  <Github className="w-4 h-4" aria-hidden="true" />
                  GitHub
                </a>
              </div>
            </div>

            {/* Metadata strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-5 border-y border-zinc-200 text-sm">
              <div>
                <p className="text-xs text-zinc-500">Role</p>
                <p className="mt-1 font-medium text-zinc-950">{project.role}</p>
              </div>
              <div>
                <p className="text-xs text-zinc-500">Category</p>
                <p className="mt-1 font-medium text-zinc-950">{project.category}</p>
              </div>
              <div>
                <p className="text-xs text-zinc-500">Year</p>
                <p className="mt-1 font-mono text-zinc-950 tabular-nums">{project.year}</p>
              </div>
            </div>

            {/* Problem & Implementation */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-display text-lg font-semibold text-zinc-950">
                  Problem
                </h3>
                <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-zinc-600">
                  {project.problem}
                </p>
              </div>
              <div>
                <h3 className="font-display text-lg font-semibold text-zinc-950">
                  How I Built It
                </h3>
                <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-zinc-600">
                  {project.implementation}
                </p>
              </div>
            </div>

            {/* Key Learnings */}
            <div className="p-6 rounded-xl bg-zinc-50 border border-zinc-200/80">
              <h3 className="font-display text-base font-semibold text-zinc-950 mb-3">
                What I Learned
              </h3>
              <ul className="space-y-2 text-sm text-zinc-700 leading-relaxed">
                {project.learnings.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="text-zinc-400 select-none" aria-hidden="true">
                      –
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Stack & Inquiry */}
            <div className="pt-6 border-t border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-xs text-zinc-500">
                <span className="text-zinc-700 font-medium mr-2">Tech stack:</span>
                <span className="font-mono text-zinc-700">
                  {project.technologies.join(' · ')}
                </span>
              </p>

              <button
                type="button"
                onClick={() => onInquire('Project Question')}
                className="inline-flex items-center gap-2 text-sm font-medium text-[#2563EB] hover:text-[#1D4ED8] transition-colors whitespace-nowrap shrink-0"
              >
                <MessageSquare className="w-4 h-4" aria-hidden="true" />
                Ask about this project
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
