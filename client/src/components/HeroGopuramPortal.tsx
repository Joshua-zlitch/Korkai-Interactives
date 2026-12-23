import { useEffect, useRef, type ReactNode } from "react";
import { ArrowDown } from "lucide-react";
import {
  MANDAPAM_TEXTURES,
  computeHeroGopuramStage,
  type ShowroomLanguage,
} from "@/lib/showroomPlates";

interface HeroGopuramPortalProps {
  language: ShowroomLanguage;
  children: ReactNode;
}

const DOOR_CENTER_Y_RATIO = 0.828;

export default function HeroGopuramPortal({
  language,
  children,
}: HeroGopuramPortalProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const stickyRef = useRef<HTMLDivElement | null>(null);
  const heroWrapRef = useRef<HTMLDivElement | null>(null);
  const gopuramRef = useRef<HTMLDivElement | null>(null);
  const plaqueRef = useRef<HTMLDivElement | null>(null);
  const wakeRef = useRef<() => void>(() => {});

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;
    let targetP = 0;
    let currentP = 0;
    let lastTime = performance.now();

    const applyStage = (p: number) => {
      const track = trackRef.current;
      const sticky = stickyRef.current;
      const heroWrap = heroWrapRef.current;
      const gopuram = gopuramRef.current;
      const plaque = plaqueRef.current;
      if (!track || !sticky || !heroWrap || !gopuram) return;

      const stage = computeHeroGopuramStage(p);
      const vh = window.innerHeight || 900;
      const gopuramH = gopuram.offsetHeight || vh * 1.1;

      // Exact dynamic topY so the gopuram tower crowns over the Hero at p=0.34,
      // never lifts its base off the viewport floor during coscroll, and locks
      // the rectangular doorway dead-center at 50vh during enter.
      const riseStartY = vh * 1.06;
      const riseEndY = Math.max(-vh * 0.14, vh * 0.04 - Math.max(0, gopuramH - vh * 1.04) * 0.25);
      const doorLockTopY = vh * 0.5 - DOOR_CENTER_Y_RATIO * gopuramH;
      const floorClampTopY =
        vh - gopuramH * (DOOR_CENTER_Y_RATIO + (1 - DOOR_CENTER_Y_RATIO) * stage.gopuramScale);

      let gopuramTopPx = riseStartY;
      if (stage.phase === "rise") {
        const t = (108 - stage.gopuramTopVh) / 104;
        gopuramTopPx = riseStartY + (riseEndY - riseStartY) * t;
      } else if (stage.phase === "coscroll") {
        const t = (4 - stage.gopuramTopVh) / 47;
        gopuramTopPx = Math.max(
          floorClampTopY,
          riseEndY + (doorLockTopY - riseEndY) * t
        );
      } else if (stage.phase === "enter" || stage.phase === "done") {
        gopuramTopPx = doorLockTopY;
      }

      heroWrap.style.transform = `translate3d(0, ${stage.heroOffsetVh.toFixed(2)}svh, 0)`;
      heroWrap.style.opacity = stage.heroOpacity.toFixed(3);
      heroWrap.style.visibility =
        stage.heroOpacity <= 0.005 || stage.heroOffsetVh <= -108 ? "hidden" : "visible";
      heroWrap.style.pointerEvents = p < 0.40 ? "auto" : "none";

      gopuram.style.transform = `translate3d(-50%, ${gopuramTopPx.toFixed(1)}px, 0) scale(${stage.gopuramScale.toFixed(3)})`;
      gopuram.style.visibility = stage.phase === "hero" || stage.phase === "done" ? "hidden" : "visible";

      sticky.style.setProperty("--gp-void", stage.voidBackdropOpacity.toFixed(3));
      sticky.style.setProperty("--gp-veil", stage.doorVeilOpacity.toFixed(3));
      sticky.style.opacity = stage.portalOpacity.toFixed(3);
      sticky.style.visibility = stage.portalOpacity <= 0.005 ? "hidden" : "visible";
      sticky.style.pointerEvents = stage.phase === "done" ? "none" : "auto";

      // Once Hero completely exits & doorway zoom opens, let scroll/click hit Mandapam cleanly
      if (stage.phase === "enter" && p > 0.88) {
        sticky.style.pointerEvents = "none";
      }

      gopuram.style.willChange = stage.phase === "hero" || stage.phase === "done" ? "auto" : "transform";
      heroWrap.style.willChange = stage.phase === "done" ? "auto" : "transform, opacity";

      if (plaque) {
        plaque.style.opacity = stage.plaqueOpacity.toFixed(3);
        plaque.style.pointerEvents = stage.plaqueOpacity > 0.4 ? "auto" : "none";
      }
    };

    const directScroll =
      reduced ||
      window.matchMedia("(max-width: 760px)").matches ||
      window.matchMedia("(pointer: coarse)").matches;

    const tick = (now: number) => {
      rafId = 0;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const damp = directScroll ? 1 : 1 - Math.exp(-12 * dt);
      const nextP = currentP + (targetP - currentP) * damp;
      const remaining = Math.abs(targetP - nextP);
      currentP = remaining < 0.0006 ? targetP : nextP;
      applyStage(currentP);

      if (remaining >= 0.0006) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const wake = () => {
      if (rafId !== 0) return;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };
    wakeRef.current = wake;

    const syncScroll = () => {
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      targetP = Math.max(0, Math.min(1, -rect.top / scrollable));
      if (directScroll || Math.abs(targetP - currentP) > 0.35) {
        currentP = targetP;
        applyStage(currentP);
      } else {
        wake();
      }
    };

    syncScroll();
    currentP = targetP;
    applyStage(currentP);

    window.addEventListener("scroll", syncScroll, { passive: true });
    window.addEventListener("resize", syncScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", syncScroll);
      window.removeEventListener("resize", syncScroll);
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      wakeRef.current = () => {};
    };
  }, []);

  const handleEnterHall = () => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const targetTop = Math.round(
      rect.top + window.scrollY + Math.max(1, track.offsetHeight - window.innerHeight)
    );
    window.scrollTo({ top: targetTop, behavior: "smooth" });
  };

  return (
    <div className="hero-portal-track" ref={trackRef} id="top">
      <div className="hero-portal-sticky" ref={stickyRef}>
        <div className="hero-portal-hero" ref={heroWrapRef}>
          {children}
        </div>

        {/* Towering Thanjavur Periya Kovil outer gopuram rising over Hero -> co-scroll -> doorway walk-through */}
        <div
          className="hero-portal-gopuram"
          ref={gopuramRef}
          aria-hidden="false"
        >
          {/* Solid obsidian matte outside the rectangular gate opening so nothing leaks behind the gopuram */}
          <div className="hero-portal-void-hole" aria-hidden="true" />
          {/* Solid dark granite foundation extending infinitely below the gopuram while rising */}
          <div className="hero-portal-plinth" aria-hidden="true" />

          <img
            className="hero-portal-img"
            src={MANDAPAM_TEXTURES.entryArch}
            alt="Towering Thanjavur Periya Kovil style five-tier Chola granite gopuram entrance gateway"
            loading="eager"
            decoding="sync"
            draggable={false}
          />
        </div>

        <div className="hero-portal-plaque" ref={plaqueRef} lang={language}>
          <span className="sg-arch-wing">
            {language === "en" ? "Entrance · Kovil Gopuram" : "நுழைவு · கோவில் கோபுரம்"}
          </span>
          <h2 className="hero-portal-plaque__title">
            {language === "en" ? "Korkai Mandapam" : "கொற்கை மண்டபம்"}
          </h2>
          <p className="hero-portal-plaque__sub">
            {language === "en"
              ? "Scroll forward to pass straight through the gopuram gate"
              : "கோபுர வாயில் வழியாக உள்ளே நுழைய ஸ்க்ரோல் செய்யவும்"}
          </p>
          <button
            type="button"
            className="sg-arch-cta"
            onClick={handleEnterHall}
          >
            <span>{language === "en" ? "Enter the gate" : "உள்ளே செல்லவும்"}</span>
            <ArrowDown size={14} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
