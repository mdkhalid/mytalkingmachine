import { useState, type FormEvent } from "react";
import { useConversation } from "../context/ConversationContext";

export function TextInput() {
  const { sendMessage } = useConversation();
  const [value, setValue] = useState("");

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const text = value.trim();
    if (!text) return;
    sendMessage(text);
    setValue("");
  };

  return (
    <form onSubmit={onSubmit} className="flex items-center gap-2 border-t border-slate-200 px-5 py-3">
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Or type a message…"
        className="flex-1 rounded-full border border-slate-300 px-4 py-2 text-sm outline-none focus:border-brand-500"
      />
      <button
        type="submit"
        className="rounded-full bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-50"
        disabled={!value.trim()}
      >
        Send
      </button>
    </form>
  );
}
