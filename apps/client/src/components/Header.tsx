export function Header() {
  return (
    <header className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-500 text-xl">
          🤖
        </div>
        <div>
          <h1 className="text-lg font-semibold text-slate-800">Voice AI Friend</h1>
          <p className="text-xs text-slate-500">Always here for a chat</p>
        </div>
      </div>
    </header>
  );
}
