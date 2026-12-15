import { useCallback, useEffect, useRef, useState } from "react";
import KorkaiVesselEmblem from "@/components/KorkaiVesselEmblem";
import {
  GREETING_AUDIO_STORAGE_KEY,
  TAMIL_GREETING_TEXT,
  createGreetingSpeechConfig,
  playWelcomeChime,
} from "@/lib/introGreetingSpeech";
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
  const [isSpeaking, setIsSpeaking] = useState(false);

  const initialAutoAudioRef = useRef<boolean>((() => {
    try {
      return typeof window !== "undefined" && window.localStorage.getItem(GREETING_AUDIO_STORAGE_KEY) === "on";
    } catch {
      return false;
    }
  })());

  const barFillRef = useRef<HTMLSpanElement | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const isReadyRef = useRef(false);
  const isSpeakingRef = useRef(false);
  const exitStartedRef = useRef(false);
  const exitTimerRef = useRef(0);
  const fallbackDoneTimerRef = useRef(0);
  const speechSafetyTimerRef = useRef(0);
  const minFeedbackTimerRef = useRef(0);
  const reducedMotionRef = useRef(false);

  const triggerExit = useCallback(() => {
    if (exitStartedRef.current) return;
    exitStartedRef.current = true;
    const reduced = reducedMotionRef.current;
    exitTimerRef.current = window.setTimeout(() => {
      setIsExiting(true);
      fallbackDoneTimerRef.current = window.setTimeout(() => {
        onCompleteRef.current();
      }, reduced ? 240 : 880);
    }, reduced ? 110 : 360);
  }, []);

  const stopGreetingSpeech = useCallback((shouldExitIfReady: boolean) => {
    window.clearTimeout(speechSafetyTimerRef.current);
    window.clearTimeout(minFeedbackTimerRef.current);
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore synthesis cancel errors
      }
    }
    isSpeakingRef.current = false;
    setIsSpeaking(false);
    if (shouldExitIfReady && isReadyRef.current) {
      triggerExit();
    }
  }, [triggerExit]);

  const speakTamilGreeting = useCallback(
    (playChime: boolean) => {
      if (typeof window === "undefined") return;
      window.clearTimeout(speechSafetyTimerRef.current);
      window.clearTimeout(minFeedbackTimerRef.current);

      const startedAt = performance.now();
      if (playChime) playWelcomeChime();

      const synth = "speechSynthesis" in window ? window.speechSynthesis : null;
      const finishSpeaking = () => {
        window.clearTimeout(speechSafetyTimerRef.current);
        window.clearTimeout(minFeedbackTimerRef.current);
        isSpeakingRef.current = false;
        setIsSpeaking(false);
        if (isReadyRef.current) {
          triggerExit();
        }
      };

      const finishAfterMinFeedback = () => {
        const minDuration = playChime ? 1100 : 450;
        const remaining = minDuration - (performance.now() - startedAt);
        if (remaining > 30) {
          window.clearTimeout(minFeedbackTimerRef.current);
          minFeedbackTimerRef.current = window.setTimeout(finishSpeaking, remaining);
        } else {
          finishSpeaking();
        }
      };

      isSpeakingRef.current = true;
      setIsSpeaking(true);

      // Guarantee the loader never stalls even if TTS audio drivers do not fire onend
      speechSafetyTimerRef.current = window.setTimeout(finishSpeaking, 4200);

      if (synth && typeof SpeechSynthesisUtterance !== "undefined") {
        try {
          synth.cancel();
          const voices = synth.getVoices?.() ?? [];
          const config = createGreetingSpeechConfig(voices);
          const utterance = new SpeechSynthesisUtterance(config.text);
          utterance.lang = config.lang;
          utterance.rate = config.rate;
          utterance.pitch = config.pitch;
          if (config.voice) {
            utterance.voice = config.voice;
          }
          utterance.onend = finishSpeaking;
          utterance.onerror = finishAfterMinFeedback;
          synth.speak(utterance);
        } catch {
          finishAfterMinFeedback();
        }
      } else {
        finishAfterMinFeedback();
      }
    },
    [triggerExit]
  );

  const handleAudioToggle = () => {
    if (isSpeakingRef.current) {
      try {
        window.localStorage.setItem(GREETING_AUDIO_STORAGE_KEY, "off");
      } catch {
        // Ignore storage errors
      }
      stopGreetingSpeech(true);
      return;
    }

    try {
      window.localStorage.setItem(GREETING_AUDIO_STORAGE_KEY, "on");
    } catch {
      // Ignore storage errors
    }
    speakTamilGreeting(true);
  };

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    reducedMotionRef.current = reducedMotion;

    let lastNow = performance.now();
    let elapsed = 0;
    let rafId = 0;
    let lastProgress = -1;
    let lastTyped = -1;
    let lastStatus: IntroBootStatus = "INITIALIZING";
    let finished = false;
    let autoTimer = 0;

    // If user previously enabled greeting audio, attempt speaking automatically on reload
    if (initialAutoAudioRef.current && typeof window !== "undefined" && "speechSynthesis" in window) {
      autoTimer = window.setTimeout(() => {
        if (!exitStartedRef.current && !isSpeakingRef.current) {
          speakTamilGreeting(false);
        }
      }, 280);
    }

    const tick = (now: number) => {
      const dt = Math.min(64, Math.max(0, now - lastNow));
      lastNow = now;
      elapsed += dt;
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
        isReadyRef.current = true;
        setIsReady(true);
        if (!isSpeakingRef.current) {
          triggerExit();
        }
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(autoTimer);
      window.clearTimeout(exitTimerRef.current);
      window.clearTimeout(fallbackDoneTimerRef.current);
      window.clearTimeout(speechSafetyTimerRef.current);
      window.clearTimeout(minFeedbackTimerRef.current);
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore synthesis cancel errors
        }
      }
    };
  }, [speakTamilGreeting, triggerExit]);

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
          <button
            type="button"
            className={`intro-loader__audio-btn${isSpeaking ? " is-speaking" : ""}`}
            data-testid="intro-audio-toggle"
            data-speaking={isSpeaking ? "true" : "false"}
            aria-pressed={isSpeaking}
            aria-label={
              isSpeaking
                ? `Stop Tamil greeting audio: ${TAMIL_GREETING_TEXT}`
                : `Read aloud Tamil greeting: ${TAMIL_GREETING_TEXT}`
            }
            onClick={handleAudioToggle}
          >
            <span className="intro-loader__audio-icon" aria-hidden="true">
              {isSpeaking ? (
                <span className="intro-loader__audio-bars">
                  <i />
                  <i />
                  <i />
                </span>
              ) : (
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                  <path d="M18.8 5.8a9 9 0 0 1 0 12.4" />
                </svg>
              )}
            </span>
            <span className="intro-loader__audio-ta" lang="ta">
              {isSpeaking ? "ஒலிக்கிறது" : "ஒலி"}
            </span>
            <span className="intro-loader__audio-sep" aria-hidden="true">/</span>
            <span className="intro-loader__audio-en" lang="en">
              {isSpeaking ? "STOP" : "LISTEN"}
            </span>
          </button>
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
