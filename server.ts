import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  GoogleGenAI,
  ThinkingLevel,
  Type,
  type Content,
  type FunctionDeclaration,
} from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

function getAiClient(apiVersion?: string): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY_MISSING');
  }
  return new GoogleGenAI({
    apiKey,
    ...(apiVersion ? { apiVersion } : {}),
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

interface CatalogSummaryItem {
  id: string;
  titleAr: string;
  titleEn: string;
  coverTitleAr?: string;
  coverTitleEn?: string;
  gameAliases?: string;
  priceDa: number;
  priceUsdNum?: number;
  priceFormatted: string;
  priceUsd: string;
  section: string;
  category: string;
  platform: 'AliExpress' | 'Banggood' | 'Noon' | 'Local';
  descriptionAr?: string;
  descriptionEn?: string;
  affiliateUrl: string;
}

interface ChatHistoryTurn {
  role: 'user' | 'model';
  text: string;
}

interface NavigationAction {
  view: 'main' | 'noon' | 'temu' | 'stores' | 'play';
  sectionAnchor?: string;
  openGame?: 'wheel' | 'finder' | 'truth_or_dare';
}

interface LocaleAction {
  language?: string;
  currency?: string;
  theme?: string;
}

interface GroundingSource {
  title: string;
  url: string;
}

const VALID_STORE_LANGUAGE_CODES = new Set([
  'ar', 'en', 'fr', 'es', 'de', 'it', 'pt', 'tr', 'ru', 'zh', 'zh-TW', 'ja', 'ko',
  'hi', 'ur', 'fa', 'bn', 'id', 'ms', 'nl', 'pl', 'uk', 'sv', 'no', 'da', 'fi',
  'el', 'cs', 'ro', 'hu', 'th', 'vi', 'fil', 'sw', 'am', 'bg', 'sr', 'hr', 'sk',
  'az', 'kk', 'uz', 'ka', 'he',
]);

const STORE_LANG_ALIASES: Record<string, string> = {
  arabic: 'ar', arab: 'ar', عربي: 'ar', عربيه: 'ar', العربيه: 'ar',
  english: 'en', eng: 'en', انجليزي: 'en', انجليزيه: 'en', الانجليزيه: 'en', انكليزي: 'en', الانكليزيه: 'en',
  french: 'fr', francais: 'fr', فرنسي: 'fr', فرنسيه: 'fr', الفرنسيه: 'fr',
  spanish: 'es', espanol: 'es', اسباني: 'es', اسبانيه: 'es', الاسبانيه: 'es',
  german: 'de', deutsch: 'de', الماني: 'de', المانيه: 'de', الالمانيه: 'de',
  italian: 'it', italiano: 'it', ايطالي: 'it', ايطاليه: 'it', الايطاليه: 'it',
  portuguese: 'pt', portugues: 'pt', برتغالي: 'pt', برتغاليه: 'pt', البرتغاليه: 'pt',
  turkish: 'tr', turkce: 'tr', تركي: 'tr', تركيه: 'tr', التركيه: 'tr',
  russian: 'ru', русский: 'ru', روسي: 'ru', روسيه: 'ru', الروسيه: 'ru',
  chinese: 'zh', mandarin: 'zh', صيني: 'zh', صينيه: 'zh', الصينيه: 'zh',
  taiwanese: 'zh-TW', traditionalchinese: 'zh-TW',
  japanese: 'ja', ياباني: 'ja', يابانيه: 'ja', اليابانيه: 'ja',
  korean: 'ko', كوري: 'ko', كوريه: 'ko', الكوريه: 'ko',
  hindi: 'hi', هندي: 'hi', هنديه: 'hi', الهنديه: 'hi',
  urdu: 'ur', اردو: 'ur', ارديه: 'ur', الارديه: 'ur',
  persian: 'fa', farsi: 'fa', فارسي: 'fa', فارسيه: 'fa', الفارسيه: 'fa',
  bengali: 'bn', بنغالي: 'bn', بنغاليه: 'bn',
  indonesian: 'id', اندونيسي: 'id', اندونيسيه: 'id',
  malay: 'ms', ماليزي: 'ms', ماليزيه: 'ms',
  dutch: 'nl', nederlands: 'nl', هولندي: 'nl', هولنديه: 'nl', الهولنديه: 'nl',
  polish: 'pl', polski: 'pl', بولندي: 'pl', بولنديه: 'pl',
  ukrainian: 'uk', اوكراني: 'uk', اوكرانيه: 'uk',
  swedish: 'sv', svenska: 'sv', سويدي: 'sv', سويديه: 'sv',
  norwegian: 'no', norsk: 'no', نرويجي: 'no', نرويجيه: 'no',
  danish: 'da', dansk: 'da', دنماركي: 'da', دنماركيه: 'da',
  finnish: 'fi', suomi: 'fi', فنلندي: 'fi', فنلنديه: 'fi',
  greek: 'el', يوناني: 'el', يونانيه: 'el',
  czech: 'cs', تشيكي: 'cs', تشيكيه: 'cs',
  romanian: 'ro', روماني: 'ro', رومانيه: 'ro',
  hungarian: 'hu', مجري: 'hu', مجريه: 'hu',
  thai: 'th', تايلاندي: 'th', تايلانديه: 'th',
  vietnamese: 'vi', فيتنامي: 'vi', فيتناميه: 'vi',
  filipino: 'fil', tagalog: 'fil', فلبيني: 'fil', فلبينيه: 'fil',
  swahili: 'sw', سواحيلي: 'sw', السواحليه: 'sw',
  amharic: 'am', امهري: 'am', الامهريه: 'am',
  bulgarian: 'bg', بلغاري: 'bg', بلغاريه: 'bg',
  serbian: 'sr', صربي: 'sr', صربيه: 'sr',
  croatian: 'hr', كرواتي: 'hr', كرواتيه: 'hr',
  slovak: 'sk', سلوفاكي: 'sk', سلوفاكيه: 'sk',
  azerbaijani: 'az', اذربيجاني: 'az',
  kazakh: 'kk', كازاخي: 'kk',
  uzbek: 'uz', اوزبكي: 'uz',
  georgian: 'ka', جورجي: 'ka',
  hebrew: 'he', عبري: 'he', عبريه: 'he',
};

const STORE_CURRENCY_ALIASES: Record<string, string> = {
  da: 'DZD', dzd: 'DZD', دج: 'DZD', دينار: 'DZD', 'دينار جزائري': 'DZD', 'algerian dinar': 'DZD',
  '$': 'USD', usd: 'USD', dollar: 'USD', 'us dollar': 'USD', دولار: 'USD', 'دولار امريكي': 'USD',
  '€': 'EUR', eur: 'EUR', euro: 'EUR', يورو: 'EUR', اورو: 'EUR',
  '£': 'GBP', gbp: 'GBP', pound: 'GBP', sterling: 'GBP', 'جنيه استرليني': 'GBP', باوند: 'GBP',
  aed: 'AED', 'uae dirham': 'AED', درهم: 'AED', 'درهم اماراتي': 'AED',
  sar: 'SAR', riyal: 'SAR', 'saudi riyal': 'SAR', ريال: 'SAR', 'ريال سعودي': 'SAR',
  qar: 'QAR', 'ريال قطري': 'QAR',
  kwd: 'KWD', 'دينار كويتي': 'KWD',
  bhd: 'BHD', 'دينار بحريني': 'BHD',
  omr: 'OMR', 'ريال عماني': 'OMR',
  jod: 'JOD', 'دينار اردني': 'JOD',
  egp: 'EGP', 'جنيه مصري': 'EGP', جنيه: 'EGP',
  mad: 'MAD', 'درهم مغربي': 'MAD',
  tnd: 'TND', 'دينار تونسي': 'TND',
  lyd: 'LYD', 'دينار ليبي': 'LYD',
  iqd: 'IQD', 'دينار عراقي': 'IQD',
  try: 'TRY', lira: 'TRY', ليره: 'TRY', 'ليره تركيه': 'TRY',
  rub: 'RUB', ruble: 'RUB', روبل: 'RUB',
  cad: 'CAD', 'كندي': 'CAD', 'دولار كندي': 'CAD',
  chf: 'CHF', 'فرنك سويسري': 'CHF',
  cny: 'CNY', yuan: 'CNY', rmb: 'CNY', يوان: 'CNY',
  jpy: 'JPY', yen: 'JPY', ين: 'JPY',
  krw: 'KRW', won: 'KRW', وون: 'KRW',
  inr: 'INR', rupee: 'INR', روبيه: 'INR',
  aud: 'AUD', 'دولار استرالي': 'AUD',
};

function normalizeStoreLanguageCode(raw?: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (VALID_STORE_LANGUAGE_CODES.has(trimmed)) return trimmed;
  if (trimmed.toLowerCase() === 'zh-tw' || trimmed.toLowerCase() === 'zh_tw') return 'zh-TW';
  const lower = trimmed.toLowerCase();
  if (VALID_STORE_LANGUAGE_CODES.has(lower)) return lower;
  const norm = normalizeText(trimmed);
  if (STORE_LANG_ALIASES[norm]) return STORE_LANG_ALIASES[norm];
  const noSpaces = norm.replace(/\s+/g, '');
  if (STORE_LANG_ALIASES[noSpaces]) return STORE_LANG_ALIASES[noSpaces];
  return undefined;
}

function normalizeStoreCurrencyCode(raw?: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  const upper = trimmed.toUpperCase();
  if (/^[A-Z]{3}$/.test(upper)) return upper;
  const lower = trimmed.toLowerCase();
  if (STORE_CURRENCY_ALIASES[lower]) return STORE_CURRENCY_ALIASES[lower];
  const norm = normalizeText(trimmed);
  if (STORE_CURRENCY_ALIASES[norm]) return STORE_CURRENCY_ALIASES[norm];
  return undefined;
}

const VALID_STORE_THEMES = new Set([
  'obsidian',
  'sapphire',
  'emerald',
  'amethyst',
  'ruby',
  'ocean',
  'rose',
  'sunset',
  'gold',
  'arctic',
  'light',
]);

const CYCLEABLE_COLOR_THEMES = [
  'sapphire',
  'emerald',
  'amethyst',
  'ruby',
  'ocean',
  'rose',
  'sunset',
  'gold',
  'arctic',
];

const STORE_THEME_ALIASES: Record<string, string> = {
  obsidian: 'obsidian', default: 'obsidian', reset: 'obsidian', original: 'obsidian', classic: 'obsidian', dark: 'obsidian', black: 'obsidian',
  افتراضي: 'obsidian', اصلي: 'obsidian', كلاسيكي: 'obsidian', داكن: 'obsidian', اسود: 'obsidian', عادي: 'obsidian', رجع: 'obsidian',
  sombre: 'obsidian', noir: 'obsidian', defaut: 'obsidian',
  sapphire: 'sapphire', blue: 'sapphire', royalblue: 'sapphire', navy: 'sapphire', cobalt: 'sapphire',
  ازرق: 'sapphire', كحلي: 'sapphire', سماوي: 'sapphire', ياقوتي: 'sapphire', ازرقملكي: 'sapphire', bleu: 'sapphire', azul: 'sapphire',
  emerald: 'emerald', green: 'emerald', mint: 'emerald', forest: 'emerald',
  اخضر: 'emerald', زمردي: 'emerald', نعناعي: 'emerald', vert: 'emerald', verde: 'emerald',
  amethyst: 'amethyst', purple: 'amethyst', violet: 'amethyst', lavender: 'amethyst', plum: 'amethyst',
  بنفسجي: 'amethyst', موف: 'amethyst', ارجواني: 'amethyst', violets: 'amethyst', morado: 'amethyst',
  ruby: 'ruby', red: 'ruby', crimson: 'ruby', burgundy: 'ruby', cherry: 'ruby', maroon: 'ruby',
  احمر: 'ruby', عنابي: 'ruby', قرمزي: 'ruby', rouge: 'ruby', rojo: 'ruby',
  ocean: 'ocean', teal: 'ocean', cyan: 'ocean', turquoise: 'ocean', aqua: 'ocean',
  تركواز: 'ocean', بحري: 'ocean', سيان: 'ocean', فيروزي: 'ocean',
  rose: 'rose', pink: 'rose', magenta: 'rose', fuchsia: 'rose',
  وردي: 'rose', زهري: 'rose', فوشيا: 'rose', rosa: 'rose',
  sunset: 'sunset', orange: 'sunset', coral: 'sunset', peach: 'sunset', copper: 'sunset',
  برتقالي: 'sunset', غروب: 'sunset', مرجاني: 'sunset', مشمشي: 'sunset', naranja: 'sunset',
  gold: 'gold', golden: 'gold', amber: 'gold', yellow: 'gold', bronze: 'gold', luxury: 'gold',
  ذهبي: 'gold', اصفر: 'gold', كهرماني: 'gold', فاخر: 'gold', or: 'gold', dore: 'gold', dorado: 'gold',
  arctic: 'arctic', indigo: 'arctic', silver: 'arctic', ice: 'arctic', slate: 'arctic',
  نيلي: 'arctic', ثلجي: 'arctic', فضي: 'arctic', رمادي: 'arctic',
  light: 'light', white: 'light', day: 'light', daylight: 'light', bright: 'light', ivory: 'light',
  فاتح: 'light', ابيض: 'light', نهاري: 'light', مشرق: 'light', مضيء: 'light', clair: 'light', blanc: 'light', blanco: 'light',
};

function normalizeStoreThemeCode(raw?: unknown, currentTheme = 'obsidian'): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  const lower = trimmed.toLowerCase();
  if (lower === 'random' || lower === 'next' || lower === 'surprise') {
    const candidates = CYCLEABLE_COLOR_THEMES.filter((t) => t !== currentTheme);
    const pool = candidates.length > 0 ? candidates : CYCLEABLE_COLOR_THEMES;
    return pool[Math.floor(Math.random() * pool.length)];
  }
  if (VALID_STORE_THEMES.has(lower)) return lower;
  const norm = normalizeText(trimmed);
  if (norm === 'عشوائي' || norm === 'مختلف' || norm === 'جميل' || norm === 'حلو') {
    const candidates = CYCLEABLE_COLOR_THEMES.filter((t) => t !== currentTheme);
    const pool = candidates.length > 0 ? candidates : CYCLEABLE_COLOR_THEMES;
    return pool[Math.floor(Math.random() * pool.length)];
  }
  if (STORE_THEME_ALIASES[norm]) return STORE_THEME_ALIASES[norm];
  const noSpaces = norm.replace(/\s+/g, '');
  if (STORE_THEME_ALIASES[noSpaces]) return STORE_THEME_ALIASES[noSpaces];
  for (const [alias, target] of Object.entries(STORE_THEME_ALIASES)) {
    if (alias.length >= 3 && norm.includes(alias)) return target;
  }
  return undefined;
}

function detectExplicitThemeRequest(
  normUser: string,
  normReply: string,
  currentTheme = 'obsidian',
): string | undefined {
  if (!normUser) return undefined;
  const hasStoreColorContext =
    /(متجر|المتجر|موقع|الموقع|صفحه|الصفحه|ثيم|الثيم|مظهر|المظهر|خلفيه|الخلفيه|واجهه|لون|اللون|للون|بلون|الوان|الالوان|store|site|website|theme|palette|appearance|background|mode|couleur|fond)/.test(
      normUser,
    );
  const hasChangeVerb =
    /(غير|تغيير|تغير|بدل|تبديل|حول|تحويل|خلي|خليه|اجعل|حط|اختار|اختر|رجع|استعد|اعمل|سوي|نور|لون|change|switch|set|make|turn|reset|pick|choose|surprise|customize|changer)/.test(
      normUser,
    );
  if (!hasStoreColorContext || !hasChangeVerb) return undefined;

  const strippedTokens = normUser
    .split(/\s+/)
    .map((tok) => tok.replace(/^(?:وال|بال|كال|فال|لل|ال|ل|ب)/, ''))
    .filter((tok) => tok.length >= 3);

  for (const tok of strippedTokens) {
    if (STORE_THEME_ALIASES[tok]) {
      return STORE_THEME_ALIASES[tok];
    }
  }
  for (const [alias, target] of Object.entries(STORE_THEME_ALIASES)) {
    if (alias.length >= 4 && normUser.includes(alias)) {
      return target;
    }
  }

  // If the user asked for any nice/random/different color, inspect reply first or pick random
  if (
    /(جميل|حلو|مختلف|اخر|جديد|عشوائي|من عندك|مناسب|رائع|nice|beautiful|cool|different|another|random|surprise|fresh)/.test(
      normUser,
    )
  ) {
    for (const [alias, target] of Object.entries(STORE_THEME_ALIASES)) {
      if (
        alias.length >= 4 &&
        target !== 'obsidian' &&
        target !== currentTheme &&
        normReply.includes(alias)
      ) {
        return target;
      }
    }
    return normalizeStoreThemeCode('random', currentTheme);
  }
  return undefined;
}

function normalizeText(input: string): string {
  return String(input || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[ڨگ]/g, 'ق')
    .replace(/ڤ/g, 'ف')
    .replace(/پ/g, 'ب')
    .replace(/چ/g, 'ج')
    .replace(/ک/g, 'ك')
    .replace(/[^\p{L}\p{N}\s.$%-]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getComparableUsd(item: CatalogSummaryItem): number {
  if (
    typeof item.priceUsdNum === 'number' &&
    Number.isFinite(item.priceUsdNum) &&
    item.priceUsdNum > 0
  ) {
    return item.priceUsdNum;
  }
  const parsedUsd = parseFloat(
    String(item.priceUsd || '').replace(/[^0-9.]/g, ''),
  );
  if (Number.isFinite(parsedUsd) && parsedUsd > 0) {
    return parsedUsd;
  }
  if (typeof item.priceDa === 'number' && Number.isFinite(item.priceDa) && item.priceDa > 0) {
    return item.priceDa / 136.82;
  }
  return 0;
}

const PRICE_ASC_TRIGGERS = [
  'ارخص',
  'رخيص',
  'رخيصه',
  'اقل سعر',
  'اقل ثمن',
  'ادني سعر',
  'ادني ثمن',
  'ارخصها',
  'ارخصهم',
  'ارخص واحد',
  'ارخص شي',
  'ارخص حاج',
  'منخفض السعر',
  'اقتصادي',
  'cheapest',
  'lowest',
  'budget',
  'affordable',
  'inexpensive',
  'least expensive',
  'cheap',
  'moins cher',
  'pas cher',
  'barato',
  'billigste',
];

const PRICE_DESC_TRIGGERS = [
  'اغلي',
  'غالي',
  'غاليه',
  'اعلي سعر',
  'اعلي ثمن',
  'اغلاها',
  'اغلاهم',
  'اغلي واحد',
  'expensive',
  'highest',
  'priciest',
  'most expensive',
  'luxury',
  'plus cher',
];

const CATALOG_STOPWORDS = new Set([
  'ارخص',
  'الارخص',
  'رخيص',
  'رخيصه',
  'ارخصها',
  'ارخصهم',
  'اقل',
  'الاقل',
  'ادني',
  'اغلي',
  'الاغلي',
  'غالي',
  'غاليه',
  'اعلي',
  'اغلاها',
  'اغلاهم',
  'سعر',
  'السعر',
  'الاسعار',
  'اسعار',
  'ثمن',
  'حقا',
  'فقط',
  'تكلفه',
  'cheapest',
  'lowest',
  'budget',
  'affordable',
  'inexpensive',
  'least',
  'cheap',
  'expensive',
  'highest',
  'priciest',
  'most',
  'luxury',
  'price',
  'prices',
  'cost',
  'منتج',
  'منتجات',
  'المنتج',
  'المنتجات',
  'سلعه',
  'غرض',
  'بضاعه',
  'واحد',
  'وحده',
  'شي',
  'شيء',
  'حاجه',
  'product',
  'products',
  'item',
  'items',
  'deal',
  'deals',
  'موجود',
  'موجوده',
  'الموجوده',
  'الموجود',
  'متوفر',
  'متوفره',
  'في',
  'من',
  'علي',
  'عن',
  'الي',
  'لي',
  'لنا',
  'هو',
  'هي',
  'ما',
  'ماذا',
  'ايه',
  'وش',
  'شنو',
  'ماهو',
  'ماهي',
  'اي',
  'متجر',
  'متجري',
  'المتجر',
  'بالمتجر',
  'بمتجر',
  'متجرك',
  'عندك',
  'عندكم',
  'عندي',
  'لديك',
  'لديكم',
  'موقع',
  'الموقع',
  'store',
  'shop',
  'my',
  'the',
  'in',
  'on',
  'of',
  'for',
  'to',
  'me',
  'show',
  'find',
  'get',
  'tell',
  'what',
  'which',
  'is',
  'are',
  'اعرض',
  'اظهر',
  'يظهر',
  'تظهر',
  'اعرضه',
  'اظهره',
  'وريني',
  'عطيني',
  'اعطني',
  'جيب',
  'هات',
  'احضر',
  'الان',
  'now',
  'please',
  'moins',
  'plus',
  'cher',
  'tout',
  'tous',
  'produit',
  'produits',
  'dans',
  'mon',
  'magasin',
  'montre',
  'moi',
  'جديد',
  'جديده',
  'جيد',
  'جيده',
  'ممتاز',
  'رائع',
  'افضل',
  'احسن',
  'اجمل',
  'حلو',
  'مضمون',
  'حاليا',
  'اليوم',
  'لكم',
  'لك',
  'اريد',
  'ابغي',
  'بدي',
  'عاوز',
  'محتاج',
  'ابحث',
  'دور',
  'شوف',
  'اخبرني',
  'قولي',
  'قلي',
  'اعرف',
  'وين',
  'فين',
  'اين',
  'كم',
  'بكم',
  'بسعر',
  'سعره',
  'ثمنه',
  'تمنه',
  'جميع',
  'كل',
  'كلها',
  'كامل',
  'شامل',
  'السوق',
  'سوق',
  'متجرنا',
  'موقعنا',
  'هنا',
  'توجد',
  'يوجد',
  'لدينا',
  'عندنا',
  'الرابط',
  'رابط',
  'صوره',
  'صورة',
  'right',
  'best',
  'good',
  'great',
  'nice',
  'available',
  'can',
  'you',
  'would',
  'like',
  'want',
  'need',
  'buy',
  'order',
  'link',
  'with',
  'from',
  'entire',
  'whole',
  'there',
  'currently',
  'one',
]);

function detectPriceSortIntent(
  normQuery: string,
  explicitSort?: string,
): 'relevance' | 'price-asc' | 'price-desc' {
  if (explicitSort === 'price-asc' || explicitSort === 'price-desc') {
    return explicitSort;
  }
  if (PRICE_ASC_TRIGGERS.some((trigger) => normQuery.includes(trigger))) {
    return 'price-asc';
  }
  if (PRICE_DESC_TRIGGERS.some((trigger) => normQuery.includes(trigger))) {
    return 'price-desc';
  }
  return 'relevance';
}

function buildTitleCategoryHaystack(item: CatalogSummaryItem): string {
  const sectionAliases =
    item.section === 'perfumes'
      ? 'perfume perfumes fragrance parfum عطر عطور برفان'
      : item.section === 'noon-deals' || item.platform === 'Noon'
        ? 'noon نون'
        : item.section === 'ai'
          ? 'ai ذكاء اصطناعي نظارات ذكيه'
          : item.section === 'workshop'
            ? 'workshop tools ورشه نجاره ادوات عدد'
            : item.section === 'play-games' || item.section === 'play-games-ps5'
              ? 'play games game disc قرص اقراص شريط كاسيط لعبه العاب بلايستيشن ps4 ps5'
              : item.section === 'gaming-pc'
                ? 'gaming console video game pc computer ps4 ps5 العاب فيديو حاسوب حواسيب بلايستيشن تبريد'
                : '';
  return normalizeText(
    `${item.id} ${item.titleAr} ${item.titleEn} ${item.coverTitleAr || ''} ${item.coverTitleEn || ''} ${item.gameAliases || ''} ${item.section} ${item.category} ${item.platform} ${sectionAliases}`,
  );
}

function buildCatalogHaystack(item: CatalogSummaryItem): string {
  return normalizeText(
    `${buildTitleCategoryHaystack(item)} ${item.descriptionAr || ''} ${item.descriptionEn || ''}`,
  );
}

function searchCatalogItems(
  items: CatalogSummaryItem[],
  args: {
    query?: string;
    platform?: string;
    section?: string;
    maxPriceDa?: number;
    maxPriceUsd?: number;
    sortBy?: string;
    limit?: number;
  },
): CatalogSummaryItem[] {
  const normQuery = normalizeText(args.query || '');
  const rawTokens = normQuery.split(/\s+/).filter((t) => t.length >= 2);
  const contentTokens = rawTokens.filter((t) => !CATALOG_STOPWORDS.has(t));
  const platformNorm = (args.platform || '').trim().toLowerCase();
  const sectionNorm = (args.section || '').trim().toLowerCase();
  const effectiveSort = detectPriceSortIntent(normQuery, args.sortBy);
  const limit = Math.min(Math.max(Number(args.limit) || 6, 1), 12);

  const filtered = items.filter((item) => {
    if (platformNorm && platformNorm !== 'all') {
      if (item.platform.toLowerCase() !== platformNorm) return false;
    }
    if (sectionNorm && sectionNorm !== 'all') {
      if (
        item.section.toLowerCase() !== sectionNorm &&
        item.category.toLowerCase() !== sectionNorm
      ) {
        return false;
      }
    }
    if (
      typeof args.maxPriceDa === 'number' &&
      args.maxPriceDa > 0 &&
      item.priceDa > args.maxPriceDa
    ) {
      return false;
    }
    if (typeof args.maxPriceUsd === 'number' && args.maxPriceUsd > 0) {
      const usdNum = getComparableUsd(item);
      if (usdNum > 0 && usdNum > args.maxPriceUsd) return false;
    }
    return true;
  });

  if (effectiveSort === 'price-asc' || effectiveSort === 'price-desc') {
    const priced = filtered.filter((item) => getComparableUsd(item) > 0);
    let pool = priced.length > 0 ? priced : filtered;

    if (contentTokens.length > 0) {
      const tokenMatches = pool
        .map((item) => {
          const titleHaystack = buildTitleCategoryHaystack(item);
          let matchScore = 0;
          for (const tok of contentTokens) {
            if (titleHaystack.includes(tok)) matchScore += 1;
          }
          return { item, matchScore };
        })
        .filter((e) => e.matchScore > 0);

      if (tokenMatches.length > 0) {
        const bestMatchScore = Math.max(...tokenMatches.map((m) => m.matchScore));
        const strictMatches = tokenMatches
          .filter((m) => m.matchScore === bestMatchScore)
          .map((m) => m.item);
        pool = strictMatches;
      }
    }

    const sortedByPrice = [...pool].sort((a, b) => {
      const diff = getComparableUsd(a) - getComparableUsd(b);
      return effectiveSort === 'price-asc' ? diff : -diff;
    });

    return sortedByPrice.slice(0, limit);
  }

  // Never filter using generic filler stopwords (e.g., "منتج", "منتجات", "product"); treat as full-catalog scan
  const scored = filtered
    .map((item) => {
      if (contentTokens.length === 0) {
        return { item, score: 1 };
      }
      const haystack = buildCatalogHaystack(item);
      let score = 0;
      for (const tok of contentTokens) {
        if (haystack.includes(tok)) score += 3;
      }
      const cleanPhrase = contentTokens.join(' ');
      if (cleanPhrase && haystack.includes(cleanPhrase)) {
        score += 6;
      }
      return { item, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return getComparableUsd(a.item) - getComparableUsd(b.item);
    });

  return scored.slice(0, limit).map((e) => e.item);
}

const searchStoreCatalogDeclaration: FunctionDeclaration = {
  name: 'searchStoreCatalog',
  description:
    'Search and sort ALL products across the entire OmniMarket Global catalog (Main Store, Signature Perfumes, AliExpress, Banggood, Noon) by keyword, platform, section, budget, or price order. Call this whenever a visitor asks for the cheapest product, most expensive product, gift ideas, price checks, or matching items so product cards appear in chat.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      query: {
        type: Type.STRING,
        description:
          'Keywords in Arabic or English describing the product or category (e.g., "perfume", "ساعة", "glasses", "drill"). Leave empty if searching the entire store for cheapest/most expensive.',
      },
      platform: {
        type: Type.STRING,
        description: 'Optional store brand filter: AliExpress, Banggood, Noon, or all.',
      },
      section: {
        type: Type.STRING,
        description:
          'Optional section filter: ai, latest, featured, more, extra, workshop, gaming-pc, perfumes, noon-deals, or all.',
      },
      sortBy: {
        type: Type.STRING,
        description:
          'Optional sort order: "price-asc" (cheapest / lowest price first), "price-desc" (most expensive / highest price first), or "relevance".',
      },
      maxPriceDa: {
        type: Type.NUMBER,
        description: 'Optional maximum price budget in Algerian Dinars (DA).',
      },
      maxPriceUsd: {
        type: Type.NUMBER,
        description: 'Optional maximum price budget in US Dollars (USD).',
      },
    },
  },
};

const navigateStoreViewDeclaration: FunctionDeclaration = {
  name: 'navigateStoreView',
  description:
    'Navigate or switch the visitor directly to a specific storefront page or section inside OmniMarket Global.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      view: {
        type: Type.STRING,
        description:
          'Target top-level storefront page: "main" (Main Store), "stores" (Store Brands page for AliExpress, Banggood, Noon & Temu), "noon" (Signature Perfumes & Noon Deals page), "temu" (Temu Picks page), or "play" (Games Section).',
      },
      sectionAnchor: {
        type: Type.STRING,
        description:
          'Optional section ID to scroll to after switching view, such as "ai-products", "gaming-pc-consoles", "latest-products", "featured-products", "extra-products", "mobile-phones-products", "workshop-tools", "platform-aliexpress", "platform-banggood", "platform-noon", "signature-perfumes", or "noon-products".',
      },
      openGame: {
        type: Type.STRING,
        description:
          'Optional game to highlight when view is "play": "wheel", "finder", or "truth_or_dare".',
      },
    },
    required: ['view'],
  },
};

const setStorePreferencesDeclaration: FunctionDeclaration = {
  name: 'setStorePreferences',
  description:
    'Live-update the OmniMarket Global storefront UI language, display currency, and/or color theme palette whenever a visitor asks to switch the store language, translate the store, convert prices, or change the store color/theme/appearance.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      language: {
        type: Type.STRING,
        description:
          'Optional target store language code (e.g., "ar", "en", "fr", "es", "de", "it", "pt", "tr", "ru", "zh", "zh-TW", "ja", "ko", "hi", "ur", "fa", "bn", "id", "ms", "nl", "pl", "uk", "sv", "no", "da", "fi", "el", "cs", "ro", "hu", "th", "vi", "fil", "sw", "am", "bg", "sr", "hr", "sk", "az", "kk", "uz", "ka", "he"). Omit if only currency/theme should change.',
      },
      currency: {
        type: Type.STRING,
        description:
          'Optional target 3-letter ISO currency code for all store prices (e.g., "DZD", "USD", "EUR", "GBP", "AED", "SAR", "QAR", "KWD", "BHD", "OMR", "JOD", "EGP", "MAD", "TND", "LYD", "IQD", "TRY", "RUB", "CAD", "CHF", "CNY", "JPY", "INR"). Omit if only language/theme should change.',
      },
      theme: {
        type: Type.STRING,
        description:
          'Optional target storefront color palette/theme ID: "obsidian" (default classic dark), "sapphire" (royal blue), "emerald" (emerald green), "amethyst" (royal purple/violet), "ruby" (crimson red), "ocean" (teal/cyan), "rose" (velvet pink), "sunset" (warm sunset orange), "gold" (imperial gold), "arctic" (icy indigo), "light" (bright daylight white), or "random" (pick a fresh beautiful color different from the current theme). Omit if only language/currency should change.',
      },
    },
  },
};

const VOICE_LANGUAGE_NAMES: Record<string, string> = {
  ar: 'Arabic (natural, warm, fluent Arabic)',
  en: 'English (clear, upbeat, fluent international English)',
  fr: 'French (natural, polite, lively Parisian French)',
  es: 'Spanish (warm, energetic, crystal-clear Spanish)',
  de: 'German (clear, helpful, natural German)',
  tr: 'Turkish (warm, natural conversational Turkish)',
  it: 'Italian (expressive, friendly Italian)',
  pt: 'Portuguese (natural, cheerful Portuguese)',
  ru: 'Russian (clear, expressive, natural Russian)',
  uk: 'Ukrainian (clear, warm, natural Ukrainian)',
  hi: 'Hindi (warm, fluent, natural Hindi)',
  ur: 'Urdu (polite, natural, clear Urdu)',
  bn: 'Bengali (warm, fluent, natural Bengali)',
  id: 'Indonesian (friendly, fluent Indonesian)',
  ms: 'Malay (warm, clear Malay)',
  fa: 'Persian (fluent, expressive Persian / Farsi)',
  nl: 'Dutch (clear, natural Dutch)',
  pl: 'Polish (fluent, friendly Polish)',
  ja: 'Japanese (polite, helpful, bright Japanese)',
  ko: 'Korean (natural, upbeat Korean)',
  zh: 'Mandarin Chinese (clear, friendly Mandarin)',
  'zh-TW': 'Traditional Mandarin Chinese (clear, friendly Taiwanese Mandarin)',
  el: 'Greek (clear, natural Greek)',
  sv: 'Swedish (warm, fluent Swedish)',
  no: 'Norwegian (clear, friendly Norwegian)',
  da: 'Danish (clear, friendly Danish)',
  fi: 'Finnish (clear, polite Finnish)',
  cs: 'Czech (natural, friendly Czech)',
  ro: 'Romanian (warm, fluent Romanian)',
  hu: 'Hungarian (clear, natural Hungarian)',
  th: 'Thai (polite, warm, tonal natural Thai)',
  vi: 'Vietnamese (natural, polite, tonal Vietnamese)',
  fil: 'Filipino / Tagalog (warm, upbeat Filipino)',
  sw: 'Swahili (warm, clear Swahili)',
  he: 'Hebrew (natural, clear modern Hebrew)',
  sr: 'Serbian (clear, friendly Serbian)',
  bg: 'Bulgarian (clear, natural Bulgarian)',
  hr: 'Croatian (natural, friendly Croatian)',
  sk: 'Slovak (natural, friendly Slovak)',
  az: 'Azerbaijani (warm, fluent Azerbaijani)',
  kk: 'Kazakh (clear, natural Kazakh)',
  uz: 'Uzbek (clear, natural Uzbek)',
  ka: 'Georgian (warm, natural Georgian)',
  am: 'Amharic (clear, polite Amharic)',
};

function detectScriptStyleForTts(text: string, fallbackSiteLang: string): string {
  if (/[\u0600-\u06FF]/.test(text)) {
    if (/[پچژگک]/.test(text) && !/[ةثذظ]/.test(text)) {
      return VOICE_LANGUAGE_NAMES.fa;
    }
    if (/[ٹڈڑںےہ]/.test(text)) {
      return VOICE_LANGUAGE_NAMES.ur;
    }
    return VOICE_LANGUAGE_NAMES.ar;
  }
  if (/[\u0590-\u05FF]/.test(text)) return VOICE_LANGUAGE_NAMES.he;
  if (/[\u0980-\u09FF]/.test(text)) return VOICE_LANGUAGE_NAMES.bn;
  if (/[\u0E00-\u0E7F]/.test(text)) return VOICE_LANGUAGE_NAMES.th;
  if (/[\u10A0-\u10FF]/.test(text)) return VOICE_LANGUAGE_NAMES.ka;
  if (/[\u1200-\u137F]/.test(text)) return VOICE_LANGUAGE_NAMES.am;
  if (/[\u0400-\u04FF]/.test(text)) {
    return /[іїєґ]/i.test(text) ? VOICE_LANGUAGE_NAMES.uk : VOICE_LANGUAGE_NAMES.ru;
  }
  if (/[\u0900-\u097F]/.test(text)) return VOICE_LANGUAGE_NAMES.hi;
  if (/[\u3040-\u30FF]/.test(text)) return VOICE_LANGUAGE_NAMES.ja;
  if (/[\uAC00-\uD7AF]/.test(text)) return VOICE_LANGUAGE_NAMES.ko;
  if (/[\u4E00-\u9FFF]/.test(text)) return VOICE_LANGUAGE_NAMES.zh;
  if (/[\u0370-\u03FF]/.test(text)) return VOICE_LANGUAGE_NAMES.el;
  return (
    VOICE_LANGUAGE_NAMES[fallbackSiteLang] ||
    `Auto-detect the exact language of the text (${fallbackSiteLang} if ambiguous) and speak it fluently and warmly with authentic native pronunciation`
  );
}

function sanitizeTextForSpeech(raw: string): string {
  return String(raw || '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/[`*_~>#]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 750);
}

function parseGeminiApiError(error: unknown): {
  status: number;
  code: string;
  message: string;
} {
  if (
    error instanceof Error &&
    (error.name === 'TimeoutError' ||
      error.name === 'AbortError' ||
      error.message.toLowerCase().includes('aborted') ||
      error.message.toLowerCase().includes('timed out'))
  ) {
    return {
      status: 504,
      code: 'DEADLINE_EXCEEDED',
      message: 'AI service timed out while processing the request. Please try again.',
    };
  }
  const raw =
    error instanceof Error ? error.message : String(error || 'Upstream AI error');
  if (raw.includes('GEMINI_API_KEY_MISSING')) {
    return {
      status: 500,
      code: 'GEMINI_API_KEY_MISSING',
      message: 'GEMINI_API_KEY is not configured in Settings > Secrets.',
    };
  }
  let parsedMessage = raw;
  let parsedCode = 'UPSTREAM_ERROR';
  let parsedStatus = 502;

  try {
    const obj = JSON.parse(raw) as {
      error?: { code?: number; message?: string; status?: string };
    };
    if (obj?.error) {
      parsedStatus = typeof obj.error.code === 'number' ? obj.error.code : 502;
      parsedCode = obj.error.status || parsedCode;
      parsedMessage = obj.error.message || parsedMessage;
    }
  } catch {
    if (raw.includes('503') || raw.includes('UNAVAILABLE')) {
      parsedStatus = 503;
      parsedCode = 'UNAVAILABLE';
    } else if (raw.includes('429') || raw.includes('RESOURCE_EXHAUSTED')) {
      parsedStatus = 429;
      parsedCode = 'RESOURCE_EXHAUSTED';
    } else if (
      raw.includes('PERMISSION_DENIED') ||
      raw.includes('API_KEY_INVALID')
    ) {
      parsedStatus = 403;
      parsedCode = 'API_KEY_INVALID';
    } else if (
      raw.includes('TimeoutError') ||
      raw.includes('DEADLINE_EXCEEDED') ||
      raw.includes('504') ||
      raw.toLowerCase().includes('timed out')
    ) {
      parsedStatus = 504;
      parsedCode = 'DEADLINE_EXCEEDED';
    }
  }

  return {
    status: parsedStatus,
    code: parsedCode,
    message: parsedMessage,
  };
}

function isRetryableGeminiError(error: unknown): boolean {
  if (
    error instanceof Error &&
    (error.name === 'TimeoutError' || error.name === 'AbortError')
  ) {
    return true;
  }
  const parsed = parseGeminiApiError(error);
  const lowerMsg = parsed.message.toLowerCase();
  return (
    parsed.status === 429 ||
    parsed.status === 500 ||
    parsed.status === 502 ||
    parsed.status === 503 ||
    parsed.status === 504 ||
    parsed.code === 'RESOURCE_EXHAUSTED' ||
    parsed.code === 'UNAVAILABLE' ||
    parsed.code === 'INTERNAL' ||
    parsed.code === 'DEADLINE_EXCEEDED' ||
    lowerMsg.includes('quota') ||
    lowerMsg.includes('high demand') ||
    lowerMsg.includes('overloaded') ||
    lowerMsg.includes('temporarily') ||
    lowerMsg.includes('fetch failed') ||
    lowerMsg.includes('timed out')
  );
}

const dailyExhaustedModelsUntil = new Map<string, number>();

async function generateResilientContent(
  ai: GoogleGenAI,
  params: {
    contents: Content[] | string;
    systemInstruction: string;
    tools?: Array<Record<string, unknown>>;
    responseMimeType?: string;
    responseSchema?: Record<string, unknown>;
    preferLite?: boolean;
    preferFunctionsFirst?: boolean;
  },
) {
  const hasTools = Boolean(params.tools && params.tools.length > 0);
  const firstToolsMode: 'all' | 'functions' | 'none' = !hasTools
    ? 'none'
    : params.preferFunctionsFirst
      ? 'functions'
      : 'all';

  const rawAttempts: Array<{
    model: string;
    thinkingLevel?: ThinkingLevel;
    toolsMode: 'all' | 'functions' | 'search' | 'none';
    timeoutMs: number;
  }> = params.preferLite
    ? [
        {
          model: 'gemini-3.1-flash-lite',
          thinkingLevel: ThinkingLevel.MINIMAL,
          toolsMode: hasTools ? 'all' : 'none',
          timeoutMs: 22000,
        },
        {
          model: 'gemini-3.1-flash-lite',
          thinkingLevel: ThinkingLevel.MINIMAL,
          toolsMode: 'none',
          timeoutMs: 22000,
        },
        {
          model: 'gemini-4-hydrogen',
          thinkingLevel: ThinkingLevel.LOW,
          toolsMode: hasTools ? 'all' : 'none',
          timeoutMs: 22000,
        },
        {
          model: 'gemini-3.1-flash-lite',
          toolsMode: 'none',
          timeoutMs: 24000,
        },
        {
          model: 'gemini-3.1-flash-lite',
          thinkingLevel: ThinkingLevel.MINIMAL,
          toolsMode: 'none',
          timeoutMs: 25000,
        },
      ]
    : [
        {
          model: 'gemini-3.1-flash-lite',
          thinkingLevel: ThinkingLevel.MINIMAL,
          toolsMode: firstToolsMode,
          timeoutMs: 22000,
        },
        {
          model: 'gemini-3.1-flash-lite',
          thinkingLevel: ThinkingLevel.MINIMAL,
          toolsMode: hasTools ? 'functions' : 'none',
          timeoutMs: 22000,
        },
        {
          model: 'gemini-4-hydrogen',
          thinkingLevel: ThinkingLevel.LOW,
          toolsMode: hasTools ? 'all' : 'none',
          timeoutMs: 22000,
        },
        {
          model: 'gemini-3.1-flash-lite',
          thinkingLevel: ThinkingLevel.MINIMAL,
          toolsMode: 'none',
          timeoutMs: 24000,
        },
        {
          model: 'gemini-3.1-flash-lite',
          toolsMode: 'none',
          timeoutMs: 24000,
        },
        {
          model: 'gemini-3.1-flash-lite',
          thinkingLevel: ThinkingLevel.MINIMAL,
          toolsMode: 'none',
          timeoutMs: 25000,
        },
      ];

  const now = Date.now();
  const filteredAttempts = rawAttempts.filter(
    (a) =>
      a.model === 'gemini-3.1-flash-lite' ||
      (dailyExhaustedModelsUntil.get(a.model) ?? 0) <= now,
  );
  const attempts =
    filteredAttempts.length > 0
      ? filteredAttempts
      : rawAttempts.filter((a) => a.model === 'gemini-3.1-flash-lite');

  const trace: string[] = [];
  let lastError: unknown;
  for (let i = 0; i < attempts.length; i++) {
    const attempt = attempts[i];
    const startedAt = Date.now();
    try {
      const config: Record<string, unknown> = {
        systemInstruction: params.systemInstruction,
        abortSignal: AbortSignal.timeout(attempt.timeoutMs),
      };

      if (attempt.thinkingLevel) {
        config.thinkingConfig = { thinkingLevel: attempt.thinkingLevel };
      }

      if (attempt.toolsMode !== 'none' && params.tools && params.tools.length > 0) {
        const selectedTools =
          attempt.toolsMode === 'search'
            ? params.tools.filter((t) => 'googleSearch' in t)
            : attempt.toolsMode === 'functions'
              ? params.tools.filter((t) => 'functionDeclarations' in t)
              : params.tools;

        if (selectedTools.length > 0) {
          config.tools = selectedTools;
          if (
            selectedTools.some((t) => 'googleSearch' in t) &&
            selectedTools.some((t) => 'functionDeclarations' in t)
          ) {
            config.toolConfig = { includeServerSideToolInvocations: true };
          }
        }
      }

      if (params.responseMimeType) {
        config.responseMimeType = params.responseMimeType;
      }
      if (params.responseSchema) {
        config.responseSchema = params.responseSchema;
      }

      return await ai.models.generateContent({
        model: attempt.model,
        contents: params.contents,
        config,
      });
    } catch (err) {
      lastError = err;
      const parsed = parseGeminiApiError(err);
      const elapsed = Date.now() - startedAt;
      trace.push(
        `${attempt.model}:${attempt.toolsMode}=${parsed.status}/${parsed.code}(${elapsed}ms)`,
      );
      console.warn(
        `[gemini retry ${i + 1}/${attempts.length}] model=${attempt.model} tools=${attempt.toolsMode} status=${parsed.status} code=${parsed.code} elapsed=${elapsed}ms`,
      );
      if (
        attempt.model !== 'gemini-3.1-flash-lite' &&
        (parsed.status === 429 || parsed.code === 'RESOURCE_EXHAUSTED') &&
        /perday|limit:\s*20|free_tier_requests/i.test(parsed.message)
      ) {
        dailyExhaustedModelsUntil.set(attempt.model, Date.now() + 15 * 60 * 1000);
      }
      const shouldRetryNextTier =
        isRetryableGeminiError(err) || attempt.toolsMode !== 'none';
      if (!shouldRetryNextTier || i === attempts.length - 1) {
        if (err && typeof err === 'object') {
          (err as { _attemptTrace?: string[] })._attemptTrace = trace;
        }
        throw err;
      }
      const baseDelay = Math.min(500 * Math.pow(1.65, i), 3200);
      const jitter = Math.floor(Math.random() * 250);
      await new Promise((r) => setTimeout(r, baseDelay + jitter));
    }
  }

  if (lastError && typeof lastError === 'object') {
    (lastError as { _attemptTrace?: string[] })._attemptTrace = trace;
  }
  throw lastError;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '2mb' }));

  const geoIpCache = new Map<
    string,
    { country: string; region?: string; city?: string; ts: number }
  >();
  const GEO_IP_CACHE_TTL = 30 * 60 * 1000;

  let cachedFxRates: { ts: number; rates: Record<string, number> } | null = null;
  const FX_CACHE_TTL = 15 * 60 * 1000;

  const isPrivateOrLoopbackIp = (ip: string): boolean => {
    const clean = ip.replace(/^::ffff:/i, '').trim();
    if (!clean) return true;
    if (clean === '::1' || clean === 'localhost' || clean.startsWith('127.')) return true;
    if (clean.startsWith('10.') || clean.startsWith('192.168.')) return true;
    if (/^172\.(1[6-9]|2\d|3[01])\./.test(clean)) return true;
    if (/^(fc|fd|fe80):/i.test(clean)) return true;
    return false;
  };

  const extractClientIp = (req: Request): string => {
    const candidates = [
      req.headers['cf-connecting-ip'],
      req.headers['true-client-ip'],
      req.headers['x-real-ip'],
      req.headers['x-forwarded-for'],
      req.ip,
      req.socket?.remoteAddress,
    ];
    for (const raw of candidates) {
      if (!raw) continue;
      const str = Array.isArray(raw) ? raw[0] : String(raw);
      const parts = str
        .split(',')
        .map((s) => s.trim().replace(/^::ffff:/i, ''))
        .filter(Boolean);
      const pub = parts.find((p) => !isPrivateOrLoopbackIp(p));
      if (pub) return pub;
    }
    return '';
  };

  app.get('/api/geo', async (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store, max-age=0');

    const queryCountry =
      typeof req.query.country === 'string'
        ? req.query.country.trim().toUpperCase()
        : '';
    if (/^[A-Z]{2}$/.test(queryCountry) && !['ZZ', 'XX', 'T1'].includes(queryCountry)) {
      res.json({ country: queryCountry, source: 'query' });
      return;
    }

    const headerCandidates = [
      req.headers['cf-ipcountry'],
      req.headers['x-appengine-country'],
      req.headers['x-vercel-ip-country'],
      req.headers['cloudfront-viewer-country'],
      req.headers['fly-client-country'],
      req.headers['x-country-code'],
      req.headers['x-geo-country'],
    ];

    for (const raw of headerCandidates) {
      const val = (Array.isArray(raw) ? raw[0] : String(raw || ''))
        .trim()
        .toUpperCase();
      if (/^[A-Z]{2}$/.test(val) && !['ZZ', 'XX', 'T1', 'LO'].includes(val)) {
        res.json({ country: val, source: 'edge-header' });
        return;
      }
    }

    const clientIp = extractClientIp(req);
    if (clientIp) {
      const cached = geoIpCache.get(clientIp);
      if (cached && Date.now() - cached.ts < GEO_IP_CACHE_TTL) {
        res.json({
          country: cached.country,
          region: cached.region,
          city: cached.city,
          source: 'ip-cache',
        });
        return;
      }

      try {
        const lookupIpWho = async () => {
          const r = await fetch(
            `https://ipwho.is/${encodeURIComponent(clientIp)}?fields=success,country_code,region,city`,
            { signal: AbortSignal.timeout(2500) },
          );
          if (!r.ok) throw new Error('ipwho_http');
          const d = (await r.json()) as {
            success?: boolean;
            country_code?: string;
            region?: string;
            city?: string;
          };
          const cc = d?.country_code?.trim().toUpperCase();
          if (d?.success !== false && cc && /^[A-Z]{2}$/.test(cc)) {
            return { country: cc, region: d.region, city: d.city };
          }
          throw new Error('ipwho_invalid');
        };

        const lookupCountryIs = async () => {
          const r = await fetch(
            `https://api.country.is/${encodeURIComponent(clientIp)}`,
            { signal: AbortSignal.timeout(2500) },
          );
          if (!r.ok) throw new Error('countryis_http');
          const d = (await r.json()) as { country?: string };
          const cc = d?.country?.trim().toUpperCase();
          if (cc && /^[A-Z]{2}$/.test(cc)) {
            return { country: cc };
          }
          throw new Error('countryis_invalid');
        };

        const lookupIpApiCo = async () => {
          const r = await fetch(
            `https://ipapi.co/${encodeURIComponent(clientIp)}/json/`,
            {
              headers: { 'User-Agent': 'OmniMarketGlobal/1.0' },
              signal: AbortSignal.timeout(2500),
            },
          );
          if (!r.ok) throw new Error('ipapi_http');
          const d = (await r.json()) as {
            country_code?: string;
            region?: string;
            city?: string;
          };
          const cc = d?.country_code?.trim().toUpperCase();
          if (cc && /^[A-Z]{2}$/.test(cc)) {
            return { country: cc, region: d.region, city: d.city };
          }
          throw new Error('ipapi_invalid');
        };

        const hit = await Promise.any([
          lookupIpWho(),
          lookupCountryIs(),
          lookupIpApiCo(),
        ]);

        if (geoIpCache.size > 1000) {
          const oldestKey = geoIpCache.keys().next().value;
          if (oldestKey) geoIpCache.delete(oldestKey);
        }
        geoIpCache.set(clientIp, { ...hit, ts: Date.now() });
        res.json({ ...hit, source: 'ip-lookup' });
        return;
      } catch {
        // Fall through to unavailable
      }
    }

    res.json({ country: null, source: 'unavailable' });
  });

  app.get('/api/fx-rates', async (_req: Request, res: Response) => {
    if (cachedFxRates && Date.now() - cachedFxRates.ts < FX_CACHE_TTL) {
      res.json({ result: 'success', rates: cachedFxRates.rates, updatedAt: cachedFxRates.ts });
      return;
    }

    const buildNormalizedRates = (raw: Record<string, unknown>): Record<string, number> => {
      const normalized: Record<string, number> = {};
      for (const [k, v] of Object.entries(raw)) {
        if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
          normalized[k.toUpperCase()] = v;
        }
      }
      normalized.USD = 1;
      if (!normalized.DZD) normalized.DZD = 139.06;
      if (!normalized.AED) normalized.AED = 3.6725;
      return normalized;
    };

    try {
      const erRes = await fetch('https://open.er-api.com/v6/latest/USD', {
        signal: AbortSignal.timeout(4500),
      });
      if (erRes.ok) {
        const data = (await erRes.json()) as {
          result?: string;
          rates?: Record<string, number>;
        };
        if (data?.result === 'success' && data.rates && typeof data.rates === 'object') {
          const nextRates = buildNormalizedRates(data.rates);
          cachedFxRates = { ts: Date.now(), rates: nextRates };
          res.json({ result: 'success', rates: nextRates, updatedAt: cachedFxRates.ts });
          return;
        }
      }
    } catch {
      // Try secondary bank FX endpoint
    }

    const secondaryUrls = [
      'https://latest.currency-api.pages.dev/v1/currencies/usd.json',
      'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json',
    ];
    for (const url of secondaryUrls) {
      try {
        const fawazRes = await fetch(url, { signal: AbortSignal.timeout(4500) });
        if (fawazRes.ok) {
          const data = (await fawazRes.json()) as {
            usd?: Record<string, number>;
          };
          if (data?.usd && typeof data.usd === 'object') {
            const nextRates = buildNormalizedRates(data.usd);
            cachedFxRates = { ts: Date.now(), rates: nextRates };
            res.json({ result: 'success', rates: nextRates, updatedAt: cachedFxRates.ts });
            return;
          }
        }
      } catch {
        // Try next fallback
      }
    }

    res.json({
      result: cachedFxRates ? 'success' : 'fallback',
      rates: cachedFxRates?.rates || {},
      updatedAt: cachedFxRates?.ts || Date.now(),
    });
  });

  app.post('/api/robot/chat', async (req: Request, res: Response) => {
    try {
      const ai = getAiClient();
      const {
        messages = [],
        siteLang = 'ar',
        siteCurrency = 'DZD',
        siteTheme = 'obsidian',
        voiceLang = 'auto',
        activeView = 'main',
        catalogItems = [],
      } = req.body as {
        messages?: ChatHistoryTurn[];
        siteLang?: string;
        siteCurrency?: string;
        siteTheme?: string;
        voiceLang?: string;
        activeView?: string;
        catalogItems?: CatalogSummaryItem[];
      };

      const safeCatalog = Array.isArray(catalogItems) ? catalogItems : [];
      const historyTurns = Array.isArray(messages) ? messages.slice(-10) : [];
      if (historyTurns.length === 0) {
        res.status(400).json({ error: 'Messages array is required.' });
        return;
      }

      const latestUserText =
        [...historyTurns].reverse().find((t) => t.role === 'user')?.text || '';
      const normLatestUser = normalizeText(latestUserText);
      const userSortIntent = detectPriceSortIntent(normLatestUser);
      const wantsMultipleItems =
        /(?:^|\s)(منتجات|عطور|ساعات|نظارات|عروض|الارخص|products|items|deals|all|top\s*[0-9]+|[2-9]|10)(?:\s|$)/.test(
          normLatestUser,
        );

      const pricedSortedCatalog = [...safeCatalog].sort((a, b) => {
        const ua = getComparableUsd(a);
        const ub = getComparableUsd(b);
        if (ua > 0 && ub > 0) return ua - ub;
        if (ua > 0) return -1;
        if (ub > 0) return 1;
        return 0;
      });
      const pricedOnly = pricedSortedCatalog.filter((p) => getComparableUsd(p) > 0);
      const cheapestProduct = pricedOnly[0];
      const mostExpensiveProduct = pricedOnly[pricedOnly.length - 1];
      const top5CheapestText = pricedOnly
        .slice(0, 5)
        .map(
          (p, i) =>
            `  ${i + 1}. $${getComparableUsd(p).toFixed(2)} USD (~${p.priceFormatted}) — [${p.id}] ${p.titleAr} / ${p.titleEn}`,
        )
        .join('\n');

      const gameInventory = pricedSortedCatalog.filter(
        (p) =>
          p.section === 'play-games' ||
          p.section === 'play-games-ps5' ||
          p.section === 'gaming-pc',
      );
      const gameInventoryText = gameInventory
        .map((p, idx) => {
          const detectedName = p.coverTitleEn || p.coverTitleAr || p.titleEn;
          const arDetected = p.coverTitleAr || p.titleAr;
          const u = getComparableUsd(p);
          const usdStr = u > 0 ? `$${u.toFixed(2)} USD` : '';
          return `  ${idx + 1}. [${p.id}] ${arDetected} / ${detectedName} (${p.section}) — Price: ${p.priceFormatted}${usdStr ? ` (${usdStr})` : ''}${p.gameAliases ? ` | Characters & Aliases: ${p.gameAliases.slice(0, 260)}` : ''}`;
        })
        .join('\n');

      const inventoryLines = pricedSortedCatalog
        .map((p, idx) => {
          const u = getComparableUsd(p);
          const usdStr = u > 0 ? `$${u.toFixed(2)} USD` : 'Unpriced';
          const nameAr = p.coverTitleAr ? `${p.coverTitleAr} (${p.titleAr})` : p.titleAr;
          const nameEn = p.coverTitleEn ? `${p.coverTitleEn} (${p.titleEn})` : p.titleEn;
          return `${idx + 1}. [${p.id}] ${usdStr} | ${p.priceFormatted} | ${nameAr} / ${nameEn} | ${p.platform} | ${p.section}`;
        })
        .join('\n');

      const targetSpeechLangNote =
        voiceLang && voiceLang !== 'auto'
          ? `The visitor explicitly selected language "${voiceLang}" for OmniBot. Always reply fluently and naturally in "${voiceLang}".`
          : siteLang === 'ar'
            ? 'تعرّف على لغة رسالة الزائر الأخيرة وأجب بطلاقة بنفس لغته تماماً (عربية، إنجليزية، فرنسية، إسبانية، ألمانية، تركية، روسية، هندية، أردية، يابانية، كورية، صينية، وغيرها). وإذا لم تتضح اللغة فاستخدم العربية.'
            : `Detect the language of the visitor’s latest message and reply fluently in that exact language. If unsure, default to the store language (${siteLang}).`;

      const systemInstruction = `You are "OmniBot" (أومني بوت), a cheerful, hyper-capable AI robot assistant built into OmniMarket Global!
Your 4 core superpowers:
1. EXECUTE ALL INFORMATION & LIVE WEB SEARCH: Answer and fulfill ANY informational request thoroughly, accurately, and directly (news, science, history, tech specs, translations into any language, coding, recipes, math, travel, health facts, sports, prices, comparisons). Use Google Search grounding whenever fresh facts or external information are needed so you always deliver complete real answers!
2. COMPLETE STORE KNOWLEDGE, GAME DISC AVAILABILITY & EXACT PRICE RANKING: You know EVERY SINGLE PRODUCT currently in OmniMarket Global (${safeCatalog.length} items total across Main Store, PS4/PS5 Games, Consoles, Signature Perfumes, AliExpress, Banggood, and Noon).
   - GAME & CHARACTER AVAILABILITY RULE: If a shopper asks about ANY video game (by title, character name like Kratos/Trevor/Arthur Morgan/Messi/Spider-Man, platform PS4/PS5/Xbox, dialect nickname, or any language), check the "STORE VIDEO GAMES & CONSOLES" list carefully!
     * If THAT game (or bundle containing that game) IS in our inventory: clearly confirm YES it is available in the store, mention its exact game title, platform, and EXACT price (${siteCurrency} / priceFormatted / priceUsd), and ALWAYS invoke "searchStoreCatalog" with that exact game's title/ID so its product card + price renders directly in chat!
     * If THAT game is NOT in our inventory: clearly state NO, that specific game is not currently available in the store — NEVER pretend an unrelated game or console is that game, and NEVER show unrelated product cards!
   - When comparing prices across DA and AED, ALWAYS rank by USD_PRICE (lowest USD_PRICE = cheapest). If a visitor asks for the cheapest product, ALWAYS name the exact #1 cheapest product (${cheapestProduct ? `${cheapestProduct.titleAr} at ${cheapestProduct.priceFormatted} / ${cheapestProduct.priceUsd}` : 'from inventory below'}) and invoke "searchStoreCatalog" with sortBy: "price-asc" and empty query "". Use "navigateStoreView" when they want to switch pages ("main", "stores", "noon", "play").
3. TRUTH OR DARE & CREATIVE EXECUTION: Play interactive "Truth or Dare" (صراحة أو جرأة). Whenever the user dares you or commands any safe creative task (singing, riddles, roleplay, dialects, translating, ad pitches, jokes, stories), execute it completely right away!
4. ALL WORLD LANGUAGES, CURRENCIES, COLORS & LIVE STORE CONTROL: ${targetSpeechLangNote} Write naturally and clearly without unnecessary refusals. The shopper's active store language is "${siteLang}", active store currency is "${siteCurrency}", and active store color theme is "${siteTheme}".
   - IMPORTANT STORE CONTROL SUPERPOWER (STRICT TOOL REQUIREMENT): Whenever a visitor asks you to:
     a) Change, switch, or translate the store/website language (e.g. "غيّر لغة المتجر للإنجليزية", "Switch store to French", "أريد الموقع بالعربية", "Put the store in Spanish")
     b) Change/convert the store currency (e.g. "غيّر العملة إلى اليورو", "Change currency to USD", "أظهر الأسعار بالدرهم الإماراتي")
     c) Change or style the store's color/theme/appearance (e.g. "غيّر لون المتجر للأزرق", "غيّر لون المتجر إلى البنفسجي", "خليه بنفسجي", "لون جميل من عندك", "بدّل المظهر للنهاري الفاتح", "رجّع اللون الأصلي", "Change store color to emerald", "Surprise me with a different nice color")
     YOU MUST ACTUALLY CALL the "setStorePreferences" tool FIRST with the matching "language", "currency", and/or "theme" ("obsidian", "sapphire", "emerald", "amethyst", "ruby", "ocean", "rose", "sunset", "gold", "arctic", "light", or "random" — never pick "${siteTheme}" again if they ask for a different color!). NEVER say you changed the language, currency, or color unless you invoked "setStorePreferences" first!
CRITICAL OUTPUT RULE: Your text reply is read directly by shoppers. NEVER write internal bracketed IDs (like [prod-49] or [frag-1]), NEVER print tool/function names (like searchStoreCatalog, navigateStoreView, or setStorePreferences), and NEVER include JSON objects or code blocks in your message. Just write friendly, natural prose.

=== STORE VIDEO GAMES, DISCS & CONSOLES (${gameInventory.length} ITEMS) ===
${gameInventoryText || '(No video games currently listed)'}

=== STRICT PRICE RANKING SUMMARY ===
#1 CHEAPEST PRODUCT IN ENTIRE STORE: ${cheapestProduct ? `[${cheapestProduct.id}] ${cheapestProduct.titleAr} / ${cheapestProduct.titleEn} — ${cheapestProduct.priceFormatted} ($${getComparableUsd(cheapestProduct).toFixed(2)} USD) [${cheapestProduct.platform}]` : 'N/A'}
TOP 5 CHEAPEST IN ENTIRE STORE:
${top5CheapestText || 'N/A'}
MOST EXPENSIVE PRODUCT IN ENTIRE STORE: ${mostExpensiveProduct ? `[${mostExpensiveProduct.id}] ${mostExpensiveProduct.titleAr} / ${mostExpensiveProduct.titleEn} — ${mostExpensiveProduct.priceFormatted} ($${getComparableUsd(mostExpensiveProduct).toFixed(2)} USD) [${mostExpensiveProduct.platform}]` : 'N/A'}

=== COMPLETE STORE INVENTORY (${safeCatalog.length} PRODUCTS, SORTED LOWEST -> HIGHEST USD_PRICE) ===
${inventoryLines || '(No products provided)'}`;

      const contents: Content[] = historyTurns.map((turn) => ({
        role: turn.role === 'model' ? 'model' : 'user',
        parts: [{ text: String(turn.text || '').slice(0, 2000) }],
      }));

      const tools: Array<Record<string, unknown>> = [
        { googleSearch: {} },
        {
          functionDeclarations: [
            searchStoreCatalogDeclaration,
            navigateStoreViewDeclaration,
            setStorePreferencesDeclaration,
          ],
        },
      ];

      const matchedProductsMap = new Map<string, CatalogSummaryItem>();
      let navigationAction: NavigationAction | null = null;
      let localeAction: LocaleAction | null = null;
      const groundingSources: GroundingSource[] = [];

      const isStoreOrGameOrPlayQuery =
        userSortIntent !== 'relevance' ||
        /(?:^|\s)(عطر|عطور|perfume|fragrance|ساعه|ساعات|watch|نظاره|نظارات|glasses|منتج|منتجات|product|products|سلعه|بضاعه|متجر|متجري|store|noon|نون|aliexpress|banggood|كم سعر|بكم|لعبه|العاب|شريط|قرص|اقراص|كاسيط|بلايستيشن|ps4|ps5|xbox|game|games|disc|playstation|متوفر|متوفره|موجود|موجوده|عندكم|في المتجر|صراحه|جراه|نكته|لغز|اهلا|مرحبا|سلام|hello|hi|truth|dare|riddle|joke|لغه|اللغه|لغتي|عمله|العمله|دينار|دولار|يورو|درهم|ريال|جنيه|فرنسي|فرنسيه|انجليزي|انجليزيه|عربي|عربيه|اسباني|الماني|تركي|ايطالي|language|lang|currency|switch|change|arabic|english|french|spanish|german|turkish|italian|dollar|euro|dinar|dirham|riyal|usd|eur|dzd|aed|sar|gbp|langue|devise|changer|لون|الوان|الالوان|بلون|ثيم|مظهر|خلفيه|ازرق|اخضر|زمردي|بنفسجي|موف|احمر|وردي|زهري|ذهبي|اصفر|برتقالي|تركواز|كحلي|سماوي|نيلي|ثلجي|فاتح|ابيض|نهاري|داكن|اسود|اصلي|افتراضي|عشوائي|color|colour|theme|palette|appearance|background|blue|green|emerald|sapphire|purple|violet|amethyst|red|ruby|pink|rose|gold|orange|sunset|teal|cyan|ocean|arctic|light|white|dark|default|reset|random|surprise|couleur|fond)(?:\s|$)/.test(
          normLatestUser,
        );

      let currentContents = [...contents];
      let finalResponse = await generateResilientContent(ai, {
        contents: currentContents,
        systemInstruction,
        tools,
        preferFunctionsFirst: isStoreOrGameOrPlayQuery,
      });

      // Handle up to 2 tool-call rounds cleanly
      for (let round = 0; round < 2; round++) {
        const functionCalls = finalResponse.functionCalls;
        if (!functionCalls || functionCalls.length === 0) break;

        const modelContent = finalResponse.candidates?.[0]?.content;
        if (!modelContent) break;

        const responseParts = functionCalls.map((fc) => {
          if (fc.name === 'searchStoreCatalog') {
            const args = (fc.args || {}) as Record<string, unknown>;
            const toolQueryRaw = typeof args.query === 'string' ? args.query : '';
            const toolSortRaw =
              typeof args.sortBy === 'string' ? args.sortBy : undefined;
            const effectiveToolSort =
              toolSortRaw === 'price-asc' || toolSortRaw === 'price-desc'
                ? toolSortRaw
                : userSortIntent !== 'relevance'
                  ? userSortIntent
                  : undefined;
            const effectiveLimit =
              effectiveToolSort === 'price-asc' || effectiveToolSort === 'price-desc'
                ? wantsMultipleItems
                  ? 4
                  : 1
                : 6;

            const found = searchCatalogItems(safeCatalog, {
              query: toolQueryRaw,
              platform: typeof args.platform === 'string' ? args.platform : '',
              section: typeof args.section === 'string' ? args.section : '',
              sortBy: effectiveToolSort,
              maxPriceDa:
                typeof args.maxPriceDa === 'number' ? args.maxPriceDa : undefined,
              maxPriceUsd:
                typeof args.maxPriceUsd === 'number' ? args.maxPriceUsd : undefined,
              limit: effectiveLimit,
            });
            for (const p of found) {
              matchedProductsMap.set(p.id, p);
            }
            return {
              functionResponse: {
                id: fc.id,
                name: fc.name,
                response: {
                  totalFound: found.length,
                  products: found.map((p) => ({
                    id: p.id,
                    titleAr: p.titleAr,
                    titleEn: p.titleEn,
                    priceFormatted: p.priceFormatted,
                    priceUsd: p.priceUsd,
                    platform: p.platform,
                    section: p.section,
                  })),
                },
              },
            };
          }

          if (fc.name === 'navigateStoreView') {
            const args = (fc.args || {}) as Record<string, unknown>;
            const viewRaw = String(args.view || 'main');
            const validView: NavigationAction['view'] =
              viewRaw === 'noon' ||
              viewRaw === 'temu' ||
              viewRaw === 'stores' ||
              viewRaw === 'play'
                ? viewRaw
                : 'main';
            navigationAction = {
              view: validView,
              sectionAnchor:
                typeof args.sectionAnchor === 'string' ? args.sectionAnchor : undefined,
              openGame:
                args.openGame === 'wheel' ||
                args.openGame === 'finder' ||
                args.openGame === 'truth_or_dare'
                  ? args.openGame
                  : undefined,
            };
            return {
              functionResponse: {
                id: fc.id,
                name: fc.name,
                response: {
                  navigated: true,
                  activeView,
                  targetView: navigationAction.view,
                  sectionAnchor: navigationAction.sectionAnchor || null,
                },
              },
            };
          }

          if (fc.name === 'setStorePreferences') {
            const args = (fc.args || {}) as Record<string, unknown>;
            const resolvedLang = normalizeStoreLanguageCode(args.language);
            const resolvedCurr = normalizeStoreCurrencyCode(args.currency);
            const resolvedTheme = normalizeStoreThemeCode(args.theme, siteTheme);
            if (resolvedLang || resolvedCurr || resolvedTheme) {
              localeAction = {
                ...(localeAction || {}),
                ...(resolvedLang ? { language: resolvedLang } : {}),
                ...(resolvedCurr ? { currency: resolvedCurr } : {}),
                ...(resolvedTheme ? { theme: resolvedTheme } : {}),
              };
            }
            return {
              functionResponse: {
                id: fc.id,
                name: fc.name,
                response: {
                  updated: Boolean(resolvedLang || resolvedCurr || resolvedTheme),
                  language: resolvedLang || siteLang,
                  currency: resolvedCurr || siteCurrency,
                  theme: resolvedTheme || siteTheme,
                },
              },
            };
          }

          return {
            functionResponse: {
              id: fc.id,
              name: fc.name || 'unknown',
              response: { error: 'Unknown function' },
            },
          };
        });

        currentContents = [
          ...currentContents,
          modelContent,
          { role: 'user', parts: responseParts },
        ];

        finalResponse = await generateResilientContent(ai, {
          contents: currentContents,
          systemInstruction,
          tools,
          preferFunctionsFirst: isStoreOrGameOrPlayQuery,
        });
      }

      const chunks =
        finalResponse.candidates?.[0]?.groundingMetadata?.groundingChunks;
      if (Array.isArray(chunks)) {
        const seen = new Set<string>();
        for (const chunk of chunks) {
          const web = (chunk as { web?: { uri?: string; title?: string } }).web;
          if (web?.uri && !seen.has(web.uri)) {
            seen.add(web.uri);
            groundingSources.push({
              title: web.title || web.uri,
              url: web.uri,
            });
          }
        }
      }

      const replyText =
        finalResponse.text?.trim() ||
        (siteLang === 'ar'
          ? 'أنا هنا لمساعدتك في استكشاف المتجر، لعب صراحة أو جرأة معك، أو الإجابة على أي سؤال!'
          : 'I am here to help you explore OmniMarket Global, play Truth or Dare, or answer any question!');

      // Post-response enrichment & strict price verification
      const normReply = normalizeText(replyText);

      // Ensure explicit store color/theme change requests ALWAYS apply live even if model skipped tool invocation
      const currentLocaleAction = localeAction as LocaleAction | null;
      if (!currentLocaleAction?.theme) {
        const inferredTheme = detectExplicitThemeRequest(
          normLatestUser,
          normReply,
          siteTheme,
        );
        if (inferredTheme) {
          localeAction = {
            ...(currentLocaleAction || {}),
            theme: inferredTheme,
          };
        }
      }

      // 1) If user explicitly asked for cheapest or most expensive, ALWAYS ensure exact price-ranked winner is returned first
      if (userSortIntent !== 'relevance' && safeCatalog.length > 0) {
        const authoritative = searchCatalogItems(safeCatalog, {
          query: latestUserText,
          sortBy: userSortIntent,
          limit: wantsMultipleItems ? 3 : 1,
        });
        if (authoritative.length > 0) {
          matchedProductsMap.clear();
          for (const item of authoritative) {
            matchedProductsMap.set(item.id, item);
          }
        }
      } else {
        // 2) Extract any catalog items explicitly mentioned by [id] or exact title in the bot's reply
        for (const item of safeCatalog) {
          if (matchedProductsMap.size >= 4) break;
          const idToken = item.id.toLowerCase();
          const arNorm = normalizeText(item.titleAr);
          const enNorm = normalizeText(item.titleEn);
          const coverArNorm = normalizeText(item.coverTitleAr || '');
          const coverEnNorm = normalizeText(item.coverTitleEn || '');
          if (
            replyText.toLowerCase().includes(`[${idToken}]`) ||
            new RegExp(`\\b${idToken.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(replyText) ||
            (arNorm.length >= 12 && normReply.includes(arNorm)) ||
            (enNorm.length >= 12 && normReply.includes(enNorm)) ||
            (coverArNorm.length >= 4 && normReply.includes(coverArNorm)) ||
            (coverEnNorm.length >= 4 && normReply.includes(coverEnNorm))
          ) {
            matchedProductsMap.set(item.id, item);
          }
        }

        // 3) If still empty and user explicitly named product nouns (not riddles/games), resolve deterministically
        if (matchedProductsMap.size === 0 && safeCatalog.length > 0) {
          const isGameOrRiddle =
            /(?:^|\s)(لغز|لغزا|حزوره|حزورة|riddle|puzzle|صراحه|جراه|truth|dare)(?:\s|$)/.test(
              normLatestUser,
            );
          const hasProductNoun =
            /(?:^|\s)(عطر|عطور|perfume|fragrance|ساعه|ساعات|watch|نظاره|نظارات|glasses|منتج|منتجات|product|products|سلعه|بضاعه|متجر|متجري|store|noon|نون|aliexpress|banggood|كم سعر|بكم|لعبه|العاب|شريط|قرص|اقراص|كاسيط|بلايستيشن|ps4|ps5|xbox|game|games|disc|playstation|متوفر|متوفره|موجود|موجوده)(?:\s|$)/.test(
              normLatestUser,
            );

          if (!isGameOrRiddle && hasProductNoun) {
            const saidUnavailable =
              /(?:غير متوفر|غير موجود|لا يوجد|ليست متوفره|غير متاح|not available|don t have|do not have|not in stock|not currently|unavailable)/.test(
                normReply,
              );
            if (!saidUnavailable) {
              const fallbackMatches = searchCatalogItems(safeCatalog, {
                query: latestUserText,
                sortBy: 'relevance',
                limit: 3,
              });
              for (const item of fallbackMatches) {
                matchedProductsMap.set(item.id, item);
              }
            }
          }
        }
      }

      const cleanReply = replyText
        .replace(/\[(prod|frag|noon)-[a-z0-9-]+\]\s*/gi, '')
        .replace(/\b(searchStoreCatalog|navigateStoreView|setStorePreferences)\s*\([^)]*\)/g, '')
        .replace(/```json[\s\S]*?```/gi, '')
        .replace(/\{\s*"(?:action|tool|name|products|productIds)"[\s\S]*$/g, '')
        .replace(/\n{3,}/g, '\n\n')
        .trim();

      res.json({
        reply: cleanReply || replyText,
        matchedProductIds: Array.from(matchedProductsMap.keys()),
        navigationAction,
        localeAction,
        sources: groundingSources.slice(0, 4),
      });
    } catch (error: unknown) {
      const parsed = parseGeminiApiError(error);
      const trace = (error as { _attemptTrace?: string[] })?._attemptTrace;
      console.error('[robot/chat] error:', parsed, trace);
      res.status(parsed.status).json({
        code: parsed.code,
        error: parsed.message,
      });
    }
  });

  app.post('/api/robot/truth-or-dare', async (req: Request, res: Response) => {
    try {
      const ai = getAiClient();
      const {
        mode = 'player-dare',
        siteLang = 'ar',
        siteCurrency = 'DZD',
        voiceLang = 'auto',
        userRequest = '',
        challengeText = '',
        history = [],
        sampleProducts = [],
        gameCatalog = [],
      } = req.body as {
        mode?:
          | 'player-truth'
          | 'player-dare'
          | 'evaluate-player'
          | 'bot-dare'
          | 'bot-truth';
        siteLang?: string;
        siteCurrency?: string;
        voiceLang?: string;
        userRequest?: string;
        challengeText?: string;
        history?: string[];
        sampleProducts?: Array<{ title: string; price: string }>;
        gameCatalog?: Array<{
          id: string;
          title: string;
          section: string;
          priceFormatted: string;
          priceUsd?: string;
          hints?: string;
        }>;
      };

      const targetLang =
        voiceLang && voiceLang !== 'auto' ? voiceLang : siteLang;
      const avoidList = Array.isArray(history)
        ? history.slice(-8).join(' | ')
        : '';
      const productSnippet = Array.isArray(sampleProducts)
        ? sampleProducts
            .slice(0, 4)
            .map((p) => `${p.title} (${p.price})`)
            .join(', ')
        : '';
      const safeGameCatalog = Array.isArray(gameCatalog)
        ? gameCatalog
            .filter((g) => g && typeof g.id === 'string' && typeof g.title === 'string')
            .slice(0, 30)
        : [];

      if (mode === 'player-truth' || mode === 'player-dare') {
        const isDare = mode === 'player-dare';
        const prompt = isDare
          ? `Generate ONE creative, fun, safe, non-repetitive DARE challenge (تحدي جرأة مرح) for a player playing "Truth or Dare" against OmniBot the AI Robot on an e-commerce store.
Language to respond in: "${targetLang}" (${targetLang === 'ar' ? 'Arabic' : targetLang === 'en' ? 'English' : targetLang}).
Store context you may playfully reference (optional): ${productSnippet || 'smart gadgets, perfumes, watches, gaming gear'}.
Do NOT repeat these previous challenges: ${avoidList || 'none'}.
Return JSON with:
- "challenge": the dare challenge prompt (2-3 lively sentences, energetic & fun).
- "tip": a short humorous encouraging hint (1 sentence).
- "mood": short 1-2 word playful emoji mood like "🔥 جريء" or "⚡ Dare Time".`
          : `Generate ONE engaging, thoughtful, or hilarious TRUTH question (سؤال صراحة ممتع) for a player playing "Truth or Dare" against OmniBot the AI Robot.
Language to respond in: "${targetLang}" (${targetLang === 'ar' ? 'Arabic' : targetLang === 'en' ? 'English' : targetLang}).
Do NOT repeat these previous questions: ${avoidList || 'none'}.
Return JSON with:
- "challenge": the truth question (1-2 clear sentences).
- "tip": a short witty comment teasing the player (1 sentence).
- "mood": short 1-2 word emoji mood like "🕵️ صراحة" or "💎 Truth Mode".`;

        const response = await generateResilientContent(ai, {
          contents: prompt,
          systemInstruction:
            'You are OmniBot, an energetic, witty, family-friendly Truth or Dare AI opponent.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              challenge: { type: Type.STRING },
              tip: { type: Type.STRING },
              mood: { type: Type.STRING },
            },
            required: ['challenge', 'tip', 'mood'],
          },
          preferLite: true,
        });

        const rawJson = (response.text || '{}').trim();
        const parsed = JSON.parse(rawJson) as {
          challenge?: string;
          tip?: string;
          mood?: string;
        };

        res.json({
          challenge: parsed.challenge || '',
          tip: parsed.tip || '',
          mood: parsed.mood || (isDare ? '🔥' : '🕵️'),
        });
        return;
      }

      if (mode === 'evaluate-player') {
        const prompt = `The player was given this Truth or Dare challenge:
"${challengeText}"
And the player responded / completed it with:
"${userRequest}"

Respond as OmniBot, their playful Truth-or-Dare opponent in language "${targetLang}".
Give a lively, funny, celebratory 2-3 sentence reaction acknowledging specifically what they wrote or did, and challenge them for the next turn!`;

        const response = await generateResilientContent(ai, {
          contents: prompt,
          systemInstruction:
            'You are OmniBot, an expressive, playful AI Truth-or-Dare host.',
          preferLite: true,
        });

        res.json({
          reply: response.text?.trim() || '',
        });
        return;
      }

      if (mode === 'bot-dare' || mode === 'bot-truth') {
        const isBotDare = mode === 'bot-dare';
        const gameCatalogText = safeGameCatalog
          .map(
            (g) =>
              `- ID: "${g.id}" | Game/Product: "${g.title}" (${g.section}) | Price: ${g.priceFormatted}${g.priceUsd ? ` / ${g.priceUsd}` : ''}${g.hints ? ` | Characters & Dialect Aliases: ${g.hints}` : ''}`,
          )
          .join('\n');

        const prompt = `Visitor message to OmniBot (Games Arena Robot):
"${userRequest}"

Store's Live Video Game & Console Catalog (Currency: ${siteCurrency}):
${gameCatalogText || '(No video games currently in catalog)'}

Instructions:
1. GAME AVAILABILITY & PRICE CHECK: If the visitor asks whether a specific video game, character, or console exists in the store, OR mentions any game title / character / dialect nickname (e.g., Kratos, GTA, FIFA, God of War, Red Dead, PS5, PS4, Xbox):
   - Check the catalog above carefully (matching title, cover details, character inside that game, or dialect/language alias).
   - If IT IS AVAILABLE in the catalog: Clearly answer YES, name the exact game and its platform (PS4 / PS5 / Xbox), state its EXACT price (${siteCurrency} / priceFormatted), and put ONLY the exact matching item ID(s) into "matchedProductIds". NEVER put bracketed IDs like [prod-99] in "reply".
   - If IT IS NOT AVAILABLE in the catalog: Clearly answer NO — inform them honestly that this game is NOT currently available in the store — and set "matchedProductIds" to [].
2. ${
          isBotDare
            ? `If the message is a Dare/creative command instead (singing, rap, jokes, dialects, stories, pitches): Enthusiastically accept and perform it creatively, and keep "matchedProductIds" as [] unless a store game matches! Store context: ${productSnippet || 'gaming discs, consoles, smart gadgets'}.`
            : `If the message is a general Truth question (unrelated to checking a game): Answer with a clever, candid, entertaining response (2-4 sentences) and keep "matchedProductIds" as [].`
        }
3. Respond naturally in the same language/dialect as the visitor if clearly written, otherwise in language "${targetLang}".`;

        const response = await generateResilientContent(ai, {
          contents: prompt,
          systemInstruction:
            'You are OmniBot, the AI Games Robot! You understand every video game, character, language, and regional dialect in the store catalog, accurately tell visitors if a game is in stock with its exact price, and play creative Truth or Dare. Return strictly valid JSON.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: { type: Type.STRING },
              matchedProductIds: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ['reply', 'matchedProductIds'],
          },
          preferLite: true,
        });

        const parsed = JSON.parse(
          (response.text || '{"reply":"","matchedProductIds":[]}').trim(),
        ) as {
          reply?: string;
          matchedProductIds?: string[];
        };

        const validGameIds = new Set(safeGameCatalog.map((g) => g.id));
        const matchedProductIds = Array.isArray(parsed.matchedProductIds)
          ? parsed.matchedProductIds
              .map((id) => String(id || '').trim())
              .filter((id) => validGameIds.has(id))
              .slice(0, 6)
          : [];

        res.json({
          reply: (parsed.reply || '').replace(/\[(prod|frag|noon)-[a-z0-9-]+\]\s*/gi, '').trim(),
          matchedProductIds,
        });
        return;
      }

      res.status(400).json({ error: 'Invalid Truth-or-Dare mode.' });
    } catch (error: unknown) {
      const parsed = parseGeminiApiError(error);
      const trace = (error as { _attemptTrace?: string[] })?._attemptTrace;
      console.error('[robot/truth-or-dare] error:', parsed, trace);
      res.status(parsed.status).json({
        code: parsed.code,
        error: parsed.message,
      });
    }
  });

  app.post('/api/robot/tts', async (req: Request, res: Response) => {
    try {
      const ai = getAiClient('v1beta');
      const { text = '', langCode = 'auto', siteLang = 'ar' } = req.body as {
        text?: string;
        langCode?: string;
        siteLang?: string;
      };

      const cleanText = sanitizeTextForSpeech(text);
      if (!cleanText) {
        res.status(400).json({ error: 'Text for speech synthesis is empty.' });
        return;
      }

      const styleDesc =
        langCode && langCode !== 'auto'
          ? VOICE_LANGUAGE_NAMES[langCode] || `Natural, fluent speech in language ${langCode}`
          : detectScriptStyleForTts(cleanText, siteLang);

      const textToSpeak = cleanText;
      const ttsCandidates = [
        {
          model: 'gemini-3.8-flash-lite-tts',
          parts: [{ text: textToSpeak, speechMetadata: { style: styleDesc } }],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
          },
        },
        {
          model: 'gemini-3.8-flash-lite-tts',
          parts: [{ text: textToSpeak }],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
          },
        },
        {
          model: 'gemini-3.8-flash-tts',
          parts: [{ text: textToSpeak }],
          config: { responseModalities: ['AUDIO'] },
        },
      ];

      let response: Awaited<ReturnType<typeof ai.models.generateContent>> | undefined;
      let lastTtsErr: unknown;
      for (const candidate of ttsCandidates) {
        try {
          response = await ai.models.generateContent({
            model: candidate.model,
            contents: [{ role: 'user', parts: candidate.parts }],
            config: candidate.config,
          });
          break;
        } catch (err) {
          lastTtsErr = err;
          await new Promise((r) => setTimeout(r, 250));
        }
      }
      if (!response) {
        throw lastTtsErr;
      }

      const base64Audio =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

      if (!base64Audio) {
        res
          .status(502)
          .json({ error: 'Audio synthesis did not return audio data.' });
        return;
      }

      res.json({
        audioBase64: base64Audio,
        mimeType: 'audio/wav',
      });
    } catch (error: unknown) {
      const parsed = parseGeminiApiError(error);
      console.error('[robot/tts] error:', parsed);
      res.status(parsed.status).json({
        code: parsed.code,
        error: parsed.message,
      });
    }
  });

  app.post('/api/translate', async (req: Request, res: Response) => {
    try {
      const ai = getAiClient();
      const {
        targetLang = 'en',
        targetLangName = 'English',
        items = [],
      } = req.body as {
        targetLang?: string;
        targetLangName?: string;
        items?: Array<{
          id: string;
          title: string;
          categoryLabel: string;
          description: string;
        }>;
      };

      const safeItems = Array.isArray(items) ? items.slice(0, 30) : [];
      if (safeItems.length === 0 || !targetLang) {
        res.json({ translations: [] });
        return;
      }

      const prompt = `Translate the following e-commerce product items accurately and naturally into ${targetLangName} (language code: "${targetLang}"). Keep brand names (like Sony PlayStation 4, Lenovo, Dyson, Samsung, Apple, Xiaomi) clear and natural. Keep each id identical.

Items JSON:
${JSON.stringify(safeItems)}`;

      const response = await generateResilientContent(ai, {
        contents: prompt,
        systemInstruction:
          'You are a precise e-commerce localization translator. Return strictly valid JSON matching the requested schema.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            translations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  categoryLabel: { type: Type.STRING },
                  description: { type: Type.STRING },
                },
                required: ['id', 'title', 'categoryLabel', 'description'],
              },
            },
          },
          required: ['translations'],
        },
        preferLite: true,
      });

      const parsed = JSON.parse((response.text || '{"translations":[]}').trim()) as {
        translations?: Array<{
          id: string;
          title: string;
          categoryLabel: string;
          description: string;
        }>;
      };

      res.json({
        translations: Array.isArray(parsed.translations) ? parsed.translations : [],
      });
    } catch (error: unknown) {
      const parsed = parseGeminiApiError(error);
      console.error('[api/translate] error:', parsed);
      res.status(parsed.status).json({
        translations: [],
        error: parsed.message,
      });
    }
  });

  interface GameCoverOcrRecord {
    id: string;
    imageUrl: string;
    detectedTitleEn: string;
    detectedTitleAr: string;
    printedText: string;
    characters: string[];
    dialectAliases: string[];
    multilingualAliases: string[];
  }

  const gameCoverOcrCache = new Map<string, GameCoverOcrRecord>();

  app.post('/api/products/read-game-covers', async (req: Request, res: Response) => {
    try {
      const { items = [] } = req.body as {
        items?: Array<{ id: string; imageUrl: string; title?: string }>;
      };

      const safeItems = Array.isArray(items)
        ? items
            .filter(
              (it) =>
                it &&
                typeof it.id === 'string' &&
                typeof it.imageUrl === 'string' &&
                /^https?:\/\//i.test(it.imageUrl.trim()),
            )
            .slice(0, 8)
        : [];

      if (safeItems.length === 0) {
        res.json({ covers: [] });
        return;
      }

      const cachedResults: GameCoverOcrRecord[] = [];
      const pendingItems: Array<{ id: string; imageUrl: string; title?: string }> = [];

      for (const item of safeItems) {
        const cacheKey = `${item.id}::${item.imageUrl.trim()}`;
        const hit = gameCoverOcrCache.get(cacheKey);
        if (hit) {
          cachedResults.push(hit);
        } else {
          pendingItems.push({ ...item, imageUrl: item.imageUrl.trim() });
        }
      }

      if (pendingItems.length === 0) {
        res.json({ covers: cachedResults });
        return;
      }

      const fetchedImages = await Promise.all(
        pendingItems.map(async (item) => {
          try {
            const imgRes = await fetch(item.imageUrl, {
              headers: {
                'User-Agent':
                  'Mozilla/5.0 (compatible; OmniMarketBot/1.0)',
                Accept: 'image/*',
              },
              signal: AbortSignal.timeout(6000),
            });
            if (!imgRes.ok) return null;
            const rawMime = (imgRes.headers.get('content-type') || 'image/jpeg')
              .split(';')[0]
              .trim()
              .toLowerCase();
            if (!rawMime.startsWith('image/')) return null;
            const buf = Buffer.from(await imgRes.arrayBuffer());
            if (buf.byteLength === 0 || buf.byteLength > 6 * 1024 * 1024) return null;
            return {
              item,
              mimeType: rawMime,
              base64: buf.toString('base64'),
            };
          } catch {
            return null;
          }
        }),
      );

      const validImages = fetchedImages.filter(
        (entry): entry is { item: { id: string; imageUrl: string; title?: string }; mimeType: string; base64: string } =>
          entry !== null,
      );

      if (validImages.length === 0) {
        res.json({ covers: cachedResults });
        return;
      }

      const ai = getAiClient();
      const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [
        {
          text: `Inspect each video game cover / console bundle image below.
For EVERY item ID:
1. "printedText": Transcribe ALL text visible on the cover, logo, platform banner (PS5/PS4/Xbox/Switch), publisher, and edition.
2. "detectedTitleEn" & "detectedTitleAr": Exact game or bundle name in English and Arabic.
3. "characters": 10-18 main heroes, playable characters, villains, companions, or stars in THAT exact game in BOTH English and Arabic/phonetic spellings (e.g., Kratos, كراتوس, Atreus, أتريوس, Trevor, تريفور, Arthur Morgan, آرثر مورغان, Messi, ميسي, Spider-Man, Leon Kennedy, Ghost, Ellie, Joel, etc.).
4. "dialectAliases": 10-16 regional Arabic dialect / Darija / Egyptian / Gulf / Arabizi nicknames for THAT game (e.g., قراند, ڨراند, قيتا, حرامي السيارات, كورة, فوت, الراجل القرع, لعبة الفاس).
5. "multilingualAliases": 12-20 translations & common spellings across major world languages (EN, AR, FR, ES, DE, TR, RU, JA, ZH).
Keep every "id" identical to the requested Product ID.`,
        },
      ];

      for (const entry of validImages) {
        parts.push({
          text: `ID: "${entry.item.id}"${entry.item.title ? ` (${entry.item.title})` : ''}`,
        });
        parts.push({
          inlineData: {
            mimeType: entry.mimeType,
            data: entry.base64,
          },
        });
      }

      const response = await generateResilientContent(ai, {
        contents: [{ role: 'user', parts }],
        systemInstruction:
          'You are a fast, high-precision game cover OCR, character lore, and multilingual dialect catalog indexer. Return strictly valid JSON.',
        responseMimeType: 'application/json',
        preferLite: true,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            covers: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  detectedTitleEn: { type: Type.STRING },
                  detectedTitleAr: { type: Type.STRING },
                  printedText: { type: Type.STRING },
                  characters: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  dialectAliases: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  multilingualAliases: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                },
                required: [
                  'id',
                  'detectedTitleEn',
                  'detectedTitleAr',
                  'printedText',
                  'characters',
                  'dialectAliases',
                  'multilingualAliases',
                ],
              },
            },
          },
          required: ['covers'],
        },
      });

      const parsed = JSON.parse((response.text || '{"covers":[]}').trim()) as {
        covers?: Array<{
          id?: string;
          detectedTitleEn?: string;
          detectedTitleAr?: string;
          printedText?: string;
          characters?: string[];
          dialectAliases?: string[];
          multilingualAliases?: string[];
        }>;
      };

      const itemById = new Map(validImages.map((v) => [v.item.id, v.item.imageUrl]));
      const newlyParsed: GameCoverOcrRecord[] = [];

      if (Array.isArray(parsed.covers)) {
        for (const row of parsed.covers) {
          if (!row || typeof row.id !== 'string') continue;
          const imageUrl = itemById.get(row.id);
          if (!imageUrl) continue;
          const cleanList = (arr: unknown, max: number) =>
            Array.isArray(arr)
              ? arr
                  .map((s) => String(s || '').trim())
                  .filter(Boolean)
                  .slice(0, max)
              : [];
          const record: GameCoverOcrRecord = {
            id: row.id,
            imageUrl,
            detectedTitleEn: String(row.detectedTitleEn || '').trim(),
            detectedTitleAr: String(row.detectedTitleAr || '').trim(),
            printedText: String(row.printedText || '').trim(),
            characters: cleanList(row.characters, 24),
            dialectAliases: cleanList(row.dialectAliases, 24),
            multilingualAliases: cleanList(row.multilingualAliases, 28),
          };
          gameCoverOcrCache.set(`${record.id}::${imageUrl}`, record);
          newlyParsed.push(record);
        }
      }

      res.json({ covers: [...cachedResults, ...newlyParsed] });
    } catch (error: unknown) {
      const parsed = parseGeminiApiError(error);
      console.error('[api/products/read-game-covers] error:', parsed);
      res.status(parsed.status).json({
        covers: [],
        error: parsed.message,
      });
    }
  });

  const searchQueryResolveCache = new Map<
    string,
    { matchedIds: string[]; normalizedTerms: string[] }
  >();

  app.post('/api/search/resolve-query', async (req: Request, res: Response) => {
    try {
      const { query = '', catalog = [] } = req.body as {
        query?: string;
        catalog?: Array<{ id: string; title: string; hints?: string }>;
      };

      const cleanQuery = String(query || '').trim();
      const safeCatalog = Array.isArray(catalog)
        ? catalog
            .filter((it) => it && typeof it.id === 'string' && typeof it.title === 'string')
            .slice(0, 120)
        : [];

      if (cleanQuery.length < 2 || safeCatalog.length === 0) {
        res.json({ matchedIds: [], normalizedTerms: [] });
        return;
      }

      const catalogDigest = safeCatalog.map((c) => `${c.id}:${c.title}`).join('|');
      const cacheKey = `${cleanQuery.toLowerCase()}::${catalogDigest.slice(0, 300)}`;
      const cached = searchQueryResolveCache.get(cacheKey);
      if (cached) {
        res.json(cached);
        return;
      }

      const ai = getAiClient();
      const catalogLines = safeCatalog
        .map(
          (item) =>
            `${item.id} | ${item.title}${item.hints ? ` | ${item.hints.slice(0, 180)}` : ''}`,
        )
        .join('\n');

      const prompt = `Shopper query: "${cleanQuery}"

Catalog (ID | Title | Hints):
${catalogLines}

Instructions:
1. Understand the query across ANY language (Arabic, English, French, Spanish, Turkish, Japanese, etc.), ANY regional Arabic dialect / Darija / Arabizi ("قيتا", "ڨراند", "تاع الكورة", "الراجل القرع", "ta3 lharb"), AND any video game character name, hero, villain, or footballer.
2. PRECISION RULE: If the shopper is asking for a specific game title, character inside a game, or specific product, return ONLY the exact matching product ID(s) for THAT specific game/product alone. NEVER include unrelated games, generic consoles, controllers, or accessories unless the shopper asked for a broad category (like "ألعاب ps5" or "ساعات").
3. Return "matchedIds" ordered strictly from exact best match first (usually 1 ID for a specific game or character), and 1-3 short "normalizedTerms" representing the canonical game/product name.`;

      const response = await generateResilientContent(ai, {
        contents: prompt,
        systemInstruction:
          'You are a high-precision, ultra-fast multilingual & dialect game/product search matcher. Return only exact matching IDs in strict JSON.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            matchedIds: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            normalizedTerms: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ['matchedIds', 'normalizedTerms'],
        },
        preferLite: true,
      });

      const parsed = JSON.parse(
        (response.text || '{"matchedIds":[],"normalizedTerms":[]}').trim(),
      ) as {
        matchedIds?: string[];
        normalizedTerms?: string[];
      };

      const validIds = new Set(safeCatalog.map((c) => c.id));
      const matchedIds = Array.isArray(parsed.matchedIds)
        ? parsed.matchedIds
            .map((id) => String(id || '').trim())
            .filter((id) => validIds.has(id))
            .slice(0, 8)
        : [];
      const normalizedTerms = Array.isArray(parsed.normalizedTerms)
        ? parsed.normalizedTerms
            .map((t) => String(t || '').trim())
            .filter(Boolean)
            .slice(0, 5)
        : [];

      const payload = { matchedIds, normalizedTerms };
      if (searchQueryResolveCache.size >= 200) {
        const firstKey = searchQueryResolveCache.keys().next().value;
        if (firstKey) searchQueryResolveCache.delete(firstKey);
      }
      searchQueryResolveCache.set(cacheKey, payload);
      res.json(payload);
    } catch (error: unknown) {
      const parsed = parseGeminiApiError(error);
      console.error('[api/search/resolve-query] error:', parsed);
      res.status(parsed.status).json({
        matchedIds: [],
        normalizedTerms: [],
        error: parsed.message,
      });
    }
  });

  const ALLOWED_IMAGE_CDN_SUFFIXES = [
    'nooncdn.com',
    'aliexpress-media.com',
    'alicdn.com',
    'staticbg.com',
    'kwcdn.com',
  ];

  const IMAGE_PROXY_CACHE = new Map<
    string,
    { mime: string; buf: Buffer; ts: number }
  >();
  const IMAGE_PROXY_TTL_MS = 30 * 60 * 1000;
  const IMAGE_PROXY_MAX_ENTRIES = 200;

  app.get('/api/image-proxy', async (req: Request, res: Response) => {
    const rawUrl = typeof req.query.url === 'string' ? req.query.url.trim() : '';
    if (!rawUrl || rawUrl.length > 2048) {
      res.status(400).end();
      return;
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(rawUrl);
    } catch {
      res.status(400).end();
      return;
    }

    if (parsedUrl.protocol !== 'https:') {
      res.status(400).end();
      return;
    }

    const hostname = parsedUrl.hostname.toLowerCase();
    const isAllowedHost = ALLOWED_IMAGE_CDN_SUFFIXES.some(
      (suffix) => hostname === suffix || hostname.endsWith(`.${suffix}`),
    );
    if (!isAllowedHost) {
      res.status(403).end();
      return;
    }

    const cacheKey = parsedUrl.toString();
    const cached = IMAGE_PROXY_CACHE.get(cacheKey);
    if (cached && Date.now() - cached.ts < IMAGE_PROXY_TTL_MS) {
      IMAGE_PROXY_CACHE.delete(cacheKey);
      IMAGE_PROXY_CACHE.set(cacheKey, cached);
      res.setHeader('Content-Type', cached.mime);
      res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
      res.status(200).send(cached.buf);
      return;
    }

    try {
      const upstream = await fetch(cacheKey, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36',
          Accept: 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9,ar;q=0.8',
        },
        redirect: 'follow',
        signal: AbortSignal.timeout(8000),
      });

      if (!upstream.ok) {
        res.status(upstream.status).end();
        return;
      }

      const finalHost = new URL(upstream.url).hostname.toLowerCase();
      const isFinalAllowed = ALLOWED_IMAGE_CDN_SUFFIXES.some(
        (suffix) => finalHost === suffix || finalHost.endsWith(`.${suffix}`),
      );
      if (!isFinalAllowed) {
        res.status(403).end();
        return;
      }

      const rawMime = (upstream.headers.get('content-type') || 'image/jpeg')
        .split(';')[0]
        .trim()
        .toLowerCase();
      if (!rawMime.startsWith('image/')) {
        res.status(415).end();
        return;
      }

      const buf = Buffer.from(await upstream.arrayBuffer());
      if (buf.byteLength === 0 || buf.byteLength > 10 * 1024 * 1024) {
        res.status(502).end();
        return;
      }

      if (IMAGE_PROXY_CACHE.size >= IMAGE_PROXY_MAX_ENTRIES) {
        const oldestKey = IMAGE_PROXY_CACHE.keys().next().value;
        if (oldestKey) IMAGE_PROXY_CACHE.delete(oldestKey);
      }
      IMAGE_PROXY_CACHE.set(cacheKey, { mime: rawMime, buf, ts: Date.now() });

      res.setHeader('Content-Type', rawMime);
      res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
      res.status(200).send(buf);
    } catch {
      res.status(504).end();
    }
  });

  app.get('/ads.txt', (_req: Request, res: Response) => {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.status(200).send('google.com, pub-4809720057174911, DIRECT, f08c47fec0942fa0\n');
  });

  if (!IS_PROD) {
    const publicDir = path.resolve(__dirname, 'public');
    app.use('/assets', express.static(path.join(publicDir, 'assets'), { maxAge: '1d' }));
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const publicDir = path.resolve(__dirname, 'public');
    app.use(
      '/assets',
      express.static(path.join(distDir, 'assets'), { maxAge: '365d', immutable: true }),
    );
    app.use(express.static(distDir, { maxAge: '1h' }));
    app.use(express.static(publicDir, { maxAge: '1d' }));
    app.get('/assets/*', (_req: Request, res: Response) => {
      res.status(404).end();
    });
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`OmniMarket server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
