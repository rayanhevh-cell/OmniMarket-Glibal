import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Compass,
  ExternalLink,
  Eye,
  Flame,
  Gamepad2,
  Globe,
  HelpCircle,
  Loader2,
  MessageCircleQuestion,
  Mic,
  MicOff,
  Move,
  RotateCcw,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import {
  AED_PER_USD,
  DA_PER_USD,
  formatNoonPrice,
  formatProductPrimaryPrice,
  formatUsd,
  formatUsdInCurrency,
  getCurrencyRatePerUsd,
  getLocalizedFragranceFields,
  getLocalizedNoonProductFields,
  getLocalizedProductFields,
  getProductNativePriceInCurrency,
  getProductUsdAmount,
  isArabicLang,
  isRtlLang,
  WORLD_LANGUAGES,
  type GameCoverSearchMeta,
  type StoreCurrency,
  type StoreLang,
  type TranslatedProductCopy,
} from '../data/i18n';
import {
  INITIAL_FRAGRANCES,
  NOON_SELECTED_PRODUCTS,
} from '../data/noonShowcase';
import type { Product } from '../data/products';
import { ResilientImage } from './ResilientImage';

interface UnifiedRobotCard {
  id: string;
  titleAr: string;
  titleEn: string;
  coverTitleAr?: string;
  coverTitleEn?: string;
  gameAliases?: string;
  priceDa: number;
  priceUsdNum: number;
  priceFormatted: string;
  priceUsd: string;
  rawAedPrice?: string;
  imageUrl: string;
  affiliateUrl: string;
  platform: 'AliExpress' | 'Banggood' | 'Noon' | 'Temu' | 'Local';
  section: string;
  category: string;
  descriptionAr: string;
  descriptionEn: string;
  productRef?: Product;
  noonAnchor?: string;
}

type StoreView = 'main' | 'noon' | 'temu' | 'stores' | 'play';

interface GroundingSource {
  title: string;
  url: string;
}

interface RobotNavigationAction {
  view: StoreView;
  sectionAnchor?: string;
  openGame?: 'wheel' | 'finder' | 'truth_or_dare';
}

interface RobotLocaleAction {
  language?: string;
  currency?: string;
  theme?: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  productIds?: string[];
  sources?: GroundingSource[];
  navigation?: RobotNavigationAction | null;
  error?: boolean;
}

interface MiniAiRobotProps {
  lang: StoreLang;
  currency?: StoreCurrency;
  siteTheme?: string;
  liveFxRates?: Record<string, number>;
  translatedCatalog?: Record<string, TranslatedProductCopy>;
  gameCoverMeta?: Record<string, GameCoverSearchMeta>;
  products: Product[];
  activeView: StoreView;
  compareCount: number;
  ambientLights: boolean;
  onSelectView: (view: StoreView) => void;
  onQuickViewProduct: (product: Product) => void;
  onChangeStoreLocale?: (action: RobotLocaleAction) => void;
  onNavigateToSection?: (
    view: StoreView,
    anchor?: string,
    openGame?: 'wheel' | 'finder' | 'truth_or_dare',
  ) => void;
}

const LANGUAGE_OPTIONS: Array<{
  code: string;
  labelAr: string;
  labelEn: string;
  speechLocale: string;
}> = [
  { code: 'auto', labelAr: 'تلقائي (كل اللغات)', labelEn: 'Auto (All Languages)', speechLocale: '' },
  ...WORLD_LANGUAGES.map((l) => ({
    code: l.code,
    labelAr: `${l.flag} ${l.nativeName} (${l.nameAr})`,
    labelEn: `${l.flag} ${l.nativeName} (${l.nameEn})`,
    speechLocale: l.speechLocale,
  })),
];

function resolveFallbackSpeechLocale(text: string, preferredLocale?: string): string {
  if (preferredLocale) return preferredLocale;
  if (/[\u0600-\u06FF]/.test(text)) return 'ar-SA';
  if (/[\u0400-\u04FF]/.test(text)) return 'ru-RU';
  if (/[\u0900-\u097F]/.test(text)) return 'hi-IN';
  if (/[\u3040-\u30FF]/.test(text)) return 'ja-JP';
  if (/[\uAC00-\uD7AF]/.test(text)) return 'ko-KR';
  if (/[\u4E00-\u9FFF]/.test(text)) return 'zh-CN';
  if (/[\u0370-\u03FF]/.test(text)) return 'el-GR';
  return 'en-US';
}

const TOD_SUGGESTIONS_AR = [
  'غنّي بيتين راب مضحكين عن التكنولوجيا!',
  'تكلّم كقرصان بحري يبيع نظارات ذكية!',
  'اخترع نكتة سريعة عن الروبوتات!',
];

const TOD_SUGGESTIONS_EN = [
  'Sing a funny 2-line rap about gadgets!',
  'Talk like a pirate pitching smart glasses!',
  'Tell a quick hilarious joke about AI!',
];

function RobotAvatarIcon({
  speaking = false,
  thinking = false,
  size = 'md',
}: {
  speaking?: boolean;
  thinking?: boolean;
  size?: 'sm' | 'md' | 'lg';
}) {
  const dims =
    size === 'lg' ? 'h-10 w-10' : size === 'sm' ? 'h-7 w-7' : 'h-8 w-8';

  return (
    <div className={`relative flex items-center justify-center ${dims}`}>
      <svg viewBox="0 0 48 48" className="h-full w-full drop-shadow-[0_2px_10px_rgba(34,211,238,0.45)]" fill="none">
        {/* Glowing Antenna */}
        <line x1="24" y1="5" x2="24" y2="11" stroke="#22D3EE" strokeWidth="2.5" strokeLinecap="round" />
        <circle
          cx="24"
          cy="4.5"
          r="3"
          fill={speaking ? '#FACC15' : thinking ? '#F472B6' : '#22D3EE'}
          className={speaking || thinking ? 'animate-ping' : ''}
        />
        <circle cx="24" cy="4.5" r="2.4" fill={speaking ? '#FDE047' : '#67E8F9'} />

        {/* Ears */}
        <rect x="4" y="20" width="4" height="10" rx="2" fill="#0EA5E9" />
        <rect x="40" y="20" width="4" height="10" rx="2" fill="#0EA5E9" />

        {/* Head */}
        <rect
          x="8"
          y="11"
          width="32"
          height="28"
          rx="10"
          fill="#0F172A"
          stroke={speaking ? '#FACC15' : '#22D3EE'}
          strokeWidth="2.2"
        />

        {/* Visor */}
        <rect x="12.5" y="16" width="23" height="13" rx="6" fill="#050B14" stroke="#1E293B" strokeWidth="1" />

        {/* Expressive Eyes */}
        {thinking ? (
          <>
            <circle cx="19" cy="22.5" r="2.3" fill="#F472B6" className="animate-bounce" />
            <circle cx="29" cy="22.5" r="2.3" fill="#22D3EE" className="animate-bounce" />
          </>
        ) : speaking ? (
          <>
            <path d="M16.5 22.5Q19 19.5 21.5 22.5" stroke="#67E8F9" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M26.5 22.5Q29 19.5 31.5 22.5" stroke="#67E8F9" strokeWidth="2.4" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="19" cy="22" r="2.5" fill="#38BDF8" />
            <circle cx="29" cy="22" r="2.5" fill="#38BDF8" />
            <circle cx="19.8" cy="21" r="0.8" fill="#FFFFFF" />
            <circle cx="29.8" cy="21" r="0.8" fill="#FFFFFF" />
          </>
        )}

        {/* Animated Mouth / Voice Equalizer */}
        {speaking ? (
          <g fill="#FACC15">
            <rect x="17" y="32" width="2.4" height="4" rx="1.2" className="animate-pulse" />
            <rect x="21" y="31" width="2.4" height="6" rx="1.2" />
            <rect x="25" y="31.5" width="2.4" height="5" rx="1.2" className="animate-pulse" />
            <rect x="29" y="32" width="2.4" height="4" rx="1.2" />
          </g>
        ) : (
          <path
            d="M18.5 33.2C20.5 35.5 27.5 35.5 29.5 33.2"
            stroke="#34D399"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        )}
      </svg>
    </div>
  );
}

export function MiniAiRobot({
  lang,
  currency,
  siteTheme = 'obsidian',
  liveFxRates,
  translatedCatalog,
  gameCoverMeta,
  products,
  activeView,
  compareCount,
  ambientLights,
  onSelectView,
  onQuickViewProduct,
  onChangeStoreLocale,
  onNavigateToSection,
}: MiniAiRobotProps) {
  const isEn = !isArabicLang(lang);
  const isRtl = isRtlLang(lang);
  const [isOpen, setIsOpen] = useState(false);
  const [voiceLang, setVoiceLang] = useState<string>('auto');
  // Do NOT auto-play voice until visitor explicitly clicks Listen or enables voice
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [loadingAudioId, setLoadingAudioId] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [showTodBar, setShowTodBar] = useState(false);
  const [todMode, setTodMode] = useState<'player' | 'bot_dare'>('bot_dare');
  const [botDareInput, setBotDareInput] = useState('');
  const [todHistory, setTodHistory] = useState<string[]>([]);
  const [isTodLoading, setIsTodLoading] = useState(false);
  const [hintDismissed, setHintDismissed] = useState(false);

  const [launcherPos, setLauncherPos] = useState<{ left: number; top: number } | null>(() => {
    try {
      const raw = localStorage.getItem('omnimarket_robot_launcher_pos_v1');
      if (raw) {
        const parsed = JSON.parse(raw) as { left?: number; top?: number };
        if (
          typeof parsed?.left === 'number' &&
          Number.isFinite(parsed.left) &&
          typeof parsed?.top === 'number' &&
          Number.isFinite(parsed.top)
        ) {
          return { left: parsed.left, top: parsed.top };
        }
      }
    } catch {
      // Ignore storage read errors
    }
    return null;
  });
  const [isDraggingLauncher, setIsDraggingLauncher] = useState(false);
  const [panelPos, setPanelPos] = useState<{ left: number; top: number } | null>(null);
  const [isDraggingPanel, setIsDraggingPanel] = useState(false);

  const launcherRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLElement | null>(null);
  const suppressLauncherClickRef = useRef(false);

  const initialGreeting = useMemo<ChatMessage>(
    () => ({
      id: 'welcome',
      role: 'model',
      text: isEn
        ? "Hi! I'm OmniBot 🤖 Your mini AI companion! I can help you browse products & stores, play fun riddles or games, fetch real-time answers on anything in the world, and talk with you in your language!"
        : 'أهلاً بك! أنا أومني بوت (OmniBot) 🤖 روبوتك الصغير الذكي! أساعدك في تصفح المتجر والبحث عن المنتجات، ألعب وأمرح معك بالألغاز والألعاب، أجلب لك أي معلومة من العالم، وأتحدث معك بصوتي بكل اللغات!',
    }),
    [isEn],
  );

  const [messages, setMessages] = useState<ChatMessage[]>([initialGreeting]);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);

  // Keep dragged robot launcher & open panel inside viewport bounds on resize
  useEffect(() => {
    const clampPositions = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      setLauncherPos((prev) => {
        if (!prev) return prev;
        const w = launcherRef.current?.offsetWidth || 64;
        const h = launcherRef.current?.offsetHeight || 64;
        const nextLeft = Math.max(8, Math.min(vw - w - 8, prev.left));
        const nextTop = Math.max(8, Math.min(vh - h - 8, prev.top));
        if (nextLeft === prev.left && nextTop === prev.top) return prev;
        return { left: nextLeft, top: nextTop };
      });
      setPanelPos((prev) => {
        if (!prev) return prev;
        const w = panelRef.current?.offsetWidth || 360;
        const h = panelRef.current?.offsetHeight || 520;
        const nextLeft = Math.max(8, Math.min(vw - w - 8, prev.left));
        const nextTop = Math.max(8, Math.min(vh - h - 8, prev.top));
        if (nextLeft === prev.left && nextTop === prev.top) return prev;
        return { left: nextLeft, top: nextTop };
      });
    };

    clampPositions();
    window.addEventListener('resize', clampPositions);
    return () => window.removeEventListener('resize', clampPositions);
  }, [isOpen]);

  // Keep initial welcome message localized if conversation hasn't started yet
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0]?.id === 'welcome') {
        return [initialGreeting];
      }
      return prev;
    });
  }, [initialGreeting]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, showTodBar]);

  const stopSpeaking = useCallback(() => {
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current.src = '';
      currentAudioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingMessageId(null);
    setLoadingAudioId(null);
  }, []);

  useEffect(() => {
    return () => {
      stopSpeaking();
      recognitionRef.current?.stop();
    };
  }, [stopSpeaking]);

  const effectiveSpeechCode = useMemo(() => {
    if (voiceLang !== 'auto') return voiceLang;
    return lang;
  }, [voiceLang, lang]);

  const allUnifiedCards = useMemo<UnifiedRobotCard[]>(() => {
    const liveAedRate = getCurrencyRatePerUsd('AED', liveFxRates);
    const liveDzdRate = getCurrencyRatePerUsd('DZD', liveFxRates);
    const safeAedRate = liveAedRate > 0 ? liveAedRate : AED_PER_USD;
    const safeDzdRate = liveDzdRate > 0 ? liveDzdRate : DA_PER_USD;

    const mainCards: UnifiedRobotCard[] = products.map((p) => {
      const enCopy = getLocalizedProductFields(p, 'en');
      const urlLower = p.affiliateUrl.toLowerCase();
      const platform: 'AliExpress' | 'Banggood' | 'Noon' | 'Temu' | 'Local' =
        p.origin === 'local'
          ? 'Local'
          : urlLower.includes('banggood')
            ? 'Banggood'
            : urlLower.includes('noon')
              ? 'Noon'
              : urlLower.includes('temu')
                ? 'Temu'
                : 'AliExpress';
      const usdNum = getProductUsdAmount(p, liveFxRates);
      const liveDa = getProductNativePriceInCurrency(p, 'DZD', liveFxRates);
      const liveDaRounded = Math.round(liveDa * 100) / 100;
      const liveArFormatted = formatProductPrimaryPrice(p, 'ar', 'DZD', liveFxRates);

      const coverMeta = gameCoverMeta?.[p.id];
      const gameAliases = coverMeta
        ? [
            coverMeta.printedText,
            ...(coverMeta.characters ?? []),
            ...(coverMeta.dialectAliases ?? []),
            ...(coverMeta.multilingualAliases ?? []),
          ]
            .filter(Boolean)
            .join(', ')
        : undefined;

      return {
        id: p.id,
        titleAr: p.title,
        titleEn: enCopy.title,
        coverTitleAr: coverMeta?.detectedTitleAr || undefined,
        coverTitleEn: coverMeta?.detectedTitleEn || undefined,
        gameAliases,
        priceDa: liveDaRounded > 0 ? liveDaRounded : p.priceDa,
        priceUsdNum: usdNum,
        priceFormatted: liveArFormatted,
        priceUsd: formatUsd(usdNum),
        imageUrl: p.imageUrl,
        affiliateUrl: p.affiliateUrl,
        platform,
        section: p.section,
        category: p.category,
        descriptionAr: p.description,
        descriptionEn: enCopy.description,
        productRef: p,
      };
    });

    const perfumeCards: UnifiedRobotCard[] = INITIAL_FRAGRANCES.filter(
      (f) => !f.isPlaceholder && f.imageUrl,
    ).map((f) => {
      const enCopy = getLocalizedFragranceFields(f, 'en');
      const aedNum = parseFloat((f.priceLabel || '0').replace(/[^0-9.]/g, '')) || 0;
      const usdNum = aedNum > 0 ? aedNum / safeAedRate : 0;
      const approxDa = Math.round(usdNum * safeDzdRate * 100) / 100;
      const arPrice =
        aedNum > 0
          ? `${f.priceLabel} د.إ (${approxDa.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} DA)`
          : 'السعر على صفحة نون';

      return {
        id: f.id,
        titleAr: f.title,
        titleEn: enCopy.title,
        priceDa: approxDa,
        priceUsdNum: usdNum,
        priceFormatted: arPrice,
        priceUsd: formatUsd(usdNum),
        rawAedPrice: f.priceLabel,
        imageUrl: f.imageUrl || '',
        affiliateUrl: f.affiliateUrl,
        platform: 'Noon',
        section: 'perfumes',
        category: 'perfumes',
        descriptionAr: f.subtitle,
        descriptionEn: enCopy.subtitle,
        noonAnchor: 'signature-perfumes',
      };
    });

    const noonCards: UnifiedRobotCard[] = NOON_SELECTED_PRODUCTS.map((n) => {
      const enCopy = getLocalizedNoonProductFields(n, 'en');
      const aedNum = parseFloat((n.priceLabel || '0').replace(/[^0-9.]/g, '')) || 0;
      const usdNum = aedNum > 0 ? aedNum / safeAedRate : 0;
      const approxDa = Math.round(usdNum * safeDzdRate * 100) / 100;
      const arPrice =
        aedNum > 0
          ? `${n.priceLabel} د.إ (${approxDa.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} DA)`
          : 'السعر على صفحة نون';

      return {
        id: n.id,
        titleAr: n.title,
        titleEn: enCopy.title,
        priceDa: approxDa,
        priceUsdNum: usdNum,
        priceFormatted: arPrice,
        priceUsd: formatUsd(usdNum),
        rawAedPrice: n.priceLabel,
        imageUrl: n.imageUrl,
        affiliateUrl: n.affiliateUrl,
        platform: 'Noon',
        section: 'noon-deals',
        category: 'noon',
        descriptionAr: n.subtitle,
        descriptionEn: enCopy.subtitle,
        noonAnchor: 'noon-products',
      };
    });

    return [...mainCards, ...perfumeCards, ...noonCards];
  }, [products, gameCoverMeta, liveFxRates]);

  const catalogPayload = useMemo(
    () =>
      allUnifiedCards.map((c) => ({
        id: c.id,
        titleAr: c.titleAr,
        titleEn: c.titleEn,
        coverTitleAr: c.coverTitleAr,
        coverTitleEn: c.coverTitleEn,
        gameAliases: c.gameAliases,
        priceDa: c.priceDa,
        priceUsdNum: c.priceUsdNum,
        priceFormatted: c.priceFormatted,
        priceUsd: c.priceUsd,
        section: c.section,
        category: c.category,
        platform: c.platform,
        descriptionAr: c.descriptionAr,
        descriptionEn: c.descriptionEn,
        affiliateUrl: c.affiliateUrl,
      })),
    [allUnifiedCards],
  );

  const cardsById = useMemo(() => {
    const map = new Map<string, UnifiedRobotCard>();
    for (const c of allUnifiedCards) {
      map.set(c.id, c);
    }
    return map;
  }, [allUnifiedCards]);

  const speakMessage = useCallback(
    async (messageId: string, text: string) => {
      if (speakingMessageId === messageId || loadingAudioId === messageId) {
        stopSpeaking();
        return;
      }

      stopSpeaking();
      setLoadingAudioId(messageId);

      try {
        const response = await fetch('/api/robot/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text,
            langCode: voiceLang,
            siteLang: lang,
          }),
        });

        const data = (await response.json()) as {
          audioBase64?: string;
          mimeType?: string;
          error?: string;
        };

        if (!response.ok || !data.audioBase64) {
          throw new Error(data.error || 'Voice synthesis failed');
        }

        const audio = new Audio(`data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`);
        currentAudioRef.current = audio;
        setLoadingAudioId(null);
        setSpeakingMessageId(messageId);

        audio.onended = () => {
          if (currentAudioRef.current === audio) {
            currentAudioRef.current = null;
          }
          setSpeakingMessageId(null);
        };
        audio.onerror = () => {
          if (currentAudioRef.current === audio) {
            currentAudioRef.current = null;
          }
          setSpeakingMessageId(null);
        };

        await audio.play();
      } catch {
        setLoadingAudioId(null);
        // Clean Web Speech fallback if browser audio autoplay policy blocks Audio element
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          try {
            const cleaned = text.replace(/[*_`#]/g, ' ').trim();
            const utter = new SpeechSynthesisUtterance(cleaned);
            const selectedOption = LANGUAGE_OPTIONS.find(
              (o) => o.code === effectiveSpeechCode,
            );
            utter.lang = resolveFallbackSpeechLocale(
              cleaned,
              voiceLang === 'auto' ? undefined : selectedOption?.speechLocale,
            );
            utter.onstart = () => setSpeakingMessageId(messageId);
            utter.onend = () => setSpeakingMessageId(null);
            utter.onerror = () => setSpeakingMessageId(null);
            window.speechSynthesis.speak(utter);
          } catch {
            setSpeakingMessageId(null);
          }
        }
      }
    },
    [effectiveSpeechCode, lang, loadingAudioId, speakingMessageId, stopSpeaking, voiceLang],
  );

  const parseRobotError = useCallback(
    (err: unknown): string => {
      const errCode = (err as { code?: string })?.code || '';
      const errStatus = (err as { status?: number })?.status || 0;
      const errText = err instanceof Error ? err.message : 'Unexpected error';
      const lower = errText.toLowerCase();

      const isMissingKey =
        errCode === 'GEMINI_API_KEY_MISSING' ||
        errCode === 'API_KEY_INVALID' ||
        lower.includes('gemini_api_key');
      const isQuota =
        errStatus === 429 ||
        errCode === 'RESOURCE_EXHAUSTED' ||
        lower.includes('quota') ||
        errText.includes('429');
      const isBusyOrTimeout =
        errStatus === 503 ||
        errStatus === 504 ||
        errStatus === 502 ||
        errCode === 'UNAVAILABLE' ||
        errCode === 'DEADLINE_EXCEEDED' ||
        lower.includes('high demand') ||
        lower.includes('temporarily') ||
        lower.includes('timed out') ||
        lower.includes('aborted');

      if (isMissingKey) {
        return isEn
          ? 'Please check your GEMINI_API_KEY in Settings > Secrets so OmniBot can connect.'
          : 'يرجى التحقق من إعداد مفتاح GEMINI_API_KEY في لوحة Settings > Secrets ليتمكن أومني بوت من الاتصال.';
      }
      if (isQuota) {
        return isEn
          ? 'API request limit reached momentarily. Please wait a moment and try again, or verify your quota in Settings > Secrets.'
          : 'تم الوصول للحد الأقصى المؤقت لطلبات الذكاء الاصطناعي. انتظر لحظات وأعد المحاولة أو تحقق من الحصة في Settings > Secrets.';
      }
      if (isBusyOrTimeout) {
        return isEn
          ? 'The AI servers are experiencing a brief spike in demand right now. Please tap Send again in a moment!'
          : 'خوادم الذكاء الاصطناعي تشهد ضغطاً مؤقتاً في هذه اللحظة. أعد إرسال رسالتك بعد لحظات قليلة وسأجيبك فوراً!';
      }
      return isEn
        ? `Could not connect right now (${errText}). Please try again.`
        : `عذراً! تعذّر الاتصال بالذكاء الاصطناعي مؤقتاً. حاول مرة أخرى بعد لحظة.`;
    },
    [isEn],
  );

  const safeReadJson = async <T,>(res: Response): Promise<T> => {
    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      return (await res.json()) as T;
    }
    const text = await res.text().catch(() => '');
    const err = new Error(text.slice(0, 140) || `HTTP ${res.status}`);
    (err as Error & { status?: number }).status = res.status;
    throw err;
  };

  const sendMessage = useCallback(
    async (rawText: string) => {
      const trimmed = rawText.trim();
      if (!trimmed || isSending) return;

      setHintDismissed(true);
      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        text: trimmed,
      };

      const nextHistory = [...messages, userMsg];
      setMessages(nextHistory);
      setInputText('');
      setIsSending(true);

      try {
        const res = await fetch('/api/robot/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: nextHistory
              .filter((m) => !m.error)
              .map((m) => ({ role: m.role, text: m.text })),
            siteLang: lang,
            siteCurrency: currency || 'DZD',
            siteTheme,
            voiceLang,
            activeView,
            catalogItems: catalogPayload,
          }),
        });

        const data = await safeReadJson<{
          reply?: string;
          matchedProductIds?: string[];
          navigationAction?: RobotNavigationAction | null;
          localeAction?: RobotLocaleAction | null;
          sources?: GroundingSource[];
          code?: string;
          error?: string;
        }>(res);

        if (!res.ok) {
          const codedErr = new Error(data.error || `HTTP ${res.status}`);
          (codedErr as Error & { code?: string; status?: number }).code = data.code;
          (codedErr as Error & { code?: string; status?: number }).status = res.status;
          throw codedErr;
        }

        const botMsgId = `m-${Date.now()}`;
        const botMsg: ChatMessage = {
          id: botMsgId,
          role: 'model',
          text:
            data.reply ||
            (isEn ? 'Here is what I found!' : 'تفضل ما وجدته لك!'),
          productIds: data.matchedProductIds,
          sources: data.sources,
          navigation: data.navigationAction,
        };

        setMessages((prev) => [...prev, botMsg]);

        if (
          data.localeAction &&
          (data.localeAction.language ||
            data.localeAction.currency ||
            data.localeAction.theme)
        ) {
          onChangeStoreLocale?.(data.localeAction);
        }

        if (data.navigationAction) {
          const nav = data.navigationAction;
          if (onNavigateToSection) {
            onNavigateToSection(nav.view, nav.sectionAnchor, nav.openGame);
          } else {
            onSelectView(nav.view);
            if (nav.sectionAnchor) {
              window.setTimeout(() => {
                document
                  .getElementById(nav.sectionAnchor!)
                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }, 150);
            }
          }
        }

        if (autoSpeak && botMsg.text) {
          void speakMessage(botMsgId, botMsg.text);
        }
      } catch (err: unknown) {
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'model',
            text: parseRobotError(err),
            error: true,
          },
        ]);
      } finally {
        setIsSending(false);
      }
    },
    [
      activeView,
      autoSpeak,
      catalogPayload,
      currency,
      isEn,
      isSending,
      lang,
      messages,
      onChangeStoreLocale,
      onNavigateToSection,
      onSelectView,
      parseRobotError,
      siteTheme,
      speakMessage,
      voiceLang,
    ],
  );

  const toggleVoiceInput = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        maxAlternatives: number;
        onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
        stop: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        maxAlternatives: number;
        onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
        stop: () => void;
      };
    };

    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setMessages((prev) => [
        ...prev,
        {
          id: `mic-warn-${Date.now()}`,
          role: 'model',
          text: isEn
            ? 'Voice microphone input is not supported in this browser, please type your message below and I can still talk back out loud!'
            : 'إدخال الميكروفون غير مدعوم في هذا المتصفح، يمكنك كتابة سؤالك وسأتحدث معك بالصوت تلقائياً!',
        },
      ]);
      return;
    }

    const rec = new SpeechRec();
    const targetOption = LANGUAGE_OPTIONS.find((o) => o.code === effectiveSpeechCode);
    rec.lang = targetOption?.speechLocale || (isEn ? 'en-US' : 'ar-SA');
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    rec.onresult = (event) => {
      const spoken = event.results?.[0]?.[0]?.transcript?.trim();
      setIsListening(false);
      if (spoken) {
        void sendMessage(spoken);
      }
    };
    rec.onerror = () => {
      setIsListening(false);
    };
    rec.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = rec;
    setIsListening(true);
    rec.start();
  };

  const playTruthOrDareForPlayer = async (choice: 'truth' | 'dare') => {
    if (isTodLoading || isSending) return;
    setHintDismissed(true);
    setShowTodBar(false);
    setIsTodLoading(true);

    const userMsg: ChatMessage = {
      id: `u-tod-${Date.now()}`,
      role: 'user',
      text:
        choice === 'dare'
          ? isEn
            ? '🔥 Truth or Dare: I choose DARE! Challenge me!'
            : '🔥 صراحة أو جرأة: أختار جرأة! تحدّني الآن!'
          : isEn
            ? '🕵️ Truth or Dare: I choose TRUTH! Ask me!'
            : '🕵️ صراحة أو جرأة: أختار صراحة! اسألني!',
    };
    setMessages((prev) => [...prev, userMsg]);

    try {
      const sampleProducts = catalogPayload.slice(0, 5).map((p) => ({
        title: isEn ? p.titleEn : p.titleAr,
        price: isEn ? p.priceUsd : p.priceFormatted,
      }));

      const res = await fetch('/api/robot/truth-or-dare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: choice === 'dare' ? 'player-dare' : 'player-truth',
          siteLang: lang,
          voiceLang,
          history: todHistory,
          sampleProducts,
        }),
      });

      const data = await safeReadJson<{
        challenge?: string;
        tip?: string;
        mood?: string;
        code?: string;
        error?: string;
      }>(res);

      if (!res.ok || !data.challenge) {
        const codedErr = new Error(data.error || `HTTP ${res.status}`);
        (codedErr as Error & { code?: string; status?: number }).code = data.code;
        (codedErr as Error & { code?: string; status?: number }).status = res.status;
        throw codedErr;
      }

      setTodHistory((prev) => [...prev.slice(-8), data.challenge!]);
      const fullReply = `${data.mood || (choice === 'dare' ? '🔥' : '🕵️')} ${data.challenge}${
        data.tip ? `\n\n💡 ${data.tip}` : ''
      }`;
      const botId = `m-tod-${Date.now()}`;
      setMessages((prev) => [
        ...prev,
        { id: botId, role: 'model', text: fullReply },
      ]);
      if (autoSpeak) {
        void speakMessage(botId, data.challenge);
      }
    } catch (err: unknown) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-tod-${Date.now()}`,
          role: 'model',
          text: parseRobotError(err),
          error: true,
        },
      ]);
    } finally {
      setIsTodLoading(false);
    }
  };

  const executeBotDare = async (customCommand?: string) => {
    const command = (customCommand ?? botDareInput).trim();
    if (!command || isTodLoading || isSending) return;
    setHintDismissed(true);
    setShowTodBar(false);
    if (!customCommand) setBotDareInput('');
    setIsTodLoading(true);

    const userMsg: ChatMessage = {
      id: `u-bdare-${Date.now()}`,
      role: 'user',
      text: isEn
        ? `⚡ Dare for OmniBot: ${command}`
        : `⚡ جرأة للروبوت أومني بوت: ${command}`,
    };
    setMessages((prev) => [...prev, userMsg]);

    try {
      const sampleProducts = catalogPayload.slice(0, 5).map((p) => ({
        title: isEn ? p.titleEn : p.titleAr,
        price: isEn ? p.priceUsd : p.priceFormatted,
      }));
      const gameCatalog = catalogPayload
        .filter(
          (p) =>
            p.section === 'play-games' ||
            p.section === 'play-games-ps5' ||
            p.section === 'gaming-pc',
        )
        .map((p) => ({
          id: p.id,
          title: isEn
            ? p.coverTitleEn || p.coverTitleAr || p.titleEn
            : p.coverTitleAr || p.coverTitleEn || p.titleAr,
          section: p.section,
          priceFormatted: p.priceFormatted,
          priceUsd: p.priceUsd,
          hints: p.gameAliases || '',
        }));

      const res = await fetch('/api/robot/truth-or-dare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'bot-dare',
          siteLang: lang,
          siteCurrency: currency || 'DZD',
          voiceLang,
          userRequest: command,
          sampleProducts,
          gameCatalog,
        }),
      });

      const data = await safeReadJson<{
        reply?: string;
        matchedProductIds?: string[];
        code?: string;
        error?: string;
      }>(res);
      if (!res.ok || !data.reply) {
        const codedErr = new Error(data.error || `HTTP ${res.status}`);
        (codedErr as Error & { code?: string; status?: number }).code = data.code;
        (codedErr as Error & { code?: string; status?: number }).status = res.status;
        throw codedErr;
      }

      const botId = `m-bdare-${Date.now()}`;
      setMessages((prev) => [
        ...prev,
        {
          id: botId,
          role: 'model',
          text: data.reply!,
          productIds: data.matchedProductIds,
        },
      ]);
      if (autoSpeak) {
        void speakMessage(botId, data.reply);
      }
    } catch (err: unknown) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-bdare-${Date.now()}`,
          role: 'model',
          text: parseRobotError(err),
          error: true,
        },
      ]);
    } finally {
      setIsTodLoading(false);
    }
  };

  const resetChat = () => {
    stopSpeaking();
    setShowTodBar(false);
    setTodHistory([]);
    setMessages([initialGreeting]);
  };

  const resetRobotPosition = useCallback(() => {
    setLauncherPos(null);
    setPanelPos(null);
    try {
      localStorage.removeItem('omnimarket_robot_launcher_pos_v1');
    } catch {
      // Ignore storage removal errors
    }
  }, []);

  const handleLauncherPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if ((e.target as HTMLElement).closest('[data-no-drag="true"]')) return;
    const el = launcherRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const startX = e.clientX;
    const startY = e.clientY;
    const origLeft = rect.left;
    const origTop = rect.top;
    let moved = false;
    let latestPos: { left: number; top: number } | null = null;

    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (!moved && Math.hypot(dx, dy) > 5) {
        moved = true;
        suppressLauncherClickRef.current = true;
        setIsDraggingLauncher(true);
      }
      if (!moved) return;

      const maxLeft = Math.max(8, window.innerWidth - rect.width - 8);
      const maxTop = Math.max(8, window.innerHeight - rect.height - 8);
      latestPos = {
        left: Math.round(Math.max(8, Math.min(maxLeft, origLeft + dx))),
        top: Math.round(Math.max(8, Math.min(maxTop, origTop + dy))),
      };
      setLauncherPos(latestPos);
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      setIsDraggingLauncher(false);
      if (moved && latestPos) {
        try {
          localStorage.setItem(
            'omnimarket_robot_launcher_pos_v1',
            JSON.stringify(latestPos),
          );
        } catch {
          // Ignore storage write errors
        }
        window.setTimeout(() => {
          suppressLauncherClickRef.current = false;
        }, 80);
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const handlePanelPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if ((e.target as HTMLElement).closest('button, a, input, select')) return;
    const el = panelRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const startX = e.clientX;
    const startY = e.clientY;
    const origLeft = rect.left;
    const origTop = rect.top;
    let moved = false;

    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (!moved && Math.hypot(dx, dy) > 4) {
        moved = true;
        setIsDraggingPanel(true);
      }
      if (!moved) return;

      const maxLeft = Math.max(8, window.innerWidth - rect.width - 8);
      const maxTop = Math.max(8, window.innerHeight - rect.height - 8);
      setPanelPos({
        left: Math.round(Math.max(8, Math.min(maxLeft, origLeft + dx))),
        top: Math.round(Math.max(8, Math.min(maxTop, origTop + dy))),
      });
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      setIsDraggingPanel(false);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const positionSideClass = isRtl ? 'right-4' : 'left-4';
  const bottomOffsetClass = compareCount > 0 ? 'bottom-20 sm:bottom-5' : 'bottom-4';

  const quickPrompts = isEn
    ? [
        {
          label: 'Truth or Dare 🎭',
          icon: Gamepad2,
          action: () => setShowTodBar((prev) => !prev),
        },
        {
          label: 'Riddle 🧩',
          icon: Sparkles,
          action: () =>
            void sendMessage(
              'Give me a clever interactive riddle to solve and keep score!',
            ),
        },
        {
          label: 'Browse AI Tech 🤖',
          icon: Compass,
          action: () =>
            void sendMessage(
              'Take me to the AI Products section and recommend your top 3 picks!',
            ),
        },
        {
          label: 'Ask Any Fact 🌍',
          icon: HelpCircle,
          action: () =>
            setInputText('What is an amazing space or science fact today?'),
        },
      ]
    : [
        {
          label: 'صراحة أو جرأة 🎭',
          icon: Gamepad2,
          action: () => setShowTodBar((prev) => !prev),
        },
        {
          label: 'حزورة 🧩',
          icon: Sparkles,
          action: () =>
            void sendMessage(
              'العب معي لعبة حزورة ذكية ومسلية، اعرض لي لغزاً جديداً وانتظر إجابتي!',
            ),
        },
        {
          label: 'تصفح منتجات AI 🤖',
          icon: Compass,
          action: () =>
            void sendMessage(
              'خذني إلى قسم منتجات AI واقترح لي أفضل 3 منتجات ذكية في المتجر!',
            ),
        },
        {
          label: 'اسأل أي معلومة 🌍',
          icon: HelpCircle,
          action: () =>
            setInputText('ما هي أهم أخبار التكنولوجيا اليوم أو أخبرني معلومة مذهلة؟'),
        },
      ];

  return (
    <>
      {/* Draggable Floating Compact Mini Robot Launcher */}
      {!isOpen && (
        <div
          ref={launcherRef}
          onPointerDown={handleLauncherPointerDown}
          style={
            launcherPos
              ? { left: `${launcherPos.left}px`, top: `${launcherPos.top}px` }
              : undefined
          }
          className={`fixed ${
            launcherPos ? '' : `${positionSideClass} ${bottomOffsetClass}`
          } z-40 flex items-center gap-2 touch-none select-none ${
            isDraggingLauncher ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          {!hintDismissed && !launcherPos && (
            <div className="hidden sm:flex items-center gap-2 rounded-xl border border-[#22D3EE]/40 bg-[#0A101D]/95 px-3 py-2 text-xs font-semibold text-[#E2E8F0] shadow-[0_10px_30px_rgba(0,0,0,0.7)] backdrop-blur-md">
              <span>
                {isEn
                  ? 'Drag me anywhere · Click to chat! 🤖'
                  : 'اسحبني لأي مكان لإبعادي · أو انقر للمحادثة! 🤖'}
              </span>
              <button
                type="button"
                data-no-drag="true"
                onClick={() => setHintDismissed(true)}
                aria-label={isEn ? 'Dismiss hint' : 'إخفاء التنبيه'}
                className="text-[#94A3B8] hover:text-white"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
          )}

          <div className="relative group">
            <button
              type="button"
              onClick={() => {
                if (suppressLauncherClickRef.current) {
                  suppressLauncherClickRef.current = false;
                  return;
                }
                setIsOpen(true);
                setHintDismissed(true);
              }}
              title={
                isEn
                  ? 'Click to chat · Drag to move OmniBot anywhere'
                  : 'انقر للدردشة · أو اسحب الروبوت لتحريكه وإبعاده لأي مكان'
              }
              aria-label={
                isEn
                  ? 'Open or drag OmniBot AI assistant'
                  : 'افتح أو اسحب الروبوت الذكي أومني بوت'
              }
              className={`relative flex h-14 w-14 items-center justify-center rounded-2xl border border-[#22D3EE]/55 bg-gradient-to-br from-[#0F172A] via-[#0A1222] to-[#081F2C] text-white transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22D3EE] ${
                isDraggingLauncher
                  ? 'scale-105 cursor-grabbing border-[#67E8F9] ring-2 ring-[#22D3EE]/60 shadow-[0_18px_40px_rgba(34,211,238,0.55)]'
                  : `cursor-grab hover:scale-105 hover:border-[#67E8F9] ${
                      ambientLights
                        ? 'shadow-[0_12px_32px_-4px_rgba(34,211,238,0.42)]'
                        : 'shadow-xl'
                    }`
              }`}
            >
              <RobotAvatarIcon size="lg" />
              <span
                aria-hidden="true"
                className="absolute -top-1 -end-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#34D399] ring-2 ring-[#06070B]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#022C22]" />
              </span>
              <span
                aria-hidden="true"
                className="absolute -bottom-1.5 -start-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-[#22D3EE]/60 bg-[#0B1526] text-[#67E8F9] shadow"
              >
                <Move className="h-2.5 w-2.5" />
              </span>
            </button>

            {launcherPos && (
              <button
                type="button"
                data-no-drag="true"
                onClick={resetRobotPosition}
                title={isEn ? 'Return robot to default corner' : 'إرجاع الروبوت لمكانه الافتراضي'}
                aria-label={isEn ? 'Reset robot position' : 'إرجاع الروبوت لمكانه الافتراضي'}
                className="absolute -top-2 -start-2 flex h-5 w-5 items-center justify-center rounded-full border border-white/25 bg-[#0F172A] text-[#CBD5E1] shadow hover:border-[#FF9900] hover:text-[#FBBF24] transition-colors"
              >
                <RotateCcw className="h-2.5 w-2.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Compact AI Companion Panel (also draggable by top header) */}
      {isOpen && (
        <aside
          ref={panelRef}
          data-robot-panel="true"
          style={
            panelPos
              ? {
                  left: `${panelPos.left}px`,
                  top: `${panelPos.top}px`,
                  right: 'auto',
                  bottom: 'auto',
                }
              : undefined
          }
          aria-label={isEn ? 'OmniBot AI Companion' : 'مساعد أومني بوت الذكي'}
          className={`fixed ${
            panelPos
              ? 'w-[calc(100vw-24px)] sm:w-[400px]'
              : `inset-x-3 bottom-3 sm:inset-x-auto ${
                  isRtl ? 'sm:right-5' : 'sm:left-5'
                } sm:bottom-5 sm:w-[400px]`
          } z-50 flex h-[min(575px,82dvh)] max-h-[84dvh] flex-col overflow-hidden rounded-2xl border ${
            isDraggingPanel
              ? 'border-[#67E8F9] ring-2 ring-[#22D3EE]/40'
              : 'border-[#22D3EE]/40'
          } bg-[#080B12]/96 text-[#F8FAFC] shadow-[0_24px_70px_-12px_rgba(0,0,0,0.92),0_0_38px_-10px_rgba(34,211,238,0.28)] backdrop-blur-xl`}
        >
          {/* Robot Draggable Header */}
          <div
            onPointerDown={handlePanelPointerDown}
            title={isEn ? 'Drag header to move window' : 'اسحب الشريط لتحريك النافذة'}
            className={`shrink-0 flex items-center justify-between gap-2 border-b border-white/10 bg-gradient-to-r from-[#0E1626] via-[#0B1220] to-[#0E1A22] px-3.5 py-2.5 touch-none select-none ${
              isDraggingPanel ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#22D3EE]/35 bg-[#061523]">
                <RobotAvatarIcon
                  speaking={Boolean(speakingMessageId)}
                  thinking={isSending || isTodLoading || Boolean(loadingAudioId)}
                  size="md"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h2 dir="ltr" className="font-display text-sm font-extrabold text-white truncate">
                    OmniBot <span className="text-[#22D3EE]">AI</span>
                  </h2>
                  <span className="rounded bg-[#22D3EE]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#67E8F9]">
                    Live
                  </span>
                  <Move className="h-3 w-3 text-[#64748B]" aria-hidden="true" />
                </div>
                <p className="text-[11px] text-[#94A3B8] truncate">
                  {speakingMessageId
                    ? isEn
                      ? 'Speaking aloud...'
                      : 'يتحدث الآن بالصوت...'
                    : isSending || isTodLoading
                      ? isEn
                        ? 'Thinking & crafting...'
                        : 'يفكر ويحضّر الرد...'
                      : isEn
                        ? 'Drag header to move · Browse & Play'
                        : 'اسحب للتحريك · تصفح وألعاب ومعلومات'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (autoSpeak) stopSpeaking();
                  setAutoSpeak((prev) => !prev);
                }}
                title={
                  autoSpeak
                    ? isEn
                      ? 'Voice replies ON'
                      : 'الرد الصوتي التلقائي مفعّل'
                    : isEn
                      ? 'Voice replies OFF'
                      : 'الرد الصوتي التلقائي مطفأ'
                }
                aria-label={
                  autoSpeak
                    ? isEn
                      ? 'Disable automatic voice playback'
                      : 'إيقاف التحدث التلقائي بالصوت'
                    : isEn
                      ? 'Enable automatic voice playback'
                      : 'تشغيل التحدث التلقائي بالصوت'
                }
                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border text-xs transition-colors ${
                  autoSpeak
                    ? 'border-[#34D399]/50 bg-[#07261C] text-[#34D399]'
                    : 'border-white/10 bg-white/5 text-[#94A3B8] hover:text-white'
                }`}
              >
                {autoSpeak ? (
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-4 w-4" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={resetChat}
                title={isEn ? 'Restart chat' : 'محادثة جديدة'}
                aria-label={isEn ? 'Restart chat' : 'محادثة جديدة'}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-[#94A3B8] hover:border-white/25 hover:text-white transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  setIsOpen(false);
                }}
                aria-label={isEn ? 'Close OmniBot' : 'إغلاق الروبوت'}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-[#94A3B8] hover:border-red-400/50 hover:text-white transition-colors"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Language Voice Selector Bar + Quick Actions */}
          <div className="shrink-0 border-b border-white/10 bg-[#0A0E17] px-3 py-2 space-y-2">
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <label
                htmlFor="robot-voice-lang"
                className="inline-flex items-center gap-1.5 font-semibold text-[#CBD5E1] whitespace-nowrap"
              >
                <Globe className="h-3.5 w-3.5 text-[#22D3EE]" aria-hidden="true" />
                <span>{isEn ? 'Voice & Reply Lang:' : 'لغة التحدث والرد:'}</span>
              </label>
              <select
                id="robot-voice-lang"
                value={voiceLang}
                onChange={(e) => setVoiceLang(e.target.value)}
                className="h-7 max-w-[180px] rounded-md border border-white/15 bg-[#111827] px-2 text-[11px] font-semibold text-[#67E8F9] focus:border-[#22D3EE] focus:outline-none"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {isEn ? opt.labelEn : opt.labelAr}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 custom-scrollbar">
              {quickPrompts.map((chip) => {
                const Icon = chip.icon;
                return (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={chip.action}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#121826] px-2.5 py-1 text-[11px] font-semibold text-[#E2E8F0] hover:border-[#22D3EE]/50 hover:bg-[#172236] hover:text-white whitespace-nowrap shrink-0 transition-colors"
                  >
                    <Icon className="h-3 w-3 text-[#22D3EE]" aria-hidden="true" />
                    <span>{chip.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Truth or Dare AI Tray with Small X Close Button */}
          {showTodBar && (
            <div className="shrink-0 relative border-b border-[#34D399]/30 bg-[#071412] px-3 py-2 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-1.5">
                <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#0B1B18] p-0.5">
                  <button
                    type="button"
                    onClick={() => setTodMode('bot_dare')}
                    className={`rounded-md px-2 py-1 text-[11px] font-bold transition-colors ${
                      todMode === 'bot_dare'
                        ? 'bg-[#FB923C]/25 text-[#FED7AA]'
                        : 'text-[#94A3B8] hover:text-white'
                    }`}
                  >
                    {isEn ? '⚡ Dare Bot Anything' : '⚡ جرأة للروبوت'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setTodMode('player')}
                    className={`rounded-md px-2 py-1 text-[11px] font-bold transition-colors ${
                      todMode === 'player'
                        ? 'bg-[#22D3EE]/20 text-[#67E8F9]'
                        : 'text-[#94A3B8] hover:text-white'
                    }`}
                  >
                    {isEn ? '🎯 Challenge Me' : '🎯 تحداني يا روبوت'}
                  </button>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      if (onNavigateToSection) {
                        onNavigateToSection('play', undefined, 'truth_or_dare');
                      } else {
                        onSelectView('play');
                      }
                      setShowTodBar(false);
                      setIsOpen(false);
                    }}
                    className="inline-flex items-center gap-1 rounded-md border border-[#34D399]/40 bg-[#0A2920] px-2 py-1 text-[10px] font-extrabold text-[#6EE7B7] hover:bg-[#0E3B2E]"
                  >
                    <Gamepad2 className="h-3 w-3" aria-hidden="true" />
                    <span>{isEn ? 'Full Arena' : 'الساحة الكاملة'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowTodBar(false)}
                    title={isEn ? 'Close Truth or Dare' : 'إغلاق لوحة صراحة أو جرأة'}
                    aria-label={isEn ? 'Close Truth or Dare' : 'إغلاق لوحة صراحة أو جرأة'}
                    className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-white/15 bg-white/5 text-[#CBD5E1] hover:border-red-400/50 hover:bg-red-500/20 hover:text-white transition-colors"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {todMode === 'player' ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isTodLoading}
                    onClick={() => void playTruthOrDareForPlayer('truth')}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#38BDF8]/45 bg-[#092030] px-2.5 py-1.5 text-[11px] font-extrabold text-[#7DD3FC] hover:bg-[#0D2C42] disabled:opacity-50"
                  >
                    <MessageCircleQuestion className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isEn ? 'Truth (AI)' : 'صراحة (سؤال AI)'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={isTodLoading}
                    onClick={() => void playTruthOrDareForPlayer('dare')}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#FB7185]/45 bg-[#2A0D18] px-2.5 py-1.5 text-[11px] font-extrabold text-[#FDA4AF] hover:bg-[#3A1121] disabled:opacity-50"
                  >
                    <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isEn ? 'Dare (AI)' : 'جرأة (تحدي AI)'}</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <div className="flex gap-1 overflow-x-auto pb-0.5 custom-scrollbar">
                    {(isEn ? TOD_SUGGESTIONS_EN : TOD_SUGGESTIONS_AR).map((sug) => (
                      <button
                        key={sug}
                        type="button"
                        disabled={isTodLoading}
                        onClick={() => void executeBotDare(sug)}
                        className="rounded-md border border-[#FB923C]/35 bg-[#1F120A] px-2 py-1 text-[10px] font-semibold text-[#FED7AA] hover:border-[#FB923C] whitespace-nowrap shrink-0 disabled:opacity-50"
                      >
                        ⚡ {sug}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={botDareInput}
                      onChange={(e) => setBotDareInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          void executeBotDare();
                        }
                      }}
                      placeholder={
                        isEn
                          ? 'Dare OmniBot to do ANYTHING...'
                          : 'اطلب من الروبوت تنفيذ أي جرأة تريدها...'
                      }
                      className="h-8 min-w-0 flex-1 rounded-lg border border-[#FB923C]/40 bg-[#0A0E17] px-2.5 text-[11px] text-white placeholder:text-[#64748B] focus:border-[#FB923C] focus:outline-none"
                    />
                    <button
                      type="button"
                      disabled={!botDareInput.trim() || isTodLoading}
                      onClick={() => void executeBotDare()}
                      className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#FB923C] px-2.5 text-[11px] font-extrabold text-[#111827] hover:bg-[#FDBA74] disabled:opacity-45"
                    >
                      <Zap className="h-3 w-3" aria-hidden="true" />
                      <span>{isEn ? 'Do It!' : 'نفّذ!'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Chat Feed */}
          <div className="min-h-0 flex-1 overflow-y-auto px-3.5 py-3 space-y-3 custom-scrollbar">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              const isSpeakingThis = speakingMessageId === msg.id;
              const isLoadingAudioThis = loadingAudioId === msg.id;
              const matchedCards = (msg.productIds || [])
                .map((id) => cardsById.get(id))
                .filter((c): c is UnifiedRobotCard => Boolean(c))
                .slice(0, 4);

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed ${
                      isUser
                        ? 'bg-gradient-to-br from-[#FF9900] to-[#F59E0B] text-[#090B10] font-semibold'
                        : msg.error
                          ? 'border border-red-400/40 bg-red-950/50 text-red-100'
                          : 'border border-white/10 bg-[#101624] text-[#F1F5F9]'
                    }`}
                  >
                    <p className="whitespace-pre-wrap break-words">{msg.text}</p>

                    {/* Navigation feedback */}
                    {!isUser && msg.navigation && (
                      <div className="mt-2 flex items-center gap-1.5 rounded-lg border border-[#22D3EE]/35 bg-[#082230] px-2.5 py-1.5 text-[11px] font-semibold text-[#67E8F9]">
                        <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>
                          {isEn
                            ? `Switched view to: ${msg.navigation.view}`
                            : `تم نقلك إلى: ${
                                msg.navigation.view === 'stores'
                                  ? 'صفحة تصنيف المتاجر'
                                  : msg.navigation.view === 'noon'
                                    ? 'صفحة عطور وعروض نون'
                                    : msg.navigation.view === 'temu'
                                      ? 'قسم منتجات Temu'
                                      : msg.navigation.view === 'play'
                                        ? 'قسم الألعاب'
                                        : 'المتجر الرئيسي'
                              }`}
                        </span>
                      </div>
                    )}

                    {/* Recommended Store Products (Main + Perfumes + Noon) */}
                    {!isUser && matchedCards.length > 0 && (
                      <div className="mt-2.5 space-y-1.5 border-t border-white/10 pt-2">
                        {matchedCards.map((item) => {
                          const coverTitle = isEn
                            ? item.coverTitleEn || item.coverTitleAr
                            : item.coverTitleAr || item.coverTitleEn;
                          const displayTitle =
                            coverTitle ||
                            (item.productRef
                              ? getLocalizedProductFields(item.productRef, lang, translatedCatalog).title
                              : isEn
                                ? item.titleEn
                                : item.titleAr);
                          const priceLabel = item.productRef
                            ? formatProductPrimaryPrice(item.productRef, lang, currency, liveFxRates)
                            : item.rawAedPrice
                              ? formatNoonPrice(item.rawAedPrice, lang, currency, liveFxRates) || item.priceFormatted
                              : currency
                                ? formatUsdInCurrency(item.priceUsdNum, currency, liveFxRates)
                                : isEn
                                  ? item.priceUsd
                                  : item.priceFormatted;
                          return (
                            <div
                              key={item.id}
                              className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#0A0E18] p-1.5"
                            >
                              <ResilientImage
                                src={item.imageUrl}
                                alt={displayTitle}
                                className="h-10 w-10 shrink-0 rounded bg-white object-contain p-0.5"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-[11px] font-bold text-white">
                                  {displayTitle}
                                </p>
                                <p dir="ltr" className="text-[11px] font-extrabold text-[#FBBF24] tabular-nums">
                                  {priceLabel}
                                </p>
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (item.productRef) {
                                      onQuickViewProduct(item.productRef);
                                    } else if (onNavigateToSection) {
                                      onNavigateToSection('noon', item.noonAnchor);
                                    } else {
                                      onSelectView('noon');
                                    }
                                  }}
                                  title={
                                    item.productRef
                                      ? isEn
                                        ? 'Quick View'
                                        : 'معاينة'
                                      : isEn
                                        ? 'View in Showcase'
                                        : 'عرض في القسم'
                                  }
                                  className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/15 bg-white/5 text-[#CBD5E1] hover:border-[#22D3EE] hover:text-white"
                                >
                                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                                <a
                                  href={item.affiliateUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title={isEn ? 'Order now' : 'اطلب الآن'}
                                  className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#FF9900] text-[#090B10] hover:bg-[#FBBF24]"
                                >
                                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                </a>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Web Grounding Sources */}
                    {!isUser && msg.sources && msg.sources.length > 0 && (
                      <div className="mt-2 border-t border-white/10 pt-2">
                        <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
                          {isEn ? 'Sources' : 'مصادر المعلومات'}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {msg.sources.map((src) => (
                            <a
                              key={src.url}
                              href={src.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex max-w-full items-center gap-1 rounded border border-[#22D3EE]/30 bg-[#081A24] px-2 py-0.5 text-[10px] font-medium text-[#67E8F9] hover:border-[#22D3EE] truncate"
                            >
                              <ExternalLink className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                              <span className="truncate max-w-[150px]">{src.title}</span>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Voice Playback Control per Message */}
                    {!isUser && !msg.error && (
                      <div className="mt-2 flex items-center justify-end border-t border-white/5 pt-1.5">
                        <button
                          type="button"
                          onClick={() => void speakMessage(msg.id, msg.text)}
                          className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                            isSpeakingThis
                              ? 'bg-[#34D399]/20 text-[#34D399]'
                              : 'text-[#94A3B8] hover:bg-white/5 hover:text-[#67E8F9]'
                          }`}
                        >
                          {isLoadingAudioThis ? (
                            <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                          ) : (
                            <Volume2 className="h-3 w-3" aria-hidden="true" />
                          )}
                          <span>
                            {isLoadingAudioThis
                              ? isEn
                                ? 'Preparing voice...'
                                : 'تحضير الصوت...'
                              : isSpeakingThis
                                ? isEn
                                  ? 'Stop Voice'
                                  : 'إيقاف الصوت'
                                : isEn
                                  ? 'Listen'
                                  : 'استمع'}
                          </span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {(isSending || isTodLoading) && (
              <div className="flex items-start">
                <div className="inline-flex items-center gap-2 rounded-2xl border border-[#22D3EE]/25 bg-[#0D1524] px-3.5 py-2 text-xs text-[#67E8F9]">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  <span>
                    {isEn ? 'OmniBot is thinking...' : 'أومني بوت يفكر ويحضّر الرد...'}
                  </span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Bar with Voice Mic & Send */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(inputText);
            }}
            className="shrink-0 flex items-center gap-1.5 border-t border-white/10 bg-[#0A0E17] p-2.5"
          >
            <button
              type="button"
              onClick={toggleVoiceInput}
              title={
                isListening
                  ? isEn
                    ? 'Stop listening'
                    : 'إيقاف الاستماع'
                  : isEn
                    ? 'Speak to OmniBot'
                    : 'تحدث مع أومني بوت بالميكروفون'
              }
              aria-label={
                isListening
                  ? isEn
                    ? 'Stop voice input'
                    : 'إيقاف الميكروفون'
                  : isEn
                    ? 'Start voice input'
                    : 'بدء التحدث بالميكروفون'
              }
              className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-all ${
                isListening
                  ? 'border-red-400 bg-red-500/20 text-red-300 animate-pulse'
                  : 'border-white/12 bg-[#121826] text-[#94A3B8] hover:border-[#22D3EE]/50 hover:text-[#67E8F9]'
              }`}
            >
              {isListening ? (
                <MicOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Mic className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                isListening
                  ? isEn
                    ? 'Listening to your voice...'
                    : 'أستمع إلى صوتك الآن...'
                  : isEn
                    ? 'Ask anything, find products, or play...'
                    : 'اسأل أي معلومة، اطلب منتجاً، أو العب...'
              }
              className="h-10 min-w-0 flex-1 rounded-xl border border-white/12 bg-[#121826] px-3 text-xs sm:text-sm text-white placeholder:text-[#64748B] focus:border-[#22D3EE] focus:outline-none"
            />

            <button
              type="submit"
              disabled={!inputText.trim() || isSending}
              aria-label={isEn ? 'Send message' : 'إرسال الرسالة'}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#22D3EE] text-[#06121A] transition-colors hover:bg-[#67E8F9] disabled:opacity-40"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </aside>
      )}
    </>
  );
}
