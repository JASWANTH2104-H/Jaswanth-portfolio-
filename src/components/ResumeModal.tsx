import { useEffect, useState } from 'react';
import { X, Printer, FileText, Download, Loader2, Check } from 'lucide-react';
import { EDUCATION, PROJECTS, CORE_COURSEWORK, CONTACT_INFO } from '../data/portfolioData';
import {
  buildResumeDocxBlob,
  buildResumeHtml,
  buildResumeText,
  downloadTextFile,
  triggerBlobDownload,
} from '../utils/fileExport';

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
}

export function ResumeModal({ open, onClose }: ResumeModalProps) {
  const [downloadingFormat, setDownloadingFormat] = useState<'docx' | 'txt' | 'html' | null>(null);
  const [downloadedFormat, setDownloadedFormat] = useState<'docx' | 'txt' | 'html' | null>(null);

  const handleDownloadResume = async (format: 'docx' | 'txt' | 'html') => {
    setDownloadingFormat(format);
    setDownloadedFormat(null);
    try {
      if (format === 'docx') {
        const blob = await buildResumeDocxBlob();
        triggerBlobDownload(blob, 'Jaswanth_Seemala_Resume.docx');
      } else if (format === 'txt') {
        downloadTextFile(buildResumeText(), 'Jaswanth_Seemala_Resume.txt', 'text/plain;charset=utf-8');
      } else {
        downloadTextFile(buildResumeHtml(), 'Jaswanth_Seemala_Resume.html', 'text/html;charset=utf-8');
      }
      setDownloadedFormat(format);
      setTimeout(() => setDownloadedFormat(null), 2500);
    } finally {
      setDownloadingFormat(null);
    }
  };

  useEffect(() => {
    if (!open) return;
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
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cv-modal-title"
      className="resume-print-overlay fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/65 backdrop-blur-sm p-4 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="resume-print-card relative w-full max-w-[780px] max-h-[88vh] bg-white rounded-2xl border border-zinc-200 overflow-hidden flex flex-col">
        <div className="resume-print-hide flex items-center justify-between gap-4 px-6 sm:px-8 py-4 border-b border-zinc-200 shrink-0">
          <span className="text-xs font-medium text-zinc-500">Fresher Resume</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                document.getElementById('docs')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#2563EB] border border-blue-200 bg-blue-50/50 rounded-lg hover:bg-blue-50 transition-colors whitespace-nowrap"
            >
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              Save to Google Docs
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-800 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close resume"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-zinc-100 text-zinc-800 hover:bg-zinc-950 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Direct File Download Bar */}
        <div className="resume-print-hide px-6 sm:px-8 py-3 bg-[#F7F7F8] border-b border-zinc-200 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <span className="text-xs font-medium text-zinc-600 inline-flex items-center gap-1.5">
            <Download className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
            Download as file:
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={downloadingFormat !== null}
              onClick={() => void handleDownloadResume('docx')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-zinc-950 rounded-lg hover:bg-[#2563EB] disabled:opacity-60 transition-colors"
            >
              {downloadingFormat === 'docx' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              ) : downloadedFormat === 'docx' ? (
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              Word (.docx)
            </button>
            <button
              type="button"
              disabled={downloadingFormat !== null}
              onClick={() => void handleDownloadResume('txt')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-800 bg-white border border-zinc-200 rounded-lg hover:border-zinc-400 disabled:opacity-60 transition-colors"
            >
              {downloadedFormat === 'txt' ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
              ) : (
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              Text (.txt)
            </button>
            <button
              type="button"
              disabled={downloadingFormat !== null}
              onClick={() => void handleDownloadResume('html')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-800 bg-white border border-zinc-200 rounded-lg hover:border-zinc-400 disabled:opacity-60 transition-colors"
            >
              {downloadedFormat === 'html' ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
              ) : (
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              HTML (.html)
            </button>
          </div>
        </div>

        <div className="resume-print-body overflow-y-auto px-6 sm:px-10 py-8 space-y-7">
          <div className="pb-5 border-b border-zinc-200">
            <h2
              id="cv-modal-title"
              className="font-display text-3xl font-semibold tracking-tight text-zinc-950"
            >
              Jaswanth Seemala
            </h2>
            <p className="mt-1.5 text-sm text-zinc-600 flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span>Postgraduate (2026–2029)</span>
              <span aria-hidden="true">·</span>
              <span>Fresher</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{CONTACT_INFO.phoneDisplay}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{CONTACT_INFO.email}</span>
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-zinc-950 mb-1.5">Career Objective</h3>
            <p className="text-sm text-zinc-600 leading-relaxed">
              Entry-level software engineer seeking a full-time developer role to apply strong
              foundations in Python, JavaScript, React, and security concepts while learning from
              an experienced engineering team.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-zinc-950 mb-3">Projects</h3>
            <div className="divide-y divide-zinc-100">
              {PROJECTS.map((project) => (
                <div key={project.id} className="py-3.5 first:pt-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-sm font-semibold text-zinc-950">{project.title}</p>
                    <p className="font-mono text-xs text-zinc-500 tabular-nums">{project.year}</p>
                  </div>
                  <p className="text-xs font-mono text-zinc-500 mt-0.5">
                    {project.technologies.join(' · ')}
                  </p>
                  <p className="text-sm text-zinc-600 mt-1.5 leading-relaxed">
                    {project.shortDescription}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-5 border-t border-zinc-200">
            <h3 className="text-sm font-semibold text-zinc-950 mb-3">Education</h3>
            {EDUCATION.slice(0, 1).map((edu) => (
              <div key={edu.period} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <p className="sm:col-span-3 font-mono text-xs text-zinc-500 tabular-nums pt-0.5">
                  {edu.period}
                </p>
                <div className="sm:col-span-9">
                  <p className="text-sm font-semibold text-zinc-950">{edu.degree}</p>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    {edu.institution} · {edu.location}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-5 border-t border-zinc-200">
            <div>
              <h3 className="text-sm font-semibold text-zinc-950 mb-1.5">Technical Skills</h3>
              <p className="text-sm text-zinc-600 leading-relaxed">
                Python · JavaScript · TypeScript · Java · SQL · HTML · CSS · React · Node.js · Git & GitHub · AES & LSB Steganography
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-zinc-950 mb-1.5">Coursework</h3>
              <p className="text-sm text-zinc-600 leading-relaxed">
                {CORE_COURSEWORK.join(' · ')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
