import { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, Heart, Trash2, X } from 'lucide-react';
import {
  formatProductPrimaryPrice,
  formatProductsTotal,
  getLocalizedProductFields,
  isArabicLang,
  isRtlLang,
  tUi,
  type StoreCurrency,
  type StoreLang,
  type TranslatedProductCopy,
} from '../data/i18n';
import type { Product } from '../data/products';
import { ResilientImage } from './ResilientImage';

interface SavedDrawerProps {
  lang: StoreLang;
  currency?: StoreCurrency;
  liveFxRates?: Record<string, number>;
  translatedCatalog?: Record<string, TranslatedProductCopy>;
  isOpen: boolean;
  savedProducts: Product[];
  onClose: () => void;
  onRemove: (id: string) => void;
  onClearAll: () => void;
  onNotify?: (message: string) => void;
}

export function SavedDrawer({
  lang,
  currency,
  liveFxRates,
  translatedCatalog,
  isOpen,
  savedProducts,
  onClose,
  onRemove,
  onClearAll,
  onNotify,
}: SavedDrawerProps) {
  const isEn = !isArabicLang(lang);
  const isRtl = isRtlLang(lang);
  const [copiedList, setCopiedList] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeCurrency = currency || (isEn ? 'USD' : 'DZD');
  const totalFormatted = formatProductsTotal(savedProducts, activeCurrency, liveFxRates);

  const handleCopySavedList = async () => {
    const header = isEn
      ? `OmniMarket Global — Saved Favorites (${savedProducts.length})`
      : `OmniMarket Global — قائمة المفضلة (${savedProducts.length})`;
    const lines = savedProducts.map((item, idx) => {
      const localized = getLocalizedProductFields(item, lang, translatedCatalog);
      const price = formatProductPrimaryPrice(item, lang, currency, liveFxRates);
      return `${idx + 1}. ${localized.title} (${price})\n   ${item.affiliateUrl}`;
    });
    const footer = isEn
      ? `Estimated Total: ${totalFormatted}`
      : `الإجمالي التقديري: ${totalFormatted}`;
    const summary = [header, '', ...lines, '', footer].join('\n');

    try {
      await navigator.clipboard.writeText(summary);
      setCopiedList(true);
      onNotify?.(isEn ? 'Favorites list copied to clipboard' : 'تم نسخ قائمة المفضلة بنجاح');
      window.setTimeout(() => setCopiedList(false), 2200);
    } catch {
      onNotify?.(isEn ? 'Unable to copy automatically' : 'تعذر النسخ التلقائي');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="saved-drawer-title"
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <aside
        className={`flex h-full w-full max-w-md flex-col bg-[#0A0D16] text-[#F4F4F5] shadow-[0_24px_80px_rgba(0,0,0,0.9)] ${
          isRtl ? 'border-r' : 'border-l'
        } border-white/12`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 bg-[#0E121E] px-5 py-4">
          <div className="flex items-center gap-2">
            <Heart className="h-5 w-5 text-[#FF9900]" aria-hidden="true" />
            <h2 id="saved-drawer-title" className="font-display text-lg font-bold text-white">
              {tUi(lang, 'nav_saved')} ({savedProducts.length})
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isEn ? 'Close saved items drawer' : 'إغلاق قائمة المفضلة'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-[#CBD5E1] hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 custom-scrollbar">
          {savedProducts.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <Heart className="h-10 w-10 text-[#334155]" aria-hidden="true" />
              <p className="mt-3 font-display text-base font-bold text-white">
                {isEn ? 'Your favorites list is empty' : 'قائمة المفضلة فارغة'}
              </p>
              <p className="mt-1 max-w-xs text-sm text-[#94A3B8]">
                {isEn
                  ? 'Tap the heart icon on any product to save it here for quick access later.'
                  : 'اضغط على أيقونة القلب في أي منتج لحفظه هنا والعودة لطلبه لاحقاً.'}
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {savedProducts.map((item) => {
                const localized = getLocalizedProductFields(item, lang, translatedCatalog);
                const priceDisplay = formatProductPrimaryPrice(item, lang, currency, liveFxRates);
                return (
                  <li
                    key={item.id}
                    className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#111522] p-3 transition-colors hover:border-[#FF9900]/40"
                  >
                    <ResilientImage
                      src={item.imageUrl}
                      alt={localized.title}
                      className="h-16 w-16 shrink-0 rounded-lg border border-white/10 bg-white object-contain p-1"
                    />

                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-bold text-[#F8FAFC]">
                        {localized.title}
                      </h3>
                      <p
                        dir="ltr"
                        className="mt-0.5 inline-block tabular-nums text-sm font-bold text-[#FBBF24]"
                      >
                        {priceDisplay}
                      </p>
                      <div className="mt-2 flex items-center gap-2">
                        <a
                          href={item.affiliateUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#F8FAFC] underline decoration-[#FF9900] decoration-2 underline-offset-4 hover:text-[#FBBF24]"
                        >
                          <span>{tUi(lang, 'btn_order_now')}</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemove(item.id)}
                      aria-label={
                        isEn
                          ? `Remove ${localized.title} from favorites`
                          : `إزالة ${localized.title} من المفضلة`
                      }
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#94A3B8] hover:bg-red-500/10 hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {savedProducts.length > 0 && (
          <div className="border-t border-white/10 bg-[#0E121E] p-5 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-[#94A3B8]">
                {isEn ? 'Estimated Favorites Total' : 'إجمالي التقدير للمفضلة'}
              </span>
              <span dir="ltr" className="tabular-nums text-lg font-extrabold text-[#FBBF24]">
                {totalFormatted}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleCopySavedList}
                className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-bold transition-colors ${
                  copiedList
                    ? 'border-[#34D399]/60 bg-[#07261C] text-[#34D399]'
                    : 'border-[#FF9900]/45 bg-[#1B1205] text-[#FDE68A] hover:border-[#FF9900]'
                }`}
              >
                {copiedList ? (
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>
                  {copiedList
                    ? isEn
                      ? 'Copied!'
                      : 'تم النسخ!'
                    : isEn
                      ? 'Copy List'
                      : 'نسخ القائمة'}
                </span>
              </button>

              <button
                type="button"
                onClick={onClearAll}
                className="min-h-[40px] rounded-lg border border-white/12 bg-[#141826] px-4 py-2 text-xs font-semibold text-[#CBD5E1] transition-colors hover:border-red-400/40 hover:bg-red-500/10 hover:text-red-300"
              >
                {isEn ? 'Clear List' : 'تفريغ القائمة'}
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
