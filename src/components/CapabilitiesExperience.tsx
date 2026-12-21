import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { SKILL_GROUPS, EDUCATION, CORE_COURSEWORK } from '../data/portfolioData';

export function CapabilitiesExperience() {
  const [expandedIndex, setExpandedIndex] = useState<string>(SKILL_GROUPS[0].number);

  return (
    <section className="w-full bg-white border-y border-zinc-200">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10 py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          {/* Technical Skills Column */}
          <div id="skills" className="lg:col-span-5 scroll-mt-24">
            <p className="text-sm text-zinc-500 mb-2">Technical Skills</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-zinc-950">
              Tools & foundations
            </h2>
            <p className="mt-4 text-sm sm:text-base text-zinc-600 leading-relaxed max-w-[46ch]">
              Languages, frameworks, and security concepts practiced across coursework and
              hands-on projects.
            </p>

            <div className="mt-8 border-t border-zinc-200 divide-y divide-zinc-200">
              {SKILL_GROUPS.map((group) => {
                const isOpen = expandedIndex === group.number;
                return (
                  <div key={group.number}>
                    <button
                      type="button"
                      onClick={() => setExpandedIndex(isOpen ? '' : group.number)}
                      aria-expanded={isOpen}
                      className="w-full py-5 flex items-center justify-between gap-4 text-left group"
                    >
                      <span className="flex items-baseline gap-3">
                        <span className="font-mono text-xs text-zinc-500 tabular-nums">
                          {group.number}.
                        </span>
                        <span className="font-display text-lg font-semibold text-zinc-950 group-hover:text-[#2563EB] transition-colors">
                          {group.title}
                        </span>
                      </span>
                      <ChevronDown
                        aria-hidden="true"
                        className={`w-4 h-4 text-zinc-400 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-zinc-950' : ''
                        }`}
                      />
                    </button>

                    {isOpen && (
                      <div className="pb-6 pl-7 space-y-3">
                        <p className="text-sm leading-relaxed text-zinc-600">
                          {group.summary}
                        </p>
                        <p className="font-mono text-xs text-zinc-700 leading-relaxed">
                          {group.items.join(' · ')}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Education & Coursework Column */}
          <div id="education" className="lg:col-span-7 scroll-mt-24">
            <p className="text-sm text-zinc-500 mb-2">Education</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-zinc-950">
              Academic background
            </h2>

            <div className="mt-8 border-t border-zinc-200 divide-y divide-zinc-200">
              {EDUCATION.map((item) => (
                <div
                  key={item.period}
                  className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6"
                >
                  <p className="sm:col-span-4 font-mono text-xs text-zinc-500 tabular-nums sm:pt-1">
                    {item.period}
                  </p>
                  <div className="sm:col-span-8">
                    <h3 className="font-display text-lg font-semibold text-zinc-950">
                      {item.degree}
                    </h3>
                    <p className="text-sm text-zinc-500 mt-0.5">
                      {item.institution} · {item.location}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                      {item.highlights}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Coursework Block */}
            <div className="mt-8 p-6 sm:p-7 rounded-2xl bg-[#F7F7F8] border border-zinc-200/90">
              <h3 className="font-display text-lg font-semibold text-zinc-950">
                Relevant Coursework
              </h3>
              <p className="mt-3 text-sm leading-loose text-zinc-700">
                {CORE_COURSEWORK.map((course, idx) => (
                  <span key={course}>
                    <span>{course}</span>
                    {idx < CORE_COURSEWORK.length - 1 && (
                      <span aria-hidden="true" className="mx-2 text-zinc-300">
                        ·
                      </span>
                    )}
                  </span>
                ))}
              </p>
            </div>

            {/* Honest Career Objective Box */}
            <div className="mt-6 p-6 sm:p-7 rounded-2xl bg-[#F7F7F8] border border-zinc-200/90">
              <h3 className="font-display text-lg font-semibold text-zinc-950">
                What I Am Looking For
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-zinc-600">
                An entry-level Software Engineer, Full-Stack Developer, or Application Security
                role where I can write reliable production code, learn from experienced mentors,
                and grow alongside a collaborative engineering team.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
