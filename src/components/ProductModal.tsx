import { useEffect, useState } from 'react';
import { Check, ExternalLink, Heart, Package, Scale, Share2, X } from 'lucide-react';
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

interface ProductModalProps {
  lang: StoreLang;
  currency?: StoreCurrency;
  liveFxRates?: Record<string, number>;
  translatedCatalog?: Record<string, TranslatedProductCopy>;
  product: Product | null;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
  onClose: () => void;
  isCompared?: boolean;
  onToggleCompare?: (id: string) => void;
  onNotify?: (message: string) => void;
}

export function ProductModal({
  lang,
  currency,
  liveFxRates,
  translatedCatalog,
  product,
  isSaved,
  onToggleSave,
  onClose,
  isCompared = false,
  onToggleCompare,
  onNotify,
}: ProductModalProps) {
  const [imageError, setImageError] = useState(false);
  const [copied, setCopied] = useState(false);
  const isEn = !isArabicLang(lang);
  const isRtl = isRtlLang(lang);

  useEffect(() => {
    setImageError(false);
    setCopied(false);
  }, [product?.id, product?.imageUrl]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const showImage = Boolean(product.imageUrl) && !imageError;
  const localized = getLocalizedProductFields(product, lang, translatedCatalog);
  const displayPrice = formatProductPrimaryPrice(product, lang, currency, liveFxRates);

  const handleCopyLink = async () => {
    const shareText = `${localized.title} — ${displayPrice}\n${product.affiliateUrl}`;
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      onNotify?.(isEn ? 'Product link copied to clipboard' : 'تم نسخ رابط المنتج إلى الحافظة');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify?.(isEn ? 'Unable to copy automatically' : 'تعذر النسخ التلقائي');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-4 backdrop-blur-sm"
      style={{
        paddingTop: 'max(0.75rem, env(safe-area-inset-top))',
        paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))',
      }}
      onClick={onClose}
    >
      <div
        className="relative flex w-full max-w-2xl max-h-[90dvh] flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0B0E17] text-[#F4F4F5] shadow-[0_24px_80px_rgba(0,0,0,0.85),0_0_48px_rgba(255,153,0,0.12)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          aria-label={isEn ? 'Close quick view modal' : 'إغلاق نافذة المعاينة'}
          className={`absolute top-2.5 ${isRtl ? 'left-2.5' : 'right-2.5'} z-30 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-[#121624]/95 text-white shadow-[0_6px_20px_rgba(0,0,0,0.75)] backdrop-blur-md transition-all touch-manipulation active:scale-95 hover:border-[#FF9900]/70 hover:bg-[#191F32]`}
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="flex-1 overflow-y-auto overscroll-contain">
          <div className="grid grid-cols-1 md:grid-cols-12">
            <div className="relative md:col-span-6 bg-[#080A11] flex items-center justify-center p-4 pt-12 md:pt-4 min-h-[200px] md:min-h-[260px] border-b md:border-b-0 md:border-e border-white/10">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-6 rounded-full bg-[#FF9900]/10 blur-2xl"
              />
              {showImage ? (
                <div className="relative z-10 flex w-full items-center justify-center overflow-hidden rounded-xl bg-[#0B0F1A] ring-1 ring-white/15">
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
                    onAllFailed={() => setImageError(true)}
                    className={`relative z-10 max-h-[210px] sm:max-h-[250px] md:max-h-[320px] w-full ${
                      product.imageFit === 'cover'
                        ? 'object-cover h-52 sm:h-64 md:h-72'
                        : 'object-contain'
                    }`}
                  />
                </div>
              ) : (
                <div className="relative z-10 flex h-48 md:h-64 w-full flex-col items-center justify-center gap-2 text-center">
                  <Package className="h-10 w-10 text-[#64748B]" aria-hidden="true" />
                  <span className="text-sm font-medium text-[#CBD5E1]">{localized.title}</span>
                </div>
              )}
            </div>

            <div className="md:col-span-6 flex flex-col justify-between p-5 sm:p-6">
            <div>
              <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#94A3B8]">
                <span className={product.origin === 'local' ? 'font-semibold text-[#34D399]' : ''}>
                  {getLocalizedOriginLabel(product.origin, lang)}
                </span>
                <span aria-hidden="true">·</span>
                <span>{getLocalizedSectionLabel(product.section, lang)}</span>
                {localized.categoryLabel && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{localized.categoryLabel}</span>
                  </>
                )}
              </div>

              <h2
                id="quick-view-title"
                className="mt-2 font-display text-xl font-bold text-[#F8FAFC]"
              >
                {localized.title}
              </h2>

              <div className="mt-3 flex flex-wrap items-center gap-3">
                {product.priceDa > 0 ? (
                  <div className="flex flex-wrap items-baseline gap-2">
                    <p
                      dir="ltr"
                      className="inline-block tabular-nums text-2xl font-extrabold text-[#FBBF24]"
                    >
                      {displayPrice}
                    </p>
                    {!isEn && product.secondaryPrice && (currency || 'DZD').toUpperCase() === 'DZD' && (
                      <span
                        dir="ltr"
                        className="tabular-nums text-sm font-semibold text-[#94A3B8]"
                      >
                        ({product.secondaryPrice})
                      </span>
                    )}
                  </div>
                ) : (
                  <p className="text-sm font-bold text-[#FBBF24]">
                    {isEn
                      ? 'Price available on direct order page'
                      : 'السعر متوفر في صفحة الطلب المباشر'}
                  </p>
                )}
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#CBD5E1]">
                {localized.description}
              </p>
            </div>

            <div className="mt-6 space-y-2.5 pt-4 border-t border-white/10">
              <a
                href={product.affiliateUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#FF9900] px-5 py-2.5 text-sm font-bold text-[#090B10] shadow-[0_8px_24px_-6px_rgba(255,153,0,0.45)] transition-colors hover:bg-[#FBBF24]"
              >
                <span>
                  {tUi(lang, 'btn_order_now')}
                </span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onToggleSave(product.id)}
                  className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                    isSaved
                      ? 'border-[#FF9900] bg-[#1F1406] text-[#FF9900]'
                      : 'border-white/12 bg-[#141826] text-[#E2E8F0] hover:border-[#FF9900]/50 hover:text-white'
                  }`}
                >
                  <Heart className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} aria-hidden="true" />
                  <span>
                    {isSaved
                      ? isEn
                        ? 'Saved'
                        : 'بالمفضلة'
                      : isEn
                        ? 'Save'
                        : 'حفظ'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyLink}
                  className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                    copied
                      ? 'border-[#34D399]/60 bg-[#07261C] text-[#34D399]'
                      : 'border-white/12 bg-[#141826] text-[#E2E8F0] hover:border-[#22D3EE]/50 hover:text-white'
                  }`}
                >
                  {copied ? (
                    <Check className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Share2 className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>
                    {copied
                      ? isEn
                        ? 'Copied!'
                        : 'تم النسخ!'
                      : isEn
                        ? 'Share Link'
                        : 'مشاركة الرابط'}
                  </span>
                </button>
              </div>

              {onToggleCompare && (
                <button
                  type="button"
                  onClick={() => onToggleCompare(product.id)}
                  className={`inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    isCompared
                      ? 'border-[#22D3EE]/60 bg-[#082F49] text-[#67E8F9]'
                      : 'border-white/10 bg-[#101420] text-[#CBD5E1] hover:border-[#22D3EE]/50 hover:text-[#67E8F9]'
                  }`}
                >
                  <Scale className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {isCompared
                      ? isEn
                        ? 'Added to Comparison Tray'
                        : 'مضاف لقائمة المقارنة'
                      : isEn
                        ? 'Add to Compare'
                        : 'إضافة للمقارنة'}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}
