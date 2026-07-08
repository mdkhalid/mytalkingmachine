import { useVoice, type VoiceGender } from "../context/VoiceContext";

const OPTIONS: { value: VoiceGender; label: string; icon: string }[] = [
  { value: "female", label: "Female", icon: "👩" },
  { value: "male", label: "Male", icon: "👨" },
];

export function VoiceSelector() {
  const { gender, setGender, voiceName, voices } = useVoice();

  return (
    <div className="px-5 py-3">
      <div className="mb-2 flex items-center justify-between">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Voice</p>
        <span className="max-w-[55%] truncate text-[11px] text-slate-400" title={voiceName}>
          {voices.length ? voiceName : "Loading voices…"}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => setGender(opt.value)}
            className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium transition ${
              gender === opt.value
                ? "border-brand-500 bg-brand-500 text-white shadow"
                : "border-slate-200 bg-white text-slate-600 hover:border-brand-300"
            }`}
          >
            <span>{opt.icon}</span>
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
