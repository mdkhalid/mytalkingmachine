import type { UiMessage } from "../types";

export function MessageBubble({ message }: { message: UiMessage }) {
  const isUser = message.role === "user";
  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm leading-relaxed shadow-sm ${
          isUser
            ? "bg-brand-500 text-white"
            : "bg-white text-slate-800 border border-slate-200"
        }`}
      >
        {message.pending ? (
          <span className="inline-flex items-center gap-1 text-slate-400">
            <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.2s]" />
            <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.1s]" />
            <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400" />
          </span>
        ) : (
          message.content
        )}
      </div>
    </div>
  );
}
