import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ExternalLink, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { SKILL_GROUPS, type SkillDomain, type SkillItem } from '../data/skills';

const DOMAIN_LABELS: Record<SkillDomain, string> = {
  cuda: 'CUDA',
  agents: 'AGENTS',
  backend: 'BACKEND',
  cloud: 'CLOUD',
};

const CROW_SPRITE_SRCS = [
  '/media/crow-1.webp',
  '/media/crow-2.webp',
  '/media/crow-3.webp',
  '/media/crow-4.webp',
];

interface SpinWaveSpec {
  startSec: number;
  endSec: number;
  seekSec: number;
  range: [number, number];
}

const SPIN_WAVE_SPECS: SpinWaveSpec[] = [
  { startSec: 0.0, endSec: 5.0, seekSec: 2.2, range: [0, 10] },
  { startSec: 5.0, endSec: 10.0, seekSec: 7.2, range: [10, 20] },
  { startSec: 10.0, endSec: 16.0, seekSec: 12.2, range: [20, 29] },
];

// Desktop coordinate frame aligned 1:1 with SVG viewBox
const STAGE_W = 1440;
const STAGE_H = 900;
const CX = 720;
const CY = 450;
// Center sanctuary radius preserving intact crimson moon, blades & silhouette
const R_GUARD = 252;

interface NestPoint {
  x: number;
  y: number;
  side: 'left' | 'right';
}

const LEFT_5_NODES: NestPoint[] = [
  { x: 486, y: 122, side: 'left' },
  { x: 404, y: 282, side: 'left' },
  { x: 380, y: 450, side: 'left' },
  { x: 404, y: 618, side: 'left' },
  { x: 486, y: 768, side: 'left' },
];

const RIGHT_5_NODES: NestPoint[] = [
  { x: 954, y: 122, side: 'right' },
  { x: 1036, y: 282, side: 'right' },
  { x: 1060, y: 450, side: 'right' },
  { x: 1036, y: 618, side: 'right' },
  { x: 954, y: 768, side: 'right' },
];

const RIGHT_4_NODES: NestPoint[] = [
  { x: 954, y: 152, side: 'right' },
  { x: 1048, y: 344, side: 'right' },
  { x: 1048, y: 556, side: 'right' },
  { x: 954, y: 748, side: 'right' },
];

interface Vec2 {
  x: number;
  y: number;
}

function polarToStage(angle: number, radius: number): Vec2 {
  return {
    x: CX + Math.cos(angle) * radius,
    y: CY + Math.sin(angle) * radius,
  };
}

interface NestTwig {
  d: string;
  accent: 'crimson' | 'ash' | 'dark';
  width: number;
}

/**
 * Generates layered organic crow-nest twigs arcing tangentially OUTSIDE R_GUARD
 * so no twig intersects the Sharingan Moon or Ninja silhouette.
 */
function buildNestTwigs(): NestTwig[] {
  const twigs: NestTwig[] = [];
  const twigCount = 38;

  for (let i = 0; i < twigCount; i++) {
    const baseAngle = (i / twigCount) * Math.PI * 2 + ((i % 3) - 1) * 0.04;
    const span = 0.36 + (i % 5) * 0.055;
    const a1 = baseAngle;
    const a2 = baseAngle + span;

    const r1 = R_GUARD + 3 + ((i * 11) % 28);
    const r2 = R_GUARD + 5 + ((i * 17) % 34);
    const rc1 = Math.max(r1, R_GUARD + 16) + 18 + (i % 4) * 6;
    const rc2 = Math.max(r2, R_GUARD + 16) + 16 + ((i + 2) % 4) * 6;

    const p1 = polarToStage(a1, r1);
    const p2 = polarToStage(a2, r2);
    const c1 = polarToStage(a1 + span * 0.34, rc1);
    const c2 = polarToStage(a1 + span * 0.68, rc2);

    const accent: NestTwig['accent'] =
      i % 4 === 0 ? 'crimson' : i % 3 === 0 ? 'ash' : 'dark';
    const width = i % 5 === 0 ? 1.55 : i % 2 === 0 ? 1.15 : 0.9;

    twigs.push({
      d: `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} C ${c1.x.toFixed(1)} ${c1.y.toFixed(1)}, ${c2.x.toFixed(1)} ${c2.y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`,
      accent,
      width,
    });
  }

  const splinterCount = 18;
  for (let k = 0; k < splinterCount; k++) {
    const a = (k / splinterCount) * Math.PI * 2 + 0.14;
    const startR = R_GUARD + 14 + (k % 3) * 8;
    const endR = R_GUARD + 54 + (k % 4) * 12;
    const curveDir = k % 2 === 0 ? 0.11 : -0.11;
    const s = polarToStage(a, startR);
    const c = polarToStage(a + curveDir * 0.55, (startR + endR) * 0.52);
    const e = polarToStage(a + curveDir, endR);
    twigs.push({
      d: `M ${s.x.toFixed(1)} ${s.y.toFixed(1)} Q ${c.x.toFixed(1)} ${c.y.toFixed(1)} ${e.x.toFixed(1)} ${e.y.toFixed(1)}`,
      accent: k % 3 === 0 ? 'crimson' : 'ash',
      width: 0.95,
    });
  }

  return twigs;
}

/**
 * Generates an organic curved tree-limb perch sprouting tangentially out of the
 * woven nest ring toward each active Skill Point vertex, plus a forked twig tail.
 */
function buildPerchBranch(target: NestPoint): { main: string; fork: string } {
  const angle = Math.atan2(target.y - CY, target.x - CX);
  const dist = Math.hypot(target.x - CX, target.y - CY);
  const curveSign = target.side === 'left' ? 1 : -1;

  const rootAngle = angle + curveSign * 0.16;
  const root = polarToStage(rootAngle, R_GUARD + 8);
  const c1 = polarToStage(angle + curveSign * 0.1, (R_GUARD + dist) * 0.46);
  const c2 = polarToStage(angle + curveSign * 0.03, (R_GUARD + dist) * 0.56);

  const forkBase = {
    x: CX + Math.cos(angle) * (dist - 12),
    y: CY + Math.sin(angle) * (dist - 12),
  };
  const tipA = polarToStage(angle + curveSign * 0.05, dist + 28);
  const tipB = polarToStage(angle - curveSign * 0.08, dist + 20);

  return {
    main: `M ${root.x.toFixed(1)} ${root.y.toFixed(1)} C ${c1.x.toFixed(1)} ${c1.y.toFixed(1)}, ${c2.x.toFixed(1)} ${c2.y.toFixed(1)}, ${target.x.toFixed(1)} ${target.y.toFixed(1)}`,
    fork: `M ${target.x.toFixed(1)} ${target.y.toFixed(1)} L ${tipA.x.toFixed(1)} ${tipA.y.toFixed(1)} M ${forkBase.x.toFixed(1)} ${forkBase.y.toFixed(1)} L ${tipB.x.toFixed(1)} ${tipB.y.toFixed(1)}`,
  };
}

interface SentinelCrowSpec {
  x: number;
  y: number;
  size: number;
  flipX: boolean;
  rotate: number;
  spriteIdx: number;
}

const NEST_SENTINEL_CROWS: SentinelCrowSpec[] = [
  { x: 642, y: 158, size: 32, flipX: true, rotate: -14, spriteIdx: 0 },
  { x: 742, y: 138, size: 28, flipX: false, rotate: 8, spriteIdx: 1 },
  { x: 822, y: 174, size: 34, flipX: false, rotate: 22, spriteIdx: 2 },
  { x: 618, y: 734, size: 30, flipX: true, rotate: 16, spriteIdx: 3 },
  { x: 786, y: 752, size: 28, flipX: false, rotate: -18, spriteIdx: 0 },
];

export function SkillsMatrix({ minimalMode = false }: { minimalMode?: boolean }) {
  const allSkills = useMemo(() => SKILL_GROUPS.flatMap((g) => g.items), []);
  const waves = useMemo(
    () =>
      SPIN_WAVE_SPECS.map((spec) => ({
        ...spec,
        items: allSkills.slice(spec.range[0], spec.range[1]),
      })),
    [allSkills]
  );

  const nestTwigs = useMemo(() => buildNestTwigs(), []);

  const [spinIdx, setSpinIdx] = useState(0);
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);
  const [hoveredSkill, setHoveredSkill] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(true);

  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const startedInViewRef = useRef(false);

  // Start cleanly from Spin 1 on scroll arrival and enforce muted autoplay
  useEffect(() => {
    if (minimalMode) return;
    const sec = sectionRef.current;
    const vid = videoRef.current;
    if (!sec || !vid) return;

    const tryPlay = () => {
      if (paused) return;
      vid.defaultMuted = true;
      vid.muted = muted;
      vid.playbackRate = 1;
      if (vid.paused) {
        void vid.play().catch(() => {});
      }
    };

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!startedInViewRef.current) {
            startedInViewRef.current = true;
            vid.currentTime = 0;
          }
          tryPlay();
        } else if (!vid.paused) {
          vid.pause();
        }
      },
      { threshold: 0.1 }
    );

    obs.observe(sec);
    vid.addEventListener('canplay', tryPlay);
    return () => {
      obs.disconnect();
      vid.removeEventListener('canplay', tryPlay);
    };
  }, [minimalMode, muted, paused]);

  const handleTimeUpdate = () => {
    const vid = videoRef.current;
    if (!vid) return;
    const t = vid.currentTime;
    const matched = SPIN_WAVE_SPECS.findIndex((s) => t >= s.startSec && t < s.endSec);
    if (matched !== -1 && matched !== spinIdx) {
      setSpinIdx(matched);
      setSelectedSkill(null);
    }
  };

  const jumpToSpin = (idx: number) => {
    const vid = videoRef.current;
    const spec = SPIN_WAVE_SPECS[idx];
    if (!spec) return;
    setSpinIdx(idx);
    setSelectedSkill(null);
    if (vid) {
      vid.currentTime = spec.seekSec;
      if (!paused) {
        void vid.play().catch(() => {});
      }
    }
  };

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      setPaused(false);
      void vid.play().catch(() => {});
    } else {
      setPaused(true);
      vid.pause();
    }
  };

  const toggleMute = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    const vid = videoRef.current;
    if (vid) {
      vid.muted = nextMuted;
      if (!nextMuted && vid.paused && !paused) {
        void vid.play().catch(() => {});
      }
    }
  };

  const activeItems = waves[spinIdx]?.items ?? [];
  const splitAt = Math.ceil(activeItems.length / 2);
  const leftItems = activeItems.slice(0, splitAt);
  const rightItems = activeItems.slice(splitAt);
  const baseNum = SPIN_WAVE_SPECS[spinIdx]?.range[0] ?? 0;

  // Bind each active skill to its crow-nest branch perch coordinate
  const desktopNodes = useMemo(() => {
    const rightLayout = rightItems.length <= 4 ? RIGHT_4_NODES : RIGHT_5_NODES;
    const leftNodes = leftItems.map((skill, idx) => {
      const point = LEFT_5_NODES[idx] ?? LEFT_5_NODES[LEFT_5_NODES.length - 1];
      return {
        skill,
        point,
        branch: buildPerchBranch(point),
        ordinal: baseNum + idx,
      };
    });
    const rightNodes = rightItems.map((skill, idx) => {
      const point = rightLayout[idx] ?? rightLayout[rightLayout.length - 1];
      return {
        skill,
        point,
        branch: buildPerchBranch(point),
        ordinal: baseNum + splitAt + idx,
      };
    });
    return [...leftNodes, ...rightNodes];
  }, [baseNum, leftItems, rightItems, splitAt]);

  // Corporate / Recruiter minimal dark-mode matrix swapping out anime art
  if (minimalMode) {
    return (
      <section
        id="skills"
        aria-label="Core Systems & AI Engineering Skills Matrix"
        className="relative z-20 border-t border-white/15 bg-transparent py-24 md:py-32"
      >
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <div className="grid grid-cols-1 items-end gap-8 pb-10 lg:grid-cols-12 [text-shadow:0_2px_18px_rgba(0,0,0,0.95)]">
            <div className="lg:col-span-7">
              <h2 className="text-4xl font-bold leading-[0.98] text-white md:text-5xl">
                Core Technical Stack
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-[#D4D4D8] lg:col-span-5">
              29 non-frontend systems disciplines across CUDA kernels, agentic protocols, async
              PostgreSQL backends, and AWS/Docker infrastructure.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            {SKILL_GROUPS.map((group) => (
              <div
                key={group.id}
                className="border border-white/15 bg-[#050507]/72 p-6 backdrop-blur-sm"
              >
                <div className="border-b border-white/15 pb-4">
                  <h3 className="text-lg font-bold text-white">{group.title}</h3>
                  <p className="mt-1 font-mono text-xs text-white/60">{group.subtitle}</p>
                </div>

                <div className="mt-4 divide-y divide-white/10">
                  {group.items.map((skill) => (
                    <div key={skill.name} className="py-3 first:pt-1 last:pb-1">
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="font-mono text-xs font-semibold text-white sm:text-sm">
                          {skill.name}
                        </span>
                        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#DC143C]">
                          {DOMAIN_LABELS[skill.domain]}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#D1D5DB]">
                        {skill.detail}
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-2.5">
                        {skill.repos.slice(0, 3).map((repo) => (
                          <a
                            key={repo}
                            href={`https://github.com/BenjaminVijayaraj5102004/${repo}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-mono text-[10px] text-white/65 transition-colors hover:text-[#DC143C]"
                          >
                            <span>{repo}</span>
                            <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  const renderNodePointContent = (skill: SkillItem, ordinal: number, side: 'left' | 'right') => {
    const active = selectedSkill === skill.name;
    const focused = active || hoveredSkill === skill.name;
    const tag = DOMAIN_LABELS[skill.domain];

    return (
      <div
        className={`rounded-sm border px-3.5 py-2.5 backdrop-blur-sm transition-colors ${
          focused
            ? 'border-[#DC143C]/85 bg-[#050507]/85'
            : 'border-white/12 bg-[#050507]/72 hover:border-[#DC143C]/65'
        }`}
      >
        <button
          type="button"
          data-skill-row="true"
          aria-pressed={active}
          onMouseEnter={() => setHoveredSkill(skill.name)}
          onMouseLeave={() => setHoveredSkill((prev) => (prev === skill.name ? null : prev))}
          onClick={() => setSelectedSkill((prev) => (prev === skill.name ? null : skill.name))}
          className={`flex w-full items-baseline gap-2 ${
            side === 'left' ? 'flex-row-reverse text-right' : 'flex-row text-left'
          }`}
        >
          <span
            className={`font-mono text-[10px] font-medium tabular-nums transition-colors ${
              focused ? 'text-[#DC143C]' : 'text-white/65'
            }`}
          >
            {String(ordinal + 1).padStart(2, '0')}
          </span>
          <span className="font-mono text-xs font-semibold leading-tight text-white xl:text-[13px]">
            {skill.name}
          </span>
          <span
            className={`shrink-0 font-mono text-[9px] uppercase tracking-[0.18em] transition-colors ${
              focused ? 'text-[#DC143C]' : 'text-[#FF5B77]'
            }`}
          >
            {tag}
          </span>
        </button>

        <p
          className={`mt-1 line-clamp-2 max-w-[330px] text-[11px] leading-snug text-[#E5E7EB] ${
            side === 'left' ? 'ml-auto text-right' : 'mr-auto text-left'
          }`}
        >
          {skill.detail}
        </p>

        <div
          className={`mt-1.5 flex flex-wrap gap-2.5 ${
            side === 'left' ? 'justify-end' : 'justify-start'
          }`}
        >
          {skill.repos.slice(0, 2).map((repo) => (
            <a
              key={repo}
              href={`https://github.com/BenjaminVijayaraj5102004/${repo}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-mono text-[10px] text-white/75 transition-colors hover:text-[#DC143C]"
            >
              <span>{repo}</span>
              <ExternalLink className="h-2.5 w-2.5" />
            </a>
          ))}
        </div>
      </div>
    );
  };

  return (
    <section
      id="skills"
      ref={sectionRef}
      aria-label="Technical skills arranged on a crow nest ring around the Sharingan circle"
      className="relative z-10 flex min-h-screen w-full items-center justify-center overflow-hidden bg-transparent"
    >
      {/* Orbital Stage Locking Sharingan Video, Crow-Nest SVG & Skill Perch Points 1:1 */}
      <div className="relative mx-auto flex min-h-[820px] w-full max-w-[1440px] flex-col justify-center lg:block lg:aspect-[16/10] lg:min-h-0">
        {/* Centered Feathered Sharingan Video Preserving Untouched Moon & Silhouette */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, rgba(5, 5, 7, 0.5) 0%, rgba(5, 5, 7, 0.18) 24%, transparent 48%)',
            }}
          />

          <video
            ref={videoRef}
            src="/media/skills-spin.mp4"
            poster="/media/skills-spin-poster.webp"
            muted={muted}
            loop
            playsInline
            preload="auto"
            onTimeUpdate={handleTimeUpdate}
            style={{
              WebkitMaskImage:
                'radial-gradient(closest-side circle at 50% 50%, rgba(0, 0, 0, 1) 66%, rgba(0, 0, 0, 0.62) 85%, transparent 99%)',
              maskImage:
                'radial-gradient(closest-side circle at 50% 50%, rgba(0, 0, 0, 1) 66%, rgba(0, 0, 0, 0.62) 85%, transparent 99%)',
            }}
            className="h-full w-full object-cover object-center mix-blend-screen lg:h-auto lg:w-[69%] lg:aspect-video"
          />

          <motion.div
            aria-hidden="true"
            animate={{ opacity: [0.46, 0.82, 0.46], scale: [0.98, 1.03, 0.98] }}
            transition={{ repeat: Infinity, duration: 3.6, ease: 'easeInOut' }}
            className="pointer-events-none absolute inset-0 mix-blend-screen"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, rgba(255, 42, 72, 0.26) 0%, rgba(220, 20, 60, 0.1) 24%, transparent 48%)',
            }}
          />
        </div>

        {/* Desktop Organic Crow Nest Wreath, Branch Perches & Storm Crow Image Anchors (Outside R_GUARD = 252px) */}
        <svg
          aria-hidden="true"
          data-crow-nest="true"
          viewBox={`0 0 ${STAGE_W} ${STAGE_H}`}
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
        >
          {/* Woven Tangential Twig Wreath Encircling the Moon Without Crossing Center */}
          {nestTwigs.map((twig, i) => (
            <g key={`twig-${i}`}>
              <path
                d={twig.d}
                fill="none"
                stroke="rgba(5, 5, 7, 0.85)"
                strokeWidth={twig.width + 1.4}
                strokeLinecap="round"
              />
              <path
                d={twig.d}
                fill="none"
                stroke={
                  twig.accent === 'crimson'
                    ? 'rgba(220, 20, 60, 0.5)'
                    : twig.accent === 'ash'
                      ? 'rgba(255, 255, 255, 0.2)'
                      : 'rgba(120, 120, 130, 0.24)'
                }
                strokeWidth={twig.width}
                strokeLinecap="round"
              />
            </g>
          ))}

          {/* Sentinel Storm Crows Soaring Around the Outer Crow-Nest Crown */}
          {NEST_SENTINEL_CROWS.map((crow, idx) => {
            const half = crow.size / 2;
            const src = CROW_SPRITE_SRCS[crow.spriteIdx % CROW_SPRITE_SRCS.length];
            return (
              <g
                key={`sentinel-crow-${idx}`}
                transform={`translate(${crow.x}, ${crow.y}) rotate(${crow.rotate}) scale(${
                  crow.flipX ? -1 : 1
                }, 1)`}
              >
                <image
                  href={src}
                  x={-half}
                  y={-half}
                  width={crow.size}
                  height={crow.size}
                  opacity={0.92}
                />
              </g>
            );
          })}

          {/* Organic Branch Perches & Perched Storm Crow Image Markers Leading to Every Skill Point */}
          {desktopNodes.map(({ skill, point, branch }, idx) => {
            const focused = selectedSkill === skill.name || hoveredSkill === skill.name;
            const flipX = point.side === 'left' ? -1 : 1;
            const spriteSrc = CROW_SPRITE_SRCS[idx % CROW_SPRITE_SRCS.length];
            const size = focused ? 38 : 30;
            const half = size / 2;

            return (
              <g key={`perch-${spinIdx}-${skill.name}`}>
                <path
                  d={branch.main}
                  fill="none"
                  stroke="rgba(5, 5, 7, 0.88)"
                  strokeWidth={2.8}
                  strokeLinecap="round"
                />
                <motion.path
                  d={branch.main}
                  fill="none"
                  stroke={focused ? 'rgba(220, 20, 60, 0.96)' : 'rgba(255, 255, 255, 0.28)'}
                  strokeWidth={focused ? 1.55 : 1.05}
                  strokeLinecap="round"
                  initial={{ pathLength: 0.3, opacity: 0.45 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.4, ease: 'easeOut' }}
                />
                <path
                  d={branch.fork}
                  fill="none"
                  stroke={focused ? 'rgba(220, 20, 60, 0.55)' : 'rgba(255, 255, 255, 0.14)'}
                  strokeWidth={0.85}
                  strokeLinecap="round"
                />

                {/* Perched Storm Crow Image Extracted From dark-scene-crows-outdoors.jpg */}
                <g transform={`translate(${point.x}, ${point.y}) scale(${flipX}, 1)`}>
                  {focused && (
                    <circle
                      cx={0}
                      cy={0}
                      r={18}
                      fill="none"
                      stroke="rgba(220, 20, 60, 0.72)"
                      strokeWidth={1.1}
                    />
                  )}
                  <image
                    href={spriteSrc}
                    x={-half}
                    y={-half}
                    width={size}
                    height={size}
                    opacity={focused ? 1 : 0.94}
                  />
                </g>
              </g>
            );
          })}
        </svg>

        {/* Desktop Interactive Skill Points Radiating Outward From Each Crow Perch */}
        <div className="relative z-10 hidden h-full w-full lg:block">
          {desktopNodes.map(({ skill, point, ordinal }, idx) => {
            const xPct = (point.x / STAGE_W) * 100;
            const yPct = (point.y / STAGE_H) * 100;
            const isLeft = point.side === 'left';

            return (
              <motion.div
                key={`desktop-node-${spinIdx}-${skill.name}`}
                initial={{ opacity: 0.92, x: isLeft ? -8 : 8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.18, delay: idx * 0.012, ease: 'easeOut' }}
                style={{
                  top: `${yPct}%`,
                  left: isLeft ? '2%' : `${xPct + 1.85}%`,
                  right: isLeft ? `${100 - xPct + 1.85}%` : '2%',
                  transform: 'translateY(-50%)',
                }}
                className="absolute"
              >
                {renderNodePointContent(skill, ordinal, point.side)}
              </motion.div>
            );
          })}
        </div>

        {/* Mobile Crow-Branch Spine Fallback (< 1024px) */}
        <div className="relative z-10 flex w-full flex-col gap-4 px-5 py-16 lg:hidden">
          <div className="border-l-2 border-[#DC143C]/45 pl-6">
            {activeItems.map((skill, idx) => {
              const spriteSrc = CROW_SPRITE_SRCS[idx % CROW_SPRITE_SRCS.length];
              const ordinal = baseNum + idx;
              return (
                <div key={`mobile-node-${spinIdx}-${skill.name}`} className="relative pb-4 last:pb-0">
                  <img
                    src={spriteSrc}
                    alt=""
                    aria-hidden="true"
                    className="absolute -left-[37px] top-3 h-5 w-6 object-contain"
                  />
                  {renderNodePointContent(skill, ordinal, 'right')}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Minimal Spin Phase & Audio Controls */}
      <div className="absolute bottom-4 right-6 z-20 flex items-center gap-3 md:right-10">
        {SPIN_WAVE_SPECS.map((_, idx) => {
          const active = idx === spinIdx;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => jumpToSpin(idx)}
              aria-label={`Jump to Sharingan spin ${idx + 1}`}
              aria-pressed={active}
              className={`font-mono text-[11px] tabular-nums transition-colors ${
                active
                  ? 'border-b border-[#DC143C] pb-0.5 font-bold text-[#DC143C]'
                  : 'text-white/45 hover:text-white'
              }`}
            >
              0{idx + 1}
            </button>
          );
        })}

        <span aria-hidden="true" className="h-3 w-px bg-white/20" />

        <button
          type="button"
          onClick={togglePlay}
          aria-label={paused ? 'Resume Sharingan spin' : 'Pause Sharingan spin'}
          className="inline-flex h-6 w-6 items-center justify-center text-white/60 transition-colors hover:text-white"
        >
          {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
        </button>

        <button
          type="button"
          onClick={toggleMute}
          aria-label={muted ? 'Unmute spin audio' : 'Mute spin audio'}
          className="inline-flex h-6 w-6 items-center justify-center text-white/60 transition-colors hover:text-white"
        >
          {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5 text-[#DC143C]" />}
        </button>
      </div>
    </section>
  );
}
