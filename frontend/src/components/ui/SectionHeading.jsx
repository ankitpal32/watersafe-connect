import { Reveal } from './Reveal';

export function SectionHeading({ title, subtitle, align = 'left', className = '' }) {
  const alignment = align === 'center' ? 'text-center mx-auto max-w-2xl' : 'max-w-3xl';

  return (
    <Reveal className={`${alignment} ${className}`}>
      <h2 className="heading-section font-bold tracking-tight text-[#702900]">{title}</h2>
      {subtitle && (
        <p className="mt-2.5 text-base leading-relaxed text-[#702900]/85">{subtitle}</p>
      )}
    </Reveal>
  );
}
