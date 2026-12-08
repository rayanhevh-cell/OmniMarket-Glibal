import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  LayoutGrid,
  Rows3,
  Search,
  Store,
  Ticket,
  X,
} from 'lucide-react';
import {
  isArabicLang,
  isRtlLang,
  matchesMainProductSearch,
  type GameCoverSearchMeta,
  type StoreCurrency,
  type StoreLang,
  type TranslatedProductCopy,
} from '../data/i18n';
import type { Product, ProductCategory } from '../data/products';
import { ProductCard } from './ProductCard';
import {
  TEMU_APP_DOWNLOAD_URL,
  TEMU_COUPON_CODE,
  TEMU_COUPON_LINK_URL,
  TEMU_PORTAL_URL,
  TemuBrandLogo,
} from './StorePlatformsSection';

interface TemuShowcaseViewProps {
  lang: StoreLang;
  currency?: StoreCurrency;
  liveFxRates?: Record<string, number>;
  translatedCatalog?: Record<string, TranslatedProductCopy>;
  gameCoverMeta?: Record<string, GameCoverSearchMeta>;
  products: Product[];
  savedIds: string[];
  onToggleSave: (id: string) => void;
  onQuickView: (product: Product) => void;
  compareIds?: string[];
  onToggleCompare?: (id: string) => void;
  ambientLights?: boolean;
  onSwitchToMainStore: () => void;
  onSwitchToStoresDirectory?: () => void;
}

const CATEGORY_LABELS: Record<ProductCategory, { ar: string; en: string }> = {
  electronics: { ar: 'إلكترونيات وأغطية', en: 'Electronics & Cases' },
  apparel: { ar: 'ملابس وأزياء', en: 'Apparel & Fashion' },
  lifestyle: { ar: 'لايف ستايل وعناية', en: 'Lifestyle & Care' },
  home: { ar: 'المنزل والمطبخ', en: 'Home & Living' },
  tools: { ar: 'أدوات ومعدات', en: 'Tools & Gear' },
  crafts: { ar: 'حرف وإكسسوارات', en: 'Crafts & Goods' },
  ai: { ar: 'تقنيات ذكية', en: 'Smart Tech' },
};

export function TemuShowcaseView({
  lang,
  currency,
  liveFxRates,
  translatedCatalog,
  gameCoverMeta,
  products,
  savedIds,
  onToggleSave,
  onQuickView,
  compareIds = [],
  onToggleCompare,
  ambientLights = true,
  onSwitchToMainStore,
  onSwitchToStoresDirectory,
}: TemuShowcaseViewProps) {
  const isEn = !isArabicLang(lang);
  const isRtl = isRtlLang(lang);

  const stripRef = useRef<HTMLDivElement | null>(null);
  const [temuQuery, setTemuQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'all'>('all');
  const [isGridExpanded, setIsGridExpanded] = useState(false);
  const [copiedCoupon, setCopiedCoupon] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyCoupon = () => {
    try {
      if (navigator.clipboard?.writeText) {
        void navigator.clipboard.writeText(TEMU_COUPON_CODE);
      } else {
        const helper = document.createElement('textarea');
        helper.value = TEMU_COUPON_CODE;
        helper.setAttribute('readonly', '');
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        document.execCommand('copy');
        document.body.removeChild(helper);
      }
    } catch {
      // Ignore clipboard failure
    }
    setCopiedCoupon(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedCoupon(false);
    }, 2200);
  };

  const scrollStrip = (direction: 'prev' | 'next') => {
    const container = stripRef.current;
    if (!container) return;
    const distance = Math.max(260, Math.round(container.clientWidth * 0.72));
    const delta =
      direction === 'next' ? (isRtl ? -distance : distance) : isRtl ? distance : -distance;
    container.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const temuProducts = useMemo(
    () => products.filter((p) => p.affiliateUrl.toLowerCase().includes('temu')),
    [products],
  );

  const availableCategories = useMemo(() => {
    const present = new Set<ProductCategory>();
    temuProducts.forEach((item) => present.add(item.category));
    return Array.from(present);
  }, [temuProducts]);

  const filteredProducts = useMemo(() => {
    const q = temuQuery.trim();
    return temuProducts.filter((product) => {
      if (selectedCategory !== 'all' && product.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return matchesMainProductSearch(product, q, translatedCatalog, gameCoverMeta);
    });
  }, [temuProducts, selectedCategory, temuQuery, translatedCatalog, gameCoverMeta]);

  return (
    <div className="bg-[#06070B] text-[#F4F4F5]">
      {/* Band 1: Dedicated Temu Storefront Hero */}
      <section className="relative overflow-hidden border-b border-white/10 bg-[#06070B]">
        {ambientLights && (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 start-1/4 h-72 w-72 rounded-full bg-[#FB7701]/16 blur-[110px]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 end-1/4 h-72 w-72 rounded-full bg-[#F97316]/12 blur-[110px]"
            />
          </>
        )}

        <div className="relative z-10 mx-auto max-w-[1200px] px-3.5 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
          <div className="flex flex-col justify-center max-w-4xl">
              <div className="mb-3 flex flex-wrap items-center gap-2 text-xs sm:text-sm font-medium text-[#94A3B8]">
                <span className="font-semibold text-[#FB923C]">
                  {isEn ? 'Official Temu Storefront' : 'قسم متجر Temu المستقل'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {isEn
                    ? `${temuProducts.length} Curated Products`
                    : `${temuProducts.length} منتج مختار`}
                </span>
                <span aria-hidden="true">·</span>
                <span>{isEn ? 'Direct Store Links' : 'روابط تسوق مباشرة'}</span>
              </div>

              <div className="mb-3">
                <TemuBrandLogo />
              </div>

              <h1 className="font-display text-2xl font-extrabold leading-[1.28] text-[#F8FAFC] sm:text-4xl lg:text-[40px] [text-wrap:balance]">
                {isEn
                  ? 'Temu Products & Curated Value Deals in One Dedicated Store'
                  : 'منتجات Temu المختارة وعروض التسوق المباشرة في واجهة متكاملة'}
              </h1>

              <p className="mt-3 max-w-xl text-sm sm:text-base leading-relaxed text-[#CBD5E1]">
                {isEn
                  ? 'Explore handpicked accessories, tech covers, and daily essentials from Temu with instant preview, comparison tools, and direct portal access.'
                  : 'استعرض أحدث مختارات متجر Temu من الإكسسوارات والمنتجات الذكية مع معاينة فورية للتفاصيل ومحرك بحث مستقل وروابط شراء مباشرة.'}
              </p>

              <div className="mt-5 sm:mt-7 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3">
                <a
                  href="#temu-catalog"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#FB7701] px-5 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-[0_10px_28px_-6px_rgba(251,119,1,0.6)] transition-colors hover:bg-[#EA580C] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FB7701]"
                >
                  <span>{isEn ? 'Browse Added Products' : 'عرض منتجات Temu المضافة'}</span>
                  {isRtl ? (
                    <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                </a>

                <a
                  href="#temu-coupon"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#FB7701]/55 bg-[#221205] px-4 py-2.5 text-xs sm:text-sm font-extrabold text-[#FED7AA] transition-colors hover:border-[#FB7701] hover:bg-[#2E1807] hover:text-white whitespace-nowrap shrink-0"
                >
                  <Ticket className="h-4 w-4 text-[#FB923C] shrink-0" aria-hidden="true" />
                  <span>{isEn ? '30% OFF Temu Coupon' : 'كوبون خصم Temu'}</span>
                </a>

                {onSwitchToStoresDirectory && (
                  <button
                    type="button"
                    onClick={onSwitchToStoresDirectory}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#101420] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#E2E8F0] transition-colors hover:border-[#FB7701]/50 hover:text-white whitespace-nowrap shrink-0"
                  >
                    <Store className="h-4 w-4 text-[#FB923C] shrink-0" aria-hidden="true" />
                    <span>{isEn ? 'All Brand Stores' : 'كل تصنيفات المتاجر'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onSwitchToMainStore}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/12 bg-[#0D101A] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#94A3B8] transition-colors hover:border-white/25 hover:text-white whitespace-nowrap shrink-0"
                >
                  <span>{isEn ? 'Back to Main Store' : 'العودة إلى المتجر الرئيسي'}</span>
                </button>
              </div>
            </div>
        </div>
      </section>

      {/* Band 2: Searchable & Filterable Temu Product Strip */}
      <section
        id="temu-catalog"
        className="mx-auto max-w-[1200px] px-3.5 py-6 sm:px-6 sm:py-8 lg:px-8"
      >
        {/* Prominent Temu Coupon Card */}
        <div
          id="temu-coupon"
          className="mb-4 sm:mb-5 scroll-mt-20 overflow-hidden rounded-2xl border border-[#FB7701]/45 bg-gradient-to-r from-[#1E0F05] via-[#150B04] to-[#110C09] p-4 sm:p-5 shadow-[0_14px_34px_-16px_rgba(251,119,1,0.48)]"
        >
          <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#FDBA74]">
                <Ticket className="h-4 w-4 text-[#FB7701] shrink-0" aria-hidden="true" />
                <span className="rounded-md bg-[#FB7701] px-2.5 py-0.5 text-[11px] font-black text-white">
                  {isEn ? '30% OFF · COUPON' : 'خصم 30% · كوبون حصري'}
                </span>
                <span>{isEn ? 'Official Temu Coupon' : 'كوبون خصم Temu المباشر'}</span>
              </div>
              <h2 className="mt-1.5 font-display text-base sm:text-lg font-extrabold text-white">
                {isEn
                  ? 'Claim the Exclusive Temu Coupon or Copy the Discount Code'
                  : 'فعّل كوبون Temu المباشر الآن أو انسخ رمز الخصم عند الدفع'}
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-[#CBD5E1]">
                {isEn
                  ? 'Use the direct coupon link to unlock Temu savings and apply the code below in your cart.'
                  : 'اضغط على زر التفعيل لفتح الكوبون مباشرة في Temu، مع إمكانية نسخ الكود أدناه بضغطة واحدة.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 shrink-0">
              <span
                dir="ltr"
                className="inline-flex min-h-[42px] items-center rounded-xl border border-[#FB7701]/45 bg-[#07090E] px-3.5 py-1.5 font-mono text-xs sm:text-sm font-black tracking-wider text-[#FDBA74] select-all"
              >
                {TEMU_COUPON_CODE}
              </span>
              <button
                type="button"
                onClick={handleCopyCoupon}
                aria-label={
                  isEn
                    ? `Copy Temu coupon code ${TEMU_COUPON_CODE}`
                    : `نسخ كوبون خصم Temu ${TEMU_COUPON_CODE}`
                }
                className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-extrabold transition-colors whitespace-nowrap ${
                  copiedCoupon
                    ? 'border-[#34D399] bg-[#10B981] text-[#052E16]'
                    : 'border-[#FB7701]/50 bg-[#1B1006] text-[#FED7AA] hover:border-[#FB7701] hover:text-white'
                }`}
              >
                {copiedCoupon ? (
                  <>
                    <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{isEn ? 'Copied' : 'تم النسخ'}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{isEn ? 'Copy Code' : 'نسخ الكود'}</span>
                  </>
                )}
              </button>
              <a
                href={TEMU_COUPON_LINK_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleCopyCoupon}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#FB7701] px-4 py-2 text-xs sm:text-sm font-extrabold text-white shadow-[0_10px_24px_-6px_rgba(251,119,1,0.65)] transition-colors hover:bg-[#EA580C] whitespace-nowrap"
              >
                <Ticket className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{isEn ? 'Claim Coupon Now' : 'تفعيل الكوبون الآن'}</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        <div className="mb-4 sm:mb-5 flex flex-col gap-3.5 rounded-2xl border border-[#FB7701]/25 bg-[#0D0F17] p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-lg sm:text-2xl font-extrabold text-white">
                {isEn ? 'Temu Product Catalog' : 'كتالوج منتجات Temu'}
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-[#94A3B8] tabular-nums">
                {isEn
                  ? `Showing ${filteredProducts.length} of ${temuProducts.length} Temu picks`
                  : `يعرض ${filteredProducts.length} من أصل ${temuProducts.length} منتج في قسم Temu`}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 w-full sm:w-auto">
              <div className="relative min-w-0 flex-1 sm:w-72">
                <Search
                  className={`pointer-events-none absolute top-1/2 ${
                    isRtl ? 'right-3.5' : 'left-3.5'
                  } h-4 w-4 -translate-y-1/2 text-[#FB923C]`}
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={temuQuery}
                  onChange={(e) => setTemuQuery(e.target.value)}
                  placeholder={
                    isEn
                      ? 'Search Temu products (e.g. Tab A11, Case)...'
                      : 'ابحث في منتجات Temu (مثال: تابلت، غطاء)...'
                  }
                  aria-label={isEn ? 'Search Temu catalog' : 'ابحث في كتالوج Temu'}
                  className={`h-11 w-full rounded-xl border border-[#FB7701]/35 bg-[#07090F] ${
                    isRtl ? 'pr-10 pl-9' : 'pl-10 pr-9'
                  } text-xs sm:text-sm text-white placeholder:text-[#64748B] transition-colors focus:border-[#FB7701] focus:outline-none`}
                />
                {temuQuery && (
                  <button
                    type="button"
                    onClick={() => setTemuQuery('')}
                    aria-label={isEn ? 'Clear search' : 'مسح البحث'}
                    className={`absolute top-1/2 ${
                      isRtl ? 'left-2.5' : 'right-2.5'
                    } -translate-y-1/2 rounded-md p-1 text-[#94A3B8] hover:text-white`}
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              {filteredProducts.length > 3 && (
                <button
                  type="button"
                  onClick={() => setIsGridExpanded((prev) => !prev)}
                  className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-[#FB7701]/35 bg-[#1B1006] px-3.5 text-xs font-bold text-[#FED7AA] transition-colors hover:border-[#FB7701] hover:text-white whitespace-nowrap shrink-0"
                >
                  {isGridExpanded ? (
                    <>
                      <Rows3 className="h-4 w-4" aria-hidden="true" />
                      <span>{isEn ? 'Horizontal Strip' : 'شريط أفقي'}</span>
                    </>
                  ) : (
                    <>
                      <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                      <span>{isEn ? 'View All' : 'عرض الكل'}</span>
                    </>
                  )}
                </button>
              )}

              {!isGridExpanded && filteredProducts.length > 1 && (
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => scrollStrip('prev')}
                    aria-label={isEn ? 'Scroll Temu strip backward' : 'التمرير لليمين في شريط Temu'}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#FB7701]/35 bg-[#150D06] text-[#FDBA74] transition-colors hover:border-[#FB7701] hover:text-white"
                  >
                    {isRtl ? (
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollStrip('next')}
                    aria-label={isEn ? 'Scroll Temu strip forward' : 'التمرير لليسار في شريط Temu'}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#FB7701]/35 bg-[#150D06] text-[#FDBA74] transition-colors hover:border-[#FB7701] hover:text-white"
                  >
                    {isRtl ? (
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>

          {availableCategories.length > 1 && (
            <div className="flex flex-wrap items-center gap-1.5 border-t border-white/10 pt-3">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`min-h-[36px] rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                  selectedCategory === 'all'
                    ? 'bg-[#FB7701] text-white'
                    : 'border border-white/10 bg-[#121622] text-[#CBD5E1] hover:border-[#FB7701]/45 hover:text-white'
                }`}
              >
                {isEn ? `All (${temuProducts.length})` : `الكل (${temuProducts.length})`}
              </button>
              {availableCategories.map((cat) => {
                const count = temuProducts.filter((p) => p.category === cat).length;
                const label = isEn ? CATEGORY_LABELS[cat].en : CATEGORY_LABELS[cat].ar;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`min-h-[36px] rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                      selectedCategory === cat
                        ? 'bg-[#FB7701] text-white'
                        : 'border border-white/10 bg-[#121622] text-[#CBD5E1] hover:border-[#FB7701]/45 hover:text-white'
                    }`}
                  >
                    {label} ({count})
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#0D1019] px-6 py-12 text-center">
            <p className="text-sm font-semibold text-[#CBD5E1]">
              {temuProducts.length === 0
                ? isEn
                  ? 'No Temu products added yet. Explore the official Temu store directly below.'
                  : 'لا توجد منتجات مضافة في قسم Temu حالياً، يمكنك تصفح متجر Temu الرسمي مباشرة.'
                : isEn
                  ? `No Temu products matched "${temuQuery}".`
                  : `لم يتم العثور على منتجات مطابقة في Temu لـ "${temuQuery}".`}
            </p>
            {temuQuery && (
              <button
                type="button"
                onClick={() => {
                  setTemuQuery('');
                  setSelectedCategory('all');
                }}
                className="mt-4 inline-flex min-h-[40px] items-center rounded-lg bg-[#FB7701] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#EA580C]"
              >
                {isEn ? 'Reset Filter' : 'عرض جميع منتجات Temu'}
              </button>
            )}
          </div>
        ) : (
          <div className="rounded-2xl border border-[#FB7701]/30 bg-gradient-to-br from-[#140A04] via-[#0B0D14] to-[#08090F] p-3 sm:p-5 shadow-[0_18px_48px_-20px_rgba(251,119,1,0.35)]">
            <div
              ref={stripRef}
              className={
                isGridExpanded
                  ? 'grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4'
                  : 'flex flex-row gap-3 sm:gap-5 overflow-x-auto px-1 pt-1 pb-3 snap-x snap-mandatory custom-scrollbar'
              }
            >
              {filteredProducts.map((product) => (
                <div
                  key={product.id}
                  className={`${
                    isGridExpanded
                      ? ''
                      : 'w-[222px] sm:w-[280px] shrink-0 snap-start'
                  } flex rounded-2xl p-[1.5px] bg-gradient-to-b from-[#FB7701]/55 via-[#F97316]/25 to-white/10 [&>article]:w-full [&>article]:border-transparent [&>article]:rounded-[14px]`}
                >
                  <ProductCard
                    lang={lang}
                    currency={currency}
                    liveFxRates={liveFxRates}
                    translatedCatalog={translatedCatalog}
                    product={product}
                    isSaved={savedIds.includes(product.id)}
                    onToggleSave={onToggleSave}
                    onQuickView={onQuickView}
                    isCompared={compareIds.includes(product.id)}
                    onToggleCompare={onToggleCompare}
                    compactMobile
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Band 3: Direct Temu Storefront Space & Expansion Band */}
        <div className="mt-5 rounded-2xl border border-[#FB7701]/30 bg-gradient-to-r from-[#170E06] via-[#0F111A] to-[#130C06] p-4 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#FB923C]">
                <span>{isEn ? 'Temu Direct Gateway' : 'بوابة منتجات Temu'}</span>
                <span aria-hidden="true">·</span>
                <span>{isEn ? 'Continuously Updated' : 'مساحة متجددة للإضافات القادمة'}</span>
              </div>
              <h3 className="mt-1.5 font-display text-base sm:text-xl font-extrabold text-white">
                {isEn
                  ? 'Looking for more deals from Temu?'
                  : 'اكتشف المزيد من عروض ومنتجات Temu المتجددة'}
              </h3>
              <p className="mt-1 max-w-2xl text-xs sm:text-sm text-[#CBD5E1]">
                {isEn
                  ? 'Every new Temu product link added to your store appears here automatically inside this dedicated showcase and inside Brand Stores.'
                  : 'يتم تحديث هذا القسم تلقائياً بكل منتج جديد من Temu مع دعم المقارنة والمفضلة، كما يمكنك فتح متجر Temu مباشرة لاستكشاف آلاف العروض الإضافية.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <a
                href={TEMU_APP_DOWNLOAD_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl border border-[#FB7701]/55 bg-[#221205] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#FED7AA] transition-colors hover:border-[#FB7701] hover:bg-[#2E1807] hover:text-white whitespace-nowrap"
              >
                <Download className="h-4 w-4 text-[#FB923C] shrink-0" aria-hidden="true" />
                <span>{isEn ? 'Download Temu App' : 'تحميل تطبيق Temu'}</span>
              </a>
              <a
                href={TEMU_PORTAL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#FB7701] px-5 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-[0_10px_24px_-6px_rgba(251,119,1,0.55)] transition-colors hover:bg-[#EA580C] whitespace-nowrap"
              >
                <span>{isEn ? 'Open Temu Marketplace' : 'فتح متجر Temu الآن'}</span>
                <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
