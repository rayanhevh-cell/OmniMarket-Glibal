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
  Sparkles,
  Store,
  Ticket,
  X,
  Zap,
} from 'lucide-react';
import {
  formatNoonDiscount,
  formatNoonPrice,
  formatProductPrimaryPrice,
  getLocalizedFragranceFields,
  getLocalizedNoonProductFields,
  getLocalizedProductFields,
  isArabicLang,
  isRtlLang,
  matchesMainProductSearch,
  matchesNoonTextSearch,
  type GameCoverSearchMeta,
  type StoreCurrency,
  type StoreLang,
  type TranslatedProductCopy,
} from '../data/i18n';
import { ResilientImage } from './ResilientImage';
import {
  NOON_CASHBACK_COUPONS,
  NOON_PROMO_BANNER_IMAGE,
  type FragranceItem,
  type NoonProductItem,
} from '../data/noonShowcase';
import type { Product } from '../data/products';
import { ProductCard } from './ProductCard';

interface StorePlatformsSectionProps {
  lang: StoreLang;
  currency?: StoreCurrency;
  liveFxRates?: Record<string, number>;
  translatedCatalog?: Record<string, TranslatedProductCopy>;
  gameCoverMeta?: Record<string, GameCoverSearchMeta>;
  products: Product[];
  fragrances: FragranceItem[];
  noonProducts: NoonProductItem[];
  savedIds: string[];
  onToggleSave: (id: string) => void;
  onQuickView: (product: Product) => void;
  compareIds?: string[];
  onToggleCompare?: (id: string) => void;
  ambientLights?: boolean;
  onSwitchToMainStore?: () => void;
  onOpenTemuView?: () => void;
}

interface UnifiedNoonDisplayItem {
  id: string;
  kind: 'perfume' | 'product';
  title: string;
  subtitle: string;
  categoryLabel: string;
  affiliateUrl: string;
  imageUrl?: string;
  priceText?: string;
  originalPriceText?: string;
  discountText?: string;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  categoryAr: string;
  categoryEn: string;
  rawPrice?: string;
}

function AliExpressBrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="inline-flex items-center gap-2.5 shrink-0" dir="ltr">
      <span
        aria-hidden="true"
        className={`flex items-center justify-center rounded-xl bg-gradient-to-br from-[#FF4747] via-[#FF5A2A] to-[#FF8A00] text-white shadow-[0_6px_18px_-4px_rgba(255,71,71,0.55)] ring-1 ring-white/20 ${
          compact ? 'h-8 w-8 rounded-lg' : 'h-12 w-12'
        }`}
      >
        <svg
          viewBox="0 0 36 36"
          className={compact ? 'h-5 w-5' : 'h-7 w-7'}
          fill="none"
        >
          {/* Bag handle */}
          <path
            d="M13 13V10.5C13 7.7 15.2 5.5 18 5.5C20.8 5.5 23 7.7 23 10.5V13"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* Bag body */}
          <rect
            x="7"
            y="12.5"
            width="22"
            height="17"
            rx="4.5"
            fill="white"
            fillOpacity="0.18"
            stroke="currentColor"
            strokeWidth="2.2"
          />
          {/* Signature smile curve */}
          <path
            d="M12.5 20.5C14.2 23.2 21.8 23.2 23.5 20.5"
            stroke="#FFF7ED"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      </span>
      {!compact && (
        <div className="leading-none">
          <div className="font-display text-xl sm:text-2xl font-extrabold tracking-tight">
            <span className="text-[#FF6B4A]">Ali</span>
            <span className="text-white">Express</span>
          </div>
          <span className="mt-1 block text-[11px] font-medium text-[#FDA4AF]">
            Global Marketplace
          </span>
        </div>
      )}
    </div>
  );
}

function BanggoodBrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="inline-flex items-center gap-2.5 shrink-0" dir="ltr">
      <span
        aria-hidden="true"
        className={`flex items-center justify-center rounded-xl bg-gradient-to-br from-[#FF6E00] via-[#F97316] to-[#EA580C] text-white shadow-[0_6px_18px_-4px_rgba(255,110,0,0.55)] ring-1 ring-white/20 ${
          compact ? 'h-8 w-8 rounded-lg' : 'h-12 w-12'
        }`}
      >
        <svg
          viewBox="0 0 36 36"
          className={compact ? 'h-5 w-5' : 'h-7 w-7'}
          fill="none"
        >
          <path
            d="M10 9.5H20.5C23.5 9.5 25.5 11.2 25.5 13.7C25.5 15.4 24.4 16.8 22.8 17.4C24.9 18 26.2 19.6 26.2 21.8C26.2 24.7 23.9 26.5 20.5 26.5H10V9.5Z"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d="M10 17.6H21.2"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="27.5" cy="9" r="2.6" fill="#FEF08A" />
        </svg>
      </span>
      {!compact && (
        <div className="leading-none">
          <div className="font-display text-xl sm:text-2xl font-extrabold tracking-tight">
            <span className="text-[#FB923C]">Bang</span>
            <span className="text-white">good</span>
          </div>
          <span className="mt-1 block text-[11px] font-medium text-[#FDBA74]">
            Tech, Gaming &amp; Pro Tools
          </span>
        </div>
      )}
    </div>
  );
}

function NoonBrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="inline-flex items-center gap-2.5 shrink-0" dir="ltr">
      <span
        aria-hidden="true"
        className={`flex items-center justify-center rounded-full bg-gradient-to-br from-[#FEEE00] via-[#FACC15] to-[#EAB308] text-[#111827] shadow-[0_6px_18px_-4px_rgba(250,204,21,0.55)] ring-1 ring-white/30 ${
          compact ? 'h-8 w-8' : 'h-12 w-12'
        }`}
      >
        <svg
          viewBox="0 0 36 36"
          className={compact ? 'h-5 w-5' : 'h-7 w-7'}
          fill="none"
        >
          {/* Noon minimalist eclipse arc + n */}
          <path
            d="M11 23V16C11 12.1 14.1 9 18 9C21.9 9 25 12.1 25 16V23"
            stroke="#111827"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M10.5 25.5C13.5 28 22.5 28 25.5 25.5"
            stroke="#111827"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </svg>
      </span>
      {!compact && (
        <div className="leading-none">
          <div className="font-display text-xl sm:text-2xl font-extrabold tracking-tight">
            <span className="text-[#FEEE00]">noon</span>
            <span className="mx-1.5 text-white/35">·</span>
            <span className="text-white">نون</span>
          </div>
          <span className="mt-1 block text-[11px] font-medium text-[#FDE68A]">
            UAE &amp; KSA Curated Picks
          </span>
        </div>
      )}
    </div>
  );
}

export const TEMU_PORTAL_URL = 'https://temu.to/k/eb07mzks79q';
export const TEMU_APP_DOWNLOAD_URL = 'https://temu.to/k/ewo4rzbdlzd';
export const TEMU_COUPON_LINK_URL = 'https://temu.to/k/ewo4rzbdlzd';
export const TEMU_COUPON_CODE = 'rfb953233';

export function TemuBrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="inline-flex items-center gap-2.5 shrink-0" dir="ltr">
      <span
        aria-hidden="true"
        className={`flex flex-col items-center justify-center rounded-xl bg-gradient-to-br from-[#FB7701] via-[#F96302] to-[#EA580C] text-white shadow-[0_6px_18px_-4px_rgba(251,119,1,0.6)] ring-1 ring-white/25 ${
          compact ? 'h-8 w-8 rounded-lg' : 'h-12 w-12'
        }`}
      >
        <svg
          viewBox="0 0 36 36"
          className={compact ? 'h-5 w-5' : 'h-8 w-8'}
          fill="none"
        >
          {/* Four Temu signature mini category icons along top */}
          <circle cx="9.5" cy="10.5" r="2.2" fill="white" fillOpacity="0.95" />
          <rect x="14" y="8.4" width="4.4" height="4.2" rx="1.1" fill="white" fillOpacity="0.95" />
          <path d="M21 12.6L23 8.4L25 12.6H21Z" fill="white" fillOpacity="0.95" />
          <circle cx="27.5" cy="10.5" r="2.1" stroke="white" strokeWidth="1.5" />
          {/* Bold TEMU emblem wordmark */}
          <text
            x="18"
            y="25.5"
            textAnchor="middle"
            fill="white"
            fontSize="9.5"
            fontWeight="900"
            fontFamily="Arial, sans-serif"
            letterSpacing="0.8"
          >
            TEMU
          </text>
        </svg>
      </span>
      {!compact && (
        <div className="leading-none">
          <div className="font-display text-xl sm:text-2xl font-extrabold tracking-tight">
            <span className="text-[#FB7701]">TE</span>
            <span className="text-white">MU</span>
          </div>
          <span className="mt-1 block text-[11px] font-medium text-[#FDBA74]">
            Shop Like a Billionaire
          </span>
        </div>
      )}
    </div>
  );
}

export function StorePlatformsSection({
  lang,
  currency,
  liveFxRates,
  translatedCatalog,
  gameCoverMeta,
  products,
  fragrances,
  noonProducts,
  savedIds,
  onToggleSave,
  onQuickView,
  compareIds = [],
  onToggleCompare,
  ambientLights = true,
  onSwitchToMainStore,
  onOpenTemuView,
}: StorePlatformsSectionProps) {
  const isEn = !isArabicLang(lang);
  const isRtl = isRtlLang(lang);

  const [aliQuery, setAliQuery] = useState('');
  const [banggoodQuery, setBanggoodQuery] = useState('');
  const [noonQuery, setNoonQuery] = useState('');
  const [temuQuery, setTemuQuery] = useState('');

  const [aliExpanded, setAliExpanded] = useState(false);
  const [banggoodExpanded, setBanggoodExpanded] = useState(false);
  const [banggoodFlashOpen, setBanggoodFlashOpen] = useState(false);
  const [noonExpanded, setNoonExpanded] = useState(false);
  const [temuExpanded, setTemuExpanded] = useState(false);

  const [failedNoonImages, setFailedNoonImages] = useState<Record<string, boolean>>({});
  const [copiedNoonCode, setCopiedNoonCode] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyNoonCode = (code: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        void navigator.clipboard.writeText(code);
      } else {
        const helper = document.createElement('textarea');
        helper.value = code;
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
    setCopiedNoonCode(code);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedNoonCode(null);
      copyTimerRef.current = null;
    }, 2600);
  };

  const aliStripRef = useRef<HTMLDivElement | null>(null);
  const banggoodStripRef = useRef<HTMLDivElement | null>(null);
  const noonStripRef = useRef<HTMLDivElement | null>(null);
  const temuStripRef = useRef<HTMLDivElement | null>(null);

  const aliAll = useMemo(
    () =>
      products.filter((p) =>
        p.affiliateUrl.toLowerCase().includes('aliexpress'),
      ),
    [products],
  );

  const banggoodAll = useMemo(
    () =>
      products.filter((p) =>
        p.affiliateUrl.toLowerCase().includes('banggood'),
      ),
    [products],
  );

  const banggoodFlashDeals = useMemo(
    () => banggoodAll.filter((p) => p.isFlashDeal),
    [banggoodAll],
  );

  const temuAll = useMemo(
    () =>
      products.filter((p) =>
        p.affiliateUrl.toLowerCase().includes('temu'),
      ),
    [products],
  );

  const noonAll = useMemo<UnifiedNoonDisplayItem[]>(() => {
    const mappedMainNoon: UnifiedNoonDisplayItem[] = products
      .filter((p) => p.affiliateUrl.toLowerCase().includes('noon'))
      .map((item) => {
        const enCopy = getLocalizedProductFields(item, 'en');
        const localized = getLocalizedProductFields(item, lang, translatedCatalog);
        const priceDisplay = formatProductPrimaryPrice(item, lang, currency, liveFxRates);
        return {
          id: item.id,
          kind: 'product',
          title: localized.title,
          subtitle: localized.description,
          categoryLabel: localized.categoryLabel || (isEn ? 'Noon · Featured Pick' : 'نون · منتجات نون'),
          affiliateUrl: item.affiliateUrl,
          imageUrl: item.imageUrl,
          priceText: priceDisplay,
          titleAr: item.title,
          titleEn: enCopy.title,
          subtitleAr: item.description,
          subtitleEn: enCopy.description,
          categoryAr: item.categoryLabel,
          categoryEn: enCopy.categoryLabel,
          rawPrice: priceDisplay,
        };
      });

    const mappedPerfumes: UnifiedNoonDisplayItem[] = fragrances.map((item) => {
      const enCopy = getLocalizedFragranceFields(item, 'en');
      const localized = getLocalizedFragranceFields(item, lang);
      return {
        id: item.id,
        kind: 'perfume',
        title: localized.title,
        subtitle: localized.subtitle,
        categoryLabel: isEn ? 'Noon · Signature Perfumes' : 'نون · عطور مميزة',
        affiliateUrl: item.affiliateUrl,
        imageUrl: item.imageUrl,
        priceText: formatNoonPrice(item.priceLabel, lang, currency, liveFxRates),
        originalPriceText: formatNoonPrice(item.originalPriceLabel, lang, currency, liveFxRates),
        discountText: formatNoonDiscount(item.discountLabel, lang),
        titleAr: item.title,
        titleEn: enCopy.title,
        subtitleAr: item.subtitle,
        subtitleEn: enCopy.subtitle,
        categoryAr: 'نون عطور مميزة بارفان برفان عود',
        categoryEn: 'noon signature perfume fragrance',
        rawPrice: item.priceLabel,
      };
    });

    const mappedNoonProducts: UnifiedNoonDisplayItem[] = noonProducts.map(
      (item) => {
        const enCopy = getLocalizedNoonProductFields(item, 'en');
        const localized = getLocalizedNoonProductFields(item, lang);
        return {
          id: item.id,
          kind: 'product',
          title: localized.title,
          subtitle: localized.subtitle,
          categoryLabel: localized.categoryLabel,
          affiliateUrl: item.affiliateUrl,
          imageUrl: item.imageUrl,
          priceText: formatNoonPrice(item.priceLabel, lang, currency, liveFxRates),
          originalPriceText: formatNoonPrice(item.originalPriceLabel, lang, currency, liveFxRates),
          discountText: formatNoonDiscount(item.discountLabel, lang),
          titleAr: item.title,
          titleEn: enCopy.title,
          subtitleAr: item.subtitle,
          subtitleEn: enCopy.subtitle,
          categoryAr: item.categoryLabel,
          categoryEn: enCopy.categoryLabel,
          rawPrice: item.priceLabel,
        };
      },
    );

    return [...mappedMainNoon, ...mappedNoonProducts, ...mappedPerfumes];
  }, [products, fragrances, noonProducts, lang, isEn, currency, liveFxRates, translatedCatalog]);

  const aliFiltered = useMemo(() => {
    const q = aliQuery.trim();
    if (!q) return aliAll;
    return aliAll.filter((p) =>
      matchesMainProductSearch(p, q, translatedCatalog, gameCoverMeta),
    );
  }, [aliAll, aliQuery, translatedCatalog, gameCoverMeta]);

  const banggoodFiltered = useMemo(() => {
    const q = banggoodQuery.trim();
    if (!q) return banggoodAll;
    return banggoodAll.filter((p) =>
      matchesMainProductSearch(p, q, translatedCatalog, gameCoverMeta),
    );
  }, [banggoodAll, banggoodQuery, translatedCatalog, gameCoverMeta]);

  const noonFiltered = useMemo(() => {
    const q = noonQuery.trim();
    if (!q) return noonAll;
    return noonAll.filter((item) =>
      matchesNoonTextSearch(
        {
          titleAr: item.titleAr,
          titleEn: item.titleEn,
          subtitleAr: item.subtitleAr,
          subtitleEn: item.subtitleEn,
          categoryAr: item.categoryAr,
          categoryEn: item.categoryEn,
          priceText: `${item.priceText ?? ''} ${item.rawPrice ?? ''}`,
          extraKeywords: 'noon نون',
        },
        q,
      ),
    );
  }, [noonAll, noonQuery]);

  const temuFiltered = useMemo(() => {
    const q = temuQuery.trim();
    if (!q) return temuAll;
    return temuAll.filter((p) =>
      matchesMainProductSearch(p, q, translatedCatalog, gameCoverMeta),
    );
  }, [temuAll, temuQuery, translatedCatalog, gameCoverMeta]);

  const scrollContainer = (
    container: HTMLDivElement | null,
    direction: 'prev' | 'next',
  ) => {
    if (!container) return;
    const distance = 310;
    const delta =
      direction === 'next' ? (isRtl ? -distance : distance) : isRtl ? distance : -distance;
    container.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const totalStoresCount = aliAll.length + banggoodAll.length + noonAll.length + temuAll.length;

  return (
    <section
      id="brand-stores"
      aria-label={isEn ? 'Products by Partner Platform' : 'تصنيف المنتجات حسب المتجر'}
      className="bg-[#06070B] py-6 sm:py-12 scroll-mt-16 text-[#F4F4F5]"
    >
      <div className="mx-auto max-w-[1200px] space-y-6 sm:space-y-8 px-3 sm:px-6 lg:px-8">
        {/* Section Heading + Back to Main Store + 3 Quick Platform Anchors */}
        <div
          className={`relative overflow-hidden rounded-2xl border border-white/10 bg-[#0B0E17] p-4 sm:p-7 ${
            ambientLights ? 'shadow-[0_20px_50px_-24px_rgba(255,153,0,0.22)]' : ''
          }`}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 start-1/4 h-48 w-48 rounded-full bg-[#FF4747]/10 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 end-1/4 h-48 w-48 rounded-full bg-[#FACC15]/10 blur-3xl"
          />

          <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#94A3B8]">
                <Store className="h-3.5 w-3.5 text-[#FF9900]" aria-hidden="true" />
                <span>{isEn ? 'Dedicated Stores Page' : 'صفحة تصنيف المتاجر'}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums text-[#E2E8F0]">
                  {isEn
                    ? `${totalStoresCount} Total Products`
                    : `${totalStoresCount} منتج مصنّف`}
                </span>
              </div>
              <h1 className="mt-1.5 font-display text-2xl sm:text-3xl font-extrabold text-white [text-wrap:balance]">
                {isEn
                  ? 'Shop by Store: AliExpress, Banggood, Noon & Temu'
                  : 'تصنيف المنتجات حسب المتجر: AliExpress وBanggood وNoon وTemu'}
              </h1>
              <p className="mt-1.5 max-w-2xl text-xs sm:text-sm text-[#94A3B8]">
                {isEn
                  ? 'Browse all store products grouped under their official brand with a dedicated search engine inside each store category.'
                  : 'تصفح جميع منتوجات المتجر موزعة تحت اسم وشعار كل شركة مع محرك بحث خاص ومستقل داخل كل صنف.'}
              </p>

              {onSwitchToMainStore && (
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={onSwitchToMainStore}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/15 bg-[#131826] px-4 py-2 text-xs sm:text-sm font-semibold text-white transition-colors hover:border-[#FF9900]/60 hover:bg-[#1B2235]"
                  >
                    {isEn ? (
                      <ArrowLeft className="h-4 w-4 text-[#FF9900]" aria-hidden="true" />
                    ) : (
                      <ArrowRight className="h-4 w-4 text-[#FF9900]" aria-hidden="true" />
                    )}
                    <span>{isEn ? 'Back to Main Store' : 'العودة إلى المتجر الرئيسي'}</span>
                  </button>
                </div>
              )}
            </div>

            {/* Quick Interactive Platform Jump Cards */}
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center gap-1.5 sm:gap-2.5 shrink-0">
              <a
                href="#platform-aliexpress"
                className="flex flex-col sm:flex-row min-h-[44px] items-center justify-center gap-1 sm:gap-2 rounded-xl border border-[#FF4747]/40 bg-[#18090B] px-2 py-2 sm:px-3 text-[11px] sm:text-sm font-bold text-white transition-all hover:border-[#FF5A2A] hover:shadow-[0_0_20px_rgba(255,71,71,0.28)] whitespace-nowrap"
              >
                <AliExpressBrandLogo compact />
                <div className="flex items-center gap-1">
                  <span dir="ltr">AliExpress</span>
                  <span className="tabular-nums text-[#FF8A65]">({aliAll.length})</span>
                </div>
              </a>

              <a
                href="#platform-banggood"
                className="flex flex-col sm:flex-row min-h-[44px] items-center justify-center gap-1 sm:gap-2 rounded-xl border border-[#FF6E00]/40 bg-[#170E07] px-2 py-2 sm:px-3 text-[11px] sm:text-sm font-bold text-white transition-all hover:border-[#FB923C] hover:shadow-[0_0_20px_rgba(255,110,0,0.28)] whitespace-nowrap"
              >
                <BanggoodBrandLogo compact />
                <div className="flex items-center gap-1">
                  <span dir="ltr">Banggood</span>
                  <span className="tabular-nums text-[#FDBA74]">({banggoodAll.length})</span>
                </div>
              </a>

              <a
                href="#platform-noon"
                className="flex flex-col sm:flex-row min-h-[44px] items-center justify-center gap-1 sm:gap-2 rounded-xl border border-[#FACC15]/40 bg-[#171406] px-2 py-2 sm:px-3 text-[11px] sm:text-sm font-bold text-white transition-all hover:border-[#FEEE00] hover:shadow-[0_0_20px_rgba(250,204,21,0.28)] whitespace-nowrap"
              >
                <NoonBrandLogo compact />
                <div className="flex items-center gap-1">
                  <span dir="ltr">Noon</span>
                  <span className="tabular-nums text-[#FDE047]">({noonAll.length})</span>
                </div>
              </a>

              <a
                href="#platform-temu"
                className="flex flex-col sm:flex-row min-h-[44px] items-center justify-center gap-1 sm:gap-2 rounded-xl border border-[#FB7701]/45 bg-[#190D04] px-2 py-2 sm:px-3 text-[11px] sm:text-sm font-bold text-white transition-all hover:border-[#FB7701] hover:shadow-[0_0_20px_rgba(251,119,1,0.3)] whitespace-nowrap"
              >
                <TemuBrandLogo compact />
                <div className="flex items-center gap-1">
                  <span dir="ltr">Temu</span>
                  <span className="tabular-nums text-[#FDBA74]">({temuAll.length})</span>
                </div>
              </a>
            </div>
          </div>
        </div>

        {/* ============================================================
            1. ALIEXPRESS CATEGORY + DEDICATED SEARCH ENGINE
           ============================================================ */}
        <div
          id="platform-aliexpress"
          className="scroll-mt-20 rounded-[24px] p-[1.5px] bg-gradient-to-br from-[#FF4747]/55 via-[#FF7A00]/25 to-white/10 shadow-[0_20px_54px_-22px_rgba(255,71,71,0.32)]"
        >
          <div className="relative overflow-hidden rounded-[22px] bg-gradient-to-br from-[#14080A] via-[#0E0A0E] to-[#080A10] px-3.5 py-4 sm:px-7 sm:py-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 end-1/4 h-52 w-52 rounded-full bg-[#FF4747]/12 blur-3xl"
            />

            {/* Header + Dedicated Search Bar */}
            <div className="relative z-10 mb-4 sm:mb-6 flex flex-col gap-3 sm:gap-4 border-b border-[#FF4747]/20 pb-4 sm:pb-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                <AliExpressBrandLogo />
                <div className="hidden sm:block h-8 w-px bg-white/10" aria-hidden="true" />
                <div className="text-xs sm:text-sm text-[#CBD5E1]">
                  <span className="font-bold text-white">
                    {isEn ? 'AliExpress Collection' : 'قسم منتجات AliExpress'}
                  </span>
                  <span className="mx-2 text-white/30" aria-hidden="true">
                    ·
                  </span>
                  <span className="tabular-nums font-bold text-[#FF8A65]">
                    {aliQuery.trim()
                      ? isEn
                        ? `${aliFiltered.length} of ${aliAll.length} matches`
                        : `${aliFiltered.length} من ${aliAll.length} منتج`
                      : isEn
                        ? `${aliAll.length} products`
                        : `${aliAll.length} منتج`}
                  </span>
                </div>
              </div>

              {/* Dedicated Search Engine + Strip/Grid Controls */}
              <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 w-full lg:w-auto">
                <div className="relative min-w-0 flex-1 sm:w-72 lg:w-80">
                  <Search
                    className={`pointer-events-none absolute top-1/2 ${
                      isEn ? 'left-3.5' : 'right-3.5'
                    } h-4 w-4 -translate-y-1/2 text-[#FF8A65]`}
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={aliQuery}
                    onChange={(e) => setAliQuery(e.target.value)}
                    placeholder={
                      isEn
                        ? 'Search inside AliExpress (glasses, watches, jeans...)'
                        : 'ابحث في منتجات AliExpress (نظارات، ساعات، ملابس...)'
                    }
                    aria-label={isEn ? 'Search AliExpress products' : 'ابحث في منتجات AliExpress'}
                    className={`h-10 sm:h-11 w-full rounded-xl border border-[#FF4747]/35 bg-[#0B0D14] ${
                      isEn ? 'pl-10 pr-9' : 'pr-10 pl-9'
                    } text-xs sm:text-sm text-white placeholder:text-[#71717A] transition-colors focus:border-[#FF5A2A] focus:bg-[#111420] focus:outline-none`}
                  />
                  {aliQuery && (
                    <button
                      type="button"
                      onClick={() => setAliQuery('')}
                      aria-label={isEn ? 'Clear AliExpress search' : 'مسح بحث AliExpress'}
                      className={`absolute top-1/2 ${
                        isEn ? 'right-2.5' : 'left-2.5'
                      } -translate-y-1/2 rounded-md p-1 text-[#94A3B8] hover:text-white`}
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>

                {!aliQuery.trim() && aliAll.length > 4 && (
                  <button
                    type="button"
                    onClick={() => setAliExpanded((prev) => !prev)}
                    className="inline-flex h-10 sm:h-11 items-center gap-1.5 rounded-xl border border-[#FF4747]/35 bg-[#1B0B0D] px-3 sm:px-3.5 text-xs font-bold text-[#FECACA] transition-colors hover:border-[#FF5A2A] hover:text-white whitespace-nowrap shrink-0"
                  >
                    {aliExpanded ? (
                      <>
                        <Rows3 className="h-4 w-4" aria-hidden="true" />
                        <span>{isEn ? 'Compact Strip' : 'شريط أفقي'}</span>
                      </>
                    ) : (
                      <>
                        <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                        <span>{isEn ? `Show All (${aliAll.length})` : `عرض الكل (${aliAll.length})`}</span>
                      </>
                    )}
                  </button>
                )}

                {!aliExpanded && !aliQuery.trim() && aliFiltered.length > 1 && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => scrollContainer(aliStripRef.current, 'prev')}
                      aria-label={isEn ? 'Scroll AliExpress backward' : 'التمرير لليمين في AliExpress'}
                      className="inline-flex h-9 w-9 sm:h-11 sm:w-10 items-center justify-center rounded-xl border border-[#FF4747]/30 bg-[#140A0C] text-[#FDA4AF] transition-colors hover:border-[#FF5A2A] hover:text-white"
                    >
                      {isEn ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollContainer(aliStripRef.current, 'next')}
                      aria-label={isEn ? 'Scroll AliExpress forward' : 'التمرير لليسار في AliExpress'}
                      className="inline-flex h-9 w-9 sm:h-11 sm:w-10 items-center justify-center rounded-xl border border-[#FF4747]/30 bg-[#140A0C] text-[#FDA4AF] transition-colors hover:border-[#FF5A2A] hover:text-white"
                    >
                      {isEn ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* AliExpress Products View */}
            {aliFiltered.length === 0 ? (
              <div className="relative z-10 rounded-xl border border-white/10 bg-[#0A0C12] px-6 py-10 text-center">
                <p className="text-sm font-semibold text-[#CBD5E1]">
                  {isEn
                    ? `No AliExpress products matched "${aliQuery}".`
                    : `لم يتم العثور على منتجات مطابقة في AliExpress لـ "${aliQuery}".`}
                </p>
                <button
                  type="button"
                  onClick={() => setAliQuery('')}
                  className="mt-3 inline-flex min-h-[40px] items-center rounded-lg bg-[#FF5A2A] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#FF4747]"
                >
                  {isEn ? 'Reset AliExpress Search' : 'إعادة عرض منتجات AliExpress'}
                </button>
              </div>
            ) : aliExpanded || aliQuery.trim() ? (
              <div className="relative z-10 grid grid-cols-2 gap-2.5 sm:gap-5 lg:grid-cols-4">
                {aliFiltered.map((product) => (
                  <div
                    key={product.id}
                    className="flex rounded-2xl p-[1.5px] bg-gradient-to-b from-[#FF4747]/50 via-[#FF7A00]/30 to-white/10 [&>article]:w-full [&>article]:border-transparent [&>article]:rounded-[14px]"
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
            ) : (
              <div
                ref={aliStripRef}
                className="relative z-10 flex flex-row gap-3 sm:gap-5 overflow-x-auto px-1 pt-1 pb-3 snap-x snap-mandatory custom-scrollbar"
              >
                {aliFiltered.map((product) => (
                  <div
                    key={product.id}
                    className="w-[222px] sm:w-[280px] shrink-0 snap-start flex rounded-2xl p-[1.5px] bg-gradient-to-b from-[#FF4747]/50 via-[#FF7A00]/30 to-white/10 [&>article]:w-full [&>article]:border-transparent [&>article]:rounded-[14px]"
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
            )}
          </div>
        </div>

        {/* ============================================================
            2. BANGGOOD CATEGORY + DEDICATED SEARCH ENGINE
           ============================================================ */}
        <div
          id="platform-banggood"
          className="scroll-mt-20 rounded-[24px] p-[1.5px] bg-gradient-to-br from-[#FF6E00]/55 via-[#F59E0B]/25 to-white/10 shadow-[0_20px_54px_-22px_rgba(255,110,0,0.3)]"
        >
          <div className="relative overflow-hidden rounded-[22px] bg-gradient-to-br from-[#140D06] via-[#0F0C0A] to-[#080A10] px-3.5 py-4 sm:px-7 sm:py-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 end-1/4 h-52 w-52 rounded-full bg-[#FF6E00]/12 blur-3xl"
            />

            {/* Header + Dedicated Search Bar */}
            <div className="relative z-10 mb-4 sm:mb-6 flex flex-col gap-3 sm:gap-4 border-b border-[#FF6E00]/20 pb-4 sm:pb-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                <BanggoodBrandLogo />
                <div className="hidden sm:block h-8 w-px bg-white/10" aria-hidden="true" />
                <div className="text-xs sm:text-sm text-[#CBD5E1]">
                  <span className="font-bold text-white">
                    {isEn ? 'Banggood Collection' : 'قسم منتجات Banggood'}
                  </span>
                  <span className="mx-2 text-white/30" aria-hidden="true">
                    ·
                  </span>
                  <span className="tabular-nums font-bold text-[#FDBA74]">
                    {banggoodQuery.trim()
                      ? isEn
                        ? `${banggoodFiltered.length} of ${banggoodAll.length} matches`
                        : `${banggoodFiltered.length} من ${banggoodAll.length} منتج`
                      : isEn
                        ? `${banggoodAll.length} products`
                        : `${banggoodAll.length} منتج`}
                  </span>
                </div>
              </div>

              {/* Dedicated Search Engine + Strip/Grid Controls */}
              <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 w-full lg:w-auto">
                <div className="relative min-w-0 flex-1 sm:w-72 lg:w-80">
                  <Search
                    className={`pointer-events-none absolute top-1/2 ${
                      isEn ? 'left-3.5' : 'right-3.5'
                    } h-4 w-4 -translate-y-1/2 text-[#FB923C]`}
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={banggoodQuery}
                    onChange={(e) => setBanggoodQuery(e.target.value)}
                    placeholder={
                      isEn
                        ? 'Search inside Banggood (controllers, keyboards, tools...)'
                        : 'ابحث في منتجات Banggood (أذرع ألعاب، كيبورد، أدوات نجارة...)'
                    }
                    aria-label={isEn ? 'Search Banggood products' : 'ابحث في منتجات Banggood'}
                    className={`h-10 sm:h-11 w-full rounded-xl border border-[#FF6E00]/35 bg-[#0B0D14] ${
                      isEn ? 'pl-10 pr-9' : 'pr-10 pl-9'
                    } text-xs sm:text-sm text-white placeholder:text-[#71717A] transition-colors focus:border-[#FF6E00] focus:bg-[#111420] focus:outline-none`}
                  />
                  {banggoodQuery && (
                    <button
                      type="button"
                      onClick={() => setBanggoodQuery('')}
                      aria-label={isEn ? 'Clear Banggood search' : 'مسح بحث Banggood'}
                      className={`absolute top-1/2 ${
                        isEn ? 'right-2.5' : 'left-2.5'
                      } -translate-y-1/2 rounded-md p-1 text-[#94A3B8] hover:text-white`}
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>

                {!banggoodQuery.trim() && banggoodAll.length > 4 && (
                  <button
                    type="button"
                    onClick={() => setBanggoodExpanded((prev) => !prev)}
                    className="inline-flex h-10 sm:h-11 items-center gap-1.5 rounded-xl border border-[#FF6E00]/35 bg-[#1B1107] px-3 sm:px-3.5 text-xs font-bold text-[#FED7AA] transition-colors hover:border-[#FB923C] hover:text-white whitespace-nowrap shrink-0"
                  >
                    {banggoodExpanded ? (
                      <>
                        <Rows3 className="h-4 w-4" aria-hidden="true" />
                        <span>{isEn ? 'Compact Strip' : 'شريط أفقي'}</span>
                      </>
                    ) : (
                      <>
                        <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                        <span>{isEn ? `Show All (${banggoodAll.length})` : `عرض الكل (${banggoodAll.length})`}</span>
                      </>
                    )}
                  </button>
                )}

                {!banggoodExpanded && !banggoodQuery.trim() && banggoodFiltered.length > 1 && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => scrollContainer(banggoodStripRef.current, 'prev')}
                      aria-label={isEn ? 'Scroll Banggood backward' : 'التمرير لليمين في Banggood'}
                      className="inline-flex h-9 w-9 sm:h-11 sm:w-10 items-center justify-center rounded-xl border border-[#FF6E00]/30 bg-[#150E08] text-[#FDBA74] transition-colors hover:border-[#FB923C] hover:text-white"
                    >
                      {isEn ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollContainer(banggoodStripRef.current, 'next')}
                      aria-label={isEn ? 'Scroll Banggood forward' : 'التمرير لليسار في Banggood'}
                      className="inline-flex h-9 w-9 sm:h-11 sm:w-10 items-center justify-center rounded-xl border border-[#FF6E00]/30 bg-[#150E08] text-[#FDBA74] transition-colors hover:border-[#FB923C] hover:text-white"
                    >
                      {isEn ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Compact Flash Deals Small Box (Banggood) */}
            {banggoodFlashDeals.length > 0 && (
              <div className="relative z-10 mb-4 sm:mb-5">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setBanggoodFlashOpen((prev) => !prev)}
                    aria-expanded={banggoodFlashOpen}
                    aria-controls="banggood-flash-deals-panel"
                    className={`group relative flex h-[86px] w-[96px] sm:h-[94px] sm:w-[108px] flex-col items-center justify-center gap-1 rounded-xl border p-2 text-center transition-all cursor-pointer ${
                      banggoodFlashOpen
                        ? 'border-[#FF6E00] bg-gradient-to-br from-[#FF6E00]/30 via-[#EA580C]/20 to-[#1A0D04] shadow-[0_0_24px_rgba(255,110,0,0.4)]'
                        : 'border-[#FF6E00]/45 bg-gradient-to-br from-[#231206] via-[#160D06] to-[#0D0A08] hover:border-[#FB923C] hover:shadow-[0_0_18px_rgba(255,110,0,0.28)]'
                    }`}
                  >
                    <span className="tabular-nums absolute top-1.5 end-1.5 rounded bg-[#FF6E00] px-1.5 py-0.5 text-[10px] font-black leading-none text-[#111827]">
                      {banggoodFlashDeals.length}
                    </span>
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#FF6E00]/20 text-[#FB923C] ring-1 ring-[#FF6E00]/40 group-hover:scale-105 transition-transform">
                      <Zap className="h-4 w-4 fill-current" aria-hidden="true" />
                    </span>
                    <span className="text-[11px] font-extrabold leading-tight text-white">
                      {isEn ? 'Flash Deals' : 'عروض فلاش'}
                    </span>
                  </button>
                </div>

                {banggoodFlashOpen && (
                  <div
                    id="banggood-flash-deals-panel"
                    className="mt-3 rounded-2xl border border-[#FF6E00]/45 bg-gradient-to-br from-[#1C0F06]/95 via-[#120C08]/95 to-[#0B0D14]/95 p-3.5 sm:p-5 shadow-[0_16px_40px_-18px_rgba(255,110,0,0.4)]"
                  >
                    <div className="mb-3.5 flex items-center justify-between gap-2 border-b border-[#FF6E00]/25 pb-2.5">
                      <div className="flex items-center gap-2">
                        <Zap className="h-4 w-4 text-[#FB923C] fill-current" aria-hidden="true" />
                        <h4 className="text-sm sm:text-base font-extrabold text-white">
                          {isEn ? 'Banggood Flash Deals' : 'عروض فلاش Banggood'}
                        </h4>
                        <span className="tabular-nums rounded-md border border-[#FF6E00]/40 bg-[#FF6E00]/15 px-2 py-0.5 text-[11px] font-bold text-[#FDBA74]">
                          {banggoodFlashDeals.length}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setBanggoodFlashOpen(false)}
                        aria-label={isEn ? 'Close Flash Deals' : 'إغلاق عروض فلاش'}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-[#CBD5E1] transition-colors hover:border-[#FF6E00]/50 hover:text-white cursor-pointer"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
                      {banggoodFlashDeals.map((product) => (
                        <div
                          key={`banggood-flash-${product.id}`}
                          className="flex rounded-2xl p-[1.5px] bg-gradient-to-b from-[#FF6E00]/75 via-[#F59E0B]/40 to-white/10 [&>article]:w-full [&>article]:border-transparent [&>article]:rounded-[14px]"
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
              </div>
            )}

            {/* Banggood Products View */}
            {banggoodFiltered.length === 0 ? (
              <div className="relative z-10 rounded-xl border border-white/10 bg-[#0A0C12] px-6 py-10 text-center">
                <p className="text-sm font-semibold text-[#CBD5E1]">
                  {isEn
                    ? `No Banggood products matched "${banggoodQuery}".`
                    : `لم يتم العثور على منتجات مطابقة في Banggood لـ "${banggoodQuery}".`}
                </p>
                <button
                  type="button"
                  onClick={() => setBanggoodQuery('')}
                  className="mt-3 inline-flex min-h-[40px] items-center rounded-lg bg-[#FF6E00] px-4 py-2 text-xs font-bold text-[#111827] transition-colors hover:bg-[#FB923C]"
                >
                  {isEn ? 'Reset Banggood Search' : 'إعادة عرض منتجات Banggood'}
                </button>
              </div>
            ) : banggoodExpanded || banggoodQuery.trim() ? (
              <div className="relative z-10 grid grid-cols-2 gap-2.5 sm:gap-5 lg:grid-cols-4">
                {banggoodFiltered.map((product) => (
                  <div
                    key={product.id}
                    className="flex rounded-2xl p-[1.5px] bg-gradient-to-b from-[#FF6E00]/50 via-[#F59E0B]/30 to-white/10 [&>article]:w-full [&>article]:border-transparent [&>article]:rounded-[14px]"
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
            ) : (
              <div
                ref={banggoodStripRef}
                className="relative z-10 flex flex-row gap-3 sm:gap-5 overflow-x-auto px-1 pt-1 pb-3 snap-x snap-mandatory custom-scrollbar"
              >
                {banggoodFiltered.map((product) => (
                  <div
                    key={product.id}
                    className="w-[222px] sm:w-[280px] shrink-0 snap-start flex rounded-2xl p-[1.5px] bg-gradient-to-b from-[#FF6E00]/50 via-[#F59E0B]/30 to-white/10 [&>article]:w-full [&>article]:border-transparent [&>article]:rounded-[14px]"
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
            )}
          </div>
        </div>

        {/* ============================================================
            3. NOON CATEGORY + DEDICATED SEARCH ENGINE
           ============================================================ */}
        <div
          id="platform-noon"
          className="scroll-mt-20 rounded-[24px] p-[1.5px] bg-gradient-to-br from-[#FEEE00]/60 via-[#F59E0B]/30 to-white/10 shadow-[0_20px_54px_-22px_rgba(250,204,21,0.28)]"
        >
          <div className="relative overflow-hidden rounded-[22px] bg-gradient-to-br from-[#141205] via-[#0F0E0A] to-[#080A10] px-3.5 py-4 sm:px-7 sm:py-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 end-1/4 h-52 w-52 rounded-full bg-[#FACC15]/12 blur-3xl"
            />

            {/* Header + Dedicated Search Bar */}
            <div className="relative z-10 mb-4 sm:mb-6 flex flex-col gap-3 sm:gap-4 border-b border-[#FACC15]/20 pb-4 sm:pb-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                <NoonBrandLogo />
                <div className="hidden sm:block h-8 w-px bg-white/10" aria-hidden="true" />
                <div className="text-xs sm:text-sm text-[#CBD5E1]">
                  <span className="font-bold text-white">
                    {isEn ? 'Noon Collection (Tech & Perfumes)' : 'قسم منتجات نون (إلكترونيات وعطور)'}
                  </span>
                  <span className="mx-2 text-white/30" aria-hidden="true">
                    ·
                  </span>
                  <span className="tabular-nums font-bold text-[#FDE047]">
                    {noonQuery.trim()
                      ? isEn
                        ? `${noonFiltered.length} of ${noonAll.length} matches`
                        : `${noonFiltered.length} من ${noonAll.length} منتج`
                      : isEn
                        ? `${noonAll.length} products`
                        : `${noonAll.length} منتج`}
                  </span>
                </div>
              </div>

              {/* Dedicated Search Engine + Strip/Grid Controls */}
              <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 w-full lg:w-auto">
                <div className="relative min-w-0 flex-1 sm:w-72 lg:w-80">
                  <Search
                    className={`pointer-events-none absolute top-1/2 ${
                      isEn ? 'left-3.5' : 'right-3.5'
                    } h-4 w-4 -translate-y-1/2 text-[#FDE047]`}
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={noonQuery}
                    onChange={(e) => setNoonQuery(e.target.value)}
                    placeholder={
                      isEn
                        ? 'Search inside Noon (perfumes, MacBook, printers, HyperX...)'
                        : 'ابحث في منتجات نون (عطور، ماك بوك، طابعات، سماعات...)'
                    }
                    aria-label={isEn ? 'Search Noon products' : 'ابحث في منتجات نون'}
                    className={`h-10 sm:h-11 w-full rounded-xl border border-[#FACC15]/35 bg-[#0B0D14] ${
                      isEn ? 'pl-10 pr-9' : 'pr-10 pl-9'
                    } text-xs sm:text-sm text-white placeholder:text-[#71717A] transition-colors focus:border-[#FEEE00] focus:bg-[#111420] focus:outline-none`}
                  />
                  {noonQuery && (
                    <button
                      type="button"
                      onClick={() => setNoonQuery('')}
                      aria-label={isEn ? 'Clear Noon search' : 'مسح بحث نون'}
                      className={`absolute top-1/2 ${
                        isEn ? 'right-2.5' : 'left-2.5'
                      } -translate-y-1/2 rounded-md p-1 text-[#94A3B8] hover:text-white`}
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>

                {!noonQuery.trim() && noonAll.length > 4 && (
                  <button
                    type="button"
                    onClick={() => setNoonExpanded((prev) => !prev)}
                    className="inline-flex h-10 sm:h-11 items-center gap-1.5 rounded-xl border border-[#FACC15]/35 bg-[#1B1806] px-3 sm:px-3.5 text-xs font-bold text-[#FEF08A] transition-colors hover:border-[#FEEE00] hover:text-white whitespace-nowrap shrink-0"
                  >
                    {noonExpanded ? (
                      <>
                        <Rows3 className="h-4 w-4" aria-hidden="true" />
                        <span>{isEn ? 'Compact Strip' : 'شريط أفقي'}</span>
                      </>
                    ) : (
                      <>
                        <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                        <span>{isEn ? `Show All (${noonAll.length})` : `عرض الكل (${noonAll.length})`}</span>
                      </>
                    )}
                  </button>
                )}

                {!noonExpanded && !noonQuery.trim() && noonFiltered.length > 1 && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => scrollContainer(noonStripRef.current, 'prev')}
                      aria-label={isEn ? 'Scroll Noon backward' : 'التمرير لليمين في نون'}
                      className="inline-flex h-9 w-9 sm:h-11 sm:w-10 items-center justify-center rounded-xl border border-[#FACC15]/30 bg-[#151307] text-[#FDE68A] transition-colors hover:border-[#FEEE00] hover:text-white"
                    >
                      {isEn ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollContainer(noonStripRef.current, 'next')}
                      aria-label={isEn ? 'Scroll Noon forward' : 'التمرير لليسار في نون'}
                      className="inline-flex h-9 w-9 sm:h-11 sm:w-10 items-center justify-center rounded-xl border border-[#FACC15]/30 bg-[#151307] text-[#FDE68A] transition-colors hover:border-[#FEEE00] hover:text-white"
                    >
                      {isEn ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Noon Promotional Cashback Banner & Coupons */}
            <div className="relative z-10 mb-5 overflow-hidden rounded-2xl border border-[#FEEE00]/40 bg-[#100D03]">
              <div className="grid grid-cols-1 items-center gap-4 p-3.5 sm:p-4 lg:grid-cols-12">
                <div className="flex items-center gap-3 lg:col-span-7">
                  <ResilientImage
                    src={NOON_PROMO_BANNER_IMAGE}
                    alt={isEn ? 'Noon 10% Cashback Banner' : 'بنر نون كاش باك 10%'}
                    className="hidden sm:block h-16 w-28 shrink-0 rounded-xl border border-[#FEEE00]/40 object-cover"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#FEEE00]">
                      <Ticket className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{isEn ? 'Noon Exclusive Cashback' : 'بنر وكوبونات نون الحصرية'}</span>
                    </div>
                    <p className="mt-1 text-xs sm:text-sm font-extrabold text-white">
                      {isEn
                        ? 'Enter the code to get 10% Cashback on all Noon products'
                        : 'أدخل الكود للحصول على كاش باك 10% لكل منتجات نون'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-start lg:justify-end gap-2 lg:col-span-5">
                  {NOON_CASHBACK_COUPONS.map((coupon) => {
                    const isCopied = copiedNoonCode === coupon.code;
                    return (
                      <button
                        key={coupon.id}
                        type="button"
                        onClick={() => handleCopyNoonCode(coupon.code)}
                        aria-label={
                          isEn
                            ? `Copy Noon coupon code ${coupon.code}`
                            : `نسخ كود نون ${coupon.code}`
                        }
                        className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-3.5 py-2 font-mono text-xs sm:text-sm font-black tracking-widest transition-colors whitespace-nowrap ${
                          isCopied
                            ? 'border-[#34D399] bg-[#10B981] text-[#052E16]'
                            : 'border-[#FEEE00]/65 bg-[#08090E] text-[#FEEE00] hover:bg-[#FEEE00] hover:text-[#090B10]'
                        }`}
                      >
                        <span>{coupon.code}</span>
                        {isCopied ? (
                          <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        ) : (
                          <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Noon Products View */}
            {noonFiltered.length === 0 ? (
              <div className="relative z-10 rounded-xl border border-white/10 bg-[#0A0C12] px-6 py-10 text-center">
                <p className="text-sm font-semibold text-[#CBD5E1]">
                  {isEn
                    ? `No Noon products matched "${noonQuery}".`
                    : `لم يتم العثور على منتجات مطابقة في نون لـ "${noonQuery}".`}
                </p>
                <button
                  type="button"
                  onClick={() => setNoonQuery('')}
                  className="mt-3 inline-flex min-h-[40px] items-center rounded-lg bg-[#FEEE00] px-4 py-2 text-xs font-bold text-[#111827] transition-colors hover:bg-[#FACC15]"
                >
                  {isEn ? 'Reset Noon Search' : 'إعادة عرض منتجات نون'}
                </button>
              </div>
            ) : (
              <div
                ref={noonExpanded || noonQuery.trim() ? undefined : noonStripRef}
                className={
                  noonExpanded || noonQuery.trim()
                    ? 'relative z-10 grid grid-cols-2 gap-2.5 sm:gap-5 lg:grid-cols-4'
                    : 'relative z-10 flex flex-row gap-3 sm:gap-5 overflow-x-auto px-1 pt-1 pb-3 snap-x snap-mandatory custom-scrollbar'
                }
              >
                {noonFiltered.map((item) => {
                  const hasImage = Boolean(item.imageUrl) && !failedNoonImages[item.id];
                  return (
                    <div
                      key={item.id}
                      className={`${
                        noonExpanded || noonQuery.trim()
                          ? 'flex'
                          : 'w-[222px] sm:w-[280px] shrink-0 snap-start flex'
                      } rounded-2xl p-[1.5px] bg-gradient-to-b from-[#FEEE00]/55 via-[#F59E0B]/30 to-white/10`}
                    >
                      <article className="obsidian-card-glow group flex w-full flex-col overflow-hidden rounded-[14px] bg-[#0D101A] transition-[transform,box-shadow] duration-200 ease-out will-change-transform hover:-translate-y-0.5">
                        <a
                          href={item.affiliateUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={isEn ? `Shop ${item.title} on Noon` : `تسوق ${item.title} على نون`}
                          className="relative aspect-[4/3] w-full overflow-hidden border-b border-white/10 bg-[#080A11] block"
                        >
                          <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.06)_0%,rgba(8,10,17,0.96)_72%)]">
                            {hasImage ? (
                              <ResilientImage
                                src={item.imageUrl}
                                alt={item.title}
                                onAllFailed={() =>
                                  setFailedNoonImages((prev) => ({
                                    ...prev,
                                    [item.id]: true,
                                  }))
                                }
                                className="relative z-10 h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                              />
                            ) : (
                              <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#141205] p-3 text-center">
                                <Sparkles className="h-7 w-7 sm:h-8 sm:w-8 text-[#FACC15]" aria-hidden="true" />
                                <span className="text-[11px] sm:text-xs font-semibold text-[#FDE68A]">
                                  {item.title}
                                </span>
                              </div>
                            )}
                          </div>
                        </a>

                        <div className="flex flex-1 flex-col p-2.5 sm:p-5">
                          <div className="text-[10px] sm:text-[11px] font-medium text-[#FDE047] truncate">
                            <span>{item.categoryLabel}</span>
                          </div>

                          <h3 className="mt-1 line-clamp-2 font-display text-xs sm:text-base font-bold leading-snug text-white">
                            {item.title}
                          </h3>

                          {(item.priceText || item.originalPriceText || item.discountText) && (
                            <div className="mt-1.5 sm:mt-2.5 flex flex-wrap items-baseline gap-1.5 sm:gap-2 font-mono tabular-nums">
                              {item.priceText && (
                                <span dir="ltr" className="text-sm sm:text-lg font-extrabold text-[#FEEE00]">
                                  {item.priceText}
                                </span>
                              )}
                              {item.originalPriceText && (
                                <span dir="ltr" className="text-[11px] sm:text-xs text-[#71717A] line-through">
                                  {item.originalPriceText}
                                </span>
                              )}
                              {item.discountText && (
                                <span className="text-[11px] sm:text-xs font-bold text-[#34D399]">
                                  {item.discountText}
                                </span>
                              )}
                            </div>
                          )}

                          <p className="mt-1.5 sm:mt-2 flex-1 line-clamp-2 text-[11px] sm:text-xs leading-relaxed text-[#94A3B8]">
                            {item.subtitle}
                          </p>

                          <div className="mt-2.5 sm:mt-4 border-t border-white/10 pt-2.5 sm:pt-3">
                            <a
                              href={item.affiliateUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-[36px] sm:min-h-[42px] w-full items-center justify-center gap-1.5 rounded-lg bg-[#FEEE00] px-2.5 py-1.5 sm:px-4 sm:py-2 text-[11px] sm:text-sm font-extrabold text-[#111827] transition-colors hover:bg-[#FACC15] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FEEE00]"
                            >
                              <span>{isEn ? 'Order on Noon' : 'اطلب من نون'}</span>
                              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          </div>
                        </div>
                      </article>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* ============================================================
            4. TEMU CATEGORY + DEDICATED SEARCH ENGINE + READY SPACE
           ============================================================ */}
        <div
          id="platform-temu"
          className="scroll-mt-20 rounded-[24px] p-[1.5px] bg-gradient-to-br from-[#FB7701]/65 via-[#F97316]/30 to-white/10 shadow-[0_20px_54px_-22px_rgba(251,119,1,0.34)]"
        >
          <div className="relative overflow-hidden rounded-[22px] bg-gradient-to-br from-[#160B04] via-[#0F0B08] to-[#080A10] px-3.5 py-4 sm:px-7 sm:py-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 end-1/4 h-52 w-52 rounded-full bg-[#FB7701]/14 blur-3xl"
            />

            {/* Header + Direct Store Link + Dedicated Search Bar */}
            <div className="relative z-10 mb-4 sm:mb-6 flex flex-col gap-3 sm:gap-4 border-b border-[#FB7701]/25 pb-4 sm:pb-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                <TemuBrandLogo />
                <div className="hidden sm:block h-8 w-px bg-white/10" aria-hidden="true" />
                <div className="text-xs sm:text-sm text-[#CBD5E1]">
                  <span className="font-bold text-white">
                    {isEn ? 'Temu Collection' : 'قسم منتجات Temu'}
                  </span>
                  <span className="mx-2 text-white/30" aria-hidden="true">
                    ·
                  </span>
                  <span className="tabular-nums font-bold text-[#FDBA74]">
                    {temuAll.length === 0
                      ? isEn
                        ? 'Ready for products'
                        : 'مساحة جاهزة للمنتجات'
                      : temuQuery.trim()
                        ? isEn
                          ? `${temuFiltered.length} of ${temuAll.length} matches`
                          : `${temuFiltered.length} من ${temuAll.length} منتج`
                        : isEn
                          ? `${temuAll.length} products`
                          : `${temuAll.length} منتج`}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 w-full lg:w-auto">
                {onOpenTemuView && (
                  <button
                    type="button"
                    onClick={onOpenTemuView}
                    className="inline-flex h-10 sm:h-11 items-center gap-1.5 rounded-xl border border-[#FB7701]/45 bg-[#1B1006] px-3.5 sm:px-4 text-xs sm:text-sm font-bold text-[#FED7AA] transition-colors hover:border-[#FB7701] hover:text-white whitespace-nowrap shrink-0"
                  >
                    <span>{isEn ? 'Open Temu Storefront' : 'واجهة منتجات Temu'}</span>
                  </button>
                )}

                <a
                  href={TEMU_PORTAL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 sm:h-11 items-center gap-1.5 rounded-xl bg-[#FB7701] px-3.5 sm:px-4 text-xs sm:text-sm font-extrabold text-white shadow-[0_8px_20px_-6px_rgba(251,119,1,0.65)] transition-colors hover:bg-[#EA580C] whitespace-nowrap shrink-0"
                >
                  <span>{isEn ? 'Visit Temu Store' : 'زيارة متجر Temu'}</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>

                <a
                  href={TEMU_APP_DOWNLOAD_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 sm:h-11 items-center gap-1.5 rounded-xl border border-[#FB7701]/50 bg-[#1B1006] px-3.5 sm:px-4 text-xs sm:text-sm font-bold text-[#FED7AA] transition-colors hover:border-[#FB7701] hover:bg-[#2A1708] hover:text-white whitespace-nowrap shrink-0"
                >
                  <Download className="h-3.5 w-3.5 text-[#FB923C]" aria-hidden="true" />
                  <span>{isEn ? 'Download Temu App' : 'تحميل تطبيق Temu'}</span>
                </a>

                {temuAll.length > 0 && (
                  <>
                    <div className="relative min-w-0 flex-1 sm:w-64 lg:w-72">
                      <Search
                        className={`pointer-events-none absolute top-1/2 ${
                          isEn ? 'left-3.5' : 'right-3.5'
                        } h-4 w-4 -translate-y-1/2 text-[#FB923C]`}
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={temuQuery}
                        onChange={(e) => setTemuQuery(e.target.value)}
                        placeholder={
                          isEn
                            ? 'Search inside Temu...'
                            : 'ابحث في منتجات Temu...'
                        }
                        aria-label={isEn ? 'Search Temu products' : 'ابحث في منتجات Temu'}
                        className={`h-10 sm:h-11 w-full rounded-xl border border-[#FB7701]/35 bg-[#0B0D14] ${
                          isEn ? 'pl-10 pr-9' : 'pr-10 pl-9'
                        } text-xs sm:text-sm text-white placeholder:text-[#71717A] transition-colors focus:border-[#FB7701] focus:bg-[#111420] focus:outline-none`}
                      />
                      {temuQuery && (
                        <button
                          type="button"
                          onClick={() => setTemuQuery('')}
                          aria-label={isEn ? 'Clear Temu search' : 'مسح بحث Temu'}
                          className={`absolute top-1/2 ${
                            isEn ? 'right-2.5' : 'left-2.5'
                          } -translate-y-1/2 rounded-md p-1 text-[#94A3B8] hover:text-white`}
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>

                    {!temuQuery.trim() && temuAll.length > 4 && (
                      <button
                        type="button"
                        onClick={() => setTemuExpanded((prev) => !prev)}
                        className="inline-flex h-10 sm:h-11 items-center gap-1.5 rounded-xl border border-[#FB7701]/35 bg-[#1B1006] px-3 sm:px-3.5 text-xs font-bold text-[#FED7AA] transition-colors hover:border-[#FB7701] hover:text-white whitespace-nowrap shrink-0"
                      >
                        {temuExpanded ? (
                          <>
                            <Rows3 className="h-4 w-4" aria-hidden="true" />
                            <span>{isEn ? 'Compact Strip' : 'شريط أفقي'}</span>
                          </>
                        ) : (
                          <>
                            <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                            <span>{isEn ? `Show All (${temuAll.length})` : `عرض الكل (${temuAll.length})`}</span>
                          </>
                        )}
                      </button>
                    )}

                    {!temuExpanded && !temuQuery.trim() && temuFiltered.length > 1 && (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => scrollContainer(temuStripRef.current, 'prev')}
                          aria-label={isEn ? 'Scroll Temu backward' : 'التمرير لليمين في Temu'}
                          className="inline-flex h-9 w-9 sm:h-11 sm:w-10 items-center justify-center rounded-xl border border-[#FB7701]/30 bg-[#150D06] text-[#FDBA74] transition-colors hover:border-[#FB7701] hover:text-white"
                        >
                          {isEn ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => scrollContainer(temuStripRef.current, 'next')}
                          aria-label={isEn ? 'Scroll Temu forward' : 'التمرير لليسار في Temu'}
                          className="inline-flex h-9 w-9 sm:h-11 sm:w-10 items-center justify-center rounded-xl border border-[#FB7701]/30 bg-[#150D06] text-[#FDBA74] transition-colors hover:border-[#FB7701] hover:text-white"
                        >
                          {isEn ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Temu Exclusive Coupon & Direct Link Banner */}
            <div className="relative z-10 mb-5 overflow-hidden rounded-2xl border border-[#FB7701]/45 bg-gradient-to-r from-[#1E0F05] via-[#150B04] to-[#110C09] p-3.5 sm:p-4 shadow-[0_10px_30px_-14px_rgba(251,119,1,0.45)]">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#FDBA74]">
                    <Ticket className="h-4 w-4 text-[#FB7701] shrink-0" aria-hidden="true" />
                    <span className="rounded-md bg-[#FB7701] px-2 py-0.5 text-[11px] font-black text-white">
                      {isEn ? '30% OFF · COUPON' : 'خصم 30% · كوبون حصري'}
                    </span>
                    <span>
                      {isEn ? 'Temu Exclusive Discount Coupon' : 'كوبون خصم Temu المباشر'}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs sm:text-sm font-bold text-white">
                    {isEn
                      ? 'Activate the direct Temu coupon link or copy the code below at checkout.'
                      : 'فعّل كوبون Temu مباشرة عبر الرابط أو انسخ الكود أدناه واستخدمه عند إتمام الشراء.'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <span
                    dir="ltr"
                    className="inline-flex min-h-[40px] items-center rounded-xl border border-[#FB7701]/45 bg-[#08090E] px-3 py-1.5 font-mono text-xs sm:text-sm font-black tracking-wider text-[#FDBA74] select-all"
                  >
                    {TEMU_COUPON_CODE}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyNoonCode(TEMU_COUPON_CODE)}
                    aria-label={
                      isEn
                        ? `Copy Temu coupon code ${TEMU_COUPON_CODE}`
                        : `نسخ كوبون خصم Temu ${TEMU_COUPON_CODE}`
                    }
                    className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-extrabold transition-colors whitespace-nowrap ${
                      copiedNoonCode === TEMU_COUPON_CODE
                        ? 'border-[#34D399] bg-[#10B981] text-[#052E16]'
                        : 'border-[#FB7701]/50 bg-[#1B1006] text-[#FED7AA] hover:border-[#FB7701] hover:text-white'
                    }`}
                  >
                    {copiedNoonCode === TEMU_COUPON_CODE ? (
                      <>
                        <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{isEn ? 'Copied' : 'تم النسخ'}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{isEn ? 'Copy Code' : 'نسخ الكود'}</span>
                      </>
                    )}
                  </button>
                  <a
                    href={TEMU_COUPON_LINK_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => handleCopyNoonCode(TEMU_COUPON_CODE)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#FB7701] px-4 py-2 text-xs sm:text-sm font-extrabold text-white shadow-[0_8px_20px_-6px_rgba(251,119,1,0.65)] transition-colors hover:bg-[#EA580C] whitespace-nowrap"
                  >
                    <Ticket className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{isEn ? 'Claim Coupon' : 'تفعيل الكوبون الآن'}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>

            {/* Temu Products View / Dedicated Ready Placeholder Space */}
            {temuAll.length === 0 ? (
              <div className="relative z-10 space-y-4">
                <div className="flex flex-col gap-3 rounded-2xl border border-[#FB7701]/35 bg-[#120A04]/90 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                  <div className="min-w-0">
                    <h3 className="font-display text-sm sm:text-base font-extrabold text-white">
                      {isEn
                        ? 'Dedicated Space Ready for Temu Products'
                        : 'مساحة مخصصة ومهيأة لإضافة منتجات Temu'}
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm text-[#CBD5E1]">
                      {isEn
                        ? 'Send any Temu product links and photos anytime and they will appear automatically inside this storefront section.'
                        : 'أرسل روابط وصور منتجات Temu في أي وقت لتظهر هنا تلقائياً داخل هذا القسم مع الشعار ومحرك البحث الخاص به، أو تصفح المتجر مباشرة الآن.'}
                    </p>
                  </div>
                  <a
                    href={TEMU_PORTAL_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-xl border border-[#FB7701]/50 bg-[#1F1105] px-4 py-2 text-xs sm:text-sm font-bold text-[#FDBA74] transition-colors hover:border-[#FB7701] hover:bg-[#FB7701] hover:text-white"
                  >
                    <span>{isEn ? 'Open Temu Portal' : 'فتح بوابة Temu'}</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:gap-5 lg:grid-cols-4">
                  {[1, 2, 3, 4].map((slot) => (
                    <div
                      key={slot}
                      className="flex min-h-[210px] sm:min-h-[250px] flex-col items-center justify-center gap-2.5 rounded-2xl border border-dashed border-[#FB7701]/30 bg-[#0C0907]/85 p-4 text-center"
                    >
                      <TemuBrandLogo compact />
                      <span className="text-xs sm:text-sm font-bold text-[#FED7AA]">
                        {isEn ? `Temu Product Slot #${slot}` : `مساحة منتج Temu #${slot}`}
                      </span>
                      <span className="text-[11px] text-[#94A3B8]">
                        {isEn ? 'Ready to populate' : 'جاهز لإضافة المنتج'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : temuFiltered.length === 0 ? (
              <div className="relative z-10 rounded-xl border border-white/10 bg-[#0A0C12] px-6 py-10 text-center">
                <p className="text-sm font-semibold text-[#CBD5E1]">
                  {isEn
                    ? `No Temu products matched "${temuQuery}".`
                    : `لم يتم العثور على منتجات مطابقة في Temu لـ "${temuQuery}".`}
                </p>
                <button
                  type="button"
                  onClick={() => setTemuQuery('')}
                  className="mt-3 inline-flex min-h-[40px] items-center rounded-lg bg-[#FB7701] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#EA580C]"
                >
                  {isEn ? 'Reset Temu Search' : 'إعادة عرض منتجات Temu'}
                </button>
              </div>
            ) : temuExpanded || temuQuery.trim() ? (
              <div className="relative z-10 grid grid-cols-2 gap-2.5 sm:gap-5 lg:grid-cols-4">
                {temuFiltered.map((product) => (
                  <div
                    key={product.id}
                    className="flex rounded-2xl p-[1.5px] bg-gradient-to-b from-[#FB7701]/55 via-[#F97316]/30 to-white/10 [&>article]:w-full [&>article]:border-transparent [&>article]:rounded-[14px]"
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
            ) : (
              <div
                ref={temuStripRef}
                className="relative z-10 flex flex-row gap-3 sm:gap-5 overflow-x-auto px-1 pt-1 pb-3 snap-x snap-mandatory custom-scrollbar"
              >
                {temuFiltered.map((product) => (
                  <div
                    key={product.id}
                    className="w-[222px] sm:w-[280px] shrink-0 snap-start flex rounded-2xl p-[1.5px] bg-gradient-to-b from-[#FB7701]/55 via-[#F97316]/30 to-white/10 [&>article]:w-full [&>article]:border-transparent [&>article]:rounded-[14px]"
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
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
