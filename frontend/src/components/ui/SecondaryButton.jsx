import { Link } from 'react-router';

const baseStyles =
  'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[12px] border border-[#F7E5D2] bg-white px-5 py-2.5 text-sm font-semibold text-[#702900] shadow-xs transition-colors duration-150 hover:border-[#D95A00] hover:bg-[#F7E5D2] active:bg-[#F7E5D2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D95A00] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer';

export function SecondaryButton({ to, children, className = '', type = 'button', ...props }) {
  if (to) {
    return (
      <Link to={to} className={`${baseStyles} ${className}`} {...props}>
        {children}
      </Link>
    );
  }
  return (
    <button type={type} className={`${baseStyles} ${className}`} {...props}>
      {children}
    </button>
  );
}
