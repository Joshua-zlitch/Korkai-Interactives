import { ArrowLeft, ArrowUpRight, Github } from "lucide-react";
import { useEffect } from "react";
import { Link, type RouteComponentProps } from "wouter";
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
      <div className="project-detail__topline">
        <Link href="/#lineup" className="project-detail__back">
          <ArrowLeft size={15} aria-hidden="true" />
          <span>BACK TO THE LINEUP / எங்களின் படைப்புகள்</span>
        </Link>
        <span className="project-detail__coordinates">KORKAI INTERACTIVES · TRICHY, TN</span>
      </div>

      <div className="project-detail__layout">
        <section className="project-detail__copy">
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
        </section>

        <aside className={`project-detail__artifact project-detail__artifact--${project.visual}`} aria-label={`${project.name} project record`}>
          <div className="project-detail__artifact-grid" aria-hidden="true" />
          <span className="project-detail__artifact-index">K-{project.number} · KORKAI SYSTEMS</span>
          <span className="project-detail__artifact-title">{project.name}</span>
          <span className="project-detail__artifact-status">{project.status}</span>
        </aside>
      </div>

      <section className="project-detail__repository" aria-label="Repository information">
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
      </section>

      <footer className="project-detail__footer">
        <Link href="/#lineup">KORKAI / கொற்கை</Link>
        <span>BUILT WITH PRIDE IN TRICHY, TAMIL NADU · © 2026</span>
      </footer>
    </main>
  );
}
