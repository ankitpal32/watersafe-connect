import { Droplets } from 'lucide-react';
import { Link } from 'react-router';

export function Logo({ compact = false }) {
  return (
    <Link
      to="/"
      className="inline-flex min-h-[40px] items-center gap-2.5 text-[#702900] hover:opacity-90 transition-opacity"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#D95A00] text-white shadow-xs">
        <Droplets className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-base font-bold tracking-tight text-[#702900]">
          WaterSafe Connect
        </span>
        {!compact && (
          <span className="hidden text-[11px] font-medium text-[#702900]/75 sm:block">
            West Bengal Drinking-Water Information
          </span>
        )}
      </span>
    </Link>
  );
}
