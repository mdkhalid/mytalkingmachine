import { useConversation } from "../context/ConversationContext";
import { ChatWindow } from "../components/ChatWindow";
import { TalkButton } from "../components/TalkButton";
import { TextInput } from "../components/TextInput";
import { ModelSelector } from "../components/ModelSelector";
import { Header } from "../components/Header";

export function ChatPage() {
  const { messages, error, clear } = useConversation();

  return (
    <div className="mx-auto flex h-screen max-w-2xl flex-col bg-slate-50">
      <Header />
      {error && (
        <div className="flex items-center justify-between bg-red-50 px-5 py-2 text-xs text-red-600">
          <span>{error}</span>
          <button onClick={clear} className="underline">
            Clear
          </button>
        </div>
      )}
      <ChatWindow messages={messages} />
      <TalkButton />
      <ModelSelector />
      <TextInput />
    </div>
  );
}
