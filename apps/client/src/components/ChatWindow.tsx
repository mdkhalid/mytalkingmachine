import { useEffect, useRef } from "react";
import type { UiMessage } from "../types";
import { MessageBubble } from "./MessageBubble";

export function ChatWindow({ messages }: { messages: UiMessage[] }) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (messages.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <div className="text-5xl">👋</div>
        <p className="mt-4 max-w-sm text-slate-500">
          Tap the mic and say hi. I&apos;ll listen, reply, and talk back like a friend.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-5 py-4">
      {messages.map((m) => (
        <MessageBubble key={m.id} message={m} />
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
