import { useCallback, useRef, useState } from "react";
import { sendChatMessage } from "../services/api";
import { cancelSpeech } from "../services/speech";
import type { ConnectionStatus, UiMessage } from "../types";

function uid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2);
}

export function useChat() {
  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [status, setStatus] = useState<ConnectionStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const conversationId = useRef<string>(uid());

  const appendMessage = useCallback((msg: UiMessage) => {
    setMessages((prev) => [...prev, msg]);
  }, []);

  const updateMessage = useCallback((id: string, patch: Partial<UiMessage>) => {
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  }, []);

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;

      cancelSpeech();
      appendMessage({ id: uid(), role: "user", content: trimmed });
      setError(null);
      setStatus("thinking");

      const pendingId = uid();
      appendMessage({ id: pendingId, role: "assistant", content: "", pending: true });

      try {
        const reply = await sendChatMessage(trimmed, conversationId.current);
        updateMessage(pendingId, { content: reply, pending: false });
        setStatus("speaking");
        return reply;
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to reach the AI.";
        updateMessage(pendingId, {
          content: "Oops, I couldn't hear myself think. Try again? 🤔",
          pending: false,
        });
        setError(message);
        setStatus("idle");
        return undefined;
      }
    },
    [appendMessage, updateMessage],
  );

  const clear = useCallback(() => {
    cancelSpeech();
    setMessages([]);
    setError(null);
    setStatus("idle");
  }, []);

  return { messages, status, error, sendMessage, clear, setStatus };
}
