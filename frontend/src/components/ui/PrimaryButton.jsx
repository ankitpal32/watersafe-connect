import { Link } from 'react-router';

const baseStyles =
  'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[12px] bg-[#D95A00] px-5 py-2.5 text-base font-bold text-white shadow-xs transition-colors duration-150 hover:bg-[#702900] active:bg-[#702900] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#702900] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer';

export function PrimaryButton({ to, children, className = '', type = 'button', ...props }) {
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
