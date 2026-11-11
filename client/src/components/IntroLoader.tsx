import { useEffect, useState } from "react";

const BOOT_LINE = "BOOTING KORKAI_ENV...";

type IntroLoaderProps = {
  onComplete: () => void;
};

export default function IntroLoader({ onComplete }: IntroLoaderProps) {
  const [typedLength, setTypedLength] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = reducedMotion ? 900 : 2850;
    const typeDelay = reducedMotion ? 14 : 42;
    const startedAt = performance.now();
    let typeTimer = 0;
    let progressTimer = 0;
    let exitTimer = 0;

    typeTimer = window.setInterval(() => {
      setTypedLength((current) => {
        const next = Math.min(current + 1, BOOT_LINE.length);
        if (next >= BOOT_LINE.length) window.clearInterval(typeTimer);
        return next;
      });
    }, typeDelay);

    progressTimer = window.setInterval(() => {
      const elapsed = performance.now() - startedAt;
      const nextProgress = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(nextProgress);

      if (nextProgress >= 100) {
        window.clearInterval(progressTimer);
        window.clearInterval(typeTimer);
        setTypedLength(BOOT_LINE.length);
        exitTimer = window.setTimeout(() => setIsExiting(true), reducedMotion ? 80 : 220);
      }
    }, 32);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.clearInterval(typeTimer);
      window.clearInterval(progressTimer);
      window.clearTimeout(exitTimer);
    };
  }, []);

  function handleAnimationEnd(event: React.AnimationEvent<HTMLDivElement>) {
    if (event.target === event.currentTarget && isExiting) onComplete();
  }

  return (
    <div
      className={`intro-loader${isExiting ? " intro-loader--exiting" : ""}`}
      onAnimationEnd={handleAnimationEnd}
    >
      <div className="intro-loader__content">
        <div
          className={`intro-loader__emblem${progress >= 90 ? " intro-loader__emblem--powered" : ""}`}
          aria-hidden="true"
        >
          <span className="intro-loader__orbit intro-loader__orbit--outer" />
          <span className="intro-loader__orbit intro-loader__orbit--inner" />
          <span className="intro-loader__crosshair intro-loader__crosshair--top">+</span>
          <span className="intro-loader__crosshair intro-loader__crosshair--bottom">+</span>
          <img
            className="intro-loader__logo"
            src="/manus-storage/async-images/w4vSsJiLCPf4WLbmythIwI/image-1.webp"
            alt=""
          />
        </div>

        <div className="intro-loader__wordmark" aria-hidden="true">
          <span>KORKAI</span>
          <span lang="ta">கொற்கை</span>
        </div>

        <div className="intro-loader__console">
          <div className="intro-loader__terminal-line" aria-hidden="true">
            <span className="intro-loader__prompt">SYS://</span>
            <span>{BOOT_LINE.slice(0, typedLength)}</span>
            <i className="intro-loader__cursor" />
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
              <span style={{ width: `${progress}%` }} />
            </div>
            <span className="intro-loader__percent" aria-hidden="true">
              {String(progress).padStart(3, "0")}%
            </span>
          </div>
          <div className="intro-loader__console-footer" aria-hidden="true">
            <span>MARITIME SYSTEMS / TRICHY NODE</span>
            <span>{progress >= 100 ? "SYSTEM READY" : "INITIALIZING"}</span>
          </div>
        </div>
      </div>
      <span className="sr-only" role="status" aria-live="polite">
        Initializing KORKAI environment.
      </span>
    </div>
  );
}
