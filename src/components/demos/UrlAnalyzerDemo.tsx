import { useState } from 'react';
import { ShieldCheck, AlertTriangle, ShieldAlert, Search } from 'lucide-react';
import { analyzeUrl, UrlAnalysisResult } from '../../utils/securityTools';

const SAMPLES = [
  { label: 'Clean HTTPS', url: 'https://github.com/jaswanthseemala' },
  { label: 'Phishing Link', url: 'http://secure-login@192.168.1.45/verify-account/reset?id=982' },
  { label: 'Punycode Trap', url: 'https://xn--pypal-4ve.com/signin/wallet' },
  { label: 'Shortened URL', url: 'https://bit.ly/3xAbCdE' },
];

export function UrlAnalyzerDemo() {
  const [input, setInput] = useState(SAMPLES[1].url);
  const [result, setResult] = useState<UrlAnalysisResult>(() => analyzeUrl(SAMPLES[1].url));

  const runAnalysis = (value: string) => {
    setInput(value);
    setResult(analyzeUrl(value));
  };

  const verdictStyle =
    result.verdict === 'High Risk'
      ? 'bg-red-50 text-red-800 border-red-200'
      : result.verdict === 'Caution'
        ? 'bg-amber-50 text-amber-800 border-amber-200'
        : 'bg-emerald-50 text-emerald-800 border-emerald-200';

  const barColor =
    result.verdict === 'High Risk'
      ? 'bg-red-600'
      : result.verdict === 'Caution'
        ? 'bg-amber-500'
        : 'bg-emerald-600';

  return (
    <div className="space-y-5">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          runAnalysis(input);
        }}
        className="flex flex-col sm:flex-row gap-2.5"
      >
        <label htmlFor="url-analyzer-input" className="sr-only">
          URL to analyze
        </label>
        <input
          id="url-analyzer-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Paste a suspicious link (analyzed safely as text)..."
          className="flex-1 px-3.5 py-2.5 text-sm font-mono bg-white border border-zinc-200 rounded-lg text-zinc-950 focus:border-[#2563EB] focus:outline-none"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-zinc-950 rounded-lg hover:bg-[#2563EB] transition-colors shrink-0"
        >
          <Search className="w-4 h-4" aria-hidden="true" />
          Analyze URL
        </button>
      </form>

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-zinc-500">Try sample:</span>
        {SAMPLES.map((sample) => (
          <button
            key={sample.label}
            type="button"
            onClick={() => runAnalysis(sample.url)}
            className="px-2.5 py-1 rounded-md border border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-400 hover:text-zinc-950 transition-colors"
          >
            {sample.label}
          </button>
        ))}
      </div>

      {!result.valid ? (
        <div role="alert" className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
          {result.error}
        </div>
      ) : (
        <div className="space-y-5">
          {/* Risk Verdict Strip */}
          <div className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${verdictStyle}`}>
            <div className="flex items-center gap-3">
              {result.verdict === 'High Risk' ? (
                <ShieldAlert className="w-6 h-6 shrink-0" aria-hidden="true" />
              ) : result.verdict === 'Caution' ? (
                <AlertTriangle className="w-6 h-6 shrink-0" aria-hidden="true" />
              ) : (
                <ShieldCheck className="w-6 h-6 shrink-0" aria-hidden="true" />
              )}
              <div>
                <p className="text-sm font-semibold">{result.verdict}</p>
                <p className="text-xs opacity-80">
                  Static text inspection only — the destination URL is never fetched.
                </p>
              </div>
            </div>
            <div className="sm:text-right shrink-0">
              <p className="font-mono text-2xl font-semibold tabular-nums leading-none">
                {result.riskScore}
                <span className="text-xs font-normal opacity-75">/100</span>
              </p>
              <div className="mt-1.5 w-28 h-1.5 rounded-full bg-black/10 overflow-hidden sm:ml-auto">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                  style={{ width: `${Math.max(4, result.riskScore)}%` }}
                />
              </div>
            </div>
          </div>

          {/* URL Anatomy */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-zinc-50 border border-zinc-200">
              <p className="text-zinc-500">Protocol</p>
              <p className="mt-1 font-mono text-zinc-950 truncate">{result.protocol}</p>
            </div>
            <div className="p-3 rounded-lg bg-zinc-50 border border-zinc-200">
              <p className="text-zinc-500">Hostname</p>
              <p className="mt-1 font-mono text-zinc-950 truncate" title={result.hostname}>
                {result.hostname}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-zinc-50 border border-zinc-200">
              <p className="text-zinc-500">Port</p>
              <p className="mt-1 font-mono text-zinc-950">{result.port}</p>
            </div>
            <div className="p-3 rounded-lg bg-zinc-50 border border-zinc-200">
              <p className="text-zinc-500">Path</p>
              <p className="mt-1 font-mono text-zinc-950 truncate" title={result.pathname}>
                {result.pathname}
              </p>
            </div>
          </div>

          {/* Heuristic Findings */}
          <div>
            <h4 className="text-xs font-semibold text-zinc-900 mb-2.5">
              Heuristic Breakdown ({result.findings.length})
            </h4>
            <ul className="space-y-2">
              {result.findings.map((finding) => (
                <li
                  key={finding.id}
                  className="p-3 rounded-lg border border-zinc-200 bg-white flex items-start gap-2.5 text-xs"
                >
                  <span
                    aria-hidden="true"
                    className={`mt-1 w-2 h-2 rounded-full shrink-0 ${
                      finding.severity === 'risk'
                        ? 'bg-red-500'
                        : finding.severity === 'warn'
                          ? 'bg-amber-500'
                          : 'bg-emerald-500'
                    }`}
                  />
                  <div>
                    <p className="font-semibold text-zinc-900">{finding.label}</p>
                    <p className="text-zinc-600 mt-0.5 leading-relaxed">{finding.detail}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
