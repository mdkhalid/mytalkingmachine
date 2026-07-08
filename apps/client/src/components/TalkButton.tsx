import { useConversation } from "../context/ConversationContext";

const STATUS_LABEL: Record<string, string> = {
  idle: "Tap to talk",
  listening: "Listening…",
  thinking: "Thinking…",
  speaking: "Speaking…",
};

export function TalkButton() {
  const { supported, continuous, status, toggleContinuous } = useConversation();

  if (!supported) {
    return (
      <div className="px-5 py-4 text-center text-sm text-amber-600">
        Speech recognition isn&apos;t supported in this browser. Try Chrome or Edge.
      </div>
    );
  }

  const label = continuous ? "Stop" : STATUS_LABEL[status] ?? STATUS_LABEL.idle;

  return (
    <div className="flex flex-col items-center gap-2 px-5 py-4">
      <button
        type="button"
        onClick={toggleContinuous}
        className={`flex h-16 w-16 items-center justify-center rounded-full text-2xl text-white shadow-lg transition-transform active:scale-95 ${
          continuous
            ? "bg-red-500"
            : "bg-brand-500 hover:bg-brand-600"
        }`}
        aria-label={label}
      >
        {continuous ? "🛑" : "🎤"}
      </button>
      <span className="text-xs text-slate-500">{label}</span>
      {continuous && (
        <span className="text-[10px] text-slate-400">Hands-free mode — we&apos;ll keep talking</span>
      )}
    </div>
  );
}
