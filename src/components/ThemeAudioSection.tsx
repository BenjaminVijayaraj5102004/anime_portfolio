import { motion } from 'motion/react';
import { Briefcase, Sparkles, Volume2, VolumeX } from 'lucide-react';

interface ThemeMusicProps {
  themeEnabled: boolean;
  isPlaying: boolean;
  onThemeOn: () => void;
  onThemeOff: () => void;
}

interface ThemeHeaderProps {
  themeEnabled: boolean;
  isPlaying: boolean;
  minimalMode: boolean;
  onThemeOn: () => void;
  onThemeOff: () => void;
  onToggleMinimal: () => void;
}

function CrimsonBars({ active }: { active: boolean }) {
  const heights = [0.45, 0.9, 0.65, 1, 0.55];
  return (
    <span aria-hidden="true" className="inline-flex h-3.5 items-end gap-0.5">
      {heights.map((h, i) =>
        active ? (
          <motion.span
            key={i}
            animate={{ scaleY: [0.3, h, 0.4, 0.95, 0.35] }}
            transition={{
              repeat: Infinity,
              duration: 1.05 + i * 0.14,
              ease: 'easeInOut',
            }}
            style={{ originY: 1 }}
            className="h-3.5 w-[2px] bg-[#DC143C]"
          />
        ) : (
          <span
            key={i}
            style={{ height: `${Math.round(h * 7)}px` }}
            className="w-[2px] bg-white/30"
          />
        )
      )}
    </span>
  );
}

export function ThemeAudioHeaderControl({
  themeEnabled,
  isPlaying,
  minimalMode,
  onThemeOn,
  onThemeOff,
  onToggleMinimal,
}: ThemeHeaderProps) {
  const playing = themeEnabled || isPlaying;

  return (
    <div
      role="region"
      aria-label="Theme music quick controls"
      className="fixed right-5 top-4 z-40 flex flex-wrap items-center justify-end gap-3 md:right-10 md:top-5 md:gap-4"
    >
      <button
        type="button"
        onClick={onToggleMinimal}
        aria-pressed={minimalMode}
        aria-label="Toggle Minimal Recruiter Mode"
        style={{ textShadow: '0 2px 12px rgba(0, 0, 0, 0.98)' }}
        className={`inline-flex items-center gap-1.5 border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors duration-75 ${
          minimalMode
            ? 'border-[#DC143C] bg-[#DC143C] text-white'
            : 'border-white/25 bg-[#050507]/70 text-white/85 backdrop-blur-sm hover:border-[#DC143C] hover:text-white'
        }`}
      >
        {minimalMode ? (
          <Sparkles className="h-3 w-3" />
        ) : (
          <Briefcase className="h-3 w-3 text-[#DC143C]" />
        )}
        <span>{minimalMode ? 'Anime Mode' : 'Recruiter Mode'}</span>
      </button>

      <a
        href="#theme-music"
        style={{ textShadow: '0 2px 12px rgba(0, 0, 0, 0.98)' }}
        className="hidden items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-white/75 transition-colors hover:text-white sm:inline-flex"
      >
        <CrimsonBars active={playing} />
        <span>Theme Music</span>
      </a>

      <div
        role="group"
        aria-label="Toggle Senya background theme music"
        className="inline-flex items-center border-b border-white/20 pb-0.5 font-mono text-[10px] uppercase tracking-[0.16em]"
      >
        <button
          type="button"
          onClick={onThemeOn}
          aria-label="Turn theme music on"
          aria-pressed={playing}
          style={{ textShadow: '0 2px 12px rgba(0, 0, 0, 0.98)' }}
          className={`px-2 py-1 font-semibold transition-colors duration-75 ${
            playing
              ? 'bg-[#DC143C] text-white'
              : 'text-white/55 hover:text-white'
          }`}
        >
          ON
        </button>
        <button
          type="button"
          onClick={onThemeOff}
          aria-label="Turn theme music off"
          aria-pressed={!playing}
          style={{ textShadow: '0 2px 12px rgba(0, 0, 0, 0.98)' }}
          className={`px-2 py-1 font-semibold transition-colors duration-75 ${
            !playing
              ? 'text-white underline decoration-[#DC143C] underline-offset-4'
              : 'text-white/55 hover:text-white'
          }`}
        >
          OFF
        </button>
      </div>
    </div>
  );
}

export function ThemeMusicSection({
  themeEnabled,
  isPlaying,
  onThemeOn,
  onThemeOff,
}: ThemeMusicProps) {
  const playing = themeEnabled || isPlaying;

  return (
    <section
      id="theme-music"
      aria-label="Theme music controls"
      className="relative z-20 w-full bg-transparent px-6 py-12 md:px-10 md:py-14"
    >
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-8 border-y border-white/15 py-8 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="flex items-center gap-3">
            <h2
              style={{ textShadow: '0 2px 16px rgba(0, 0, 0, 0.95)' }}
              className="text-2xl font-bold tracking-tight text-white sm:text-3xl"
            >
              Theme Music
            </h2>
            <CrimsonBars active={playing} />
          </div>
          <p
            style={{ textShadow: '0 2px 12px rgba(0, 0, 0, 0.95)' }}
            className="mt-2 max-w-xl text-xs leading-relaxed text-[#D4D4D8]/90 sm:text-sm"
          >
            Itachi Uchiha — Senya ambient soundtrack looping across every section. Toggle ON or OFF anytime.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 lg:col-span-6 lg:justify-end">
          <div
            role="group"
            aria-label="Theme music on and off selector"
            className="inline-flex items-center gap-2 border-b border-white/25 pb-1"
          >
            <span className="mr-2 font-mono text-[10px] uppercase tracking-[0.16em] text-white/55">
              Senya Audio
            </span>
            <button
              type="button"
              onClick={onThemeOn}
              aria-pressed={playing}
              className={`inline-flex items-center gap-1.5 px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] transition-colors duration-75 ${
                playing
                  ? 'bg-[#DC143C] text-white'
                  : 'text-white/70 hover:text-white'
              }`}
            >
              <Volume2 className="h-3.5 w-3.5" />
              ON
            </button>
            <button
              type="button"
              onClick={onThemeOff}
              aria-pressed={!playing}
              className={`inline-flex items-center gap-1.5 px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] transition-colors duration-75 ${
                !playing
                  ? 'border-b-2 border-[#DC143C] text-white'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              <VolumeX className="h-3.5 w-3.5" />
              OFF
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
