import { useEffect } from 'react';
import { ExternalLink, Scale, Sparkles, Trash2, X } from 'lucide-react';
import {
  formatProductPrimaryPrice,
  getLocalizedOriginLabel,
  getLocalizedProductFields,
  getLocalizedSectionLabel,
  isArabicLang,
  isRtlLang,
  tUi,
  type StoreCurrency,
  type StoreLang,
  type TranslatedProductCopy,
} from '../data/i18n';
import type { Product } from '../data/products';
import { ResilientImage } from './ResilientImage';

interface CompareModalProps {
  lang: StoreLang;
  currency?: StoreCurrency;
  liveFxRates?: Record<string, number>;
  translatedCatalog?: Record<string, TranslatedProductCopy>;
  isOpen: boolean;
  products: Product[];
  onClose: () => void;
  onRemove: (id: string) => void;
  onClearAll: () => void;
}

export function CompareModal({
  lang,
  currency,
  liveFxRates,
  translatedCatalog,
  isOpen,
  products,
  onClose,
  onRemove,
  onClearAll,
}: CompareModalProps) {
  const isEn = !isArabicLang(lang);
  const isRtl = isRtlLang(lang);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const pricedProducts = products.filter((p) => p.priceDa > 0);
  const lowestPriceDa =
    pricedProducts.length > 1
      ? Math.min(...pricedProducts.map((p) => p.priceDa))
      : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[90dvh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0B0E17] text-[#F4F4F5] shadow-[0_24px_80px_rgba(0,0,0,0.85),0_0_50px_rgba(34,211,238,0.12)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-white/10 bg-[#0F131F] px-3.5 py-3 sm:px-5 sm:py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#22D3EE]/35 bg-[#22D3EE]/10 text-[#67E8F9] shadow-[0_0_16px_rgba(34,211,238,0.2)]">
              <Scale className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h2 id="compare-modal-title" className="font-display text-lg font-extrabold text-white">
                {isEn
                  ? `Side-by-Side Comparison (${products.length}/4)`
                  : `مقارنة المنتجات جنباً إلى جنب (${products.length}/4)`}
              </h2>
              <p className="text-xs text-[#94A3B8]">
                {isEn
                  ? 'Compare prices, origin, department details, and order directly.'
                  : 'قارن الأسعار، المصدر، القسم والتفاصيل قبل اختيار المنتج الأنسب.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {products.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  onClearAll();
                  onClose();
                }}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-[#CBD5E1] transition-colors hover:border-red-400/40 hover:bg-red-500/10 hover:text-red-300"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isEn ? 'Clear All' : 'مسح الكل'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={isEn ? 'Close comparison modal' : 'إغلاق نافذة المقارنة'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-[#CBD5E1] transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-3 sm:p-6 custom-scrollbar">
          {products.length === 0 ? (
            <div className="py-12 text-center">
              <Scale className="mx-auto h-10 w-10 text-[#475569]" aria-hidden="true" />
              <p className="mt-3 font-display text-base font-bold text-white">
                {isEn ? 'No products selected for comparison' : 'لم يتم اختيار منتجات للمقارنة بعد'}
              </p>
              <p className="mt-1 text-sm text-[#94A3B8]">
                {isEn
                  ? 'Tap the compare icon on any product card to add up to 4 items.'
                  : 'اضغط على زر المقارنة في أي بطاقة منتج لإضافة حتى 4 منتجات.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
              {products.map((product) => {
                const localized = getLocalizedProductFields(product, lang, translatedCatalog);
                const priceDisplay = formatProductPrimaryPrice(product, lang, currency, liveFxRates);
                const isBestPrice =
                  lowestPriceDa !== null && product.priceDa === lowestPriceDa;

                return (
                  <article
                    key={product.id}
                    className={`relative flex flex-col rounded-xl border p-2.5 sm:p-4 transition-colors ${
                      isBestPrice
                        ? 'border-[#34D399]/50 bg-[#0A1814]/80 shadow-[0_0_24px_rgba(52,211,153,0.14)]'
                        : 'border-white/10 bg-[#111522]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onRemove(product.id)}
                      aria-label={
                        isEn
                          ? `Remove ${localized.title} from comparison`
                          : `إزالة ${localized.title} من المقارنة`
                      }
                      className={`absolute top-2 ${
                        isRtl ? 'left-2' : 'right-2'
                      } z-10 inline-flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-md border border-white/15 bg-[#090B12]/90 text-[#94A3B8] hover:border-red-400/50 hover:text-red-300`}
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>

                    <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-[#080A11]">
                      {product.imageFit !== 'cover' && (
                        <ResilientImage
                          src={product.imageUrl}
                          alt=""
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-80 blur-xl saturate-125"
                        />
                      )}
                      <ResilientImage
                        src={product.imageUrl}
                        alt={localized.title}
                        className={`relative z-10 h-full w-full ${
                          product.imageFit === 'cover'
                            ? 'object-cover'
                            : 'object-contain'
                        }`}
                      />
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2 text-[11px] font-semibold">
                      <span className="text-[#94A3B8]">
                        {getLocalizedOriginLabel(product.origin, lang)}
                      </span>
                      {isBestPrice && (
                        <span className="inline-flex items-center gap-1 text-[#34D399]">
                          <Sparkles className="h-3 w-3" aria-hidden="true" />
                          <span>{isEn ? 'Best Price' : 'أفضل سعر'}</span>
                        </span>
                      )}
                    </div>

                    <h3 className="mt-1.5 font-display text-sm font-bold text-white line-clamp-2 min-h-[2.5rem]">
                      {localized.title}
                    </h3>

                    <div className="mt-2 border-y border-white/10 py-2.5 space-y-1.5 text-xs">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-[#94A3B8]">{isEn ? 'Price' : 'السعر'}</span>
                        <span
                          dir="ltr"
                          className="tabular-nums text-base font-extrabold text-[#FBBF24]"
                        >
                          {priceDisplay}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[#94A3B8]">{isEn ? 'Section' : 'القسم'}</span>
                        <span className="truncate font-medium text-[#E2E8F0]">
                          {getLocalizedSectionLabel(product.section, lang)}
                        </span>
                      </div>
                      {localized.categoryLabel && (
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[#94A3B8]">{isEn ? 'Category' : 'الفئة'}</span>
                          <span className="truncate font-medium text-[#CBD5E1]">
                            {localized.categoryLabel}
                          </span>
                        </div>
                      )}
                    </div>

                    <p className="mt-2.5 flex-1 text-xs leading-relaxed text-[#94A3B8] line-clamp-3">
                      {localized.description}
                    </p>

                    <a
                      href={product.affiliateUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg bg-[#FF9900] px-3 py-2 text-xs font-bold text-[#090B10] transition-colors hover:bg-[#FBBF24]"
                    >
                      <span>{tUi(lang, 'btn_order_now')}</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
