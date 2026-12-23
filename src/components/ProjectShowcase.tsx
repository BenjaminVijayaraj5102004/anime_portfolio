import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Layers, X } from 'lucide-react';
import { PROJECT_CATEGORIES, PROJECTS, type ProjectCategory, type ProjectItem } from '../data/projects';
import { useGitHubStats } from '../hooks/useGitHubStats';

function OpenProjectBlock({
  project,
  index,
  stars,
  lastUpdated,
  onSelect,
  wide = false,
}: {
  project: ProjectItem;
  index: number;
  stars: number;
  lastUpdated: string;
  onSelect: (p: ProjectItem) => void;
  wide?: boolean;
}) {
  const indexCode = String(index + 1).padStart(2, '0');

  return (
    <motion.button
      type="button"
      layout
      onClick={() => onSelect(project)}
      className={`group flex flex-col justify-between border-t border-white/25 bg-transparent pb-8 pt-6 text-left transition-colors hover:border-[#DC143C] ${
        wide ? 'lg:col-span-7' : 'lg:col-span-5'
      }`}
    >
      <div>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 font-mono text-xs [text-shadow:0_2px_12px_rgba(0,0,0,0.95)]">
          <span className="uppercase tracking-[0.16em] text-white/65">
            {indexCode} · {project.categoryLabel}
          </span>
          <div className="flex items-center gap-4 text-white/75">
            <span className="text-white">{project.repoName}</span>
            {stars > 0 && <span className="text-white">{stars}★</span>}
            <span className="tabular-nums">{lastUpdated}</span>
          </div>
        </div>

        <h3 className="text-2xl font-bold tracking-tight text-white [text-shadow:0_2px_18px_rgba(0,0,0,0.95)] transition-colors group-hover:text-[#FF3B5C] md:text-3xl">
          {project.title}
        </h3>

        <p className="mt-4 max-w-[58ch] text-sm leading-relaxed text-[#E5E7EB] [text-shadow:0_2px_14px_rgba(0,0,0,0.95)] md:text-base">
          {project.summary}
        </p>

        {/* Transparent Hairline Tabular Metric Grid */}
        <div className="mt-7 grid grid-cols-2 divide-y divide-white/15 border-y border-white/15 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {project.metrics.slice(0, 3).map((m, idx) => (
            <div
              key={m.label}
              className={`py-3.5 [text-shadow:0_2px_10px_rgba(0,0,0,0.95)] ${
                idx > 0 ? 'sm:pl-5' : ''
              } ${idx < 2 ? 'sm:pr-5' : ''}`}
            >
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/65">
                {m.label}
              </div>
              <div className="mt-1 font-mono text-sm font-bold tabular-nums text-white">
                {m.value}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-end justify-between gap-4 [text-shadow:0_2px_12px_rgba(0,0,0,0.95)]">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-[11px] text-white/85">
          {project.techStack.slice(0, wide ? 6 : 4).map((tech, idx, arr) => (
            <span key={tech} className="inline-flex items-center gap-3">
              <span>{tech}</span>
              {idx < arr.length - 1 && (
                <span aria-hidden="true" className="text-white/40">·</span>
              )}
            </span>
          ))}
        </div>

        <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-white transition-colors group-hover:text-[#FF3B5C]">
          Inspect
          <ArrowUpRight className="h-3.5 w-3.5 text-[#DC143C]" />
        </span>
      </div>
    </motion.button>
  );
}

export function ProjectShowcase() {
  const [filter, setFilter] = useState<'all' | ProjectCategory>('all');
  const [selected, setSelected] = useState<ProjectItem | null>(null);
  const { stats } = useGitHubStats();

  const filtered =
    filter === 'all' ? PROJECTS : PROJECTS.filter((p) => p.category === filter);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <section
      id="systems"
      className="relative border-t border-white/15 bg-transparent py-28 text-white md:py-40"
    >
      <div className="relative z-10 mx-auto max-w-7xl px-6 md:px-10">
        <div className="grid grid-cols-1 items-end gap-8 pb-10 lg:grid-cols-12">
          <div className="lg:col-span-6 [text-shadow:0_2px_18px_rgba(0,0,0,0.95)]">
            <h2 className="text-4xl font-bold leading-[0.98] text-white md:text-5xl xl:text-6xl">
              AI Engineering &amp; AI Infra
            </h2>
          </div>

          <div className="flex lg:col-span-6 lg:justify-end">
            <div
              role="tablist"
              aria-label="Filter repositories by engineering domain"
              className="grid w-full grid-cols-2 gap-x-5 gap-y-2 border-b border-white/20 pb-2 sm:inline-flex sm:w-auto sm:flex-nowrap [text-shadow:0_2px_12px_rgba(0,0,0,0.95)]"
            >
              {PROJECT_CATEGORIES.map((cat) => {
                const active = filter === cat.id;
                return (
                  <button
                    key={cat.id}
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(cat.id)}
                    className={`relative whitespace-nowrap pb-2 font-mono text-[11px] uppercase tracking-[0.1em] transition-colors ${
                      active
                        ? 'border-b-2 border-[#DC143C] font-semibold text-white'
                        : 'text-white/60 hover:text-white'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-x-10 gap-y-12 lg:grid-cols-12">
          {filtered.map((project, idx) => {
            const live = stats[project.repoName];
            const isWide =
              filter === 'all' ? idx === 0 || idx === 3 || idx === 4 || idx === 7 : idx % 3 === 0;
            return (
              <OpenProjectBlock
                key={project.id}
                project={project}
                index={idx}
                stars={live?.stars ?? project.defaultStars}
                lastUpdated={live?.pushedAt ?? project.lastUpdated}
                onSelect={setSelected}
                wide={isWide}
              />
            );
          })}
        </div>
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div
            key="project-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          >
            <motion.div
              key={selected.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="project-modal-title"
              className="max-h-[88vh] w-full max-w-3xl overflow-y-auto border border-white/20 bg-[#050507]/95 p-8 text-white md:p-12"
            >
              <div className="flex items-start justify-between gap-4 border-b border-white/15 pb-6">
                <div>
                  <div className="font-mono text-xs uppercase tracking-[0.16em] text-white/60">
                    {selected.categoryLabel} · {selected.repoName}
                  </div>
                  <h3 id="project-modal-title" className="mt-2 text-3xl font-bold text-white">
                    {selected.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Close dossier"
                  className="border border-white/20 p-2 text-[#D1D5DB] transition-colors hover:border-[#DC143C] hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-8 space-y-8">
                <div>
                  <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-white/60">
                    <Layers className="h-3.5 w-3.5" />
                    <span>Architecture</span>
                  </div>
                  <p className="mt-3 text-base leading-relaxed text-[#E5E7EB]">
                    {selected.architecture}
                  </p>
                </div>

                <div className="grid grid-cols-2 divide-x divide-white/10 border-y border-white/15 sm:grid-cols-4">
                  {selected.metrics.map((m) => (
                    <div key={m.label} className="p-4">
                      <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#9CA3AF]">
                        {m.label}
                      </div>
                      <div className="mt-1.5 font-mono text-sm font-bold tabular-nums text-white">
                        {m.value}
                      </div>
                    </div>
                  ))}
                </div>

                <div>
                  <h4 className="font-mono text-xs uppercase tracking-[0.14em] text-[#9CA3AF]">
                    Implementation Highlights
                  </h4>
                  <ul className="mt-4 divide-y divide-white/10 border-y border-white/10">
                    {selected.highlights.map((item, idx) => (
                      <li
                        key={item}
                        className="flex items-start gap-4 py-3 text-sm leading-relaxed text-[#E5E7EB]"
                      >
                        <span className="font-mono text-xs tabular-nums text-white/55">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="font-mono text-xs uppercase tracking-[0.14em] text-[#9CA3AF]">
                    Systems Stack
                  </h4>
                  <div className="mt-3 flex flex-wrap gap-3 font-mono text-xs text-white/90">
                    {selected.techStack.map((t, idx, arr) => (
                      <span key={t} className="inline-flex items-center gap-3">
                        <span>{t}</span>
                        {idx < arr.length - 1 && <span className="text-[#DC143C]">·</span>}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6">
                  <span className="font-mono text-xs text-[#9CA3AF]">
                    Updated {stats[selected.repoName]?.pushedAt ?? selected.lastUpdated}
                  </span>
                  <a
                    href={selected.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-[#DC143C] px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#E11D48]"
                  >
                    Open Repository
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
