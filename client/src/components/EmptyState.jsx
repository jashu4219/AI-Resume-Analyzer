export function EmptyState({ icon: IconComponent, title, description, action }) {
  return (
    <div className="glass flex flex-col items-center rounded-2xl px-6 py-16 text-center">
      {IconComponent && (
        <div className="mb-5 rounded-2xl border border-white/10 bg-white/5 p-4 text-brand-400">
          <IconComponent className="h-7 w-7" />
        </div>
      )}
      <h3 className="text-lg font-semibold text-white">{title}</h3>
      {description && <p className="mt-2 max-w-sm text-sm text-slate-400">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
