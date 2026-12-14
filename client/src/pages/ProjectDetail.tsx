import { ArrowLeft, ArrowUpRight, Github } from "lucide-react";
import { useEffect } from "react";
import { Link, type RouteComponentProps } from "wouter";
import FadeContent from "@/components/FadeContent";
import { projects } from "@/lib/projects";
import NotFound from "@/pages/NotFound";

export default function ProjectDetail({ params }: RouteComponentProps<{ slug: string }>) {
  const project = projects.find((item) => item.slug === params.slug);

  useEffect(() => {
    if (!project) return;
    document.title = `${project.name} / ${project.tamilName} — KORKAI`;
    return () => {
      document.title = "KORKAI / கொற்கை — Building Worlds. Breaking Limits.";
    };
  }, [project]);

  if (!project) return <NotFound />;

  return (
    <main className="project-detail" aria-labelledby="project-detail-title">
      <FadeContent
        className="project-detail__topline"
        effect="mist"
        duration={1.2}
        ease="power2.out"
        trigger="mount"
      >
        <Link href="/#lineup" className="project-detail__back">
          <ArrowLeft size={15} aria-hidden="true" />
          <span>BACK TO THE LINEUP / எங்களின் படைப்புகள்</span>
        </Link>
        <span className="project-detail__coordinates">KORKAI INTERACTIVES · TRICHY, TN</span>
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
          <span className="project-detail__eyebrow">PROJECT {project.number} / FIELD RECORD</span>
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
            <Link href="/#lineup" className="project-detail__action project-detail__action--primary">
              <span>EXPLORE THE LINEUP / விளையாடவும்</span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
            {project.repositoryUrl && (
              <a
                className="project-detail__action project-detail__action--repo"
                href={project.repositoryUrl}
                target="_blank"
                rel="noreferrer"
              >
                <Github size={16} aria-hidden="true" />
                <span>VIEW REPOSITORY</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            )}
          </div>
        </FadeContent>

        <FadeContent
          className={`project-detail__artifact project-detail__artifact--${project.visual}`}
          aria-label={`${project.name} project record`}
          effect="mist"
          duration={1.8}
          ease="power2.out"
          delay={0.22}
          trigger="mount"
        >
          <div className="project-detail__artifact-grid" aria-hidden="true" />
          <span className="project-detail__artifact-index">K-{project.number} · KORKAI SYSTEMS</span>
          <span className="project-detail__artifact-title">{project.name}</span>
          <span className="project-detail__artifact-status">{project.status}</span>
        </FadeContent>
      </div>

      <FadeContent
        className="project-detail__repository"
        aria-label="Repository information"
        effect="mist"
        duration={1.6}
        ease="power2.out"
        stagger={0.12}
        threshold={0.1}
      >
        <div>
          <span className="project-detail__eyebrow">SOURCE / REPOSITORY</span>
          <p>{project.repositoryDescription ?? "Project record maintained by KORKAI Interactives."}</p>
        </div>
        <dl>
          {project.repositoryLanguage && (
            <div><dt>PRIMARY LANGUAGE</dt><dd>{project.repositoryLanguage}</dd></div>
          )}
          {project.repositoryBranch && (
            <div><dt>DEFAULT BRANCH</dt><dd>{project.repositoryBranch}</dd></div>
          )}
          {project.repositoryUrl && (
            <div><dt>REPOSITORY</dt><dd>{project.repositoryUrl.replace("https://github.com/", "")}</dd></div>
          )}
        </dl>
      </FadeContent>

      <FadeContent effect="mist" duration={1.4} ease="power2.out" threshold={0.05}>
        <footer className="project-detail__footer">
          <Link href="/#lineup">KORKAI / கொற்கை</Link>
          <span>BUILT WITH PRIDE IN TRICHY, TAMIL NADU · © 2026</span>
        </footer>
      </FadeContent>
    </main>
  );
}
