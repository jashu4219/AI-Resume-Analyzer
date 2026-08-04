export function StatCard({ icon: IconComponent, label, value, suffix = '', accent = 'text-brand-400' }) {
  return (
    <div className="glass glass-hover animate-fade-up rounded-2xl p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium tracking-wider text-slate-500 uppercase">{label}</span>
        {IconComponent && (
          <span className={`rounded-lg border border-white/10 bg-white/5 p-2 ${accent}`}>
            <IconComponent className="h-4 w-4" />
          </span>
        )}
      </div>
      <p className="mt-4 text-3xl font-semibold tabular-nums text-white">
        {value}
        <span className="text-lg text-slate-500">{suffix}</span>
      </p>
    </div>
  );
}
