/**
 * Thin wrappers around the browser Web Speech APIs.
 * These isolate browser-specific code so components stay clean and the
 * underlying implementation can be swapped later (e.g. Whisper, Kokoro).
 */

export interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
}

export interface SpeechRecognitionEventLike {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getRecognitionCtor(): SpeechRecognitionCtor | null {
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getRecognitionCtor() !== null;
}

export function createSpeechRecognition(): SpeechRecognitionLike {
  const Ctor = getRecognitionCtor();
  if (!Ctor) {
    throw new Error("Speech recognition is not supported in this browser.");
  }
  const recognition = new Ctor();
  recognition.lang = "en-US";
  recognition.continuous = false;
  recognition.interimResults = false;
  return recognition;
}

export interface SpeakOptions {
  voice?: SpeechSynthesisVoice | null;
  rate?: number;
  pitch?: number;
  onEnd?: () => void;
  onError?: (err: string) => void;
}

export function speak(text: string, options: SpeakOptions = {}): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    options.onError?.("Speech synthesis is not supported in this browser.");
    return;
  }
  const utterance = new SpeechSynthesisUtterance(text);
  if (options.voice) {
    utterance.voice = options.voice;
  }
  utterance.rate = options.rate ?? 1.05;
  utterance.pitch = options.pitch ?? 1.0;
  utterance.onend = () => options.onEnd?.();
  utterance.onerror = (e) => options.onError?.(e.error ?? "speech error");
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}

export function cancelSpeech(): void {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

export function getVoices(): SpeechSynthesisVoice[] {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return [];
  return window.speechSynthesis.getVoices();
}

const FEMALE_KEYWORDS = [
  "female", "woman", "samantha", "victoria", "zira", "tessa", "aria", "jenny",
  "ana", "emma", "libby", "michelle", "rina", "elsa", "google uk english female",
  "google us english female", "karen", "moira", "susan", "allison", "ava", "nora",
];
const MALE_KEYWORDS = [
  "male", "man", "daniel", "alex", "fred", "rishi", "george", "ryan",
  "christopher", "arief", "google uk english male", "google us english male",
  "frederick", "arthur", "james", "william", "diego", "enrique", "ralph",
];

/** Pick a voice matching the requested gender; falls back to first/last. */
export function pickVoiceByGender(
  gender: "female" | "male",
  voices: SpeechSynthesisVoice[],
): SpeechSynthesisVoice | null {
  if (voices.length === 0) return null;
  const keywords = gender === "female" ? FEMALE_KEYWORDS : MALE_KEYWORDS;
  const match = voices.find((v) => keywords.some((k) => v.name.toLowerCase().includes(k)));
  if (match) return match;
  const first = voices[0];
  const last = voices[voices.length - 1];
  return gender === "female" ? (first ?? null) : (last ?? null);
}

