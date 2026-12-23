import { useState } from 'react';
import { ArrowUp, ArrowUpRight, Check, Copy, Github, Linkedin, Mail } from 'lucide-react';
import { PROFILE } from '../data/profile';

const QUICK_LINKS = [
  { href: '#village', label: 'Village' },
  { href: '#theme-music', label: 'Theme Music' },
  { href: '#systems', label: 'Systems' },
  { href: '#skills', label: 'Skills' },
  { href: '#certificates', label: 'Certificates' },
];

export function ContactSection() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  return (
    <footer
      id="connect"
      className="relative z-10 border-t border-white/15 bg-transparent py-28 md:py-36"
    >
      <div className="relative z-20 mx-auto max-w-7xl px-6 md:px-10">
        <div className="grid grid-cols-1 items-end gap-12 lg:grid-cols-12">
          <div className="flex flex-col justify-between lg:col-span-6 [text-shadow:0_2px_18px_rgba(0,0,0,0.95)]">
            <div>
              <h2 className="text-4xl font-bold leading-[0.98] text-white md:text-6xl">
                Let&apos;s build fast inference &amp; autonomous agent systems.
              </h2>
              <p className="mt-6 max-w-[50ch] text-base leading-relaxed text-[#E5E7EB]">
                Open to GPU systems, LLM inference optimization, and AI backend engineering
                opportunities. Every benchmark and certificate is backed by source code or an
                official verification URL.
              </p>
            </div>

            <nav
              aria-label="Footer section links"
              className="mt-10 flex flex-wrap items-center gap-6 font-mono text-xs uppercase tracking-[0.12em]"
            >
              {QUICK_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="inline-flex items-center gap-1.5 border-b border-transparent pb-1 text-white/80 transition-colors hover:border-[#DC143C] hover:text-white"
                >
                  {link.href === '#village' && <ArrowUp className="h-3 w-3 text-[#DC143C]" />}
                  <span>{link.label}</span>
                </a>
              ))}
            </nav>
          </div>

          {/* Transparent Hairline Transmission List Merged Into Background */}
          <div className="flex flex-col justify-between border-t border-white/25 bg-transparent lg:col-span-6 [text-shadow:0_2px_14px_rgba(0,0,0,0.95)]">
            <div className="divide-y divide-white/15">
              <a
                href={`mailto:${PROFILE.email}`}
                className="flex items-center justify-between py-5 text-white transition-colors hover:text-[#FF3B5C]"
              >
                <span className="flex items-center gap-3 font-mono text-xs sm:text-sm">
                  <Mail className="h-4 w-4 text-[#DC143C]" />
                  {PROFILE.email}
                </span>
                <ArrowUpRight className="h-4 w-4 text-white/65" />
              </a>

              <button
                type="button"
                onClick={handleCopy}
                className="flex w-full items-center justify-between py-5 font-mono text-xs text-white transition-colors hover:text-[#FF3B5C]"
              >
                <span className="flex items-center gap-3">
                  {copied ? (
                    <Check className="h-4 w-4 text-[#DC143C]" />
                  ) : (
                    <Copy className="h-4 w-4 text-[#DC143C]" />
                  )}
                  <span className="uppercase tracking-[0.12em]">
                    {copied ? 'Copied to Clipboard' : 'Copy Email Address'}
                  </span>
                </span>
                <span className={copied ? 'text-[#DC143C]' : 'text-white/65'}>
                  {copied ? 'OK' : 'COPY'}
                </span>
              </button>

              <div className="grid grid-cols-2 divide-x divide-white/15">
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between py-5 pr-5 font-mono text-xs text-white transition-colors hover:text-[#FF3B5C]"
                >
                  <span className="flex items-center gap-2.5">
                    <Github className="h-4 w-4 text-[#DC143C]" />
                    GitHub
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-white/65" />
                </a>

                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between py-5 pl-5 font-mono text-xs text-white transition-colors hover:text-[#FF3B5C]"
                >
                  <span className="flex items-center gap-2.5">
                    <Linkedin className="h-4 w-4 text-[#DC143C]" />
                    LinkedIn
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-white/65" />
                </a>
              </div>
            </div>

            <div className="border-t border-white/15 py-4 font-mono text-[11px] uppercase tracking-[0.14em] text-white/70">
              {PROFILE.name} · {PROFILE.registrationId} · {PROFILE.hardwareTarget}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
