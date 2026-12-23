import { useEffect, useRef } from 'react';
import { ArrowDown } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { TIMELINE } from '../data/narration';

interface Village3DStageProps {
  minimalMode?: boolean;
}

export function Village3DStage({ minimalMode = false }: Village3DStageProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Enforce continuous muted loop playback for the Konoha hero video
  useEffect(() => {
    if (minimalMode) return;
    const vid = videoRef.current;
    if (!vid) return;

    const ensureLoop = () => {
      vid.defaultMuted = true;
      vid.muted = true;
      vid.loop = true;
      if (vid.paused) {
        void vid.play().catch(() => {});
      }
    };

    ensureLoop();
    vid.addEventListener('canplay', ensureLoop);
    return () => {
      vid.removeEventListener('canplay', ensureLoop);
    };
  }, [minimalMode]);

  const primaryChapter = TIMELINE.chapters[0];

  // Recruiter Mode: Pure Swiss Dark-Mode Hero keeping Backdrop cleanly visible
  if (minimalMode) {
    const kpiBlocks = [
      { label: 'Quantized Prefill', value: '2.70 TOPS', detail: 'W4A8 / W8A8 __dp4a GEMM (0.80 ms)' },
      { label: 'Quantized Decode', value: '169 GB/s', detail: 'Q4_0 / Q4_1 Split-KV GEMV (0.056 ms)' },
      { label: 'Tiled SGEMM', value: '321 GFLOPS', detail: '32x32 shared-memory MatMul + Nsight' },
      { label: 'Verified Suites', value: '156+ Tests', detail: 'MCP stdio/SSE/HTTP & async PostgreSQL' },
    ];

    return (
      <section
        id="village"
        className="relative border-b border-white/15 bg-transparent pb-24 pt-28 md:pb-32 md:pt-36"
      >
        <div className="mx-auto max-w-7xl px-6 md:px-10 [text-shadow:0_2px_18px_rgba(0,0,0,0.95)]">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <div className="font-mono text-xs uppercase tracking-[0.16em] text-white/60">
                {PROFILE.name} · {PROFILE.registrationId} · {PROFILE.hardwareTarget}
              </div>
              <h1 className="mt-4 text-4xl font-bold leading-[0.96] text-white sm:text-6xl md:text-7xl">
                AI Engineer &amp; AI Infra
              </h1>
              <p className="mt-5 max-w-[60ch] text-sm leading-relaxed text-[#D4D4D8] sm:text-base">
                CUDA C++17 GPU inference kernels engineered from scratch on Turing architecture alongside
                hierarchical multi-agent SDKs, Model Context Protocol adapters, and async PostgreSQL backends.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-6">
                <a
                  href="#systems"
                  className="inline-flex items-center gap-2 bg-[#DC143C] px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#E11D48]"
                >
                  <span>Inspect Systems</span>
                  <ArrowDown className="h-3.5 w-3.5" />
                </a>

                <nav aria-label="Section index" className="flex flex-wrap items-center gap-5 font-mono text-xs uppercase tracking-[0.12em]">
                  <a href="#skills" className="border-b border-transparent pb-1 text-white/80 hover:border-[#DC143C] hover:text-white">
                    Skills (29)
                  </a>
                  <a href="#certificates" className="border-b border-transparent pb-1 text-white/80 hover:border-[#DC143C] hover:text-white">
                    Certificates (4)
                  </a>
                  <a href="#connect" className="border-b border-transparent pb-1 text-white/80 hover:border-[#DC143C] hover:text-white">
                    Connect
                  </a>
                </nav>
              </div>
            </div>

            <div className="border-t border-white/20 pt-5 lg:col-span-4">
              <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/55">
                Architecture Scope
              </div>
              <div className="mt-2 font-mono text-xs leading-relaxed text-white/85">
                {PROFILE.university} · 33 Public Repositories · Verified NVIDIA DLI, AWS Academy &amp; IBM Credentials
              </div>
            </div>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {kpiBlocks.map((kpi) => (
              <div key={kpi.label} className="border border-white/15 bg-[#050507]/72 p-5 backdrop-blur-sm">
                <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/55">
                  {kpi.label}
                </div>
                <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-white">
                  {kpi.value}
                </div>
                <div className="mt-1 font-mono text-[11px] text-[#D1D5DB]/80">{kpi.detail}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="village"
      aria-label="Konoha Itachi Hero Stage"
      className="relative flex h-screen min-h-[700px] w-full items-end overflow-hidden bg-[#050507]"
    >
      {/* Continuous Muted Looping Full-Bleed Konoha Itachi Video (Zero Scroll-Hijacking) */}
      <video
        ref={videoRef}
        src={TIMELINE.extendedVideo}
        poster={TIMELINE.poster}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        className="pointer-events-none absolute inset-0 h-full w-full scale-[1.01] object-cover"
      />

      {/* Seamless Bottom Dusk Fade Merging Into Page Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-[46vh] bg-gradient-to-t from-[#050507] via-[#050507]/45 to-transparent"
      />

      {/* Crisp Open Hero Foreground */}
      <div className="relative z-20 mx-auto w-full max-w-7xl px-6 pb-10 md:px-10 md:pb-12">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <h1 className="text-4xl font-bold leading-[0.95] text-white [text-shadow:0_4px_24px_rgba(0,0,0,0.85)] sm:text-5xl md:text-7xl">
              AI Engineer &amp; AI Infra
            </h1>

            {primaryChapter && (
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-xs text-white/85 [text-shadow:0_2px_10px_rgba(0,0,0,0.95)]">
                {primaryChapter.metrics.map((metric, idx) => (
                  <span key={metric} className="inline-flex items-center gap-5">
                    <span>{metric}</span>
                    {idx < primaryChapter.metrics.length - 1 && (
                      <span aria-hidden="true" className="text-white/40">/</span>
                    )}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-6">
              <a
                href="#systems"
                className="inline-flex items-center gap-2 bg-[#DC143C] px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#E11D48]"
              >
                <span>Systems</span>
                <ArrowDown className="h-3.5 w-3.5" />
              </a>

              <nav aria-label="Section index" className="flex flex-wrap items-center gap-5 font-mono text-xs uppercase tracking-[0.12em] [text-shadow:0_2px_12px_rgba(0,0,0,0.95)]">
                <a
                  href="#theme-music"
                  className="border-b border-transparent pb-1 text-white/80 transition-colors hover:border-[#DC143C] hover:text-white"
                >
                  Theme
                </a>
                <a
                  href="#skills"
                  className="border-b border-transparent pb-1 text-white/80 transition-colors hover:border-white hover:text-white"
                >
                  Skills
                </a>
                <a
                  href="#certificates"
                  className="border-b border-transparent pb-1 text-white/80 transition-colors hover:border-white hover:text-white"
                >
                  Certs
                </a>
                <a
                  href="#connect"
                  className="border-b border-transparent pb-1 text-white/80 transition-colors hover:border-white hover:text-white"
                >
                  Connect
                </a>
              </nav>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
