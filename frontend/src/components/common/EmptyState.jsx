import { Database } from 'lucide-react';

export function EmptyState({
  icon: Icon = Database,
  title,
  description,
  children,
  action,
  className = '',
}) {
  return (
    <div
      className={`rounded-[12px] border border-dashed border-[#D95A00]/40 bg-white p-6 text-center sm:p-10 ${className}`}
    >
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#F7E5D2] bg-[#F7E5D2] text-[#702900]">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="mt-4 text-lg font-bold text-[#702900]">{title}</h3>
      {description && (
        <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-[#702900]/85">
          {description}
        </p>
      )}
      {children && <div className="mx-auto mt-5 max-w-xl text-left">{children}</div>}
      {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
}
