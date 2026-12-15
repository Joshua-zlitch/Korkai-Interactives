import { ArrowLeft, ArrowUpRight, GitBranch, GitCommitHorizontal, Github, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, type RouteComponentProps } from "wouter";
import FadeContent from "@/components/FadeContent";
import { useGitHubRepos } from "@/hooks/useGitHubRepos";
import { formatRepoDate } from "@/lib/githubRepos";
import { projects } from "@/lib/projects";
import { AtlasFullDesignSchema } from "@/components/AtlasDesignSchema";
import AtlasCrystalOrb from "@/components/AtlasCrystalOrb";
import { TartarusFullDesignSchema } from "@/components/TartarusDesignSchema";
import TartarusCombatWidget from "@/components/TartarusCombatWidget";
import type { AtlasOrbStateId } from "@/lib/atlasSchema";
import NotFound from "@/pages/NotFound";

export default function ProjectDetail({ params }: RouteComponentProps<{ slug: string }>) {
  const project = projects.find((item) => item.slug === params.slug);
  const repoMap = useGitHubRepos();
  const [imageError, setImageError] = useState(false);
  const [atlasOrbState, setAtlasOrbState] = useState<AtlasOrbStateId>("idle");

  useEffect(() => {
    setImageError(false);
  }, [params.slug]);

  useEffect(() => {
    if (!project) return;
    document.title = `${project.name} / ${project.tamilName} — KORKAI`;
    return () => {
      document.title = "KORKAI / கொற்கை — Building Worlds. Breaking Limits.";
    };
  }, [project]);

  if (!project) return <NotFound />;

  const liveRepo = repoMap[project.slug];
  const hasPublicRepo = Boolean(liveRepo && liveRepo.url);

  return (
    <main className="project-detail" aria-labelledby="project-detail-title">
      <FadeContent
        className="project-detail__topline"
        effect="mist"
        duration={1.2}
        ease="power2.out"
        trigger="mount"
      >
        <Link href="/#project-dossier" className="project-detail__back">
          <ArrowLeft size={15} aria-hidden="true" />
          <span>BACK TO INSIDE THE WORLDS / படைப்புகளின் ஆழம்</span>
        </Link>
        <span className="project-detail__coordinates">
          {liveRepo?.fullName ?? project.name} · KORKAI INTERACTIVES
        </span>
      </FadeContent>

      <div className="project-detail__layout">
        <FadeContent
          className="project-detail__copy"
          effect="mist"
          duration={1.5}
          ease="power2.out"
          delay={0.06}
          trigger="mount"
        >
          <span className="project-detail__eyebrow">
            PROJECT {project.number} / {liveRepo?.releaseTag ?? "STUDIO DOSSIER"}
          </span>
          <h1 id="project-detail-title">{project.name}</h1>
          <p className="project-detail__tamil" lang="ta">{project.tamilName}</p>
          <p className="project-detail__description">{project.description}</p>
          <p className="project-detail__description project-detail__description--ta" lang="ta">
            {project.tamilDescription}
          </p>

          <div className="project-detail__tags" aria-label="Technology stack">
            {project.tags.map((tag) => (
              <span className="project-detail__tag" key={tag}>{tag}</span>
            ))}
          </div>

          <div className="project-detail__actions">
            {hasPublicRepo && liveRepo ? (
              <>
                <a
                  className="project-detail__action project-detail__action--primary"
                  href={liveRepo.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Github size={15} aria-hidden="true" />
                  <span>OPEN {liveRepo.fullName}</span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
                {project.slug === "tartarus" && (
                  <a
                    href="#tartarus-combat-arena"
                    className="project-detail__action project-detail__action--repo"
                  >
                    <span>PLAY PANTHEON ARENA</span>
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                )}
                <Link
                  href="/#project-dossier"
                  className="project-detail__action project-detail__action--repo"
                >
                  <span>INSIDE THE WORLDS</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
              </>
            ) : (
              <>
                {project.liveUrl && (
                  <a
                    className="project-detail__action project-detail__action--primary"
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span>OPEN MILANOTE DESIGN BOARD</span>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                )}
                <Link
                  href="/#project-dossier"
                  className={`project-detail__action ${project.liveUrl ? "project-detail__action--repo" : "project-detail__action--primary"}`}
                >
                  <span>INSIDE THE WORLDS</span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              </>
            )}
          </div>
        </FadeContent>

        <FadeContent
          className={`project-detail__artifact project-detail__artifact--${project.visual}${
            project.slug === "atlas" ? " project-detail__artifact--crystal" : ""
          }`}
          aria-label={`${project.name} visual record`}
          effect="mist"
          duration={1.8}
          ease="power2.out"
          delay={0.22}
          trigger="mount"
        >
          {project.slug === "atlas" ? (
            <>
              <AtlasCrystalOrb
                stateId={atlasOrbState}
                onSelectState={setAtlasOrbState}
                showStateSwitcher
                variant="dossier"
              />
              <div className="project-detail__crystal-bar">
                <span className="project-detail__artifact-index">
                  K-{project.number} · {liveRepo?.fullName ?? project.name}
                </span>
                <span className="project-detail__artifact-status">{project.status}</span>
              </div>
            </>
          ) : (
            <>
              {!imageError ? (
                <img
                  className="project-detail__preview-img"
                  src={project.previewImage}
                  alt={project.previewAlt}
                  onError={() => setImageError(true)}
                />
              ) : (
                <div className="project-detail__artifact-grid" aria-hidden="true" />
              )}
              <div className="project-detail__artifact-scrim" aria-hidden="true" />
              <span className="project-detail__artifact-index">
                K-{project.number} · {liveRepo?.fullName ?? project.name}
              </span>
              <span className="project-detail__artifact-status">{project.status}</span>
            </>
          )}
        </FadeContent>
      </div>

      {liveRepo && (
        <FadeContent
          className="project-detail__repository"
          aria-label="Repository information"
          effect="mist"
          duration={1.5}
          ease="power2.out"
          threshold={0.08}
        >
          <div>
            <span className="project-detail__eyebrow">
              {hasPublicRepo ? "SOURCE / REPOSITORY METADATA" : "ENGINE / STUDIO BUILD"}
            </span>
            <p>{project.repositoryDescription}</p>
            {liveRepo.validationSummary && (
              <p className="project-detail__validation">{liveRepo.validationSummary}</p>
            )}
          </div>
          <div className="project-detail__repo-stats">
            <dl>
              <div>
                <dt>{hasPublicRepo ? "REPOSITORY" : "PROJECT"}</dt>
                <dd>{liveRepo.fullName}</dd>
              </div>
              <div>
                <dt>PRIMARY STACK</dt>
                <dd>{liveRepo.primaryLanguage}</dd>
              </div>
              {hasPublicRepo && (
                <div>
                  <dt>DEFAULT BRANCH</dt>
                  <dd className="project-detail__inline-meta">
                    <GitBranch size={12} aria-hidden="true" />
                    {liveRepo.defaultBranch}
                  </dd>
                </div>
              )}
              {typeof liveRepo.stars === "number" && (
                <div>
                  <dt>STARS</dt>
                  <dd className="project-detail__inline-meta">
                    <Star size={12} aria-hidden="true" />
                    {liveRepo.stars}
                  </dd>
                </div>
              )}
              {liveRepo.pushedAt && (
                <div>
                  <dt>LAST PUSHED</dt>
                  <dd>{formatRepoDate(liveRepo.pushedAt)}</dd>
                </div>
              )}
            </dl>

            <div className="project-detail__lang-wrap" aria-label="Language composition">
              <div className="repo-lang-bar repo-lang-bar--dark">
                {liveRepo.languages.map((seg) => (
                  <span
                    key={seg.name}
                    style={{ width: `${seg.percentage}%`, backgroundColor: seg.color }}
                    title={`${seg.name} ${seg.percentage}%`}
                  />
                ))}
              </div>
              <div className="repo-lang-legend repo-lang-legend--dark">
                {liveRepo.languages.map((seg) => (
                  <span className="repo-lang-item" key={seg.name}>
                    <i style={{ backgroundColor: seg.color }} aria-hidden="true" />
                    <span>{seg.name}</span>
                    <b>{seg.percentage}%</b>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </FadeContent>
      )}

      {project.slug === "atlas" && (
        <FadeContent
          effect="mist"
          duration={1.5}
          ease="power2.out"
          threshold={0.08}
        >
          <AtlasFullDesignSchema
            selectedId={atlasOrbState}
            onSelectState={setAtlasOrbState}
          />
        </FadeContent>
      )}

      {project.slug === "tartarus" && (
        <>
          <FadeContent
            effect="mist"
            duration={1.3}
            ease="power2.out"
            threshold={0.05}
          >
            <TartarusCombatWidget language="en" variant="embedded" />
          </FadeContent>
          <FadeContent
            effect="mist"
            duration={1.5}
            ease="power2.out"
            threshold={0.08}
          >
            <TartarusFullDesignSchema />
          </FadeContent>
        </>
      )}

      {liveRepo && liveRepo.subsystems.length > 0 && (
        <FadeContent
          className="project-detail__subsystems-section"
          aria-label="Project architecture and subsystems"
          effect="mist"
          duration={1.5}
          ease="power2.out"
          threshold={0.08}
        >
          <div className="project-detail__section-head">
            <span className="project-detail__eyebrow">ARCHITECTURE / CORE SUBSYSTEMS</span>
            <h2>WHAT LIVES INSIDE {project.name}</h2>
          </div>
          <div className="project-detail__subsystems-grid">
            {liveRepo.subsystems.map((sub) => (
              <article className="project-detail__subsystem-card" key={sub.code}>
                <span className="project-detail__subsystem-code">{sub.code}</span>
                <h3>{sub.title}</h3>
                <p>{sub.summary}</p>
                <ul className="project-detail__subsystem-list">
                  {sub.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </FadeContent>
      )}

      {liveRepo && liveRepo.recentCommits.length > 0 && (
        <FadeContent
          className="project-detail__commits-section"
          aria-label="Recent GitHub commits"
          effect="mist"
          duration={1.4}
          ease="power2.out"
          threshold={0.08}
        >
          <div className="project-detail__section-head">
            <span className="project-detail__eyebrow">GIT LOG / RECENT COMMITS</span>
            <h2>LATEST REPOSITORY ACTIVITY</h2>
          </div>
          <ol className="project-detail__commit-list">
            {liveRepo.recentCommits.map((commit) => (
              <li className="project-detail__commit-row" key={commit.sha}>
                <span className="project-detail__commit-sha">
                  <GitCommitHorizontal size={14} aria-hidden="true" />
                  <code>{commit.sha}</code>
                </span>
                <span className="project-detail__commit-msg">{commit.message}</span>
                <span className="project-detail__commit-date">{formatRepoDate(commit.date)}</span>
              </li>
            ))}
          </ol>
        </FadeContent>
      )}

      <FadeContent effect="mist" duration={1.4} ease="power2.out" threshold={0.05}>
        <footer className="project-detail__footer">
          <Link href="/#project-dossier">KORKAI / கொற்கை</Link>
          <span>BUILT WITH PRIDE IN TRICHY, TAMIL NADU · © 2026</span>
        </footer>
      </FadeContent>
    </main>
  );
}
