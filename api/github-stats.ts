const GITHUB_HANDLE = 'BenjaminVijayaraj5102004';

interface GitHubRepoSummary {
  name: string;
  stargazers_count: number;
  pushed_at: string;
}

export async function GET(): Promise<Response> {
  const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
  const token = proc?.env?.GITHUB_TOKEN;

  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'benjamin-vijayaraj-vercel-api',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const res = await fetch(
      `https://api.github.com/users/${GITHUB_HANDLE}/repos?per_page=100&sort=pushed`,
      { headers }
    );

    if (!res.ok) {
      return Response.json(
        { ok: false, fallback: true, status: res.status },
        {
          headers: {
            'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=3600',
          },
        }
      );
    }

    const repos: GitHubRepoSummary[] = await res.json();
    const mapped: Record<string, { stars: number; pushedAt: string }> = {};
    for (const r of repos) {
      mapped[r.name] = {
        stars: r.stargazers_count,
        pushedAt: r.pushed_at.slice(0, 10),
      };
    }

    return Response.json(
      {
        ok: true,
        publicRepoCount: repos.length,
        repos: mapped,
        syncedAt: new Date().toISOString(),
      },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
        },
      }
    );
  } catch {
    return Response.json(
      { ok: false, fallback: true },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=3600',
        },
      }
    );
  }
}
