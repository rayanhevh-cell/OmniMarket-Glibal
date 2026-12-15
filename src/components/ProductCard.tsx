import { memo, useEffect, useState } from 'react';
import { ExternalLink, Eye, Heart, Package, Scale } from 'lucide-react';
import {
  formatProductPrimaryPrice,
  getLocalizedOriginLabel,
  getLocalizedProductFields,
  getLocalizedSectionLabel,
  getProductSourceCurrency,
  isArabicLang,
  isRtlLang,
  tUi,
  type StoreCurrency,
  type StoreLang,
  type TranslatedProductCopy,
} from '../data/i18n';
import type { Product } from '../data/products';
import { ResilientImage } from './ResilientImage';

interface ProductCardProps {
  lang: StoreLang;
  currency?: StoreCurrency;
  liveFxRates?: Record<string, number>;
  translatedCatalog?: Record<string, TranslatedProductCopy>;
  product: Product;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
  onQuickView: (product: Product) => void;
  isCompared?: boolean;
  onToggleCompare?: (id: string) => void;
  compactMobile?: boolean;
  priorityImage?: boolean;
}

export const ProductCard = memo(function ProductCard({
  lang,
  currency,
  liveFxRates,
  translatedCatalog,
  product,
  isSaved,
  onToggleSave,
  onQuickView,
  isCompared = false,
  onToggleCompare,
  compactMobile = false,
  priorityImage = false,
}: ProductCardProps) {
  const [imageError, setImageError] = useState(false);
  const isEn = !isArabicLang(lang);
  const isRtl = isRtlLang(lang);

  useEffect(() => {
    setImageError(false);
  }, [product.imageUrl]);

  const originLabel = getLocalizedOriginLabel(product.origin, lang);
  const sectionLabel = getLocalizedSectionLabel(product.section, lang);
  const localized = getLocalizedProductFields(product, lang, translatedCatalog);
  const displayPrice = formatProductPrimaryPrice(product, lang, currency, liveFxRates);
  const activeCurrency = (currency || (isEn ? 'USD' : 'DZD')).toUpperCase();
  const showSourceCheckoutPrice =
    Boolean(product.secondaryPrice) && getProductSourceCurrency(product) !== activeCurrency;
  const showImage = Boolean(product.imageUrl) && !imageError;

  return (
    <article className="obsidian-card-glow group flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#0D101A] transition-[transform,box-shadow,border-color] duration-200 ease-out will-change-transform hover:scale-[1.02] hover:-translate-y-0.5 hover:border-[#FF9900]/45 hover:shadow-[0_18px_38px_-14px_rgba(255,153,0,0.28)]">
      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-white/10 bg-[#080A11]">
        <a
          href={product.affiliateUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={
            isEn
              ? `View ${localized.title} on order page`
              : `عرض ${localized.title} على صفحة الطلب`
          }
          className="relative block h-full w-full overflow-hidden bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.06)_0%,rgba(8,10,17,0.96)_72%)] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#FF9900]"
        >
          {showImage ? (
            <ResilientImage
              src={product.imageUrl}
              alt={localized.title}
              loading={priorityImage ? 'eager' : 'lazy'}
              fetchPriority={priorityImage ? 'high' : undefined}
              onAllFailed={() => setImageError(true)}
              className={`relative z-0 h-full w-full contrast-[1.04] saturate-[1.06] transition-transform duration-300 group-hover:scale-[1.03] ${
                product.imageFit === 'cover' ? 'object-cover' : 'object-contain'
              }`}
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#101420] to-[#1A1F32] p-3 sm:p-4 text-center">
              <Package className="h-7 w-7 sm:h-8 sm:w-8 text-[#64748B]" aria-hidden="true" />
              <span className="text-[11px] sm:text-xs font-medium text-[#CBD5E1] line-clamp-2">
                {localized.title}
              </span>
            </div>
          )}
        </a>

        <div
          className={`absolute z-20 ${
            compactMobile ? 'top-2' : 'top-2.5 sm:top-3'
          } ${
            isRtl
              ? compactMobile
                ? 'left-2'
                : 'left-2.5 sm:left-3'
              : compactMobile
                ? 'right-2'
                : 'right-2.5 sm:right-3'
          } flex items-center gap-1 sm:gap-1.5`}
        >
          {onToggleCompare && (
            <button
              type="button"
              onClick={() => onToggleCompare(product.id)}
              aria-pressed={isCompared}
              title={
                isCompared
                  ? isEn
                    ? 'Remove from compare'
                    : 'إزالة من المقارنة'
                  : isEn
                    ? 'Compare product'
                    : 'أضف للمقارنة'
              }
              aria-label={
                isCompared
                  ? isEn
                    ? `Remove ${localized.title} from comparison`
                    : `إزالة ${localized.title} من المقارنة`
                  : isEn
                    ? `Add ${localized.title} to comparison`
                    : `إضافة ${localized.title} إلى المقارنة`
              }
              className={`inline-flex ${
                compactMobile ? 'h-7 w-7 sm:h-8 sm:w-8' : 'h-8 w-8'
              } items-center justify-center rounded-lg border backdrop-blur-md transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22D3EE] ${
                isCompared
                  ? 'border-[#22D3EE] bg-[#082F49] text-[#67E8F9] shadow-[0_0_12px_rgba(34,211,238,0.4)]'
                  : 'border-white/20 bg-[#090B12]/80 text-[#CBD5E1] hover:border-[#22D3EE]/70 hover:bg-[#090B12] hover:text-[#67E8F9]'
              }`}
            >
              <Scale className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={() => onToggleSave(product.id)}
            aria-pressed={isSaved}
            aria-label={
              isSaved
                ? isEn
                  ? `Remove ${localized.title} from favorites`
                  : `إزالة ${localized.title} من المفضلة`
                : isEn
                  ? `Save ${localized.title} to favorites`
                  : `حفظ ${localized.title} في المفضلة`
            }
            className={`inline-flex ${
              compactMobile ? 'h-7 w-7 sm:h-8 sm:w-8' : 'h-8 w-8'
            } items-center justify-center rounded-lg border backdrop-blur-md transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9900] ${
              isSaved
                ? 'border-[#FF9900] bg-[#1F1406] text-[#FF9900] shadow-[0_0_12px_rgba(255,153,0,0.4)]'
                : 'border-white/20 bg-[#090B12]/80 text-[#CBD5E1] hover:border-[#FF9900]/70 hover:bg-[#090B12] hover:text-[#FF9900]'
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        className={`flex flex-1 flex-col ${
          compactMobile ? 'p-2.5 sm:p-5' : 'p-3.5 sm:p-5'
        }`}
      >
        <div
          className={`flex items-center gap-1 ${
            compactMobile ? 'text-[10px] sm:text-xs' : 'text-[11px] sm:text-xs'
          } font-medium text-[#94A3B8] truncate`}
        >
          <span className={product.origin === 'local' ? 'font-semibold text-[#34D399]' : ''}>
            {originLabel}
          </span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{sectionLabel}</span>
        </div>

        <h3
          className={`mt-1 sm:mt-1.5 font-display font-bold leading-snug text-[#F8FAFC] line-clamp-2 ${
            compactMobile
              ? 'text-xs sm:text-base min-h-[2.15rem] sm:min-h-[2.75rem]'
              : 'text-sm sm:text-base min-h-[2.5rem] sm:min-h-[2.75rem]'
          }`}
        >
          {localized.title}
        </h3>

        <div className="mt-1.5 sm:mt-2 flex flex-wrap items-baseline gap-1.5 sm:gap-2">
          {product.priceDa > 0 ? (
            <>
              <p
                dir="ltr"
                className={`tabular-nums font-extrabold tracking-tight text-[#FBBF24] ${
                  compactMobile ? 'text-sm sm:text-lg' : 'text-base sm:text-lg'
                }`}
              >
                {displayPrice}
              </p>
              {showSourceCheckoutPrice && (
                <span
                  dir="ltr"
                  className={`tabular-nums font-semibold text-[#94A3B8] ${
                    compactMobile ? 'text-[10px] sm:text-xs' : 'text-[11px] sm:text-xs'
                  }`}
                >
                  ({product.secondaryPrice})
                </span>
              )}
            </>
          ) : (
            <span className="text-xs sm:text-sm font-bold text-[#FBBF24]">
              {displayPrice}
            </span>
          )}
        </div>

        <div
          className={`mt-auto flex items-center gap-1.5 sm:gap-2 border-t border-white/10 ${
            compactMobile ? 'pt-2 sm:pt-3 mt-2.5 sm:mt-4' : 'pt-2.5 sm:pt-3 mt-3 sm:mt-4'
          }`}
        >
          <a
            href={product.affiliateUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex flex-1 items-center justify-center rounded-lg bg-[#FF9900] font-bold text-[#090B10] transition-colors hover:bg-[#FBBF24] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9900] ${
              compactMobile
                ? 'min-h-[36px] sm:min-h-[40px] gap-1 sm:gap-2 px-2 sm:px-4 py-1.5 sm:py-2 text-[11px] sm:text-sm'
                : 'min-h-[38px] sm:min-h-[40px] gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm'
            }`}
          >
            <span>{tUi(lang, 'btn_order_now')}</span>
            <ExternalLink className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => onQuickView(product)}
            aria-label={
              isEn ? `Quick view ${localized.title}` : `معاينة تفاصيل ${localized.title}`
            }
            className={`inline-flex items-center justify-center rounded-lg border border-white/12 bg-[#141826] font-semibold text-[#E2E8F0] transition-colors hover:border-[#FF9900]/50 hover:bg-[#1B2133] hover:text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9900] ${
              compactMobile
                ? 'min-h-[36px] sm:min-h-[40px] gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 text-[11px] sm:text-xs'
                : 'min-h-[38px] sm:min-h-[40px] gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs'
            }`}
          >
            <Eye className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
            <span className={compactMobile ? 'hidden sm:inline' : ''}>
              {tUi(lang, 'btn_view')}
            </span>
          </button>
        </div>
      </div>
    </article>
  );
});
