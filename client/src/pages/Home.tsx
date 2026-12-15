import { useEffect, useState } from "react";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Gamepad2,
  Github,
  Globe,
  Youtube,
} from "lucide-react";
import FadeContent from "@/components/FadeContent";
import HeroAeroShards from "@/components/HeroAeroShards";
import IntroLoader from "@/components/IntroLoader";
import KorkaiLogoMark from "@/components/KorkaiLogoMark";
import ProjectShowcase from "@/components/ProjectShowcase";
import StaggeredMenu from "@/components/StaggeredMenu";
import TechText from "@/components/TechText";
import { webWorks } from "@/lib/webWorks";

type Language = "en" | "ta";

const features = [
  {
    number: "01",
    title: "Cultivate",
    tamilTitle: "உழவு",
    category: "SYSTEMIC WORLDS",
    tamilCategory: "அமைப்புசார் உலகங்கள்",
    description:
      "Tactile Unreal Engine 5 agriculture — Thalaivai river sluice hydraulics, Umblachery bull puddling, and four Tamil crop seasons.",
    tamilDescription:
      "தலைவாய் மதகு நீர்ப்பாசனம், உம்பளச்சேரி காளை சேறடித்தல் மற்றும் நான்கு தமிழ் வேளாண் பருவங்களைக் கொண்ட Unreal Engine 5 அமைப்புகள்.",
    visual: "feature-orbit",
  },
  {
    number: "02",
    title: "Connect",
    tamilTitle: "இணை",
    category: "AI & WEBSOCKETS",
    tamilCategory: "AI & WEBSOCKETS",
    description:
      "FastAPI WebSocket sidecars, Gemini orchestration, and the cob/1.0 loopback bridge powering the 7-god Cyber-Olympus arena.",
    tamilDescription:
      "7-கடவுள் சைபர்-ஒலிம்பஸ் அரங்கை இயக்கும் FastAPI WebSocket, Gemini ஒருங்கிணைப்பு மற்றும் cob/1.0 பாதுகாப்பான இணைப்பு.",
    visual: "feature-network",
  },
  {
    number: "03",
    title: "Automate",
    tamilTitle: "தானியக்கு",
    category: "HARDWARE & IoT",
    tamilCategory: "HARDWARE & IoT",
    description:
      "Full-stack hardware capabilities, including custom ESP32 regulators and standalone GSM motor starters.",
    tamilDescription:
      "தனிப்பயன் ESP32 regulators மற்றும் standalone GSM motor starters உள்ளிட்ட முழு-அடுக்கு வன்பொருள் திறன்கள்.",
    visual: "feature-circuit",
  },
];

const copy = {
  en: {
    navGames: "WEB WORKS",
    navProjects: "WORLDS",
    navCommunity: "COMMUNITY",
    descriptor: "INDEPENDENT GAME STUDIO · TRICHY, TN",
    heroKicker: "WORLDS, BUILT FROM THE GROUND UP.",
    title: "BUILDING WORLDS. BREAKING LIMITS.",
    tamilTitle: "உலகங்களை உருவாக்குவோம். எல்லைகளை உடைப்போம்.",
    bio: "Independent game studio & creative tech collective. We build systems that push hardware and stories that stay with you.",
    heroMeta: "INDEPENDENT / INTERACTIVE / UNBOUND",
    explore: "EXPLORE GAMES",
    join: "JOIN DISCORD",
    consoleName: "COASTAL COMMAND CONSOLE",
    consoleLocation: "TRICHY NODE  /  LIVE",
    copyCommand: "COPY COMMAND",
    copied: "COPIED TO CLIPBOARD",
    copyFailed: "COPY FAILED — SELECT COMMAND",
    feeds: "LIVE TEXT FEEDS",
    lineupLabel: "WEB WORKS",
    lineupTamil: "இணையப் படைப்புகள்",
    lineupIntro: "Live websites, tools, and minor studio builds — shipped on the web for developers, retail brands, and local storefronts.",
    visitLive: "VISIT LIVE SITE",
    openRepo: "GITHUB",
    liveSiteBadge: "LIVE SITE",
    engineLabel: "THE ENGINE ROOM",
    engineTamil: "தொழில்நுட்பம்",
    engineIntro: "Under the surface: the systems, signals, and stubborn details that make a world feel alive.",
    principle: "BUILT TO WORK. MADE TO MATTER.",
    footerStatement: "SMALL TEAM. BIG SYSTEMS. ZERO FILLER.",
    menuOpen: "Open navigation",
    menuClose: "Close navigation",
    skip: "Skip to content",
  },
  ta: {
    navGames: "இணையப் படைப்புகள்",
    navProjects: "உலகங்கள்",
    navCommunity: "சமூகம்",
    descriptor: "சுதந்திர விளையாட்டு ஸ்டுடியோ · திருச்சி, தமிழ்நாடு",
    heroKicker: "அடித்தளத்திலிருந்து உருவாகும் உலகங்கள்.",
    title: "உலகங்களை உருவாக்குவோம். எல்லைகளை உடைப்போம்.",
    tamilTitle: "BUILDING WORLDS. BREAKING LIMITS.",
    bio: "சுதந்திரமான விளையாட்டு ஸ்டுடியோவும் படைப்புத் தொழில்நுட்பக் கூட்டிணையும். வன்பொருளை முன்னேற்றும் அமைப்புகளையும் மனதில் நிலைக்கும் கதைகளையும் உருவாக்குகிறோம்.",
    heroMeta: "சுதந்திரம் / ஊடாடல் / எல்லையற்றது",
    explore: "விளையாடவும்",
    join: "டிஸ்கார்டில் இணையவும்",
    consoleName: "கடலோர கட்டளை கன்சோல்",
    consoleLocation: "திருச்சி முனை  /  நேரலை",
    copyCommand: "கட்டளையை நகலெடு",
    copied: "கிளிப்போர்டில் நகலெடுக்கப்பட்டது",
    copyFailed: "நகலெடுக்க முடியவில்லை — கட்டளையைத் தேர்ந்தெடுக்கவும்",
    feeds: "நேரலை உரைத் தகவல்கள்",
    lineupLabel: "இணையப் படைப்புகள்",
    lineupTamil: "WEB WORKS",
    lineupIntro: "உருவாக்குநர்கள், வணிக நிறுவனங்கள் மற்றும் கடைகளுக்காக வெளியிடப்பட்ட நேரடி வலைத்தளங்களும் கருவிகளும்.",
    visitLive: "நேரலை தளம்",
    openRepo: "GITHUB",
    liveSiteBadge: "நேரலை",
    engineLabel: "தொழில்நுட்பம்",
    engineTamil: "THE ENGINE ROOM",
    engineIntro: "மேற்பரப்புக்குக் கீழே: ஓர் உலகத்தை உயிர்ப்புடன் உணரச் செய்யும் அமைப்புகள், சிக்னல்கள், நுணுக்கங்கள்.",
    principle: "செயல்பட உருவாக்கப்பட்டது. அர்த்தமளிக்க வடிவமைக்கப்பட்டது.",
    footerStatement: "சிறிய குழு. பெரிய அமைப்புகள். தேவையற்றது ஏதுமில்லை.",
    menuOpen: "வழிசெலுத்தலைத் திற",
    menuClose: "வழிசெலுத்தலை மூடு",
    skip: "உள்ளடக்கத்திற்குச் செல்க",
  },
};

function BrandMark() {
  return <KorkaiLogoMark className="brand-mark" />;
}

function SocialIcon({ name }: { name: "Discord" | "GitHub" | "Steam" | "YouTube" }) {
  if (name === "Discord") return <Gamepad2 size={17} strokeWidth={1.7} aria-hidden="true" />;
  if (name === "GitHub") return <Github size={17} strokeWidth={1.7} aria-hidden="true" />;
  if (name === "YouTube") return <Youtube size={17} strokeWidth={1.7} aria-hidden="true" />;
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5.4 7.2 10.9 5l7.5 2.7 2.9 8-6.7 4.1-2.5-2.2-2.2.7-.9 1.6-4.2-.7-2.5-3.8 1.7-6.4 1.4-1.8Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="8.6" cy="12.1" r="1.15" fill="currentColor" />
      <circle cx="15.5" cy="12.1" r="1.15" fill="currentColor" />
    </svg>
  );
}

export default function Home() {
  const [language, setLanguage] = useState<Language>("en");
  const [isCopied, setIsCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const [failedPreviews, setFailedPreviews] = useState<Record<string, boolean>>({});
  const [introVisible, setIntroVisible] = useState(() =>
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search).get("autostart") !== "1"
      : true
  );
  const text = copy[language];
  const heroRevealKey = introVisible ? "intro-hold" : "hero-ready";

  const sidebarItems =
    language === "en"
      ? [
          { label: "Home", ariaLabel: "Go to top of page", link: "#top" },
          { label: "Web Works", ariaLabel: "Explore live websites and minor projects", link: "#lineup" },
          { label: "Inside the Worlds", ariaLabel: "Explore Atlas, Marudham, and Project Tartarus", link: "#project-dossier" },
          { label: "Engine", ariaLabel: "View technical capabilities", link: "#engine-room" },
          { label: "Community", ariaLabel: "Join the KORKAI community", link: "#community" },
        ]
      : [
          { label: "முகப்பு", ariaLabel: "முகப்புக்குச் செல்க", link: "#top" },
          { label: "இணையப் படைப்புகள்", ariaLabel: "இணையப் படைப்புகளைப் பார்க்க", link: "#lineup" },
          { label: "படைப்புகளின் ஆழம்", ariaLabel: "திட்டங்களின் விரிவான பார்வை", link: "#project-dossier" },
          { label: "தொழில்நுட்பம்", ariaLabel: "தொழில்நுட்பத் திறன்கள்", link: "#engine-room" },
          { label: "சமூகம்", ariaLabel: "சமூகத்தில் இணைய", link: "#community" },
        ];

  const sidebarSocials = [
    { label: "Discord", link: "https://discord.com" },
    { label: "GitHub", link: "https://github.com/Joshua-zlitch" },
    { label: "Steam", link: "https://store.steampowered.com" },
    { label: "YouTube", link: "https://youtube.com" },
  ];

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const command = "$ curl -fsSL https://korkai.dev/play | bash";

  async function copyCommand() {
    try {
      await navigator.clipboard.writeText(command);
      setIsCopied(true);
      setCopyError(false);
    } catch {
      const input = document.createElement("textarea");
      input.value = command;
      input.setAttribute("readonly", "");
      input.style.position = "fixed";
      input.style.opacity = "0";
      document.body.appendChild(input);
      input.select();
      const success = document.execCommand("copy");
      document.body.removeChild(input);
      setIsCopied(success);
      setCopyError(!success);
    }
    window.setTimeout(() => {
      setIsCopied(false);
      setCopyError(false);
    }, 2400);
  }

  return (
    <>
    <div className="site-shell" aria-hidden={introVisible} inert={introVisible}>
      <a className="skip-link" href="#main">{text.skip}</a>
      <FadeContent
        key={`chrome-${heroRevealKey}`}
        effect="mist"
        duration={1.2}
        ease="power2.out"
        trigger="mount"
        style={{ position: "relative", zIndex: 10 }}
      >
        <div className="top-strip" aria-label="Studio location">
          <span lang={language}><span className="top-strip__dot" /> {text.descriptor}</span>
          <span className="top-strip__right" lang="en">INDEPENDENT BY DESIGN <span>·</span> SINCE 2026</span>
        </div>
        <header className="site-header">
          <a className="brand" href="#top" aria-label="கொற்கை INTERACTIVES home">
            <BrandMark />
            <span className="brand__word">
              <span lang="ta" className="brand__tamil-block">கொற்கை</span>
              <span lang="en" className="brand__sub">INTERACTIVES</span>
            </span>
          </a>
          <nav className="main-nav" aria-label="Main navigation">
            <a lang={language} href="#lineup"><span>01</span>{text.navGames}</a>
            <a lang={language} href="#project-dossier"><span>02</span>{text.navProjects}</a>
            <a lang={language} href="#community"><span>03</span>{text.navCommunity}</a>
          </nav>
          <div className="header-actions">
            <button
              className="language-toggle"
              type="button"
              onClick={() => setLanguage(language === "en" ? "ta" : "en")}
              aria-label={language === "en" ? "Switch language to Tamil" : "Switch language to English"}
              aria-pressed={language === "ta"}
            >
              <span lang="en" className={language === "en" ? "is-active" : ""}>ENG</span>
              <span className="language-toggle__divider">/</span>
              <span lang="ta" className={language === "ta" ? "is-active" : ""}>தமிழ்</span>
            </button>
          </div>
        </header>
      </FadeContent>

      <main id="main">
        <section className="hero" id="top" aria-labelledby="hero-title">
          <HeroAeroShards
            shardColor="#54D4B6"
            accentColor="#FF6E44"
            placement="full"
            material="glass"
            markers="plus"
            count={2600}
            shardSize={1.48}
            spread={1.4}
            billow={1.3}
            scale={1.12}
            glow={0.92}
            depthOfField={0.86}
            parallax={0.85}
            vignette={0.2}
            mouseInteraction
            pulseOnClick
            holdToGather
          />
          <div className="hero__scrim" aria-hidden="true" />
          <FadeContent
            key={`hero-left-${heroRevealKey}`}
            className="hero__left"
            effect="mist"
            duration={1.5}
            ease="power2.out"
            delay={0.05}
            trigger="mount"
          >
            <div className="eyebrow" lang={language}><span className="eyebrow__line" />{text.heroKicker}</div>
            <div className="hero__headline-wrap">
              {language === "en" ? (
                <>
                  <h1 id="hero-title" className="sr-only" lang="en">
                    BUILDING WORLDS. BREAKING LIMITS.
                  </h1>
                  <div className="hero-tech-headline" data-testid="hero-tech-headline">
                    <div className="hero-tech-line hero-tech-line--primary" data-testid="hero-tech-line-1">
                      <TechText
                        text="BUILDING WORLDS."
                        fontFamily='"Manrope", sans-serif'
                        fontWeight={800}
                        fontSize={92}
                        letterSpacing={-0.06}
                        align="left"
                        color="#f2efe3"
                        accentColor="#ec7354"
                        reveal="letter"
                        dashLength={4}
                        dashGap={2}
                        strokeWidth={1.5}
                        specks={15}
                        selection
                        labels
                        draggable
                        freeDrag
                        bounce={0.58}
                        clickKick
                        intro="none"
                        introDuration={2}
                        guides={false}
                        sweep
                        sweepGroup="hero-headline"
                        speed={0.85}
                      />
                    </div>
                    <div className="hero-tech-line hero-tech-line--accent" data-testid="hero-tech-line-2">
                      <TechText
                        text="BREAKING LIMITS."
                        fontFamily='"Manrope", sans-serif'
                        fontWeight={800}
                        fontSize={92}
                        letterSpacing={-0.06}
                        align="left"
                        color="#ec7354"
                        accentColor="#99c7b7"
                        reveal="letter"
                        dashLength={4}
                        dashGap={2}
                        strokeWidth={1.5}
                        specks={15}
                        selection
                        labels
                        draggable
                        freeDrag
                        bounce={0.58}
                        clickKick
                        intro="none"
                        introDuration={2}
                        guides={false}
                        sweep
                        sweepGroup="hero-headline"
                        speed={0.85}
                      />
                    </div>
                  </div>
                </>
              ) : (
                <h1 id="hero-title" lang="ta">
                  {text.title}
                </h1>
              )}
              <p className={`hero__translation${language === "ta" ? " hero__translation--en" : ""}`} lang={language === "en" ? "ta" : "en"}>{text.tamilTitle}</p>
            </div>
            <p className="hero__bio" lang={language}>{text.bio}</p>
            <div className="hero__buttons">
              <a className="button button--accent" href="#project-dossier">
                <span lang={language}>{text.explore}<span className="button__alt" lang={language === "en" ? "ta" : "en"}> / {language === "en" ? "விளையாடவும்" : "EXPLORE GAMES"}</span></span>
                <ArrowRight size={16} aria-hidden="true" />
              </a>
              <a lang={language} className="button button--ghost" href="https://discord.com" target="_blank" rel="noreferrer">
                <span>{text.join}</span><ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
            <div className="hero__bottomline">
              <span lang={language}>{text.heroMeta}</span>
              <a href="#lineup" className="scroll-cue" aria-label="Scroll to the game lineup"><span>SCROLL TO EXPLORE</span><ArrowDownRight size={15} /></a>
            </div>
          </FadeContent>

          <div className="hero__right">
            <FadeContent
              key={`hero-frame-${heroRevealKey}`}
              className="hero-art-frame"
              aria-hidden="true"
              effect="mist"
              duration={1.4}
              ease="power2.out"
              delay={0.12}
              trigger="mount"
            >
              <div className="hero-art__topline"><span>FIG. 001 / KORKAI SYSTEMS</span><span>13.08°N  80.28°E</span></div>
              <div className="hero-art__crosshair hero-art__crosshair--one">+</div>
              <div className="hero-art__crosshair hero-art__crosshair--two">+</div>
              <div className="hero-art__index">K-01</div>
            </FadeContent>
            <FadeContent
              key={`hero-console-${heroRevealKey}`}
              className="command-console"
              aria-label={text.consoleName}
              effect="mist"
              duration={1.5}
              ease="power2.out"
              delay={0.18}
              trigger="mount"
            >
              <div className="console-heading">
                <span className="console-heading__icon"><span /><span /><span /></span>
                <span lang={language}>{text.consoleName}</span>
                <span className="console-live" lang={language}><i />{text.consoleLocation}</span>
              </div>
              <div className="console-command">
                <code lang="en"><span className="console-prompt">$</span> curl -fsSL https://korkai.dev/play | bash</code>
                <button lang={language} className="copy-button" type="button" onClick={copyCommand} aria-label={isCopied ? text.copied : text.copyCommand}>
                  {isCopied ? <Check size={14} /> : <Copy size={14} />}
                  <span lang={language}>{isCopied ? text.copied : copyError ? text.copyFailed : text.copyCommand}</span>
                </button>
              </div>
              <div className="console-feeds">
                <span lang={language}>{text.feeds}</span>
                <div className="feed-row"><span>LEOD: <b>PM</b></span><span>LPCR: <b>PM</b></span><span className="feed-state"><i />SYS OK</span></div>
              </div>
              <span className="sr-only" aria-live="polite">{isCopied ? text.copied : copyError ? text.copyFailed : ""}</span>
            </FadeContent>
          </div>
          <FadeContent
            key={`hero-note-${heroRevealKey}`}
            className="hero__vertical-note"
            aria-hidden="true"
            effect="fade"
            blur={4}
            duration={1.2}
            ease="power2.out"
            delay={0.22}
            trigger="mount"
          >
            KORKAI INTERACTIVES — COASTAL SYSTEMS LAB
          </FadeContent>
        </section>

        <section className="lineup section-paper" id="lineup" aria-labelledby="lineup-title">
          <FadeContent
            effect="mist"
            duration={1.5}
            ease="power2.out"
            stagger={0.1}
            threshold={0.1}
          >
            <div className="section-topline">
              <div><span className="section-kicker">01 / WEB WORKS</span><span className="section-rule" /></div>
              <span className="section-side-note">WEBSITES & MINOR STUDIO BUILDS</span>
            </div>
            <div className="section-heading-row">
              <div>
                <h2 id="lineup-title" lang={language === "ta" ? "ta" : "en"}>{text.lineupLabel}<span className="heading-tamil" lang={language === "en" ? "ta" : "en"}> / {text.lineupTamil}</span></h2>
                <p className="section-intro" lang={language}>{text.lineupIntro}</p>
              </div>
              <span className="project-count"><b>03</b><span>LIVE<br />WEB WORKS</span></span>
            </div>
          </FadeContent>
          <FadeContent
            className="project-grid"
            id="projects"
            effect="mist"
            duration={1.6}
            ease="power2.out"
            stagger={0.12}
            threshold={0.1}
          >
            {webWorks.map((work) => {
              const previewBroken = Boolean(failedPreviews[work.slug]);

              return (
                <article className="project-card" key={work.slug} data-webwork={work.slug}>
                  <a
                    className="project-card__visual-wrap"
                    href={work.url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Visit ${work.name} live site`}
                  >
                    {previewBroken ? (
                      <div className="project-card__preview-fallback">
                        <span>{work.domain}</span>
                      </div>
                    ) : (
                      <img
                        className="project-card__preview-img project-card__preview-img--ui"
                        src={work.previewImage}
                        alt={work.previewAlt}
                        loading="lazy"
                        decoding="async"
                        onError={() =>
                          setFailedPreviews((prev) => ({ ...prev, [work.slug]: true }))
                        }
                      />
                    )}
                    <div className="project-card__visual-label">
                      <span lang={language}>{language === "en" ? work.category : work.tamilCategory}</span>
                      <span className="project-card__status" lang={language}>
                        <i />
                        {text.liveSiteBadge}
                      </span>
                    </div>
                  </a>
                  <div className="project-card__content">
                    <div className="project-card__repo-head">
                      <a
                        className="project-card__repo-handle"
                        href={work.url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <Globe size={12} aria-hidden="true" />
                        <span>{work.domain}</span>
                      </a>
                      <span className="project-card__repo-branch">
                        <span>{work.number} / 03</span>
                      </span>
                    </div>
                    <div className="project-card__title-row">
                      <h3>{work.name}</h3>
                      <span className="project-card__tamil" lang="ta">{work.tamilName}</span>
                    </div>
                    <p lang={language}>{language === "en" ? work.description : work.tamilDescription}</p>

                    <div className="repo-commit-line">
                      <code>{work.highlightCode}</code>
                      <span className="repo-commit-msg" title={work.highlightText}>
                        {work.highlightText}
                      </span>
                    </div>

                    <div className="project-card__bottom">
                      <div className="project-card__meta-tags">
                        {work.tags.map((tag, idx) => (
                          <span className="project-card__meta-item" key={tag}>
                            {idx > 0 && <span className="project-card__meta-sep" aria-hidden="true">·</span>}
                            <span lang="en">{tag}</span>
                          </span>
                        ))}
                      </div>
                      <span className="project-card__identifier" aria-hidden="true">W-{work.number}</span>
                    </div>

                    <div className={`project-card__actions-row${work.repositoryUrl ? "" : " project-card__actions-row--single"}`}>
                      <a
                        className="project-card__explore"
                        href={work.url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <span lang={language}>{text.visitLive}</span>
                        <ArrowUpRight size={14} aria-hidden="true" />
                      </a>
                      {work.repositoryUrl && (
                        <a
                          className="project-card__secondary-link"
                          href={work.repositoryUrl}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`Open ${work.repositoryHandle ?? work.name} on GitHub`}
                        >
                          <Github size={13} aria-hidden="true" />
                          <span>{text.openRepo}</span>
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </FadeContent>
          <FadeContent
            className="lineup-footnote"
            effect="mist"
            duration={1.2}
            ease="power2.out"
            threshold={0.1}
          >
            <span>WEB WORKS 01—03</span><span>SHADER MEDIC · COOKEBYTE · CREAMY SCROLL STORY</span><span>↑ SCROLL FOR WORLDS</span>
          </FadeContent>
        </section>

        <ProjectShowcase language={language} />

        <section className="engine-room" id="engine-room" aria-labelledby="engine-title">
          <div className="engine-room__backdrop" aria-hidden="true"><span /><span /><span /></div>
          <FadeContent
            effect="mist"
            duration={1.5}
            ease="power2.out"
            stagger={0.1}
            threshold={0.1}
          >
            <div className="section-topline section-topline--dark">
              <div><span className="section-kicker">03 / CAPABILITIES</span><span className="section-rule" /></div>
              <span className="section-side-note">WHERE WORLDS MEET HARDWARE</span>
            </div>
            <div className="section-heading-row section-heading-row--dark">
              <div>
                <h2 id="engine-title">{text.engineLabel}<span className="heading-tamil" lang={language === "en" ? "ta" : "en"}> / {text.engineTamil}</span></h2>
                <p className="section-intro" lang={language}>{text.engineIntro}</p>
              </div>
              <div className="engine-stamp"><BrandMark /><span>ENGINEERED<br />IN TAMIL NADU</span></div>
            </div>
          </FadeContent>
          <FadeContent
            className="feature-list"
            effect="mist"
            duration={1.6}
            ease="power2.out"
            stagger={0.12}
            threshold={0.1}
          >
            {features.map((feature) => (
              <article className="feature-row" key={feature.number}>
                <span className="feature-row__number">{feature.number}<span> / 03</span></span>
                <div className={`feature-glyph ${feature.visual}`} aria-hidden="true"><i /><i /><i /><i /></div>
                <div className="feature-row__main">
                  <span className="feature-row__category" lang={language === "en" || feature.number !== "01" ? "en" : "ta"}>{language === "en" ? feature.category : feature.tamilCategory}</span>
                  <h3><span lang={language}>{language === "en" ? feature.title : feature.tamilTitle}</span><span className="feature-row__alt" lang={language === "en" ? "ta" : "en"}> / {language === "en" ? feature.tamilTitle : feature.title}</span></h3>
                </div>
                <p className="feature-row__description" lang={language}>{language === "en" ? feature.description : feature.tamilDescription}</p>
                <span className="feature-row__arrow" aria-hidden="true"><ArrowUpRight size={18} /></span>
              </article>
            ))}
          </FadeContent>
          <FadeContent
            className="engine-room__closing"
            lang={language}
            effect="mist"
            duration={1.2}
            ease="power2.out"
            threshold={0.1}
          >
            <span className="engine-room__closing-mark">✳</span><span>{text.principle}</span><span className="engine-room__closing-line" />
          </FadeContent>
        </section>
      </main>

      <footer className="site-footer" id="community">
        <FadeContent
          className="footer-main"
          effect="mist"
          duration={1.6}
          ease="power2.out"
          stagger={0.1}
          threshold={0.1}
        >
          <div className="footer-brand-block">
            <a className="brand brand--footer" href="#top" aria-label="கொற்கை INTERACTIVES home">
              <BrandMark />
              <span className="brand__word">
                <span lang="ta" className="brand__tamil-block">கொற்கை</span>
                <span lang="en" className="brand__sub">INTERACTIVES</span>
              </span>
            </a>
            <p lang={language}>{text.footerStatement}</p>
            <span className="footer-coordinate">10°48′N  78°41′E — TRICHY, TN</span>
          </div>
          <div className="footer-invite">
            <span className="section-kicker">THE SIGNAL IS OPEN</span>
            <h2 lang={language}>{language === "en" ? <>MAKE SOMETHING<br /><span lang="en">WORTH PLAYING.</span></> : <>விளையாடத் தகுந்த<br /><span lang="ta">ஒன்றை உருவாக்குவோம்.</span></>}</h2>
            <a lang={language} className="footer-join" href="https://discord.com" target="_blank" rel="noreferrer">{text.join}<ArrowUpRight size={16} /></a>
          </div>
          <div className="footer-socials" aria-label="Social links">
            {[
              { name: "Discord" as const, href: "https://discord.com" },
              { name: "GitHub" as const, href: "https://github.com/Joshua-zlitch" },
              { name: "Steam" as const, href: "https://store.steampowered.com" },
              { name: "YouTube" as const, href: "https://youtube.com" },
            ].map((social) => (
              <a href={social.href} key={social.name} target="_blank" rel="noreferrer" aria-label={social.name}>
                <SocialIcon name={social.name} /><span lang="en">{social.name}</span><ArrowUpRight className="social-arrow" size={13} />
              </a>
            ))}
          </div>
        </FadeContent>
        <FadeContent
          className="footer-bottom"
          lang="en"
          effect="mist"
          duration={1.2}
          ease="power2.out"
          threshold={0.05}
        >
          <span>Built with pride in Trichy, Tamil Nadu <span className="footer-separator">|</span> © 2026 KORKAI INTERACTIVES. Zero bloat.</span>
          <a href="#top">BACK TO TOP <ArrowUpRight size={13} /></a>
          <span className="footer-last">GOOD GAMES. GOOD SYSTEMS.</span>
        </FadeContent>
      </footer>
      <StaggeredMenu
        className={`korkai-staggered-menu${language === "ta" ? " korkai-staggered-menu--ta" : ""}`}
        position="right"
        isFixed
        items={sidebarItems}
        socialItems={sidebarSocials}
        displaySocials
        displayItemNumbering
        menuButtonColor="#f3efe4"
        openMenuButtonColor="#101b19"
        changeMenuColorOnOpen
        colors={["#17372e", "#ec7354"]}
        logoUrl="/korkai-mark.svg"
        accentColor="#d85b3f"
      />
    </div>
    {introVisible && <IntroLoader onComplete={() => setIntroVisible(false)} />}
    </>
  );
}
