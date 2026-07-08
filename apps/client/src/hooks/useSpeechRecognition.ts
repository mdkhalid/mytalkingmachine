import { useCallback, useEffect, useRef, useState } from "react";
import {
  createSpeechRecognition,
  isSpeechRecognitionSupported,
  type SpeechRecognitionLike,
} from "../services/speech";

export interface UseSpeechRecognitionResult {
  supported: boolean;
  listening: boolean;
  error: string | null;
  start: () => void;
  stop: () => void;
  onTranscript: (cb: (text: string) => void) => void;
}

export function useSpeechRecognition(): UseSpeechRecognitionResult {
  const supported = isSpeechRecognitionSupported();
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const transcriptCbRef = useRef<((text: string) => void) | null>(null);

  const onTranscript = useCallback((cb: (text: string) => void) => {
    transcriptCbRef.current = cb;
  }, []);

  useEffect(() => {
    if (!supported) return;
    const recognition = createSpeechRecognition();

    recognition.onresult = (event) => {
      const last = event.results[event.results.length - 1];
      const transcript = last?.[0]?.transcript?.trim() ?? "";
      if (transcript) {
        transcriptCbRef.current?.(transcript);
      }
    };
    recognition.onerror = (e) => {
      setError(e.error);
      setListening(false);
    };
    recognition.onend = () => setListening(false);

    recognitionRef.current = recognition;
    return () => {
      recognitionRef.current?.abort();
      recognitionRef.current = null;
    };
  }, [supported]);

  const start = useCallback(() => {
    if (!supported || !recognitionRef.current) return;
    setError(null);
    try {
      recognitionRef.current.start();
      setListening(true);
    } catch {
      // start() may throw if already started; ignore.
    }
  }, [supported]);

  const stop = useCallback(() => {
    recognitionRef.current?.stop();
    setListening(false);
  }, []);

  return { supported, listening, error, start, stop, onTranscript };
}
