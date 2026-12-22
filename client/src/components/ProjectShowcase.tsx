import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, GitBranch, Github, Star } from "lucide-react";
import { Link } from "wouter";
import {
  CursorPointer01Icon,
  Download04Icon,
  Layers01Icon,
  PaintBoardIcon,
  Rocket01Icon,
  Settings02Icon,
} from "@hugeicons/core-free-icons";
import BranchedMenu, { type BranchedMenuItem } from "@/components/BranchedMenu";
import FadeContent from "@/components/FadeContent";
import { useGitHubRepos } from "@/hooks/useGitHubRepos";
import { formatRepoDate } from "@/lib/githubRepos";
import {
  SHOWCASE_CHAPTERS,
  groupShowcaseChapters,
  type ShowcaseIconKey,
  type ShowcaseLanguage,
} from "@/lib/projectShowcase";
import {
  TartarusPantheonStrip,
  TartarusSchemaSummaryCard,
} from "@/components/TartarusDesignSchema";
import {
  AtlasOrbStatesStrip,
  AtlasSchemaSummaryCard,
} from "@/components/AtlasDesignSchema";
import type { AtlasOrbStateId } from "@/lib/atlasSchema";

const AtlasCrystalOrb = lazy(() => import("@/components/AtlasCrystalOrb"));
const TartarusCombatWidget = lazy(() => import("@/components/TartarusCombatWidget"));

interface ProjectShowcaseProps {
  language: ShowcaseLanguage;
}

const ICON_MAP: Record<ShowcaseIconKey, unknown> = {
  spark: PaintBoardIcon,
  rocket: Rocket01Icon,
  layers: Layers01Icon,
  settings: Settings02Icon,
  cursor: CursorPointer01Icon,
  runtime: Download04Icon,
};

const copy = {
  en: {
    kicker: "02 / DEEP DIVE",
    sideNote: "ATLAS · MARUDHAM · PROJECT TARTARUS",
    heading: "INSIDE THE WORLDS",
    tamilHeading: "படைப்புகளின் ஆழம்",
    intro:
      "Every flagship project starts as a concrete engineering question. Walk through the visuals, live repository architecture, and design craft behind Atlas, Marudham, and Project Tartarus.",
    navTitle: "PROJECT SECTIONS",
    explore: "Open dossier",
    source: "Repository",
    designBoard: "Design board",
    playArena: "Play combat demo",
  },
  ta: {
    kicker: "02 / ஆழமான பார்வை",
    sideNote: "அட்லஸ் · மருதம் · ப்ராஜெக்ட் டார்டரஸ்",
    heading: "படைப்புகளின் ஆழம்",
    tamilHeading: "INSIDE THE WORLDS",
    intro:
      "ஒவ்வொரு முதன்மைத் திட்டமும் ஒரு தெளிவான பொறியியல் கேள்வியில் தொடங்குகிறது. அட்லஸ், மருதம் மற்றும் ப்ராஜெக்ட் டார்டரஸ் உலகங்களின் கட்டமைப்பை விரிவாகப் பாருங்கள்.",
    navTitle: "திட்டப் பிரிவுகள்",
    explore: "முழு விவரம்",
    source: "மூலக் குறியீடு",
    designBoard: "வடிவமைப்புப் பலகை",
    playArena: "விளையாடிப் பார்க்க",
  },
} as const;

export default function ProjectShowcase({ language }: ProjectShowcaseProps) {
  const text = copy[language];
  const repoMap = useGitHubRepos();
  const [activeChapter, setActiveChapter] = useState<string>(SHOWCASE_CHAPTERS[0].id);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [combatModalOpen, setCombatModalOpen] = useState(false);
  const [atlasOrbState, setAtlasOrbState] = useState<AtlasOrbStateId>("idle");
  const chapterRefs = useRef<Record<string, HTMLElement | null>>({});
  const lockScrollSpyUntilRef = useRef<number>(0);

  const menuItems = useMemo<BranchedMenuItem[]>(() => {
    const groups = groupShowcaseChapters(SHOWCASE_CHAPTERS);
    return groups.map((group) => ({
      label: language === "en" ? group.label : group.tamilLabel,
      children: group.chapters.map((chapter) => ({
        value: chapter.id,
        label: language === "en" ? chapter.menuLabel : chapter.tamilMenuLabel,
        icon: ICON_MAP[chapter.iconKey],
      })),
    }));
  }, [language]);

  useEffect(() => {
    const nodes = SHOWCASE_CHAPTERS.map((chapter) => chapterRefs.current[chapter.id]).filter(
      (node): node is HTMLElement => Boolean(node)
    );
    if (!nodes.length || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (performance.now() < lockScrollSpyUntilRef.current) return;
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          const id = visible[0].target.getAttribute("data-chapter-id");
          if (id) setActiveChapter(id);
        }
      },
      {
        rootMargin: "-28% 0px -46% 0px",
        threshold: [0.15, 0.4, 0.65],
      }
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  const handleSelect = useCallback((value: string) => {
    setActiveChapter(value);
    lockScrollSpyUntilRef.current = performance.now() + 750;
    const target = chapterRefs.current[value];
    if (target) {
      const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
      target.scrollIntoView({
        behavior: reduced ? "auto" : "smooth",
        block: "center",
      });
    }
  }, []);

  return (
    <section
      className="project-dossier"
      id="project-dossier"
      aria-labelledby="dossier-title"
      data-active-chapter={activeChapter}
    >
      <FadeContent effect="mist" duration={1.4} ease="power2.out" stagger={0.08} threshold={0.08}>
        <div className="section-topline section-topline--dark">
          <div>
            <span className="section-kicker">{text.kicker}</span>
            <span className="section-rule" />
          </div>
          <span className="section-side-note">{text.sideNote}</span>
        </div>
        <div className="section-heading-row section-heading-row--dark dossier-header">
          <div>
            <h2 id="dossier-title" lang={language === "ta" ? "ta" : "en"}>
              {text.heading}
              <span className="heading-tamil" lang={language === "en" ? "ta" : "en"}>
                {" "}
                / {text.tamilHeading}
              </span>
            </h2>
            <p className="section-intro" lang={language}>
              {text.intro}
            </p>
          </div>
        </div>
      </FadeContent>

      <div className="project-dossier__layout">
        <div className="project-dossier__chapters">
          {SHOWCASE_CHAPTERS.map((chapter, index) => {
            const isReverse = index % 2 === 1;
            const isActive = activeChapter === chapter.id;
            const isLeadChapter = index % 2 === 0;
            const title = language === "en" ? chapter.title : chapter.tamilTitle;
            const description = language === "en" ? chapter.description : chapter.tamilDescription;
            const details = language === "en" ? chapter.details : chapter.tamilDetails;
            const projectLabel =
              language === "en" ? chapter.projectName : chapter.projectTamilName;
            const imageFailed = Boolean(failedImages[chapter.id]);
            const repoInfo = isLeadChapter ? repoMap[chapter.projectSlug] : undefined;
            const showRepoCard = Boolean(repoInfo && repoInfo.url);

            return (
              <FadeContent
                key={chapter.id}
                effect="mist"
                duration={1.3}
                ease="power2.out"
                threshold={0.1}
              >
                <article
                  id={`chapter-${chapter.id}`}
                  data-chapter-id={chapter.id}
                  data-active={isActive ? "true" : undefined}
                  ref={(el) => {
                    chapterRefs.current[chapter.id] = el;
                  }}
                  className={`dossier-chapter${isReverse ? " dossier-chapter--reverse" : ""}`}
                >
                  <div className="dossier-chapter__copy">
                    <div className="dossier-chapter__meta">
                      <span>{chapter.chapterCode}</span>
                      <span aria-hidden="true">·</span>
                      <span lang={language}>{projectLabel}</span>
                    </div>
                    <h3 className="dossier-chapter__title" lang={language}>
                      {title}
                    </h3>
                    <p className="dossier-chapter__description" lang={language}>
                      {description}
                    </p>

                    {showRepoCard && repoInfo && (
                      <div className="dossier-repo-card" aria-label={`${repoInfo.fullName} repository telemetry`}>
                        <div className="dossier-repo-card__top">
                          <a
                            className="dossier-repo-card__handle"
                            href={repoInfo.url}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <Github size={13} aria-hidden="true" />
                            <span>{repoInfo.fullName}</span>
                          </a>
                          <span className="dossier-repo-card__stats">
                            <GitBranch size={11} aria-hidden="true" />
                            <span>{repoInfo.defaultBranch}</span>
                            {typeof repoInfo.stars === "number" && (
                              <>
                                <span aria-hidden="true">·</span>
                                <Star size={10} aria-hidden="true" />
                                <span>{repoInfo.stars}</span>
                              </>
                            )}
                          </span>
                        </div>
                        <div className="repo-lang-bar repo-lang-bar--dark">
                          {repoInfo.languages.map((seg) => (
                            <span
                              key={seg.name}
                              style={{ width: `${seg.percentage}%`, backgroundColor: seg.color }}
                              title={`${seg.name} ${seg.percentage}%`}
                            />
                          ))}
                        </div>
                        <div className="repo-lang-legend repo-lang-legend--dark">
                          {repoInfo.languages.slice(0, 3).map((seg) => (
                            <span className="repo-lang-item" key={seg.name}>
                              <i style={{ backgroundColor: seg.color }} aria-hidden="true" />
                              <span>{seg.name}</span>
                              <b>{seg.percentage}%</b>
                            </span>
                          ))}
                        </div>
                        {repoInfo.recentCommits[0] && (
                          <div className="dossier-repo-card__commit">
                            <code>{repoInfo.recentCommits[0].sha}</code>
                            <span>{repoInfo.recentCommits[0].message}</span>
                            <time>{formatRepoDate(repoInfo.recentCommits[0].date)}</time>
                          </div>
                        )}
                      </div>
                    )}

                    {chapter.id === "atlas-ai-runtime" && (
                      <AtlasOrbStatesStrip
                        language={language}
                        selectedId={atlasOrbState}
                        onSelectState={setAtlasOrbState}
                      />
                    )}

                    {chapter.id === "atlas-desktop-shell" && (
                      <AtlasSchemaSummaryCard language={language} />
                    )}

                    {chapter.id === "tartarus-arena" && (
                      <TartarusPantheonStrip language={language} />
                    )}

                    {chapter.id === "tartarus-runtime" && (
                      <TartarusSchemaSummaryCard language={language} />
                    )}

                    <div className="dossier-chapter__details" lang={language}>
                      {details.map((detail, detailIndex) => (
                        <span key={detail} className="dossier-chapter__detail-item">
                          {detailIndex > 0 && (
                            <span className="dossier-chapter__sep" aria-hidden="true">
                              ·
                            </span>
                          )}
                          <span>{detail}</span>
                        </span>
                      ))}
                    </div>
                    <div className="dossier-chapter__actions">
                      <Link className="dossier-chapter__link" href={chapter.route}>
                        <span lang={language}>{text.explore}</span>
                        <ArrowUpRight size={14} aria-hidden="true" />
                      </Link>
                      {chapter.designBoardUrl && (
                        <a
                          className="dossier-chapter__link dossier-chapter__link--muted"
                          href={chapter.designBoardUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <span lang={language}>{text.designBoard}</span>
                          <ArrowUpRight size={14} aria-hidden="true" />
                        </a>
                      )}
                      {chapter.id === "tartarus-arena" && (
                        <button
                          type="button"
                          className="dossier-chapter__link dossier-chapter__link--muted dossier-chapter__link--button"
                          onClick={() => setCombatModalOpen(true)}
                          data-testid="open-tartarus-combat-modal"
                        >
                          <span lang={language}>{text.playArena}</span>
                          <ArrowUpRight size={14} aria-hidden="true" />
                        </button>
                      )}
                      {chapter.repositoryUrl && (
                        <a
                          className="dossier-chapter__link dossier-chapter__link--muted"
                          href={chapter.repositoryUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <span lang={language}>{text.source}</span>
                          <ArrowUpRight size={14} aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>

                  <div
                    className={`dossier-chapter__media${
                      chapter.id === "atlas-ai-runtime" ? " dossier-chapter__media--crystal" : ""
                    }`}
                  >
                    {chapter.id === "atlas-ai-runtime" ? (
                      <Suspense
                        fallback={
                          <div
                            className="dossier-chapter__fallback dossier-chapter__fallback--atlas"
                            aria-busy="true"
                          >
                            <span>01</span>
                            <strong>ATLAS</strong>
                          </div>
                        }
                      >
                        <AtlasCrystalOrb
                          stateId={atlasOrbState}
                          onSelectState={setAtlasOrbState}
                          variant="showcase"
                        />
                      </Suspense>
                    ) : imageFailed ? (
                      <div
                        className={`dossier-chapter__fallback dossier-chapter__fallback--${chapter.projectSlug}`}
                        role="img"
                        aria-label={chapter.imageAlt}
                      >
                        <span>{chapter.chapterCode}</span>
                        <strong>{chapter.projectName}</strong>
                      </div>
                    ) : (
                      <img
                        src={chapter.image}
                        alt={chapter.imageAlt}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [chapter.id]: true }))
                        }
                      />
                    )}
                  </div>
                </article>
              </FadeContent>
            );
          })}
        </div>

        <aside
          className="project-dossier__sidebar"
          aria-label={text.navTitle}
          data-testid="project-branched-menu"
        >
          <div className="project-dossier__sticky">
            <span className="project-dossier__nav-label" lang={language}>
              {text.navTitle}
            </span>
            <BranchedMenu
              items={menuItems}
              defaultOpen={[0]}
              activeValue={activeChapter}
              onSelect={handleSelect}
              color="#ece6da"
              accentColor="#e06d44"
              lineColor="rgba(226, 186, 128, 0.34)"
              width={252}
              rowHeight={38}
              indent={40}
              trunk={14}
              radius={0}
              lineWidth={1.6}
              fontSize={14}
              drawDuration={400}
              foldDuration={300}
              className="korkai-branched-menu"
              ariaLabel={text.navTitle}
            />
          </div>
        </aside>
      </div>
      {combatModalOpen && (
        <Suspense fallback={null}>
          <TartarusCombatWidget
            language={language}
            variant="modal"
            onClose={() => setCombatModalOpen(false)}
          />
        </Suspense>
      )}
    </section>
  );
}
