import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bot,
  CheckCircle2,
  ExternalLink,
  Eye,
  Flame,
  Globe,
  Loader2,
  MessageCircleQuestion,
  RefreshCw,
  Send,
  Sparkles,
  Trophy,
  User,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import {
  formatProductPrimaryPrice,
  formatUsd,
  getLocalizedProductFields,
  getProductUsdAmount,
  isArabicLang,
  WORLD_LANGUAGES,
  type GameCoverSearchMeta,
  type StoreCurrency,
  type StoreLang,
  type TranslatedProductCopy,
} from '../data/i18n';
import type { Product } from '../data/products';
import { ResilientImage } from './ResilientImage';

interface TruthOrDareAiGameProps {
  lang: StoreLang;
  currency?: StoreCurrency;
  liveFxRates?: Record<string, number>;
  translatedCatalog?: Record<string, TranslatedProductCopy>;
  gameCoverMeta?: Record<string, GameCoverSearchMeta>;
  products: Product[];
  onQuickViewProduct?: (product: Product) => void;
}

type TurnOwner = 'player' | 'bot';
type PickChoice = 'truth' | 'dare';

interface ArenaRoundLog {
  id: string;
  actor: 'player' | 'bot';
  choice: PickChoice;
  promptText: string;
  replyText?: string;
  mood?: string;
}

const ARENA_LANGUAGES = [
  { code: 'auto', labelAr: 'لغة الموقع', labelEn: 'Site Lang', locale: '' },
  ...WORLD_LANGUAGES.map((l) => ({
    code: l.code,
    labelAr: `${l.flag} ${l.nativeName} (${l.nameAr})`,
    labelEn: `${l.flag} ${l.nativeName} (${l.nameEn})`,
    locale: l.speechLocale,
  })),
];

export function TruthOrDareAiGame({
  lang,
  currency,
  liveFxRates,
  translatedCatalog,
  gameCoverMeta,
  products,
  onQuickViewProduct,
}: TruthOrDareAiGameProps) {
  const isEn = !isArabicLang(lang);

  const [turnOwner, setTurnOwner] = useState<TurnOwner>('player');
  const [selectedChoice, setSelectedChoice] = useState<PickChoice | null>(null);
  const [playerScore, setPlayerScore] = useState(0);
  const [botScore, setBotScore] = useState(0);
  const [roundNumber, setRoundNumber] = useState(1);

  const [currentChallenge, setCurrentChallenge] = useState<string>('');
  const [currentTip, setCurrentTip] = useState<string>('');
  const [currentMood, setCurrentMood] = useState<string>('');
  const [playerAnswerInput, setPlayerAnswerInput] = useState('');
  const [botDareInput, setBotDareInput] = useState('');
  const [botReaction, setBotReaction] = useState('');
  const [botMatchedProductIds, setBotMatchedProductIds] = useState<string[]>([]);
  const [historyPrompts, setHistoryPrompts] = useState<string[]>([]);
  const [recentLogs, setRecentLogs] = useState<ArenaRoundLog[]>([]);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [voiceLang, setVoiceLang] = useState<string>('auto');
  // Do NOT auto-play voice until visitor explicitly clicks Listen or turns Voice On
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const gameCatalog = useMemo(() => {
    const gameItems = products.filter(
      (p) =>
        p.section === 'play-games' ||
        p.section === 'play-games-ps5' ||
        p.section === 'gaming-pc',
    );
    const pool = gameItems.length > 0 ? gameItems : products.slice(0, 10);
    return pool.map((p) => {
      const cover = gameCoverMeta?.[p.id];
      const localized = getLocalizedProductFields(p, lang, translatedCatalog);
      const detectedTitle = isEn
        ? cover?.detectedTitleEn || cover?.detectedTitleAr || localized.title
        : cover?.detectedTitleAr || cover?.detectedTitleEn || localized.title;
      const hints = cover
        ? [
            cover.detectedTitleEn,
            cover.detectedTitleAr,
            cover.printedText,
            ...(cover.characters ?? []),
            ...(cover.dialectAliases ?? []),
            ...(cover.multilingualAliases ?? []),
          ]
            .filter(Boolean)
            .join(', ')
        : localized.description;
      return {
        id: p.id,
        title: detectedTitle,
        section:
          p.section === 'play-games'
            ? 'PS4 Games'
            : p.section === 'play-games-ps5'
              ? 'PS5 Games'
              : 'Gaming Consoles & PC',
        priceFormatted: formatProductPrimaryPrice(p, lang, currency, liveFxRates),
        priceUsd: formatUsd(getProductUsdAmount(p)),
        hints: hints.slice(0, 280),
      };
    });
  }, [products, gameCoverMeta, lang, translatedCatalog, currency, liveFxRates, isEn]);

  const sampleProducts = useMemo(
    () =>
      products.slice(0, 5).map((p) => ({
        title: getLocalizedProductFields(p, lang, translatedCatalog).title,
        price: formatProductPrimaryPrice(p, lang, currency, liveFxRates),
      })),
    [products, lang, translatedCatalog, currency, liveFxRates],
  );

  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  useEffect(() => {
    return () => stopAudio();
  }, [stopAudio]);

  const speakOutLoud = useCallback(
    async (text: string) => {
      if (!text.trim()) return;
      stopAudio();
      setIsSpeaking(true);
      try {
        const res = await fetch('/api/robot/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text,
            langCode: voiceLang,
            siteLang: lang,
          }),
        });
        const data = (await res.json()) as {
          audioBase64?: string;
          mimeType?: string;
        };
        if (!res.ok || !data.audioBase64) {
          throw new Error('TTS unavailable');
        }
        const audio = new Audio(
          `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`,
        );
        audioRef.current = audio;
        audio.onended = () => setIsSpeaking(false);
        audio.onerror = () => setIsSpeaking(false);
        await audio.play();
      } catch {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          try {
            const utter = new SpeechSynthesisUtterance(
              text.replace(/[*_`#]/g, ' ').trim(),
            );
            const opt = ARENA_LANGUAGES.find((l) => l.code === voiceLang);
            utter.lang =
              opt?.locale ||
              (/[\u0600-\u06FF]/.test(text) ? 'ar-SA' : isEn ? 'en-US' : 'ar-SA');
            utter.onend = () => setIsSpeaking(false);
            utter.onerror = () => setIsSpeaking(false);
            window.speechSynthesis.speak(utter);
          } catch {
            setIsSpeaking(false);
          }
        } else {
          setIsSpeaking(false);
        }
      }
    },
    [isEn, lang, stopAudio, voiceLang],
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

  const formatArenaError = useCallback(
    (err: unknown): string => {
      const code = (err as { code?: string })?.code || '';
      const status = (err as { status?: number })?.status || 0;
      const msg = err instanceof Error ? err.message : 'Unexpected error';
      const lower = msg.toLowerCase();

      if (code === 'GEMINI_API_KEY_MISSING' || code === 'API_KEY_INVALID') {
        return isEn
          ? 'Please verify your GEMINI_API_KEY in Settings > Secrets.'
          : 'يرجى التحقق من إعداد GEMINI_API_KEY في Settings > Secrets.';
      }
      if (status === 429 || code === 'RESOURCE_EXHAUSTED' || lower.includes('quota') || msg.includes('429')) {
        return isEn
          ? 'Temporary API rate limit reached. Wait a few seconds and try again.'
          : 'تم الوصول للحد المؤقت لطلبات الذكاء الاصطناعي. انتظر ثواني قليلة وأعد المحاولة.';
      }
      if (
        status === 503 ||
        status === 504 ||
        status === 502 ||
        code === 'UNAVAILABLE' ||
        code === 'DEADLINE_EXCEEDED' ||
        lower.includes('high demand') ||
        lower.includes('temporarily') ||
        lower.includes('timed out') ||
        lower.includes('aborted')
      ) {
        return isEn
          ? 'The AI servers are briefly busy right now. Please tap again in a few seconds!'
          : 'خوادم الذكاء الاصطناعي تشهد ضغطاً مؤقتاً الآن. أعد المحاولة بعد لحظات قليلة!';
      }
      return isEn
        ? `Could not reach OmniBot right now. Please try again.`
        : 'عذراً! تعذّر الاتصال بالذكاء الاصطناعي مؤقتاً. حاول مرة أخرى بعد لحظة.';
    },
    [isEn],
  );

  const handlePlayerPick = async (choice: PickChoice) => {
    if (isLoading) return;
    setErrorMsg(null);
    setSelectedChoice(choice);
    setCurrentChallenge('');
    setCurrentTip('');
    setCurrentMood('');
    setBotReaction('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/robot/truth-or-dare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: choice === 'dare' ? 'player-dare' : 'player-truth',
          siteLang: lang,
          voiceLang,
          history: historyPrompts,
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

      setCurrentChallenge(data.challenge);
      setCurrentTip(data.tip || '');
      setCurrentMood(data.mood || (choice === 'dare' ? '🔥' : '🕵️'));
      setHistoryPrompts((prev) => [...prev.slice(-10), data.challenge!]);

      if (autoSpeak) {
        void speakOutLoud(data.challenge);
      }
    } catch (err: unknown) {
      setErrorMsg(formatArenaError(err));
      setSelectedChoice(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePlayerSubmitResponse = async (completedOverride?: string) => {
    const answerText = (completedOverride || playerAnswerInput).trim();
    if (!answerText || !currentChallenge || isLoading || !selectedChoice) return;

    setIsLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/robot/truth-or-dare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'evaluate-player',
          siteLang: lang,
          voiceLang,
          challengeText: currentChallenge,
          userRequest: answerText,
        }),
      });

      const data = await safeReadJson<{ reply?: string; code?: string; error?: string }>(res);
      if (!res.ok || !data.reply) {
        const codedErr = new Error(data.error || `HTTP ${res.status}`);
        (codedErr as Error & { code?: string; status?: number }).code = data.code;
        (codedErr as Error & { code?: string; status?: number }).status = res.status;
        throw codedErr;
      }

      setBotReaction(data.reply);
      setPlayerScore((prev) => prev + 1);
      setRoundNumber((prev) => prev + 1);
      setPlayerAnswerInput('');
      setRecentLogs((prev) => [
        {
          id: `round-${Date.now()}`,
          actor: 'player',
          choice: selectedChoice,
          promptText: currentChallenge,
          replyText: `${answerText} — 🤖 ${data.reply}`,
          mood: currentMood,
        },
        ...prev.slice(0, 5),
      ]);

      if (autoSpeak) {
        void speakOutLoud(data.reply);
      }
    } catch (err: unknown) {
      setErrorMsg(formatArenaError(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleExecuteBotTurn = async (customPrompt?: string) => {
    const requestText = (customPrompt ?? botDareInput).trim();
    const choice = selectedChoice || 'dare';
    if (!requestText || isLoading) return;

    setIsLoading(true);
    setErrorMsg(null);
    setBotReaction('');
    setBotMatchedProductIds([]);

    try {
      const res = await fetch('/api/robot/truth-or-dare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: choice === 'dare' ? 'bot-dare' : 'bot-truth',
          siteLang: lang,
          siteCurrency: currency || (isEn ? 'USD' : 'DZD'),
          voiceLang,
          userRequest: requestText,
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

      setBotReaction(data.reply);
      setBotMatchedProductIds(
        Array.isArray(data.matchedProductIds) ? data.matchedProductIds : [],
      );
      setBotScore((prev) => prev + 1);
      setRoundNumber((prev) => prev + 1);
      setBotDareInput('');
      setRecentLogs((prev) => [
        {
          id: `bot-${Date.now()}`,
          actor: 'bot',
          choice,
          promptText: requestText,
          replyText: data.reply,
          mood: choice === 'dare' ? '⚡' : '💬',
        },
        ...prev.slice(0, 5),
      ]);

      if (autoSpeak) {
        void speakOutLoud(data.reply);
      }
    } catch (err: unknown) {
      setErrorMsg(formatArenaError(err));
    } finally {
      setIsLoading(false);
    }
  };

  const switchTurn = (nextOwner: TurnOwner) => {
    stopAudio();
    setTurnOwner(nextOwner);
    setSelectedChoice(nextOwner === 'bot' ? 'dare' : null);
    setCurrentChallenge('');
    setCurrentTip('');
    setBotReaction('');
    setBotMatchedProductIds([]);
    setErrorMsg(null);
  };

  const quickBotDares = isEn
    ? [
        'Sing a funny 4-line rap about smartwatches!',
        'Speak like a dramatic pirate pitching our AI glasses!',
        'Tell a hilarious short joke in French and translate it!',
        'Write a mini 3-sentence sci-fi story staring me!',
      ]
    : [
        'غنّي أغنية راب مضحكة من 4 أبيات عن الساعات الذكية!',
        'تكلّم كقرصان بحري يروّج لنظارات AI بأسلوب حماسي!',
        'احكِ نكتة خفيفة ومضحكة باللهجة الجزائرية!',
        'اخترع قصة خيال علمي قصيرة من 3 جمل أنا بطلها!',
      ];

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#34D399]/30 bg-gradient-to-br from-[#081119] via-[#0B0F1A] to-[#120A1E] p-4 sm:p-7 shadow-[0_24px_60px_-22px_rgba(52,211,153,0.28)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 start-1/4 h-52 w-52 rounded-full bg-[#34D399]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 end-1/4 h-52 w-52 rounded-full bg-[#A855F7]/12 blur-3xl"
      />

      {/* Top Arena Scoreboard & Voice Controls */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#34D399]/45 bg-[#06231A] text-[#34D399] shadow-[0_0_24px_rgba(52,211,153,0.28)]">
            <Bot className={`h-6 w-6 ${isSpeaking ? 'animate-bounce' : ''}`} aria-hidden="true" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#6EE7B7]">
              <span>{isEn ? 'AI Opponent Mode' : 'تحدي ضد الذكاء الاصطناعي'}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {isEn ? `Round ${roundNumber}` : `الجولة ${roundNumber}`}
              </span>
            </div>
            <h2 className="font-display text-lg sm:text-2xl font-extrabold text-white">
              {isEn
                ? 'Truth or Dare vs OmniBot AI'
                : 'لعبة الصراحة أو الجرأة ضد الروبوت OmniBot'}
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Scoreboard Pill */}
          <div className="flex items-center gap-3 rounded-xl border border-white/12 bg-[#0D1322] px-3.5 py-2 text-xs sm:text-sm font-bold">
            <span className="inline-flex items-center gap-1.5 text-[#38BDF8]">
              <User className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isEn ? 'You' : 'أنت'}:</span>
              <span className="tabular-nums text-white">{playerScore}</span>
            </span>
            <span className="text-white/25" aria-hidden="true">
              vs
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#34D399]">
              <Bot className="h-3.5 w-3.5" aria-hidden="true" />
              <span>OmniBot:</span>
              <span className="tabular-nums text-white">{botScore}</span>
            </span>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-[#0D1322] px-2.5 py-1.5 text-xs">
            <Globe className="h-3.5 w-3.5 text-[#22D3EE]" aria-hidden="true" />
            <select
              aria-label={isEn ? 'Select AI language' : 'اختر لغة التحدث والرد'}
              value={voiceLang}
              onChange={(e) => setVoiceLang(e.target.value)}
              className="bg-transparent text-xs font-bold text-[#67E8F9] focus:outline-none"
            >
              {ARENA_LANGUAGES.map((opt) => (
                <option key={opt.code} value={opt.code} className="bg-[#0D1322] text-white">
                  {isEn ? opt.labelEn : opt.labelAr}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => {
              if (autoSpeak) stopAudio();
              setAutoSpeak((prev) => !prev);
            }}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
              autoSpeak
                ? 'border-[#34D399]/50 bg-[#062419] text-[#6EE7B7]'
                : 'border-white/15 bg-white/5 text-[#94A3B8] hover:text-white'
            }`}
          >
            {autoSpeak ? (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            )}
            <span>
              {autoSpeak
                ? isEn
                  ? 'Auto Voice On'
                  : 'الصوت التلقائي مفعّل'
                : isEn
                  ? 'Click Listen to Play'
                  : 'الصوت عند الضغط'}
            </span>
          </button>
        </div>
      </div>

      {/* Turn Switcher Tabs */}
      <div className="relative z-10 mt-4 sm:mt-5 grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-2 rounded-xl border border-white/10 bg-[#0A0E18] p-1.5">
        <button
          type="button"
          onClick={() => switchTurn('player')}
          className={`min-h-[42px] inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-extrabold transition-all ${
            turnOwner === 'player'
              ? 'bg-gradient-to-r from-[#0EA5E9]/25 to-[#22D3EE]/20 text-[#67E8F9] border border-[#22D3EE]/55 shadow-[0_0_18px_rgba(34,211,238,0.2)]'
              : 'text-[#94A3B8] hover:text-white border border-transparent'
          }`}
        >
          <User className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            {isEn
              ? 'Your Turn (Bot Challenges You)'
              : 'دورك (الروبوت يتحدّاك بـ AI)'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => switchTurn('bot')}
          className={`min-h-[42px] inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-extrabold transition-all ${
            turnOwner === 'bot'
              ? 'bg-gradient-to-r from-[#F97316]/25 to-[#EC4899]/20 text-[#FDBA74] border border-[#FB923C]/55 shadow-[0_0_18px_rgba(251,146,60,0.22)]'
              : 'text-[#94A3B8] hover:text-white border border-transparent'
          }`}
        >
          <Zap className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            {isEn
              ? "Robot's Turn (Ask About Store Games or Dare Bot!)"
              : 'دور الروبوت (اسأله عن الألعاب أو اطلب أي جرأة!)'}
          </span>
        </button>
      </div>

      {/* Main Play Stage */}
      <div className="relative z-10 mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-5">
          {errorMsg && (
            <div className="rounded-xl border border-red-400/40 bg-red-950/45 px-4 py-3 text-xs sm:text-sm font-semibold text-red-100">
              {errorMsg}
            </div>
          )}

          {turnOwner === 'player' ? (
            <div className="rounded-2xl border border-white/10 bg-[#0D1322] p-3.5 sm:p-6 space-y-4 sm:space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-base sm:text-lg font-extrabold text-white">
                    {isEn
                      ? 'Choose Your Fate: Truth or Dare?'
                      : 'اختر تحديك الآن: صراحة أم جرأة؟'}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#94A3B8]">
                    {isEn
                      ? 'Gemini AI dynamically invents a unique challenge just for this round.'
                      : 'يُولّد الروبوت تحديات وأسئلة جديدة ومتنوعة ديناميكياً باستخدام الذكاء الاصطناعي.'}
                  </p>
                </div>

                {currentChallenge && (
                  <button
                    type="button"
                    onClick={() =>
                      void handlePlayerPick(selectedChoice || 'dare')
                    }
                    disabled={isLoading}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-bold text-[#CBD5E1] hover:text-white disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                    <span>{isEn ? 'New Challenge' : 'تحدي آخر'}</span>
                  </button>
                )}
              </div>

              {/* Truth / Dare Choice Cards */}
              <div className="grid grid-cols-2 gap-3.5">
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => void handlePlayerPick('truth')}
                  className={`flex min-h-[76px] flex-col items-center justify-center gap-1.5 rounded-2xl border p-4 text-center transition-all disabled:opacity-60 ${
                    selectedChoice === 'truth'
                      ? 'border-[#38BDF8] bg-[#0B2235] text-white shadow-[0_0_24px_rgba(56,189,248,0.28)]'
                      : 'border-white/12 bg-[#111829] text-[#E2E8F0] hover:border-[#38BDF8]/60 hover:bg-[#132036]'
                  }`}
                >
                  <MessageCircleQuestion className="h-6 w-6 text-[#38BDF8]" aria-hidden="true" />
                  <span className="font-display text-sm sm:text-base font-extrabold">
                    {isEn ? 'TRUTH' : 'صراحة'}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => void handlePlayerPick('dare')}
                  className={`flex min-h-[76px] flex-col items-center justify-center gap-1.5 rounded-2xl border p-4 text-center transition-all disabled:opacity-60 ${
                    selectedChoice === 'dare'
                      ? 'border-[#FB7185] bg-[#2B0C18] text-white shadow-[0_0_24px_rgba(251,113,133,0.3)]'
                      : 'border-white/12 bg-[#111829] text-[#E2E8F0] hover:border-[#FB7185]/60 hover:bg-[#22111D]'
                  }`}
                >
                  <Flame className="h-6 w-6 text-[#FB7185]" aria-hidden="true" />
                  <span className="font-display text-sm sm:text-base font-extrabold">
                    {isEn ? 'DARE' : 'جرأة'}
                  </span>
                </button>
              </div>

              {isLoading && !currentChallenge && (
                <div className="flex items-center justify-center gap-2 rounded-xl border border-[#22D3EE]/25 bg-[#091522] py-8 text-sm font-semibold text-[#67E8F9]">
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                  <span>
                    {isEn
                      ? 'OmniBot is crafting your dynamic challenge...'
                      : 'أومني بوت يبتكر لك تحدياً خاصاً الآن...'}
                  </span>
                </div>
              )}

              {currentChallenge && (
                <div className="rounded-2xl border border-[#22D3EE]/35 bg-[#08121E] p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#22D3EE]/40 bg-[#0B2433] px-2.5 py-1 text-xs font-extrabold text-[#67E8F9]">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{currentMood}</span>
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void speakOutLoud(currentChallenge)}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-semibold text-[#CBD5E1] hover:text-white"
                      >
                        <Volume2 className="h-3.5 w-3.5 text-[#34D399]" aria-hidden="true" />
                        <span>{isEn ? 'Listen' : 'استمع'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          stopAudio();
                          setCurrentChallenge('');
                          setCurrentTip('');
                          setBotReaction('');
                          setSelectedChoice(null);
                        }}
                        title={isEn ? 'Close challenge' : 'إغلاق التحدي'}
                        aria-label={isEn ? 'Close challenge' : 'إغلاق التحدي'}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-[#CBD5E1] hover:border-red-400/50 hover:bg-red-500/20 hover:text-white"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <p className="text-base sm:text-lg font-bold leading-relaxed text-white">
                    {currentChallenge}
                  </p>

                  {currentTip && (
                    <p className="text-xs sm:text-sm text-[#94A3B8] italic">
                      🤖 {currentTip}
                    </p>
                  )}

                  {/* Player answer / completion form */}
                  {!botReaction ? (
                    <div className="space-y-2.5 pt-2 border-t border-white/10">
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={playerAnswerInput}
                          onChange={(e) => setPlayerAnswerInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              void handlePlayerSubmitResponse();
                            }
                          }}
                          placeholder={
                            selectedChoice === 'dare'
                              ? isEn
                                ? 'Describe how you did it (or tap Done below)...'
                                : 'اكتب كيف نفذت التحدي (أو اضغط تم التنفيذ بالأسفل)...'
                              : isEn
                                ? 'Write your honest answer here...'
                                : 'اكتب إجابتك الصريحة هنا...'
                          }
                          className="h-11 flex-1 rounded-xl border border-white/15 bg-[#0F172A] px-3.5 text-sm text-white placeholder:text-[#64748B] focus:border-[#22D3EE] focus:outline-none"
                        />
                        <button
                          type="button"
                          disabled={!playerAnswerInput.trim() || isLoading}
                          onClick={() => void handlePlayerSubmitResponse()}
                          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#22D3EE] px-4 py-2 text-xs sm:text-sm font-extrabold text-[#06121A] hover:bg-[#67E8F9] disabled:opacity-45"
                        >
                          <Send className="h-4 w-4" aria-hidden="true" />
                          <span>{isEn ? 'Send' : 'إرسال'}</span>
                        </button>
                      </div>

                      {selectedChoice === 'dare' && (
                        <button
                          type="button"
                          disabled={isLoading}
                          onClick={() =>
                            void handlePlayerSubmitResponse(
                              isEn
                                ? 'I completed the dare 100%!'
                                : 'لقد قمت بتنفيذ الجرأة بنجاح 100%!',
                            )
                          }
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#34D399]/50 bg-[#06291D] px-4 py-2 text-xs font-extrabold text-[#6EE7B7] hover:bg-[#093A2A] disabled:opacity-50"
                        >
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          <span>
                            {isEn ? 'Done! I Completed the Dare (+1 Pt)' : 'تم تنفيذ التحدي! (+1 نقطة)'}
                          </span>
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="rounded-xl border border-[#34D399]/40 bg-[#071F18] p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-[#34D399]">
                          🤖 {isEn ? 'OmniBot Reacts:' : 'رد أومني بوت:'}
                        </span>
                        <button
                          type="button"
                          onClick={() => void speakOutLoud(botReaction)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#6EE7B7] hover:text-white"
                        >
                          <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{isEn ? 'Replay' : 'إعادة السماع'}</span>
                        </button>
                      </div>
                      <p className="text-sm font-medium leading-relaxed text-[#ECFDF5]">
                        {botReaction}
                      </p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => switchTurn('bot')}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#FB923C] px-3.5 py-1.5 text-xs font-extrabold text-[#111827] hover:bg-[#FDBA74]"
                        >
                          <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            {isEn
                              ? "Now It's OmniBot's Turn! →"
                              : 'الآن دور الروبوت لتتحداه! ←'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void handlePlayerPick(selectedChoice || 'dare')
                          }
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-white/10"
                        >
                          <span>{isEn ? 'Another Round' : 'جولة أخرى لي'}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            /* =====================================================
               ROBOT'S TURN: Player chooses Truth or Dare for OmniBot!
               ===================================================== */
            <div className="rounded-2xl border border-[#FB923C]/35 bg-[#120D0A] p-3.5 sm:p-6 space-y-4 sm:space-y-5">
              <div>
                <h3 className="font-display text-base sm:text-lg font-extrabold text-white">
                  {isEn
                    ? "OmniBot's Turn — Choose Truth or Dare for the Robot!"
                    : 'دور الروبوت — اختر له صراحة أو جرأة!'}
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-[#CBD5E1]">
                  {isEn
                    ? 'When you pick Dare for OmniBot, the robot will accept and perform ANYTHING creative you ask!'
                    : 'عند اختيار "جرأة" للروبوت، سينفّذ أومني بوت فوراً أي شيء تطلبه منه (غناء، نكتة، قصة، لهجة قرصان، إعلان مضحك... إلخ)!'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedChoice('truth');
                    setBotReaction('');
                    setBotMatchedProductIds([]);
                  }}
                  className={`flex min-h-[60px] items-center justify-center gap-2 rounded-xl border p-3 text-sm font-extrabold transition-all ${
                    selectedChoice === 'truth'
                      ? 'border-[#38BDF8] bg-[#0B2235] text-white'
                      : 'border-white/12 bg-[#171923] text-[#CBD5E1] hover:border-[#38BDF8]/50'
                  }`}
                >
                  <MessageCircleQuestion className="h-5 w-5 text-[#38BDF8]" aria-hidden="true" />
                  <span>{isEn ? 'Ask Robot Truth / Games' : 'اسأل الروبوت (صراحة أو عن لعبة)'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedChoice('dare');
                    setBotReaction('');
                    setBotMatchedProductIds([]);
                  }}
                  className={`flex min-h-[60px] items-center justify-center gap-2 rounded-xl border p-3 text-sm font-extrabold transition-all ${
                    (selectedChoice || 'dare') === 'dare'
                      ? 'border-[#FB923C] bg-[#29130A] text-[#FED7AA] shadow-[0_0_22px_rgba(251,146,60,0.28)]'
                      : 'border-white/12 bg-[#171923] text-[#CBD5E1] hover:border-[#FB923C]/50'
                  }`}
                >
                  <Zap className="h-5 w-5 text-[#FB923C]" aria-hidden="true" />
                  <span>{isEn ? 'Dare Robot Anything!' : 'جرأة للروبوت (أي شيء!)'}</span>
                </button>
              </div>

              {(selectedChoice || 'dare') === 'dare' && (
                <div className="flex flex-wrap gap-1.5">
                  {quickBotDares.map((idea) => (
                    <button
                      key={idea}
                      type="button"
                      disabled={isLoading}
                      onClick={() => void handleExecuteBotTurn(idea)}
                      className="rounded-lg border border-[#FB923C]/35 bg-[#1F120A] px-2.5 py-1.5 text-xs font-semibold text-[#FED7AA] hover:border-[#FB923C] hover:text-white transition-colors disabled:opacity-50"
                    >
                      ⚡ {idea}
                    </button>
                  ))}
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={botDareInput}
                  onChange={(e) => setBotDareInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      void handleExecuteBotTurn();
                    }
                  }}
                  placeholder={
                    (selectedChoice || 'dare') === 'dare'
                      ? isEn
                        ? 'Command OmniBot anything OR ask about any game in the store...'
                        : 'اطلب من الروبوت أي شيء أو اسأله عن توفر أي لعبة وسعرها...'
                      : isEn
                        ? 'Ask OmniBot anything or check if a game is in the store...'
                        : 'اسأل الروبوت أي سؤال أو اسأله: هل توجد لعبة (...) وسعرها؟'
                  }
                  className="h-11 flex-1 rounded-xl border border-[#FB923C]/35 bg-[#0B0E17] px-3.5 text-sm text-white placeholder:text-[#64748B] focus:border-[#FB923C] focus:outline-none"
                />
                <button
                  type="button"
                  disabled={!botDareInput.trim() || isLoading}
                  onClick={() => void handleExecuteBotTurn()}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#FB923C] px-5 py-2 text-xs sm:text-sm font-extrabold text-[#111827] hover:bg-[#FDBA74] disabled:opacity-45 whitespace-nowrap"
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Zap className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>
                    {(selectedChoice || 'dare') === 'dare'
                      ? isEn
                        ? 'Execute Dare!'
                        : 'نفّذ الجرأة!'
                      : isEn
                        ? 'Ask Truth!'
                        : 'اسأل!'}
                  </span>
                </button>
              </div>

              {isLoading && (
                <div className="flex items-center justify-center gap-2 rounded-xl border border-[#FB923C]/30 bg-[#1B110A] py-6 text-sm font-semibold text-[#FDBA74]">
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                  <span>
                    {isEn
                      ? 'OmniBot is accepting & performing your dare...'
                      : 'أومني بوت يستعد لتنفيذ طلبك الآن...'}
                  </span>
                </div>
              )}

              {botReaction && !isLoading && (
                <div className="rounded-2xl border border-[#FB923C]/45 bg-[#1B1109] p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#FDBA74]">
                      <Bot className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {(selectedChoice || 'dare') === 'dare'
                          ? isEn
                            ? 'OmniBot Accepted Your Dare:'
                            : 'أومني بوت ينفذ جرأتك:'
                          : isEn
                            ? "OmniBot's Honest Answer:"
                            : 'إجابة أومني بوت الصريحة:'}
                      </span>
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void speakOutLoud(botReaction)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#FB923C]/30 bg-black/25 px-2.5 py-1 text-xs font-semibold text-[#FED7AA] hover:text-white"
                      >
                        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{isEn ? 'Listen' : 'استمع'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          stopAudio();
                          setBotReaction('');
                          setBotMatchedProductIds([]);
                        }}
                        title={isEn ? 'Close reply' : 'إغلاق الرد'}
                        aria-label={isEn ? 'Close reply' : 'إغلاق الرد'}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-[#FED7AA] hover:border-red-400/50 hover:bg-red-500/20 hover:text-white"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <p className="whitespace-pre-wrap text-sm sm:text-base font-medium leading-relaxed text-white">
                    {botReaction}
                  </p>

                  {botMatchedProductIds.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 border-t border-[#FB923C]/25 pt-3">
                      {botMatchedProductIds
                        .map((id) => products.find((p) => p.id === id))
                        .filter((p): p is Product => Boolean(p))
                        .map((item) => {
                          const cover = gameCoverMeta?.[item.id];
                          const localized = getLocalizedProductFields(item, lang, translatedCatalog);
                          const displayTitle = isEn
                            ? cover?.detectedTitleEn || cover?.detectedTitleAr || localized.title
                            : cover?.detectedTitleAr || cover?.detectedTitleEn || localized.title;
                          const priceLabel = formatProductPrimaryPrice(item, lang, currency, liveFxRates);
                          return (
                            <div
                              key={item.id}
                              className="flex items-center gap-2.5 rounded-xl border border-white/12 bg-[#0A0E17] p-2.5"
                            >
                              <ResilientImage
                                src={item.imageUrl}
                                alt={displayTitle}
                                className="h-14 w-14 shrink-0 rounded-lg bg-white object-contain p-1"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="line-clamp-2 text-xs font-bold text-white">
                                  {displayTitle}
                                </p>
                                <p dir="ltr" className="mt-0.5 text-xs font-extrabold text-[#FBBF24] tabular-nums">
                                  {priceLabel}
                                </p>
                                <div className="mt-1.5 flex items-center gap-1.5">
                                  {onQuickViewProduct && (
                                    <button
                                      type="button"
                                      onClick={() => onQuickViewProduct(item)}
                                      className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2 py-1 text-[11px] font-semibold text-[#CBD5E1] hover:border-[#22D3EE] hover:text-white"
                                    >
                                      <Eye className="h-3 w-3" aria-hidden="true" />
                                      <span>{isEn ? 'View' : 'معاينة'}</span>
                                    </button>
                                  )}
                                  <a
                                    href={item.affiliateUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 rounded-md bg-[#FF9900] px-2.5 py-1 text-[11px] font-bold text-[#090B10] hover:bg-[#FBBF24]"
                                  >
                                    <span>{isEn ? 'Order' : 'اطلب'}</span>
                                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                  </a>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Side Round Feed */}
        <div className="lg:col-span-4 rounded-2xl border border-white/10 bg-[#0A0E17] p-4 flex flex-col">
          <div className="flex items-center gap-2 border-b border-white/10 pb-3">
            <Trophy className="h-4 w-4 text-[#FBBF24]" aria-hidden="true" />
            <h3 className="font-display text-sm font-extrabold text-white">
              {isEn ? 'Live Match Feed' : 'سجل التحديات المباشر'}
            </h3>
          </div>

          {recentLogs.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center py-10 text-center text-xs text-[#94A3B8]">
              <Sparkles className="mb-2 h-6 w-6 text-[#22D3EE]/70" aria-hidden="true" />
              <p>
                {isEn
                  ? 'Pick Truth or Dare — or command OmniBot to do a wild dare — to start scoring!'
                  : 'اختر صراحة أو جرأة — أو اطلب من الروبوت تنفيذ أي جرأة — لبدء تسجيل الجولات!'}
              </p>
            </div>
          ) : (
            <div className="mt-3 space-y-2.5 overflow-y-auto max-h-[360px] pr-1 custom-scrollbar">
              {recentLogs.map((log) => (
                <div
                  key={log.id}
                  className="rounded-xl border border-white/10 bg-[#101625] p-3 text-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2 font-bold">
                    <span className={log.actor === 'bot' ? 'text-[#FDBA74]' : 'text-[#67E8F9]'}>
                      {log.actor === 'bot'
                        ? isEn
                          ? '🤖 OmniBot Turn'
                          : '🤖 دور الروبوت'
                        : isEn
                          ? '🧑 Your Turn'
                          : '🧑 دورك'}
                    </span>
                    <span className="text-[11px] text-[#94A3B8]">
                      {log.mood}{' '}
                      {log.choice === 'dare'
                        ? isEn
                          ? 'Dare'
                          : 'جرأة'
                        : isEn
                          ? 'Truth'
                          : 'صراحة'}
                    </span>
                  </div>
                  <p className="font-semibold text-white line-clamp-2">{log.promptText}</p>
                  {log.replyText && (
                    <p className="text-[#CBD5E1] line-clamp-3 leading-relaxed">
                      {log.replyText}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
