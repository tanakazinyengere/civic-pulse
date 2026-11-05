import { useEffect, useRef, useState } from 'react';
import { Check, Globe, Search } from 'lucide-react';
import { useLanguage, languages, type LanguageRegion } from '@/contexts/LanguageContext';

interface LanguageSwitcherProps {
  className?: string;
  align?: 'left' | 'right';
}

const REGION_ORDER: LanguageRegion[] = ['Zimbabwe', 'Africa', 'Global'];

const LanguageSwitcher = ({ className = '', align = 'right' }: LanguageSwitcherProps) => {
  const { language, setLanguage } = useLanguage();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('mousedown', handler);
      document.removeEventListener('keydown', escape);
    };
  }, []);

  const filtered = languages.filter((lang) => {
    if (!query.trim()) return true;
    const q = query.trim().toLowerCase();
    return (
      lang.name.toLowerCase().includes(q) ||
      lang.nativeName.toLowerCase().includes(q) ||
      lang.code.toLowerCase().includes(q)
    );
  });

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className={`flex h-9 items-center gap-1.5 rounded-full px-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground ${className}`}
        aria-label="Change language"
        aria-expanded={open}
      >
        <Globe className="h-4 w-4" />
        <span className="hidden sm:inline">{language.nativeName}</span>
        <span className="sm:hidden">{language.code.toUpperCase()}</span>
      </button>

      {open && (
        <div
          className={`absolute top-full z-[120] mt-2 flex max-h-[min(70vh,26rem)] w-[min(20rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-2xl border bg-popover shadow-xl ${
            align === 'right' ? 'end-0' : 'start-0'
          }`}
        >
          <div className="border-b p-2">
            <div className="relative">
              <Search className="absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search language"
                autoFocus
                className="h-9 w-full rounded-xl bg-muted/60 ps-8 pe-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>

          <div className="overflow-y-auto overscroll-contain p-1.5">
            {filtered.length === 0 && (
              <p className="px-3 py-4 text-center text-xs text-muted-foreground">No language found</p>
            )}
            {REGION_ORDER.map((region) => {
              const group = filtered.filter((lang) => lang.region === region);
              if (group.length === 0) return null;
              return (
                <div key={region} className="mb-1">
                  <p className="px-2.5 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {region}
                  </p>
                  {group.map((lang) => (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => {
                        setLanguage(lang);
                        setOpen(false);
                        setQuery('');
                      }}
                      className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-start text-sm transition-colors ${
                        language.code === lang.code
                          ? 'bg-primary/10 font-semibold text-primary'
                          : 'text-popover-foreground hover:bg-muted'
                      }`}
                    >
                      <span className="min-w-0">
                        <span className="block truncate">{lang.nativeName}</span>
                        <span className="block truncate text-[10px] font-normal text-muted-foreground">
                          {lang.name}
                        </span>
                      </span>
                      {language.code === lang.code && <Check className="h-4 w-4 shrink-0" />}
                    </button>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default LanguageSwitcher;
