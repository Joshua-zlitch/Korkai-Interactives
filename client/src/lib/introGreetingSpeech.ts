export const TAMIL_GREETING_TEXT = "வணக்கம். கொற்கைக்கு அன்புடன் வரவேற்கிறோம்.";
export const TAMIL_GREETING_LANG = "ta-IN";
export const GREETING_AUDIO_STORAGE_KEY = "korkai-intro-greeting-audio";

export interface VoiceLike {
  name: string;
  lang: string;
}

export interface GreetingSpeechConfig<T extends VoiceLike = VoiceLike> {
  text: string;
  lang: string;
  rate: number;
  pitch: number;
  voice: T | null;
}

/**
 * Selects the best available Tamil voice from SpeechSynthesis voices.
 * Prioritizes exact ta-IN natural/Google/Microsoft voices, then any ta* locale.
 */
export function selectTamilVoice<T extends VoiceLike>(voices: ReadonlyArray<T>): T | null {
  if (!voices.length) return null;
  const tamilVoices = voices.filter((voice) => /^ta(-|_|$)/i.test(voice.lang.trim()));
  if (!tamilVoices.length) return null;

  const scored = [...tamilVoices].sort((a, b) => {
    const score = (voice: T) => {
      let points = 0;
      if (/^ta[-_]IN$/i.test(voice.lang.trim())) points += 4;
      if (/google|microsoft|valluvar|pallavi|shruti|natural/i.test(voice.name)) points += 3;
      return points;
    };
    return score(b) - score(a);
  });

  return scored[0] ?? null;
}

export function createGreetingSpeechConfig<T extends VoiceLike>(
  voices: ReadonlyArray<T>
): GreetingSpeechConfig<T> {
  return {
    text: TAMIL_GREETING_TEXT,
    lang: TAMIL_GREETING_LANG,
    rate: 0.92,
    pitch: 1.02,
    voice: selectTamilVoice(voices),
  };
}

/**
 * Plays a gentle warm maritime welcome chord via Web Audio API so toggling audio
 * always gives immediate, refined acoustic feedback alongside SpeechSynthesis.
 */
export function playWelcomeChime(): void {
  if (typeof window === "undefined") return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes = [392.0, 523.25, 659.25]; // G4, C5, E5 warm coastal triad

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? "sine" : "triangle";
      osc.frequency.setValueAtTime(freq, now + idx * 0.065);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.065);
      gain.gain.exponentialRampToValueAtTime(0.055 / (idx + 1), now + idx * 0.065 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.065 + 0.65);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.065);
      osc.stop(now + idx * 0.065 + 0.7);
    });

    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 950);
  } catch {
    // Ignore autoplay or AudioContext restrictions gracefully
  }
}
