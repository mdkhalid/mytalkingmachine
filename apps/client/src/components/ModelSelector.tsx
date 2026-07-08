import { useModels } from "../context/ModelContext";

export function ModelSelector() {
  const { models, loading, error, select, toggle } = useModels();

  if (loading) {
    return <div className="px-5 py-2 text-xs text-slate-400">Loading models…</div>;
  }

  return (
    <div className="border-t border-slate-200 px-5 py-3">
      <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-400">Models</p>
      {error && <p className="mb-2 text-xs text-red-500">{error}</p>}
      <ul className="flex flex-col gap-1">
        {models.map((m) => (
          <li key={m.name} className="flex items-center justify-between gap-2 text-sm">
            <label className="flex flex-1 items-center gap-2">
              <input
                type="checkbox"
                checked={m.enabled}
                onChange={(e) => void toggle(m.name, e.target.checked)}
                aria-label={`Toggle ${m.name}`}
              />
              <button
                type="button"
                onClick={() => !m.active && m.enabled && void select(m.name)}
                disabled={!m.enabled}
                className={`truncate text-left ${
                  m.active ? "font-semibold text-brand-600" : "text-slate-700"
                } disabled:opacity-50`}
                title={m.name}
              >
                {m.name}
              </button>
            </label>
            {m.active && (
              <span className="rounded-full bg-brand-500 px-2 py-0.5 text-[10px] font-medium text-white">
                active
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
