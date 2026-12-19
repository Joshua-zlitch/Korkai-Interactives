import { useMemo, useState, type CSSProperties } from "react";
import { Link } from "wouter";
import {
  ArrowRight,
  ArrowUpRight,
  BrainCircuit,
  Cpu,
  Gamepad2,
  Layers,
  Sparkles,
} from "lucide-react";
import AgentRelay from "@/components/AgentRelay";
import EngineRoomAtmosphere from "@/components/EngineRoomAtmosphere";
import FadeContent from "@/components/FadeContent";
import KorkaiLogoMark from "@/components/KorkaiLogoMark";
import {
  ENGINE_SKILLS,
  getEngineSkillById,
  toRelayAgents,
  type EngineLanguage,
  type EngineSkillId,
} from "@/lib/engineRoomSkills";

interface EngineRoomSectionProps {
  language: EngineLanguage;
  heading: string;
  tamilHeading: string;
  intro: string;
  principle: string;
}

function SkillIcon({ id }: { id: EngineSkillId }) {
  if (id === "games") return <Gamepad2 size={20} strokeWidth={1.9} aria-hidden="true" />;
  if (id === "ai") return <BrainCircuit size={20} strokeWidth={1.9} aria-hidden="true" />;
  if (id === "shaders") return <Sparkles size={20} strokeWidth={1.9} aria-hidden="true" />;
  if (id === "fullstack") return <Layers size={20} strokeWidth={1.9} aria-hidden="true" />;
  return <Cpu size={20} strokeWidth={1.9} aria-hidden="true" />;
}

export default function EngineRoomSection({
  language,
  heading,
  tamilHeading,
  intro,
  principle,
}: EngineRoomSectionProps) {
  const [selectedId, setSelectedId] = useState<EngineSkillId>(ENGINE_SKILLS[0].id);

  const activeSkill = useMemo(() => getEngineSkillById(selectedId), [selectedId]);
  const relayAgents = useMemo(
    () =>
      toRelayAgents(ENGINE_SKILLS, language).map((agent) => ({
        ...agent,
        icon: <SkillIcon id={agent.id} />,
      })),
    [language]
  );

  const sectionStyle = {
    "--engine-accent": activeSkill.color,
  } as CSSProperties;

  return (
    <section
      className="engine-room engine-room--immersive"
      id="engine-room"
      aria-labelledby="engine-title"
      style={sectionStyle}
      data-active-skill={activeSkill.id}
    >
      <EngineRoomAtmosphere accentColor={activeSkill.color} />
      <div className="engine-room__vignette" aria-hidden="true" />

      <div className="engine-room__inner">
        <FadeContent
          effect="mist"
          duration={1.3}
          ease="power2.out"
          stagger={0.08}
          threshold={0.08}
        >
          <div className="section-topline section-topline--dark engine-room__topline">
            <div>
              <span className="section-kicker">03 / CAPABILITIES</span>
              <span className="section-rule engine-room__rule" />
            </div>
            <span className="section-side-note">
              {language === "en" ? "WHERE WORLDS MEET HARDWARE" : "உலகங்களும் வன்பொருளும் சந்திக்கும் இடம்"}
            </span>
          </div>

          <div className="engine-room__header">
            <div className="engine-room__title-group">
              <h2 id="engine-title" lang={language === "ta" ? "ta" : "en"}>
                {heading}
                <span className="heading-tamil" lang={language === "en" ? "ta" : "en"}>
                  {" "}
                  / {tamilHeading}
                </span>
              </h2>
              <p className="engine-room__intro" lang={language}>
                {intro}
              </p>
            </div>

            <div className="engine-stamp">
              <KorkaiLogoMark className="brand-mark" />
              <span>
                ENGINEERED
                <br />
                IN TAMIL NADU
              </span>
            </div>
          </div>
        </FadeContent>

        <div className="engine-room__stage-grid">
          <div className="engine-relay-chamber">
            <div className="engine-chamber__chrome" aria-hidden="true">
              <span>{language === "en" ? "SKILL ROUTER · SELECT A DISCIPLINE" : "திறன் தேர்வி · ஒரு பிரிவைத் தேர்ந்தெடுக்கவும்"}</span>
              <span className="engine-chamber__coords">{activeSkill.coordinates}</span>
            </div>

            <div className="engine-relay-wrap">
              <span className="engine-corner engine-corner--tl" aria-hidden="true" />
              <span className="engine-corner engine-corner--tr" aria-hidden="true" />
              <span className="engine-corner engine-corner--bl" aria-hidden="true" />
              <span className="engine-corner engine-corner--br" aria-hidden="true" />

              <AgentRelay
                agents={relayAgents}
                value={activeSkill.id}
                onChange={(nextId) => setSelectedId(nextId as EngineSkillId)}
                label="KORKAI"
                width={468}
                spacing={10}
                duration={720}
                showTasks
                colored
                ariaLabel={
                  language === "en"
                    ? "Select a KORKAI engineering skill"
                    : "கொற்கை தொழில்நுட்பத் திறனைத் தேர்ந்தெடுக்கவும்"
                }
                className="korkai-agent-relay"
              />
            </div>

            <div className="engine-chamber__hint">
              <span>
                {language === "en"
                  ? "Click any skill bar or use Arrow keys to route."
                  : "எந்தவொரு திறனையும் கிளிக் செய்யவும் அல்லது அம்புக்குறிகளைப் பயன்படுத்தவும்."}
              </span>
              <span className="engine-chamber__counter" aria-live="polite">
                {activeSkill.index} / 0{ENGINE_SKILLS.length}
              </span>
            </div>
          </div>

          <article
            key={`${activeSkill.id}-${language}`}
            className="engine-dossier"
            aria-live="polite"
            data-testid="engine-skill-dossier"
          >
            <div className="engine-dossier__head">
              <span className="engine-dossier__kicker" lang={language}>
                {activeSkill.index} / 0{ENGINE_SKILLS.length}
                <span aria-hidden="true"> · </span>
                {language === "en" ? activeSkill.domain : activeSkill.tamilDomain}
              </span>
              <span className="engine-dossier__figure" aria-hidden="true">
                {activeSkill.diagramLabel}
              </span>
            </div>

            <div className="engine-dossier__title-wrap">
              <h3 className="engine-dossier__title" lang={language}>
                {language === "en" ? activeSkill.name : activeSkill.tamilName}
              </h3>
              <span className="engine-dossier__alt" lang={language === "en" ? "ta" : "en"}>
                {language === "en" ? activeSkill.tamilName : activeSkill.name}
              </span>
            </div>

            <p className="engine-dossier__headline" lang={language}>
              {language === "en" ? activeSkill.headline : activeSkill.tamilHeadline}
            </p>
            <p className="engine-dossier__summary" lang={language}>
              {language === "en" ? activeSkill.summary : activeSkill.tamilSummary}
            </p>

            <div className="engine-blueprints">
              {activeSkill.blueprints.map((bp, i) => (
                <div className="engine-blueprint" key={bp.code}>
                  <span className="engine-blueprint__code">
                    0{i + 1} · {bp.code}
                  </span>
                  <h4 lang={language}>{language === "en" ? bp.label : bp.tamilLabel}</h4>
                  <p lang={language}>{language === "en" ? bp.detail : bp.tamilDetail}</p>
                </div>
              ))}
            </div>

            <div className="engine-dossier__footer">
              <div className="engine-stack">
                <span className="engine-stack__label">
                  {language === "en" ? "CORE STACK" : "முதன்மைக் கருவிகள்"}
                </span>
                <p className="engine-stack__items" lang="en">
                  {activeSkill.stack.map((item, idx) => (
                    <span key={item}>
                      {idx > 0 && (
                        <span className="engine-stack__sep" aria-hidden="true">
                          {" "}
                          ·{" "}
                        </span>
                      )}
                      {item}
                    </span>
                  ))}
                </p>
              </div>

              <div className="engine-projects">
                {activeSkill.projects.map((proj) =>
                  proj.external ? (
                    <a
                      key={proj.href}
                      href={proj.href}
                      target="_blank"
                      rel="noreferrer"
                      className="engine-project-link"
                    >
                      <span>{proj.label}</span>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                  ) : (
                    <Link
                      key={proj.href}
                      href={proj.href}
                      className="engine-project-link engine-project-link--primary"
                    >
                      <span>{proj.label}</span>
                      <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  )
                )}
              </div>
            </div>
          </article>
        </div>

        <nav
          className="engine-quick-rail"
          aria-label={language === "en" ? "Quick skill selector" : "விரைவு திறன் பட்டியல்"}
        >
          {ENGINE_SKILLS.map((skill) => {
            const isActive = skill.id === activeSkill.id;
            return (
              <button
                key={skill.id}
                type="button"
                className={`engine-quick-rail__item${isActive ? " is-active" : ""}`}
                style={{ "--rail-tint": skill.color } as CSSProperties}
                aria-pressed={isActive}
                onClick={() => setSelectedId(skill.id)}
              >
                <span className="engine-quick-rail__index">{skill.index}</span>
                <span className="engine-quick-rail__name" lang={language}>
                  {language === "en" ? skill.name : skill.tamilName}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="engine-room__closing" lang={language}>
          <span className="engine-room__closing-mark" aria-hidden="true">
            ✳
          </span>
          <span>{principle}</span>
          <span className="engine-room__closing-line" aria-hidden="true" />
          <span className="engine-room__closing-coords">10°48′N 78°41′E · TRICHY, TN</span>
        </div>
      </div>
    </section>
  );
}
