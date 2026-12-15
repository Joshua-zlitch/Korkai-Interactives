import { useEffect, useRef, useState } from "react";
import KorkaiVesselEmblem from "@/components/KorkaiVesselEmblem";
import {
  INTRO_BOOT_LINE,
  computeIntroTimelineFrame,
  type IntroBootStatus,
} from "@/lib/introLoaderTimeline";

type IntroLoaderProps = {
  onComplete: () => void;
};

export default function IntroLoader({ onComplete }: IntroLoaderProps) {
  const [typedLength, setTypedLength] = useState(0);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<IntroBootStatus>("INITIALIZING");
  const [isReady, setIsReady] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  const barFillRef = useRef<HTMLSpanElement | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const startedAt = performance.now();
    let rafId = 0;
    let exitTimer = 0;
    let fallbackDoneTimer = 0;
    let lastProgress = -1;
    let lastTyped = -1;
    let lastStatus: IntroBootStatus = "INITIALIZING";
    let finished = false;

    const tick = (now: number) => {
      const elapsed = now - startedAt;
      const frame = computeIntroTimelineFrame(elapsed, reducedMotion);

      if (barFillRef.current) {
        barFillRef.current.style.transform = `scaleX(${(frame.progress / 100).toFixed(4)})`;
      }

      if (frame.progress !== lastProgress) {
        lastProgress = frame.progress;
        setProgress(frame.progress);
      }
      if (frame.typedChars !== lastTyped) {
        lastTyped = frame.typedChars;
        setTypedLength(frame.typedChars);
      }
      if (frame.status !== lastStatus) {
        lastStatus = frame.status;
        setStatus(frame.status);
      }

      if (frame.ready && !finished) {
        finished = true;
        setIsReady(true);
        exitTimer = window.setTimeout(() => {
          setIsExiting(true);
          fallbackDoneTimer = window.setTimeout(() => {
            onCompleteRef.current();
          }, reducedMotion ? 240 : 880);
        }, reducedMotion ? 110 : 380);
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(exitTimer);
      window.clearTimeout(fallbackDoneTimer);
    };
  }, []);

  function handleAnimationEnd(event: React.AnimationEvent<HTMLDivElement>) {
    if (event.target === event.currentTarget && isExiting) {
      onCompleteRef.current();
    }
  }

  return (
    <div
      className={`intro-loader${isReady ? " intro-loader--ready" : ""}${isExiting ? " intro-loader--exiting" : ""}`}
      data-testid="intro-loader"
      data-ready={isReady ? "true" : "false"}
      onAnimationEnd={handleAnimationEnd}
    >
      {/* Subtle rising maritime ember particles */}
      <div className="intro-loader__embers" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>

      {/* Subtle ambient radar scanline sweep */}
      <div className="intro-loader__scanline" aria-hidden="true" />

      <div className="intro-loader__content">
        <KorkaiVesselEmblem ready={isReady} />

        <div className="intro-loader__wordmark" aria-hidden="true">
          <span className="intro-loader__wordmark-en">KORKAI</span>
          <span className="intro-loader__wordmark-ta" lang="ta">கொற்கை</span>
        </div>

        <div className="intro-loader__welcome" lang="ta">
          <span className="intro-loader__vanakkam">வணக்கம்</span>
          <p className="intro-loader__greeting">கொற்கைக்கு அன்புடன் வரவேற்கிறோம்</p>
        </div>

        <div className="intro-loader__console">
          <div className="intro-loader__terminal-line" aria-hidden="true">
            <span className="intro-loader__prompt">SYS://</span>
            <span className="intro-loader__typed">
              {INTRO_BOOT_LINE.slice(0, typedLength)}
            </span>
            {!isReady && <i className="intro-loader__cursor" />}
          </div>

          <div className="intro-loader__progress-row">
            <div
              className="intro-loader__progress-track"
              role="progressbar"
              aria-label="KORKAI environment loading"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
            >
              <span
                ref={barFillRef}
                className="intro-loader__progress-fill"
                style={{ transform: `scaleX(${(progress / 100).toFixed(4)})` }}
              />
            </div>
            <span className="intro-loader__percent" aria-hidden="true">
              {progress}%
            </span>
          </div>

          <div className="intro-loader__console-footer" aria-hidden="true">
            <span>MARITIME SYSTEMS / TRICHY NODE</span>
            <span className={isReady ? "is-ready" : undefined}>{status}</span>
          </div>
        </div>
      </div>

      <span className="sr-only" role="status" aria-live="polite">
        {isReady ? "KORKAI environment ready." : "Initializing KORKAI environment."}
      </span>
    </div>
  );
}
