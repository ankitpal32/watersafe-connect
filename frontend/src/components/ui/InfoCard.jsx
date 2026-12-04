export function InfoCard({ badge, title, description, icon: Icon, className = '' }) {
  return (
    <div className={`ws-card p-5 ${className}`}>
      <div className="flex items-start gap-3.5">
        {Icon && (
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] border border-[#F7E5D2] bg-[#F7E5D2] text-[#702900]">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </div>
        )}
        <div className="min-w-0">
          {badge && (
            <span className="mb-1.5 inline-block rounded-[8px] bg-[#F5A000] px-2.5 py-0.5 text-xs font-bold text-[#702900]">
              {badge}
            </span>
          )}
          <h3 className="text-base font-bold text-[#702900]">{title}</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[#702900]/85">{description}</p>
        </div>
      </div>
    </div>
  );
}
