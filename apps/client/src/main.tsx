import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { ConversationProvider } from "./context/ConversationContext";
import { ModelProvider } from "./context/ModelContext";
import { VoiceProvider } from "./context/VoiceContext";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <ModelProvider>
      <VoiceProvider>
        <ConversationProvider>
          <App />
        </ConversationProvider>
      </VoiceProvider>
    </ModelProvider>
  </React.StrictMode>,
);
