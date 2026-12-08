import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import {
  createUnifiedSearchIndex,
  getStoreSearchHints,
  isArabicLang,
  tUi,
  type GameCoverSearchMeta,
  type StoreCurrency,
  type StoreLang,
  type TranslatedProductCopy,
  type UnifiedSearchIndex,
} from '../data/i18n';
import type { FragranceItem, NoonProductItem } from '../data/noonShowcase';
import type { Product } from '../data/products';

interface GlobalSearchBarProps {
  lang: StoreLang;
  currency?: StoreCurrency;
  liveFxRates?: Record<string, number>;
  translatedCatalog?: Record<string, TranslatedProductCopy>;
  gameCoverMeta?: Record<string, GameCoverSearchMeta>;
  sharedSearchIndex?: UnifiedSearchIndex;
  mainProducts: Product[];
  fragrances: FragranceItem[];
  noonProducts: NoonProductItem[];
  activeStoreQuery?: string;
  onQuickViewMainProduct: (product: Product) => void;
  onNavigateNoonSection: (anchor: 'signature-perfumes' | 'noon-products') => void;
  onNavigateSearchTarget?: (view: 'main' | 'noon' | 'play', anchor?: string) => void;
  onApplyStoreSearch?: (query: string) => void;
}

export function GlobalSearchBar({
  lang,
  currency,
  liveFxRates,
  translatedCatalog,
  gameCoverMeta,
  sharedSearchIndex,
  mainProducts,
  fragrances,
  noonProducts,
  activeStoreQuery,
  onApplyStoreSearch,
}: GlobalSearchBarProps) {
  const isEn = !isArabicLang(lang);
  const [query, setQuery] = useState(activeStoreQuery ?? '');
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Sync top search bar when store search filter is reset externally
  useEffect(() => {
    if (activeStoreQuery !== undefined) {
      setQuery(activeStoreQuery);
    }
  }, [activeStoreQuery]);

  const deferredQuery = useDeferredValue(query);

  const searchIndex = useMemo(
    () =>
      sharedSearchIndex ??
      createUnifiedSearchIndex(
        lang,
        mainProducts,
        fragrances,
        noonProducts,
        currency,
        liveFxRates,
        translatedCatalog,
        gameCoverMeta,
      ),
    [
      sharedSearchIndex,
      lang,
      mainProducts,
      fragrances,
      noonProducts,
      currency,
      liveFxRates,
      translatedCatalog,
      gameCoverMeta,
    ],
  );

  const hints = useMemo(() => {
    if (!deferredQuery.trim()) return [];
    return getStoreSearchHints(searchIndex, deferredQuery, lang, 7);
  }, [searchIndex, deferredQuery, lang]);

  const isApparelDisambiguation =
    hints.length === 2 &&
    hints.every(
      (h) =>
        h.query === 'ملابس النساء' ||
        h.query === 'ملابس الرجال' ||
        h.query === "women's clothing" ||
        h.query === "men's clothing",
    );

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) return;
    const timer = window.setTimeout(() => {
      const win = window as Window & { gtag?: (...args: unknown[]) => void };
      if (typeof win.gtag === 'function') {
        win.gtag('event', 'search', {
          send_to: 'G-2N36SF84RN',
          search_term: trimmed,
        });
      }
    }, 900);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsFocused(false);
        inputRef.current?.blur();
      } else if (
        event.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        event.preventDefault();
        setIsFocused(true);
        inputRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleGlobalKeyDown);
    return () => {
      document.removeEventListener('keydown', handleGlobalKeyDown);
    };
  }, []);

  const executeSearch = (rawTerm: string) => {
    const clean = rawTerm.trim();
    if (!clean) return;

    setQuery(clean);
    setIsFocused(false);
    inputRef.current?.blur();
    onApplyStoreSearch?.(clean);
  };

  const handleClearSearch = () => {
    setQuery('');
    if (activeStoreQuery) {
      onApplyStoreSearch?.('');
    }
    inputRef.current?.focus();
  };

  const showHintsDropdown = isFocused && query.trim().length >= 1 && hints.length > 0;

  return (
    <div className="relative bg-[#090B12]/95">
      <div className="mx-auto max-w-[1200px] px-2.5 py-1.5 sm:px-6 sm:py-2 lg:px-8">
        <div className="relative">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (query.trim()) {
                executeSearch(query);
              } else if (activeStoreQuery) {
                onApplyStoreSearch?.('');
              }
            }}
            className={`flex items-center gap-1.5 rounded-lg border bg-[#0F131F] p-1 ps-3 transition-all ${
              isFocused
                ? 'border-[#FF9900] ring-2 ring-[#FF9900]/25 shadow-[0_0_24px_rgba(255,153,0,0.22)]'
                : 'border-white/12 hover:border-white/25'
            }`}
          >
            <Search
              className="h-4 w-4 shrink-0 text-[#94A3B8]"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              onChange={(e) => {
                const nextVal = e.target.value;
                setQuery(nextVal);
                if (!nextVal.trim() && activeStoreQuery) {
                  onApplyStoreSearch?.('');
                }
              }}
              placeholder={tUi(lang, 'search_placeholder')}
              aria-label={tUi(lang, 'search_placeholder')}
              className="h-8 w-full bg-transparent text-xs sm:text-sm text-[#F4F4F5] placeholder:text-[#71717A] focus:outline-none"
            />

            {query && (
              <button
                type="button"
                onClick={handleClearSearch}
                aria-label={isEn ? 'Clear search' : 'مسح البحث'}
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#94A3B8] hover:bg-white/10 hover:text-white"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}

            <button
              type="submit"
              className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-md bg-[#FF9900] px-3.5 text-xs font-extrabold text-[#090B10] transition-colors hover:bg-[#FBBF24]"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{isEn ? 'Search' : 'بحث'}</span>
            </button>
          </form>

          {showHintsDropdown && (
            <div
              role="listbox"
              aria-label={isEn ? 'Search hints' : 'تلميحات البحث'}
              className="absolute inset-x-0 top-full z-40 mt-1.5 overflow-hidden rounded-xl border border-white/15 bg-[#0E121D] shadow-[0_18px_42px_rgba(0,0,0,0.65)]"
            >
              <div className="border-b border-white/10 px-3 py-1.5 text-[11px] font-semibold text-[#94A3B8]">
                {isApparelDisambiguation
                  ? isEn
                    ? 'Choose clothing category to browse:'
                    : 'اختر تصنيف الملابس لعرض النتائج:'
                  : isEn
                    ? 'Quick hints — click to show matching products'
                    : 'تلميحات سريعة — اضغط لعرض كل المنتجات المطابقة'}
              </div>
              <div className="divide-y divide-white/5">
                {hints.map((hint) => (
                  <button
                    key={`${hint.query}-${hint.label}`}
                    type="button"
                    role="option"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => executeSearch(hint.query)}
                    className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-start text-xs sm:text-sm transition-colors hover:bg-[#192033]"
                  >
                    <span className="font-bold text-white">{hint.label}</span>
                    <span
                      dir="ltr"
                      className="shrink-0 rounded-md border border-white/10 bg-[#141A29] px-2 py-0.5 tabular-nums text-[11px] font-bold text-[#FBBF24]"
                    >
                      {isEn ? `${hint.count}` : `${hint.count} منتج`}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
