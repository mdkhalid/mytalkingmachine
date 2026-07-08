import { useConversation } from "../context/ConversationContext";

const STATUS_META: Record<string, { label: string; dot: string; text: string }> = {
  idle: { label: "Ready", dot: "bg-slate-300", text: "text-slate-500" },
  listening: { label: "Listening", dot: "bg-red-500 animate-pulse", text: "text-red-500" },
  thinking: { label: "Thinking", dot: "bg-amber-500 animate-pulse", text: "text-amber-500" },
  speaking: { label: "Speaking", dot: "bg-brand-500 animate-pulse", text: "text-brand-600" },
};

const DEFAULT_META = { label: "Ready", dot: "bg-slate-300", text: "text-slate-500" };

export function Header() {
  const { status, continuous } = useConversation();
  const meta = STATUS_META[status] ?? DEFAULT_META;

  return (
    <header className="flex items-center justify-between gap-3 border-b border-white/40 bg-white/60 px-5 py-4 backdrop-blur">
      <div className="flex items-center gap-3">
        <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-indigo-500 text-2xl shadow-md">
          🤖
          {continuous && (
            <span className="absolute -right-1 -top-1 flex h-3.5 w-3.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex h-3.5 w-3.5 rounded-full bg-red-500" />
            </span>
          )}
        </div>
        <div>
          <h1 className="text-base font-semibold text-slate-800">Voice AI Friend</h1>
          <div className={`flex items-center gap-1.5 text-xs ${meta.text}`}>
            <span className={`h-2 w-2 rounded-full ${meta.dot}`} />
            {meta.label}
          </div>
        </div>
      </div>
      {continuous && (
        <span className="rounded-full bg-red-50 px-2.5 py-1 text-[11px] font-medium text-red-500">
          Hands-free
        </span>
      )}
    </header>
  );
}
