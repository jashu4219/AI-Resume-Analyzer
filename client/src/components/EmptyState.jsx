export function EmptyState({ icon: IconComponent, title, description, action }) {
  return (
    <div className="glass flex flex-col items-center rounded-2xl px-6 py-16 text-center">
      {IconComponent && (
        <div className="mb-5 rounded-2xl border border-line bg-[var(--field-bg)] p-4 text-brand-400">
          <IconComponent className="h-7 w-7" />
        </div>
      )}
      <h3 className="text-lg font-semibold text-ink">{title}</h3>
      {description && <p className="mt-2 max-w-sm text-sm text-muted">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
