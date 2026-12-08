import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Coins,
  Globe,
  Heart,
  Menu,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  countryCodeToFlag,
  formatExchangeRateSummary,
  getCountryDisplayName,
  getCurrencyOption,
  getLanguageOption,
  isArabicLang,
  isRtlLang,
  resolveLangForCountryCode,
  tUi,
  WORLD_CURRENCIES,
  WORLD_LANGUAGES,
  type GameCoverSearchMeta,
  type StoreCurrency,
  type StoreLang,
  type TranslatedProductCopy,
  type UnifiedSearchIndex,
} from '../data/i18n';
import type { FragranceItem, NoonProductItem } from '../data/noonShowcase';
import type { Product } from '../data/products';
import { GlobalSearchBar } from './GlobalSearchBar';

interface NavbarProps {
  lang: StoreLang;
  visitorCountry?: string;
  onToggleLang?: () => void;
  onSelectLang: (langCode: string) => void;
  onSelectRegion?: (countryCode: string) => void;
  onResetAutoRegion?: () => void;
  currency: StoreCurrency;
  onSelectCurrency: (currencyCode: string) => void;
  liveFxRates?: Record<string, number>;
  translatedCatalog?: Record<string, TranslatedProductCopy>;
  gameCoverMeta?: Record<string, GameCoverSearchMeta>;
  unifiedSearchIndex?: UnifiedSearchIndex;
  ambientLights: boolean;
  onToggleAmbientLights: () => void;
  savedCount: number;
  hasLocalProducts: boolean;
  activeView: 'main' | 'noon' | 'temu' | 'play' | 'stores';
  onSelectView: (view: 'main' | 'noon' | 'temu' | 'play' | 'stores') => void;
  onOpenSaved: () => void;
  onOpenContact: () => void;
  onOpenPrivacy: () => void;
  mainProducts: Product[];
  fragrances: FragranceItem[];
  noonProducts: NoonProductItem[];
  activeStoreQuery?: string;
  onQuickViewMainProduct: (product: Product) => void;
  onNavigateNoonSection: (anchor: 'signature-perfumes' | 'noon-products') => void;
  onNavigateSearchTarget?: (view: 'main' | 'noon' | 'play', anchor?: string) => void;
  onApplyStoreSearch?: (query: string) => void;
}

const POPULAR_CURRENCY_CODES = ['DZD', 'EGP', 'IQD', 'SAR', 'AED', 'USD', 'EUR', 'GBP'] as const;

const QUICK_REGIONS = [
  { country: 'EG', labelAr: 'مصر', labelEn: 'Egypt', curr: 'EGP' },
  { country: 'IQ', labelAr: 'العراق', labelEn: 'Iraq', curr: 'IQD' },
  { country: 'SA', labelAr: 'السعودية', labelEn: 'KSA', curr: 'SAR' },
  { country: 'AE', labelAr: 'الإمارات', labelEn: 'UAE', curr: 'AED' },
  { country: 'DZ', labelAr: 'الجزائر', labelEn: 'Algeria', curr: 'DZD' },
  { country: 'US', labelAr: 'أمريكا', labelEn: 'USA', curr: 'USD' },
  { country: 'FR', labelAr: 'فرنسا', labelEn: 'France', curr: 'EUR' },
] as const;

export function Navbar({
  lang,
  visitorCountry = 'DZ',
  onSelectLang,
  onSelectRegion,
  onResetAutoRegion,
  currency,
  onSelectCurrency,
  liveFxRates,
  translatedCatalog,
  gameCoverMeta,
  unifiedSearchIndex,
  ambientLights,
  onToggleAmbientLights,
  savedCount,
  hasLocalProducts,
  activeView,
  onSelectView,
  onOpenSaved,
  onOpenContact,
  onOpenPrivacy,
  mainProducts,
  fragrances,
  noonProducts,
  activeStoreQuery,
  onQuickViewMainProduct,
  onNavigateNoonSection,
  onNavigateSearchTarget,
  onApplyStoreSearch,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langPickerOpen, setLangPickerOpen] = useState(false);
  const [currencyPickerOpen, setCurrencyPickerOpen] = useState(false);
  const [langQuery, setLangQuery] = useState('');
  const [currQuery, setCurrQuery] = useState('');

  const langDropdownRef = useRef<HTMLDivElement | null>(null);
  const currDropdownRef = useRef<HTMLDivElement | null>(null);

  const isAr = isArabicLang(lang);
  const isEn = !isAr;
  const isRtl = isRtlLang(lang);

  const activeLangMeta = useMemo(() => getLanguageOption(lang), [lang]);
  const activeCurrencyMeta = useMemo(() => getCurrencyOption(currency), [currency]);
  const activeRegionFlag = useMemo(() => {
    const regionLang = resolveLangForCountryCode(visitorCountry);
    return lang === regionLang ? countryCodeToFlag(visitorCountry) : activeLangMeta.flag;
  }, [lang, visitorCountry, activeLangMeta.flag]);
  const activeCountryName = useMemo(
    () => getCountryDisplayName(visitorCountry, lang),
    [visitorCountry, lang],
  );

  useEffect(() => {
    if (!langPickerOpen && !currencyPickerOpen) return;

    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        langPickerOpen &&
        langDropdownRef.current &&
        !langDropdownRef.current.contains(target)
      ) {
        setLangPickerOpen(false);
      }
      if (
        currencyPickerOpen &&
        currDropdownRef.current &&
        !currDropdownRef.current.contains(target)
      ) {
        setCurrencyPickerOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLangPickerOpen(false);
        setCurrencyPickerOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [langPickerOpen, currencyPickerOpen]);

  const filteredLanguages = useMemo(() => {
    const q = langQuery.trim().toLowerCase();
    if (!q) return WORLD_LANGUAGES;
    return WORLD_LANGUAGES.filter(
      (item) =>
        item.code.toLowerCase().includes(q) ||
        item.nativeName.toLowerCase().includes(q) ||
        item.nameEn.toLowerCase().includes(q) ||
        item.nameAr.toLowerCase().includes(q) ||
        item.defaultCurrency.toLowerCase().includes(q),
    );
  }, [langQuery]);

  const filteredCurrencies = useMemo(() => {
    const q = currQuery.trim().toLowerCase();
    if (!q) return WORLD_CURRENCIES;
    return WORLD_CURRENCIES.filter(
      (item) =>
        item.code.toLowerCase().includes(q) ||
        item.nameEn.toLowerCase().includes(q) ||
        item.nameAr.toLowerCase().includes(q) ||
        item.symbol.toLowerCase().includes(q),
    );
  }, [currQuery]);

  const navigateMain = () => {
    onSelectView('main');
    setMobileMenuOpen(false);
  };

  const navigateNoon = () => {
    onSelectView('noon');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateTemu = () => {
    onSelectView('temu');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigatePlay = () => {
    onSelectView('play');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateStores = () => {
    onSelectView('stores');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <header className="sticky top-0 z-30 relative bg-[#07090F]/94 backdrop-blur-md border-b border-white/10">
        {ambientLights && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#FF9900]/45 to-transparent"
          />
        )}

        <div className="mx-auto flex h-[52px] sm:h-16 max-w-[1200px] items-center justify-between gap-1.5 sm:gap-4 px-2.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={
              mobileMenuOpen
                ? isEn
                  ? 'Close menu'
                  : 'إغلاق القائمة'
                : isEn
                  ? 'Open menu'
                  : 'فتح القائمة'
            }
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 bg-[#101420] text-[#F4F4F5] hover:border-[#FF9900]/50 md:hidden shrink-0"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <a
            href="#top"
            dir="ltr"
            onClick={navigateMain}
            className="font-display text-[13px] sm:text-xl font-extrabold tracking-tight text-white whitespace-nowrap truncate focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF9900]"
          >
            OmniMarket{' '}
            <span className="bg-gradient-to-r from-[#FF9900] to-[#FDE047] bg-clip-text text-transparent">
              Global
            </span>
          </a>
        </div>

        <nav
          aria-label={isEn ? 'Main navigation' : 'التنقل الرئيسي'}
          className="hidden md:flex items-center gap-3 lg:gap-5 text-sm font-medium text-[#A1A1AA]"
        >
          <a
            href="#top"
            onClick={navigateMain}
            className={`whitespace-nowrap shrink-0 py-1 hover:text-white hover:underline underline-offset-8 decoration-[#FF9900] decoration-2 transition-colors ${
              activeView === 'main' ? 'text-white font-semibold' : ''
            }`}
          >
            {tUi(lang, 'nav_home')}
          </a>
          <a
            href="#imported-market"
            onClick={navigateMain}
            className="whitespace-nowrap shrink-0 py-1 hover:text-white hover:underline underline-offset-8 decoration-[#FF9900] decoration-2 transition-colors"
          >
            {tUi(lang, 'nav_imported')}
          </a>
          <a
            href="#brand-stores"
            onClick={(e) => {
              e.preventDefault();
              navigateStores();
            }}
            className={`whitespace-nowrap shrink-0 py-1 hover:text-[#FED7AA] hover:underline underline-offset-8 decoration-[#FF5A2A] decoration-2 transition-colors ${
              activeView === 'stores'
                ? 'text-[#FED7AA] underline underline-offset-8 decoration-[#FF5A2A] decoration-2 font-semibold'
                : 'text-[#FDBA74]'
            }`}
          >
            {tUi(lang, 'nav_stores')}
          </a>
          {hasLocalProducts && (
            <a
              href="#local-market"
              onClick={navigateMain}
              className="whitespace-nowrap shrink-0 py-1 hover:text-white hover:underline underline-offset-8 decoration-[#FF9900] decoration-2 transition-colors"
            >
              {tUi(lang, 'nav_local')}
            </a>
          )}
          <a
            href="#signature-perfumes"
            onClick={(e) => {
              e.preventDefault();
              navigateNoon();
            }}
            className={`whitespace-nowrap shrink-0 py-1 hover:text-[#FEF08A] hover:underline underline-offset-8 decoration-[#FACC15] decoration-2 transition-colors ${
              activeView === 'noon'
                ? 'text-[#FEEE00] underline underline-offset-8 decoration-[#FACC15] decoration-2 font-semibold'
                : 'text-[#FACC15]'
            }`}
          >
            {tUi(lang, 'nav_perfumes_noon')}
          </a>
          <a
            href="#temu-products"
            onClick={(e) => {
              e.preventDefault();
              navigateTemu();
            }}
            className={`whitespace-nowrap shrink-0 py-1 hover:text-[#FED7AA] hover:underline underline-offset-8 decoration-[#FB7701] decoration-2 transition-colors ${
              activeView === 'temu'
                ? 'text-[#FED7AA] underline underline-offset-8 decoration-[#FB7701] decoration-2 font-semibold'
                : 'text-[#FB923C]'
            }`}
          >
            {tUi(lang, 'nav_temu')}
          </a>
          <a
            href="#games-section"
            onClick={(e) => {
              e.preventDefault();
              navigatePlay();
            }}
            className={`whitespace-nowrap shrink-0 py-1 hover:text-[#67E8F9] hover:underline underline-offset-8 decoration-[#22D3EE] decoration-2 transition-colors ${
              activeView === 'play'
                ? 'text-[#67E8F9] underline underline-offset-8 decoration-[#22D3EE] decoration-2 font-semibold'
                : 'text-[#38BDF8]'
            }`}
          >
            {tUi(lang, 'nav_games')}
          </a>
          <a
            href="#departments"
            onClick={navigateMain}
            className="whitespace-nowrap shrink-0 py-1 hover:text-white hover:underline underline-offset-8 decoration-[#FF9900] decoration-2 transition-colors"
          >
            {tUi(lang, 'nav_departments')}
          </a>
          <button
            type="button"
            onClick={onOpenContact}
            className="whitespace-nowrap shrink-0 py-1 hover:text-white hover:underline underline-offset-8 decoration-[#FF9900] decoration-2 transition-colors"
          >
            {tUi(lang, 'nav_contact')}
          </button>
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleAmbientLights}
            aria-pressed={ambientLights}
            title={
              ambientLights
                ? isEn
                  ? 'Ambient store lights: ON'
                  : 'أضواء المتجر التفاعلية: مفعّلة'
                : isEn
                  ? 'Ambient store lights: OFF'
                  : 'أضواء المتجر التفاعلية: مطفأة'
            }
            aria-label={
              ambientLights
                ? isEn
                  ? 'Turn off ambient store lights'
                  : 'إطفاء أضواء المتجر'
                : isEn
                  ? 'Turn on ambient store lights'
                  : 'تشغيل أضواء المتجر'
            }
            className={`hidden sm:inline-flex h-[38px] w-[38px] items-center justify-center rounded-lg border transition-all shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9900] ${
              ambientLights
                ? 'border-[#FF9900]/50 bg-[#1B1205] text-[#FBBF24] shadow-[0_0_16px_rgba(255,153,0,0.28)] hover:border-[#FBBF24]'
                : 'border-white/12 bg-[#101420] text-[#71717A] hover:border-white/25 hover:text-[#CBD5E1]'
            }`}
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </button>

          {/* World Languages Searchable Picker */}
          <div ref={langDropdownRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setLangPickerOpen((prev) => !prev);
                setCurrencyPickerOpen(false);
              }}
              aria-expanded={langPickerOpen}
              aria-label={tUi(lang, 'lang_picker_title')}
              className={`inline-flex min-h-[36px] sm:min-h-[38px] items-center gap-1.5 rounded-lg border px-2 sm:px-2.5 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9900] ${
                langPickerOpen
                  ? 'border-[#FF9900] bg-[#181E2E] text-white'
                  : 'border-white/12 bg-[#101420] text-[#F4F4F5] hover:border-[#FF9900]/60 hover:bg-[#171C2B]'
              }`}
            >
              <Globe className="h-3.5 w-3.5 text-[#FF9900] shrink-0" aria-hidden="true" />
              <span className="leading-none">{activeRegionFlag}</span>
              <span dir="ltr" className="hidden sm:inline max-w-[82px] truncate">
                {activeLangMeta.nativeName}
              </span>
              <span dir="ltr" className="sm:hidden uppercase">
                {activeLangMeta.code}
              </span>
              <ChevronDown
                className={`h-3 w-3 text-[#94A3B8] transition-transform ${
                  langPickerOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {langPickerOpen && (
              <div
                className={`fixed sm:absolute top-[54px] sm:top-full inset-x-2.5 sm:inset-x-auto sm:mt-2 ${
                  isRtl ? 'sm:left-0' : 'sm:right-0'
                } sm:w-80 max-h-[78dvh] z-50 rounded-xl border border-white/15 bg-[#0B0F19]/98 shadow-[0_24px_64px_rgba(0,0,0,0.88)] backdrop-blur-xl overflow-hidden flex flex-col`}
              >
                <div className="border-b border-white/10 bg-[#0F1524] p-3">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-extrabold text-white">
                      {tUi(lang, 'lang_picker_title')} ({WORLD_LANGUAGES.length})
                    </span>
                    <div className="flex items-center gap-1">
                      {onResetAutoRegion && (
                        <button
                          type="button"
                          onClick={() => {
                            onResetAutoRegion();
                            setLangPickerOpen(false);
                            setLangQuery('');
                          }}
                          className="rounded-md border border-[#22D3EE]/35 bg-[#082430] px-2 py-0.5 text-[10px] font-bold text-[#67E8F9] hover:border-[#22D3EE]"
                        >
                          {tUi(lang, 'auto_region_btn')}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setLangPickerOpen(false)}
                        aria-label={tUi(lang, 'close')}
                        className="rounded p-1 text-[#94A3B8] hover:bg-white/10 hover:text-white"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {/* Quick 1-click Country & Region Presets */}
                  <div className="mb-2">
                    <div className="mb-1 flex items-center justify-between text-[10px] font-semibold text-[#94A3B8]">
                      <span>{tUi(lang, 'region_presets_title')}</span>
                      <span className="text-[#FBBF24]">
                        {countryCodeToFlag(visitorCountry)} {activeCountryName}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {QUICK_REGIONS.map((reg) => {
                        const isActiveReg = visitorCountry === reg.country && currency === reg.curr;
                        return (
                          <button
                            key={reg.country}
                            type="button"
                            onClick={() => {
                              if (onSelectRegion) {
                                onSelectRegion(reg.country);
                              } else {
                                onSelectCurrency(reg.curr);
                              }
                              setLangPickerOpen(false);
                              setLangQuery('');
                            }}
                            className={`rounded-md border px-2 py-0.5 text-[10px] font-bold transition-colors ${
                              isActiveReg
                                ? 'border-[#FF9900] bg-[#1E1607] text-[#FDE68A]'
                                : 'border-white/10 bg-[#141A29] text-[#CBD5E1] hover:border-white/25 hover:text-white'
                            }`}
                          >
                            {countryCodeToFlag(reg.country)} {isAr ? reg.labelAr : reg.labelEn} · {reg.curr}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="relative">
                    <Search
                      className={`pointer-events-none absolute top-1/2 ${
                        isRtl ? 'right-2.5' : 'left-2.5'
                      } h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]`}
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={langQuery}
                      onChange={(e) => setLangQuery(e.target.value)}
                      placeholder={tUi(lang, 'search_language')}
                      className={`h-8 w-full rounded-lg border border-white/12 bg-[#141A29] ${
                        isRtl ? 'pr-8 pl-2.5' : 'pl-8 pr-2.5'
                      } text-xs text-white placeholder:text-[#64748B] focus:border-[#FF9900] focus:outline-none`}
                    />
                  </div>
                  <p className="mt-1.5 text-[10px] leading-snug text-[#94A3B8]">
                    {tUi(lang, 'auto_currency_hint')}
                  </p>
                </div>

                <div className="max-h-72 overflow-y-auto p-1.5 custom-scrollbar space-y-0.5">
                  {filteredLanguages.map((item) => {
                    const isSelected = item.code === activeLangMeta.code;
                    return (
                      <button
                        key={item.code}
                        type="button"
                        onClick={() => {
                          onSelectLang(item.code);
                          setLangPickerOpen(false);
                          setLangQuery('');
                        }}
                        className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-start text-xs transition-colors ${
                          isSelected
                            ? 'bg-[#1D1508] text-[#FDE68A] border border-[#FF9900]/45'
                            : 'text-[#E2E8F0] hover:bg-white/[0.06] border border-transparent'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-base leading-none shrink-0">{item.flag}</span>
                          <div className="min-w-0">
                            <div className="truncate font-bold">{item.nativeName}</div>
                            <div className="truncate text-[10px] text-[#94A3B8]">
                              {isAr ? item.nameAr : item.nameEn} · {item.code.toUpperCase()}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span
                            dir="ltr"
                            className="rounded border border-white/12 bg-[#131926] px-1.5 py-0.5 text-[10px] font-bold text-[#FBBF24]"
                          >
                            {item.defaultCurrency}
                          </span>
                          {isSelected && (
                            <Check className="h-3.5 w-3.5 text-[#34D399]" aria-hidden="true" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                  {filteredLanguages.length === 0 && (
                    <p className="py-6 text-center text-xs text-[#94A3B8]">
                      {isEn ? 'No matching language found' : 'لم يتم العثور على لغة مطابقة'}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* World Currencies Searchable Picker */}
          <div ref={currDropdownRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setCurrencyPickerOpen((prev) => !prev);
                setLangPickerOpen(false);
              }}
              aria-expanded={currencyPickerOpen}
              aria-label={tUi(lang, 'currency_picker_title')}
              className={`inline-flex min-h-[36px] sm:min-h-[38px] items-center gap-1 rounded-lg border px-2 sm:px-2.5 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22D3EE] ${
                currencyPickerOpen
                  ? 'border-[#22D3EE] bg-[#0B1C26] text-[#67E8F9]'
                  : 'border-white/12 bg-[#101420] text-[#E2E8F0] hover:border-[#22D3EE]/60 hover:bg-[#121D29]'
              }`}
            >
              <Coins className="h-3.5 w-3.5 text-[#22D3EE] shrink-0" aria-hidden="true" />
              <span dir="ltr" className="tabular-nums">
                {activeCurrencyMeta.code}
                {activeCurrencyMeta.symbol &&
                activeCurrencyMeta.symbol !== activeCurrencyMeta.code ? (
                  <span className="hidden sm:inline"> {activeCurrencyMeta.symbol}</span>
                ) : null}
              </span>
              <ChevronDown
                className={`h-3 w-3 text-[#94A3B8] transition-transform ${
                  currencyPickerOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {currencyPickerOpen && (
              <div
                className={`fixed sm:absolute top-[54px] sm:top-full inset-x-2.5 sm:inset-x-auto sm:mt-2 ${
                  isRtl ? 'sm:left-0' : 'sm:right-0'
                } sm:w-80 max-h-[78dvh] z-50 rounded-xl border border-white/15 bg-[#0B0F19]/98 shadow-[0_24px_64px_rgba(0,0,0,0.88)] backdrop-blur-xl overflow-hidden flex flex-col`}
              >
                <div className="border-b border-white/10 bg-[#0F1524] p-3">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-extrabold text-white">
                      {tUi(lang, 'currency_picker_title')} ({WORLD_CURRENCIES.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => setCurrencyPickerOpen(false)}
                      aria-label={tUi(lang, 'close')}
                      className="rounded p-1 text-[#94A3B8] hover:bg-white/10 hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  {/* Quick popular currencies */}
                  <div className="mb-2 flex flex-wrap gap-1">
                    {POPULAR_CURRENCY_CODES.map((code) => (
                      <button
                        key={code}
                        type="button"
                        dir="ltr"
                        onClick={() => {
                          onSelectCurrency(code);
                          setCurrencyPickerOpen(false);
                          setCurrQuery('');
                        }}
                        className={`rounded-md border px-2 py-0.5 text-[10px] font-bold transition-colors ${
                          activeCurrencyMeta.code === code
                            ? 'border-[#22D3EE] bg-[#082430] text-[#67E8F9]'
                            : 'border-white/10 bg-[#141A29] text-[#CBD5E1] hover:border-white/25 hover:text-white'
                        }`}
                      >
                        {code}
                      </button>
                    ))}
                  </div>

                  <div className="relative">
                    <Search
                      className={`pointer-events-none absolute top-1/2 ${
                        isRtl ? 'right-2.5' : 'left-2.5'
                      } h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]`}
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={currQuery}
                      onChange={(e) => setCurrQuery(e.target.value)}
                      placeholder={tUi(lang, 'search_currency')}
                      className={`h-8 w-full rounded-lg border border-white/12 bg-[#141A29] ${
                        isRtl ? 'pr-8 pl-2.5' : 'pl-8 pr-2.5'
                      } text-xs text-white placeholder:text-[#64748B] focus:border-[#22D3EE] focus:outline-none`}
                    />
                  </div>
                  <p dir="ltr" className="mt-1.5 text-[10px] font-semibold text-[#67E8F9] tabular-nums">
                    {formatExchangeRateSummary(activeCurrencyMeta.code, liveFxRates)}
                  </p>
                </div>

                <div className="max-h-72 overflow-y-auto p-1.5 custom-scrollbar space-y-0.5">
                  {filteredCurrencies.map((item) => {
                    const isSelected = item.code === activeCurrencyMeta.code;
                    return (
                      <button
                        key={item.code}
                        type="button"
                        onClick={() => {
                          onSelectCurrency(item.code);
                          setCurrencyPickerOpen(false);
                          setCurrQuery('');
                        }}
                        className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-start text-xs transition-colors ${
                          isSelected
                            ? 'bg-[#082430] text-[#67E8F9] border border-[#22D3EE]/45'
                            : 'text-[#E2E8F0] hover:bg-white/[0.06] border border-transparent'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="truncate font-bold">
                            <span dir="ltr" className="font-mono text-[#FBBF24] me-1.5">
                              {item.code}
                            </span>
                            <span>{isAr ? item.nameAr : item.nameEn}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span
                            dir="ltr"
                            className="rounded border border-white/12 bg-[#131926] px-1.5 py-0.5 text-[10px] font-bold text-[#E2E8F0]"
                          >
                            {item.symbol}
                          </span>
                          {isSelected && (
                            <Check className="h-3.5 w-3.5 text-[#34D399]" aria-hidden="true" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                  {filteredCurrencies.length === 0 && (
                    <p className="py-6 text-center text-xs text-[#94A3B8]">
                      {isEn ? 'No matching currency found' : 'لم يتم العثور على عملة مطابقة'}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenSaved}
            className="inline-flex min-h-[36px] sm:min-h-[38px] items-center gap-1.5 rounded-lg border border-[#FF9900]/40 bg-[#161925] px-2.5 sm:px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-white transition-all hover:border-[#FF9900] hover:bg-[#1E2232] hover:shadow-[0_0_18px_rgba(255,153,0,0.2)] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9900]"
          >
            <Heart className="h-4 w-4 text-[#FF9900]" aria-hidden="true" />
            <span className="hidden lg:inline">{tUi(lang, 'nav_saved')}</span>
            <span
              className="tabular-nums text-[#FBBF24]"
              aria-label={
                isEn ? `${savedCount} saved items` : `عدد العناصر المحفوظة ${savedCount}`
              }
            >
              ({savedCount})
            </span>
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label={isEn ? 'Mobile navigation' : 'قائمة الهاتف'}
          className="border-t border-white/10 bg-[#0A0D16] px-4 py-3 md:hidden"
        >
          <div className="grid grid-cols-2 gap-2 text-xs font-semibold text-[#E2E8F0]">
            <a
              href="#top"
              onClick={navigateMain}
              className="rounded-lg border border-white/10 bg-[#111522] px-3 py-2.5 text-center hover:border-[#FF9900]/45"
            >
              {tUi(lang, 'nav_home')}
            </a>
            <a
              href="#imported-market"
              onClick={navigateMain}
              className="rounded-lg border border-white/10 bg-[#111522] px-3 py-2.5 text-center hover:border-[#FF9900]/45"
            >
              {tUi(lang, 'nav_imported')}
            </a>
            <a
              href="#brand-stores"
              onClick={(e) => {
                e.preventDefault();
                navigateStores();
              }}
              className="rounded-lg border border-[#FF5A2A]/45 bg-[#1B0B09] px-3 py-2.5 text-center text-[#FED7AA] hover:border-[#FF5A2A]"
            >
              {tUi(lang, 'nav_stores')} (4)
            </a>
            {hasLocalProducts && (
              <a
                href="#local-market"
                onClick={navigateMain}
                className="rounded-lg border border-white/10 bg-[#111522] px-3 py-2.5 text-center hover:border-[#34D399]/45"
              >
                {tUi(lang, 'nav_local')}
              </a>
            )}
            <a
              href="#signature-perfumes"
              onClick={(e) => {
                e.preventDefault();
                navigateNoon();
              }}
              className="rounded-lg border border-[#F59E0B]/35 bg-[#1B1205] text-[#FDE68A] px-3 py-2.5 text-center"
            >
              {tUi(lang, 'nav_perfumes_noon')}
            </a>
            <a
              href="#temu-products"
              onClick={(e) => {
                e.preventDefault();
                navigateTemu();
              }}
              className="rounded-lg border border-[#FB7701]/45 bg-[#1B1006] text-[#FED7AA] px-3 py-2.5 text-center font-bold"
            >
              {tUi(lang, 'nav_temu')}
            </a>
            <a
              href="#games-section"
              onClick={(e) => {
                e.preventDefault();
                navigatePlay();
              }}
              className="rounded-lg border border-[#22D3EE]/40 bg-[#081A24] text-[#67E8F9] px-3 py-2.5 text-center font-bold"
            >
              {tUi(lang, 'nav_games')}
            </a>
            <a
              href="#departments"
              onClick={navigateMain}
              className="rounded-lg border border-white/10 bg-[#111522] px-3 py-2.5 text-center"
            >
              {tUi(lang, 'nav_departments')}
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenContact();
              }}
              className="rounded-lg border border-white/10 bg-[#111522] px-3 py-2.5 text-center"
            >
              {tUi(lang, 'nav_contact')}
            </button>
            <button
              type="button"
              onClick={() => {
                onToggleAmbientLights();
              }}
              className="rounded-lg border border-white/10 bg-[#111522] px-3 py-2.5 text-center text-[#FBBF24]"
            >
              <span className="inline-flex items-center justify-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {ambientLights
                    ? isEn
                      ? 'Lights: ON'
                      : 'الأضواء: مفعّلة'
                    : isEn
                      ? 'Lights: OFF'
                      : 'الأضواء: مطفأة'}
                </span>
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenPrivacy();
              }}
              className="rounded-lg border border-white/10 bg-[#111522] px-3 py-2.5 text-center text-[#94A3B8]"
            >
              {tUi(lang, 'nav_privacy')}
            </button>
          </div>
        </nav>
      )}

      </header>

      <div className="relative z-20 md:sticky md:top-16 border-b border-white/10 bg-[#090B12]/95 backdrop-blur-md">
        <GlobalSearchBar
          lang={lang}
          currency={currency}
          liveFxRates={liveFxRates}
          translatedCatalog={translatedCatalog}
          gameCoverMeta={gameCoverMeta}
          sharedSearchIndex={unifiedSearchIndex}
          mainProducts={mainProducts}
          fragrances={fragrances}
          noonProducts={noonProducts}
          activeStoreQuery={activeStoreQuery}
          onQuickViewMainProduct={onQuickViewMainProduct}
          onNavigateNoonSection={onNavigateNoonSection}
          onNavigateSearchTarget={onNavigateSearchTarget}
          onApplyStoreSearch={onApplyStoreSearch}
        />
      </div>
    </>
  );
}
