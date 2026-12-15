import { useState } from 'react';
import { ArrowDownLeft, ArrowDownRight, ShoppingBag } from 'lucide-react';
import heroShowcaseImg from '../assets/images/global_products_showcase_1794863543611.jpg';
import {
  countryCodeToFlag,
  formatExchangeRateSummary,
  getCountryDisplayName,
  getCurrencyOption,
  isArabicLang,
  isRtlLang,
  tUi,
  type StoreCurrency,
  type StoreLang,
} from '../data/i18n';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  lang: StoreLang;
  currency?: StoreCurrency;
  visitorCountry?: string;
  liveFxRates?: Record<string, number>;
  ambientLights?: boolean;
  totalProducts: number;
  importedCount: number;
  localCount: number;
}

export function HeroSection({
  lang,
  currency = 'DZD',
  visitorCountry = 'DZ',
  liveFxRates,
  ambientLights = true,
  totalProducts,
  importedCount,
  localCount,
}: HeroSectionProps) {
  const [imgError, setImgError] = useState(false);
  const isEn = !isArabicLang(lang);
  const isRtl = isRtlLang(lang);
  const currencyMeta = getCurrencyOption(currency);
  const regionFlag = countryCodeToFlag(visitorCountry);
  const regionName = getCountryDisplayName(visitorCountry, lang);
  const fxSummary = formatExchangeRateSummary(currencyMeta.code, liveFxRates);

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-white/10 bg-[#06070B]"
    >
      {ambientLights && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-28 start-1/4 h-80 w-80 rounded-full bg-[#FF9900]/12 blur-[110px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 end-1/4 h-72 w-72 rounded-full bg-[#22D3EE]/12 blur-[110px]"
          />
        </>
      )}

      <div className="relative z-10 mx-auto max-w-[1200px] px-3.5 py-5 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 items-stretch gap-5 sm:gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-center lg:col-span-6">
            <div className="mb-2.5 sm:mb-4 flex flex-wrap items-center gap-1.5 sm:gap-2 text-[11px] sm:text-sm font-medium text-[#94A3B8]">
              <span className="text-[#FBBF24]">
                {regionFlag} {regionName} · {tUi(lang, 'hero_badge')}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {isEn ? `${importedCount} Imported` : `${importedCount} منتج مستورد`}
              </span>
              {localCount > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {isEn ? `${localCount} Local` : `${localCount} منتج محلي`}
                  </span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {isEn ? `${totalProducts} Total` : `${totalProducts} إجمالي`}
              </span>
            </div>

            <h1 className="font-display text-xl font-extrabold leading-[1.32] text-[#F8FAFC] sm:text-4xl lg:text-[42px] [text-wrap:balance]">
              {tUi(lang, 'hero_title')}
            </h1>

            <p className="mt-2.5 sm:mt-4 max-w-xl text-xs sm:text-lg leading-relaxed text-[#CBD5E1]">
              {isEn ? (
                <>
                  {tUi(lang, 'hero_subtitle')}{' '}
                  <span className="font-semibold text-[#FBBF24]" dir="ltr">
                    ({currencyMeta.code} · {currencyMeta.symbol} · {fxSummary})
                  </span>
                </>
              ) : (
                <>
                  نجمع لك في{' '}
                  <span dir="ltr" className="font-semibold text-white">
                    OmniMarket Global
                  </span>{' '}
                  تشكيلة واسعة من المنتجات المستوردة والمحلية لمنطقة{' '}
                  <span className="font-semibold text-white">
                    {regionFlag} {regionName}
                  </span>{' '}
                  مع تحويل فوري للأسعار حسب عملتك{' '}
                  <span className="font-semibold text-[#FBBF24]" dir="ltr">
                    ({currencyMeta.code} · {fxSummary})
                  </span>{' '}
                  وروابط طلب مباشرة.
                </>
              )}
            </p>

            <div className={`mt-4 sm:mt-8 ${localCount > 0 ? 'grid grid-cols-2 sm:flex' : 'flex'} flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3`}>
              <a
                href="#imported-market"
                className={`inline-flex min-h-[42px] sm:min-h-[44px] w-full sm:w-auto items-center justify-center gap-1.5 sm:gap-2 rounded-lg bg-[#FF9900] px-4 sm:px-6 py-2.5 text-xs sm:text-sm font-bold text-[#090B10] transition-all hover:bg-[#FBBF24] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9900] ${
                  ambientLights ? 'shadow-[0_10px_28px_-6px_rgba(255,153,0,0.45)]' : ''
                }`}
              >
                <span>{tUi(lang, 'hero_cta')}</span>
                {isRtl ? (
                  <ArrowDownLeft className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                )}
              </a>

              {localCount > 0 && (
                <a
                  href="#local-market"
                  className="inline-flex min-h-[42px] sm:min-h-[44px] items-center justify-center rounded-lg border border-white/15 bg-[#111522] px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#F4F4F5] transition-colors hover:border-[#34D399]/60 hover:bg-[#171D2E] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9900]"
                >
                  {tUi(lang, 'origin_local')}
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div
              className={`rounded-2xl bg-gradient-to-br from-[#22D3EE] via-[#FF9900] to-[#EC4899] p-[2px] transition-shadow duration-300 ${
                ambientLights
                  ? 'shadow-[0_24px_60px_-14px_rgba(34,211,238,0.38),0_12px_36px_-12px_rgba(255,153,0,0.3)]'
                  : 'shadow-xl'
              }`}
            >
              <div className="relative h-48 w-full overflow-hidden rounded-[14px] bg-[#0B0F19] sm:h-80 lg:h-full lg:min-h-[360px]">
                {!imgError ? (
                  <ResilientImage
                    src={heroShowcaseImg}
                    alt={
                      isEn
                        ? 'Global curated products showcase featuring AI tech, watches, perfumes, gaming gear, fashion, and precision tools'
                        : 'تشكيلة مبهرجة من منتجات العالم المختارة: تقنيات الذكاء الاصطناعي، الساعات، العطور، أجهزة الألعاب، الأزياء والأدوات'
                    }
                    loading="eager"
                    fetchPriority="high"
                    variant="full"
                    onAllFailed={() => setImgError(true)}
                    className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#0F131F] to-[#1A1F32] p-6 text-center text-white">
                    <ShoppingBag className="h-10 w-10 text-[#FF9900]" aria-hidden="true" />
                    <p className="font-display text-xl font-bold" dir="ltr">
                      OmniMarket Global
                    </p>
                    <p className="text-sm text-[#94A3B8]">
                      {isEn
                        ? 'Curated selection of top daily offers'
                        : 'تشكيلة مختارة من أفضل العروض اليومية'}
                    </p>
                  </div>
                )}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06070B]/45 via-transparent to-transparent"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
