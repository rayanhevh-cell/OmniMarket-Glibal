import { useRef } from 'react';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import {
  isArabicLang,
  isRtlLang,
  type StoreCurrency,
  type StoreLang,
  type TranslatedProductCopy,
} from '../data/i18n';
import type { Product } from '../data/products';
import { ProductCard } from './ProductCard';

interface AiRobotSectionProps {
  lang: StoreLang;
  currency?: StoreCurrency;
  liveFxRates?: Record<string, number>;
  translatedCatalog?: Record<string, TranslatedProductCopy>;
  products: Product[];
  savedIds: string[];
  onToggleSave: (id: string) => void;
  onQuickView: (product: Product) => void;
  compareIds?: string[];
  onToggleCompare?: (id: string) => void;
}

export function AiRobotSection({
  lang,
  currency,
  liveFxRates,
  translatedCatalog,
  products,
  savedIds,
  onToggleSave,
  onQuickView,
  compareIds = [],
  onToggleCompare,
}: AiRobotSectionProps) {
  const stripRef = useRef<HTMLDivElement | null>(null);
  const isEn = !isArabicLang(lang);
  const isRtl = isRtlLang(lang);

  if (products.length === 0) return null;

  const scrollStrip = (direction: 'prev' | 'next') => {
    if (!stripRef.current) return;
    const distance = 310;
    const signedOffset = direction === 'next' ? (isRtl ? -distance : distance) : isRtl ? distance : -distance;
    stripRef.current.scrollBy({ left: signedOffset, behavior: 'smooth' });
  };

  const countLabel = isEn
    ? `${products.length} item${products.length === 1 ? '' : 's'}`
    : `${products.length} ${products.length === 1 ? 'منتج' : products.length <= 10 ? 'منتجات' : 'منتجاً'}`;

  return (
    <section
      id="ai-products"
      className="mx-auto max-w-[1200px] px-3 pb-10 sm:px-6 sm:pb-14 lg:px-8 scroll-mt-20"
    >
      {/* Animated Neon Robot Chassis */}
      <div className="ai-neon-frame rounded-[20px] sm:rounded-[24px] p-[2px] shadow-[0_24px_64px_-18px_rgba(6,182,212,0.35)]">
        <div className="relative overflow-hidden rounded-[18px] sm:rounded-[22px] bg-gradient-to-br from-[#070B16] via-[#0E1629] to-[#08101E] px-3.5 py-4 sm:px-8 sm:py-8">
          {/* Futuristic Circuit Grid & Sweeping Hologram Light */}
          <div aria-hidden="true" className="ai-cyber-grid pointer-events-none absolute inset-0 opacity-80" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/4 h-64 w-64 rounded-full bg-[#06B6D4]/15 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 right-1/4 h-64 w-64 rounded-full bg-[#6366F1]/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="ai-cyber-scan pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[#22D3EE]/12 to-transparent"
          />

          {/* Metallic Robotic Corner Brackets */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-3 left-3 h-5 w-5 rounded-tl-md border-t-2 border-l-2 border-[#22D3EE]/70"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-3 right-3 h-5 w-5 rounded-tr-md border-t-2 border-r-2 border-[#22D3EE]/70"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 left-3 h-5 w-5 rounded-bl-md border-b-2 border-l-2 border-[#818CF8]/70"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 right-3 h-5 w-5 rounded-br-md border-b-2 border-r-2 border-[#818CF8]/70"
          />

          {/* Robotic Companion Header */}
          <div className="relative z-10 mb-4 sm:mb-7 flex flex-wrap items-center justify-between gap-3 sm:gap-5 border-b border-[#22D3EE]/20 pb-4 sm:pb-6">
            <div className="flex items-center gap-3 sm:gap-5 min-w-0">
              {/* Animated Floating SVG Robot */}
              <div className="group/bot relative flex h-14 w-14 sm:h-24 sm:w-24 shrink-0 items-center justify-center">
                {/* Rotating Orbital Energy Ring */}
                <div
                  aria-hidden="true"
                  className="ai-orbit-spin absolute inset-0 rounded-full border border-dashed border-[#22D3EE]/50 shadow-[0_0_24px_rgba(34,211,238,0.22)]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-2 rounded-full bg-gradient-to-br from-[#06B6D4]/25 via-[#3B82F6]/15 to-[#6366F1]/25 blur-md transition-opacity duration-300 group-hover/bot:opacity-100"
                />

                <svg
                  viewBox="0 0 96 96"
                  className="ai-robot-float relative h-12 w-12 sm:h-[84px] sm:w-[84px] drop-shadow-[0_10px_18px_rgba(6,182,212,0.4)]"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="aiBotMetal" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#F8FAFC" />
                      <stop offset="50%" stopColor="#CBD5E1" />
                      <stop offset="100%" stopColor="#94A3B8" />
                    </linearGradient>
                    <linearGradient id="aiBotVisor" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#09111F" />
                      <stop offset="100%" stopColor="#16223B" />
                    </linearGradient>
                    <linearGradient id="aiBotGlow" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#22D3EE" />
                      <stop offset="100%" stopColor="#818CF8" />
                    </linearGradient>
                  </defs>

                  {/* Antenna */}
                  <line x1="48" y1="22" x2="48" y2="11" stroke="#94A3B8" strokeWidth="3.2" strokeLinecap="round" />
                  <circle cx="48" cy="9" r="5" fill="#22D3EE" className="ai-antenna-pulse" />
                  <circle cx="48" cy="9" r="2.2" fill="#ECFEFF" />

                  {/* Robotic Headphones / Side Pods */}
                  <rect x="11" y="38" width="9" height="22" rx="4.5" fill="url(#aiBotGlow)" />
                  <rect x="76" y="38" width="9" height="22" rx="4.5" fill="url(#aiBotGlow)" />

                  {/* Robot Head Shell */}
                  <rect
                    x="18"
                    y="22"
                    width="60"
                    height="50"
                    rx="18"
                    fill="url(#aiBotMetal)"
                    stroke="#E2E8F0"
                    strokeWidth="1.5"
                  />

                  {/* Dark Glass Visor */}
                  <rect
                    x="25"
                    y="31"
                    width="46"
                    height="27"
                    rx="10"
                    fill="url(#aiBotVisor)"
                    stroke="#22D3EE"
                    strokeOpacity="0.65"
                    strokeWidth="1.4"
                  />

                  {/* Animated Glowing Digital Eyes */}
                  <g className="ai-robot-blink">
                    <rect x="33" y="38" width="10" height="12" rx="5" fill="#22D3EE" />
                    <rect x="53" y="38" width="10" height="12" rx="5" fill="#22D3EE" />
                    <circle cx="36" cy="41.5" r="2" fill="#ECFEFF" />
                    <circle cx="56" cy="41.5" r="2" fill="#ECFEFF" />
                  </g>

                  {/* Friendly Cyber Smile Wave */}
                  <path
                    d="M39 63 Q48 68 57 63"
                    fill="none"
                    stroke="#0F172A"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />

                  {/* Hover Thruster / Neck Collar */}
                  <rect x="35" y="73" width="26" height="6" rx="3" fill="url(#aiBotGlow)" />
                  <ellipse cx="48" cy="84" rx="16" ry="3.2" fill="#22D3EE" fillOpacity="0.45" className="ai-antenna-pulse" />
                </svg>
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5">
                  <h3 className="font-display text-lg sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-[#F0F9FF] via-[#67E8F9] to-[#A5B4FC] bg-clip-text text-transparent">
                    {isEn ? 'AI Products' : 'منتجات AI'}
                  </h3>
                  <span className="inline-flex items-center gap-1 rounded-md border border-[#22D3EE]/40 bg-[#22D3EE]/10 px-2 py-0.5 text-[10px] sm:text-[11px] font-bold text-[#67E8F9] shadow-[0_0_14px_rgba(34,211,238,0.2)]">
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    <span>{isEn ? 'Smart Tech' : 'تقنية ذكية'}</span>
                  </span>
                </div>
                <p className="mt-1 text-[11px] sm:text-sm text-[#CBD5E1]">
                  {isEn
                    ? 'Next-gen AI wearables, smart vision, and intelligent gadgets engineered for everyday life'
                    : 'ركن متطور لأحدث الأجهزة الذكية والابتكارات المدعومة بالذكاء الاصطناعي'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <span className="tabular-nums rounded-lg border border-[#334155] bg-[#0F172A]/85 px-2.5 py-1 sm:px-3 sm:py-1.5 text-[11px] sm:text-sm font-bold text-[#67E8F9] whitespace-nowrap">
                {countLabel}
              </span>

              {products.length > 1 && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => scrollStrip('prev')}
                    aria-label={
                      isEn ? 'Scroll AI products backward' : 'التمرير لليمين في شريط منتجات AI'
                    }
                    className="inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg border border-[#22D3EE]/35 bg-[#0F172A]/90 text-[#67E8F9] transition-all hover:border-[#22D3EE] hover:bg-[#164E63]/50 hover:text-white"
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
                    aria-label={
                      isEn ? 'Scroll AI products forward' : 'التمرير لليسار في شريط منتجات AI'
                    }
                    className="inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg border border-[#22D3EE]/35 bg-[#0F172A]/90 text-[#67E8F9] transition-all hover:border-[#22D3EE] hover:bg-[#164E63]/50 hover:text-white"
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

          {/* Glowing Holographic Product Showcase Bay */}
          <div
            ref={stripRef}
            className="relative z-10 flex flex-row gap-3 sm:gap-5 overflow-x-auto px-1 pt-1.5 pb-3 snap-x snap-mandatory custom-scrollbar"
          >
            {products.map((product) => (
              <div
                key={product.id}
                className="group/bay relative w-[222px] sm:w-[286px] shrink-0 snap-start rounded-2xl p-[1.5px] bg-gradient-to-b from-[#22D3EE]/55 via-[#6366F1]/40 to-[#22D3EE]/25 shadow-[0_12px_32px_-12px_rgba(34,211,238,0.4)] transition-all duration-300 hover:shadow-[0_18px_42px_-10px_rgba(34,211,238,0.65)] [&>article]:w-full [&>article]:border-transparent [&>article]:rounded-[14px]"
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
      </div>
    </section>
  );
}
