import { useState, useMemo } from 'react';
import { ExternalLink, Play, Github, LayoutGrid, List, ArrowUpRight } from 'lucide-react';
import { PROJECTS, ProjectCategory, ProjectItem } from '../data/portfolioData';
import { SmartImage } from './SmartImage';

interface ProjectShowcaseProps {
  onSelectProject: (project: ProjectItem) => void;
  onOpenDemo: (project: ProjectItem) => void;
}

const CATEGORIES: ProjectCategory[] = ['All', 'Security', 'Web App'];

export function ProjectShowcase({ onSelectProject, onOpenDemo }: ProjectShowcaseProps) {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('All');
  const [viewMode, setViewMode] = useState<'grid' | 'index'>('grid');

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'All') return PROJECTS;
    return PROJECTS.filter((project) => project.category === activeCategory);
  }, [activeCategory]);

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="max-w-[1280px] mx-auto px-6 lg:px-10 py-16 lg:py-24 scroll-mt-16"
    >
      {/* Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-zinc-200">
        <div>
          <p className="text-sm text-zinc-500 mb-2 flex items-center gap-2">
            <span>Selected Builds</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-zinc-700">2025–2026</span>
          </p>
          <h2
            id="work-heading"
            className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-zinc-950"
          >
            Project Showcase
          </h2>
        </div>

        <p className="text-sm sm:text-base text-zinc-600 max-w-[46ch]">
          Academic and personal projects built while learning cryptography, web security, and
          full-stack development. Select any card to read how it was built.
        </p>
      </div>

      {/* Interactive Filter & View Toolbar */}
      <div className="mt-6 mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filter projects by category"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-zinc-200/60 rounded-lg w-fit"
        >
          {CATEGORIES.map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => setActiveCategory(category)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-white text-zinc-950 shadow-sm'
                    : 'text-zinc-600 hover:text-zinc-950'
                }`}
              >
                {category === 'All' ? 'All Projects' : category}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-5">
          <span className="text-sm text-zinc-500 font-mono tabular-nums whitespace-nowrap">
            {filteredProjects.length} {filteredProjects.length === 1 ? 'project' : 'projects'}
          </span>

          <div
            role="group"
            aria-label="Switch showcase layout"
            className="inline-flex items-center gap-1 p-1 bg-zinc-200/60 rounded-lg"
          >
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-pressed={viewMode === 'grid'}
              aria-label="Grid view"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'grid'
                  ? 'bg-white text-zinc-950 shadow-sm'
                  : 'text-zinc-600 hover:text-zinc-950'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
              Grid
            </button>
            <button
              type="button"
              onClick={() => setViewMode('index')}
              aria-pressed={viewMode === 'index'}
              aria-label="Index list view"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'index'
                  ? 'bg-white text-zinc-950 shadow-sm'
                  : 'text-zinc-600 hover:text-zinc-950'
              }`}
            >
              <List className="w-3.5 h-3.5" aria-hidden="true" />
              Index
            </button>
          </div>
        </div>
      </div>

      {viewMode === 'grid' ? (
        /* Responsive 3-Column Project Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => (
            <article
              key={project.id}
              className="group flex flex-col bg-white rounded-2xl border border-zinc-200 overflow-hidden transition-colors duration-200 hover:border-zinc-400"
            >
              <button
                type="button"
                onClick={() => onSelectProject(project)}
                aria-label={`Read details for ${project.title}`}
                className="relative block w-full aspect-[4/3] overflow-hidden bg-zinc-100 text-left focus-visible:outline-offset-[-2px]"
              >
                <SmartImage
                  src={project.imageUrl}
                  alt={project.imageAlt}
                  fallbackTitle={project.title}
                  fallbackSubtitle={project.category}
                  className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                />
              </button>

              <div className="flex flex-col flex-1 p-5 sm:p-6">
                {/* Quiet unboxed metadata line */}
                <div className="flex items-center gap-2 text-xs text-zinc-500">
                  <span className="font-mono tabular-nums text-zinc-600">
                    {project.index}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{project.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{project.year}</span>
                </div>

                <h3 className="mt-2.5 font-display text-xl font-semibold tracking-tight text-zinc-950">
                  <button
                    type="button"
                    onClick={() => onSelectProject(project)}
                    className="text-left hover:text-[#2563EB] transition-colors"
                  >
                    {project.title}
                  </button>
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-zinc-600 flex-1">
                  {project.shortDescription}
                </p>

                {/* Unboxed typographic technology tags */}
                <div className="mt-5 pt-4 border-t border-zinc-100">
                  <p className="text-xs leading-relaxed text-zinc-500">
                    <span className="sr-only">Technologies used: </span>
                    {project.technologies.map((tech, idx) => (
                      <span key={tech}>
                        <span className="font-mono text-zinc-700">{tech}</span>
                        {idx < project.technologies.length - 1 && (
                          <span aria-hidden="true" className="mx-1.5 text-zinc-300">
                            ·
                          </span>
                        )}
                      </span>
                    ))}
                  </p>
                </div>

                {/* Live Demo, GitHub Repository & Details Links */}
                <div className="mt-4 pt-3.5 border-t border-zinc-100 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-4 min-w-0">
                    <button
                      type="button"
                      onClick={() => onOpenDemo(project)}
                      aria-label={`Try live demo for ${project.title}`}
                      className="inline-flex items-center gap-1.5 py-1.5 text-xs font-medium text-[#2563EB] hover:text-[#1D4ED8] transition-colors whitespace-nowrap shrink-0"
                    >
                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                      Try Live Demo
                    </button>
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 py-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-950 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Github className="w-3.5 h-3.5" aria-hidden="true" />
                      GitHub
                    </a>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectProject(project)}
                    className="inline-flex items-center gap-1 py-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-950 transition-colors whitespace-nowrap shrink-0"
                  >
                    Details
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        /* Structured Index List View */
        <div className="bg-white rounded-2xl border border-zinc-200 overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b border-zinc-200 text-xs font-medium text-zinc-500">
                <th className="py-3.5 px-5 font-mono font-normal">No.</th>
                <th className="py-3.5 px-4 font-medium">Project</th>
                <th className="py-3.5 px-4 font-medium">Technologies</th>
                <th className="py-3.5 px-4 font-medium">Year</th>
                <th className="py-3.5 px-5 font-medium text-right">Links</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filteredProjects.map((project) => (
                <tr key={project.id} className="hover:bg-zinc-50/90 transition-colors">
                  <td className="py-4 px-5 font-mono text-xs text-zinc-500 tabular-nums align-top">
                    {project.index}
                  </td>
                  <td className="py-4 px-4 align-top">
                    <button
                      type="button"
                      onClick={() => onSelectProject(project)}
                      className="text-left group"
                    >
                      <span className="block font-display text-base font-semibold text-zinc-950 group-hover:text-[#2563EB] transition-colors">
                        {project.title}
                      </span>
                      <span className="block text-xs text-zinc-500 mt-0.5">
                        {project.typeLabel} · {project.category}
                      </span>
                    </button>
                  </td>
                  <td className="py-4 px-4 text-xs text-zinc-600 align-top max-w-[260px]">
                    <span className="font-mono">
                      {project.technologies.slice(0, 4).join(' · ')}
                    </span>
                  </td>
                  <td className="py-4 px-4 font-mono text-xs text-zinc-600 tabular-nums align-top whitespace-nowrap">
                    {project.year}
                  </td>
                  <td className="py-4 px-5 text-right align-top whitespace-nowrap">
                    <div className="inline-flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => onOpenDemo(project)}
                        aria-label={`Try live demo for ${project.title}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:text-[#1D4ED8] transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        Live Demo
                      </button>
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-zinc-600 hover:text-zinc-950 transition-colors"
                      >
                        <Github className="w-3.5 h-3.5" aria-hidden="true" />
                        Code
                      </a>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
