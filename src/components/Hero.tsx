import { useState } from 'react';
import { ArrowDownRight, FileText, Download, Loader2 } from 'lucide-react';
import { HERO_HIGHLIGHTS, HERO_PORTRAIT } from '../data/portfolioData';
import { SmartImage } from './SmartImage';
import { buildResumeDocxBlob, triggerBlobDownload } from '../utils/fileExport';

interface HeroProps {
  onOpenResume: () => void;
}

const MARQUEE_ITEMS = [
  'Cryptography & Steganography',
  'URL Analyzer',
  'Petis Care',
  'Python & JavaScript',
  'Web Development',
  'Entry-Level Software Engineer',
];

export function Hero({ onOpenResume }: HeroProps) {
  const [downloadingCv, setDownloadingCv] = useState(false);

  const handleDownloadCv = async () => {
    setDownloadingCv(true);
    try {
      const blob = await buildResumeDocxBlob();
      triggerBlobDownload(blob, 'Jaswanth_Seemala_Resume.docx');
    } finally {
      setDownloadingCv(false);
    }
  };

  return (
    <section id="top" className="w-full">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10 pt-6 pb-8 lg:pt-8 lg:pb-10">
        {/* Balanced 2-column split using items-stretch */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left column: typographic hierarchy */}
          <div className="lg:col-span-7 flex flex-col justify-between py-2 lg:py-4">
            <div>
              <p className="text-sm font-medium text-zinc-500 mb-6 flex flex-wrap items-center gap-2">
                <span>Postgraduate (2026–2029)</span>
                <span aria-hidden="true">·</span>
                <span>Fresher</span>
                <span aria-hidden="true">·</span>
                <span>Seeking Software Roles</span>
              </p>

              <h1 className="font-display text-[clamp(2.4rem,4.5vw,4rem)] font-semibold tracking-[-0.03em] leading-[1.06] text-zinc-950 max-w-2xl">
                Building practical software across security and the web.
              </h1>

              <p className="mt-6 text-base lg:text-lg leading-relaxed text-zinc-600 max-w-[58ch]">
                Hi, I am Jaswanth Seemala, an aspiring software engineer eager to contribute to
                real-world engineering teams. I enjoy turning core computer science concepts into
                working projects—from encryption and URL safety tools to full-stack web apps.
              </p>
            </div>

            <div className="mt-8 lg:mt-10 flex flex-wrap items-center gap-5">
              <a
                href="#work"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-white bg-zinc-950 rounded-lg hover:bg-[#2563EB] transition-colors whitespace-nowrap shrink-0"
              >
                View My Projects
                <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={onOpenResume}
                className="inline-flex items-center gap-2 px-2 py-2.5 text-sm font-medium text-zinc-700 hover:text-zinc-950 underline underline-offset-4 decoration-zinc-300 hover:decoration-zinc-950 transition-colors whitespace-nowrap shrink-0"
              >
                <FileText className="w-4 h-4" aria-hidden="true" />
                View Resume
              </button>

              <button
                type="button"
                disabled={downloadingCv}
                onClick={() => void handleDownloadCv()}
                className="inline-flex items-center gap-1.5 px-2 py-2.5 text-sm font-medium text-[#2563EB] hover:text-[#1D4ED8] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
              >
                {downloadingCv ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Download className="w-4 h-4" aria-hidden="true" />
                )}
                Download CV (.docx)
              </button>
            </div>
          </div>

          {/* Right column: crisp professional headshot */}
          <div className="lg:col-span-5">
            <div className="relative h-[380px] sm:h-[440px] lg:h-[460px] w-full overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100">
              <SmartImage
                src={HERO_PORTRAIT.src}
                alt={HERO_PORTRAIT.alt}
                fallbackTitle="Jaswanth Seemala"
                fallbackSubtitle="Software Engineer"
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>
        </div>

        {/* Full-width 4-column fresher highlights strip below split */}
        <div className="mt-8 lg:mt-10 pt-6 border-t border-zinc-200 grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {HERO_HIGHLIGHTS.map((item) => (
            <div key={item.label}>
              <p className="font-mono text-2xl sm:text-3xl font-medium tracking-tight text-zinc-950 tabular-nums">
                {item.value}
              </p>
              <p className="mt-1.5 text-sm text-zinc-500">{item.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Subtle animated marquee ribbon acting as an editorial section divider */}
      <div
        aria-hidden="true"
        className="marquee-wrapper w-full overflow-hidden border-y border-zinc-200 bg-white py-3.5"
      >
        <div className="marquee-track">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-8 pr-8 text-sm text-zinc-500">
              {MARQUEE_ITEMS.map((item) => (
                <span key={`${dup}-${item}`} className="flex items-center gap-8 whitespace-nowrap">
                  <span>{item}</span>
                  <span className="text-zinc-300">·</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
