import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  Sparkles,
  Store,
  Ticket,
} from 'lucide-react';
import {
  formatNoonDiscount,
  formatNoonPrice,
  getLocalizedFragranceFields,
  getLocalizedNoonProductFields,
  getLocalizedPortalFields,
  isArabicLang,
  isRtlLang,
  type StoreCurrency,
  type StoreLang,
} from '../data/i18n';
import {
  NOON_CASHBACK_COUPONS,
  NOON_DEAL_PORTALS,
  NOON_PROMO_BANNER_IMAGE,
  NOON_SELECTED_PRODUCTS,
  type FragranceItem,
} from '../data/noonShowcase';
import { ResilientImage } from './ResilientImage';

interface NoonShowcaseViewProps {
  lang: StoreLang;
  currency?: StoreCurrency;
  liveFxRates?: Record<string, number>;
  fragrances: FragranceItem[];
  onSwitchToMainStore: () => void;
}

export function NoonShowcaseView({
  lang,
  currency,
  liveFxRates,
  fragrances,
  onSwitchToMainStore,
}: NoonShowcaseViewProps) {
  const [promoBannerError, setPromoBannerError] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const perfumeStripRef = useRef<HTMLDivElement | null>(null);
  const noonProductsStripRef = useRef<HTMLDivElement | null>(null);
  const isEn = !isArabicLang(lang);
  const isRtl = isRtlLang(lang);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyCoupon = (code: string) => {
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
      // Clipboard fallback ignored if blocked
    }
    setCopiedCode(code);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedCode(null);
      copyTimerRef.current = null;
    }, 2800);
  };

  const scrollStripContainer = (
    container: HTMLDivElement | null,
    direction: 'prev' | 'next',
  ) => {
    if (!container) return;
    const step = 305;
    const delta =
      direction === 'next' ? (isRtl ? -step : step) : isRtl ? step : -step;
    container.scrollBy({
      left: delta,
      behavior: 'smooth',
    });
  };

  return (
    <div className="bg-[#06070B] text-[#F4F4F5]">
      {/* Section 1: Editorial Luxury & Deals Hero */}
      <section className="relative overflow-hidden border-b border-white/10 bg-[#06070B]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 start-1/4 h-72 w-72 rounded-full bg-[#FB7185]/14 blur-[110px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 end-1/4 h-72 w-72 rounded-full bg-[#FACC15]/12 blur-[110px]"
        />

        <div className="relative z-10 mx-auto max-w-[1200px] px-3.5 py-5 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
          <div className="flex flex-col justify-center">
              <div className="mb-2.5 sm:mb-4 flex flex-wrap items-center gap-1.5 sm:gap-2 text-[11px] sm:text-sm font-medium text-[#94A3B8]">
                <span className="text-[#FDA4AF]">{isEn ? 'Dedicated Showcase' : 'واجهة متجر مخصصة'}</span>
                <span aria-hidden="true">·</span>
                <span dir="ltr">Signature Perfumes</span>
                <span aria-hidden="true">·</span>
                <span dir="ltr">Noon Daily Deals</span>
              </div>

              <h1 className="font-display text-xl font-extrabold leading-[1.3] text-[#F8FAFC] sm:text-4xl lg:text-[42px] [text-wrap:balance]">
                {isEn
                  ? 'Signature Perfumes & Noon Daily Deals in One Refined Showcase'
                  : 'عطور مميزة وعروض نون الكبرى في واجهة أنيقة ومتكاملة'}
              </h1>

              <p className="mt-2.5 sm:mt-4 max-w-xl text-xs sm:text-lg leading-relaxed text-[#CBD5E1]">
                {isEn
                  ? 'A curated luxury fragrance gallery paired with direct access to top daily deals across Noon UAE and Noon KSA.'
                  : 'قسم فاخر للعطور المختارة مع روابط مباشرة لأبرز العروض اليومية في متجر نون الإمارات ونون السعودية بأسلوب واضح وسهل التصفح.'}
              </p>

              <div className="mt-4 sm:mt-8 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3">
                <a
                  href="#noon-cashback-coupons"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#FEEE00] px-5 py-2 sm:px-6 sm:py-2.5 text-xs sm:text-sm font-extrabold text-[#090B10] shadow-[0_10px_28px_-6px_rgba(254,238,0,0.5)] transition-colors hover:bg-[#FACC15] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FEEE00]"
                >
                  <Ticket className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {isEn ? '10% Cashback Coupons' : 'كوبونات كاش باك 10% نون'}
                  </span>
                </a>

                <a
                  href="#signature-perfumes"
                  className="inline-flex min-h-[42px] sm:min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#FB7185]/45 bg-[#1B0A14] px-5 py-2 sm:px-6 sm:py-2.5 text-xs sm:text-sm font-bold text-[#FFE4E6] shadow-[0_8px_24px_-6px_rgba(251,113,133,0.35)] transition-colors hover:border-[#FB7185] hover:bg-[#2A1020] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FB7185]"
                >
                  <span>
                    {isEn ? 'Browse Signature Perfumes' : 'تصفح العطور المميزة'}
                  </span>
                </a>

                <a
                  href="#noon-products"
                  className="inline-flex min-h-[42px] sm:min-h-[44px] items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#111522] px-5 py-2 sm:py-2.5 text-xs sm:text-sm font-bold text-[#F4F4F5] transition-colors hover:border-[#FACC15]/60 hover:bg-[#191E30] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9900]"
                >
                  <span>
                    {isEn ? 'Selected Noon Products' : 'بعض من منتجات نون'}
                  </span>
                </a>

                <a
                  href="#daily-deals"
                  className="inline-flex min-h-[42px] sm:min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#FF9900] px-5 py-2 sm:px-6 sm:py-2.5 text-xs sm:text-sm font-bold text-[#090B10] shadow-[0_8px_24px_-6px_rgba(255,153,0,0.45)] transition-colors hover:bg-[#FBBF24] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9900]"
                >
                  <span>{isEn ? 'Noon Daily Deals' : 'عروض نون الكبرى'}</span>
                  {isRtl ? (
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  )}
                </a>
              </div>
          </div>
        </div>
      </section>

      {/* Section 1.5: Noon Official Banner & 10% Cashback Coupon Vault */}
      <section
        id="noon-cashback-coupons"
        className="mx-auto max-w-[1200px] px-3 pt-5 pb-2 sm:px-6 sm:pt-10 sm:pb-4 lg:px-8 scroll-mt-20"
      >
        <div className="theme-frame-noon rounded-[22px] sm:rounded-[26px] p-[2px] shadow-[0_28px_72px_-16px_rgba(254,238,0,0.42)]">
          <div className="relative overflow-hidden rounded-[20px] sm:rounded-[24px] bg-gradient-to-br from-[#120F03] via-[#1C1705] to-[#0A0904] px-4 py-5 sm:px-8 sm:py-8">
            <div aria-hidden="true" className="theme-grid-noon pointer-events-none absolute inset-0 opacity-90" />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 start-1/4 h-72 w-72 rounded-full bg-[#FEEE00]/18 blur-[100px]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 end-1/4 h-72 w-72 rounded-full bg-[#FF9900]/18 blur-[100px]"
            />
            <div
              aria-hidden="true"
              className="ai-cyber-scan pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[#FEEE00]/16 to-transparent"
            />

            {/* Corner Brackets */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-3 left-3 h-5 w-5 rounded-tl-md border-t-2 border-l-2 border-[#FEEE00]/85"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-3 right-3 h-5 w-5 rounded-tr-md border-t-2 border-r-2 border-[#FEEE00]/85"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-3 left-3 h-5 w-5 rounded-bl-md border-b-2 border-l-2 border-[#FF9900]/85"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-3 right-3 h-5 w-5 rounded-br-md border-b-2 border-r-2 border-[#FF9900]/85"
            />

            {/* Prominent Noon Brand Banner */}
            <div className="relative z-10 grid grid-cols-1 items-stretch gap-5 border-b border-[#FEEE00]/25 pb-5 sm:pb-7 lg:grid-cols-12 lg:gap-8">
              <div className="flex flex-col justify-center lg:col-span-7">
                <div className="flex flex-wrap items-center gap-3">
                  <div
                    className="inline-flex items-center gap-2.5 rounded-xl bg-[#FEEE00] px-3.5 py-2 text-[#090B10] shadow-[0_8px_24px_-4px_rgba(254,238,0,0.5)]"
                    dir="ltr"
                  >
                    <svg viewBox="0 0 36 36" className="h-6 w-6 shrink-0" fill="none" aria-hidden="true">
                      <path
                        d="M11 23V16C11 12.1 14.1 9 18 9C21.9 9 25 12.1 25 16V23"
                        stroke="#090B10"
                        strokeWidth="3.4"
                        strokeLinecap="round"
                      />
                      <path
                        d="M10.5 25.5C13.5 28 22.5 28 25.5 25.5"
                        stroke="#090B10"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                      />
                    </svg>
                    <span className="font-display text-lg font-black tracking-tight">noon · نون</span>
                  </div>

                  <span className="text-xs sm:text-sm font-bold text-[#FEF08A]">
                    {isEn
                      ? 'Official Noon Banner · Exclusive Cashback Codes'
                      : 'بنر نون الحصري · أكواد الاسترداد النقدي'}
                  </span>
                </div>

                <h2 className="mt-3.5 sm:mt-4 font-display text-2xl sm:text-3xl lg:text-[34px] font-black leading-[1.3] text-white [text-wrap:balance]">
                  {isEn ? (
                    <>
                      Enter the Code to Get{' '}
                      <span className="bg-gradient-to-r from-[#FEEE00] via-[#FACC15] to-[#FF9900] bg-clip-text text-transparent">
                        10% Cashback
                      </span>{' '}
                      on All Noon Products
                    </>
                  ) : (
                    <>
                      أدخل الكود للحصول على{' '}
                      <span className="bg-gradient-to-r from-[#FEEE00] via-[#FACC15] to-[#FF9900] bg-clip-text text-transparent">
                        كاش باك 10%
                      </span>{' '}
                      لكل منتجات نون
                    </>
                  )}
                </h2>

                <p className="mt-2.5 max-w-2xl text-xs sm:text-base leading-relaxed text-[#E2E8F0]">
                  {isEn
                    ? 'Copy any verified coupon code below and paste it at Noon checkout to earn 10% cashback across fragrances, electronics, laptops, and daily deals.'
                    : 'انسخ أي كود من الكوبونات الحصرية أدناه وأدخله في خانة رمز الخصم عند إتمام الطلب في نون للحصول على كاش باك 10% على العطور والإلكترونيات وجميع المنتجات.'}
                </p>

                {copiedCode && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="mt-3.5 inline-flex w-fit items-center gap-2 rounded-lg border border-[#34D399]/50 bg-[#052E16]/85 px-3.5 py-2 text-xs sm:text-sm font-bold text-[#6EE7B7] shadow-[0_8px_20px_-6px_rgba(16,185,129,0.45)]"
                  >
                    <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      {isEn
                        ? `Code ${copiedCode} copied! Paste it at Noon checkout for 10% cashback.`
                        : `تم نسخ الكود (${copiedCode}) بنجاح! أدخله عند الدفع في نون للحصول على كاش باك 10%.`}
                    </span>
                  </div>
                )}
              </div>

              <div className="lg:col-span-5">
                <div className="relative h-44 w-full overflow-hidden rounded-2xl border border-[#FEEE00]/45 bg-[#090B10] shadow-[0_18px_40px_-14px_rgba(254,238,0,0.45)] sm:h-52 lg:h-full lg:min-h-[210px]">
                  {!promoBannerError ? (
                    <ResilientImage
                      src={NOON_PROMO_BANNER_IMAGE}
                      alt={
                        isEn
                          ? 'Noon Cashback 10% Official Promotional Banner'
                          : 'بنر نون كاش باك 10% لكل منتجات نون'
                      }
                      onAllFailed={() => setPromoBannerError(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#FEEE00] via-[#FACC15] to-[#FF9900] p-6 text-center text-[#090B10]">
                      <span className="font-display text-3xl font-black" dir="ltr">
                        noon · نون
                      </span>
                      <span className="text-sm font-extrabold">
                        {isEn ? '10% Cashback on All Noon Products' : 'كاش باك 10% لكل منتجات نون'}
                      </span>
                    </div>
                  )}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090B10]/88 via-[#090B10]/20 to-transparent"
                  />
                  <div className="absolute inset-x-0 bottom-0 z-10 flex items-center justify-between gap-2 p-3.5 sm:p-4">
                    <span className="font-display text-sm sm:text-base font-black text-[#FEEE00]" dir="ltr">
                      noon · نون
                    </span>
                    <span className="rounded-md bg-[#FEEE00] px-2.5 py-1 text-[11px] sm:text-xs font-black text-[#090B10] tabular-nums shadow">
                      {isEn ? '10% CASHBACK' : 'كاش باك 10%'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* 3 Interactive Dazzling Coupon Cards */}
            <div className="relative z-10 mt-5 sm:mt-7 grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-3">
              {NOON_CASHBACK_COUPONS.map((coupon, index) => {
                const isCopied = copiedCode === coupon.code;
                const frameGradient =
                  index === 0
                    ? 'from-[#FEEE00] via-[#FF9900] to-[#FB7185]'
                    : index === 1
                      ? 'from-[#FACC15] via-[#FDE047] to-[#FF9900]'
                      : 'from-[#FB7185] via-[#FEEE00] to-[#F59E0B]';

                return (
                  <div
                    key={coupon.id}
                    className={`rounded-2xl bg-gradient-to-br ${frameGradient} p-[2px] shadow-[0_18px_42px_-12px_rgba(250,204,21,0.45)] transition-transform duration-200 hover:-translate-y-0.5`}
                  >
                    <article className="relative flex h-full flex-col justify-between overflow-hidden rounded-[14px] bg-gradient-to-b from-[#171408] via-[#100E07] to-[#0B0C12] p-4 sm:p-5">
                      {/* Classic Ticket Side Cutouts */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 -start-2.5 h-5 w-5 -translate-y-1/2 rounded-full border border-[#FACC15]/40 bg-[#120F03]"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 -end-2.5 h-5 w-5 -translate-y-1/2 rounded-full border border-[#FACC15]/40 bg-[#120F03]"
                      />

                      <div>
                        <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs font-bold text-[#FDE047]">
                          <span className="inline-flex items-center gap-1.5">
                            <Ticket className="h-3.5 w-3.5 text-[#FEEE00]" aria-hidden="true" />
                            <span>
                              {isEn ? '10% Cashback' : 'كاش باك 10%'}
                            </span>
                          </span>
                          <span aria-hidden="true" className="text-white/25">·</span>
                          <span className="text-[#CBD5E1] truncate">
                            {isEn ? 'All Noon Products' : 'كل منتجات نون'}
                          </span>
                        </div>

                        <h3 className="mt-2 font-display text-sm sm:text-base font-extrabold text-white">
                          {isEn ? coupon.titleEn : coupon.titleAr}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#CBD5E1]">
                          {isEn ? coupon.subtitleEn : coupon.subtitleAr}
                        </p>
                      </div>

                      <div className="mt-4 border-t border-dashed border-[#FEEE00]/35 pt-4">
                        <div
                          dir="ltr"
                          className="flex items-center justify-between gap-2 rounded-xl border border-[#FEEE00]/45 bg-[#07080D] px-3.5 py-2.5 shadow-inner"
                        >
                          <span className="text-[11px] font-semibold text-[#94A3B8]">
                            {isEn ? 'CODE' : 'الكود'}
                          </span>
                          <span className="font-mono text-xl sm:text-2xl font-black tracking-[0.22em] text-[#FEEE00] tabular-nums drop-shadow-[0_0_12px_rgba(254,238,0,0.45)]">
                            {coupon.code}
                          </span>
                        </div>

                        <div className="mt-3 grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => handleCopyCoupon(coupon.code)}
                            aria-label={
                              isEn
                                ? `Copy coupon code ${coupon.code}`
                                : `نسخ كود الخصم ${coupon.code}`
                            }
                            className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-extrabold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FEEE00] ${
                              isCopied
                                ? 'bg-[#10B981] text-[#052E16]'
                                : 'bg-[#FEEE00] text-[#090B10] hover:bg-[#FACC15]'
                            }`}
                          >
                            {isCopied ? (
                              <>
                                <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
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
                            href={coupon.applyUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => handleCopyCoupon(coupon.code)}
                            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-[#FACC15]/45 bg-[#1E1A09] px-3 py-2 text-xs font-bold text-[#FEF08A] transition-colors hover:border-[#FEEE00] hover:bg-[#2E270C] hover:text-white whitespace-nowrap"
                          >
                            <span>{isEn ? 'Shop Noon' : 'تسوق في نون'}</span>
                            <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          </a>
                        </div>
                      </div>
                    </article>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Luxury Perfumes Collection (Signature Perfumes) — Rose-Gold & Amber Velvet Theme */}
      <section
        id="signature-perfumes"
        className="mx-auto max-w-[1200px] px-3 py-5 sm:px-6 sm:py-12 lg:px-8 scroll-mt-20"
      >
        <div className="theme-frame-perfumes rounded-[20px] sm:rounded-[24px] p-[2px] shadow-[0_24px_64px_-18px_rgba(244,63,94,0.34)]">
          <div className="relative overflow-hidden rounded-[18px] sm:rounded-[22px] bg-gradient-to-br from-[#190913] via-[#260E1C] to-[#12060E] px-3.5 py-4 sm:px-8 sm:py-8">
            <div aria-hidden="true" className="theme-grid-perfumes pointer-events-none absolute inset-0 opacity-85" />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 left-1/4 h-64 w-64 rounded-full bg-[#FB7185]/18 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 right-1/4 h-64 w-64 rounded-full bg-[#F59E0B]/16 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="ai-cyber-scan pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[#FDA4AF]/14 to-transparent"
            />

            {/* Corner Brackets */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-3 left-3 h-5 w-5 rounded-tl-md border-t-2 border-l-2 border-[#FB7185]/75"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-3 right-3 h-5 w-5 rounded-tr-md border-t-2 border-r-2 border-[#FB7185]/75"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-3 left-3 h-5 w-5 rounded-bl-md border-b-2 border-l-2 border-[#FBBF24]/75"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-3 right-3 h-5 w-5 rounded-br-md border-b-2 border-r-2 border-[#FBBF24]/75"
            />

            {/* Animated Perfume Crystal Flacon Header */}
            <div className="relative z-10 mb-4 sm:mb-7 flex flex-wrap items-center justify-between gap-3 sm:gap-5 border-b border-[#FB7185]/20 pb-4 sm:pb-6">
              <div className="flex items-center gap-3 sm:gap-5 min-w-0">
                <div className="relative flex h-14 w-14 sm:h-24 sm:w-24 shrink-0 items-center justify-center">
                  <div
                    aria-hidden="true"
                    className="ai-orbit-spin absolute inset-0 rounded-full border border-dashed border-[#FB7185]/55 shadow-[0_0_24px_rgba(251,113,133,0.28)]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-2 rounded-full bg-gradient-to-br from-[#FB7185]/25 via-[#F472B6]/15 to-[#FBBF24]/25 blur-md"
                  />
                  <svg
                    viewBox="0 0 96 96"
                    className="ai-robot-float relative h-12 w-12 sm:h-[84px] sm:w-[84px] drop-shadow-[0_10px_18px_rgba(244,63,94,0.42)]"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient id="perfumeGlass" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#FFE4E6" />
                        <stop offset="50%" stopColor="#FDA4AF" />
                        <stop offset="100%" stopColor="#E11D48" />
                      </linearGradient>
                      <linearGradient id="perfumeCap" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#FEF08A" />
                        <stop offset="55%" stopColor="#FBBF24" />
                        <stop offset="100%" stopColor="#B45309" />
                      </linearGradient>
                    </defs>
                    {/* Glowing Aroma Sparkles */}
                    <path
                      d="M72 19 L73.5 23 L77.5 24.5 L73.5 26 L72 30 L70.5 26 L66.5 24.5 L70.5 23 Z"
                      fill="#FDE047"
                      className="ai-twinkle"
                    />
                    <path
                      d="M23 24 L24.5 28 L28.5 29.5 L24.5 31 L23 35 L21.5 31 L17.5 29.5 L21.5 28 Z"
                      fill="#FDA4AF"
                      className="ai-twinkle"
                    />
                    <circle cx="64" cy="17" r="2.2" fill="#FDE68A" className="ai-antenna-pulse" />
                    {/* Gold Cap & Collar */}
                    <rect x="39" y="16" width="18" height="12" rx="3" fill="url(#perfumeCap)" stroke="#FEF3C7" strokeWidth="1.2" />
                    <rect x="35" y="29" width="26" height="6" rx="2.5" fill="url(#perfumeCap)" />
                    {/* Crystal Flacon Body */}
                    <path
                      d="M28 37 L68 37 L76 54 L68 79 C67 82, 64 83, 61 83 L35 83 C32 83, 29 82, 28 79 L20 54 Z"
                      fill="url(#perfumeGlass)"
                      fillOpacity="0.92"
                      stroke="#FFE4E6"
                      strokeWidth="1.6"
                      strokeLinejoin="round"
                    />
                    {/* Inner Crystal Label Plate */}
                    <rect x="34" y="49" width="28" height="21" rx="4" fill="#190913" fillOpacity="0.82" stroke="#FBBF24" strokeWidth="1.2" />
                    <polygon points="48,53 53,59.5 48,66 43,59.5" fill="#FDE047" className="ai-antenna-pulse" />
                  </svg>
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5">
                    <h2 className="font-display text-lg sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-[#FFF1F2] via-[#FDA4AF] to-[#FDE047] bg-clip-text text-transparent">
                      {isEn ? (
                        'Signature Perfumes'
                      ) : (
                        <>
                          عطور مميزة · <span dir="ltr">Signature Perfumes</span>
                        </>
                      )}
                    </h2>
                    <span className="inline-flex items-center gap-1 rounded-md border border-[#FB7185]/45 bg-[#FB7185]/15 px-2 py-0.5 text-[10px] sm:text-[11px] font-bold text-[#FECDD3] shadow-[0_0_14px_rgba(251,113,133,0.25)]">
                      <Sparkles className="h-3 w-3" aria-hidden="true" />
                      <span>{isEn ? 'Luxury Scents' : 'عطور فاخرة'}</span>
                    </span>
                  </div>
                  <p className="mt-1 max-w-2xl text-[11px] sm:text-sm text-[#E2E8F0]">
                    {isEn
                      ? 'Handpicked luxury fragrances crafted to complement every mood and occasion.'
                      : 'تشكيلة مختارة بعناية من أرقى العطور الفاخرة لتلائم كل المناسبات.'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                <span className="tabular-nums rounded-lg border border-[#4C0519] bg-[#240B16]/90 px-2.5 py-1 sm:px-3 sm:py-1.5 text-[11px] sm:text-sm font-bold text-[#FECDD3] whitespace-nowrap">
                  {isEn ? `${fragrances.length} Perfumes` : `${fragrances.length} عطور`}
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => scrollStripContainer(perfumeStripRef.current, 'prev')}
                    aria-label={isEn ? 'Scroll perfumes backward' : 'التمرير لليمين في شريط العطور'}
                    className="inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg border border-[#FB7185]/35 bg-[#240B16]/90 text-[#FECDD3] transition-all hover:border-[#FB7185] hover:bg-[#4C0519]/70 hover:text-white"
                  >
                    {isRtl ? (
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollStripContainer(perfumeStripRef.current, 'next')}
                    aria-label={isEn ? 'Scroll perfumes forward' : 'التمرير لليسار في شريط العطور'}
                    className="inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg border border-[#FB7185]/35 bg-[#240B16]/90 text-[#FECDD3] transition-all hover:border-[#FB7185] hover:bg-[#4C0519]/70 hover:text-white"
                  >
                    {isRtl ? (
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div
              ref={perfumeStripRef}
              className="relative z-10 flex flex-row gap-3 sm:gap-5 overflow-x-auto px-1 pt-1.5 pb-3 snap-x snap-mandatory custom-scrollbar"
            >
              {fragrances.map((item) => {
                const hasImage = Boolean(item.imageUrl) && !failedImages[item.id];
                const localized = getLocalizedFragranceFields(item, lang);
                const displayPrice = formatNoonPrice(item.priceLabel, lang, currency, liveFxRates);
                const displayOriginal = formatNoonPrice(item.originalPriceLabel, lang, currency, liveFxRates);
                const displayDiscount = formatNoonDiscount(item.discountLabel, lang);

                const isContainedImage = Boolean(
                  item.imageUrl &&
                    (item.imageUrl.startsWith('http') ||
                      item.imageUrl.startsWith('/') ||
                      item.imageUrl.startsWith('data:')),
                );

                return (
                  <div
                    key={item.id}
                    className="w-[226px] sm:w-[288px] shrink-0 snap-start flex rounded-2xl p-[1.5px] bg-gradient-to-b from-[#FB7185]/60 via-[#F472B6]/40 to-[#FBBF24]/30 shadow-[0_12px_32px_-12px_rgba(251,113,133,0.4)] transition-all duration-300 hover:shadow-[0_18px_42px_-10px_rgba(251,113,133,0.65)]"
                  >
                    <article className="obsidian-card-glow group w-full flex flex-col overflow-hidden rounded-[14px] bg-[#0D101A] transition-[transform,box-shadow] duration-200 ease-out will-change-transform hover:scale-[1.02] hover:-translate-y-0.5">
                      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-white/10 bg-[#080A11]">
                        <a
                          href={item.affiliateUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={isEn ? `View ${localized.title}` : `عرض ${localized.title}`}
                          className="relative block h-full w-full overflow-hidden"
                        >
                          {hasImage ? (
                            <>
                              {isContainedImage && (
                                <ResilientImage
                                  src={item.imageUrl}
                                  alt=""
                                  aria-hidden="true"
                                  className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-85 blur-xl saturate-125"
                                />
                              )}
                              <ResilientImage
                                src={item.imageUrl}
                                alt={localized.title}
                                onAllFailed={() =>
                                  setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                                }
                                className={`relative z-10 h-full w-full transition-transform duration-300 group-hover:scale-[1.03] ${
                                  isContainedImage ? 'object-contain' : 'object-cover'
                                }`}
                              />
                            </>
                          ) : (
                            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#190913] to-[#260E1C] p-4 sm:p-6 text-center">
                              <Sparkles className="h-8 w-8 sm:h-9 sm:w-9 text-[#FB7185]" aria-hidden="true" />
                              <span className="text-xs font-semibold text-[#FECDD3]">
                                {localized.title}
                              </span>
                            </div>
                          )}
                        </a>
                      </div>

                      <div className="flex flex-1 flex-col p-3.5 sm:p-6">
                        <div className="text-[11px] sm:text-xs font-medium text-[#FDA4AF]">
                          <span>
                            {isEn ? (
                              'Signature Perfumes'
                            ) : (
                              <>
                                عطور مميزة · <span dir="ltr">Signature Perfumes</span>
                              </>
                            )}
                          </span>
                        </div>

                        <h3 className="mt-1.5 sm:mt-2 font-display text-base sm:text-lg font-extrabold text-[#F8FAFC] line-clamp-2">
                          {localized.title}
                        </h3>

                        {(displayPrice || displayOriginal || displayDiscount) && (
                          <div className="mt-1.5 sm:mt-2 flex flex-wrap items-baseline gap-1.5 sm:gap-2">
                            {displayPrice && (
                              <span
                                dir="ltr"
                                className="text-base sm:text-lg font-extrabold text-[#FDA4AF] tabular-nums"
                              >
                                {displayPrice}
                              </span>
                            )}
                            {displayOriginal && (
                              <span
                                dir="ltr"
                                className="text-xs sm:text-sm text-[#71717A] line-through tabular-nums"
                              >
                                {displayOriginal}
                              </span>
                            )}
                            {(displayPrice || displayOriginal) && displayDiscount && (
                              <span aria-hidden="true" className="text-[#475569]">
                                ·
                              </span>
                            )}
                            {displayDiscount && (
                              <span className="text-xs font-bold text-[#34D399] tabular-nums">
                                {displayDiscount}
                              </span>
                            )}
                          </div>
                        )}

                        <p className="mt-2 flex-1 text-xs sm:text-sm leading-relaxed text-[#CBD5E1] line-clamp-3">
                          {localized.subtitle}
                        </p>

                        <div className="mt-3.5 sm:mt-5 flex items-center gap-2 border-t border-white/10 pt-3 sm:pt-4">
                          <a
                            href={item.affiliateUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[38px] sm:min-h-[42px] flex-1 items-center justify-center gap-1.5 sm:gap-2 rounded-lg border border-[#FB7185]/45 bg-[#2A0E1B] px-3 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-bold text-white transition-colors hover:border-[#FB7185] hover:bg-[#3B1325] whitespace-nowrap"
                          >
                            <span>{isEn ? 'Buy Fragrance Now' : 'شراء العطر الآن'}</span>
                            <ExternalLink className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#FB7185]" aria-hidden="true" />
                          </a>
                        </div>
                      </div>
                    </article>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Section 2.5: Selected Noon Products (بعض من منتجات نون) — Noon Solar Yellow & Express Bolt Theme */}
      {NOON_SELECTED_PRODUCTS.length > 0 && (
        <section
          id="noon-products"
          className="mx-auto max-w-[1200px] px-3 pb-8 sm:px-6 sm:pb-12 lg:px-8 scroll-mt-20"
        >
          <div className="theme-frame-noon rounded-[20px] sm:rounded-[24px] p-[2px] shadow-[0_24px_64px_-18px_rgba(250,204,21,0.34)]">
            <div className="relative overflow-hidden rounded-[18px] sm:rounded-[22px] bg-gradient-to-br from-[#141104] via-[#1E1906] to-[#0F0D04] px-3.5 py-4 sm:px-8 sm:py-8">
              <div aria-hidden="true" className="theme-grid-noon pointer-events-none absolute inset-0 opacity-85" />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 left-1/4 h-64 w-64 rounded-full bg-[#FACC15]/18 blur-3xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 right-1/4 h-64 w-64 rounded-full bg-[#FF9900]/18 blur-3xl"
              />
              <div
                aria-hidden="true"
                className="ai-cyber-scan pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[#FDE047]/14 to-transparent"
              />

              {/* Corner Brackets */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-3 left-3 h-5 w-5 rounded-tl-md border-t-2 border-l-2 border-[#FACC15]/80"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-3 right-3 h-5 w-5 rounded-tr-md border-t-2 border-r-2 border-[#FACC15]/80"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-3 left-3 h-5 w-5 rounded-bl-md border-b-2 border-l-2 border-[#FF9900]/80"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-3 right-3 h-5 w-5 rounded-br-md border-b-2 border-r-2 border-[#FF9900]/80"
              />

              {/* Animated Noon Crescent & Flash Express Mascot Header */}
              <div className="relative z-10 mb-4 sm:mb-7 flex flex-wrap items-center justify-between gap-3 sm:gap-5 border-b border-[#FACC15]/22 pb-4 sm:pb-6">
                <div className="flex items-center gap-3 sm:gap-5 min-w-0">
                  <div className="relative flex h-14 w-14 sm:h-24 sm:w-24 shrink-0 items-center justify-center">
                    <div
                      aria-hidden="true"
                      className="ai-orbit-spin absolute inset-0 rounded-full border border-dashed border-[#FACC15]/60 shadow-[0_0_24px_rgba(250,204,21,0.3)]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-2 rounded-full bg-gradient-to-br from-[#FACC15]/25 via-[#FF9900]/15 to-[#FDE047]/25 blur-md"
                    />
                    <svg
                      viewBox="0 0 96 96"
                      className="ai-robot-float relative h-12 w-12 sm:h-[84px] sm:w-[84px] drop-shadow-[0_10px_18px_rgba(250,204,21,0.45)]"
                      aria-hidden="true"
                    >
                      <defs>
                        <linearGradient id="noonCoin" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#FEF08A" />
                          <stop offset="50%" stopColor="#FACC15" />
                          <stop offset="100%" stopColor="#EA580C" />
                        </linearGradient>
                      </defs>
                      {/* Noon Solar Disc */}
                      <circle cx="48" cy="48" r="30" fill="url(#noonCoin)" stroke="#FEF9C3" strokeWidth="2" />
                      <circle cx="48" cy="48" r="24" fill="#181405" />
                      {/* Stylized Crescent + Express Flash */}
                      <path
                        d="M52 29 A18 18 0 1 0 65 56 A14 14 0 1 1 52 29 Z"
                        fill="#FACC15"
                      />
                      <polygon
                        points="56,30 47,47 54,47 50,62 64,43 56,43"
                        fill="#FF9900"
                        stroke="#FEF9C3"
                        strokeWidth="1"
                        className="ai-antenna-pulse"
                      />
                      {/* Orbiting Sparkles */}
                      <circle cx="20" cy="24" r="2.8" fill="#FEF08A" className="ai-twinkle" />
                      <circle cx="77" cy="72" r="2.5" fill="#FF9900" className="ai-twinkle" />
                    </svg>
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5">
                      <h2 className="font-display text-lg sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-[#FEFCE8] via-[#FDE047] to-[#FF9900] bg-clip-text text-transparent">
                        {isEn ? 'Selected Noon Products' : 'بعض من منتجات نون'}
                      </h2>
                      <span className="inline-flex items-center gap-1 rounded-md border border-[#FACC15]/45 bg-[#FACC15]/15 px-2 py-0.5 text-[10px] sm:text-[11px] font-bold text-[#FEF08A] shadow-[0_0_14px_rgba(250,204,21,0.24)]">
                        <Sparkles className="h-3 w-3" aria-hidden="true" />
                        <span>{isEn ? 'Noon Express' : 'عروض نون إكسبرس'}</span>
                      </span>
                    </div>
                    <p className="mt-1 max-w-2xl text-[11px] sm:text-sm text-[#E2E8F0]">
                      {isEn
                        ? 'Handpicked flagship devices and standout offers available directly on Noon.'
                        : 'تشكيلة مختارة من أبرز الأجهزة والمنتجات المميزة المتوفرة على متجر نون بعروض حصرية.'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                  <span className="tabular-nums rounded-lg border border-[#422006] bg-[#1D1604]/90 px-2.5 py-1 sm:px-3 sm:py-1.5 text-[11px] sm:text-sm font-bold text-[#FEF08A] whitespace-nowrap">
                    {isEn
                      ? `${NOON_SELECTED_PRODUCTS.length} item${NOON_SELECTED_PRODUCTS.length === 1 ? '' : 's'}`
                      : `${NOON_SELECTED_PRODUCTS.length} ${
                          NOON_SELECTED_PRODUCTS.length === 1
                            ? 'منتج'
                            : NOON_SELECTED_PRODUCTS.length <= 10
                              ? 'منتجات'
                              : 'منتجاً'
                        }`}
                  </span>

                  {NOON_SELECTED_PRODUCTS.length > 1 && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => scrollStripContainer(noonProductsStripRef.current, 'prev')}
                        aria-label={isEn ? 'Scroll Noon products backward' : 'التمرير لليمين في منتجات نون'}
                        className="inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg border border-[#FACC15]/35 bg-[#1D1604]/90 text-[#FEF08A] transition-all hover:border-[#FACC15] hover:bg-[#422006]/70 hover:text-white"
                      >
                        {isRtl ? (
                          <ChevronRight className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => scrollStripContainer(noonProductsStripRef.current, 'next')}
                        aria-label={isEn ? 'Scroll Noon products forward' : 'التمرير لليسار في منتجات نون'}
                        className="inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg border border-[#FACC15]/35 bg-[#1D1604]/90 text-[#FEF08A] transition-all hover:border-[#FACC15] hover:bg-[#422006]/70 hover:text-white"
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

              <div
                ref={noonProductsStripRef}
                className="relative z-10 flex flex-row gap-3 sm:gap-5 overflow-x-auto px-1 pt-1.5 pb-3 snap-x snap-mandatory custom-scrollbar"
              >
                {NOON_SELECTED_PRODUCTS.map((item) => {
                  const hasImage = Boolean(item.imageUrl) && !failedImages[item.id];
                  const localized = getLocalizedNoonProductFields(item, lang);
                  const displayPrice = formatNoonPrice(item.priceLabel, lang, currency, liveFxRates);
                  const displayOriginal = formatNoonPrice(item.originalPriceLabel, lang, currency, liveFxRates);
                  const displayDiscount = formatNoonDiscount(item.discountLabel, lang);

                  return (
                    <div
                      key={item.id}
                      className="w-[226px] sm:w-[300px] shrink-0 snap-start flex rounded-2xl p-[1.5px] bg-gradient-to-b from-[#FACC15]/65 via-[#FF9900]/45 to-[#FDE047]/30 shadow-[0_12px_32px_-12px_rgba(250,204,21,0.38)] transition-all duration-300 hover:shadow-[0_18px_42px_-10px_rgba(250,204,21,0.68)]"
                    >
                      <article className="obsidian-card-glow group w-full flex flex-col overflow-hidden rounded-[14px] bg-[#0D101A] transition-[transform,box-shadow] duration-200 ease-out will-change-transform hover:scale-[1.02] hover:-translate-y-0.5">
                        <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-white/10 bg-[#080A11]">
                          <a
                            href={item.affiliateUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={isEn ? `View ${localized.title}` : `عرض ${localized.title}`}
                            className="relative block h-full w-full overflow-hidden"
                          >
                            {hasImage ? (
                              <>
                                <ResilientImage
                                  src={item.imageUrl}
                                  alt=""
                                  aria-hidden="true"
                                  className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-85 blur-xl saturate-125"
                                />
                                <ResilientImage
                                  src={item.imageUrl}
                                  alt={localized.title}
                                  onAllFailed={() =>
                                    setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                                  }
                                  className="relative z-10 h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                                />
                              </>
                            ) : (
                              <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#14140B] p-4 sm:p-6 text-center">
                                <Sparkles className="h-8 w-8 sm:h-9 sm:w-9 text-[#FACC15]" aria-hidden="true" />
                                <span className="text-xs font-semibold text-[#FEF08A]">
                                  {localized.title}
                                </span>
                              </div>
                            )}
                          </a>
                        </div>

                        <div className="flex flex-1 flex-col p-3.5 sm:p-6 bg-[#0D101A]">
                          <div className="text-[11px] sm:text-xs font-medium text-[#FBBF24]">
                            <span>{localized.categoryLabel}</span>
                          </div>

                          <h3 className="mt-1.5 sm:mt-2 font-display text-base sm:text-lg font-extrabold text-[#F8FAFC] line-clamp-2">
                            {localized.title}
                          </h3>

                          {(displayPrice || displayOriginal || displayDiscount) && (
                            <div className="mt-1.5 sm:mt-2 flex flex-wrap items-baseline gap-1.5 sm:gap-2">
                              {displayPrice && (
                                <span
                                  dir="ltr"
                                  className="text-base sm:text-lg font-extrabold text-[#FBBF24] tabular-nums"
                                >
                                  {displayPrice}
                                </span>
                              )}
                              {displayOriginal && (
                                <span
                                  dir="ltr"
                                  className="text-xs sm:text-sm text-[#71717A] line-through tabular-nums"
                                >
                                  {displayOriginal}
                                </span>
                              )}
                              {(displayPrice || displayOriginal) && displayDiscount && (
                                <span aria-hidden="true" className="text-[#475569]">
                                  ·
                                </span>
                              )}
                              {displayDiscount && (
                                <span className="text-xs font-bold text-[#34D399] tabular-nums">
                                  {displayDiscount}
                                </span>
                              )}
                            </div>
                          )}

                          <p className="mt-2 flex-1 text-xs sm:text-sm leading-relaxed text-[#CBD5E1] line-clamp-3">
                            {localized.subtitle}
                          </p>

                          <div className="mt-3.5 sm:mt-5 flex items-center gap-2 border-t border-white/10 pt-3 sm:pt-4">
                            <a
                              href={item.affiliateUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-[38px] sm:min-h-[42px] flex-1 items-center justify-center gap-1.5 sm:gap-2 rounded-lg bg-[#FF9900] px-3 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-bold text-[#090B10] transition-colors hover:bg-[#FBBF24] whitespace-nowrap"
                            >
                              <span>{isEn ? 'Order Product Now' : 'طلب المنتج الآن'}</span>
                              <ExternalLink className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                            </a>
                          </div>
                        </div>
                      </article>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Section 3: Noon Daily Deals Portal Banner (UAE & KSA) */}
      <section
        id="daily-deals"
        className="relative overflow-hidden border-t border-[#FACC15]/25 bg-gradient-to-br from-[#121008] via-[#18181B] to-[#110F0A] py-8 sm:py-16 text-white scroll-mt-20"
      >
        <div aria-hidden="true" className="theme-grid-noon pointer-events-none absolute inset-0 opacity-60" />
        <div className="relative z-10 mx-auto max-w-[1200px] px-3 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 sm:gap-6 border-b border-[#FACC15]/20 pb-4 sm:pb-6">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-md border border-[#FF9900]/40 bg-[#FF9900]/12 px-2.5 py-0.5 text-xs font-bold text-[#FDE047]">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                <span>
                  {isEn
                    ? 'All-in-One Deals & Flagship Stores'
                    : 'المتجر الشامل والعروض الكبرى'}
                </span>
              </div>
              <h2 className="mt-2 font-display text-xl sm:text-3xl font-extrabold bg-gradient-to-r from-[#FFFFFF] via-[#FDE047] to-[#FF9900] bg-clip-text text-transparent">
                {isEn ? (
                  'Noon Daily Deals'
                ) : (
                  <>
                    عروض نون الكبرى / <span dir="ltr">Daily Deals</span>
                  </>
                )}
              </h2>
              <p className="mt-1.5 sm:mt-2 max-w-2xl text-xs sm:text-base text-[#D4D4D8]">
                {isEn
                  ? 'Browse thousands of exclusive daily deals at unbeatable prices.'
                  : 'تصفح آلاف المنتجات والعروض اليومية الحصرية بأفضل الأسعار.'}
              </p>
            </div>

            <button
              type="button"
              onClick={onSwitchToMainStore}
              className="inline-flex min-h-[38px] sm:min-h-[40px] items-center gap-2 rounded-lg border border-[#FACC15]/40 bg-[#27272A]/90 px-3.5 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-semibold text-white transition-all hover:border-[#FACC15] hover:bg-[#3F3F46] whitespace-nowrap shrink-0"
            >
              <Store className="h-4 w-4 text-[#FACC15]" aria-hidden="true" />
              <span>{isEn ? 'Back to Main Store' : 'العودة إلى المتجر الرئيسي'}</span>
            </button>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#FEEE00]/35 bg-[#1B1707]/90 px-4 py-3">
            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-bold text-white">
              <span className="rounded bg-[#FEEE00] px-2 py-0.5 text-xs font-black text-[#090B10]" dir="ltr">
                noon · نون
              </span>
              <span>
                {isEn
                  ? 'Enter the code to get 10% Cashback on all Noon products:'
                  : 'أدخل الكود للحصول على كاش باك 10% لكل منتجات نون:'}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {NOON_CASHBACK_COUPONS.map((coupon) => {
                const isCopied = copiedCode === coupon.code;
                return (
                  <button
                    key={coupon.id}
                    type="button"
                    onClick={() => handleCopyCoupon(coupon.code)}
                    className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs font-black tracking-wider transition-colors whitespace-nowrap ${
                      isCopied
                        ? 'border-[#34D399] bg-[#10B981] text-[#052E16]'
                        : 'border-[#FEEE00]/60 bg-[#0B0C12] text-[#FEEE00] hover:bg-[#FEEE00] hover:text-[#090B10]'
                    }`}
                  >
                    <span>{coupon.code}</span>
                    {isCopied ? (
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 sm:mt-8 grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
            {NOON_DEAL_PORTALS.map((rawPortal, index) => {
              const isPrimary = index === 0;
              const portal = getLocalizedPortalFields(rawPortal, lang);
              return (
                <div
                  key={portal.id}
                  className="theme-frame-noon rounded-2xl p-[1.5px] shadow-[0_14px_38px_-14px_rgba(250,204,21,0.32)] transition-transform duration-200 ease-out hover:scale-[1.015] hover:-translate-y-0.5"
                >
                  <article className="flex h-full flex-col justify-between rounded-[14px] bg-gradient-to-br from-[#1C190B] to-[#23211B] p-4 sm:p-7">
                    <div>
                      <div className="text-xs font-semibold text-[#FDE047]">
                        {portal.regionLabel}
                      </div>
                      <h3 className="mt-1.5 sm:mt-2 font-display text-lg sm:text-2xl font-extrabold text-white">
                        {portal.title}
                      </h3>
                      <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#D4D4D8]">
                        {portal.subtitle}
                      </p>
                    </div>

                    <div className="mt-4 sm:mt-6 flex flex-wrap items-center gap-3 pt-4 sm:pt-5 border-t border-[#FACC15]/20">
                      <a
                        href={portal.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex min-h-[42px] sm:min-h-[44px] w-full items-center justify-center gap-2 rounded-lg px-5 py-2 sm:px-6 sm:py-2.5 text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
                          isPrimary
                            ? 'bg-[#FF9900] text-[#18181B] hover:bg-[#F59E0B]'
                            : 'bg-[#FFFFFF] text-[#18181B] hover:bg-[#F4F4F2]'
                        }`}
                      >
                        <span>{portal.ctaLabel}</span>
                        <ExternalLink className="h-4 w-4" aria-hidden="true" />
                      </a>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
