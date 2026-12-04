import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';

export function FeatureCard({ icon: Icon, title, description, linkLabel, to }) {
  return (
    <div className="ws-card ws-card-interactive flex h-full flex-col justify-between p-6">
      <div>
        {Icon && (
          <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-[8px] border border-[#F7E5D2] bg-[#F7E5D2] text-[#702900]">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
        )}
        <h3 className="text-lg font-bold text-[#702900]">{title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-[#702900]/85">{description}</p>
      </div>
      {to && linkLabel && (
        <div className="mt-5 border-t border-[#F7E5D2] pt-4">
          <Link
            to={to}
            className="inline-flex min-h-[36px] items-center gap-1.5 text-sm font-bold text-[#702900] underline decoration-[#F5A000] decoration-2 underline-offset-4 hover:text-[#D95A00] transition-colors"
          >
            {linkLabel}
            <ArrowRight className="h-4 w-4 text-[#D95A00]" aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  );
}
