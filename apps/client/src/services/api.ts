import axios from "axios";
import type { ChatRequest, ChatResponse, ModelsResponse } from "@voice-ai-friend/shared";

const api = axios.create({
  baseURL: "/api",
  timeout: 60_000,
  headers: { "Content-Type": "application/json" },
});

export async function sendChatMessage(
  message: string,
  conversationId?: string,
  signal?: AbortSignal,
): Promise<string> {
  const payload: ChatRequest = { message, conversationId };
  const { data } = await api.post<ChatResponse>("/chat", payload, { signal });
  return data.reply;
}

export async function getModels(): Promise<ModelsResponse> {
  const { data } = await api.get<ModelsResponse>("/models");
  return data;
}

export async function selectModel(model: string): Promise<ModelsResponse> {
  const { data } = await api.post<ModelsResponse>("/models/select", { model });
  return data;
}

export async function toggleModel(model: string, enabled: boolean): Promise<ModelsResponse> {
  const { data } = await api.post<ModelsResponse>("/models/toggle", { model, enabled });
  return data;
}
