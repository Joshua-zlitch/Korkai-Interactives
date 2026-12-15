export interface RepoLanguageSegment {
  name: string;
  percentage: number;
  color: string;
}

export interface RepoCommit {
  sha: string;
  date: string;
  message: string;
}

export interface RepoSubsystem {
  code: string;
  title: string;
  tamilTitle: string;
  summary: string;
  tamilSummary: string;
  items: string[];
}

export interface RepoMetadata {
  owner: string;
  repo: string;
  fullName: string;
  url: string;
  visibility: "public" | "private";
  description: string;
  primaryLanguage: string;
  defaultBranch: string;
  stars?: number;
  forks?: number;
  pushedAt?: string;
  releaseTag?: string;
  validationSummary?: string;
  languages: RepoLanguageSegment[];
  recentCommits: RepoCommit[];
  subsystems: RepoSubsystem[];
}

export interface LiveGitHubPayload {
  description?: string | null;
  language?: string | null;
  defaultBranch?: string | null;
  stargazersCount?: number;
  forksCount?: number;
  pushedAt?: string | null;
  languagesBytes?: Record<string, number>;
  recentCommits?: RepoCommit[];
}

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: "#3b82f6",
  Python: "#e7b952",
  Rust: "#ec7354",
  CSS: "#7f63d8",
  HTML: "#d96643",
  JavaScript: "#f0d35c",
  PowerShell: "#5fa392",
  "GLSL / HLSL": "#4ecdc4",
  "Godot / URP / USF": "#ec7354",
};

export function getLanguageColor(language: string): string {
  return LANGUAGE_COLORS[language] ?? "#8ca89c";
}

export function calculateLanguageBreakdown(
  bytesByLanguage: Record<string, number>
): RepoLanguageSegment[] {
  const entries = Object.entries(bytesByLanguage).filter(
    ([, bytes]) => typeof bytes === "number" && Number.isFinite(bytes) && bytes > 0
  );
  const total = entries.reduce((sum, [, bytes]) => sum + bytes, 0);
  if (total <= 0) return [];

  return entries
    .sort((a, b) => b[1] - a[1])
    .map(([name, bytes]) => ({
      name,
      percentage: Math.max(0.1, Math.round((bytes / total) * 1000) / 10),
      color: getLanguageColor(name),
    }));
}

export function getRepositoryFullName(url: string): string {
  return url
    .replace(/^https?:\/\/(www\.)?github\.com\//i, "")
    .replace(/\.git$/i, "")
    .replace(/\/+$/, "");
}

export function formatRepoDate(isoDate?: string): string {
  if (!isoDate) return "";
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function mergeLiveRepoData(
  base: RepoMetadata,
  live: LiveGitHubPayload | null | undefined
): RepoMetadata {
  if (!live) return base;

  const computedLanguages = live.languagesBytes
    ? calculateLanguageBreakdown(live.languagesBytes)
    : [];

  return {
    ...base,
    description: live.description?.trim() ? live.description.trim() : base.description,
    primaryLanguage: live.language?.trim() ? live.language.trim() : base.primaryLanguage,
    defaultBranch: live.defaultBranch?.trim() ? live.defaultBranch.trim() : base.defaultBranch,
    stars: typeof live.stargazersCount === "number" ? live.stargazersCount : base.stars,
    forks: typeof live.forksCount === "number" ? live.forksCount : base.forks,
    pushedAt: live.pushedAt ?? base.pushedAt,
    languages: computedLanguages.length > 0 ? computedLanguages : base.languages,
    recentCommits:
      live.recentCommits && live.recentCommits.length > 0
        ? live.recentCommits
        : base.recentCommits,
  };
}

export async function fetchLiveGitHubRepo(
  owner: string,
  repo: string,
  signal?: AbortSignal
): Promise<LiveGitHubPayload | null> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
  };

  try {
    const [repoRes, langRes, commitsRes] = await Promise.all([
      fetch(`https://api.github.com/repos/${owner}/${repo}`, { headers, signal }),
      fetch(`https://api.github.com/repos/${owner}/${repo}/languages`, { headers, signal }),
      fetch(`https://api.github.com/repos/${owner}/${repo}/commits?per_page=4`, {
        headers,
        signal,
      }),
    ]);

    if (!repoRes.ok) return null;

    const repoJson = (await repoRes.json()) as {
      description?: string | null;
      language?: string | null;
      default_branch?: string | null;
      stargazers_count?: number;
      forks_count?: number;
      pushed_at?: string | null;
    };

    const languagesBytes = langRes.ok
      ? ((await langRes.json()) as Record<string, number>)
      : undefined;

    let recentCommits: RepoCommit[] | undefined;
    if (commitsRes.ok) {
      const commitsJson = (await commitsRes.json()) as Array<{
        sha?: string;
        commit?: {
          message?: string;
          author?: { date?: string };
        };
      }>;
      if (Array.isArray(commitsJson)) {
        recentCommits = commitsJson
          .filter((entry) => entry.sha && entry.commit?.message)
          .map((entry) => ({
            sha: String(entry.sha).slice(0, 7),
            date: entry.commit?.author?.date ?? "",
            message: String(entry.commit?.message).split("\n")[0].trim(),
          }));
      }
    }

    return {
      description: repoJson.description,
      language: repoJson.language,
      defaultBranch: repoJson.default_branch,
      stargazersCount: repoJson.stargazers_count,
      forksCount: repoJson.forks_count,
      pushedAt: repoJson.pushed_at,
      languagesBytes,
      recentCommits,
    };
  } catch {
    return null;
  }
}
