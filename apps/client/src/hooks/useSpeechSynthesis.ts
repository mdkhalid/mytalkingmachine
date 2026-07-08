import { useCallback, useEffect, useRef, useState } from "react";
import { cancelSpeech, speak } from "../services/speech";

export function useSpeechSynthesis(voice?: SpeechSynthesisVoice | null) {
  const [speaking, setSpeaking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      cancelSpeech();
    };
  }, []);

  const speakText = useCallback(
    (text: string, onEnd?: () => void) => {
      setError(null);
      speak(text, {
        voice,
        onEnd: () => {
          if (!mounted.current) return;
          setSpeaking(false);
          onEnd?.();
        },
        onError: (err) => {
          if (!mounted.current) return;
          setSpeaking(false);
          setError(err);
          onEnd?.();
        },
      });
      setSpeaking(true);
    },
    [voice],
  );

  const cancel = useCallback(() => {
    cancelSpeech();
    setSpeaking(false);
  }, []);

  return { speaking, error, speakText, cancel };
}
