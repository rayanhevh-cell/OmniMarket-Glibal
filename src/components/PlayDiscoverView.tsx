import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bot,
  ChevronLeft,
  ChevronRight,
  DoorOpen,
  Flame,
  Gamepad2,
  Play,
  Store,
  X,
} from 'lucide-react';
import {
  isArabicLang,
  isRtlLang,
  type GameCoverSearchMeta,
  type StoreCurrency,
  type StoreLang,
  type TranslatedProductCopy,
} from '../data/i18n';
import type { Product } from '../data/products';
import { DinoRunnerGame } from './DinoRunnerGame';
import { PortalAdventureGame } from './PortalAdventureGame';
import { ProductCard } from './ProductCard';
import { TruthOrDareAiGame } from './TruthOrDareAiGame';

export type LaunchedPlayGame = 'dino' | 'portal' | 'truth_or_dare';

interface PlayDiscoverViewProps {
  lang: StoreLang;
  currency?: StoreCurrency;
  liveFxRates?: Record<string, number>;
  translatedCatalog?: Record<string, TranslatedProductCopy>;
  gameCoverMeta?: Record<string, GameCoverSearchMeta>;
  products: Product[];
  savedIds: string[];
  compareIds?: string[];
  initialGame?: LaunchedPlayGame | null;
  onToggleSave: (id: string) => void;
  onToggleCompare?: (id: string) => void;
  onQuickView: (product: Product) => void;
  onSwitchToMainStore: () => void;
  onCloseInitialGame?: () => void;
}

export function PlayDiscoverView({
  lang,
  currency,
  liveFxRates,
  translatedCatalog,
  gameCoverMeta,
  products,
  savedIds,
  compareIds = [],
  initialGame = null,
  onToggleSave,
  onToggleCompare,
  onQuickView,
  onSwitchToMainStore,
  onCloseInitialGame,
}: PlayDiscoverViewProps) {
  const isEn = !isArabicLang(lang);
  const isRtl = isRtlLang(lang);
  const stripRef = useRef<HTMLDivElement | null>(null);
  const ps5StripRef = useRef<HTMLDivElement | null>(null);
  // Games stay closed until the user explicitly clicks a small game icon
  const [launchedGame, setLaunchedGame] = useState<LaunchedPlayGame | null>(initialGame);

  useEffect(() => {
    if (initialGame) {
      setLaunchedGame(initialGame);
    }
  }, [initialGame]);

  const ps4StripProducts = products.filter((p) => p.section === 'play-games');
  const ps5StripProducts = products.filter((p) => p.section === 'play-games-ps5');

  const scrollStrip = (
    targetRef: { current: HTMLDivElement | null },
    direction: 'prev' | 'next',
  ) => {
    if (!targetRef.current) return;
    const distance = 290;
    const signedOffset =
      direction === 'next' ? (isRtl ? -distance : distance) : isRtl ? distance : -distance;
    targetRef.current.scrollBy({ left: signedOffset, behavior: 'smooth' });
  };

  return (
    <div className="bg-[#06070B] text-white">
      {/* Header Banner */}
      <section className="relative overflow-hidden border-b border-white/10 bg-gradient-to-br from-[#070910] via-[#0E1322] to-[#06070B] py-5 sm:py-8">
        <div
          aria-hidden="true"
          className="ai-cyber-grid pointer-events-none absolute inset-0 opacity-65"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 start-1/3 h-52 w-52 rounded-full bg-[#22D3EE]/12 blur-3xl"
        />
        <div className="relative z-10 mx-auto max-w-[1200px] px-3 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl border border-[#22D3EE]/40 bg-[#0B111E] text-[#22D3EE] shadow-[0_0_24px_rgba(34,211,238,0.25)]">
                <Gamepad2 className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-[#67E8F9]">
                  <span>{isEn ? 'Arcade Zone' : 'ركن الألعاب'}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {launchedGame === null
                      ? isEn
                        ? 'Select a small game icon below to start'
                        : 'اضغط على أيقونة اللعبة بالأسفل للبدء'
                      : launchedGame === 'dino'
                        ? isEn
                          ? '3D Dino Runner · 2,000 Levels'
                          : 'سباق الديناصور 3D · حتى 2,000 مستوى'
                        : launchedGame === 'portal'
                          ? isEn
                            ? '3D Free Movement · 40 + 40 Red Portal Stages'
                            : 'مغامرة البوابات 3D · 40 + 40 مرحلة حمراء'
                          : isEn
                            ? 'Truth or Dare vs OmniBot · Dynamic AI Challenges'
                            : 'صراحة أو جرأة ضد أومني بوت · تحديات Gemini التفاعلية'}
                  </span>
                </div>
                <h1 className="mt-0.5 font-display text-xl sm:text-3xl font-extrabold tracking-tight text-white [text-wrap:balance]">
                  {isEn ? 'Games Section' : 'قسم الألعاب'}
                </h1>
              </div>
            </div>

            <button
              type="button"
              onClick={onSwitchToMainStore}
              className="inline-flex min-h-[38px] sm:min-h-[40px] items-center gap-1.5 sm:gap-2 rounded-lg border border-white/15 bg-white/5 px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-bold text-white transition-colors hover:bg-white/15 whitespace-nowrap shrink-0"
            >
              <Store className="h-4 w-4 text-[#FF9900]" aria-hidden="true" />
              <span>{isEn ? 'Back to Main Store' : 'العودة إلى المتجر الرئيسي'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Games Gate / Active Game Stage */}
      <section className="mx-auto max-w-[1200px] px-2 py-5 sm:px-6 sm:py-8 lg:px-8">
        {launchedGame === null ? (
          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0A0D16] px-4 py-8 sm:px-8 sm:py-10 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.9)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 start-1/4 h-44 w-44 rounded-full bg-[#FF9900]/10 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 end-1/4 h-44 w-44 rounded-full bg-[#22D3EE]/12 blur-3xl"
            />

            <div className="relative z-10 mx-auto max-w-2xl text-center">
              <h2 className="font-display text-base sm:text-xl font-extrabold text-white">
                {isEn ? 'Tap a Game Icon to Play' : 'انقر على أيقونة اللعبة للبدء'}
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-[#94A3B8]">
                {isEn
                  ? 'Games remain closed until you click their icon.'
                  : 'الألعاب مصغّرة ومغلقة — يمكنك اللعب فقط عند النقر على الأيقونة.'}
              </p>

              {/* Compact Clickable Game Icons */}
              <div className="mt-5 grid grid-cols-3 gap-2 sm:mt-6 sm:flex sm:flex-wrap sm:items-start sm:justify-center sm:gap-7">
                {/* Dino Game Small Icon */}
                <button
                  type="button"
                  onClick={() => setLaunchedGame('dino')}
                  aria-label={
                    isEn ? 'Open 3D Dino Rush game' : 'فتح وتشغيل لعبة سباق الديناصور 3D'
                  }
                  className="group flex w-full sm:w-32 flex-col items-center gap-2 sm:gap-2.5 rounded-2xl border border-white/10 bg-[#0E1220] p-2 sm:p-3.5 transition-all duration-200 hover:-translate-y-1 hover:border-[#FF9900]/70 hover:bg-[#141829] hover:shadow-[0_0_28px_rgba(255,153,0,0.28)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9900]"
                >
                  <span className="relative flex h-12 w-12 sm:h-16 sm:w-16 items-center justify-center rounded-2xl border border-[#FF9900]/55 bg-gradient-to-br from-[#291B07] via-[#17120A] to-[#0C0D14] text-[#FBBF24] shadow-[0_0_20px_rgba(255,153,0,0.24)] transition-transform duration-200 group-hover:scale-105">
                    <Gamepad2 className="h-6 w-6 sm:h-8 sm:w-8" aria-hidden="true" />
                    <span className="absolute -bottom-1 -end-1 flex h-4 w-4 sm:h-5 sm:w-5 items-center justify-center rounded-full border border-[#0E1220] bg-[#FF9900] text-[#111827] shadow-sm">
                      <Play className="h-2 w-2 sm:h-2.5 sm:w-2.5 fill-current" aria-hidden="true" />
                    </span>
                  </span>
                  <span className="text-[11px] sm:text-[13px] font-extrabold text-white leading-snug text-center">
                    {isEn ? 'Dino Rush 3D' : 'سباق الديناصور'}
                  </span>
                  <span className="text-[10px] font-semibold text-[#FBBF24]/90">
                    {isEn ? 'Tap icon' : 'انقر للّعب'}
                  </span>
                </button>

                {/* Portal Adventure Small Icon */}
                <button
                  type="button"
                  onClick={() => setLaunchedGame('portal')}
                  aria-label={
                    isEn ? 'Open 3D Portal Adventure game' : 'فتح وتشغيل مغامرة البوابات 3D'
                  }
                  className="group flex w-full sm:w-32 flex-col items-center gap-2 sm:gap-2.5 rounded-2xl border border-white/10 bg-[#0E1220] p-2 sm:p-3.5 transition-all duration-200 hover:-translate-y-1 hover:border-[#22D3EE]/70 hover:bg-[#111A2B] hover:shadow-[0_0_28px_rgba(34,211,238,0.28)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22D3EE]"
                >
                  <span className="relative flex h-12 w-12 sm:h-16 sm:w-16 items-center justify-center rounded-2xl border border-[#22D3EE]/55 bg-gradient-to-br from-[#082A38] via-[#0B1726] to-[#0C0D14] text-[#67E8F9] shadow-[0_0_20px_rgba(34,211,238,0.24)] transition-transform duration-200 group-hover:scale-105">
                    <DoorOpen className="h-6 w-6 sm:h-8 sm:w-8" aria-hidden="true" />
                    <span className="absolute -bottom-1 -end-1 flex h-4 w-4 sm:h-5 sm:w-5 items-center justify-center rounded-full border border-[#0E1220] bg-[#22D3EE] text-[#090D1A] shadow-sm">
                      <Play className="h-2 w-2 sm:h-2.5 sm:w-2.5 fill-current" aria-hidden="true" />
                    </span>
                  </span>
                  <span className="text-[11px] sm:text-[13px] font-extrabold text-white leading-snug text-center">
                    {isEn ? 'Portal 3D' : 'مغامرة البوابات'}
                  </span>
                  <span className="text-[10px] font-semibold text-[#67E8F9]/90">
                    {isEn ? 'Tap icon' : 'انقر للّعب'}
                  </span>
                </button>

                {/* Truth or Dare vs AI Robot Small Icon */}
                <button
                  type="button"
                  onClick={() => setLaunchedGame('truth_or_dare')}
                  aria-label={
                    isEn
                      ? 'Open Truth or Dare AI game against OmniBot'
                      : 'فتح وتشغيل لعبة الصراحة أو الجرأة ضد الروبوت AI'
                  }
                  className="group flex w-full sm:w-32 flex-col items-center gap-2 sm:gap-2.5 rounded-2xl border border-white/10 bg-[#0E1220] p-2 sm:p-3.5 transition-all duration-200 hover:-translate-y-1 hover:border-[#34D399]/70 hover:bg-[#0D1E1B] hover:shadow-[0_0_28px_rgba(52,211,153,0.28)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34D399]"
                >
                  <span className="relative flex h-12 w-12 sm:h-16 sm:w-16 items-center justify-center rounded-2xl border border-[#34D399]/55 bg-gradient-to-br from-[#062E22] via-[#121629] to-[#260D1E] text-[#6EE7B7] shadow-[0_0_20px_rgba(52,211,153,0.26)] transition-transform duration-200 group-hover:scale-105">
                    <Bot className="h-6 w-6 sm:h-8 sm:w-8" aria-hidden="true" />
                    <span className="absolute -bottom-1 -end-1 flex h-4 w-4 sm:h-5 sm:w-5 items-center justify-center rounded-full border border-[#0E1220] bg-[#FB7185] text-white shadow-sm">
                      <Flame className="h-2 w-2 sm:h-2.5 sm:w-2.5 fill-current" aria-hidden="true" />
                    </span>
                  </span>
                  <span className="text-[11px] sm:text-[13px] font-extrabold text-white leading-snug text-center">
                    {isEn ? 'Truth or Dare AI' : 'صراحة أو جرأة AI'}
                  </span>
                  <span className="text-[10px] font-semibold text-[#6EE7B7]/90">
                    {isEn ? 'Tap icon' : 'انقر للّعب'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3 sm:space-y-4">
            {/* Compact Launcher Control Strip when a game is open */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#0C0F18] px-3 py-2.5 sm:px-4">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setLaunchedGame(null);
                    onCloseInitialGame?.();
                  }}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs sm:text-sm font-bold text-white transition-colors hover:border-[#22D3EE]/60 hover:bg-white/10"
                >
                  <ArrowLeft
                    className="h-4 w-4 text-[#22D3EE] rtl:rotate-180"
                    aria-hidden="true"
                  />
                  <span>{isEn ? 'Back to Game Icons' : 'العودة للأيقونات'}</span>
                </button>

                <span className="text-xs sm:text-sm font-extrabold text-[#E2E8F0]">
                  {launchedGame === 'dino'
                    ? isEn
                      ? '3D Dino Rush'
                      : 'سباق الديناصور 3D'
                    : launchedGame === 'portal'
                      ? isEn
                        ? '3D Portal Adventure'
                        : 'مغامرة البوابات 3D'
                      : isEn
                        ? 'Truth or Dare AI'
                        : 'صراحة أو جرأة AI'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {launchedGame !== 'dino' && (
                  <button
                    type="button"
                    onClick={() => setLaunchedGame('dino')}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/15 bg-[#121726] px-3 py-1.5 text-xs font-bold text-[#CBD5E1] transition-colors hover:border-[#FF9900]/60 hover:text-white"
                  >
                    <Gamepad2 className="h-3.5 w-3.5 text-[#FBBF24]" aria-hidden="true" />
                    <span>{isEn ? 'Dino Rush' : 'سباق الديناصور'}</span>
                  </button>
                )}

                {launchedGame !== 'portal' && (
                  <button
                    type="button"
                    onClick={() => setLaunchedGame('portal')}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/15 bg-[#121726] px-3 py-1.5 text-xs font-bold text-[#CBD5E1] transition-colors hover:border-[#22D3EE]/60 hover:text-white"
                  >
                    <DoorOpen className="h-3.5 w-3.5 text-[#22D3EE]" aria-hidden="true" />
                    <span>{isEn ? 'Portal 3D' : 'مغامرة البوابات'}</span>
                  </button>
                )}

                {launchedGame !== 'truth_or_dare' && (
                  <button
                    type="button"
                    onClick={() => setLaunchedGame('truth_or_dare')}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/15 bg-[#121726] px-3 py-1.5 text-xs font-bold text-[#CBD5E1] transition-colors hover:border-[#34D399]/60 hover:text-white"
                  >
                    <Flame className="h-3.5 w-3.5 text-[#FB7185]" aria-hidden="true" />
                    <span>{isEn ? 'Truth or Dare AI' : 'صراحة أو جرأة AI'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setLaunchedGame(null);
                    onCloseInitialGame?.();
                  }}
                  aria-label={isEn ? 'Close game' : 'إغلاق اللعبة'}
                  title={isEn ? 'Close game' : 'إغلاق اللعبة'}
                  className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-lg border border-white/15 bg-white/5 text-[#94A3B8] transition-colors hover:border-red-400/50 hover:bg-red-500/15 hover:text-red-300"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {launchedGame === 'dino' ? (
              <DinoRunnerGame
                lang={lang}
                currency={currency}
                liveFxRates={liveFxRates}
                translatedCatalog={translatedCatalog}
                products={products}
                onQuickViewProduct={onQuickView}
              />
            ) : launchedGame === 'portal' ? (
              <PortalAdventureGame lang={lang} />
            ) : (
              <TruthOrDareAiGame
                lang={lang}
                currency={currency}
                liveFxRates={liveFxRates}
                translatedCatalog={translatedCatalog}
                gameCoverMeta={gameCoverMeta}
                products={products}
                onQuickViewProduct={onQuickView}
              />
            )}
          </div>
        )}
      </section>

      {/* First Strip: PS4 Games */}
      {ps4StripProducts.length > 0 && (
        <section className="border-t border-white/10 bg-[#0A0D15] py-7 sm:py-10">
          <div className="mx-auto max-w-[1200px] px-3 sm:px-6 lg:px-8">
            <div className="mb-4 sm:mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-3">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-[#67E8F9]">
                  <Gamepad2 className="h-4 w-4" aria-hidden="true" />
                  <span>{isEn ? 'PlayStation 4' : 'بلايستيشن 4'}</span>
                </div>
                <h2 className="mt-1 font-display text-lg sm:text-2xl font-extrabold text-white">
                  {isEn ? 'PS4 Games' : 'ألعاب PS4'}
                </h2>
              </div>

              {ps4StripProducts.length > 1 && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => scrollStrip(stripRef, 'prev')}
                    aria-label={isEn ? 'Scroll previous' : 'السابق'}
                    className="inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-[#CBD5E1] transition-colors hover:border-[#22D3EE]/60 hover:text-white"
                  >
                    {isRtl ? (
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollStrip(stripRef, 'next')}
                    aria-label={isEn ? 'Scroll next' : 'التالي'}
                    className="inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-[#CBD5E1] transition-colors hover:border-[#22D3EE]/60 hover:text-white"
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

            <div
              ref={stripRef}
              className="flex gap-3 sm:gap-5 overflow-x-auto pb-2 custom-scrollbar scroll-smooth"
            >
              {ps4StripProducts.map((product) => (
                <div
                  key={product.id}
                  className="w-[222px] sm:w-[276px] shrink-0 flex rounded-2xl p-[1.5px] bg-gradient-to-b from-[#22D3EE]/55 via-[#8B5CF6]/40 to-[#FACC15]/30 shadow-[0_12px_30px_-12px_rgba(34,211,238,0.3)] [&>article]:w-full [&>article]:border-transparent [&>article]:rounded-[14px]"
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
        </section>
      )}

      {/* Second Strip (Below First Strip): PS5 Games */}
      {ps5StripProducts.length > 0 && (
        <section className="border-t border-white/10 bg-[#080B13] py-7 sm:py-10">
          <div className="mx-auto max-w-[1200px] px-3 sm:px-6 lg:px-8">
            <div className="mb-4 sm:mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-3">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-[#60A5FA]">
                  <Gamepad2 className="h-4 w-4" aria-hidden="true" />
                  <span>{isEn ? 'PlayStation 5' : 'بلايستيشن 5'}</span>
                </div>
                <h2 className="mt-1 font-display text-lg sm:text-2xl font-extrabold text-white">
                  {isEn ? 'PS5 Games' : 'ألعاب PS5'}
                </h2>
              </div>

              {ps5StripProducts.length > 1 && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => scrollStrip(ps5StripRef, 'prev')}
                    aria-label={isEn ? 'Scroll previous' : 'السابق'}
                    className="inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-[#CBD5E1] transition-colors hover:border-[#3B82F6]/60 hover:text-white"
                  >
                    {isRtl ? (
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollStrip(ps5StripRef, 'next')}
                    aria-label={isEn ? 'Scroll next' : 'التالي'}
                    className="inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-[#CBD5E1] transition-colors hover:border-[#3B82F6]/60 hover:text-white"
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

            <div
              ref={ps5StripRef}
              className="flex gap-3 sm:gap-5 overflow-x-auto pb-2 custom-scrollbar scroll-smooth"
            >
              {ps5StripProducts.map((product) => (
                <div
                  key={product.id}
                  className="w-[222px] sm:w-[276px] shrink-0 flex rounded-2xl p-[1.5px] bg-gradient-to-b from-[#3B82F6]/65 via-[#22D3EE]/45 to-[#8B5CF6]/35 shadow-[0_12px_30px_-12px_rgba(59,130,246,0.32)] [&>article]:w-full [&>article]:border-transparent [&>article]:rounded-[14px]"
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
        </section>
      )}
    </div>
  );
}
