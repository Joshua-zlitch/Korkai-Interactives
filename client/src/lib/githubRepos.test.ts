import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateLanguageBreakdown,
  formatRepoDate,
  getRepositoryFullName,
  mergeLiveRepoData,
  type RepoMetadata,
} from "./githubRepos";

test("calculateLanguageBreakdown sorts languages descending and computes percentages", () => {
  const segments = calculateLanguageBreakdown({
    CSS: 8441,
    TypeScript: 454329,
    HTML: 434,
    JavaScript: 335,
  });

  assert.equal(segments.length, 4);
  assert.equal(segments[0].name, "TypeScript");
  assert.equal(segments[0].percentage, 98);
  assert.equal(segments[1].name, "CSS");
  assert.equal(segments[1].percentage, 1.8);
  assert.ok(segments.every((s) => s.color.startsWith("#")));
});

test("getRepositoryFullName strips GitHub domain and .git suffix", () => {
  assert.equal(
    getRepositoryFullName("https://github.com/Joshua-zlitch/Atlas-Remake.git"),
    "Joshua-zlitch/Atlas-Remake"
  );
  assert.equal(
    getRepositoryFullName("https://github.com/Joshua-zlitch/Project-Tartarus/"),
    "Joshua-zlitch/Project-Tartarus"
  );
});

test("formatRepoDate formats ISO timestamps consistently in UTC", () => {
  assert.equal(formatRepoDate("2026-12-10T06:47:21Z"), "Dec 10, 2026");
  assert.equal(formatRepoDate(""), "");
});

test("mergeLiveRepoData enriches fields from live payload while preserving fallback data", () => {
  const base: RepoMetadata = {
    owner: "Joshua-zlitch",
    repo: "Atlas-Remake",
    fullName: "Joshua-zlitch/Atlas-Remake",
    url: "https://github.com/Joshua-zlitch/Atlas-Remake",
    visibility: "public",
    description: "Base description",
    primaryLanguage: "TypeScript",
    defaultBranch: "main",
    stars: 1,
    forks: 0,
    pushedAt: "2026-10-31T17:29:38Z",
    languages: [{ name: "TypeScript", percentage: 98.1, color: "#3b82f6" }],
    recentCommits: [{ sha: "bf821a4", date: "2026-09-14T15:07:11Z", message: "base commit" }],
    subsystems: [],
  };

  assert.deepEqual(mergeLiveRepoData(base, null), base);

  const merged = mergeLiveRepoData(base, {
    stargazersCount: 7,
    pushedAt: "2026-12-12T10:00:00Z",
    languagesBytes: { TypeScript: 900, Python: 100 },
  });

  assert.equal(merged.stars, 7);
  assert.equal(merged.pushedAt, "2026-12-12T10:00:00Z");
  assert.equal(merged.languages[0].name, "TypeScript");
  assert.equal(merged.languages[0].percentage, 90);
  assert.equal(merged.languages[1].name, "Python");
  assert.equal(merged.recentCommits[0].sha, "bf821a4");
});
