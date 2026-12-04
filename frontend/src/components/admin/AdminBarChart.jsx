export function AdminBarChart({ title, items = [], emptyText = 'No database records available yet.' }) {
  const max = items.reduce((m, it) => Math.max(m, Number(it.count || 0)), 0);

  return (
    <div className="ws-card p-5 space-y-3">
      <h3 className="text-sm font-bold text-[#702900]">{title}</h3>
      {items.length === 0 || max === 0 ? (
        <p className="rounded-[8px] border border-dashed border-[#F7E5D2] bg-[#F7E5D2]/25 p-4 text-xs text-[#702900]/80">
          {emptyText}
        </p>
      ) : (
        <ul className="space-y-2.5">
          {items.map((item) => {
            const count = Number(item.count || 0);
            const pct = Math.max(3, Math.round((count / max) * 100));
            return (
              <li key={String(item._id || 'unknown')} className="space-y-1 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-semibold text-[#702900]">
                    {String(item._id || 'Unspecified')}
                  </span>
                  <span className="font-mono font-bold text-[#702900]">{count}</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F7E5D2]">
                  <div
                    className="h-full rounded-full bg-[#D95A00] transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
