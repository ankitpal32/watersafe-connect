import { useLanguage } from '../../hooks/useLanguage';

export function LanguageSwitcher({ className = '' }) {
  const { language, setLanguage } = useLanguage();

  return (
    <div
      role="group"
      aria-label="Language switcher"
      className={`inline-flex items-center rounded-[10px] border border-[#F7E5D2] bg-[#F7E5D2]/50 p-0.5 text-xs font-bold ${className}`}
    >
      <button
        type="button"
        onClick={() => setLanguage('en')}
        aria-pressed={language === 'en'}
        className={`min-h-[36px] rounded-[8px] px-2.5 py-1 transition-colors cursor-pointer ${
          language === 'en'
            ? 'bg-[#D95A00] text-white shadow-xs'
            : 'text-[#702900] hover:bg-white'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLanguage('bn')}
        aria-pressed={language === 'bn'}
        className={`min-h-[36px] rounded-[8px] px-2.5 py-1 transition-colors cursor-pointer ${
          language === 'bn'
            ? 'bg-[#D95A00] text-white shadow-xs'
            : 'text-[#702900] hover:bg-white'
        }`}
      >
        বাংলা
      </button>
    </div>
  );
}
