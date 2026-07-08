import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { ModelInfo } from "@voice-ai-friend/shared";
import { getModels, selectModel, toggleModel } from "../services/api";

interface ModelContextValue {
  models: ModelInfo[];
  active: string | null;
  loading: boolean;
  error: string | null;
  select: (model: string) => Promise<void>;
  toggle: (model: string, enabled: boolean) => Promise<void>;
  refresh: () => Promise<void>;
}

const ModelContext = createContext<ModelContextValue | null>(null);

export function ModelProvider({ children }: { children: ReactNode }) {
  const [models, setModels] = useState<ModelInfo[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const res = await getModels();
      setModels(res.models);
      setActive(res.active);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load models.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const select = useCallback(async (model: string) => {
    const res = await selectModel(model);
    setModels(res.models);
    setActive(res.active);
  }, []);

  const toggle = useCallback(async (model: string, enabled: boolean) => {
    const res = await toggleModel(model, enabled);
    setModels(res.models);
    setActive(res.active);
  }, []);

  const value = useMemo<ModelContextValue>(
    () => ({ models, active, loading, error, select, toggle, refresh }),
    [models, active, loading, error, select, toggle, refresh],
  );

  return <ModelContext.Provider value={value}>{children}</ModelContext.Provider>;
}

export function useModels(): ModelContextValue {
  const ctx = useContext(ModelContext);
  if (!ctx) {
    throw new Error("useModels must be used within a ModelProvider");
  }
  return ctx;
}
