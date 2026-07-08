import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { getVoices, pickVoiceByGender } from "../services/speech";

export type VoiceGender = "female" | "male";

interface VoiceContextValue {
  voices: SpeechSynthesisVoice[];
  gender: VoiceGender;
  setGender: (g: VoiceGender) => void;
  /** The resolved voice for the selected gender (may be null if none loaded). */
  voice: SpeechSynthesisVoice | null;
  voiceName: string;
}

const VoiceContext = createContext<VoiceContextValue | null>(null);

const STORAGE_KEY = "vaif-voice-gender";

function loadGender(): VoiceGender {
  if (typeof localStorage === "undefined") return "female";
  return localStorage.getItem(STORAGE_KEY) === "male" ? "male" : "female";
}

export function VoiceProvider({ children }: { children: ReactNode }) {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [gender, setGenderState] = useState<VoiceGender>(loadGender);

  useEffect(() => {
    const update = () => setVoices(getVoices());
    update();
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.onvoiceschanged = update;
    }
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.onvoiceschanged = null;
      }
    };
  }, []);

  const setGender = (g: VoiceGender) => {
    setGenderState(g);
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(STORAGE_KEY, g);
    }
  };

  const voice = useMemo(() => pickVoiceByGender(gender, voices), [gender, voices]);

  const value = useMemo<VoiceContextValue>(
    () => ({ voices, gender, setGender, voice, voiceName: voice?.name ?? "Default" }),
    [voices, gender, voice],
  );

  return <VoiceContext.Provider value={value}>{children}</VoiceContext.Provider>;
}

export function useVoice(): VoiceContextValue {
  const ctx = useContext(VoiceContext);
  if (!ctx) {
    throw new Error("useVoice must be used within a VoiceProvider");
  }
  return ctx;
}
