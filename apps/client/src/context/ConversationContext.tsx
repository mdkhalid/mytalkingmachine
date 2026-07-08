import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  type ReactNode,
} from "react";
import { useChat } from "../hooks/useChat";
import { useSpeechRecognition } from "../hooks/useSpeechRecognition";
import { useSpeechSynthesis } from "../hooks/useSpeechSynthesis";
import type { ConnectionStatus, UiMessage } from "../types";

interface ConversationContextValue {
  messages: UiMessage[];
  status: ConnectionStatus;
  error: string | null;
  supported: boolean;
  listening: boolean;
  sendMessage: (text: string) => void;
  toggleListening: () => void;
  stopSpeaking: () => void;
  clear: () => void;
}

const ConversationContext = createContext<ConversationContextValue | null>(null);

export function ConversationProvider({ children }: { children: ReactNode }) {
  const chat = useChat();
  const synth = useSpeechSynthesis();
  const recognition = useSpeechRecognition();

  const handleReply = useCallback(
    (reply: string | undefined) => {
      if (!reply) {
        chat.setStatus("idle");
        return;
      }
      chat.setStatus("speaking");
      synth.speakText(reply, () => chat.setStatus("idle"));
    },
    [chat, synth],
  );

  useEffect(() => {
    recognition.onTranscript((text) => {
      chat.sendMessage(text).then(handleReply);
    });
  }, [recognition, chat, handleReply]);

  const toggleListening = useCallback(() => {
    if (recognition.listening) {
      recognition.stop();
      chat.setStatus("idle");
    } else {
      chat.setStatus("listening");
      recognition.start();
    }
  }, [recognition, chat]);

  const stopSpeaking = useCallback(() => {
    synth.cancel();
    chat.setStatus("idle");
  }, [synth, chat]);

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
      sendMessage,
      toggleListening,
      stopSpeaking,
      clear: chat.clear,
    }),
    [chat.messages, chat.status, chat.error, recognition.supported, recognition.listening, sendMessage, toggleListening, stopSpeaking, chat.clear],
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
