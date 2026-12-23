import { useEffect, useState } from 'react';
import { PROFILE } from '../data/profile';

export interface LiveRepoStat {
  stars: number;
  pushedAt: string;
}

export function useGitHubStats() {
  const [stats, setStats] = useState<Record<string, LiveRepoStat>>({});
  const [publicRepoCount, setPublicRepoCount] = useState<number>(PROFILE.publicRepoCount);
  const [synced, setSynced] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const isLocalHost =
      window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

    async function load() {
      // On deployed hosts (e.g. Vercel), query our cached serverless /api/github-stats backend first
      if (import.meta.env.PROD && !isLocalHost) {
        try {
          const apiRes = await fetch('/api/github-stats', { signal: controller.signal });
          const ctype = apiRes.headers.get('content-type') || '';
          if (apiRes.ok && ctype.includes('application/json')) {
            const payload: {
              ok?: boolean;
              publicRepoCount?: number;
              repos?: Record<string, LiveRepoStat>;
            } = await apiRes.json();
            if (payload.ok && payload.repos) {
              setStats(payload.repos);
              if (payload.publicRepoCount && payload.publicRepoCount > 0) {
                setPublicRepoCount(payload.publicRepoCount);
              }
              setSynced(true);
              return;
            }
          }
        } catch {
          // Fall through cleanly to direct public GitHub API or static fallback
        }
      }

      try {
        const res = await fetch(
          `https://api.github.com/users/${PROFILE.handle}/repos?per_page=100&sort=pushed`,
          { signal: controller.signal }
        );
        if (!res.ok) return;
        const repos: Array<{
          name: string;
          stargazers_count: number;
          pushed_at: string;
        }> = await res.json();

        const next: Record<string, LiveRepoStat> = {};
        for (const r of repos) {
          next[r.name] = {
            stars: r.stargazers_count,
            pushedAt: r.pushed_at.slice(0, 10),
          };
        }
        setStats(next);
        if (repos.length > 0) setPublicRepoCount(repos.length);
        setSynced(true);
      } catch {
        // Keep verified static fallback silently if offline or rate-limited
      }
    }

    load();
    return () => controller.abort();
  }, []);

  return { stats, publicRepoCount, synced };
}
