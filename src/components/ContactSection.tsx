import { useState, useEffect, FormEvent } from 'react';
import { Copy, Check, ArrowUp, Send, Mail } from 'lucide-react';
import { CONTACT_INFO } from '../data/portfolioData';

interface InquiryRecord {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  sentAt: string;
}

interface ContactSectionProps {
  preselectedTopic: string;
}

const TOPICS = ['Full-Time Role', 'Internship', 'Collaboration', 'Project Question'];
const STORAGE_KEY = 'jaswanth_seemala_inquiries_v1';

export function ContactSection({ preselectedTopic }: ContactSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Full-Time Role');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [lastInquiry, setLastInquiry] = useState<InquiryRecord | null>(null);
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | 'draft' | null>(null);
  const [savedCount, setSavedCount] = useState(0);

  useEffect(() => {
    if (preselectedTopic && TOPICS.includes(preselectedTopic)) {
      setTopic(preselectedTopic);
    } else if (preselectedTopic) {
      setTopic('Full-Time Role');
    }
  }, [preselectedTopic]);

  useEffect(() => {
    try {
      const existing = localStorage.getItem(STORAGE_KEY);
      if (existing) {
        const parsed = JSON.parse(existing) as InquiryRecord[];
        setSavedCount(parsed.length);
      }
    } catch {
      // Ignore storage read errors
    }
  }, []);

  const handleCopy = async (value: string, field: 'email' | 'phone' | 'draft') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2200);
    } catch {
      setCopiedField(null);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setError('');

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setError('Please complete your name, email address, and project note.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    const record: InquiryRecord = {
      id: String(Date.now()),
      name: trimmedName,
      email: trimmedEmail,
      topic,
      message: trimmedMessage,
      sentAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const list: InquiryRecord[] = raw ? JSON.parse(raw) : [];
      const updated = [record, ...list];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setSavedCount(updated.length);
    } catch {
      // Continue with visual confirmation even if storage is unavailable
    }

    setLastInquiry(record);
    setSubmitted(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <footer className="w-full bg-white border-t border-zinc-200">
      <div
        id="contact"
        className="max-w-[1280px] mx-auto px-6 lg:px-10 py-16 lg:py-24 scroll-mt-16"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          {/* Left: Direct contact info */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <p className="text-sm text-zinc-500 mb-2">Contact</p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-zinc-950">
                Open to entry-level opportunities.
              </h2>
              <p className="mt-4 text-sm sm:text-base leading-relaxed text-zinc-600 max-w-[44ch]">
                I am actively applying for fresher Software Engineer, Web Developer, and
                Internship roles. Feel free to reach out about interviews, collaborations, or
                feedback on my projects.
              </p>

              <div className="mt-8 pt-6 border-t border-zinc-200 space-y-5">
                <div>
                  <p className="text-xs text-zinc-500 mb-1.5">Direct email</p>
                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href={`mailto:${CONTACT_INFO.email}`}
                      className="font-mono text-sm sm:text-base text-zinc-950 hover:text-[#2563EB] transition-colors break-all"
                    >
                      {CONTACT_INFO.email}
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopy(CONTACT_INFO.email, 'email')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-700 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0"
                    >
                      {copiedField === 'email' ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <p className="text-xs text-zinc-500 mb-1.5">Phone</p>
                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href={CONTACT_INFO.phoneHref}
                      className="font-mono text-sm sm:text-base text-zinc-950 tabular-nums hover:text-[#2563EB] transition-colors"
                    >
                      {CONTACT_INFO.phoneDisplay}
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopy(CONTACT_INFO.phoneDisplay, 'phone')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-700 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0"
                    >
                      {copiedField === 'phone' ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-zinc-100 flex flex-wrap items-center gap-6 text-sm text-zinc-600">
              <a
                href="https://github.com/jaswanthseemala"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-zinc-950 underline-offset-4 hover:underline"
              >
                GitHub
              </a>
              <a
                href="https://linkedin.com/in/jaswanthseemala"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-zinc-950 underline-offset-4 hover:underline"
              >
                LinkedIn
              </a>
              <a
                href="https://x.com/jaswanthseemala"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-zinc-950 underline-offset-4 hover:underline"
              >
                X / Twitter
              </a>
            </div>
          </div>

          {/* Right: Inquiry form */}
          <div className="lg:col-span-7">
            <div className="p-6 sm:p-8 rounded-2xl bg-[#F7F7F8] border border-zinc-200">
              {submitted ? (
                <div className="py-8 text-center space-y-4">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#2563EB]/10 text-[#2563EB]">
                    <Check className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-2xl font-semibold text-zinc-950">
                    Inquiry ready to send
                  </h3>
                  <p className="text-sm text-zinc-600 max-w-md mx-auto leading-relaxed">
                    Your note has been prepared for{' '}
                    <span className="font-mono text-zinc-900">{CONTACT_INFO.email}</span>
                    {savedCount > 0 ? ` (${savedCount} saved locally).` : '.'} Send it directly
                    via your email app so it reaches Jaswanth immediately.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                    {lastInquiry && (
                      <>
                        <a
                          href={`mailto:${CONTACT_INFO.email}?subject=${encodeURIComponent(
                            `[${lastInquiry.topic}] Message from ${lastInquiry.name}`
                          )}&body=${encodeURIComponent(
                            `Name: ${lastInquiry.name}\nEmail: ${lastInquiry.email}\nTopic: ${lastInquiry.topic}\n\n${lastInquiry.message}`
                          )}`}
                          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#2563EB] rounded-lg hover:bg-[#1D4ED8] transition-colors"
                        >
                          <Mail className="w-4 h-4" aria-hidden="true" />
                          Open in Email App
                        </a>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopy(
                              `To: ${CONTACT_INFO.email}\nSubject: [${lastInquiry.topic}] Message from ${lastInquiry.name}\nFrom: ${lastInquiry.email}\n\n${lastInquiry.message}`,
                              'draft'
                            )
                          }
                          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-zinc-800 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors"
                        >
                          {copiedField === 'draft' ? (
                            <>
                              <Check className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4" aria-hidden="true" />
                              Copy Message
                            </>
                          )}
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="px-4 py-2.5 text-sm font-medium text-zinc-700 hover:text-zinc-950 transition-colors"
                    >
                      Write another note
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-medium text-zinc-700 mb-1.5"
                      >
                        Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Alex Rivera"
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-200 rounded-lg text-zinc-950 placeholder:text-zinc-400 focus:border-[#2563EB] focus:outline-none transition-colors"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-medium text-zinc-700 mb-1.5"
                      >
                        Email
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="alex@company.com"
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-200 rounded-lg text-zinc-950 placeholder:text-zinc-400 focus:border-[#2563EB] focus:outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-zinc-700 mb-2">
                      Focus area
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {TOPICS.map((item) => {
                        const active = topic === item;
                        return (
                          <button
                            key={item}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setTopic(item)}
                            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                              active
                                ? 'bg-zinc-950 text-white border-zinc-950'
                                : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-400'
                            }`}
                          >
                            {item}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-medium text-zinc-700 mb-1.5"
                    >
                      Project brief
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Share details about the role, team, or question about my projects."
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-200 rounded-lg text-zinc-950 placeholder:text-zinc-400 focus:border-[#2563EB] focus:outline-none transition-colors resize-y"
                    />
                  </div>

                  {error && (
                    <p role="alert" className="text-xs font-medium text-red-700">
                      {error}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <span className="text-xs text-zinc-500">
                      Direct replies from India (IST · UTC+5:30)
                    </span>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-zinc-950 rounded-lg hover:bg-[#2563EB] transition-colors whitespace-nowrap"
                    >
                      <Send className="w-4 h-4" aria-hidden="true" />
                      Send message
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Quiet Copyright Bar */}
        <div className="mt-16 pt-8 border-t border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-zinc-500">
          <p>© {new Date().getFullYear()} Jaswanth Seemala. All rights reserved.</p>
          <a
            href="#top"
            className="inline-flex items-center gap-1.5 text-zinc-600 hover:text-zinc-950 transition-colors whitespace-nowrap"
          >
            Back to top
            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
