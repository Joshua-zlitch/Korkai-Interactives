import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { Link } from "wouter";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  X,
} from "lucide-react";
import {
  MANDAPAM_PREVIEW_STOPS,
  MANDAPAM_SECOND_ARCH_INDEX,
  MANDAPAM_STOPS,
  MANDAPAM_TEXTURES,
  MONUMENT_WASH_GRADIENTS,
  TAMIL_MONUMENTS,
  computeArchPresentation,
  computeMandapamBayZ,
  computeMandapamStandProgress,
  computePlatePresentation,
  computeShowroomProgress,
  computeWingGateAlpha,
  type MandapamPreviewStop,
  type MandapamStop,
  type ShowroomLanguage,
} from "@/lib/showroomPlates";
import MandapamStoneShaderCanvas from "@/components/MandapamStoneShaderCanvas";

const YALI_RELIEF_URL = "/assets/showroom/tamil_yali_relief_wall_1797864785688.jpg";

interface TamilScrollGalleryProps {
  language: ShowroomLanguage;
}

const BAY_COUNT = 6;
const BAY_LENGTH = 1120;
const STOP_SPACING = 980;
const PLATE_ANCHOR_Z = -340;
const ARCH_ANCHOR_Z = -260;
const MAX_CAM_Z = (MANDAPAM_STOPS.length - 1) * STOP_SPACING;
const BAY_INDICES = Array.from({ length: BAY_COUNT }, (_, i) => i);

const PREVIEW_INDEX_BY_STOP_ID: Record<string, number> = {};
MANDAPAM_PREVIEW_STOPS.forEach((p, idx) => {
  PREVIEW_INDEX_BY_STOP_ID[p.id] = idx;
});

function getActiveStopLabel(stop: MandapamStop, language: ShowroomLanguage): string {
  if (stop.kind === "arch") {
    return language === "en" ? stop.wingLabel : stop.tamilWingLabel;
  }
  if (stop.kind === "info") {
    const wing =
      stop.wing === "web"
        ? language === "en"
          ? "Web Works"
          : "இணையப் படைப்பு"
        : language === "en"
          ? "Main Projects"
          : "முதன்மைப் படைப்பு";
    return `${wing} · ${language === "en" ? stop.title : stop.tamilTitle}`;
  }
  const wing =
    stop.wing === "web"
      ? language === "en"
        ? "Web Preview"
        : "இணைய முன்னோட்டம்"
      : language === "en"
        ? `Preview ${stop.previewNumber}/${stop.previewTotal}`
        : `முன்னோட்டம் ${stop.previewNumber}/${stop.previewTotal}`;
  return `${wing} · ${language === "en" ? stop.projectTitle : stop.tamilProjectTitle}`;
}

export default function TamilScrollGallery({ language }: TamilScrollGalleryProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const hallRef = useRef<HTMLDivElement | null>(null);
  const entryHoldRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const archWorldRef = useRef<HTMLDivElement | null>(null);
  const plateWorldRef = useRef<HTMLDivElement | null>(null);
  const bayRefs = useRef<(HTMLDivElement | null)[]>([]);
  const stopNodeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const stopCardRefs = useRef<(HTMLElement | null)[]>([]);
  const colorImgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const grooveRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const stopActiveRefs = useRef<boolean[]>(MANDAPAM_STOPS.map((_, i) => i === 0));
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const tourTimerRef = useRef<number | null>(null);

  const targetCamRef = useRef(0);
  const currentCamRef = useRef(0);
  const lookTargetRef = useRef({ x: 50, y: 50 });
  const lookCurrentRef = useRef({ x: 50, y: 50 });
  const isInViewRef = useRef(true);
  const isMobileRef = useRef(false);
  const activeIndexRef = useRef(0);
  const wakeLoopRef = useRef<() => void>(() => {});
  const languageRef = useRef<ShowroomLanguage>(language);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isTouring, setIsTouring] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [showWall, setShowWall] = useState(false);

  languageRef.current = language;

  const activeStop = MANDAPAM_STOPS[activeIndex] ?? MANDAPAM_STOPS[0];
  const activeMonument = TAMIL_MONUMENTS[activeStop.monumentId];
  const activeWash = MONUMENT_WASH_GRADIENTS[activeStop.monumentId];
  const lightboxPlate: MandapamPreviewStop | null =
    lightboxIndex !== null ? MANDAPAM_PREVIEW_STOPS[lightboxIndex] ?? null : null;
  const lightboxMonument = lightboxPlate ? TAMIL_MONUMENTS[lightboxPlate.monumentId] : null;

  const stopTour = useCallback(() => {
    setIsTouring(false);
    if (tourTimerRef.current !== null) {
      window.clearInterval(tourTimerRef.current);
      tourTimerRef.current = null;
    }
  }, []);

  const scrollToStop = useCallback(
    (index: number, behavior: ScrollBehavior = "smooth") => {
      const hall = hallRef.current;
      if (!hall) return;
      const clamped = Math.max(0, Math.min(MANDAPAM_STOPS.length - 1, index));
      const rect = hall.getBoundingClientRect();
      const holdPx = entryHoldRef.current?.offsetHeight || 0;
      const hallStart = rect.top + window.scrollY + holdPx;
      const scrollable = Math.max(1, hall.offsetHeight - holdPx - window.innerHeight);
      const segPx = Math.max(1, scrollable / Math.max(1, MANDAPAM_STOPS.length - 1));
      window.scrollTo({
        top: Math.round(hallStart + clamped * segPx),
        behavior,
      });
    },
    []
  );

  // Zero-React-re-render, demand-driven 3D camera & scene updater
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const mobileMq = window.matchMedia("(max-width: 640px)");
    let rafId = 0;
    let lastTime = performance.now();

    const updateMobileFlag = () => {
      isMobileRef.current = mobileMq.matches;
    };
    updateMobileFlag();

    const applyScene = (camZ: number) => {
      const bobY = reduced ? 0 : Math.sin(camZ * 0.0085) * 4.5;
      const worldTransform = `translate3d(0, ${bobY.toFixed(2)}px, 0)`;

      const archWorld = archWorldRef.current;
      if (archWorld) archWorld.style.transform = worldTransform;
      const plateWorld = plateWorldRef.current;
      if (plateWorld) plateWorld.style.transform = worldTransform;

      // Seamless infinite Mandapam stone corridor bays (GPU alpha dimming, zero CSS filter)
      const mobile = isMobileRef.current;
      for (let b = 0; b < BAY_COUNT; b++) {
        const el = bayRefs.current[b];
        if (!el) continue;
        const bayZ = computeMandapamBayZ(b, camZ, BAY_LENGTH, BAY_COUNT);
        if (mobile && bayZ < -3400) {
          if (el.style.visibility !== "hidden") el.style.visibility = "hidden";
          continue;
        }
        if (el.style.visibility === "hidden") el.style.visibility = "visible";
        const dimOpacity = Math.max(0, Math.min(0.66, Math.max(0, -bayZ - 420) / 5600));
        el.style.transform = `translate3d(0, 0, ${bayZ.toFixed(1)}px)`;
        el.style.setProperty("--sg-bay-dim", dimOpacity.toFixed(2));
      }

      const lang = languageRef.current;

      for (let i = 0; i < MANDAPAM_STOPS.length; i++) {
        const stop = MANDAPAM_STOPS[i];
        const node = stopNodeRefs.current[i];
        if (!node) continue;

        // Wing II (Main Projects) stays concealed behind the 2nd arch until crossing it
        const gateAlpha = computeWingGateAlpha(
          i,
          camZ,
          STOP_SPACING,
          MANDAPAM_SECOND_ARCH_INDEX
        );

        if (stop.kind === "arch") {
          const pres = computeArchPresentation(i, camZ, STOP_SPACING, ARCH_ANCHOR_Z);
          if (!pres.visible || pres.opacity <= 0.004) {
            if (node.style.visibility !== "hidden") {
              node.style.visibility = "hidden";
              node.style.opacity = "0";
              node.setAttribute("aria-hidden", "true");
            }
            const card = stopCardRefs.current[i];
            if (card) card.classList.remove("is-active");
            stopActiveRefs.current[i] = false;
            continue;
          }

          node.style.visibility = "visible";
          node.style.opacity = String(pres.opacity);
          node.style.zIndex = String(Math.round(6200 + pres.relZ));
          // Anchor at exact ARCH_ANCHOR_Z while scaling around doorway center so user walks straight through the gate
          const frameZ = pres.relZ > ARCH_ANCHOR_Z ? ARCH_ANCHOR_Z : pres.relZ;
          node.style.transform = `translate3d(0, 0, ${frameZ.toFixed(1)}px)`;
          node.style.setProperty("--sg-focus", pres.focus.toFixed(3));
          node.style.setProperty("--sg-arch-scale", pres.gateScale.toFixed(3));
          node.style.setProperty("--sg-arch-void", pres.backdropOpacity.toFixed(3));
          node.style.setProperty("--sg-arch-veil", pres.doorVeilOpacity.toFixed(3));
          node.removeAttribute("aria-hidden");

          stopActiveRefs.current[i] = pres.isActive;
          const card = stopCardRefs.current[i];
          if (card) card.classList.toggle("is-active", pres.isActive && pres.gateScale < 1.35);
          continue;
        }

        const dodgeDir: -1 | 1 =
          stop.kind === "preview" ? (stop.side === "left" ? -1 : 1) : i % 2 === 0 ? 1 : -1;
        const pres = computePlatePresentation(
          i,
          camZ,
          STOP_SPACING,
          PLATE_ANCHOR_Z,
          dodgeDir
        );
        const finalOpacity = Number((pres.opacity * gateAlpha).toFixed(3));

        if (!pres.visible || finalOpacity <= 0.004) {
          if (node.style.visibility !== "hidden") {
            node.style.visibility = "hidden";
            node.style.opacity = "0";
            node.setAttribute("aria-hidden", "true");
          }
          const card = stopCardRefs.current[i];
          if (card) {
            card.tabIndex = -1;
            card.classList.remove("is-active");
          }
          stopActiveRefs.current[i] = false;
          continue;
        }

        const baseX =
          mobile || stop.kind === "info"
            ? 0
            : stop.side === "right"
              ? 120
              : -120;
        const dodgeScale = mobile ? 0.56 : 1;
        const xOffset = baseX + pres.dodgeX * dodgeScale;
        const yOffset = mobile ? -8 : stop.kind === "info" ? -4 : 10;
        const swayDeg =
          reduced || stop.kind === "info"
            ? 0
            : Math.sin(camZ * 0.0022 + i * 1.9) * 0.35;
        const yawDeg = reduced ? 0 : pres.dodgeYawDeg;

        node.style.visibility = "visible";
        node.style.opacity = String(finalOpacity);
        node.style.zIndex = String(Math.round(5000 + pres.relZ));
        node.style.transform = `translate3d(${xOffset.toFixed(1)}px, ${yOffset}px, ${pres.relZ.toFixed(1)}px) rotateY(${yawDeg.toFixed(2)}deg) rotateZ(${swayDeg.toFixed(2)}deg)`;
        node.style.setProperty("--sg-burin", `${pres.burinPx}px`);
        node.style.setProperty("--sg-focus", pres.focus.toFixed(3));
        node.setAttribute("data-collision-dodge", (pres.dodgeX * dodgeScale).toFixed(1));
        node.removeAttribute("aria-hidden");

        const prevActive = stopActiveRefs.current[i];
        stopActiveRefs.current[i] = pres.isActive && gateAlpha > 0.65;
        const card = stopCardRefs.current[i];
        if (card) {
          if (stop.kind === "preview") {
            card.tabIndex = pres.isActive || finalOpacity > 0.35 ? 0 : -1;
          }
          if (prevActive !== stopActiveRefs.current[i]) {
            card.classList.toggle("is-active", stopActiveRefs.current[i]);
            if (stop.kind === "preview") {
              card.setAttribute(
                "aria-label",
                stopActiveRefs.current[i]
                  ? lang === "en"
                    ? `Open ${stop.title} full size`
                    : `${stop.tamilTitle} முழு அளவில் பார்க்க`
                  : lang === "en"
                    ? `Walk to ${stop.title}`
                    : `${stop.tamilTitle} நோக்கி நகர`
              );
            }
          }
        }

        if (stop.kind === "preview") {
          const colorImg = colorImgRefs.current[i];
          if (colorImg) {
            colorImg.style.opacity = stopActiveRefs.current[i]
              ? "1"
              : Math.min(1, pres.focus * 1.35).toFixed(3);
          }
          const grooves = grooveRefs.current[i];
          if (grooves) {
            grooves.style.opacity = stopActiveRefs.current[i]
              ? "0"
              : (1 - pres.focus).toFixed(3);
          }
        }
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const damp = reduced || isMobileRef.current ? 1 : 1 - Math.exp(-9.2 * dt);
      const nextCam =
        currentCamRef.current + (targetCamRef.current - currentCamRef.current) * damp;
      const camRemaining = Math.abs(targetCamRef.current - nextCam);

      currentCamRef.current = camRemaining < 0.2 ? targetCamRef.current : nextCam;
      applyScene(currentCamRef.current);

      let lookMoving = false;
      const stage = stageRef.current;
      if (stage && finePointer && !reduced) {
        const lDamp = 1 - Math.exp(-6.0 * dt);
        const dx = lookTargetRef.current.x - lookCurrentRef.current.x;
        const dy = lookTargetRef.current.y - lookCurrentRef.current.y;
        if (Math.abs(dx) > 0.04 || Math.abs(dy) > 0.04) {
          lookCurrentRef.current.x += dx * lDamp;
          lookCurrentRef.current.y += dy * lDamp;
          lookMoving = true;
        } else {
          lookCurrentRef.current.x = lookTargetRef.current.x;
          lookCurrentRef.current.y = lookTargetRef.current.y;
        }
        stage.style.setProperty("--sg-look-x", `${lookCurrentRef.current.x.toFixed(2)}%`);
        stage.style.setProperty("--sg-look-y", `${lookCurrentRef.current.y.toFixed(2)}%`);
      }

      if (isInViewRef.current && (camRemaining >= 0.2 || lookMoving)) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const wakeLoop = () => {
      if (rafId !== 0 || !isInViewRef.current) return;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };
    wakeLoopRef.current = wakeLoop;

    const syncScrollTarget = () => {
      const hall = hallRef.current;
      if (!hall) return;
      const rect = hall.getBoundingClientRect();
      const holdPx = entryHoldRef.current?.offsetHeight || 0;
      const scrollable = Math.max(1, hall.offsetHeight - holdPx - window.innerHeight);
      const segHeight = scrollable / Math.max(1, MANDAPAM_STOPS.length - 1);
      const state = computeShowroomProgress(-rect.top - holdPx, segHeight, MANDAPAM_STOPS.length);
      const stand = computeMandapamStandProgress(
        state.normalizedProgress,
        MANDAPAM_STOPS.length,
        10,
        0.1
      );

      targetCamRef.current = stand.effectiveNormalizedProgress * MAX_CAM_Z;
      if (sectionRef.current) {
        const sec = sectionRef.current;
        if (sec.getAttribute("data-stand-state") !== stand.standingAt) {
          sec.setAttribute("data-stand-state", stand.standingAt);
        }
        const prevStr = stand.distFromPrevUnits.toFixed(2);
        if (sec.getAttribute("data-dist-prev-units") !== prevStr) {
          sec.setAttribute("data-dist-prev-units", prevStr);
        }
        const frontStr = stand.distToFrontUnits.toFixed(2);
        if (sec.getAttribute("data-dist-front-units") !== frontStr) {
          sec.setAttribute("data-dist-front-units", frontStr);
        }
      }
      if (
        isMobileRef.current ||
        Math.abs(targetCamRef.current - currentCamRef.current) > STOP_SPACING * 2.4
      ) {
        currentCamRef.current = targetCamRef.current;
        applyScene(currentCamRef.current);
      }
      const nextActive =
        stand.standingAt === "previous"
          ? stand.prevIndex
          : stand.standingAt === "front"
            ? stand.nextIndex
            : state.activeIndex;
      if (nextActive !== activeIndexRef.current) {
        activeIndexRef.current = nextActive;
        setActiveIndex(nextActive);
      }
      wakeLoop();
    };

    const onResize = () => {
      updateMobileFlag();
      syncScrollTarget();
      applyScene(currentCamRef.current);
    };

    const observer =
      typeof IntersectionObserver !== "undefined" && sectionRef.current
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              isInViewRef.current = Boolean(entry?.isIntersecting);
              if (isInViewRef.current) {
                syncScrollTarget();
              } else if (rafId !== 0) {
                window.cancelAnimationFrame(rafId);
                rafId = 0;
              }
            },
            { rootMargin: "320px 0px" }
          )
        : null;
    if (observer && sectionRef.current) observer.observe(sectionRef.current);

    syncScrollTarget();
    currentCamRef.current = targetCamRef.current;
    applyScene(currentCamRef.current);

    window.addEventListener("scroll", syncScrollTarget, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    mobileMq.addEventListener("change", onResize);

    const stage = stageRef.current;
    const onPointerMove = (e: PointerEvent) => {
      if (!stage || !isInViewRef.current) return;
      const rect = stage.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;
      lookTargetRef.current.x = 46.5 + nx * 7;
      lookTargetRef.current.y = 46.5 + ny * 7;
      wakeLoop();
    };
    const onPointerLeave = () => {
      lookTargetRef.current.x = 50;
      lookTargetRef.current.y = 50;
      wakeLoop();
    };

    if (stage && finePointer && !reduced) {
      stage.addEventListener("pointermove", onPointerMove, { passive: true });
      stage.addEventListener("pointerleave", onPointerLeave, { passive: true });
    }

    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener("scroll", syncScrollTarget);
      window.removeEventListener("resize", onResize);
      mobileMq.removeEventListener("change", onResize);
      if (stage && finePointer && !reduced) {
        stage.removeEventListener("pointermove", onPointerMove);
        stage.removeEventListener("pointerleave", onPointerLeave);
      }
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      wakeLoopRef.current = () => {};
    };
  }, []);

  useEffect(() => {
    if (!isTouring) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      stopTour();
      return undefined;
    }

    const cancelOnUserScroll = () => stopTour();
    window.addEventListener("wheel", cancelOnUserScroll, { passive: true });
    window.addEventListener("touchstart", cancelOnUserScroll, { passive: true });

    let current = activeIndexRef.current;
    tourTimerRef.current = window.setInterval(() => {
      current = (current + 1) % MANDAPAM_STOPS.length;
      scrollToStop(current, "smooth");
    }, 3000);

    return () => {
      window.removeEventListener("wheel", cancelOnUserScroll);
      window.removeEventListener("touchstart", cancelOnUserScroll);
      if (tourTimerRef.current !== null) {
        window.clearInterval(tourTimerRef.current);
        tourTimerRef.current = null;
      }
    };
  }, [isTouring, scrollToStop, stopTour]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (lightboxIndex !== null) {
      if (!dialog.open) {
        dialog.showModal();
      }
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          setLightboxIndex((prev) =>
            prev === null ? 0 : (prev + 1) % MANDAPAM_PREVIEW_STOPS.length
          );
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          setLightboxIndex((prev) =>
            prev === null
              ? 0
              : (prev - 1 + MANDAPAM_PREVIEW_STOPS.length) % MANDAPAM_PREVIEW_STOPS.length
          );
        } else if (e.key === "Escape") {
          e.preventDefault();
          setLightboxIndex(null);
        }
      };
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    }

    if (dialog.open) {
      dialog.close();
      lastTriggerRef.current?.focus({ preventScroll: true });
    }
    return undefined;
  }, [lightboxIndex]);

  const openLightbox = useCallback(
    (previewIdx: number, triggerEl: HTMLElement | null) => {
      stopTour();
      lastTriggerRef.current = triggerEl;
      setLightboxIndex(previewIdx);
    },
    [stopTour]
  );

  useEffect(() => {
    for (let i = 0; i < MANDAPAM_STOPS.length; i++) {
      const stop = MANDAPAM_STOPS[i];
      if (stop.kind !== "preview") continue;
      const card = stopCardRefs.current[i];
      if (!card) continue;
      const isAct = stopActiveRefs.current[i];
      card.setAttribute(
        "aria-label",
        isAct
          ? language === "en"
            ? `Open ${stop.title} full size`
            : `${stop.tamilTitle} முழு அளவில் பார்க்க`
          : language === "en"
            ? `Walk to ${stop.title}`
            : `${stop.tamilTitle} நோக்கி நகர`
      );
    }
    wakeLoopRef.current();
  }, [language]);

  return (
    <section
      ref={sectionRef}
      className="sg-section"
      id="showroom"
      aria-labelledby="sg-title"
      data-active-stop={activeStop.id}
      data-active-kind={activeStop.kind}
      data-active-index={activeIndex}
      data-active-monument={activeMonument.id}
      data-segment-units="10"
      data-stand-threshold="0.1"
    >
      {/* First-person 3D Ancient Tamil Mandapam walkthrough corridor */}
      <div
        className="sg-hall"
        ref={hallRef}
        style={{ "--sg-count": MANDAPAM_STOPS.length } as CSSProperties}
      >
        {MANDAPAM_STOPS.map((stop, i) => (
          <div
            key={stop.id}
            id={`plate-${stop.id}`}
            className="sg-stop"
            style={{ "--sg-at": i } as CSSProperties}
            aria-hidden="true"
          />
        ))}

        <div className="sg-stage" ref={stageRef}>
          {/* 3D Pure-Art Engraved Mandapam Architecture (zero gods, zero per-frame CSS filters) */}
          <div className="sg-corridor-wrap" aria-hidden="true">
            <div className="sg-scene sg-scene--arch">
              <div className="sg-world" ref={archWorldRef}>
                {/* Pure-art lotus arch sanctum with single glowing brass vilakku lamp */}
                <div className="sg-sanctum">
                  <img
                    src={MANDAPAM_TEXTURES.sanctum}
                    alt=""
                    loading="eager"
                    decoding="async"
                    draggable={false}
                  />
                </div>

                {/* Seamless looping pure-art stone bays */}
                {BAY_INDICES.map((bayIndex) => {
                  const leftTex =
                    bayIndex % 2 === 0
                      ? MANDAPAM_TEXTURES.sculptures
                      : MANDAPAM_TEXTURES.scriptures;
                  const rightTex =
                    bayIndex % 2 === 0
                      ? MANDAPAM_TEXTURES.scriptures
                      : MANDAPAM_TEXTURES.sculptures;

                  return (
                    <div
                      key={bayIndex}
                      className="sg-bay"
                      ref={(el) => {
                        bayRefs.current[bayIndex] = el;
                      }}
                    >
                      <div className="sg-face sg-face--left">
                        <img
                          src={leftTex}
                          alt=""
                          loading={bayIndex < 2 ? "eager" : "lazy"}
                          decoding="async"
                          draggable={false}
                        />
                        {bayIndex % 2 === 0 && (
                          <div className="sg-yali-relief">
                            <img
                              src={YALI_RELIEF_URL}
                              alt=""
                              loading={bayIndex < 2 ? "eager" : "lazy"}
                              decoding="async"
                              draggable={false}
                            />
                          </div>
                        )}
                      </div>
                      <div className="sg-face sg-face--right">
                        <img
                          src={rightTex}
                          alt=""
                          loading={bayIndex < 2 ? "eager" : "lazy"}
                          decoding="async"
                          draggable={false}
                        />
                        {bayIndex % 2 === 1 && (
                          <div className="sg-yali-relief">
                            <img
                              src={YALI_RELIEF_URL}
                              alt=""
                              loading={bayIndex < 2 ? "eager" : "lazy"}
                              decoding="async"
                              draggable={false}
                            />
                          </div>
                        )}
                      </div>
                      <div className="sg-face sg-face--ceiling">
                        <img
                          src={MANDAPAM_TEXTURES.ceiling}
                          alt=""
                          loading={bayIndex < 2 ? "eager" : "lazy"}
                          decoding="async"
                          draggable={false}
                        />
                      </div>
                      <div className="sg-face sg-face--floor">
                        <img
                          src={MANDAPAM_TEXTURES.floor}
                          alt=""
                          loading={bayIndex < 2 ? "eager" : "lazy"}
                          decoding="async"
                          draggable={false}
                        />
                      </div>
                      <div className="sg-lintel" />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Woodcut dye wash tints white carved ink lines while obsidian blacks stay deep */}
            <div
              className="sg-arch-wash"
              style={{ backgroundImage: activeWash }}
            />
            <div className="sg-arch-fog" />
            <div className="sg-sanctum-glow" />

            {/* Real-time WebGL tangent-space normal map & dynamic specular glint shader */}
            <MandapamStoneShaderCanvas
              sectionRef={sectionRef}
              camZRef={currentCamRef}
              lookRef={lookCurrentRef}
              isInViewRef={isInViewRef}
              bayCount={BAY_COUNT}
              sculpturesUrl={MANDAPAM_TEXTURES.sculptures}
              scripturesUrl={MANDAPAM_TEXTURES.scriptures}
              yaliUrl={YALI_RELIEF_URL}
            />
          </div>

          {/* Unified 3D foreground layer: pure-art Kovil arches + info placards + preview plates */}
          <div className="sg-scene sg-scene--plates">
            <div className="sg-world" ref={plateWorldRef}>
              {MANDAPAM_STOPS.map((stop, i) => {
                if (stop.kind === "arch") {
                  const isEntry = stop.archRole === "entry";
                  return (
                    <div
                      key={stop.id}
                      ref={(el) => {
                        stopNodeRefs.current[i] = el;
                      }}
                      className={`sg-arch-gate sg-arch-gate--${stop.archRole}`}
                      data-stop-id={stop.id}
                      data-stop-kind="arch"
                      style={{ visibility: isEntry ? "visible" : "hidden" }}
                    >
                      <div
                        ref={(el) => {
                          stopCardRefs.current[i] = el;
                        }}
                        className={`sg-arch-frame sg-arch-frame--${stop.archRole}${isEntry ? " is-active" : ""}`}
                      >
                        <div className="sg-arch-hood" aria-hidden="true" />
                        <div className="sg-arch-void-hole" aria-hidden="true" />
                        <div className="sg-arch-wing-ext sg-arch-wing-ext--left" aria-hidden="true" />
                        <div className="sg-arch-wing-ext sg-arch-wing-ext--right" aria-hidden="true" />
                        <div className="sg-arch-plinth" aria-hidden="true" />
                        <div className="sg-arch-door-glow" aria-hidden="true" />
                        <img
                          className="sg-arch-img"
                          src={stop.image}
                          alt={
                            isEntry
                              ? "Pure architectural Thanjavur Periya Kovil style outer Chola granite gopuram entrance gateway with five tiered stone storeys, barrel crown, and kalasha finials"
                              : "Second inner Thanjavur Periya Kovil style Chola granite gopuram dividing gateway with three tiered stone storeys and spoked chariot-wheel plinth medallions"
                          }
                          loading="eager"
                          decoding="sync"
                          draggable={false}
                        />

                        <div className="sg-arch-plaque" lang={language}>
                          <span className="sg-arch-wing">
                            {language === "en" ? stop.wingLabel : stop.tamilWingLabel}
                          </span>
                          <h3 className="sg-arch-title">
                            {language === "en" ? stop.title : stop.tamilTitle}
                          </h3>
                          <p className="sg-arch-sub">
                            {language === "en" ? stop.subtitle : stop.tamilSubtitle}
                          </p>
                          <button
                            type="button"
                            className="sg-arch-cta"
                            onClick={() => {
                              stopTour();
                              scrollToStop(i + 1, "smooth");
                            }}
                          >
                            <span>
                              {isEntry
                                ? language === "en"
                                  ? "Enter the hall"
                                  : "உள்ளே செல்லவும்"
                                : language === "en"
                                  ? "Cross to major projects"
                                  : "முதன்மைப் பகுதிக்குச் செல்லவும்"}
                            </span>
                            <ArrowDown size={14} aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                }

                if (stop.kind === "info") {
                  return (
                    <div
                      key={stop.id}
                      ref={(el) => {
                        stopNodeRefs.current[i] = el;
                      }}
                      className={`sg-hanger sg-hanger--info sg-hanger--${stop.wing}`}
                      data-stop-id={stop.id}
                      data-stop-kind="info"
                      style={{ visibility: i <= 2 ? "visible" : "hidden" }}
                    >
                      <span className="sg-chain sg-chain--info-left" aria-hidden="true" />
                      <span className="sg-chain sg-chain--info-right" aria-hidden="true" />

                      <article
                        ref={(el) => {
                          stopCardRefs.current[i] = el;
                        }}
                        className="sg-info-card"
                        onClick={(e) => {
                          const target = e.target as HTMLElement;
                          if (target.closest("a, button")) return;
                          stopTour();
                          scrollToStop(stopActiveRefs.current[i] ? i + 1 : i, "smooth");
                        }}
                      >
                        <span className="sg-corner sg-corner--tl" aria-hidden="true" />
                        <span className="sg-corner sg-corner--tr" aria-hidden="true" />
                        <span className="sg-corner sg-corner--bl" aria-hidden="true" />
                        <span className="sg-corner sg-corner--br" aria-hidden="true" />

                        <div className="sg-info-top">
                          <span className="sg-info-kicker">
                            {stop.wing === "web"
                              ? language === "en"
                                ? `Web Work ${stop.projectNumber}`
                                : `இணையப் படைப்பு ${stop.projectNumber}`
                              : language === "en"
                                ? `Major Project ${stop.projectNumber}`
                                : `முதன்மைப் படைப்பு ${stop.projectNumber}`}
                          </span>
                          <span className="sg-info-meta">
                            {language === "en" ? stop.metaLine : stop.tamilMetaLine}
                          </span>
                        </div>

                        <div className="sg-info-heading" lang={language}>
                          <h3 className="sg-info-title">
                            {language === "en" ? stop.title : stop.tamilTitle}
                          </h3>
                          <span
                            className="sg-info-alt"
                            lang={language === "en" ? "ta" : "en"}
                          >
                            {language === "en" ? stop.tamilTitle : stop.title}
                          </span>
                        </div>

                        <p className="sg-info-cat">
                          {language === "en" ? stop.category : stop.tamilCategory}
                        </p>

                        <p className="sg-info-desc" lang={language}>
                          {language === "en" ? stop.description : stop.tamilDescription}
                        </p>

                        <p className="sg-info-tags">
                          {stop.tags.join(" · ")}
                        </p>

                        <div className="sg-info-actions">
                          {stop.primaryExternal ? (
                            <a
                              href={stop.primaryHref}
                              target="_blank"
                              rel="noreferrer"
                              className="sg-info-btn sg-info-btn--primary"
                            >
                              <span>
                                {language === "en"
                                  ? stop.primaryLabel
                                  : stop.tamilPrimaryLabel}
                              </span>
                              <ArrowUpRight size={14} aria-hidden="true" />
                            </a>
                          ) : (
                            <Link
                              href={stop.primaryHref}
                              className="sg-info-btn sg-info-btn--primary"
                            >
                              <span>
                                {language === "en"
                                  ? stop.primaryLabel
                                  : stop.tamilPrimaryLabel}
                              </span>
                              <ArrowRight size={14} aria-hidden="true" />
                            </Link>
                          )}

                          {stop.secondaryHref && stop.secondaryLabel && (
                            <a
                              href={stop.secondaryHref}
                              target="_blank"
                              rel="noreferrer"
                              className="sg-info-btn sg-info-btn--ghost"
                            >
                              <span>
                                {language === "en"
                                  ? stop.secondaryLabel
                                  : stop.tamilSecondaryLabel ?? stop.secondaryLabel}
                              </span>
                              <ArrowUpRight size={14} aria-hidden="true" />
                            </a>
                          )}

                          <button
                            type="button"
                            className="sg-info-next"
                            onClick={() => {
                              stopTour();
                              scrollToStop(i + 1, "smooth");
                            }}
                          >
                            <span>
                              {language === "en"
                                ? stop.wing === "web"
                                  ? "See preview"
                                  : "See preview 1"
                                : "முன்னோட்டம் பார்க்க"}
                            </span>
                            <ArrowRight size={13} aria-hidden="true" />
                          </button>
                        </div>
                      </article>
                    </div>
                  );
                }

                // stop.kind === "preview"
                const isFailed = Boolean(failedImages[stop.id]);
                const previewIdx = PREVIEW_INDEX_BY_STOP_ID[stop.id] ?? 0;

                return (
                  <div
                    key={stop.id}
                    ref={(el) => {
                      stopNodeRefs.current[i] = el;
                    }}
                    className={`sg-hanger sg-hanger--${stop.side}`}
                    data-stop-id={stop.id}
                    data-stop-kind="preview"
                    data-plate-id={stop.id}
                    style={{ visibility: i <= 2 ? "visible" : "hidden" }}
                  >
                    <span className="sg-chain sg-chain--left" aria-hidden="true" />
                    <span className="sg-chain sg-chain--right" aria-hidden="true" />

                    <button
                      ref={(el) => {
                        stopCardRefs.current[i] = el;
                      }}
                      type="button"
                      tabIndex={i <= 2 ? 0 : -1}
                      className="sg-hang-card"
                      aria-label={`Walk to ${stop.title}`}
                      onClick={(e) => {
                        if (stopActiveRefs.current[i]) {
                          openLightbox(previewIdx, e.currentTarget);
                        } else {
                          stopTour();
                          scrollToStop(i, "smooth");
                        }
                      }}
                    >
                      <span className="sg-hang-tag">
                        {stop.fileTag}
                        {stop.wing === "main"
                          ? ` · ${stop.previewNumber}/${stop.previewTotal}`
                          : ""}
                      </span>
                      <span className="sg-corner sg-corner--tl" aria-hidden="true" />
                      <span className="sg-corner sg-corner--tr" aria-hidden="true" />
                      <span className="sg-corner sg-corner--bl" aria-hidden="true" />
                      <span className="sg-corner sg-corner--br" aria-hidden="true" />

                      <span className="sg-hang-media">
                        {isFailed ? (
                          <span className="sg-fallback">{stop.title}</span>
                        ) : (
                          <>
                            <img
                              className="sg-hang-cut"
                              src={stop.image}
                              alt=""
                              loading={i <= 4 ? "eager" : "lazy"}
                              decoding="async"
                              referrerPolicy="no-referrer"
                              aria-hidden="true"
                              onError={() =>
                                setFailedImages((prev) => ({ ...prev, [stop.id]: true }))
                              }
                            />
                            <span
                              ref={(el) => {
                                grooveRefs.current[i] = el;
                              }}
                              className="sg-hang-grooves"
                              aria-hidden="true"
                            />
                            <img
                              ref={(el) => {
                                colorImgRefs.current[i] = el;
                              }}
                              className="sg-hang-color"
                              src={stop.image}
                              alt={`${stop.title}: ${stop.caption}`}
                              loading={i <= 4 ? "eager" : "lazy"}
                              decoding="async"
                              referrerPolicy="no-referrer"
                            />
                          </>
                        )}
                      </span>

                      <span className="sg-hang-cap" lang={language}>
                        <span className="sg-hang-idx">{stop.projectTitle}</span>
                        <span aria-hidden="true"> · </span>
                        {language === "en" ? stop.caption : stop.tamilCaption}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Minimal museum HUD framing the unobstructed 3D Mandapam */}
          <header className="sg-hud-top">
            <div className="sg-hud-brand">
              <h2 id="sg-title" className="sg-hud-title" lang={language}>
                {language === "en" ? "The Hall" : "மண்டபம்"}
                <span className="sg-hud-sep" aria-hidden="true"> · </span>
                <span className="sg-hud-ta" lang={language === "en" ? "ta" : "en"}>
                  {language === "en" ? "மண்டபம்" : "The Hall"}
                </span>
              </h2>
              <p className="sg-hud-monument" key={activeStop.id} lang={language}>
                <span className="sg-hud-count">
                  {activeStop.index} / {String(MANDAPAM_STOPS.length - 1).padStart(2, "0")}
                </span>
                <span aria-hidden="true"> · </span>
                <span>{getActiveStopLabel(activeStop, language)}</span>
              </p>
            </div>
          </header>

          <div className="sg-hud-bottom">
            <nav
              className="sg-rail"
              aria-label={language === "en" ? "Mandapam corridor stops" : "மண்டபப் படைப்புகள்"}
            >
              {MANDAPAM_STOPS.map((stop, i) => {
                const isCurrent = i === activeIndex;
                const isArch = stop.kind === "arch";
                const tip =
                  stop.kind === "arch"
                    ? stop.title
                    : stop.kind === "info"
                      ? `${stop.title} · Info`
                      : stop.fileTag;
                return (
                  <a
                    key={stop.id}
                    href={`#plate-${stop.id}`}
                    className={isArch ? "is-arch" : stop.kind === "info" ? "is-info" : undefined}
                    aria-label={tip}
                    aria-current={isCurrent ? "true" : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      stopTour();
                      scrollToStop(i, "smooth");
                    }}
                  >
                    <span>{tip}</span>
                  </a>
                );
              })}
            </nav>

            <div className="sg-hud-controls">
              <button
                type="button"
                className="sg-jump-link"
                onClick={() => {
                  setShowWall(true);
                  window.requestAnimationFrame(() => {
                    document
                      .getElementById("showroom-wall")
                      ?.scrollIntoView({ behavior: "smooth", block: "start" });
                  });
                }}
              >
                {language === "en" ? "படைப்புகள்" : "படைப்புகள்"}
              </button>
              <button
                type="button"
                className="sg-tour-btn"
                aria-pressed={isTouring}
                onClick={() => (isTouring ? stopTour() : setIsTouring(true))}
              >
                {isTouring ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
                <span>
                  {isTouring
                    ? language === "en"
                      ? "Pause walk"
                      : "நிறுத்துக"
                    : language === "en"
                      ? "Walk through"
                      : "நடந்து பார்க்க"}
                </span>
              </button>
            </div>
          </div>
        </div>
        <div ref={entryHoldRef} className="sg-entry-hold" aria-hidden="true" />
      </div>

      {/* Contact-sheet wall tucked behind a carved-stone படைப்புகள் (Padaippugal) toggle button */}
      <div className="sg-wall-section" id="showroom-wall" data-wall-open={showWall ? "true" : "false"}>
        <div className="sg-wall-toggle-bar">
          <button
            type="button"
            className="sg-wall-toggle-btn"
            data-testid="padaippugal-toggle"
            aria-expanded={showWall}
            aria-controls="showroom-wall-panel"
            onClick={() => setShowWall((prev) => !prev)}
          >
            <span className="sg-corner sg-corner--tl" aria-hidden="true" />
            <span className="sg-corner sg-corner--tr" aria-hidden="true" />
            <span className="sg-corner sg-corner--bl" aria-hidden="true" />
            <span className="sg-corner sg-corner--br" aria-hidden="true" />
            <span className="sg-wall-toggle-tamil" lang="ta">படைப்புகள்</span>
            <span className="sg-wall-toggle-meta">
              {showWall
                ? language === "en"
                  ? "HIDE ARCHIVE"
                  : "மறைக்க"
                : language === "en"
                  ? "PADAIPPUGAL · 9 PREVIEWS"
                  : "9 காட்சித் தகடுகள்"}
            </span>
          </button>
        </div>

        {showWall && (
          <div id="showroom-wall-panel" className="sg-wall-panel">
            <div className="sg-wall-head">
              <div>
                <span className="sg-kicker">
                  {language === "en"
                    ? "CONTACT SHEET · WEB WORKS & MAJOR PROJECTS"
                    : "முழுப் பட்டியல் · இணையம் & முதன்மைப் படைப்புகள்"}
                </span>
                <h3 className="sg-wall-title" lang={language}>
                  {language === "en" ? "Padaippugal · All nine previews" : "படைப்புகள் · ஒன்பது காட்சித் தகடுகள்"}
                </h3>
              </div>
              <div className="sg-wall-head__actions">
                <p className="sg-wall-note" lang={language}>
                  {language === "en"
                    ? "Hover or focus any etching to slice open the full-color plate. Click to inspect full size."
                    : "வண்ணக் காட்சியைத் திறக்க எந்தப் படத்தின் மீதும் நகர்த்தவும்; முழு அளவில் பார்க்க கிளிக் செய்யவும்."}
                </p>
                <button
                  type="button"
                  className="sg-wall-close-btn"
                  onClick={() => setShowWall(false)}
                >
                  <X size={14} aria-hidden="true" />
                  <span>{language === "en" ? "Hide" : "மூடு"}</span>
                </button>
              </div>
            </div>

            <ul className="sg-wall-grid">
              {MANDAPAM_PREVIEW_STOPS.map((plate, i) => (
                <li
                  key={plate.id}
                  style={{ "--sg-ratio": plate.ratio } as CSSProperties}
                >
                  <button
                    type="button"
                    className="sg-shot"
                    aria-label={`Open ${plate.fileTag} full size`}
                    onClick={(e) => openLightbox(i, e.currentTarget)}
                  >
                    {failedImages[plate.id] ? (
                      <span className="sg-fallback">{plate.title}</span>
                    ) : (
                      <>
                        <img
                          className="sg-shot-cut"
                          src={plate.image}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          aria-hidden="true"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [plate.id]: true }))
                          }
                        />
                        <span className="sg-shot-grooves" aria-hidden="true" />
                        <img
                          className="sg-shot-img"
                          src={plate.image}
                          alt={`${plate.title}: ${plate.caption}`}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                        />
                      </>
                    )}
                    <span className="sg-shot-tag" aria-hidden="true">
                      {plate.fileTag}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Native fullscreen lightbox */}
      <dialog
        ref={dialogRef}
        className="sg-lightbox"
        aria-label={lightboxPlate ? lightboxPlate.title : "Plate viewer"}
        onClick={(e) => {
          if (e.target === dialogRef.current) setLightboxIndex(null);
        }}
        onCancel={(e) => {
          e.preventDefault();
          setLightboxIndex(null);
        }}
      >
        {lightboxPlate && lightboxMonument && (
          <>
            <div
              className="sg-lb-plate"
              style={{ "--sg-ratio": lightboxPlate.ratio } as CSSProperties}
            >
              <img
                src={lightboxPlate.image}
                alt={`${lightboxPlate.title}: ${lightboxPlate.caption}`}
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="sg-lb-foot">
              <div className="sg-lb-copy">
                <p lang={language}>
                  <span className="sg-lb-name">{lightboxPlate.fileTag}</span>
                  <span>
                    {language === "en" ? lightboxPlate.caption : lightboxPlate.tamilCaption}
                  </span>
                </p>
                <span className="sg-lb-wall" lang={language}>
                  {lightboxPlate.projectTitle} ·{" "}
                  {language === "en"
                    ? `${lightboxMonument.name} · ${lightboxMonument.era}`
                    : `${lightboxMonument.tamilName} · ${lightboxMonument.tamilEra}`}
                </span>
              </div>

              <div className="sg-lb-actions">
                {lightboxPlate.external ? (
                  <a
                    href={lightboxPlate.href}
                    target="_blank"
                    rel="noreferrer"
                    className="sg-lb-open"
                  >
                    <span>
                      {language === "en"
                        ? lightboxPlate.actionLabel
                        : lightboxPlate.tamilActionLabel}
                    </span>
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </a>
                ) : (
                  <Link
                    href={lightboxPlate.href}
                    className="sg-lb-open"
                    onClick={() => setLightboxIndex(null)}
                  >
                    <span>
                      {language === "en"
                        ? lightboxPlate.actionLabel
                        : lightboxPlate.tamilActionLabel}
                    </span>
                    <ArrowRight size={13} aria-hidden="true" />
                  </Link>
                )}

                <span className="sg-lb-count">
                  {lightboxIndex! + 1} / {MANDAPAM_PREVIEW_STOPS.length}
                </span>

                <div className="sg-lb-tools">
                  <button
                    type="button"
                    aria-label="Previous"
                    onClick={() =>
                      setLightboxIndex((prev) =>
                        prev === null
                          ? 0
                          : (prev - 1 + MANDAPAM_PREVIEW_STOPS.length) %
                            MANDAPAM_PREVIEW_STOPS.length
                      )
                    }
                  >
                    <ChevronLeft size={19} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next"
                    onClick={() =>
                      setLightboxIndex((prev) =>
                        prev === null ? 0 : (prev + 1) % MANDAPAM_PREVIEW_STOPS.length
                      )
                    }
                  >
                    <ChevronRight size={19} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Close"
                    onClick={() => setLightboxIndex(null)}
                  >
                    <X size={19} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </dialog>
    </section>
  );
}
