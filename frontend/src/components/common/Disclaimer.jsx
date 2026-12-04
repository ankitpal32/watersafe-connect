import { AlertTriangle, Info } from 'lucide-react';

export function Disclaimer({ title, text, variant = 'warning', className = '' }) {
  const isWarning = variant === 'warning';
  const Icon = isWarning ? AlertTriangle : Info;

  return (
    <div
      role="note"
      className={`rounded-[12px] border p-4 sm:p-5 ${
        isWarning
          ? 'border-[#F5A000] bg-[#F7E5D2] text-[#702900]'
          : 'border-[#F7E5D2] bg-[#F7E5D2]/50 text-[#702900]'
      } ${className}`}
    >
      <div className="flex items-start gap-3">
        <Icon
          className={`mt-0.5 h-5 w-5 shrink-0 ${
            isWarning ? 'text-[#D95A00]' : 'text-[#702900]'
          }`}
          aria-hidden="true"
        />
        <div className="min-w-0">
          {title && (
            <h3 className="text-sm font-bold text-[#702900]">{title}</h3>
          )}
          <p className="mt-1 text-sm leading-relaxed text-[#702900]">{text}</p>
        </div>
      </div>
    </div>
  );
}
