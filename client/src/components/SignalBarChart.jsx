export default function SignalBarChart({ items = [], title, subtitle }) {
  const maxVal = Math.max(...items.map((i) => i.value), 1);

  return (
    <div className="space-y-3">
      {(title || subtitle) && (
        <div className="flex items-center justify-between">
          {title && <h3 className="font-display text-sm font-bold text-white">{title}</h3>}
          {subtitle && <span className="font-mono text-[11px] text-slate-500">{subtitle}</span>}
        </div>
      )}

      <div className="space-y-2.5">
        {items.map((item) => {
          const pct = item.maxOverride
            ? Math.min(100, Math.round((item.value / item.maxOverride) * 100))
            : Math.round((item.value / maxVal) * 100);
          return (
            <div key={item.label} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300">{item.label}</span>
                <span className="font-mono font-semibold text-white">
                  {item.displayValue ?? item.value}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${item.value > 0 ? Math.max(6, pct) : 0}%`,
                    backgroundColor: item.color || '#D2FF28',
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
