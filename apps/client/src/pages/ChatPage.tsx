import { useConversation } from "../context/ConversationContext";
import { ChatWindow } from "../components/ChatWindow";
import { TalkButton } from "../components/TalkButton";
import { TextInput } from "../components/TextInput";
import { ModelSelector } from "../components/ModelSelector";
import { VoiceSelector } from "../components/VoiceSelector";
import { Header } from "../components/Header";

export function ChatPage() {
  const { messages, error, clear } = useConversation();

  return (
    <div className="flex min-h-screen justify-center bg-gradient-to-br from-slate-100 via-blue-50 to-indigo-100 p-0 sm:p-6">
      <div className="flex h-screen w-full max-w-2xl flex-col overflow-hidden bg-slate-50 shadow-xl ring-1 ring-black/5 sm:h-[90vh] sm:rounded-3xl">
        <Header />
        {error && (
          <div className="flex items-center justify-between bg-red-50 px-5 py-2 text-xs text-red-600">
            <span className="truncate">{error}</span>
            <button onClick={clear} className="underline">
              Clear
            </button>
          </div>
        )}
        <ChatWindow messages={messages} />
        <div className="border-t border-slate-200 bg-white/80 backdrop-blur">
          <TalkButton />
          <div className="grid grid-cols-1 gap-px bg-slate-200 sm:grid-cols-2">
            <ModelSelector />
            <VoiceSelector />
          </div>
          <TextInput />
        </div>
      </div>
    </div>
  );
}
