import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useChat } from "../hooks/useChat";
import { useSpeechRecognition } from "../hooks/useSpeechRecognition";
import { useSpeechSynthesis } from "../hooks/useSpeechSynthesis";
import { useVoice } from "./VoiceContext";
import type { ConnectionStatus, UiMessage } from "../types";

interface ConversationContextValue {
  messages: UiMessage[];
  status: ConnectionStatus;
  error: string | null;
  supported: boolean;
  listening: boolean;
  /** True while the hands-free continuous conversation loop is running. */
  continuous: boolean;
  sendMessage: (text: string) => void;
  /** Toggle continuous talk mode (one click starts the loop, click again stops). */
  toggleContinuous: () => void;
  clear: () => void;
}

const ConversationContext = createContext<ConversationContextValue | null>(null);

/** Pause after the AI stops speaking before the mic starts listening again,
 * so the tail of the AI's own voice isn't captured by the microphone. */
const POST_SPEECH_COOLDOWN_MS = 1200;

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Token-overlap ratio of `a` within `b` (0..1). */
function tokenOverlap(a: string, b: string): number {
  const ta = normalize(a).split(" ").filter(Boolean);
  const tb = new Set(normalize(b).split(" ").filter(Boolean));
  if (ta.length === 0) return 0;
  const shared = ta.filter((w) => tb.has(w)).length;
  return shared / ta.length;
}

/** Heuristic: is `transcript` just the AI's previous reply echoed into the mic? */
function isEchoOf(transcript: string, assistantText: string): boolean {
  if (!assistantText) return false;
  const t = normalize(transcript);
  if (t.length < 4) return false;
  return tokenOverlap(t, assistantText) > 0.5;
}

export function ConversationProvider({ children }: { children: ReactNode }) {
  const chat = useChat();
  const voice = useVoice();
  const synth = useSpeechSynthesis(voice.voice);
  const recognition = useSpeechRecognition();

  const [continuous, setContinuous] = useState(false);
  const continuousRef = useRef(false);
  const processingRef = useRef(false);
  const lastAssistantRef = useRef("");
  const listenTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearListenTimer = useCallback(() => {
    if (listenTimer.current) {
      clearTimeout(listenTimer.current);
      listenTimer.current = null;
    }
  }, []);

  const beginListening = useCallback(() => {
    if (!recognition.supported || !continuousRef.current) return;
    clearListenTimer();
    processingRef.current = false;
    chat.setStatus("listening");
    recognition.start();
  }, [recognition, chat, clearListenTimer]);

  /** Schedule the next listening window (used after the AI finishes speaking
   * or after a silent recognition ends). */
  const scheduleListen = useCallback(() => {
    if (!continuousRef.current) return;
    clearListenTimer();
    chat.setStatus("listening");
    listenTimer.current = setTimeout(() => beginListening(), POST_SPEECH_COOLDOWN_MS);
  }, [beginListening, clearListenTimer, chat]);

  const stopAll = useCallback(() => {
    continuousRef.current = false;
    setContinuous(false);
    processingRef.current = false;
    clearListenTimer();
    recognition.stop();
    synth.cancel();
    chat.setStatus("idle");
  }, [recognition, synth, chat, clearListenTimer]);

  const handleReply = useCallback(
    (reply: string | undefined) => {
      if (!reply) {
        if (continuousRef.current) scheduleListen();
        else chat.setStatus("idle");
        return;
      }
      lastAssistantRef.current = reply;
      chat.setStatus("speaking");
      synth.speakText(reply, () => {
        if (continuousRef.current) scheduleListen();
        else chat.setStatus("idle");
      });
    },
    [chat, synth, scheduleListen],
  );

  useEffect(() => {
    recognition.onTranscript((text) => {
      const clean = text.trim();
      if (!clean) return;
      // Ignore the AI's own voice echoed back into the microphone.
      if (continuousRef.current && isEchoOf(clean, lastAssistantRef.current)) return;

      processingRef.current = true;
      chat.setStatus("thinking");
      void chat.sendMessage(clean).then(handleReply);
    });
  }, [recognition, chat, handleReply]);

  // When recognition ends without a transcript (silence), keep waiting in
  // continuous mode — but never while we are still thinking or speaking.
  useEffect(() => {
    if (continuousRef.current && !recognition.listening && !processingRef.current) {
      scheduleListen();
    }
  }, [recognition.listening, continuous, scheduleListen]);

  // A recognition error in continuous mode should stop the loop.
  useEffect(() => {
    if (continuousRef.current && recognition.error) {
      stopAll();
    }
  }, [recognition.error, continuous, stopAll]);

  useEffect(() => clearListenTimer, [clearListenTimer]);

  const toggleContinuous = useCallback(() => {
    if (continuousRef.current) {
      stopAll();
      return;
    }
    continuousRef.current = true;
    setContinuous(true);
    beginListening();
  }, [beginListening, stopAll]);

  const sendMessage = useCallback(
    (text: string) => {
      void chat.sendMessage(text).then(handleReply);
    },
    [chat, handleReply],
  );

  const value = useMemo<ConversationContextValue>(
    () => ({
      messages: chat.messages,
      status: chat.status,
      error: chat.error,
      supported: recognition.supported,
      listening: recognition.listening,
      continuous,
      sendMessage,
      toggleContinuous,
      clear: chat.clear,
    }),
    [
      chat.messages,
      chat.status,
      chat.error,
      recognition.supported,
      recognition.listening,
      continuous,
      sendMessage,
      toggleContinuous,
      chat.clear,
    ],
  );

  return <ConversationContext.Provider value={value}>{children}</ConversationContext.Provider>;
}

export function useConversation(): ConversationContextValue {
  const ctx = useContext(ConversationContext);
  if (!ctx) {
    throw new Error("useConversation must be used within a ConversationProvider");
  }
  return ctx;
}
