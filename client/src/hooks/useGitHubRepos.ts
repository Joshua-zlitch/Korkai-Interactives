import type { RepoMetadata } from "@/lib/githubRepos";
import { projects, type Project } from "@/lib/projects";

type RepoMap = Partial<Record<Project["slug"], RepoMetadata>>;

const VERIFIED_REPO_MAP: RepoMap = projects.reduce<RepoMap>((acc, project) => {
  if (project.repoData) {
    acc[project.slug] = project.repoData;
  }
  return acc;
}, {});

/**
 * Returns verified repository metadata synchronously with zero client-side
 * GitHub API rate-limit 403 errors.
 */
export function useGitHubRepos(): RepoMap {
  return VERIFIED_REPO_MAP;
}
