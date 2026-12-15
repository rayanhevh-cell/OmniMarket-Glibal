import type {
  FragranceItem,
  NoonDealPortal,
  NoonProductItem,
} from './noonShowcase';
import type {
  LocalDepartmentConfig,
  Product,
  ProductOrigin,
  ProductSection,
} from './products';

import {
  AED_PER_USD,
  COUNTRY_TO_CURRENCY,
  COUNTRY_TO_LANG,
  countryCodeToFlag,
  DA_PER_USD,
  formatAmountInCurrency,
  formatExchangeRateSummary,
  getCountryDisplayName,
  getCurrencyRatePerUsd,
  getPreferredSectionOrderForRegion,
  getRegionZone,
  getRuntimeFxRates,
  HISTORICAL_DA_PER_USD,
  LANGUAGE_MAP,
  CURRENCY_MAP,
  TIMEZONE_TO_COUNTRY,
  formatUsdInCurrency,
  getCurrencyOption,
  getLanguageOption,
  isArabicLang,
  isRtlLang,
  refreshLiveExchangeRates,
  tUi,
  WORLD_CURRENCIES,
  WORLD_LANGUAGES,
  type MainStoreSectionId,
  type RegionZone,
} from './worldLocales';

export type StoreLang = string;
export type StoreCurrency = string;

export {
  AED_PER_USD,
  countryCodeToFlag,
  DA_PER_USD,
  formatAmountInCurrency,
  formatExchangeRateSummary,
  formatUsdInCurrency,
  getCountryDisplayName,
  getCurrencyOption,
  getCurrencyRatePerUsd,
  getLanguageOption,
  getPreferredSectionOrderForRegion,
  getRegionZone,
  getRuntimeFxRates,
  HISTORICAL_DA_PER_USD,
  isArabicLang,
  isRtlLang,
  refreshLiveExchangeRates,
  tUi,
  WORLD_CURRENCIES,
  WORLD_LANGUAGES,
  type MainStoreSectionId,
  type RegionZone,
};

export interface TranslatedProductCopy {
  title?: string;
  categoryLabel?: string;
  description?: string;
}

export function parseSecondaryPriceMeta(
  secondaryPrice?: string,
): { currency: 'EUR' | 'USD'; amount: number } | null {
  if (!secondaryPrice) return null;
  const match = secondaryPrice.replace(/,/g, '').match(/([0-9]+(?:\.[0-9]+)?)/);
  if (!match) return null;
  const val = parseFloat(match[1]);
  if (!Number.isFinite(val) || val <= 0) return null;
  if (secondaryPrice.includes('€') || /EUR/i.test(secondaryPrice)) {
    return { currency: 'EUR', amount: val };
  }
  return { currency: 'USD', amount: val };
}

export function getProductSourceCurrency(product: Product): string {
  const sec = parseSecondaryPriceMeta(product.secondaryPrice);
  if (sec) return sec.currency;
  if (product.origin === 'local') return 'DZD';
  return 'USD';
}

export function parseSecondaryUsd(
  secondaryPrice?: string,
  overrideRates?: Record<string, number>,
): number | null {
  const meta = parseSecondaryPriceMeta(secondaryPrice);
  if (!meta) return null;
  if (meta.currency === 'EUR') {
    const eurPerUsd = getCurrencyRatePerUsd('EUR', overrideRates);
    return meta.amount / (eurPerUsd > 0 ? eurPerUsd : 0.9269);
  }
  return meta.amount;
}

export function getProductUsdAmount(
  product: Product,
  overrideRates?: Record<string, number>,
): number {
  const exact = parseSecondaryUsd(product.secondaryPrice, overrideRates);
  if (exact !== null) return exact;
  if (!product.priceDa || product.priceDa <= 0) return 0;
  if (product.origin === 'local') {
    const liveDzd = getCurrencyRatePerUsd('DZD', overrideRates);
    return product.priceDa / (liveDzd > 0 ? liveDzd : DA_PER_USD);
  }
  return product.priceDa / HISTORICAL_DA_PER_USD;
}

export function getProductNativePriceInCurrency(
  product: Product,
  currencyCode: string,
  overrideRates?: Record<string, number>,
): number {
  if (!product.priceDa || product.priceDa <= 0) return 0;
  const upper = String(currencyCode || 'DZD').toUpperCase();
  if (product.origin === 'local' && upper === 'DZD') {
    return product.priceDa;
  }
  const sec = parseSecondaryPriceMeta(product.secondaryPrice);
  if (sec) {
    if (sec.currency === upper) {
      return sec.amount;
    }
    const sourceRate = getCurrencyRatePerUsd(sec.currency, overrideRates);
    const targetRate = getCurrencyRatePerUsd(upper, overrideRates);
    return sec.amount * (targetRate / (sourceRate > 0 ? sourceRate : 1));
  }
  const usd = getProductUsdAmount(product, overrideRates);
  return usd * getCurrencyRatePerUsd(upper, overrideRates);
}

export function formatUsd(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) return '$0.00';
  return `$${new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)}`;
}

export function formatProductPrimaryPrice(
  product: Product,
  lang: StoreLang,
  currency?: StoreCurrency,
  overrideRates?: Record<string, number>,
): string {
  const activeCurrency = (
    currency || getLanguageOption(lang).defaultCurrency || 'DZD'
  ).toUpperCase();

  if (product.priceDa <= 0 && !parseSecondaryPriceMeta(product.secondaryPrice)) {
    if (product.affiliateUrl.toLowerCase().includes('temu')) {
      return isArabicLang(lang) ? 'السعر على صفحة Temu' : 'Check price on Temu';
    }
    return isArabicLang(lang) ? 'السعر على صفحة المنتج' : 'Price on product page';
  }

  const converted = getProductNativePriceInCurrency(product, activeCurrency, overrideRates);
  return formatAmountInCurrency(converted, activeCurrency);
}

export function formatUsdTotal(
  products: Product[],
  overrideRates?: Record<string, number>,
): string {
  const total = products.reduce(
    (sum, item) => sum + getProductUsdAmount(item, overrideRates),
    0,
  );
  return formatUsd(total);
}

export function formatProductsTotal(
  products: Product[],
  currency: StoreCurrency = 'USD',
  overrideRates?: Record<string, number>,
): string {
  const upper = currency.toUpperCase();
  const total = products.reduce(
    (sum, item) => sum + getProductNativePriceInCurrency(item, upper, overrideRates),
    0,
  );
  return formatAmountInCurrency(total, upper);
}

export function formatNoonPrice(
  label: string | undefined,
  lang: StoreLang,
  currency?: StoreCurrency,
  overrideRates?: Record<string, number>,
): string | undefined {
  if (!label) return undefined;
  const clean = parseFloat(label.replace(/[^0-9.]/g, ''));
  if (!Number.isFinite(clean) || clean <= 0) return label;

  const activeCurrency = (
    currency || (isArabicLang(lang) ? 'DZD' : 'USD')
  ).toUpperCase();

  if (activeCurrency === 'AED') {
    return `${clean.toFixed(2)} AED`;
  }
  const aedPerUsd = getCurrencyRatePerUsd('AED', overrideRates);
  const usd = clean / (aedPerUsd > 0 ? aedPerUsd : AED_PER_USD);
  return formatUsdInCurrency(usd, activeCurrency, overrideRates);
}

export function formatNoonDiscount(
  label: string | undefined,
  lang: StoreLang,
): string | undefined {
  if (!label) return undefined;
  if (isArabicLang(lang)) return label;
  const pct = label.match(/([0-9]+%)/);
  if (pct) return `${pct[1]} Off`;
  return label;
}

export function getLocalizedOriginLabel(origin: ProductOrigin, lang: StoreLang): string {
  return origin === 'local' ? tUi(lang, 'origin_local') : tUi(lang, 'origin_imported');
}

export function getLocalizedSectionLabel(
  section: ProductSection,
  lang: StoreLang,
): string {
  switch (section) {
    case 'latest':
      return tUi(lang, 'sec_latest');
    case 'featured':
      return tUi(lang, 'sec_featured');
    case 'more':
      return tUi(lang, 'sec_more');
    case 'womens-fashion':
      return tUi(lang, 'sec_womens_fashion');
    case 'extra':
      return tUi(lang, 'sec_extra');
    case 'mobile-phones':
      return tUi(lang, 'sec_mobile_phones');
    case 'workshop':
      return tUi(lang, 'sec_workshop');
    case 'gaming-pc':
      return tUi(lang, 'sec_gaming_pc');
    case 'ai':
      return tUi(lang, 'sec_ai');
    case 'play-games':
      return isArabicLang(lang) ? 'ألعاب PS4' : 'PS4 Games';
    case 'play-games-ps5':
      return isArabicLang(lang) ? 'ألعاب PS5' : 'PS5 Games';
    case 'local-fashion':
      return tUi(lang, 'sec_local_fashion');
    case 'local-home':
      return tUi(lang, 'sec_local_home');
    case 'local-crafts':
      return tUi(lang, 'sec_local_crafts');
    case 'local-daily':
      return tUi(lang, 'sec_local_daily');
  }
}

interface LocalizedProductCopy {
  title: string;
  categoryLabel: string;
  description: string;
}

const PRODUCT_EN: Record<string, LocalizedProductCopy> = {
  'prod-1': {
    title: 'Curated Signature Selection',
    categoryLabel: 'Exclusive Picks',
    description:
      'A practical, high-quality everyday essential selected for its modern design, competitive value, and direct ordering access.',
  },
  'prod-2': {
    title: 'Modern Casual Trousers',
    categoryLabel: 'Apparel & Trousers',
    description:
      'Comfort-fit trousers with a clean modern silhouette, crafted for everyday wear with great budget value.',
  },
  'prod-3': {
    title: 'Stylish Everyday Essential',
    categoryLabel: 'Daily Style',
    description:
      'A sleek, reliable pick with modern finishing and solid build quality from our newest imported arrivals.',
  },
  'prod-4': {
    title: 'Tailored Casual Pants',
    categoryLabel: 'Apparel & Trousers',
    description:
      'Relaxed-fit trousers designed for effortless daily pairing, backed by strong buyer ratings.',
  },
  'prod-5': {
    title: 'Featured Lifestyle Pick',
    categoryLabel: 'Featured Section',
    description:
      'Selected featured item offering practical daily performance and sleek design at a transparent price.',
  },
  'prod-6': {
    title: 'Trending Featured Selection',
    categoryLabel: 'Featured Section',
    description:
      'High-demand addition to our featured lineup combining contemporary styling with excellent value.',
  },
  'prod-7': {
    title: 'Smart Everyday Value Pick',
    categoryLabel: 'Featured Section',
    description:
      'An affordable, stylish selection from our latest featured offers, available for direct online ordering.',
  },
  'prod-8': {
    title: 'Featured Direct-Order Selection (63% Off)',
    categoryLabel: 'Featured Section',
    description:
      'Newly curated featured dual-watch & wallet gift set at a 63% discount ($19.23 down from $51.50 — save $32.27), ready for instant checkout via the official store link.',
  },
  'prod-9': {
    title: 'Premium Featured Addition',
    categoryLabel: 'Featured Section',
    description:
      'Newly added selection in our featured carousel, ready for immediate ordering via the direct store link.',
  },
  'prod-10': {
    title: 'Featured Modern Essential',
    categoryLabel: 'Featured Section',
    description:
      'Popular featured selection available for quick direct ordering through the official product listing.',
  },
  'prod-11': {
    title: 'Compact Featured Choice',
    categoryLabel: 'Featured Section',
    description:
      'Fresh featured pick selected for everyday utility and reliable value via direct link.',
  },
  'prod-12': {
    title: 'Deluxe Featured Selection',
    categoryLabel: 'Featured Section',
    description:
      'Upgraded addition to the featured strip offering elevated quality and direct international ordering.',
  },
  'prod-13': {
    title: 'Curated New Arrival',
    categoryLabel: 'New Arrivals',
    description:
      'Freshly curated addition to our new arrivals row, available for direct ordering.',
  },
  'prod-14': {
    title: 'Imported Lifestyle Arrival',
    categoryLabel: 'New Arrivals',
    description:
      'Newly added imported item in our new arrivals lineup, ready for direct checkout.',
  },
  'prod-15': {
    title: 'Fresh Everyday Import',
    categoryLabel: 'New Arrivals',
    description:
      'Handpicked imported product in our new arrivals collection with direct purchase access.',
  },
  'prod-16': {
    title: 'Premium Imported Addition',
    categoryLabel: 'New Arrivals',
    description:
      'Upgraded imported choice in our new arrivals strip with verified quality and direct ordering.',
  },
  'prod-17': {
    title: 'Modern Imported Pick',
    categoryLabel: 'New Arrivals',
    description:
      'Newly listed imported item curated for everyday convenience and value.',
  },
  'prod-18': {
    title: 'Trending Imported Selection',
    categoryLabel: 'New Arrivals',
    description:
      'Latest addition to our imported new arrivals strip, available for fast direct ordering.',
  },
  'prod-19': {
    title: 'Budget Imported Essential',
    categoryLabel: 'New Arrivals',
    description:
      'Great-value imported pick from our new arrivals section with direct store link.',
  },
  'prod-20': {
    title: 'Versatile Imported Arrival',
    categoryLabel: 'New Arrivals',
    description:
      'Newly added imported product selected for practicality and strong everyday value.',
  },
  'prod-21': {
    title: 'Imported Flagship Tech Device',
    categoryLabel: 'Imported Electronics',
    description:
      'High-spec electronic device from our imported electronics strip, available via direct official link.',
  },
  'prod-22': {
    title: '8BitDo Ultimate 3 Wireless Controller (Xbox Certified)',
    categoryLabel: 'Imported Electronics',
    description:
      'Officially Xbox-certified 8BitDo Ultimate 3 wireless controller featuring a magnetic charging dock, Bluetooth & wired modes, hair triggers, and pro back buttons.',
  },
  'prod-23': {
    title: 'P07 Wireless RGB Game Controller with Hall Effect Joysticks',
    categoryLabel: 'Imported Electronics',
    description:
      'Bluetooth wireless controller with drift-free Hall Effect joysticks, RGB lighting, programmable macro back keys, and a 1000mAh battery for PS5, PC, Android, and iOS.',
  },
  'prod-24': {
    title: 'Tuya Smart AI WiFi Educational Robot for Kids',
    categoryLabel: 'Imported Electronics',
    description:
      'Interactive smart WiFi early-education AI robot for children featuring speech recognition and voice-interactive learning.',
  },
  'prod-25': {
    title: 'TUAON 7 Pro Smart Home Control Panel (6.9" HD Screen)',
    categoryLabel: 'Imported Electronics',
    description:
      'Tuya 6.9-inch HD smart home touch panel with built-in Alexa voice control, Zigbee, Bluetooth, and Wi-Fi gateway for lighting, security, and appliances.',
  },
  'prod-26': {
    title: 'AULA F75HE Hall Effect Magnetic Switch Gaming Keyboard (RGB)',
    categoryLabel: 'Imported Electronics',
    description:
      'Pro-grade AULA F75HE gaming keyboard with hot-swappable magnetic Hall Effect switches, tri-mode connectivity, 8000Hz polling rate, PBT keycaps, and RGB.',
  },
  'prod-27': {
    title: 'DAREU FLEX75 Tri-Mode Mechanical Keyboard with Rotary Knob',
    categoryLabel: 'Imported Electronics',
    description:
      '75% layout gasket-mounted hot-swappable mechanical keyboard with rotary control knob, 1000Hz polling rate, 4000mAh battery, and customizable RGB.',
  },
  'prod-28': {
    title: 'HXSJ T28 Dual-Mode Wireless RGB Gaming Mouse',
    categoryLabel: 'Imported Electronics',
    description:
      'Lightweight hollow-design wireless gaming mouse supporting 2.4G & Bluetooth modes, up to 4800DPI sensitivity, RGB backlight, and 600mAh rechargeable battery.',
  },
  'prod-29': {
    title: 'GravaStar Mercury M2 Wireless Gaming Mouse (PAW3395 · RGB)',
    categoryLabel: 'Imported Electronics',
    description:
      'Exoskeleton tri-mode wireless gaming mouse equipped with a PAW3395 26000DPI optical sensor, dynamic RGB lighting, and 5 programmable buttons.',
  },
  'prod-30': {
    title: 'GravaStar Mercury K1 PRO Aluminum Mechanical Keyboard (RGB)',
    categoryLabel: 'Imported Electronics',
    description:
      'CNC aluminum alloy 75% wireless mechanical gaming keyboard with hot-swappable gasket mount, tri-mode connection, and dual-zone RGB lighting.',
  },
  'prod-31': {
    title: 'HXSJ M10 2.4G Wireless Ergonomic RGB Gaming Mouse',
    categoryLabel: 'Imported Electronics',
    description:
      '2.4G wireless ergonomic 6-button gaming mouse with 2400DPI tracking, RGB lighting, and a 600mAh USB-C rechargeable battery for PC and laptop.',
  },
  'prod-32': {
    title: 'Featured Special Offer Selection (60% Off)',
    categoryLabel: 'Featured Section',
    description:
      'Curated imported item added to the Featured section at a major discount ($7.24 down from $18.27 — save $11.03) with direct ordering access.',
  },
  'prod-33': {
    title: 'Featured Limited-Time Offer Pick (54% Off)',
    categoryLabel: 'Featured Section',
    description:
      'Curated imported item added to the Featured section at a steep discount ($7.25 down from $15.88 — save $8.63) with direct ordering access.',
  },
  'prod-34': {
    title: 'New Imported Arrival (60% Welcome Savings)',
    categoryLabel: 'New Arrivals',
    description:
      'Newly added imported selection at a steep welcome discount ($21.55 down from $54.14 — save $32.59) with direct ordering access.',
  },
  'prod-35': {
    title: 'Latest Imported Special Deal (70% Off)',
    categoryLabel: 'Latest Arrivals',
    description:
      'Freshly curated addition to Latest Imported Arrivals at 70% off ($8.77 down from $29.25 — save $20.48) with direct ordering access.',
  },
  'prod-36': {
    title: 'Latest Curated Imported Selection',
    categoryLabel: 'Latest Arrivals',
    description:
      'Newly curated addition to Latest Imported Arrivals priced at $19.57 with direct ordering access.',
  },
  'prod-37': {
    title: 'Latest Modern Imported Pick',
    categoryLabel: 'Latest Arrivals',
    description:
      'Newly curated addition to Latest Imported Arrivals priced at $8.12 with direct ordering access.',
  },
  'prod-38': {
    title: 'Latest Exclusive Imported Addition',
    categoryLabel: 'Latest Arrivals',
    description:
      'Newly curated addition to Latest Imported Arrivals priced at $21.63 with direct ordering access.',
  },
  'prod-39': {
    title: 'Latest Stylish Imported Pick',
    categoryLabel: 'Latest Arrivals',
    description:
      'Newly curated addition to Latest Imported Arrivals priced at $21.71 with direct ordering access.',
  },
  'prod-40': {
    title: 'Latest Featured Imported Pick',
    categoryLabel: 'Latest Arrivals',
    description:
      'Newly curated addition to Latest Imported Arrivals priced at $19.49 with direct ordering access.',
  },
  'prod-41': {
    title: 'Latest Curated Lifestyle Import',
    categoryLabel: 'Latest Arrivals',
    description:
      'Newly curated addition to Latest Imported Arrivals priced at $21.23 with direct ordering access.',
  },
  'prod-42': {
    title: 'BSP D09 Stretchable Wireless Gamepad (Hall Effect)',
    categoryLabel: 'Imported Electronics',
    description:
      'BSP D09 stretchable Bluetooth gaming controller with high-precision Hall Effect triggers and joysticks, compatible with smartphones, tablets, Switch, PS3, PS4, and PC.',
  },
  'prod-43': {
    title: 'NS01 Wireless RGB Joy-Con Controller Handles for Switch',
    categoryLabel: 'Imported Electronics',
    description:
      'NS01 left & right wireless Bluetooth Joy-Con replacement controller handles for Nintendo Switch featuring dynamic RGB lighting and one-key remote wake-up.',
  },
  'prod-44': {
    title: 'ENJOYWOOD Table Saw & Router Profile Fence Extender System',
    categoryLabel: 'Tools & Hardware',
    description:
      'ENJOYWOOD add-on aluminum profile fence extender system for table saws, band saws, and router tables designed to enhance woodworking precision and efficiency.',
  },
  'prod-45': {
    title: 'ENJOYWOOD 160mm Extended Stock Guide with One-Way Roller (47% Off)',
    categoryLabel: 'Tools & Hardware',
    description:
      'ENJOYWOOD 160mm extended safety stock guide featuring anti-kickback one-way rollers for table saws, band saws, and circular saws ($36.99 down from $69.99 — 47% off).',
  },
  'prod-46': {
    title: 'ENJOYWOOD Precision Router Slab Flattening Jig Sled (59% Off)',
    categoryLabel: 'Tools & Hardware',
    description:
      'Sturdy benchtop ENJOYWOOD router flattening sled system built for wooden slabs, end-grain boards, and epoxy resin projects ($145.99 down from $359.99 — 59% off).',
  },
  'prod-47': {
    title: 'Table Saw Alignment Dial Indicator Gauge & Thin Rip Jig (24% Off)',
    categoryLabel: 'Tools & Hardware',
    description:
      'High-precision aluminum alloy dial indicator gauge and thin rip jig for calibrating table saw blade/fence alignment and repeatable narrow cuts ($38.99 down from $50.99 — 24% off).',
  },
  'prod-48': {
    title: 'ENJOYWOOD Precision Router Table Rail Coping Sled (47% Off)',
    categoryLabel: 'Tools & Hardware',
    description:
      'Professional ENJOYWOOD safety coping sled and rail guide for router tables, engineered for accurate cabinet door joints and drawer fronts ($129.99 down from $243.74 — 47% off).',
  },
  'prod-49': {
    title: 'Iced-Out Crystal Luxury Quartz Watch (57% Off)',
    categoryLabel: 'Featured Section',
    description:
      'Luxury rhinestone-encrusted Iced-Out quartz wristwatch featuring Arabic and Roman numeral dial options at a 57% new-shopper welcome discount ($3.37 / 461.08 DA down from $7.87 — save $4.50), ready for direct ordering.',
  },
  'prod-50': {
    title: 'Lenovo AI Smart Glasses (8K Camera & Live Translation)',
    categoryLabel: 'AI Products',
    description:
      'Lenovo AI Smart Glasses featuring an 8K camera, live translation, Hi-Res open-ear audio headset, hands-free calling, and waterproof build ($13.63), added to the AI Products section.',
  },
  'prod-51': {
    title: 'Lenovo AI Smart Glasses (16K Ultra-HD · 30MP Camera & Surround Sound)',
    categoryLabel: 'AI Products',
    description:
      'Lenovo AI Smart Glasses with 3000W (16K Ultra-HD) EIS stabilized photo & video camera, built-in AI assistant, surround-sound open-ear headphones, and HD calling ($24.04), added to the AI Products section.',
  },
  'prod-52': {
    title: 'Lenovo AI Smart Glasses (12K Dual Cameras · 2600W & Touch Control)',
    categoryLabel: 'AI Products',
    description:
      'Lenovo AI Smart Glasses featuring 12K dual cameras (2600W pixel HD), touch control, voice assistant, live translation, Bluetooth audio, and Android/iOS compatibility ($16.92), added to the AI Products section.',
  },
  'prod-53': {
    title: 'AI Recording Smart Wristband · Health & Fitness Tracker (33% Off)',
    categoryLabel: 'AI Products',
    description:
      'AI Recording Smart Wristband for intelligent voice recording plus heart rate, SpO2 blood oxygen, sleep, sport tracking, calls & notifications ($36.21 down from $54.04 — save $17.83), added to the AI Products section.',
  },
  'prod-54': {
    title: 'Lenovo AI Smart Glasses (16K Ultra-HD · 3000W Camera & Photochromic Lenses)',
    categoryLabel: 'AI Products',
    description:
      'Lenovo AI Smart Glasses featuring 16K Ultra-HD 3000W camera, sun-adaptive photochromic lenses, memory card slot, touch control, voice assistant, and calls ($14.33), added to the AI Products section.',
  },
  'prod-55': {
    title: 'GUHUAVMI Google AI Smart Glasses (Sony 8MP 125° Camera · 40+ Languages)',
    categoryLabel: 'AI Products',
    description:
      'GUHUAVMI Google AI Smart Glasses equipped with a Sony 8MP 125° ultra-wide camera, 1080p Full HD video, real-time translation in 40+ languages, Google Assistant & Maps AR ($97.65 down from $121.40 — save $23.75), added to the AI Products section.',
  },
  'prod-56': {
    title: 'CarRocket 4-in-1 Wireless CarPlay, Android Auto & Screen Mirroring Adapter (52% Off)',
    categoryLabel: 'AI Products',
    description:
      'CarRocket 4-in-1 smart wireless car adapter for Wireless Apple CarPlay, Wireless Android Auto, AirPlay & screen mirroring with Plug & Play setup and OTA online updates ($25.77 down from $53.69 — save $27.92), added to the AI Products section.',
  },
  'prod-57': {
    title: 'Lenovo AI Smart Glasses (12K Dual Cameras · 2600W · Translation & Calls)',
    categoryLabel: 'AI Products',
    description:
      'Lenovo AI Smart Glasses with 12K dual cameras (2600W pixel HD photo & video), real-time AI translation, hands-free calling, and Android/iOS compatibility ($23.60), added to the AI Products section.',
  },
  'prod-58': {
    title: 'Lenovo AI Smart Glasses (8K Ultra-HD · Photochromic Lenses & Touch AI)',
    categoryLabel: 'AI Products',
    description:
      'Lenovo AI Smart Glasses with 8K Ultra-HD imaging camera, light-adaptive discoloration lenses, touch control, AI voice assistant, translation, audio playback, and hands-free calls ($16.75), added to the AI Products section.',
  },
  'prod-59': {
    title: 'DAORKOW 2-in-1 Smart Watch & Built-in TWS Earphones (NFC · 100+ Sports)',
    categoryLabel: 'AI Products',
    description:
      'DAORKOW 2026 2-in-1 stainless-steel smartwatch with built-in HiFi TWS wireless earphones, 100+ sports modes, NFC access, sleep & heart monitoring, wireless calling, and extra bonus strap for iOS & Android ($42.46 down from $296.47 — save $254.01), added to the AI Products section.',
  },
  'prod-60': {
    title: 'Lenovo AI Smart Glasses (8K · 2400W Camera · Hi-Fi Audio & Photochromic)',
    categoryLabel: 'AI Products',
    description:
      'Lenovo AI Smart Glasses featuring an 8K 2400W pixel HD camera, Hi-Fi audio, light-adaptive discoloration lenses, memory card slot, touch control, AI voice assistant & live translation ($11.30 down from $16.28 — save $4.98), added to the AI Products section.',
  },
  'prod-61': {
    title: 'GUHUAVMI AI Health Smart Watch (ECG+PPG · Health Glance · 650mAh)',
    categoryLabel: 'AI Products',
    description:
      'GUHUAVMI AI Health Smart Watch with 7-point Health Glance scan, ECG+PPG sensors, HRV tracking, SpO2, body temperature, sleep & multi-sport modes, Bluetooth calling, and 650mAh battery ($52.61 down from $65.29 — save $12.68), added to the AI Products section.',
  },
  'prod-62': {
    title: 'Ultimate AI Cycling Smart Glasses (Sony IMX219 8MP · 1200P · Dual EIS & ChatGPT)',
    categoryLabel: 'AI Products',
    description:
      'Ultra-light all-weather AI Cycling Smart Glasses featuring a Sony IMX219 8MP photo & 1200P video camera with Dual-core EIS stabilization, WiFi instant share, real-time translation, built-in AI voice wake-up & ChatGPT multimodal support ($124.43 down from $151.21 — save $26.79), added to the AI Products section.',
  },
  'prod-63': {
    title: 'GUHUAVMI 2026 AI Smart Sports Glasses (32MP Ultra-HD · 360° Audio · IP65)',
    categoryLabel: 'AI Products',
    description:
      'GUHUAVMI 2026 Smart Sports Glasses built for cycling, skiing, and climbing with 32MP Ultra-HD photography, anti-shake video recording, 360° surround sound, ChatGPT AI voice interaction, real-time translation, IP65 waterproofing, and 2-hour fast charging ($121.79 down from $155.31 — save $33.53), added to the AI Products section.',
  },
  'prod-64': {
    title: 'AI Smart Glasses (4K Ultra-HD · 800W Camera · 32GB Memory & WiFi)',
    categoryLabel: 'AI Products',
    description:
      'Browline-style AI Smart Glasses equipped with a 4K Ultra-HD 800W pixel HD photo & video camera, 32GB built-in memory, WiFi file transmission, real-time translation, AI content recognition & conversation, and Bluetooth calling ($7.52 down from $12.49 — save $4.98), added to the AI Products section.',
  },
  'prod-65': {
    title: 'GUHUAVMI Military GPS Smart Watch (Offline Map · 1200mAh · IPX8)',
    categoryLabel: 'AI Products',
    description:
      'Rugged GUHUAVMI Military Smart Watch featuring dual-band GPS with offline maps, compass, altimeter & barometer, built-in LED flashlight, IPX8 swimming water-resistance, 170+ sports modes, Bluetooth HD calls, 24/7 health monitoring, and a massive 1200mAh 100-day standby battery ($71.03 down from $1,014.68 — save $943.65), added to the AI Products section.',
  },
  'prod-66': {
    title: 'Mecavie AI Facial & Skin Analyzer Pro Machine (Microscopic & Scalp Scan)',
    categoryLabel: 'AI Products',
    description:
      'Professional Mecavie AI Facial & Skin Analysis System with touchscreen tablet and handheld microscopic probe: evaluates skin age, pores, pigmentation spots, skin tone evenness, UV sun protection, and scalp analysis with CE/RoHS certification and 3-year warranty ($528.93 down from $1,160.67 — save $631.74), added to the AI Products section.',
  },
  'prod-67': {
    title: 'TF26 Pro Smart Desk Clock & AI Voice Speaker (HD Screen · RGB · BT 5.4)',
    categoryLabel: 'AI Products',
    description:
      'TF26 Pro Smart Large HD Touchscreen Desk Clock & Bluetooth 5.4 Speaker featuring glowing RGB lighting, AI Voice Assistant, weather display, hourly chime, music playback, hands-free calling, and custom dials ($21.06 down from $31.44 — save $10.37), added to the AI Products section.',
  },
  'prod-68': {
    title: 'Oike Intelligent AI Stunt Robot Dog (Voice Command · Programming · 2 Batteries)',
    categoryLabel: 'AI Products',
    description:
      'Oike AI Interactive Robot Dog with voice command & remote control, smart programming, stunt moves, music & dancing, LED lights, and 1+1 dual rechargeable battery pack ($44.05 down from $104.31 — save $60.26), added to the AI Products section.',
  },
  'prod-69': {
    title: 'PS4 / Pro / Slim Vertical Cooling Stand & Dual Controller Charger Dock',
    categoryLabel: 'Video Game Consoles & Computers',
    description:
      'Multi-function vertical cooling stand with high-efficiency built-in cooling fan, dual controller LED charging dock, extra USB ports, short-circuit protection, non-slip base, and side game disc organizer for PS4, PS4 Slim & PS4 Pro ($37.93 down from $107.29 — save $69.35), added to the Video Game Consoles & Computers section.',
  },
  'prod-70': {
    title: 'Sony PlayStation 4 Slim Console + DualShock 4 Wireless Controller (Noon)',
    categoryLabel: 'Video Game Consoles & Computers',
    description:
      'Jet Black Sony PlayStation 4 Slim gaming console bundled with a DualShock 4 wireless controller from Noon, added to the Video Game Consoles & Computers section ($190.33 / 26,041.44 DA / 699.00 AED). Price converts automatically across all world languages & currencies.',
  },
  'prod-71': {
    title: 'Sony PlayStation 4 Slim Console + Dual Controllers (Black & Camo · Noon)',
    categoryLabel: 'Video Game Consoles & Computers',
    description:
      'Jet Black Sony PlayStation 4 Slim console bundled with two DualShock 4 wireless controllers (Jet Black + Green Camouflage) from Noon, added to the Video Game Consoles & Computers section ($203.13 / 27,792.44 DA / 746.00 AED). Price converts automatically across all world languages & currencies.',
  },
  'prod-72': {
    title: 'Sony PlayStation 5 Slim Console (Disc Edition · 1TB + DualSense · Noon)',
    categoryLabel: 'Video Game Consoles & Computers',
    description:
      'Sony PlayStation 5 Slim Disc Edition 1TB 4K HDR gaming console with DualSense wireless controller from Noon, added to the Video Game Consoles & Computers section ($707.69 / 96,826.46 DA / 2,599.00 AED). Price converts automatically across all world languages & currencies.',
  },
  'prod-73': {
    title: 'Sony PlayStation 5 Console (Digital Edition + DualSense · 37% Off · Noon)',
    categoryLabel: 'Video Game Consoles & Computers',
    description:
      'Sony PlayStation 5 Digital Edition gaming console with stand and DualSense wireless controller from Noon, added to the Video Game Consoles & Computers section at a discounted price of 76,373.32 DA (37% off vs 122,905.16 DA · Save 46,531.84 DA / $558.20 vs $898.30 / 2,050.00 AED). Price converts automatically across all world languages & currencies.',
  },
  'prod-74': {
    title: 'Sony PlayStation 5 Slim Console (Disc Edition) + DualSense & God of War Ragnarök (10% Off · Noon)',
    categoryLabel: 'Video Game Consoles & Computers',
    description:
      'Sony PlayStation 5 Slim Disc Edition gaming console bundled with DualSense wireless controller and God of War Ragnarök (International Version) from Noon, added to the Video Game Consoles & Computers section at a discounted price of 103,942.22 DA (10% off vs 115,489.35 DA · Save 11,547.13 DA / $759.70 vs $844.11 / 2,790.00 AED). Price converts automatically across all world languages & currencies.',
  },
  'prod-75': {
    title: 'Sony PlayStation 5 Digital Edition (825GB) Fortnite Flowering Chaos Bundle + DualSense (Noon)',
    categoryLabel: 'Video Game Consoles & Computers',
    description:
      'Sony PlayStation 5 Digital Edition 825GB 4K 120Hz HDR console (Disc-Free) bundled with Fortnite Flowering Chaos exclusive content and DualSense wireless controller from Noon, added to the Video Game Consoles & Computers section ($667.12 / 91,275.43 DA / 2,450.00 AED). Price converts automatically across all world languages & currencies.',
  },
  'prod-76': {
    title: "Sony PlayStation 5 Slim Console (Disc Edition · 1TB) Marvel's Spider-Man 2 Bundle + DualSense (Noon)",
    categoryLabel: 'Video Game Consoles & Computers',
    description:
      "Sony PlayStation 5 Slim Disc Edition 1TB 8K / 4K 120Hz HDR gaming console bundled with Marvel's Spider-Man 2 and DualSense wireless controller from Noon, added to the Video Game Consoles & Computers section ($789.38 / 108,003.04 DA / 2,899.00 AED). Price converts automatically across all world languages & currencies.",
  },
  'prod-77': {
    title: 'Sony PlayStation 5 Console (Standard Disc Edition + DualSense · 41% Off · Noon)',
    categoryLabel: 'Video Game Consoles & Computers',
    description:
      'Sony PlayStation 5 Standard Disc Edition gaming console with base stand and DualSense wireless controller from Noon, added to the Video Game Consoles & Computers section at a discounted price of 87,140.09 DA (41% off vs 148,983.85 DA · Save 61,843.76 DA / $636.90 vs $1,088.90 / 2,339.00 AED). Price converts automatically across all world languages & currencies.',
  },
  'prod-78': {
    title: 'Sony PlayStation 5 Slim (Disc Edition) + Logitech G29 Racing Wheel, Pedals & DualSense Bundle (Noon)',
    categoryLabel: 'Video Game Consoles & Computers',
    description:
      'Complete racing simulator bundle: Sony PlayStation 5 Slim Disc Edition console with DualSense wireless controller and Logitech G29 Driving Force racing wheel & 3-pedal set from Noon, added to the Video Game Consoles & Computers section ($1,034.45 / 141,532.79 DA / 3,799.00 AED). Price converts automatically across all world languages & currencies.',
  },
  'prod-79': {
    title: 'Sony PlayStation 4 Slim Console (Glacier White) + DualShock 4 Wireless Controller (Noon)',
    categoryLabel: 'Video Game Consoles & Computers',
    description:
      'Glacier White Sony PlayStation 4 Slim gaming console bundled with a matching Glacier White DualShock 4 wireless controller from Noon, added to the Video Game Consoles & Computers section ($193.06 / 26,413.99 DA / 709.00 AED). Price converts automatically across all world languages & currencies.',
  },
  'prod-80': {
    title: 'Sony PlayStation 5 Slim Digital Edition (825GB) Fortnite Bundle · ME Edition + DualSense (Noon)',
    categoryLabel: 'Video Game Consoles & Computers',
    description:
      'Sony PlayStation 5 Slim Digital Edition 825GB 4K 120Hz HDR console (Middle East Edition) bundled with Fortnite Flowering Chaos exclusive content and DualSense wireless controller from Noon, added to the Video Game Consoles & Computers section ($680.74 / 93,138.19 DA / 2,500.00 AED). Price converts automatically across all world languages & currencies.',
  },
  'prod-81': {
    title: 'Sony PlayStation 5 Pro Console + 2 DualSense Controllers & Grand Theft Auto VI (GTA 6) Bundle (Noon)',
    categoryLabel: 'Video Game Consoles & Computers',
    description:
      'Flagship Sony PlayStation 5 Pro gaming console bundled with two DualSense wireless controllers and Grand Theft Auto VI (GTA 6) from Noon, added to the Video Game Consoles & Computers section ($1,687.95 / 230,945.45 DA / 6,199.00 AED). Price converts automatically across all world languages & currencies.',
  },
  'prod-82': {
    title: 'Sony PlayStation 5 Slim Console + DualSense Controller & Grand Theft Auto VI (GTA 6) Bundle (Noon)',
    categoryLabel: 'Video Game Consoles & Computers',
    description:
      'Sony PlayStation 5 Slim gaming console bundled with DualSense wireless controller and Grand Theft Auto VI (GTA 6) from Noon, added to the Video Game Consoles & Computers section ($773.32 / 105,804.98 DA / 2,840.00 AED). Price converts automatically across all world languages & currencies.',
  },
  'prod-83': {
    title: 'Sony PlayStation 5 Slim Console (Disc Edition · Ultra-High Speed SSD · Noon)',
    categoryLabel: 'Video Game Consoles & Computers',
    description:
      'Sony PlayStation 5 Slim Disc Edition gaming console featuring ultra-high speed SSD, 3D Audio, haptic feedback, and adaptive triggers support from Noon, added to the Video Game Consoles & Computers section ($650.78 / 89,040.11 DA / 2,390.00 AED). Price converts automatically across all world languages & currencies.',
  },
  'prod-84': {
    title: 'Sony PlayStation 5 Console (Standard Disc Edition) + DualSense & Stand (Noon)',
    categoryLabel: 'Video Game Consoles & Computers',
    description:
      'Sony PlayStation 5 Standard Disc Edition gaming console with base stand and DualSense wireless controller from Noon, added to the Video Game Consoles & Computers section ($544.59 / 74,510.55 DA / 2,000.00 AED). Price converts automatically across all world languages & currencies.',
  },
  'prod-85': {
    title: 'Official Sony PlayStation Disc Drive for PS5 Digital Edition (Slim · 41% Off · Noon)',
    categoryLabel: 'Video Game Consoles & Computers',
    description:
      'Official Sony PlayStation Ultra HD Blu-ray Disc Drive add-on for PS5 Digital Edition consoles (Slim model group & Pro) from Noon, added to the Video Game Consoles & Computers section at a discounted price of 26,145.75 DA (41% off vs 44,315.15 DA · Save 18,169.40 DA / $191.10 vs $323.89 / 701.80 AED). Price converts automatically across all world languages & currencies.',
  },
  'prod-86': {
    title: 'Microsoft Xbox Series S Console (Robot White) + Xbox Wireless Controller (Noon)',
    categoryLabel: 'Video Game Consoles & Computers',
    description:
      'Microsoft Xbox Series S all-digital next-gen gaming console in Robot White bundled with matching Xbox Wireless Controller from Noon, added to the Video Game Consoles & Computers section ($495.58 / 67,804.60 DA / 1,820.00 AED). Price converts automatically across all world languages & currencies.',
  },
  'prod-87': {
    title: 'Microsoft Xbox Series S (512GB Digital Console) + Wireless Controller (Noon UAE)',
    categoryLabel: 'Video Game Consoles & Computers',
    description:
      'Microsoft Xbox Series S 512GB SSD all-digital console (up to 120fps) bundled with an Xbox Wireless Controller from Noon UAE, added to the Video Game Consoles & Computers section ($503.74 / 68,922.26 DA / 1,850.00 AED). Price converts automatically across all world languages & currencies.',
  },
  'prod-88': {
    title: 'Microsoft Xbox Series S Console + 2 Wireless Controllers (White & Carbon Black · Noon)',
    categoryLabel: 'Video Game Consoles & Computers',
    description:
      'Microsoft Xbox Series S all-digital gaming console in Robot White bundled with two Xbox Wireless Controllers (Robot White + Carbon Black) from Noon, added to the Video Game Consoles & Computers section ($568.82 / 77,826.27 DA / 2,089.00 AED). Price converts automatically across all world languages & currencies.',
  },
  'prod-89': {
    title: 'Microsoft Xbox Series S Console + 2 Robot White Wireless Controllers (Noon)',
    categoryLabel: 'Video Game Consoles & Computers',
    description:
      'Microsoft Xbox Series S all-digital gaming console bundled with two matching Robot White Xbox Wireless Controllers from Noon, added to the Video Game Consoles & Computers section ($557.93 / 76,336.06 DA / 2,049.00 AED). Price converts automatically across all world languages & currencies.',
  },
  'prod-90': {
    title: 'Microsoft Xbox Series S (1TB Carbon Black Edition) + Wireless Controller (Noon)',
    categoryLabel: 'Video Game Consoles & Computers',
    description:
      'Microsoft Xbox Series S 1TB SSD Carbon Black edition all-digital gaming console bundled with matching Carbon Black Xbox Wireless Controller from Noon, added to the Video Game Consoles & Computers section ($898.30 / 122,905.15 DA / 3,299.00 AED). Price converts automatically across all world languages & currencies.',
  },
  'prod-91': {
    title: 'Sony PlayStation 5 Console (Disc Edition) + 2 DualSense Controllers (White & Starlight Blue · 23% Off · Noon)',
    categoryLabel: 'Video Game Consoles & Computers',
    description:
      'Sony PlayStation 5 Standard Disc Edition gaming console with stand and two DualSense wireless controllers (Classic White + Starlight Blue) from Noon, added to the Video Game Consoles & Computers section at a discounted price of 82,781.22 DA (23% off vs 108,003.04 DA · Save 25,221.82 DA / $605.04 vs $789.38 / 2,222.00 AED). Price converts automatically across all world languages & currencies.',
  },
  'prod-92': {
    title: 'Microsoft Xbox Series X (2TB Galaxy Black Special Edition) + Wireless Controller (Noon)',
    categoryLabel: 'Video Game Consoles & Computers',
    description:
      'Microsoft Xbox Series X 2TB SSD Galaxy Black Special Edition console (4K Ultra HD Blu-ray disc drive, up to 120fps) bundled with matching Galaxy Black Xbox Wireless Controller from Noon, added to the Video Game Consoles & Computers section ($1,116.41 / 152,736.63 DA / 4,100.00 AED). Price converts automatically across all world languages & currencies.',
  },
  'prod-93': {
    title: 'Microsoft Xbox Series X (1TB Disc Edition) + 2 Carbon Black Wireless Controllers (Noon)',
    categoryLabel: 'Video Game Consoles & Computers',
    description:
      'Microsoft Xbox Series X 1TB SSD gaming console (4K Ultra HD Blu-ray disc drive, up to 120fps) bundled with two Carbon Black Xbox Wireless Controllers from Noon, added to the Video Game Consoles & Computers section ($1,034.85 / 141,588.68 DA / 3,800.50 AED). Price converts automatically across all world languages & currencies.',
  },
  'prod-94': {
    title: 'Microsoft Xbox Series X (1TB) + Wireless Controller & Call of Duty: Vanguard Bundle (Noon)',
    categoryLabel: 'Video Game Consoles & Computers',
    description:
      'Microsoft Xbox Series X 1TB SSD console (4K Ultra HD Blu-ray disc drive) bundled with a Carbon Black Xbox Wireless Controller and Call of Duty: Vanguard (Arabic localized edition) from Noon, added to the Video Game Consoles & Computers section ($1,088.90 / 148,983.85 DA / 3,999.00 AED). Price converts automatically across all world languages & currencies.',
  },
  'prod-95': {
    title: 'Microsoft Xbox Series X (1TB) + 2 Controllers (Carbon Black & Forza Horizon 5 Limited Edition · Noon)',
    categoryLabel: 'Video Game Consoles & Computers',
    description:
      'Microsoft Xbox Series X 1TB SSD console (4K Ultra HD Blu-ray disc drive) bundled with two Xbox Wireless Controllers (Carbon Black + Forza Horizon 5 Limited Edition translucent yellow/splatter) from Noon, added to the Video Game Consoles & Computers section ($953.03 / 130,383.46 DA / 3,500.00 AED). Price converts automatically across all world languages & currencies.',
  },
  'prod-96': {
    title: 'Video Game Console Deal from Noon (15% Off)',
    categoryLabel: 'Video Game Consoles & Computers',
    description:
      'Video game console from Noon, added to the Video Game Consoles & Computers section at a discounted price of 37,117.43 DA (15% off vs 43,667.65 DA · Save 6,550.22 DA / $271.29 vs $319.16 / 996.30 AED vs 1,172.12 AED). Price converts automatically across all world languages & currencies.',
  },
  'prod-97': {
    title: 'Gaming Product Deal from Noon (63% Off)',
    categoryLabel: 'PS4 Games',
    description:
      'Gaming product from Noon, added to the PS4 Games strip at a discounted price of 2,049.04 DA (63% off vs 5,550.96 DA · Save 3,501.92 DA / $14.98 vs $40.57 / 55.00 AED vs 149.00 AED). Price converts automatically across all world languages & currencies.',
  },
  'prod-98': {
    title: 'Gaming Product Deal from Noon (58% Off)',
    categoryLabel: 'PS4 Games',
    description:
      'Gaming product from Noon, added to the PS4 Games strip at a discounted price of 2,961.42 DA (58% off vs 7,190.27 DA · Save 4,228.85 DA / $21.64 vs $52.55 / 79.49 AED vs 193.00 AED). Price converts automatically across all world languages & currencies.',
  },
  'prod-99': {
    title: 'Gaming Product from Noon',
    categoryLabel: 'PS5 Games',
    description:
      'Gaming product from Noon, added to the PS5 Games strip at 10,953.05 DA ($80.05 / 294.00 AED). Price converts automatically across all world languages & currencies.',
  },
  'prod-100': {
    title: 'Gaming Product Deal from Noon (8% Off)',
    categoryLabel: 'PS5 Games',
    description:
      'Gaming product from Noon, added to the PS5 Games strip at a discounted price of 6,866.15 DA (8% off vs 7,469.31 DA · Save 603.16 DA / $50.18 vs $54.59 / 184.30 AED vs 200.49 AED). Price converts automatically across all world languages & currencies.',
  },
  'prod-101': {
    title: 'Gaming Product Deal from Noon (64% Off)',
    categoryLabel: 'PS5 Games',
    description:
      'Gaming product from Noon (God of War Ragnarök PS5), added to the PS5 Games strip at a discounted price of 3,725.53 DA (64% off vs 10,394.22 DA · Save 6,668.69 DA / $27.23 vs $75.97 / 100.00 AED vs 279.00 AED). Price converts automatically across all world languages & currencies.',
  },
  'prod-102': {
    title: 'Gaming Product Deal from Noon (7% Off)',
    categoryLabel: 'PS5 Games',
    description:
      'Gaming product from Noon (Split Fiction PS5 by Hazelight / EA Originals), added to the PS5 Games strip at a discounted price of 5,141.23 DA (7% off vs 5,551.04 DA · Save 409.81 DA / $37.58 vs $40.57 / 138.00 AED vs 149.00 AED). Price converts automatically across all world languages & currencies.',
  },
  'prod-103': {
    title: 'Gaming Product Deal from Noon (49% Off)',
    categoryLabel: 'PS5 Games',
    description:
      "Gaming product from Noon (Marvel's Spider-Man 2 PS5 by Insomniac Games), added to the PS5 Games strip at a discounted price of 5,288.39 DA (49% off vs 10,394.22 DA · Save 5,105.83 DA / $38.65 vs $75.97 / 141.95 AED vs 279.00 AED). Price converts automatically across all world languages & currencies.",
  },
  'prod-104': {
    title: 'Gaming Product Deal from Noon (5% Off)',
    categoryLabel: 'PS5 Games',
    description:
      'Gaming product from Noon (Black Myth: Wukong PS5 — Includes Deluxe Edition Upgrade by Game Science), added to the PS5 Games strip at a discounted price of 7,376.55 DA (5% off vs 7,786.36 DA · Save 409.81 DA / $53.91 vs $56.91 / 198.00 AED vs 209.00 AED). Price converts automatically across all world languages & currencies.',
  },
  'prod-105': {
    title: 'Gaming Product from Noon',
    categoryLabel: 'PS5 Games',
    description:
      'Gaming product from Noon (Resident Evil 4 PS5 by Capcom), added to the PS5 Games strip at 3,330.25 DA ($24.34 / 89.39 AED incl. VAT). Price converts automatically across all world languages & currencies.',
  },
  'prod-106': {
    title: 'Gaming Product Deal from Noon (13% Off)',
    categoryLabel: 'PS5 Games',
    description:
      'Gaming product from Noon (Ghost of Yōtei PS5 — Arabic Edition by Sucker Punch Productions), added to the PS5 Games strip at a discounted price of 8,009.89 DA (13% off vs 9,276.57 DA · Save 1,266.68 DA / $58.54 vs $67.80 / 215.00 AED vs 249.00 AED). Price converts automatically across all world languages & currencies.',
  },
  'prod-107': {
    title: 'Gaming Product Deal from Noon (33% Off)',
    categoryLabel: 'PS5 Games',
    description:
      'Gaming product from Noon (Elden Ring PS5 by FromSoftware / Bandai Namco Entertainment), added to the PS5 Games strip at a discounted price of 5,923.59 DA (33% off vs 8,904.02 DA · Save 2,980.43 DA / $43.29 vs $65.08 / 159.00 AED vs 239.00 AED). Price converts automatically across all world languages & currencies.',
  },
  'prod-108': {
    title: 'Gaming Product from Noon',
    categoryLabel: 'PS5 Games',
    description:
      'Gaming product from Noon (Minecraft + 3500 Tokens PS5 Edition by Mojang Studios), added to the PS5 Games strip at 4,731.42 DA ($34.58 / 127.00 AED). Price converts automatically across all world languages & currencies.',
  },
  'prod-109': {
    title: 'Gaming Product Deal from Noon (10% Off)',
    categoryLabel: 'PS5 Games',
    description:
      "Gaming product from Noon (Ghost of Tsushima Director's Cut PS5 by Sucker Punch / PlayStation Studios), added to the PS5 Games strip at a discounted price of 4,992.21 DA (10% off vs 5,588.30 DA · Save 596.09 DA / $36.49 vs $40.84 / 134.00 AED vs 150.00 AED). Price converts automatically across all world languages & currencies.",
  },
  'prod-110': {
    title: 'Gaming Product Deal from Noon (7% Off)',
    categoryLabel: 'PS5 Games',
    description:
      'Gaming product from Noon (Horizon Forbidden West PS5 by Guerrilla / PlayStation Studios), added to the PS5 Games strip at a discounted price of 3,781.04 DA (7% off vs 4,098.08 DA · Save 317.04 DA / $27.64 vs $29.95 / 101.49 AED vs 110.00 AED). Price converts automatically across all world languages & currencies.',
  },
  'prod-111': {
    title: 'Gaming Product Deal from Noon (68% Off)',
    categoryLabel: 'PS5 Games',
    description:
      'Gaming product from Noon (Call of Duty: Black Ops 7 PS5 by Treyarch / Activision), added to the PS5 Games strip at a discounted price of 3,278.47 DA (68% off vs 10,394.23 DA · Save 7,115.76 DA / $23.96 vs $75.97 / 88.00 AED vs 279.00 AED). Price converts automatically across all world languages & currencies.',
  },
  'prod-112': {
    title: 'Gaming Product Deal from Noon (28% Off)',
    categoryLabel: 'PS5 Games',
    description:
      'Gaming product from Noon (EA SPORTS FC 27 PS5 by Electronic Arts), added to the PS5 Games strip at a discounted price of 7,972.63 DA (28% off vs 11,139.33 DA · Save 3,166.70 DA / $58.27 vs $81.42 / 214.00 AED vs 299.00 AED). Price converts automatically across all world languages & currencies.',
  },
  'prod-113': {
    title: 'Gaming Product from Noon',
    categoryLabel: 'PS5 Games',
    description:
      'Gaming product from Noon (WWE 2K23 PS5 by 2K Sports / Visual Concepts), added to the PS5 Games strip at 3,315.72 DA ($24.23 / 89.00 AED). Price converts automatically across all world languages & currencies.',
  },
  'prod-114': {
    title: 'Gaming Product Deal from Noon (10% Off)',
    categoryLabel: 'PS5 Games',
    description:
      'Gaming product from Noon (Onimusha: Way of the Sword PS5 by Capcom), added to the PS5 Games strip at a discounted price of 8,158.91 DA (10% off vs 9,127.55 DA · Save 968.64 DA / $59.63 vs $66.71 / 219.00 AED vs 245.00 AED). Price converts automatically across all world languages & currencies.',
  },
  'prod-115': {
    title: 'Gaming Product Deal from Noon (79% Off)',
    categoryLabel: 'PS4 Games',
    description:
      'Gaming product from Noon (God of War PS4 by Santa Monica Studio / PlayStation), added to the PS4 Games strip at a discounted price of 2,049.04 DA (79% off vs 10,021.68 DA · Save 7,972.64 DA / $14.98 vs $73.25 / 55.00 AED vs 269.00 AED). Price converts automatically across all world languages & currencies.',
  },
  'prod-116': {
    title: 'Gaming Product Deal from Noon (72% Off)',
    categoryLabel: 'PS4 Games',
    description:
      'Gaming product from Noon (Rise of the Tomb Raider: 20 Year Celebration PS4 by Crystal Dynamics / Square Enix), added to the PS4 Games strip at a discounted price of 2,794.15 DA (72% off vs 10,021.68 DA · Save 7,227.53 DA / $20.42 vs $73.25 / 75.00 AED vs 269.00 AED). Price converts automatically across all world languages & currencies.',
  },
  'prod-117': {
    title: 'Gaming Product Deal from Noon (64% Off)',
    categoryLabel: 'PS4 Games',
    description:
      'Gaming product from Noon (The Last of Us Part II PS4 by Naughty Dog / PlayStation), added to the PS4 Games strip at a discounted price of 3,537.39 DA (64% off vs 10,021.68 DA · Save 6,484.29 DA / $25.85 vs $73.25 / 94.95 AED vs 269.00 AED). Price converts automatically across all world languages & currencies.',
  },
  'prod-118': {
    title: 'Navy Wide-Leg Sweatpants with Gold Japanese Katana & Kanji Print (60% Off)',
    categoryLabel: 'Apparel & Pants',
    description:
      'Dark navy baggy drawstring sweatpants featuring a crisp white drawstring waist and bold gold Japanese katana sword & smoky kanji (運命) graphic print at a discounted price of 2,978.06 DA (60% off vs 7,470.74 DA · Save 4,492.68 DA / $21.77).',
  },
  'prod-119': {
    title: 'Cute Kids Bluetooth Headphones with Cat Capsule & RGB Light (55% Off)',
    categoryLabel: 'Imported Electronics',
    description:
      'Pastel sky-blue wireless kids over-ear headphones with gold accents, glowing RGB cat figurine capsule window, 20H battery life, low-latency audio, and wide device compatibility at a discounted price of 4,233 DA (55% off vs 9,406.67 DA · Save 5,173.67 DA / $30.94).',
  },
  'prod-120': {
    title: '4-Piece Men\'s Black Skeleton Tonneau Watch & Accessories Set (75% Off)',
    categoryLabel: 'Featured Section',
    description:
      'Sleek 4-piece all-black men\'s set featuring a tonneau skeleton dial watch with colorful inner accents and silicone strap, braided chain bracelet, black stone pendant necklace, and engraved ring at a discounted price of 723.27 DA (75% off vs 2,928.82 DA · Save 2,205.55 DA / $5.29).',
  },
  'prod-121': {
    title: 'Rclock Men\'s Black Triangular Shield Sport Watch with Chronograph Sub-Dials (71% Off)',
    categoryLabel: 'Featured Section',
    description:
      'Bold all-black Rclock men\'s wristwatch with a distinctive triangular shield case, red tachymeter bezel numbers, carbon-fiber textured dial with triple chronograph sub-dials, and black metal link strap at a discounted price of 1,001.31 DA (71% off vs 3,508.12 DA · Save 2,506.81 DA / $7.32).',
  },
  'prod-122': {
    title: 'White Wide-Leg Baggy Sweatpants with Black Gothic Sword Graphic (59% Off)',
    categoryLabel: 'Apparel & Pants',
    description:
      'Clean white wide-leg drawstring sweatpants featuring an intricate black gothic sword & ornamental graphic print with Born to Die script along the leg at a discounted price of 3,556.68 DA (59% off vs 8,832 DA · Save 5,275.32 DA / $26.00).',
  },
  'prod-123': {
    title: 'Men\'s Black & Cream Colorblock Corduroy Hooded Overshirt (58% Off)',
    categoryLabel: 'T-Shirts Hub',
    description:
      'Ribbed black corduroy button-down hooded overshirt with contrasting cream corduroy hood, drawstring ties, chest pocket, and white buttons at a discounted price of 3,331.47 DA (58% off vs 8,028.18 DA · Save 4,696.71 DA / $24.35).',
  },
  'prod-124': {
    title: 'Light Blue Distressed Denim Hooded Jacket with 1976 New York Graphic (41% Off)',
    categoryLabel: 'T-Shirts Hub',
    description:
      'Washed light-blue streetwear denim jacket featuring a layered black fleece hood & cuffs, distressed sleeve pocket detail, and 1976 New York City skyline back print at a discounted price of 7,282 DA (41% off vs 12,555.17 DA · Save 5,273.17 DA / $53.22).',
  },
  'prod-125': {
    title: 'Black Wide-Leg Baggy Sweatpants with White Spider & Web Graphic (51% Off)',
    categoryLabel: 'Apparel & Pants',
    description:
      'Streetwear black wide-leg drawstring sweatpants featuring bold white spider and spiderweb graphic prints with gothic script detail at a discounted price of 3,074 DA (51% off vs 6,273.47 DA · Save 3,199.47 DA / $22.47).',
  },
  'prod-126': {
    title: 'Cream & Grey Colorblock Sherpa Fleece Hooded Winter Jacket (57% Off)',
    categoryLabel: 'T-Shirts Hub',
    description:
      'Cozy heavyweight sherpa fleece zip-up hooded jacket featuring cream-white and heather grey colorblocking, twin white sleeve stripes, embroidered back lettering, and a modern woven hem patch at a discounted price of 5,113.08 DA (57% off vs 12,074.15 DA · Save 6,961.07 DA / $37.37).',
  },
  'prod-127': {
    title: 'Black Wide-Leg Attack on Titan Anime Graphic Sweatpants (64% Off)',
    categoryLabel: 'Apparel & Pants',
    description:
      'Black baggy drawstring sweatpants featuring Attack on Titan (進撃の巨人) Japanese kanji typography, Scout Regiment Wings of Freedom crest, and Eren silhouette graphic at a discounted price of 1,719.5 DA (64% off vs 4,902.16 DA · Save 3,182.66 DA / $12.57).',
  },
  'prod-128': {
    title: 'Light Blue Distressed Denim Hooded Jacket with One Piece Zoro Graphic',
    categoryLabel: 'T-Shirts Hub',
    description:
      'Washed light-blue streetwear denim jacket layered with a crisp white fleece hood and cuffs, distressed pocket details, and a bold Roronoa Zoro (One Piece) anime back print priced at 686 DA ($5.01).',
  },
  'prod-129': {
    title: 'Slim Matte Black Protective Case for Samsung Galaxy Tab A11 8.7" (2025)',
    categoryLabel: 'Temu · Electronics',
    description:
      'Slim matte-black shock-resistant back shell case tailored for Samsung Galaxy Tab A11 8.7-inch (2025 models SM-X133, X135, X135F) with precision camera, speaker, and button cutouts (Case only, tablet not included) priced at 303.38 DA (€2.04).',
  },
  'prod-130': {
    title: '2-in-1 Tablet PC Kit with Wireless Keyboard & Textured Grey Folio Case',
    categoryLabel: 'Temu · Electronics',
    description:
      'Versatile 2-in-1 tablet bundle featuring a wide-view display, detachable black wireless Bluetooth keyboard, and textured grey protective folio cover with dual AI Camera cutout—ideal for study, productivity, and entertainment at 11,967.29 DA (€80.47).',
  },
  'prod-131': {
    title: "Luxury Dark Brown Cropped Faux Fur Winter Jacket (Women's Fashion)",
    categoryLabel: "Women's Fashion",
    description:
      "Plush chocolate-brown cropped faux fur winter coat with soft voluminous sleeves and structured collar—chic cold-weather women's outerwear from Temu priced at 4,083.78 DA (€27.46).",
  },
  'prod-132': {
    title: '10.1" Incell HD+ Android 16 Tablet Bundle (12GB RAM, 128GB ROM) + Keyboard, Mouse & Stylus',
    categoryLabel: 'Tech & Gadgets',
    description:
      'Complete 10.1-inch Incell HD+ Android 16 tablet kit with GMS certification, Widevine L1, 5G WiFi, 12GB RAM (4+8GB expandable), and 128GB ROM—bundled with wireless keyboard, wireless mouse, foldable protective stand case, stylus pen, screen protector, and Type-C cable from Temu at 10,264.47 DA (€69.02).',
  },
  'prod-133': {
    title: 'ITMEIPC Compact 7" Tablet PC (18.5 × 12 cm) with Dark Grey Foldable Folio Stand Case',
    categoryLabel: 'Tech & Gadgets',
    description:
      'Portable ITMEIPC compact tablet PC (18.5 × 12 cm / 7.28 × 4.72 in) paired with a textured dark-grey protective folio cover that folds into a desktop viewing stand with precision camera and speaker cutouts from Temu at 4,889.83 DA (€32.88).',
  },
  'prod-134': {
    title: 'Dual-Lens Car Dash Cam (1080P Front + 230° Rotatable 720P Cabin) with Night Vision & G-Sensor',
    categoryLabel: 'Tech & Gadgets',
    description:
      'Dual-camera car DVR dash cam featuring a 170° wide-angle 1080P front lens and a 230° rotatable 720P interior cabin camera with infrared Night Vision, Motion Detection, G-Sensor, Loop Recording, and windshield suction mount from Temu at 1,723.63 DA (€11.59).',
  },
  'prod-135': {
    title: 'Los Angeles 2-Piece Heather Grey Zip-Up Hoodie & Jogger Tracksuit Set',
    categoryLabel: 'T-Shirts Hub',
    description:
      'Matching 2-piece heather grey casual tracksuit featuring a full-zip drawstring hoodie with kangaroo pockets and elastic-waist jogger sweatpants accented with clean "LOS ANGELES" lettering, added to T-Shirts Hub at 3,233.12 DA (€21.74).',
  },
  'prod-136': {
    title: "Chic Cropped Double-Breasted Belted Trench Jacket — Espresso Brown (Women's Fashion)",
    categoryLabel: "Women's Fashion",
    description:
      "Structured espresso-brown women's cropped trench coat jacket crafted with a button-up funnel stand collar, double-breasted tortoiseshell buttons, raglan sleeves with cuff tabs, shoulder epaulettes, and matching waist tie belt from Temu at 2,532.66 DA (€17.03).",
  },
  'prod-137': {
    title: "Modest 2-Piece Taupe A-Line Dress & Contrast White-Collar Cropped Jacket Set (Women's Fashion)",
    categoryLabel: "Women's Fashion",
    description:
      "Refined 2-piece women's modest outfit in warm taupe-beige featuring a flowing sleeveless A-line dress paired with a matching cropped drawstring jacket with contrast crisp white shirt collar, ring zip pull, and elastic lantern cuffs from Temu at 3,334.24 DA (€22.42).",
  },
  'prod-138': {
    title: 'Cordless Handheld Mattress & Dust Mite Vacuum Cleaner (Deep Cyclone Suction)',
    categoryLabel: 'Tech & Gadgets',
    description:
      'Powerful cordless handheld bed and upholstery vacuum cleaner engineered with deep cyclonic suction to lift embedded dust, allergens, and dust mites from mattresses, pillows, and sofas—finished in champagne gold & matte black with a clear dust cup from Temu at 4,147.73 DA (€27.89).',
  },
  'prod-139': {
    title: "Women's Leopard Print Wide-Leg Trousers with Contrast White Side Stripes (Women's Fashion)",
    categoryLabel: "Women's Fashion",
    description:
      "Trendy women's relaxed wide-leg pants featuring a bold brown leopard print accented with sporty double white side stripes—effortless streetwear-chic comfort from Temu at 1,278.97 DA (€8.60).",
  },
  'prod-140': {
    title: "Women's Colorblock \"WARM HOURS\" 2-Piece Hoodie & Wide-Leg Tracksuit Set — Burgundy & Cream",
    categoryLabel: "Women's Fashion",
    description:
      "Cozy women's 2-piece burgundy and cream fleece loungewear tracksuit featuring a colorblock drawstring hoodie with \"WARM HOURS\" lettering and kangaroo pocket, paired with matching wide-leg side-panel sweatpants from Temu at 4,152.19 DA (€27.92).",
  },
  'prod-141': {
    title: "Women's Black White-Bow Graphic 2-Piece Hoodie & Wide-Leg Sweatpants Set",
    categoryLabel: "Women's Fashion",
    description:
      "Trendy black women's 2-piece fleece tracksuit set featuring a relaxed pullover hoodie with a crisp white coquette bow print and matching wide-leg drawstring sweatpants accented with white bow & statement lettering from Temu at 3,390.76 DA (€22.80).",
  },
  'prod-142': {
    title: "Women's Oversized Heather Grey Zip-Up Hoodie & Baggy Wide-Leg Sweatpants Set",
    categoryLabel: "Women's Fashion",
    description:
      "Heavyweight oversized women's 2-piece tracksuit in soft heather grey—featuring a relaxed full-zip drawstring hoodie and matching baggy wide-leg sweatpants for effortless everyday streetwear comfort from Temu at 5,471.31 DA (€36.79).",
  },
  'prod-143': {
    title: "Women's Minimalist Contrast 2-Piece White Hoodie & Black Wide-Leg Sweatpants Set",
    categoryLabel: "Women's Fashion",
    description:
      "Clean monochrome women's 2-piece loungewear set pairing a crisp solid white pullover hoodie with relaxed black wide-leg drawstring sweatpants for timeless daily style from Temu at 3,161.73 DA (€21.26).",
  },
  'prod-144': {
    title: "Women's Fleece-Lined 2-Piece Geometric Graphic Hoodie & Charcoal Jogger Set",
    categoryLabel: "Women's Fashion",
    description:
      "Warm fleece-lined women's OOTD 2-piece tracksuit pairing a crisp white drawstring hoodie with bold geometric mountain print and matching charcoal-black cuffed joggers with crisp side stripes from Temu at 3,146.86 DA (€21.16).",
  },
  'prod-145': {
    title: "Women's Blush Pink \"MILANO ITALIA\" 2-Piece Hoodie & Sweatpants Tracksuit Set",
    categoryLabel: "Women's Fashion",
    description:
      "Soft blush-pink women's 2-piece loungewear tracksuit featuring a cozy drawstring pullover hoodie with kangaroo pocket and matching relaxed sweatpants printed with chic \"MILANO ITALIA\" flag graphics from Temu at 3,396.71 DA (€22.84).",
  },
  'prod-146': {
    title: "Women's Beige & Heather Grey Colorblock Polo Sweatshirt & Wide-Leg Pants 2-Piece Set",
    categoryLabel: "Women's Fashion",
    description:
      "Chic women's 2-piece travel & everyday loungewear set in warm beige and heather grey—featuring a colorblock open polo-collar pullover sweatshirt paired with matching wide-leg side-stripe trousers accented with a subtle heart waist detail from Temu at 2,409.22 DA (€16.20).",
  },
  'prod-147': {
    title: "Women's Cozy Fuzzy Burgundy & Cream Striped Knit Crewneck Sweater",
    categoryLabel: "Women's Fashion",
    description:
      "Soft brushed fuzzy-knit women's winter pullover featuring bold horizontal burgundy wine and cream stripes, a classic ribbed crewneck, dropped shoulders, and ribbed cuffs & hem for warm everyday layering from Temu at 1,664.15 DA (€11.19).",
  },
  'prod-148': {
    title: 'Slim Metallic Grey Tablet PC with Wide Bezel-Less Display & Triple Rear Camera',
    categoryLabel: 'Tech & Gadgets',
    description:
      'Sleek metallic slate-grey tablet PC featuring a slim body, wide vivid narrow-bezel display, centered front camera for video calls, and a square triple-lens rear camera module with LED flash—ideal for study, work, and everyday streaming from Temu at 9,091.09 DA (€61.13).',
  },
  'prod-149': {
    title: 'SHARP AQUOS Flagship Smartphone with 1-Inch Camera Sensor (19mm F1.9 ASPH.) & Full Display',
    categoryLabel: 'Mobile Phones & Accessories',
    description:
      'Flagship SHARP AQUOS matte-black smartphone featuring a signature circular 1-inch professional image sensor camera module (19mm F1.9 ASPH.) with LED flash and an ultra-slim edge-to-edge front display with centered selfie punch-hole camera, from Mobile Phones & Accessories via Temu at 80,500.72 DA (€541.30).',
  },
  'prod-150': {
    title: 'Champagne Gold Mini Foldable Flip Phone with Outer Notification Display (59% OFF)',
    categoryLabel: 'Mobile Phones & Accessories',
    description:
      'Compact pocket-sized champagne-gold foldable clamshell flip phone with a dark sturdy hinge, outer mini status screen for calls, messages, and music icons, triple-lens-style camera module with LED flash, and tactile inner keypad from Mobile Phones & Accessories via Temu at 3,976.70 DA (€26.74 · 59% OFF).',
  },
  'prod-151': {
    title: 'ONEMYTH A17 Mini 3.0" HD Smartphone (2GB+16GB, 3G Network, 900mAh Battery)',
    categoryLabel: 'Mobile Phones & Accessories',
    description:
      'Pocket-friendly ONEMYTH A17 Mini smartphone featuring a 3.0-inch HD touchscreen, 2GB RAM + 16GB storage, 3G network support, 900mAh battery, and sleek triple-camera-style back available in multiple vibrant colors (orange, pink, navy, silver, black) from Mobile Phones & Accessories via Temu at 4,629.57 DA (€31.13).',
  },
  'prod-152': {
    title: '2-in-1 Aluminum Slotted Bracket & Invisible Fastener Punch Locator with Scale for 65mm Trimming Machine',
    categoryLabel: 'Tools & Hardware',
    description:
      'Precision 2-in-1 aluminum alloy slotted bracket and invisible fastener punch locator with built-in measurement scale for 65mm trimming machines, ideal for accurate wardrobe and cupboard panel slotting and joinery from Banggood at 2,324.57 DA (US$16.99).',
  },
  'prod-153': {
    title: 'Dust-Free Router Trimmer Base & Circle Cutting Jig with Adjustable Depth & Shield (64-65mm)',
    categoryLabel: 'Tools & Hardware',
    description:
      'Dust-free woodworking router trimmer base with circle cutting jig, adjustable milling knife depth control, and protective dust shield compatible with 64-65mm diameter trimmers from Banggood at 2,187.75 DA (US$15.99).',
  },
  'prod-154': {
    title: 'X56 6.75" 4G Rugged Smartphone (4GB RAM, 128GB ROM, Android 12.0, 4000mAh, Dual SIM, Octa-Core)',
    categoryLabel: 'Mobile Phones & Accessories',
    description:
      'Durable X56 4G rugged smartphone featuring a large 6.75-inch display, Android 12.0, 4GB RAM + 128GB ROM, MediaTek MT6762 Octa-Core processor, Dual SIM support, and 4000mAh battery from Mobile Phones & Accessories via Banggood at 19,153.43 DA (US$139.99).',
  },
  'prod-155': {
    title: 'SOYES M17 Pro Mini 4.0" 4G Smartphone (Android 12.0, 2GB+16GB / 3GB+64GB, 2000mAh, Face Unlock)',
    categoryLabel: 'Mobile Phones & Accessories',
    description:
      'Compact SOYES M17 Pro Mini 4G smartphone with a 4.0-inch screen, Android 12.0, 2GB+16GB or 3GB+64GB storage options, Dual SIM support, 2000mAh battery, 5MP HD camera, and facial recognition from Mobile Phones & Accessories via Banggood at 10,773.21 DA (US$78.74).',
  },
  'prod-156': {
    title: 'UNIWA F917 6.79" IP68 Waterproof 4G Rugged Smartphone (48MP, 8GB+128GB, 7500mAh, 33W, NFC, Helio G85)',
    categoryLabel: 'Mobile Phones & Accessories',
    description:
      'Rugged IP68 waterproof UNIWA F917 4G smartphone featuring a 6.79-inch display, 48MP main camera, Helio G85 processor, 8GB RAM + 128GB ROM, massive 7500mAh battery with 33W fast charging, and NFC from Mobile Phones & Accessories via Banggood at 28,730.83 DA (US$209.99).',
  },
  'prod-157': {
    title: 'ONEMYTH A19 PRO Mini 4.5" 4G Smartphone (Android 10.0, 2GB+16GB / 3GB+64GB, 2000mAh, Type-C)',
    categoryLabel: 'Mobile Phones & Accessories',
    description:
      'Unlocked compact ONEMYTH A19 PRO Mini 4G smartphone with a 4.5-inch screen, Android 10.0, Quad-Core processor, 2GB+16GB or 3GB+64GB storage options, Dual SIM support, 2MP camera, facial recognition, and 2000mAh battery with Type-C port from Mobile Phones & Accessories via Banggood at 9,336.60 DA (US$68.24).',
  },
  'prod-158': {
    title: 'Blackview HERO 10 6.9" 2.5K AMOLED Foldable Smartphone (36GB+256GB, 108MP, 45W, NFC, Helio G99)',
    categoryLabel: 'Mobile Phones & Accessories',
    description:
      'Flagship foldable Blackview HERO 10 4G smartphone featuring a 6.9-inch 2.5K AMOLED folding display, Helio G99 Octa-Core processor, up to 36GB RAM + 256GB storage, 108MP camera, 45W fast charging, and NFC from Mobile Phones & Accessories via Banggood at 73,881.43 DA (US$539.99).',
  },
  'prod-159': {
    title: 'SOYES XS15 Mini 3.0" Smartphone (2GB RAM, 16GB ROM, 1000mAh, Dual SIM, WiFi, GPS, Android 8.1)',
    categoryLabel: 'Mobile Phones & Accessories',
    description:
      'Ultra-compact SOYES XS15 Mini smartphone featuring a 3.0-inch screen, Android 8.1, Quad-Core processor, 2GB RAM + 16GB ROM, Dual SIM standby, 3G, WiFi, GPS, and 1000mAh battery from Mobile Phones & Accessories via Banggood at 5,608.25 DA (US$40.99).',
  },
  'prod-160': {
    title: 'ANBERNIC RG 55G1 5.5" Handheld Game Console (8+128GB, Snapdragon G1 Gen 2, Android 14.0, 6000mAh)',
    categoryLabel: 'Tech & Gadgets',
    description:
      'Basic Edition ANBERNIC RG 55G1 retro handheld game console with a 5.5-inch screen, Snapdragon G1 Gen 2 processor, Android 14.0, 8GB+128GB storage, 3D Hall Effect joysticks & triggers, active cooling, AI gaming assistant, and 6000mAh battery from Banggood at 30,509.49 DA (US$222.99).',
  },
  'prod-161': {
    title: 'G66 128GB 4K 3D TV Game Console with Dual Wireless Controllers (35,000+ Retro Games)',
    categoryLabel: 'Tech & Gadgets',
    description:
      'G66 quad-core open-source 4K 3D TV retro gaming console featuring 128GB storage preloaded with 35,000+ classic games and dual 2.4G wireless controllers for instant living-room multiplayer from Banggood at 6,839.63 DA (US$49.99).',
  },
  'prod-162': {
    title: 'MACHENIKE M721 Dual-Mode Gaming Mouse (10000 DPI, PixArt 3325, RGB, 1000Hz, 1000mAh Type-C)',
    categoryLabel: 'Tech & Gadgets',
    description:
      'Esports dual-mode MACHENIKE M721 PC gaming mouse featuring a PixArt 3325 sensor up to 10000 DPI, 1000Hz polling rate, RGB lighting, and a 1000mAh Type-C rechargeable battery offering up to 100 hours of playtime from Banggood at 5,471.43 DA (US$39.99).',
  },
  'prod-163': {
    title: 'ATTACK SHARK V6 Tri-Mode Gaming Mouse with RGB Charging Dock (PAW3311, 25000 DPI, 65g)',
    categoryLabel: 'Tech & Gadgets',
    description:
      'Ultra-lightweight 65g ATTACK SHARK V6 tri-mode esports gaming mouse featuring an RGB charging dock, PAW3311 optical sensor up to 25000 DPI, BK52820 MCU, and 1KHz return rate from Banggood at 5,745.07 DA (US$41.99).',
  },
  'prod-164': {
    title: 'MCHOSE A7 V3 Ultra+ Tri-Mode Wireless Gaming Mouse (PAW3955 Ti, 50000 DPI, 8K Polling, 59g)',
    categoryLabel: 'Tech & Gadgets',
    description:
      'Pro-grade 59g ultra-lightweight MCHOSE A7 V3 Ultra+ tri-mode wireless ergonomic gaming mouse equipped with a PAW3955 Ti sensor up to 50000 DPI and 8K polling rate from Banggood at 11,217.87 DA (US$81.99).',
  },
  'prod-165': {
    title: 'XUNFOX H16Pro Tri-Mode RGB Gaming Mouse with Digital Display (12000 DPI, Dual 1K, 70g)',
    categoryLabel: 'Tech & Gadgets',
    description:
      'Lightweight 70g XUNFOX H16Pro tri-mode RGB gaming mouse for PC and laptop featuring a built-in digital screen display, 800-12000 DPI adjustable sensitivity, and dual 1K return rate from Banggood at 3,145.49 DA (US$22.99).',
  },
  'prod-166': {
    title: 'HXSJ T90 2.4G Triple-Mode Wireless RGB Gaming Mouse (800-3600 DPI, 750mAh Type-C)',
    categoryLabel: 'Tech & Gadgets',
    description:
      'Ergonomic HXSJ T90 2.4G triple-mode wireless gamer mouse featuring adjustable 800-3600 DPI precision, vibrant RGB backlight, and a 750mAh Type-C rechargeable battery from Banggood at 2,461.39 DA (US$17.99).',
  },
  'prod-167': {
    title: 'AULA HERO68 XS Tri-Mode Magnetic Switch Keyboard (68 Keys, RGB, Dual 8K, 0.005RT, 6000mAh)',
    categoryLabel: 'Tech & Gadgets',
    description:
      'Ultra-responsive 68-key AULA HERO68 XS tri-mode RGB gaming keyboard with customized magnetic switches, Dual 8K polling rate, 0.005mm Rapid Trigger (RT), low latency, and 6000mAh battery from Banggood at 14,091.09 DA (US$102.99).',
  },
  'prod-168': {
    title: 'MCHOSE Mix87 Hall Effect Magnetic Switch Gaming Keyboard (Volume Knob, ARGB, Apollo Switch)',
    categoryLabel: 'Tech & Gadgets',
    description:
      'Wired esports MCHOSE Mix87 Hall Effect magnetic switch mechanical gaming keyboard featuring a dedicated volume knob, customizable ARGB lighting, and Apollo switches from Banggood at 13,270.17 DA (US$96.99).',
  },
  'prod-169': {
    title: 'AULA L99 Tri-Mode Mechanical Gaming Keyboard (IPS Touch Screen, 84 Keys, 8000mAh, Hot-Swap, RGB)',
    categoryLabel: 'Tech & Gadgets',
    description:
      'AULA L99 tri-mode esports mechanical gaming keyboard featuring an interactive IPS touch screen, 84 hot-swappable keys with gasket-mount structure, RGB backlighting, PBT keycaps, and an 8000mAh battery from Banggood at 18,469.33 DA (US$134.99).',
  },
  'prod-170': {
    title: "SHAARMS Luxury Men's Quartz Watch — Blue Dial & Two-Tone Gold/Silver Steel Strap (68% OFF)",
    categoryLabel: 'Touch of Style',
    description:
      "Stylish SHAARMS men's quartz wristwatch featuring a deep blue dial with Roman numerals, crystal hour markers, day & date display, faceted gold-tone bezel, and two-tone gold/silver stainless steel bracelet from Temu at 563.64 DA / €3.79 (68% OFF down from 1,739.99 DA / €11.70 — save 1,176.35 DA).",
  },
  'prod-171': {
    title: "Men's Colorblock Half-Zip Sherpa Fleece Pullover Jacket — Black & Charcoal Grey (65% OFF)",
    categoryLabel: 'T-Shirts Hub',
    description:
      "Warm men's sherpa fleece pullover jacket with a modern black and charcoal grey colorblock design, stand-up half-zip collar, crisp chest embroidery, and side pockets from Temu, added to T-Shirts Hub at 2,192.09 DA / €14.74 (65% OFF down from 6,234.23 DA / €41.92 — save 4,042.14 DA).",
  },
  'prod-172': {
    title: "Women's Oversized Knit Sweater Pullover — Heather Grey (65% OFF)",
    categoryLabel: "Women's Fashion",
    description:
      "Soft and cozy women's oversized knit sweater in heather grey featuring a crew neckline, relaxed lantern drop-shoulder sleeves with ribbed cuffs, and side hem slits from Temu at 2,785.48 DA / €18.73 (65% OFF down from 7,855.25 DA / €52.82 — save 5,069.77 DA).",
  },
  'prod-173': {
    title: "Women's Plush Faux-Fur Lined Hooded Winter Jacket — Black (67% OFF)",
    categoryLabel: "Women's Fashion",
    description:
      "Ultra-warm and soft women's winter parka jacket in sleek black with full-zip closure, plush beige faux-fur interior lining, and a cozy fur-trimmed hood from Temu at 3,714.96 DA / €24.98 (67% OFF down from 11,132.98 DA / €74.86 — save 7,418.02 DA).",
  },
  'prod-174': {
    title: "Women's Fuzzy Argyle Polo-Collar Knit Sweater — Ice Blue & Brown (66% OFF)",
    categoryLabel: "Women's Fashion",
    description:
      "Cozy fuzzy-knit women's winter sweater featuring a classic argyle diamond pattern in ice blue and chocolate brown, a stylish V-split polo collar, and ribbed cuffs and hem from Temu at 2,397.32 DA / €16.12 (66% OFF down from 6,982.28 DA / €46.95 — save 4,584.96 DA).",
  },
  'prod-175': {
    title: "Women's 2-Piece Cozy Knit Sweater & Wide-Leg Pants Set — Teddy Bear Print Brown (62% OFF)",
    categoryLabel: "Women's Fashion",
    description:
      "Cozy 2-piece women's winter lounge set in rich chocolate brown featuring a soft crewneck sweater and matching wide-leg pants with side pockets, both accented with an adorable plaid-bow teddy bear motif from Temu at 2,505.89 DA / €16.85 (62% OFF down from 6,533.15 DA / €43.93 — save 4,027.26 DA).",
  },
  'prod-176': {
    title: "Women's Oversized Black Faux-Leather Zip Bomber Jacket — Classic Collar (68% OFF)",
    categoryLabel: "Women's Fashion",
    description:
      "Sleek oversized women's black PU faux-leather jacket featuring a classic turn-down collar, full metal front zipper, buttoned cuffs, and elasticated hem for effortless streetwear styling from Temu at 3,032.35 DA / €20.39 (68% OFF down from 9,410.84 DA / €63.28 — save 6,378.49 DA).",
  },
  'prod-177': {
    title: 'dönabebe Black Faux-Leather Zip Bomber Jacket — Ribbed Collar & Cuffs (67% OFF)',
    categoryLabel: 'T-Shirts Hub',
    description:
      'Stylish dönabebe black PU faux-leather bomber jacket for boys and youth featuring a full-zip front closure, ribbed baseball collar, cuffs and hem, plus functional welt side pockets from Temu at 1,177.84 DA / €7.92 (67% OFF down from 3,578.14 DA / €24.06 — save 2,400.30 DA).',
  },
  'prod-178': {
    title: "Women's Black Baggy Wide-Leg Cargo Pants — Diagonal Zip Pockets & D-Rings (65% OFF)",
    categoryLabel: "Women's Fashion",
    description:
      "Trendy women's black wide-leg baggy cargo pants featuring an elasticated button-front waist with silver D-ring hardware, upper flap cargo pockets, and lower diagonal silver-zippered pockets for effortless streetwear styling from Temu at 1,922.92 DA / €12.93 (65% OFF down from 5,508.49 DA / €37.04 — save 3,585.57 DA).",
  },
  'prod-179': {
    title: "Men's 2-Piece Waffle-Knit Sweatshirt & Black Jogger Tracksuit Set (68% OFF)",
    categoryLabel: 'T-Shirts Hub',
    description:
      "Stylish men's 2-piece casual outfit pairing a white waffle-textured crewneck long-sleeve sweatshirt with contrast black collar and hem trim, alongside matching black drawstring jogger sweatpants with cuffed ankles from Temu at 2,681.37 DA / €18.03 (68% OFF down from 8,285.05 DA / €55.71 — save 5,603.68 DA).",
  },
  'prod-180': {
    title: "Men's 2-Piece Black CHICAGO Print Sweatshirt & Jogger Tracksuit Set (60% OFF)",
    categoryLabel: 'T-Shirts Hub',
    description:
      "Streetwear-inspired men's 2-piece black textured casual set featuring a long-sleeve crewneck sweatshirt with bold white Gothic CHICAGO lettering and layered white inner hem, paired with matching black drawstring jogger sweatpants from Temu at 3,529.06 DA / €23.73 (60% OFF down from 8,862.07 DA / €59.59 — save 5,333.01 DA).",
  },
  'prod-181': {
    title: 'Tempered Glass Screen & Lens Protector Kit for DJI Osmo Pocket 3 (70% OFF)',
    categoryLabel: 'Extra Deals Hub',
    description:
      'Ultra-clear 9H tempered glass screen protector and camera lens film set tailored for DJI Osmo Pocket 3, shielding both the rotating touchscreen and gimbal lens from scratches, dust, and impacts with crystal transparency from Temu at 203.74 DA / €1.37 (70% OFF down from 678.15 DA / €4.56 — save 474.41 DA).',
  },
  'prod-182': {
    title: "Men's 2-Piece Los Angeles 79 Pinstripe Jersey T-Shirt & Shorts Set (61% OFF)",
    categoryLabel: 'T-Shirts Hub',
    description:
      "Streetwear-inspired men's 2-piece summer outfit featuring a white vertical-pinstripe crewneck short-sleeve jersey tee with black trim and bold Los Angeles 79 graphics, paired with matching drawstring athletic shorts from Temu at 1,331.02 DA / €8.95 (61% OFF down from 3,450.24 DA / €23.20 — save 2,119.22 DA).",
  },
  'prod-183': {
    title: "Women's Embroidered Sun, Moon & Moth Knitted V-Neck Cardigan Sweater (66% OFF)",
    categoryLabel: "Women's Fashion",
    description:
      "Cozy dark navy women's knitted V-neck button-up cardigan featuring whimsical celestial and botanical embroidery—golden suns, crescent moons, stars, sage-green moths, and leaves across the front and ribbed balloon sleeves from Temu at 2,383.94 DA / €16.03 (66% OFF down from 6,997.15 DA / €47.05 — save 4,613.21 DA).",
  },
  'prod-184': {
    title: "Boys' 3-Pack Mock-Neck Long-Sleeve Pullover T-Shirts (White, Khaki, Black · 67% OFF)",
    categoryLabel: 'T-Shirts Hub',
    description:
      "Versatile 3-pack of boys' casual long-sleeve mock-neck pullover tops in classic white, khaki beige, and black, finished with a neat 'YOU ARE SUPER COOL TODAY' woven hem patch for effortless autumn and winter layering from Temu at 1,577.89 DA / €10.61 (67% OFF down from 4,718.80 DA / €31.73 — save 3,140.91 DA).",
  },
  'prod-185': {
    title: "Girls' 2-Piece Cherry Embroidered Pink Waffle Pullover & Denim Jeans Set (68% OFF)",
    categoryLabel: "Women's Fashion",
    description:
      "Sweet 2-piece outfit for girls pairing a pastel pink waffle-knit long-sleeve V-neck pullover with a layered white shirt collar and cherry embroidery alongside matching paper-bag waist blue denim jeans with embroidered cherries from Temu at 1,671.58 DA / €11.24 (68% OFF down from 5,209.57 DA / €35.03 — save 3,537.99 DA).",
  },
  'prod-186': {
    title: "Men's Black Y2K Gothic Cybersigilism Graphic Zip-Up Hoodie Jacket (65% OFF)",
    categoryLabel: 'T-Shirts Hub',
    description:
      "Edgy Y2K streetwear black full-zip hoodie featuring bold symmetrical white gothic tribal/cybersigilism graphics across the chest and sleeves, drawstring hood, split kangaroo pockets, and ribbed cuffs from Temu at 2,241.17 DA / €15.07 (65% OFF down from 6,421.62 DA / €43.18 — save 4,180.45 DA).",
  },
  'prod-187': {
    title: "Men's Dark Grey Wide-Leg Bubble Letter Graphic Sweatpants — Double Waistband (70% OFF)",
    categoryLabel: 'Apparel & Pants',
    description:
      "Streetwear-style men's charcoal grey wide-leg straight sweatpants with a layered white faux-waistband ('FASHION' woven patch), crisp white drawstring, and oversized white wraparound bubble-letter graphics from Temu at 1,722.15 DA / €11.58 (70% OFF down from 5,786.59 DA / €38.91 — save 4,064.44 DA).",
  },
  'prod-188': {
    title: "Men's Burgundy Thermal Fleece-Lined Crewneck Winter Sweatshirt (66% OFF)",
    categoryLabel: 'T-Shirts Hub',
    description:
      "Warm men's winter crewneck pullover in deep burgundy featuring minimal white script embroidery on the chest and a thick, plush beige sherpa fleece interior lining for cozy cold-weather insulation from Temu at 2,438.97 DA / €16.40 (66% OFF down from 7,133.97 DA / €47.97 — save 4,695.00 DA).",
  },
  'prod-189': {
    title: 'ENJOYWOOD Adjustable 2-in-1 Invisible Fastener Slotting Bracket & Mortising Jig for Wood Trimmer Router (55% OFF)',
    categoryLabel: 'Tools & Hardware',
    description:
      'Precision-machined ENJOYWOOD adjustable 2-in-1 aluminum invisible fastener slotting bracket and drawer handle punching template for wood trimmers and routers, featuring an engraved millimeter scale and knurled brass thumbscrews from Banggood at 2,461.39 DA / US$17.99 (55% OFF down from 5,471.43 DA / US$39.99 — save 3,010.04 DA).',
  },
  'prod-190': {
    title: 'ENJOYWOOD Bench-Top Router Table Workbench with Miter Gauge, Profile Fence & Dust Port (38% OFF)',
    categoryLabel: 'Tools & Hardware',
    description:
      'Heavy-duty ENJOYWOOD bench-top router table workbench compatible with most routers, equipped with an anodized aluminum profile fence system, precision miter gauge, transparent bit guard, integrated dust collection port, and rigid steel stand from Banggood at 34,203.63 DA / US$249.99 (38% OFF down from 54,726.63 DA / US$399.99 — save 20,523.00 DA).',
  },
  'prod-191': {
    title: 'ENJOYWOOD Hooked On Wood Precision Router Table Rail Coping Sled for Cabinet Doors & Drawers (47% OFF)',
    categoryLabel: 'Tools & Hardware',
    description:
      'Precision ENJOYWOOD × Hooked On Wood safety rail coping sled for router tables, engineered for clean, tear-free tenon and rail coping cuts on cabinet door joints and drawer fronts, featuring dual quick-release toggle clamps, clear acrylic guide fence, and ergonomic push knobs from Banggood at 17,785.23 DA / US$129.99 (47% OFF down from 33,348.51 DA / US$243.74 — save 15,563.28 DA).',
  },
  'prod-192': {
    title: 'HONGDUI H040 BenchTop Quick-Mount MFT Hinge System for T-Slot Tracks, Woodworking & Routing',
    categoryLabel: 'Tools & Hardware',
    description:
      'Universal precision-machined aluminum and stainless steel HONGDUI H040 BenchTop quick-mount MFT hinge system compatible with T-slot extrusion tracks and major guide rails (Mafell, Makita, Festool, DeWalt, Bosch), delivering repeatable quad-setup alignment for woodworking and routing from Banggood at 25,447.15 DA / US$185.99.',
  },
  'prod-193': {
    title: 'X10 Ultra 128GB 3D 4K Retro TV Game Stick with 4 Wireless Controllers & 50,000+ Games (Flash Deal)',
    categoryLabel: 'Computers & Gaming',
    description:
      'Plug-and-play X10 Ultra 4K HDR 3D retro TV video game stick powered by S905X3 with 128GB storage preloaded with 50,000+ classic games across 50+ emulators, bundled with four 2.4G wireless controllers, dual USB receivers, and HDMI cable from Banggood Flash Deals at 9,712.85 DA / US$70.99 (5% OFF down from 10,260.13 DA / US$74.99 — save 547.28 DA).',
  },
  'prod-194': {
    title: 'X10 Pro 128GB 4K Retro TV Game Stick with Dual 2.4G Wireless Controllers & 50,000+ Games (Flash Deal)',
    categoryLabel: 'Computers & Gaming',
    description:
      'Plug-and-play X10 Pro 4K Ultra HD 3D retro TV game stick running EmuELEC 4.7 with 128GB storage preloaded with 50,000+ classic games, HD HDMI output, and dual 2.4G wireless gamepads bundled with USB receiver and power cables from Banggood Flash Deals at 6,702.81 DA / US$48.99 (18% OFF down from 8,207.83 DA / US$59.99 — save 1,505.02 DA).',
  },
  'prod-195': {
    title: 'M66 128GB 4K HD Retro TV Game Console Stick with Dual 2.4G Wireless Controllers & 30+ Emulators (Flash Deal)',
    categoryLabel: 'Computers & Gaming',
    description:
      'Plug-and-play M66 4K HD retro TV gaming stick powered by a Linux system supporting 30+ classic emulators including PSP with 128GB storage, bundled with dual red and sky-blue 2.4G wireless controllers, HDMI extension cable, and USB-C power cord from Banggood Flash Deals at 7,523.73 DA / US$54.99.',
  },
  'prod-196': {
    title: 'G66 128GB Quad-Core 4K 3D Retro TV Game Console with Dual Wireless Controllers & 35,000+ Games (Flash Deal)',
    categoryLabel: 'Computers & Gaming',
    description:
      'Quad-core G66 retro TV gaming console running an open-source system with 4K 3D output and 128GB storage preloaded with 35,000+ classic games, bundled with dual red and sky-blue wireless controllers for effortless living-room multiplayer from Banggood Flash Deals at 6,839.63 DA / US$49.99.',
  },
  'prod-197': {
    title: 'CX-268 Wireless Gaming Controller with Smart Interactive Display, Hall Joysticks & RGB (26% OFF)',
    categoryLabel: 'Tech & Gadgets',
    description:
      'Pro CX-268 wireless gamepad featuring a built-in smart interactive display, drift-free Hall Effect joysticks and triggers, RGB joystick rings, dual vibration, Turbo mode, programmable back buttons, and a 1000mAh battery compatible with PS4, Switch, PC, Android, and iOS from Banggood at 4,650.51 DA / US$33.99 (26% OFF down from 6,292.35 DA / US$45.99 — save 1,641.84 DA).',
  },
  'prod-198': {
    title: 'M8 Pro 128GB 4K HD TV Game Console with Dual 2.4G Wireless Controllers & 40,000+ Games (Flash Deal · 8% OFF)',
    categoryLabel: 'Computers & Gaming',
    description:
      'Plug-and-play M8 Pro 4K Ultra HD TV classic arcade console running open-source Linux with 128GB storage preloaded with 40,000+ retro games, bundled with dual white-and-black 2.4G wireless controllers, HDMI extension cable, and USB power cable from Banggood Flash Deals at 5,060.97 DA / US$36.99 (8% OFF down from 5,471.43 DA / US$39.99 — save 410.46 DA).',
  },
  'prod-199': {
    title: 'Blitzwolf BW-S31 240W 6-Port GaN USB PD Desktop Fast Charging Station with Digital Display (46% OFF)',
    categoryLabel: 'Mobile Phones & Accessories',
    description:
      'High-power Blitzwolf BW-S31 240W GaN desktop charging station featuring a live digital wattage display, touch LED ambient lamp, and 6 ports (4x USB-C up to 140W/65W + 2x USB-A 60W QC/PD) built for iPhone 16/15/14/13 Pro Max, MacBook Pro, AirPods, and Apple Watch from Banggood at 5,745.07 DA / US$41.99 (46% OFF down from 10,567.98 DA / US$77.24 — save 4,822.91 DA).',
  },
  'prod-200': {
    title: 'BlitzWolf BW-S33 420W 8-Port GaN USB PD Desktop Fast Charging Station with LCD Display (Coupon BG0e4721)',
    categoryLabel: 'Mobile Phones & Accessories',
    description:
      'Flagship BlitzWolf BW-S33 420W GaN desktop charging station with a smart per-port digital LCD wattage display and 8 high-speed ports (2x 140W USB-C, 4x 100W USB-C, and 2x 60W QC USB-A) for simultaneous fast charging of smartphones, laptops, tablets, and accessories from Banggood (Coupon BG0e4721) at 7,592.14 DA / US$55.49.',
  },
  'prod-201': {
    title: 'BlitzWolf BW-EC2 8-in-1 4000W EU Wall Cube Socket Extender with 4 AC + 2 USB-C + 2 USB-A (37% OFF)',
    categoryLabel: 'Mobile Phones & Accessories',
    description:
      'Compact BlitzWolf BW-EC2 8-in-1 EU-plug wall cube power outlet extender rated up to 4000W with an integrated master power switch, 4 AC Schuko outlets, 2 USB-C ports, and 2 USB-A ports for phones, bedrooms, desks, and travel from Banggood at 2,598.21 DA / US$18.99 (37% OFF down from 4,103.23 DA / US$29.99 — save 1,505.02 DA).',
  },
  'prod-202': {
    title: 'Bakeey WLX-60E 210W 6-Port GaN Desktop Charging Station with Dual Retractable USB-C Cables (24% OFF)',
    categoryLabel: 'Mobile Phones & Accessories',
    description:
      'Innovative Bakeey WLX-60E 210W GaN desktop charging station (EU Plug) featuring dual built-in retractable 30W USB-C stretching cables plus 3x USB-C ports (up to 45W) and 1x 30W USB-A port for iPhone 17/16/15/14, Huawei, OPPO, and VIVO devices from Banggood at 6,155.53 DA / US$44.99 (24% OFF down from 8,071.01 DA / US$58.99 — save 1,915.48 DA).',
  },
  'prod-203': {
    title: 'BlitzWolf BW-S30 175W 6-Port GaN USB PD Slim Desktop Fast Charger with Digital Display (Coupon BG0c3ed8)',
    categoryLabel: 'Mobile Phones & Accessories',
    description:
      'Ultra-slim BlitzWolf BW-S30 175W GaN desktop charger featuring a front LED wattage display and 6 high-output ports (3x 100W USB-C, 1x 20W USB-C, and 2x 60W USB-A) for simultaneous fast charging of phones, tablets, and laptops from Banggood (Coupon BG0c3ed8) at 4,308.46 DA / US$31.49.',
  },
  'prod-204': {
    title: 'Portable Deep-Tissue Electric Massage Gun with 4 Interchangeable Heads & USB-C (65% OFF)',
    categoryLabel: 'Tech & Gadgets',
    description:
      'Sleek matte-black and champagne-gold portable fascia massage gun featuring 6 adjustable speed levels with a blue LED indicator, USB Type-C charging port, and 4 interchangeable massage heads (round, U-fork, flat, and bullet) for muscle recovery and tension relief from Temu at 1,634.40 DA / €10.99 (65% OFF down from 4,711.37 DA / €31.68 — save 3,076.97 DA).',
  },
  'prod-205': {
    title: 'Ultra-Lightweight 274g White RGB Gaming Headset with 50mm Drivers & Noise-Canceling Mic (63% OFF)',
    categoryLabel: 'Tech & Gadgets',
    description:
      'Featherlight 274g white RGB over-ear gaming headset built with 50mm deep-bass drivers, an omnidirectional noise-canceling microphone, plush memory foam ear cushions, and adjustable headband—compatible with PC, PS4, PS5, Xbox, and Nintendo Switch from Temu at 1,836.66 DA / €12.35 (63% OFF down from 4,990.96 DA / €33.56 — save 3,154.30 DA).',
  },
  'prod-206': {
    title: 'HXSJ 2-in-1 RGB Gaming Combo: 35-Key One-Handed Keypad with Wrist Rest & Honeycomb Mouse (64% OFF)',
    categoryLabel: 'Tech & Gadgets',
    description:
      'Complete HXSJ 2-in-1 wired RGB gaming bundle pairing a 35-key black one-handed gaming keypad with ergonomic palm rest and rainbow backlighting alongside a lightweight white honeycomb-shell RGB gaming mouse with DPI button and glowing scroll wheel from Temu at 2,538.61 DA / €17.07 (64% OFF down from 7,061.10 DA / €47.48 — save 4,522.49 DA).',
  },
  'prod-207': {
    title: 'T-WOLF TF880 5-in-1 RGB Gaming Bundle: Keyboard, Mouse, Headset, Dual Speakers & Mouse Pad (63% OFF)',
    categoryLabel: 'Tech & Gadgets',
    description:
      'All-in-one T-WOLF TF880 5-piece PC gaming desk kit including a full-size 104-key rainbow RGB keyboard, crackle-light RGB gaming mouse, padded RGB gaming headset with microphone, dual blue-LED desktop stereo speakers, and matching wolf-emblem mouse mat from Temu at 5,753.88 DA / €38.69 (63% OFF down from 15,500.81 DA / €104.23 — save 9,746.93 DA).',
  },
  'prod-208': {
    title: 'QEOME Racing Game Steering Wheel with Built-In Gear Shifter & LED Indicators (54% OFF)',
    categoryLabel: 'Tech & Gadgets',
    description:
      'Immersive QEOME D-shaped sim racing steering wheel featuring metallic silver faceplate accents, full D-pad and action buttons, blue LED status indicators, and an integrated manual gear shifter lever for realistic driving games from Temu at 15,161.74 DA / €101.95 (54% OFF down from 33,059.88 DA / €222.30 — save 17,898.14 DA).',
  },
  'prod-209': {
    title: 'Beast of Reincarnation — PlayStation 5 (PS5) Physical Boxed Edition (73% OFF)',
    categoryLabel: 'PS5 Games',
    description:
      'Physical boxed PlayStation 5 edition of Beast of Reincarnation developed by Game Freak and published with Fictions & Happinet, featuring evocative forest artwork of a lone warrior and white wolf companion from Temu at 4,174.50 DA / €28.07 (73% OFF down from 15,594.51 DA / €104.86 — save 11,420.01 DA).',
  },
  'prod-210': {
    title: 'Resonance: A Plague Tale Legacy — PlayStation 5 (PS5) Physical Boxed Edition (76% OFF)',
    categoryLabel: 'PS5 Games',
    description:
      'Physical boxed PlayStation 5 edition of Resonance: A Plague Tale Legacy developed by Asobo Studio and published by Focus Entertainment (PEGI 16) from Temu at 5,330.03 DA / €35.84 (76% OFF down from 21,800.48 DA / €146.59 — save 16,470.45 DA).',
  },
  'prod-211': {
    title: 'Crimson Desert — PlayStation 5 (PS5) Physical Boxed Edition (42% OFF)',
    categoryLabel: 'PS5 Games',
    description:
      'Physical boxed PlayStation 5 edition of Crimson Desert, the open-world action-adventure epic developed and published by Pearl Abyss (CERO Z) from Temu at 10,346.27 DA / €69.57 (42% OFF down from 17,927.88 DA / €120.55 — save 7,581.61 DA).',
  },
  'prod-212': {
    title: '3D Virtual Reality VR Headset Glasses with Adjustable Lens Dials & Soft Cushion (65% OFF)',
    categoryLabel: 'Tech & Gadgets',
    description:
      'Immersive 3D VR virtual reality headset for smartphones featuring dual-axis IPD and focal distance adjustment wheels, breathable cushioned face padding, and an adjustable elastic head strap for 3D movies and VR gaming from Temu at 1,336.97 DA / €8.99 (65% OFF down from 3,817.58 DA / €25.67 — save 2,480.61 DA).',
  },
  'prod-213': {
    title: "Men's Black Breathable Polo Shirt with White-Trimmed Collar & Horse Emblem (60% OFF)",
    categoryLabel: 'T-Shirts Hub',
    description:
      "Classic men's short-sleeve black polo shirt featuring a crisp white-tipped fold-over collar, 3-button placket, and white embroidered horse logo on lightweight breathable stretch polyester fabric from Temu at 765.89 DA / €5.15 (60% OFF down from 1,925.89 DA / €12.95 — save 1,160.00 DA).",
  },
  'prod-214': {
    title: "AURIONN D2 B237 Men's Sport Quartz Watch with Royal Blue Dial & Silicone Strap (68% OFF)",
    categoryLabel: 'Touch of Style',
    description:
      "Sporty AURIONN D2 B237 men's quartz wristwatch featuring a matte black case, deep sunray blue dial with three subdials, luminous hands and baton indices, and a navy blue silicone strap (box not included) from Temu at 348.00 DA / €2.34 (68% OFF down from 1,093.07 DA / €7.35 — save 745.07 DA).",
  },
  'prod-215': {
    title: 'GameSir Tegenaria Lite Wired Symmetric Game Controller (Retro Grey / White · 66% OFF)',
    categoryLabel: 'Tech & Gadgets',
    description:
      'GameSir Tegenaria Lite wired symmetric gaming controller in classic retro styling featuring dual symmetrical analog sticks, responsive D-pad, Capture/Home/M buttons, and low-latency wired USB connection for PC and compatible platforms from Temu at 1,891.69 DA / €12.72 (66% OFF down from 5,591.77 DA / €37.60 — save 3,700.08 DA).',
  },
  'prod-216': {
    title: "Men's 2-Piece White Gothic Y2K Streetwear Outfit: Graphic Tee & Sweatpants (60% OFF)",
    categoryLabel: 'T-Shirts Hub',
    description:
      "Crisp white 2-piece men's streetwear tracksuit set featuring a relaxed short-sleeve crewneck T-shirt with chest, sleeve, and bold back gothic winged graphic prints, paired with matching drawstring wide-leg sweatpants from Temu at 2,473.17 DA / €16.63 (60% OFF down from 6,180.69 DA / €41.56 — save 3,707.52 DA).",
  },
  'prod-217': {
    title: '65% Compact 68-Key Wired Mechanical Gaming Keyboard (Blue Switches, Ice-Blue LED & Wave Art · 63% OFF)',
    categoryLabel: 'Tech & Gadgets',
    description:
      'Compact 65% 68-key wired USB-C mechanical gaming keyboard featuring clicky Blue switches, ice-blue LED backlighting, black-and-white dual-tone keycaps with Japanese Great Wave & Sun artwork on the Spacebar and Esc key (plus spare blank keycaps and puller included) from Temu at 3,386.29 DA / €22.77 (63% OFF down from 9,140.17 DA / €61.46 — save 5,753.88 DA).',
  },
  'prod-218': {
    title: "Men's Purple & Black Fake 2-Piece Long-Sleeve Streetwear Tee with Star Graphic (62% OFF)",
    categoryLabel: 'T-Shirts Hub',
    description:
      "Trendy men's Y2K streetwear long-sleeve pullover tee featuring a fake two-piece layered look with a deep purple body, contrasting black long sleeves, crewneck collar, and distressed black star & WISDOM chest print from Temu at 1,131.74 DA / €7.61 (62% OFF down from 2,950.55 DA / €19.84 — save 1,818.81 DA).",
  },
  'prod-219': {
    title: "Men's Cream Cable-Knit Half-Zip Polo Collar Sweater (Old Money Style · 65% OFF)",
    categoryLabel: 'T-Shirts Hub',
    description:
      "Classic Old Money style men's cable-knit pullover sweater in cream white featuring a textured braided knit pattern, fold-over polo collar, quarter-zip placket with leather pull tab, and ribbed cuffs & hem (sweater only) from Temu at 2,492.50 DA / €16.76 (65% OFF down from 7,037.31 DA / €47.32 — save 4,544.81 DA).",
  },
  'prod-220': {
    title: 'GTA VI (Grand Theft Auto 6) Pastel Pink Pullover Gaming Hoodie with Sleeve & Hood Prints (62% OFF)',
    categoryLabel: 'T-Shirts Hub',
    description:
      'Pastel pink fleece pullover gaming hoodie featuring the vibrant Vice City gradient Grand Theft Auto VI logo on the chest, bold sleeve typography prints along both arms, a matching mini VI logo on the back of the hood, white drawstrings, and a front kangaroo pocket from Temu at 1,827.74 DA / €12.29 (62% OFF down from 4,764.91 DA / €32.04 — save 2,937.17 DA).',
  },
  'prod-221': {
    title: "Men's White Long-Sleeve Designer Shirt with Asymmetric Tie Strap & Black Necktie (62% OFF)",
    categoryLabel: 'T-Shirts Hub',
    description:
      "Crisp white men's tailored long-sleeve button-down dress shirt featuring a structured pointed collar, buttoned cuffs, a signature asymmetric buttoned front overlay strap, and a coordinated black necktie for modern smart-casual and formal looks from Temu at 1,442.56 DA / €9.70 (62% OFF down from 3,762.55 DA / €25.30 — save 2,319.99 DA).",
  },
  'prod-222': {
    title: 'Wired RGB Mecha Gaming Mouse with 4-Level 3200 DPI & Braided USB Cable (64% OFF)',
    categoryLabel: 'Tech & Gadgets',
    description:
      'Ergonomic wired FPS gaming mouse featuring a matte black & chrome mecha chassis, vibrant RGB LED accent lighting, glowing scroll wheel, 4 adjustable DPI levels (1200/1800/2400/3200 DPI), side macro buttons, and a durable braided USB cable from Temu at 792.66 DA / €5.33 (64% OFF down from 2,203.99 DA / €14.82 — save 1,411.33 DA).',
  },
  'prod-223': {
    title: '11-in-1 Aluminum USB-C Hub Docking Station (4K HDMI, VGA, RJ45 Ethernet, SD/TF & PD · 64% OFF)',
    categoryLabel: 'Tech & Gadgets',
    description:
      'Sleek brushed aluminum 11-in-1 USB-C multiport adapter hub equipped with 4K Ultra HD HDMI, VGA display output, RJ45 Gigabit Ethernet port, multiple USB-A ports, SD & MicroSD card readers, 3.5mm audio jack, and USB-C PD pass-through charging for laptops, tablets, and phones from Temu at 871.48 DA / €5.86 (64% OFF down from 2,441.94 DA / €16.42 — save 1,570.46 DA).',
  },
  'prod-224': {
    title: '10-Inch Android 16 Tablet 2-in-1 Bundle (26GB RAM / 128GB ROM + Keyboard, Mouse, Case & Stylus · 51% OFF)',
    categoryLabel: 'Tech & Gadgets',
    description:
      'Complete 10-inch Android 16 2-in-1 tablet PC featuring 26GB RAM (6+20GB expanded) and 128GB internal storage, bundled with a wireless Bluetooth keyboard, wireless mouse, tri-fold stand protective case, screen protector, touch stylus pen, and USB-C cable from Temu at 10,673.45 DA / €71.77 (51% OFF down from 21,978.94 DA / €147.79 — save 11,305.49 DA).',
  },
  'prod-225': {
    title: 'RGB Racing Steering Wheel Set with 6-Speed H-Pattern Shifter, Dual Pedals & Paddle Shifters (39% OFF)',
    categoryLabel: 'Tech & Gadgets',
    description:
      'Immersive simulation racing steering wheel bundle featuring a perforated grip wheel with red center stripe, RGB center halo ring, metallic dual paddle shifters, full directional & action controls, an external 6-speed H-pattern manual gear shifter unit, and a dual-pedal floor base with fold-out heel rest from Temu at €135.47 (39% OFF down from €223.53).',
  },
  'prod-226': {
    title: 'VRG Pro 3D Virtual Reality Headset with Integrated Stereo Headphones for Racing Games & Cinema (62% OFF)',
    categoryLabel: 'Tech & Gadgets',
    description:
      'Immersive VRG Pro 3D VR headset built for smartphones, featuring integrated over-ear stereo surround headphones, a padded adjustable head strap, and wide-field HD optical lenses for 3D gaming and home cinema from Temu at €25.03 (62% OFF down from €65.17).',
  },
};

export function getLocalizedProductFields(
  product: Product,
  lang: StoreLang,
  translatedMap?: Record<string, TranslatedProductCopy>,
): LocalizedProductCopy {
  if (isArabicLang(lang)) {
    return {
      title: product.title,
      categoryLabel: product.categoryLabel,
      description: product.description,
    };
  }
  const baseEn = PRODUCT_EN[product.id];
  const dynamic = translatedMap?.[product.id];
  if (dynamic && (dynamic.title || dynamic.description || dynamic.categoryLabel)) {
    return {
      title: dynamic.title || baseEn?.title || product.title,
      categoryLabel:
        dynamic.categoryLabel || baseEn?.categoryLabel || product.categoryLabel,
      description: dynamic.description || baseEn?.description || product.description,
    };
  }
  if (baseEn) {
    return baseEn;
  }
  return {
    title: product.title,
    categoryLabel: product.categoryLabel,
    description: product.description,
  };
}

interface LocalizedFragranceCopy {
  title: string;
  subtitle: string;
}

const FRAGRANCE_EN: Record<string, LocalizedFragranceCopy> = {
  'perfume-lucent': {
    title: 'Lucent Eau de Parfum',
    subtitle:
      'Refined luxury fragrance crafted with a balanced, elegant scent profile suited for both daily wear and special occasions.',
  },
  'perfume-signature-2': {
    title: 'Jaguar Classic Black EDT (100ml)',
    subtitle:
      'Timeless men’s Eau de Toilette (100ml) blending crisp freshness with warm aromatic notes for everyday wear and evenings.',
  },
  'perfume-signature-3': {
    title: 'Lattafa Qimmah EDP (100ml)',
    subtitle:
      'Rich oriental Eau de Parfum (100ml) offering deep, luxurious notes and long-lasting sillage for memorable occasions.',
  },
  'perfume-signature-4': {
    title: 'Villain Snake EDP (100ml)',
    subtitle:
      'Bold men’s Eau de Parfum (100ml) featuring intense, captivating notes and strong longevity ideal for night outs.',
  },
  'perfume-signature-5': {
    title: 'U Noir Nectar of Oud EDP (80ml)',
    subtitle:
      'Opulent oriental Eau de Parfum (80ml) combining smoky oud, velvet rose, and red berries for lasting distinction.',
  },
  'perfume-signature-6': {
    title: 'Villain Smoked Oud EDP (100ml)',
    subtitle:
      'Warm smoked oriental Eau de Parfum (100ml) crafted with rich agarwood and incense for powerful evening presence.',
  },
  'perfume-signature-7': {
    title: 'Beardo Whisky Smoke EDP (50ml)',
    subtitle:
      'Warm woody men’s Eau de Parfum (50ml) infused with smoky cedarwood and rich spices for bold evening wear.',
  },
  'perfume-signature-8': {
    title: 'Versace Eros',
    subtitle:
      'Iconic luxury men’s fragrance from Versace blending vibrant mint, smooth vanilla, and refined cedarwood.',
  },
  'perfume-signature-9': {
    title: 'Afnan 9pm Night Out Extrait (100ml)',
    subtitle:
      'High-concentration Extrait de Parfum (100ml) delivering magnetic evening warmth and all-night longevity.',
  },
  'perfume-signature-10': {
    title: 'Afnan Supremacy Tapis Rouge',
    subtitle:
      'Sophisticated Afnan signature fragrance pairing fruity-floral accords with an elegant oriental base that lasts all day.',
  },
  'perfume-signature-11': {
    title: 'Lattafa Khamrah EDP (100ml)',
    subtitle:
      'Celebrated oriental gourmand Eau de Parfum (100ml) with warm cinnamon, dates, vanilla, and amber for remarkable longevity.',
  },
  'perfume-signature-12': {
    title: 'Liquid Brun',
    subtitle:
      'Warm, indulgent fragrance crafted with rich vanilla, spiced cinnamon, and oriental woods for an unforgettable trail.',
  },
  'perfume-signature-13': {
    title: 'LOUZAN Luxury Musk Perfume Gift Set (4 Bottles)',
    subtitle:
      'Luxury LOUZAN presentation box featuring 4 signature musk fragrances: Musk Bakhoor, Musk Gold, Musk Karaz, and Musk Powder — ideal for gifting and everyday elegance.',
  },
  'perfume-signature-14': {
    title: 'Lattafa Yara EDP (100ml)',
    subtitle:
      'Beloved feminine Eau de Parfum (100ml) from Lattafa blending creamy vanilla, orchid, tropical fruits, and soft powdery musk for all-day allure.',
  },
  'perfume-signature-15': {
    title: 'Lattafa Angham EDP',
    subtitle:
      'Harmonious luxury Eau de Parfum combining warm vanilla, spiced ginger, lavender, and rich cacao in a sculpted golden musical flacon.',
  },
  'perfume-signature-16': {
    title: "Afnan Supremacy Collector's Edition EDP",
    subtitle:
      "Refined luxury men's Eau de Parfum from Afnan blending smoky pineapple, white florals, ambergris, and oakmoss with remarkable longevity.",
  },
  'perfume-signature-17': {
    title: 'Laverne Fearless EDP',
    subtitle:
      'Distinctive Eau de Parfum from Laverne pairing vibrant citrus and saffron with warm amber and refined woods for bold lasting presence.',
  },
  'perfume-signature-18': {
    title: 'Gucci Intense Oud EDP',
    subtitle:
      'Opulent unisex Eau de Parfum by Gucci blending smoky agarwood, olibanum incense, warm amber, and leather for unforgettable evening presence.',
  },
};

export function getLocalizedFragranceFields(
  item: FragranceItem,
  lang: StoreLang,
): LocalizedFragranceCopy {
  if (!isArabicLang(lang) && FRAGRANCE_EN[item.id]) {
    return FRAGRANCE_EN[item.id];
  }
  return {
    title: item.title,
    subtitle: item.subtitle,
  };
}

interface LocalizedNoonProductCopy {
  categoryLabel: string;
  title: string;
  subtitle: string;
}

const NOON_PRODUCT_EN: Record<string, LocalizedNoonProductCopy> = {
  'noon-prod-macbook-m5': {
    categoryLabel: 'Noon Curated Picks · Electronics',
    title: 'Apple MacBook Air 13" M5 (16GB / 512GB)',
    subtitle:
      'Apple MacBook Air 13-inch powered by the Apple M5 Air chip with 16GB RAM, 512GB storage, macOS, and Global Warranty.',
  },
  'noon-prod-macbook-case-mf': {
    categoryLabel: 'Noon Curated Picks · Accessories',
    title: 'M&F Hard Shell Protective Case for MacBook',
    subtitle:
      'Slim, durable translucent hard shell protective case by M&F designed to shield your MacBook from daily scratches and impacts with precision cutouts.',
  },
  'noon-prod-mf-keyboard-rgb': {
    categoryLabel: 'Noon Curated Picks · Gaming & Tech',
    title: 'M&F 65% Compact RGB Mechanical Gaming Keyboard (USB-C)',
    subtitle:
      'Compact 65% (68-key) mechanical gaming keyboard by M&F featuring dynamic RGB backlighting, gradient keycaps, and a detachable USB-C cable.',
  },
  'noon-prod-hyperx-headset': {
    categoryLabel: 'Noon Curated Picks · Gaming & Audio',
    title: 'HyperX Cloud Stinger Core Gaming Headset with Mic',
    subtitle:
      'Lightweight white and red HyperX gaming headset with cushioned ear cups, crisp directional audio, and a noise-cancelling swivel microphone.',
  },
  'noon-prod-nacodex-keyboard-60': {
    categoryLabel: 'Noon Curated Picks · Gaming & Tech',
    title: 'NACODEX 60% Mechanical Gaming Keyboard (White · Red Switches)',
    subtitle:
      'Compact 60% white mechanical gaming keyboard by NACODEX equipped with responsive Red switches and 17 dynamic RGB lighting modes.',
  },
  'noon-prod-hp-smart-tank-580': {
    categoryLabel: 'Noon Curated Picks · Printers & Office',
    title: 'HP Smart Tank 580 Wireless All-in-One Printer',
    subtitle:
      'HP Smart Tank 580 All-in-One printer (Print, Scan, Copy) featuring an economical refillable ink tank system and wireless Wi-Fi connectivity.',
  },
  'noon-prod-epson-ecotank': {
    categoryLabel: 'Noon Curated Picks · Printers & Office',
    title: 'Epson EcoTank Wireless All-in-One Printer (3 Years of Ink)',
    subtitle:
      'Epson EcoTank All-in-One Wi-Fi printer with Auto Document Feeder (ADF), color LCD screen, and 5 ink bottles providing up to 3 years of printing.',
  },
  'noon-prod-ugreen-4k-webcam': {
    categoryLabel: 'Noon Curated Picks · Cameras & Accessories',
    title: 'UGREEN 4K UHD Webcam with AI Microphone & Tripod',
    subtitle:
      'UGREEN UHD 4K autofocus webcam featuring an AI noise-cancelling microphone, built-in privacy shutter, USB-C adapter, and mini tripod stand.',
  },
  'noon-prod-anker-powerconf-c200': {
    categoryLabel: 'Noon Curated Picks · Cameras & Accessories',
    title: 'Anker PowerConf C200 2K HD Webcam with Privacy Cover',
    subtitle:
      'Anker PowerConf C200 2K QHD desktop webcam with adjustable up to 95° FOV, dual AI noise-cancelling microphones, and built-in privacy shutter.',
  },
  'noon-prod-anker-wireless-stand': {
    categoryLabel: 'Noon Curated Picks · Chargers & Accessories',
    title: 'Anker 10W Qi-Certified Wireless Charging Stand',
    subtitle:
      'Qi-certified 10W fast wireless charging stand by Anker supporting both portrait and landscape phone charging with a sleek LED indicator.',
  },
};

export function getLocalizedNoonProductFields(
  item: NoonProductItem,
  lang: StoreLang,
): LocalizedNoonProductCopy {
  if (!isArabicLang(lang) && NOON_PRODUCT_EN[item.id]) {
    return NOON_PRODUCT_EN[item.id];
  }
  return {
    categoryLabel: item.categoryLabel,
    title: item.title,
    subtitle: item.subtitle,
  };
}

const PORTAL_EN: Record<string, Omit<NoonDealPortal, 'id' | 'url'>> = {
  'noon-uae': {
    regionLabel: 'United Arab Emirates · UAE Store',
    title: 'Noon UAE Deals — Homepage UAE',
    subtitle:
      'Explore daily exclusive discounts across fragrances, electronics, fashion, and home essentials on Noon UAE.',
    ctaLabel: 'Browse UAE Deals',
  },
  'noon-ksa': {
    regionLabel: 'Kingdom of Saudi Arabia · KSA Store',
    title: 'Noon KSA Deals — Homepage KSA',
    subtitle:
      'Discover thousands of products and daily flagship offers on Noon Saudi Arabia at competitive prices.',
    ctaLabel: 'Browse KSA Deals',
  },
};

export function getLocalizedPortalFields(
  portal: NoonDealPortal,
  lang: StoreLang,
): NoonDealPortal {
  if (!isArabicLang(lang) && PORTAL_EN[portal.id]) {
    return {
      ...portal,
      ...PORTAL_EN[portal.id],
    };
  }
  return portal;
}

const LOCAL_DEPT_EN: Record<
  LocalDepartmentConfig['section'],
  { title: string; subtitle: string }
> = {
  'local-fashion': {
    title: 'Local Fashion & Footwear',
    subtitle: 'Curated clothing, shoes, and accessories crafted or stocked locally',
  },
  'local-home': {
    title: 'Local Electronics & Home Goods',
    subtitle: 'Devices, phones, and home & kitchen essentials from local suppliers',
  },
  'local-crafts': {
    title: 'Traditional Crafts & Artisanal Goods',
    subtitle: 'Handmade crafts, natural oils, and authentic local products',
  },
  'local-daily': {
    title: 'Daily Essentials & Personal Care',
    subtitle: 'Personal care items, fragrances, and local everyday necessities',
  },
};

export function getLocalizedLocalDept(
  dept: LocalDepartmentConfig,
  lang: StoreLang,
): { title: string; subtitle: string } {
  if (!isArabicLang(lang) && LOCAL_DEPT_EN[dept.section]) {
    return LOCAL_DEPT_EN[dept.section];
  }
  return { title: dept.title, subtitle: dept.subtitle };
}

export const STORAGE_LANG_KEY = 'omnimarket_lang_v1';
export const STORAGE_LANG_MANUAL_KEY = 'omnimarket_lang_manual_v1';
export const STORAGE_CURRENCY_KEY = 'omnimarket_currency_v1';
export const STORAGE_CURRENCY_MANUAL_KEY = 'omnimarket_currency_manual_v1';
export const STORAGE_GEO_COUNTRY_KEY = 'omnimarket_geo_country_v2';
export const STORAGE_REGION_MANUAL_KEY = 'omnimarket_region_manual_v1';
const HOME_COUNTRY_CODE = 'DZ';
const GEO_CACHE_TTL_MS = 60 * 60 * 1000;

interface CachedGeoCountry {
  country: string;
  ts: number;
}

function isSupportedLangCode(code: string | null): code is string {
  if (!code) return false;
  return LANGUAGE_MAP.has(code) || LANGUAGE_MAP.has(code.split('-')[0].toLowerCase());
}

export function getUrlCountryOverride(): string | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const raw = (params.get('country') || params.get('region') || params.get('geo') || '')
      .trim()
      .toUpperCase();
    if (/^[A-Z]{2}$/.test(raw) && !['ZZ', 'XX', 'T1'].includes(raw)) {
      return raw;
    }
  } catch {
    // Ignore URL errors
  }
  return null;
}

export function getManualRegionPreference(): string | null {
  const urlCountry = getUrlCountryOverride();
  if (urlCountry) return urlCountry;
  try {
    const manual = (localStorage.getItem(STORAGE_REGION_MANUAL_KEY) || '').trim().toUpperCase();
    if (/^[A-Z]{2}$/.test(manual)) return manual;
  } catch {
    // Ignore storage read errors
  }
  return null;
}

export function saveManualRegionPreference(countryCode: string): void {
  try {
    const upper = countryCode.trim().toUpperCase();
    if (/^[A-Z]{2}$/.test(upper)) {
      localStorage.setItem(STORAGE_REGION_MANUAL_KEY, upper);
      setCachedCountryCode(upper);
    }
  } catch {
    // Ignore storage write errors
  }
}

export function clearManualLocaleOverrides(): void {
  try {
    localStorage.removeItem(STORAGE_LANG_MANUAL_KEY);
    localStorage.removeItem(STORAGE_LANG_KEY);
    localStorage.removeItem(STORAGE_CURRENCY_MANUAL_KEY);
    localStorage.removeItem(STORAGE_CURRENCY_KEY);
    localStorage.removeItem(STORAGE_REGION_MANUAL_KEY);
    localStorage.removeItem(STORAGE_GEO_COUNTRY_KEY);
    localStorage.removeItem('omnimarket_geo_country_v1');
  } catch {
    // Ignore storage clear errors
  }
}

export function getManualLanguagePreference(): StoreLang | null {
  try {
    const manual = localStorage.getItem(STORAGE_LANG_MANUAL_KEY);
    if (isSupportedLangCode(manual)) return manual;
  } catch {
    // Ignore storage read errors
  }
  return null;
}

export function saveManualLanguagePreference(lang: StoreLang): void {
  try {
    localStorage.setItem(STORAGE_LANG_MANUAL_KEY, lang);
    localStorage.setItem(STORAGE_LANG_KEY, lang);
  } catch {
    // Ignore storage write errors
  }
}

export function getManualCurrencyPreference(): StoreCurrency | null {
  try {
    const manual = (localStorage.getItem(STORAGE_CURRENCY_MANUAL_KEY) || '').trim().toUpperCase();
    if (manual && /^[A-Z]{3}$/.test(manual)) return manual;
  } catch {
    // Ignore storage read errors
  }
  return null;
}

export function saveManualCurrencyPreference(currency: StoreCurrency): void {
  try {
    const upper = currency.trim().toUpperCase();
    localStorage.setItem(STORAGE_CURRENCY_MANUAL_KEY, upper);
    localStorage.setItem(STORAGE_CURRENCY_KEY, upper);
  } catch {
    // Ignore storage write errors
  }
}

export function inferCountryFromBrowserEnvironment(): string | null {
  const urlOverride = getUrlCountryOverride();
  if (urlOverride) return urlOverride;

  // Infer physical country purely from the device's IANA timezone (NEVER browser UI language)
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz && TIMEZONE_TO_COUNTRY[tz]) {
      return TIMEZONE_TO_COUNTRY[tz];
    }
  } catch {
    // Ignore Intl errors
  }
  return null;
}

export function getInitialVisitorCountry(): string {
  const manualRegion = getManualRegionPreference();
  if (manualRegion) return manualRegion;

  const envCountry = inferCountryFromBrowserEnvironment();
  if (envCountry) return envCountry;

  const cached = getCachedCountryCode();
  if (cached) return cached;

  return HOME_COUNTRY_CODE;
}

export function getInitialStoreCurrency(initialLang: StoreLang): StoreCurrency {
  const urlCountry = getUrlCountryOverride();
  if (urlCountry && COUNTRY_TO_CURRENCY[urlCountry]) {
    return COUNTRY_TO_CURRENCY[urlCountry];
  }

  const manual = getManualCurrencyPreference();
  if (manual) return manual;

  const manualRegion = getManualRegionPreference();
  if (manualRegion && COUNTRY_TO_CURRENCY[manualRegion]) {
    return COUNTRY_TO_CURRENCY[manualRegion];
  }

  const envCountry = inferCountryFromBrowserEnvironment();
  if (envCountry && COUNTRY_TO_CURRENCY[envCountry]) {
    return COUNTRY_TO_CURRENCY[envCountry];
  }

  const cachedCountry = getCachedCountryCode();
  if (cachedCountry && COUNTRY_TO_CURRENCY[cachedCountry]) {
    return COUNTRY_TO_CURRENCY[cachedCountry];
  }

  return getLanguageOption(initialLang).defaultCurrency || 'DZD';
}

export function resolveCurrencyForCountryCode(countryCode: string): StoreCurrency {
  const upper = countryCode.trim().toUpperCase();
  return COUNTRY_TO_CURRENCY[upper] || 'USD';
}

export function getCachedCountryCode(): string | null {
  try {
    const raw = localStorage.getItem(STORAGE_GEO_COUNTRY_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedGeoCountry;
    if (
      parsed &&
      typeof parsed.country === 'string' &&
      /^[A-Z]{2}$/.test(parsed.country) &&
      typeof parsed.ts === 'number' &&
      Date.now() - parsed.ts < GEO_CACHE_TTL_MS
    ) {
      return parsed.country;
    }
  } catch {
    // Ignore cache read errors
  }
  return null;
}

function setCachedCountryCode(country: string): void {
  try {
    const payload: CachedGeoCountry = { country, ts: Date.now() };
    localStorage.setItem(STORAGE_GEO_COUNTRY_KEY, JSON.stringify(payload));
  } catch {
    // Ignore cache write errors
  }
}

export function isLikelyOutsideHomeCountryByLocale(): boolean {
  const envCountry = inferCountryFromBrowserEnvironment();
  if (!envCountry) return false;
  return envCountry !== HOME_COUNTRY_CODE;
}

export function getInitialStoreLang(): StoreLang {
  const urlCountry = getUrlCountryOverride();
  if (urlCountry) {
    return resolveLangForCountryCode(urlCountry);
  }

  const manual = getManualLanguagePreference();
  if (manual) return manual;

  const manualRegion = getManualRegionPreference();
  if (manualRegion) {
    return resolveLangForCountryCode(manualRegion);
  }

  const envCountry = inferCountryFromBrowserEnvironment();
  if (envCountry) {
    return resolveLangForCountryCode(envCountry);
  }

  const cachedCountry = getCachedCountryCode();
  if (cachedCountry) {
    return resolveLangForCountryCode(cachedCountry);
  }

  return 'ar';
}

export async function detectVisitorCountryCode(
  signal?: AbortSignal,
  options?: { bypassCache?: boolean },
): Promise<string | null> {
  const urlOverride = getUrlCountryOverride();
  if (urlOverride) {
    setCachedCountryCode(urlOverride);
    return urlOverride;
  }

  const manualRegion = getManualRegionPreference();
  if (manualRegion) return manualRegion;

  if (!options?.bypassCache) {
    const cached = getCachedCountryCode();
    if (cached) return cached;
  }

  const fetchWithTimeout = async (url: string, timeoutMs = 2800): Promise<Response> => {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);
    const onAbort = () => controller.abort();
    signal?.addEventListener('abort', onAbort, { once: true });
    try {
      return await fetch(url, { signal: controller.signal, cache: 'no-store' });
    } finally {
      window.clearTimeout(timeoutId);
      signal?.removeEventListener('abort', onAbort);
    }
  };

  // 1) Direct client IP geolocation (sees user's actual residential/ISP IP, unaffected by browser UI language or server proxy region)
  try {
    const res = await fetchWithTimeout('https://api.country.is/');
    if (res.ok) {
      const data = (await res.json()) as { country?: string };
      const code = data?.country?.trim().toUpperCase();
      if (code && /^[A-Z]{2}$/.test(code)) {
        setCachedCountryCode(code);
        return code;
      }
    }
  } catch {
    // Try next direct IP geo provider
  }

  if (signal?.aborted) return null;

  // 2) Direct client IP geolocation fallback
  try {
    const res = await fetchWithTimeout(
      'https://ipwho.is/?fields=country_code,success',
    );
    if (res.ok) {
      const data = (await res.json()) as {
        success?: boolean;
        country_code?: string;
      };
      const code = data?.country_code?.trim().toUpperCase();
      if (data?.success !== false && code && /^[A-Z]{2}$/.test(code)) {
        setCachedCountryCode(code);
        return code;
      }
    }
  } catch {
    // Try server IP geo endpoint
  }

  if (signal?.aborted) return null;

  // 3) Server-side geo endpoint (uses trusted edge headers & real client IP; never browser language)
  try {
    const res = await fetchWithTimeout('/api/geo', 2500);
    if (res.ok) {
      const data = (await res.json()) as { country?: string | null };
      const code = data?.country?.trim().toUpperCase();
      if (code && /^[A-Z]{2}$/.test(code)) {
        setCachedCountryCode(code);
        return code;
      }
    }
  } catch {
    // Fall back to device timezone
  }

  // 4) Physical device timezone inference (never browser UI language)
  const envCountry = inferCountryFromBrowserEnvironment();
  if (envCountry) {
    setCachedCountryCode(envCountry);
    return envCountry;
  }

  return getCachedCountryCode();
}

export function resolveLangForCountryCode(countryCode: string): StoreLang {
  const upper = countryCode.trim().toUpperCase();
  if (upper === HOME_COUNTRY_CODE) return 'ar';
  return COUNTRY_TO_LANG[upper] || 'en';
}

export function normalizeSearchText(input: string): string {
  return String(input || '')
    .toLowerCase()
    .replace(/ı/g, 'i')
    .replace(/ß/g, 'ss')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/[ڨگ]/g, 'ق')
    .replace(/ڤ/g, 'ف')
    .replace(/پ/g, 'ب')
    .replace(/چ/g, 'ج')
    .replace(/ک/g, 'ك')
    .replace(/[^\p{L}\p{N}\s.$%-]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface ProductTrueIdentity {
  arName: string;
  enName: string;
  typeAr: string;
  typeEn: string;
  keywords: string[];
  isGenericTitle?: boolean;
}

export const PRODUCT_TRUE_IDENTITY: Record<string, ProductTrueIdentity> = {
  'prod-1': {
    arName: 'بنطلون جينز واسع فضفاض أسود (باغِي)',
    enName: 'Baggy Washed Wide-Leg Denim Jeans (Black)',
    typeAr: 'سروال جينز · ملابس',
    typeEn: 'Denim Jeans · Apparel',
    isGenericTitle: true,
    keywords: [
      'سروال', 'بنطلون', 'جينز', 'دجين', 'باغي', 'ملابس', 'ازياء', 'رجالي', 'شبابي', 'كاجوال', 'اسود',
      'jeans', 'denim', 'baggy', 'wide leg', 'pants', 'trousers', 'apparel', 'streetwear', 'black', 'pantalon', 'jean',
    ],
  },
  'prod-2': {
    arName: 'سروال رياضي واسع برباط (3 ألوان: رمادي، أسود، فحمي)',
    enName: 'Wide-Leg Drawstring Fleece Sweatpants',
    typeAr: 'سروال رياضي · جوغر',
    typeEn: 'Sweatpants · Apparel',
    keywords: [
      'سروال', 'بنطلون', 'رياضي', 'جوغر', 'ترينينغ', 'قطن', 'ملابس', 'رمادي', 'اسود',
      'sweatpants', 'joggers', 'pants', 'trousers', 'drawstring', 'fleece', 'apparel', 'pantalon', 'jogging',
    ],
  },
  'prod-3': {
    arName: 'سروال رياضي كاجوال واسع مريح برباط',
    enName: 'Casual Wide-Leg Drawstring Sweatpants',
    typeAr: 'سروال رياضي · ملابس',
    typeEn: 'Sweatpants · Apparel',
    isGenericTitle: true,
    keywords: [
      'سروال', 'بنطلون', 'رياضي', 'جوغر', 'ملابس', 'ازياء', 'كاجوال',
      'sweatpants', 'joggers', 'pants', 'trousers', 'casual', 'apparel', 'pantalon',
    ],
  },
  'prod-4': {
    arName: 'سروال كاجوال واسع مريح للاستخدام اليومي',
    enName: 'Casual Relaxed Wide-Leg Trousers',
    typeAr: 'سروال كاجوال · ملابس',
    typeEn: 'Casual Pants · Apparel',
    keywords: [
      'سروال', 'بنطلون', 'كاجوال', 'ملابس', 'ازياء',
      'pants', 'trousers', 'casual', 'apparel', 'pantalon',
    ],
  },
  'prod-5': {
    arName: 'طقم هدايا رجالي: ساعة يد سوداء + محفظة جلد + سوار + خاتم + سلسلة',
    enName: "Men's Black Watch, Leather Wallet, Bracelet, Ring & Necklace Gift Set",
    typeAr: 'طقم ساعة يد ومحفظة وإكسسوارات',
    typeEn: 'Watch, Wallet & Jewelry Set',
    isGenericTitle: true,
    keywords: [
      'ساعة', 'ساعات', 'ساعة يد', 'طقم', 'هدايا', 'هدية', 'محفظة', 'بزطام', 'سوار', 'براسلي', 'خاتم', 'سلسلة', 'قلادة', 'مجوهرات', 'اكسسوارات', 'رجالي', 'اسود',
      'watch', 'watches', 'wrist watch', 'mens watch', 'wallet', 'bracelet', 'ring', 'necklace', 'gift set', 'jewelry', 'accessories', 'black', 'montre', 'portefeuille', 'cadeau',
    ],
  },
  'prod-6': {
    arName: 'طقم ساعة يد رجالية هيكلية فضية + سوار + خاتم + قلادة',
    enName: "Men's Silver Tonneau Skeleton Watch & Chain Jewelry Set",
    typeAr: 'طقم ساعة يد ومجوهرات رجالية',
    typeEn: 'Skeleton Watch & Jewelry Set',
    isGenericTitle: true,
    keywords: [
      'ساعة', 'ساعات', 'ساعة يد', 'هيكلية', 'فضية', 'طقم', 'هدايا', 'هدية', 'سوار', 'خاتم', 'قلادة', 'سلسلة', 'مجوهرات', 'رجالي',
      'watch', 'watches', 'skeleton watch', 'tonneau', 'silver', 'bracelet', 'ring', 'pendant', 'necklace', 'gift set', 'montre',
    ],
  },
  'prod-7': {
    arName: 'طقم ساعة يد رجالية SHAARMS بميناء أزرق + سوار + خاتم + قلادة',
    enName: "SHAARMS Gold & Silver Blue-Dial Quartz Watch & Jewelry Set",
    typeAr: 'طقم ساعة يد رجالية وإكسسوارات',
    typeEn: 'Quartz Watch & Jewelry Set',
    isGenericTitle: true,
    keywords: [
      'ساعة', 'ساعات', 'ساعة يد', 'شارمز', 'ذهبي', 'فضي', 'أزرق', 'طقم', 'هدايا', 'سوار', 'خاتم', 'قلادة', 'سلسلة', 'رجالي',
      'shaarms', 'watch', 'watches', 'quartz', 'blue dial', 'gold', 'silver', 'bracelet', 'ring', 'necklace', 'gift set', 'montre',
    ],
  },
  'prod-8': {
    arName: 'صندوق هدايا رجالي: ساعة ذكية رقمية LED + ساعة كلاسيكية سوداء + محفظة + ميدالية + أساور',
    enName: "Men's Dual Watch Gift Box (Digital LED + Black Mesh Analog Watch + Wallet + Keychain + Bracelets)",
    typeAr: 'طقم ساعتين (رقمية وكلاسيكية) ومحفظة',
    typeEn: 'Dual Watch & Wallet Gift Box',
    isGenericTitle: true,
    keywords: [
      'ساعة', 'ساعات', 'ساعة يد', 'ساعة ذكية', 'ساعة رقمية', 'صندوق هدايا', 'طقم', 'محفظة', 'بزطام', 'ميدالية', 'أساور', 'سوار', 'رجالي', 'اسود',
      'watch', 'watches', 'smartwatch', 'digital watch', 'led watch', 'analog watch', 'wallet', 'keychain', 'bracelet', 'gift box', 'montre',
    ],
  },
  'prod-9': {
    arName: 'ساعة يد رجالية فاخرة ذهبية كرونوغراف هيكلية OLEVS',
    enName: "OLEVS Gold Skeleton Chronograph Luxury Men's Watch",
    typeAr: 'ساعة يد فاخرة (OLEVS)',
    typeEn: 'OLEVS Luxury Watch',
    isGenericTitle: true,
    keywords: [
      'ساعة', 'ساعات', 'ساعة يد', 'ساعة فاخرة', 'ذهبية', 'كرونوغراف', 'أوليفس', 'هدايا', 'رجالي', 'كلاسيك',
      'olevs', 'watch', 'watches', 'luxury watch', 'gold watch', 'chronograph', 'skeleton', 'tachymeter', 'montre',
    ],
  },
  'prod-10': {
    arName: 'طقم ساعة يد رجالية سوداء Genova بميناء أزرق + سوار + خاتم + قلادة',
    enName: "Genova Black Watch with Blue Dial, Bracelet, Ring & Pendant Set",
    typeAr: 'طقم ساعة يد رجالية ومجوهرات',
    typeEn: 'Genova Watch & Jewelry Set',
    isGenericTitle: true,
    keywords: [
      'ساعة', 'ساعات', 'ساعة يد', 'جينوفا', 'سوداء', 'طقم', 'سوار', 'خاتم', 'قلادة', 'سلسلة', 'هدايا', 'رجالي',
      'genova', 'watch', 'watches', 'blue dial', 'black', 'bracelet', 'ring', 'necklace', 'gift set', 'montre',
    ],
  },
  'prod-11': {
    arName: 'طقم ساعة يد رجالية بحزام جلد بني Genova + سوار + خاتم + قلادة',
    enName: "Genova Brown Leather Strap Quartz Watch & Jewelry Set",
    typeAr: 'طقم ساعة يد جلدية ومجوهرات',
    typeEn: 'Leather Watch & Jewelry Set',
    isGenericTitle: true,
    keywords: [
      'ساعة', 'ساعات', 'ساعة يد', 'جينوفا', 'جلد', 'بني', 'طقم', 'سوار', 'خاتم', 'قلادة', 'سلسلة', 'هدايا', 'رجالي',
      'genova', 'watch', 'watches', 'leather strap', 'brown', 'quartz', 'bracelet', 'ring', 'necklace', 'gift set', 'montre',
    ],
  },
  'prod-12': {
    arName: 'ساعة يد ميكانيكية أوتوماتيكية ذهبية OLEVS بحزام جلد أسود',
    enName: 'OLEVS Gold Automatic Mechanical Skeleton Watch with Leather Strap',
    typeAr: 'ساعة يد أوتوماتيكية فاخرة (OLEVS)',
    typeEn: 'OLEVS Automatic Watch',
    isGenericTitle: true,
    keywords: [
      'ساعة', 'ساعات', 'ساعة يد', 'ميكانيكية', 'اوتوماتيك', 'اوتوماتيكية', 'ذهبية', 'حزام جلد', 'أوليفس', 'فاخرة', 'رجالي',
      'olevs', 'watch', 'watches', 'automatic', 'mechanical', 'skeleton', 'gold', 'leather strap', 'luxury watch', 'montre',
    ],
  },
  'prod-13': {
    arName: 'جاكيت جينز أزرق فاتح بغطاء رأس (هودي دنيم بأكمام بيضاء)',
    enName: 'Light Blue Denim Jacket with White Hoodie Sleeves',
    typeAr: 'جاكيت جينز · ملابس',
    typeEn: 'Denim Hoodie Jacket · Apparel',
    isGenericTitle: true,
    keywords: [
      'جاكيت', 'جينز', 'دجين', 'هودي', 'سترة', 'فيست', 'كابيش', 'ملابس', 'أزرق', 'أبيض', 'شتوي', 'خريفي',
      'jacket', 'denim jacket', 'jeans jacket', 'hoodie', 'outerwear', 'apparel', 'streetwear', 'veste', 'blouson',
    ],
  },
  'prod-14': {
    arName: 'سترة / جاكيت رياضي كحلي Red Bull بغطاء رأس واقي من الرياح',
    enName: 'Red Bull Navy Hooded Racing Windbreaker Jacket',
    typeAr: 'جاكيت رياضي · ملابس',
    typeEn: 'Windbreaker Jacket · Apparel',
    isGenericTitle: true,
    keywords: [
      'جاكيت', 'سترة', 'فيست', 'ريد بول', 'رياضي', 'كابيش', 'هودي', 'ملابس', 'كحلي', 'ازرق', 'شتوي', 'فورمولا',
      'red bull', 'jacket', 'windbreaker', 'hooded jacket', 'racing', 'f1', 'motorsport', 'apparel', 'veste', 'blouson',
    ],
  },
  'prod-15': {
    arName: 'هودي Oracle Red Bull Racing أسود بنصف سحاب وجيوب أمامية',
    enName: 'Oracle Red Bull Racing Black Half-Zip Fleece Hoodie',
    typeAr: 'هودي رياضي · ملابس',
    typeEn: 'Racing Hoodie · Apparel',
    isGenericTitle: true,
    keywords: [
      'هودي', 'سويت شيرت', 'سترة', 'جاكيت', 'ريد بول', 'أوراكل', 'سباق', 'كابيش', 'اسود', 'ملابس', 'شتوي',
      'red bull', 'oracle', 'racing', 'toro rojo', 'hoodie', 'sweatshirt', 'half zip', 'pullover', 'apparel', 'sweat',
    ],
  },
  'prod-16': {
    arName: 'هودي أبيض بسحاب كامل مع قناع وجه مدمج (بالاكلافا)',
    enName: 'White Zip-Up Balaclava Face-Mask Hoodie',
    typeAr: 'هودي بسحاب وقناع · ملابس',
    typeEn: 'Balaclava Zip Hoodie · Apparel',
    isGenericTitle: true,
    keywords: [
      'هودي', 'جاكيت', 'سترة', 'كابيش', 'قناع', 'ماسك', 'بالاكلافا', 'أبيض', 'سحاب', 'ملابس', 'شتوي',
      'hoodie', 'zip hoodie', 'balaclava', 'mask hoodie', 'white', 'fleece', 'jacket', 'apparel', 'sweat',
    ],
  },
  'prod-17': {
    arName: 'هودي / جاكيت Oracle Red Bull أسود بسحاب كامل وقناع رأس',
    enName: 'Oracle Red Bull Black Zip-Up Balaclava Racing Hoodie',
    typeAr: 'هودي / جاكيت رياضي · ملابس',
    typeEn: 'Balaclava Racing Hoodie · Apparel',
    isGenericTitle: true,
    keywords: [
      'هودي', 'جاكيت', 'سترة', 'ريد بول', 'أوراكل', 'قناع', 'بالاكلافا', 'سحاب', 'اسود', 'ملابس', 'شتوي',
      'red bull', 'oracle', 'racing', 'hoodie', 'balaclava', 'zip up', 'jacket', 'black', 'apparel', 'sweat',
    ],
  },
  'prod-18': {
    arName: 'هودي أسود مطبوع بطبعة Tokyo Underground وسيارة سباق',
    enName: 'Tokyo Underground Racing Car Graphic Black Hoodie',
    typeAr: 'هودي جرافيك · ملابس',
    typeEn: 'Graphic Hoodie · Apparel',
    isGenericTitle: true,
    keywords: [
      'هودي', 'سويت شيرت', 'كنزة', 'كابيش', 'طوكيو', 'سيارة', 'سباق', 'اسود', 'برتقالي', 'ملابس', 'شتوي',
      'hoodie', 'sweatshirt', 'tokyo', 'underground', 'car', 'racing', 'graphic hoodie', 'black', 'apparel', 'sweat',
    ],
  },
  'prod-19': {
    arName: 'قفازات شتوية مقاومة للماء تدعم شاشة اللمس بجيب بسحاب',
    enName: 'Winter Waterproof Touchscreen Gloves with Zipper Pocket',
    typeAr: 'قفازات شتوية · إكسسوارات',
    typeEn: 'Winter Touchscreen Gloves',
    isGenericTitle: true,
    keywords: [
      'قفازات', 'قفاز', 'ليغون', 'شتوية', 'شتاء', 'دراجة', 'مقاوم للماء', 'تاتش', 'لمس', 'جيب', 'اسود', 'اكسسوارات',
      'gloves', 'winter gloves', 'touchscreen', 'waterproof', 'cycling gloves', 'ski gloves', 'zipper pocket', 'gants',
    ],
  },
  'prod-20': {
    arName: 'هودي رمادي بسحاب كامل مطبوع عليه New York',
    enName: 'New York Gray Zip-Up Fleece Hoodie',
    typeAr: 'هودي بسحاب · ملابس',
    typeEn: 'Zip-Up Fleece Hoodie · Apparel',
    isGenericTitle: true,
    keywords: [
      'هودي', 'سويت شيرت', 'جاكيت', 'سترة', 'كابيش', 'رمادي', 'نيويورك', 'سحاب', 'ملابس', 'شتوي',
      'hoodie', 'zip hoodie', 'new york', 'gray', 'grey', 'fleece', 'jacket', 'apparel', 'sweat',
    ],
  },
  'prod-21': {
    arName: 'سكوتر كهربائي قابل للطي بإضاءة LED جانبية',
    enName: 'Foldable Electric Scooter with Side LED Lights',
    typeAr: 'سكوتر كهربائي · تنقل ذكي',
    typeEn: 'Foldable Electric Scooter',
    isGenericTitle: true,
    keywords: [
      'سكوتر', 'سكوتر كهربائي', 'تروتينيت', 'تروتينييت', 'طروتينيط', 'دراجة كهربائية', 'تنقل', 'اليكتريك', 'إضاءة', 'الكترونيات',
      'scooter', 'electric scooter', 'e-scooter', 'escooter', 'foldable scooter', 'trottinette', 'trottinette electrique', 'xiaomi style', 'led', 'mobility',
    ],
  },
  'prod-22': {
    arName: 'وحدة تحكم ألعاب لاسلكية 8BitDo Ultimate 3 معتمدة لـ Xbox',
    enName: '8BitDo Ultimate 3 Wireless Gaming Controller (Xbox Certified)',
    typeAr: 'ذراع تحكم ألعاب · إلكترونيات',
    typeEn: 'Wireless Gaming Controller',
    keywords: ['ذراع', 'تحكم', 'مانيت', 'ألعاب', 'اكسبوكس', 'كمبيوتر', 'gamepad', 'controller', 'xbox', '8bitdo', 'pc', 'gaming'],
  },
  'prod-23': {
    arName: 'وحدة تحكم ألعاب لاسلكية P07 بإضاءة RGB وعصي Hall Effect',
    enName: 'P07 Wireless RGB Gaming Controller (Hall Effect)',
    typeAr: 'ذراع تحكم ألعاب · إلكترونيات',
    typeEn: 'Wireless RGB Controller',
    keywords: ['ذراع', 'تحكم', 'مانيت', 'ألعاب', 'بلايستيشن', 'بلوتوث', 'gamepad', 'controller', 'ps5', 'rgb', 'hall effect', 'gaming'],
  },
  'prod-24': {
    arName: 'روبوت تويا ذكي تعليمي للأطفال بالواي فاي والتفاعل الصوتي',
    enName: 'Tuya Smart AI WiFi Early-Education Robot for Kids',
    typeAr: 'روبوت ذكي تعليمي · إلكترونيات',
    typeEn: 'Smart AI Educational Robot',
    keywords: ['روبوت', 'أطفال', 'تعليمي', 'ذكي', 'لعبة', 'ألعاب', 'واي فاي', 'tuya', 'robot', 'ai', 'kids', 'toy', 'education', 'smart'],
  },
  'prod-25': {
    arName: 'لوحة تحكم ذكية للمنزل TUAON 7 Pro بشاشة 6.9 بوصة',
    enName: 'TUAON 7 Pro Tuya Smart Home Control Panel (6.9" HD Screen)',
    typeAr: 'شاشة تحكم للمنزل الذكي',
    typeEn: 'Smart Home Touch Panel',
    keywords: ['منزل ذكي', 'لوحة تحكم', 'شاشة', 'اليكسا', 'زيجبي', 'سمارت هوم', 'tuaon', 'tuya', 'smart home', 'alexa', 'zigbee', 'control panel'],
  },
  'prod-26': {
    arName: 'لوحة مفاتيح ألعاب مغناطيسية AULA F75HE بإضاءة RGB',
    enName: 'AULA F75HE Magnetic Hall Effect Gaming Keyboard',
    typeAr: 'لوحة مفاتيح ألعاب (كيبورد)',
    typeEn: 'Magnetic Gaming Keyboard',
    keywords: ['لوحة مفاتيح', 'كيبورد', 'كلافيي', 'ألعاب', 'ميكانيكية', 'aula', 'keyboard', 'gaming keyboard', 'hall effect', 'rgb', 'clavier'],
  },
  'prod-27': {
    arName: 'لوحة مفاتيح ميكانيكية DAREU FLEX75 بعجلة تحكم وRGB',
    enName: 'DAREU FLEX75 Tri-Mode Mechanical Keyboard',
    typeAr: 'لوحة مفاتيح ميكانيكية (كيبورد)',
    typeEn: 'Mechanical Gaming Keyboard',
    keywords: ['لوحة مفاتيح', 'كيبورد', 'كلافيي', 'ميكانيكية', 'ألعاب', 'dareu', 'keyboard', 'mechanical', 'rgb', 'clavier'],
  },
  'prod-28': {
    arName: 'ماوس ألعاب لاسلكي خفيف HXSJ T28 بإضاءة RGB',
    enName: 'HXSJ T28 Dual-Mode Wireless RGB Gaming Mouse',
    typeAr: 'ماوس ألعاب لاسلكي (فأرة)',
    typeEn: 'Wireless Gaming Mouse',
    keywords: ['ماوس', 'فأرة', 'سوري', 'ألعاب', 'لاسلكي', 'hxsj', 'mouse', 'gaming mouse', 'wireless', 'rgb', 'souris'],
  },
  'prod-29': {
    arName: 'ماوس ألعاب GravaStar Mercury M2 بمستشعر PAW3395',
    enName: 'GravaStar Mercury M2 Wireless Gaming Mouse (PAW3395)',
    typeAr: 'ماوس ألعاب احترافي (فأرة)',
    typeEn: 'Pro Wireless Gaming Mouse',
    keywords: ['ماوس', 'فأرة', 'سوري', 'ألعاب', 'جرافاستار', 'gravastar', 'mouse', 'gaming mouse', 'paw3395', 'rgb', 'souris'],
  },
  'prod-30': {
    arName: 'لوحة مفاتيح ميكانيكية ألمنيوم GravaStar Mercury K1 PRO',
    enName: 'GravaStar Mercury K1 PRO Aluminum Mechanical Keyboard',
    typeAr: 'لوحة مفاتيح ألمنيوم (كيبورد)',
    typeEn: 'Aluminum Mechanical Keyboard',
    keywords: ['لوحة مفاتيح', 'كيبورد', 'كلافيي', 'ألمنيوم', 'ميكانيكية', 'gravastar', 'keyboard', 'mechanical', 'rgb', 'clavier'],
  },
  'prod-31': {
    arName: 'ماوس ألعاب لاسلكي HXSJ M10 بتقنية 2.4G وإضاءة RGB',
    enName: 'HXSJ M10 2.4G Wireless Ergonomic Gaming Mouse',
    typeAr: 'ماوس ألعاب لاسلكي (فأرة)',
    typeEn: 'Wireless Gaming Mouse',
    keywords: ['ماوس', 'فأرة', 'سوري', 'ألعاب', 'لاسلكي', 'hxsj', 'mouse', 'gaming mouse', 'wireless', 'souris'],
  },
  'prod-32': {
    arName: 'طقم ساعة ذكية نسائية وردية + أساور وحلق وسلسلة وخاتم ذهبية',
    enName: "Women's Pink Smartwatch & Gold Jewelry Gift Set (Watch + Bracelet + Earrings + Necklace + Ring)",
    typeAr: 'طقم ساعة ذكية ومجوهرات نسائية',
    typeEn: "Women's Smartwatch & Jewelry Set",
    isGenericTitle: true,
    keywords: [
      'ساعة', 'ساعات', 'ساعة ذكية', 'سمارت واتش', 'نسائية', 'نسائي', 'بنات', 'وردي', 'ذهبي', 'طقم', 'هدايا', 'هدية', 'سوار', 'أساور', 'حلق', 'أقراط', 'سلسلة', 'قلادة', 'خاتم', 'مجوهرات',
      'smartwatch', 'smart watch', 'watch', 'watches', 'women watch', 'pink', 'gold', 'jewelry set', 'bracelet', 'earrings', 'necklace', 'ring', 'gift set', 'montre', 'femme',
    ],
  },
  'prod-33': {
    arName: 'طقم ساعة ذكية سوداء + 5 أساور ذهبية عصرية',
    enName: 'Black Smartwatch & 5-Piece Gold Bracelet Gift Set',
    typeAr: 'طقم ساعة ذكية وأساور ذهبية',
    typeEn: 'Smartwatch & Bracelet Set',
    isGenericTitle: true,
    keywords: [
      'ساعة', 'ساعات', 'ساعة ذكية', 'سمارت واتش', 'سوداء', 'أساور', 'سوار', 'براسلي', 'ذهبية', 'طقم', 'هدايا', 'نسائي', 'مجوهرات',
      'smartwatch', 'smart watch', 'watch', 'watches', 'bracelet', 'bracelets', 'gold', 'black', 'jewelry', 'gift set', 'montre',
    ],
  },
  'prod-34': {
    arName: 'هودي بيج مطبوع عليه أسد ملكي بتاج (The King)',
    enName: 'Beige Crowned Lion "The King" Graphic Pullover Hoodie',
    typeAr: 'هودي شتوي · ملابس',
    typeEn: 'Graphic Hoodie · Apparel',
    isGenericTitle: true,
    keywords: [
      'هودي', 'سويت شيرت', 'كنزة', 'بلوفر', 'كابيش', 'بيج', 'أسد', 'تاج', 'ملابس', 'شتوي', 'رجالي',
      'hoodie', 'sweatshirt', 'pullover', 'lion', 'king', 'beige', 'graphic', 'apparel', 'sweat',
    ],
  },
  'prod-35': {
    arName: 'سروال رياضي واسع كحلي داكن برباط (باغِي)',
    enName: 'Navy Blue Wide-Leg Baggy Drawstring Sweatpants',
    typeAr: 'سروال رياضي واسع · ملابس',
    typeEn: 'Baggy Sweatpants · Apparel',
    isGenericTitle: true,
    keywords: [
      'سروال', 'بنطلون', 'رياضي', 'جوغر', 'ترينينغ', 'واسع', 'باغي', 'كحلي', 'ازرق', 'ملابس',
      'sweatpants', 'joggers', 'pants', 'trousers', 'baggy', 'wide leg', 'navy', 'apparel', 'pantalon', 'jogging',
    ],
  },
  'prod-36': {
    arName: 'سروال رياضي أبيض واسع بطبعة جرافيك شارع',
    enName: 'White Streetwear Graphic Wide-Leg Sweatpants',
    typeAr: 'سروال رياضي واسع · ملابس',
    typeEn: 'Wide-Leg Sweatpants · Apparel',
    isGenericTitle: true,
    keywords: [
      'سروال', 'بنطلون', 'رياضي', 'جوغر', 'واسع', 'باغي', 'أبيض', 'جرافيك', 'ملابس',
      'sweatpants', 'joggers', 'pants', 'trousers', 'white', 'streetwear', 'baggy', 'apparel', 'pantalon',
    ],
  },
  'prod-37': {
    arName: 'سروال رياضي أسود بطبعة فراشات وقلوب ذهبية',
    enName: 'Black Butterfly & Gold Heart Print Joggers Sweatpants',
    typeAr: 'سروال رياضي · ملابس',
    typeEn: 'Printed Joggers · Apparel',
    isGenericTitle: true,
    keywords: [
      'سروال', 'بنطلون', 'رياضي', 'جوغر', 'اسود', 'فراشات', 'قلوب', 'نسائي', 'بنات', 'ملابس',
      'sweatpants', 'joggers', 'pants', 'trousers', 'black', 'butterfly', 'heart', 'women', 'apparel', 'pantalon',
    ],
  },
  'prod-38': {
    arName: 'سروال رياضي أبيض واسع بطبعة وردة سوداء وكتابة يابانية',
    enName: 'White Black-Rose & Japanese Typography Wide-Leg Sweatpants',
    typeAr: 'سروال رياضي واسع · ملابس',
    typeEn: 'Wide-Leg Sweatpants · Apparel',
    isGenericTitle: true,
    keywords: [
      'سروال', 'بنطلون', 'رياضي', 'جوغر', 'واسع', 'أبيض', 'وردة', 'ياباني', 'ملابس',
      'sweatpants', 'joggers', 'pants', 'trousers', 'white', 'rose', 'japanese', 'baggy', 'apparel', 'pantalon',
    ],
  },
  'prod-39': {
    arName: 'سروال رياضي أسود واسع بشريط PARIS أحمر وأبيض',
    enName: 'Black "PARIS" Stripe Wide-Leg Baggy Sweatpants',
    typeAr: 'سروال رياضي واسع · ملابس',
    typeEn: 'Wide-Leg Sweatpants · Apparel',
    isGenericTitle: true,
    keywords: [
      'سروال', 'بنطلون', 'رياضي', 'جوغر', 'واسع', 'اسود', 'باريس', 'باغي', 'ملابس',
      'sweatpants', 'joggers', 'pants', 'trousers', 'black', 'paris', 'baggy', 'apparel', 'pantalon',
    ],
  },
  'prod-40': {
    arName: 'سروال رياضي أبيض واسع بطبعة حروف عصرية',
    enName: 'White Oversized Typography Wide-Leg Sweatpants',
    typeAr: 'سروال رياضي واسع · ملابس',
    typeEn: 'Wide-Leg Sweatpants · Apparel',
    isGenericTitle: true,
    keywords: [
      'سروال', 'بنطلون', 'رياضي', 'جوغر', 'واسع', 'أبيض', 'باغي', 'ملابس',
      'sweatpants', 'joggers', 'pants', 'trousers', 'white', 'baggy', 'apparel', 'pantalon',
    ],
  },
  'prod-41': {
    arName: 'سروال رياضي كحلي داكن بطبعة تنين ياباني',
    enName: 'Navy Japanese Dragon Graphic Wide-Leg Sweatpants',
    typeAr: 'سروال رياضي واسع · ملابس',
    typeEn: 'Graphic Sweatpants · Apparel',
    isGenericTitle: true,
    keywords: [
      'سروال', 'بنطلون', 'رياضي', 'جوغر', 'واسع', 'كحلي', 'تنين', 'ياباني', 'باغي', 'ملابس',
      'sweatpants', 'joggers', 'pants', 'trousers', 'navy', 'dragon', 'japanese', 'baggy', 'apparel', 'pantalon',
    ],
  },
  'prod-42': {
    arName: 'ذراع تحكم ألعاب قابل للتمديد BSP D09 بالبلوتوث للهواتف',
    enName: 'BSP D09 Stretchable Bluetooth Mobile Gamepad',
    typeAr: 'ذراع تحكم ألعاب للهواتف',
    typeEn: 'Mobile & Console Gamepad',
    keywords: ['ذراع', 'تحكم', 'مانيت', 'ألعاب', 'هاتف', 'تلفون', 'موبايل', 'بلوتوث', 'gamepad', 'controller', 'bsp d09', 'android', 'iphone', 'switch', 'ps4', 'gaming'],
  },
  'prod-43': {
    arName: 'قبضتا تحكم ألعاب NS01 لجهاز Nintendo Switch بإضاءة RGB',
    enName: 'NS01 Wireless RGB Joy-Con Replacement Handles for Switch',
    typeAr: 'قبضتا تحكم Nintendo Switch',
    typeEn: 'Switch Joy-Con Controllers',
    keywords: ['قبضة', 'ذراع', 'تحكم', 'مانيت', 'نينتندو', 'سويتش', 'ألعاب', 'joycon', 'joy-con', 'switch', 'nintendo', 'controller', 'rgb', 'ns01'],
  },
  'prod-44': {
    arName: 'نظام سياج ألومنيوم ممتد ENJOYWOOD لمنشار الطاولة والراوتر',
    enName: 'ENJOYWOOD Aluminum Profile Fence Extender System',
    typeAr: 'أدوات الورشة والنجارة',
    typeEn: 'Woodworking Fence Tool',
    keywords: ['أدوات', 'ورشة', 'نجارة', 'منشار', 'سياج', 'راوتر', 'ألومنيوم', 'خشب', 'enjoywood', 'fence', 'table saw', 'router', 'woodworking', 'tools', 'outils'],
  },
  'prod-45': {
    arName: 'موجه دفع وأمان ممتد ENJOYWOOD 160mm للمنشار بعجلة أحادية',
    enName: 'ENJOYWOOD 160mm Extended Stock Guide with Anti-Kickback Roller',
    typeAr: 'أدوات الورشة والنجارة',
    typeEn: 'Woodworking Safety Guide',
    keywords: ['أدوات', 'ورشة', 'نجارة', 'موجه', 'دفع', 'أمان', 'منشار', 'خشب', 'enjoywood', 'stock guide', 'table saw', 'featherboard', 'woodworking', 'tools', 'outils'],
  },
  'prod-46': {
    arName: 'قالب وسكة تسوية الألواح الخشبية والريزن ENJOYWOOD للراوتر',
    enName: 'ENJOYWOOD Router Slab Flattening Jig & Rail Sled',
    typeAr: 'أدوات الورشة والنجارة',
    typeEn: 'Router Flattening Jig',
    keywords: ['أدوات', 'ورشة', 'نجارة', 'قالب', 'تسوية', 'راوتر', 'ريزن', 'خشب', 'enjoywood', 'slab flattening', 'jig', 'sled', 'router', 'woodworking', 'tools'],
  },
  'prod-47': {
    arName: 'مقياس معايرة وضبط منشار الطاولة بمؤشر قرصي وأداة قص رفيع',
    enName: 'Table Saw Dial Indicator Alignment Gauge & Thin Rip Jig',
    typeAr: 'أدوات القياس ومعايرة المنشار',
    typeEn: 'Table Saw Alignment Gauge',
    keywords: ['أدوات', 'ورشة', 'نجارة', 'مقياس', 'معايرة', 'ضبط', 'منشار', 'قص', 'dial indicator', 'gauge', 'thin rip jig', 'table saw', 'woodworking', 'tools'],
  },
  'prod-48': {
    arName: 'سكة ومزلقة أمان احترافية ENJOYWOOD لطاولة الراوتر والوصلات',
    enName: 'ENJOYWOOD Precision Router Table Rail Coping Sled',
    typeAr: 'أدوات الورشة والنجارة',
    typeEn: 'Router Table Coping Sled',
    keywords: ['أدوات', 'ورشة', 'نجارة', 'مزلقة', 'سكة', 'راوتر', 'خزائن', 'أبواب', 'خشب', 'enjoywood', 'coping sled', 'rail guide', 'router table', 'woodworking', 'tools'],
  },
  'prod-49': {
    arName: 'ساعة يد فاخرة مرصعة بالكريستال والفصوص (أرقام عربية ورومانية)',
    enName: 'Iced-Out Rhinestone Luxury Quartz Watch (Arabic & Roman Numerals)',
    typeAr: 'ساعة يد فاخرة مرصعة بالكريستال',
    typeEn: 'Iced-Out Crystal Luxury Watch',
    keywords: [
      'ساعة', 'ساعات', 'ساعة يد', 'فاخرة', 'مرصعة', 'كريستال', 'فصوص', 'الماس', 'فضية', 'أرقام عربية', 'أرقام رومانية', 'كوارتز', 'رجالي', 'نسائي',
      'watch', 'watches', 'iced out', 'rhinestone', 'crystal', 'diamond', 'luxury watch', 'arabic numerals', 'roman numerals', 'silver', 'quartz', 'bling', 'montre',
    ],
  },
  'prod-50': {
    arName: 'نظارة ذكية Lenovo بالذكاء الاصطناعي (كاميرا 8K وترجمة فورية وسماعة)',
    enName: 'Lenovo AI Smart Glasses (8K Camera, Translation & Hi-Res Headset)',
    typeAr: 'نظارة ذكية · منتجات AI',
    typeEn: 'AI Smart Glasses · AI Products',
    keywords: [
      'منتجات ai', 'منتجات الذكاء الاصطناعي', 'ai', 'نظارة', 'نظارات', 'نظارة ذكية', 'نظارات ذكية', 'لينوفو', 'ذكاء اصطناعي', 'كاميرا', 'تصوير', 'ترجمة', 'سماعة', 'مكالمات', 'بلوتوث', 'ضد الماء',
      'lenovo', 'glasses', 'smart glasses', 'ai glasses', 'ai smart glasses', 'ai products', 'camera', '8k', 'translation', 'headset', 'calling', 'waterproof', 'hi-res', 'audio', 'lunettes',
    ],
  },
  'prod-51': {
    arName: 'نظارة ذكية Lenovo AI بكاميرا 3000W (16K Ultra-HD) وصوت محيطي ومكالمات HD',
    enName: 'Lenovo AI Smart Glasses (16K Ultra-HD 30MP Camera, Surround Sound & HD Calling)',
    typeAr: 'نظارة ذكية · منتجات AI',
    typeEn: 'AI Smart Glasses · AI Products',
    keywords: [
      'منتجات ai', 'منتجات الذكاء الاصطناعي', 'ai', 'نظارة', 'نظارات', 'نظارة ذكية', 'نظارات ذكية', 'لينوفو', 'ذكاء اصطناعي', 'كاميرا', 'تصوير', 'فيديو', 'صوت محيطي', 'سماعة', 'مكالمات', 'بلوتوث',
      'lenovo', 'glasses', 'smart glasses', 'ai glasses', 'ai smart glasses', 'ai products', 'camera', '16k', '3000w', 'eis', 'surround sound', 'headphones', 'hd call', 'audio', 'lunettes',
    ],
  },
  'prod-52': {
    arName: 'نظارة ذكية Lenovo AI بكاميرتين 12K (2600W) وتحكم باللمس وترجمة فورية',
    enName: 'Lenovo AI Smart Glasses (12K Dual Cameras 2600W, Touch Control & AI Translation)',
    typeAr: 'نظارة ذكية · منتجات AI',
    typeEn: 'AI Smart Glasses · AI Products',
    keywords: [
      'منتجات ai', 'منتجات الذكاء الاصطناعي', 'ai', 'نظارة', 'نظارات', 'نظارة ذكية', 'نظارات ذكية', 'لينوفو', 'ذكاء اصطناعي', 'كاميرا', 'كاميرتين', 'تصوير', 'ترجمة', 'لمس', 'بلوتوث', 'اندرويد', 'ايفون',
      'lenovo', 'glasses', 'smart glasses', 'ai glasses', 'ai smart glasses', 'ai products', 'dual camera', '12k', '2600w', 'touch control', 'translation', 'voice assistant', 'bluetooth', 'android', 'ios', 'lunettes',
    ],
  },
  'prod-53': {
    arName: 'سوار ذكي AI Recording لتسجيل الصوت بالذكاء الاصطناعي ومراقبة الصحة والنوم',
    enName: 'AI Recording Smart Wristband (Voice Recorder, Heart Rate, SpO2 & Sleep Tracker)',
    typeAr: 'سوار ذكي · منتجات AI',
    typeEn: 'AI Smart Wristband · AI Products',
    keywords: [
      'منتجات ai', 'منتجات الذكاء الاصطناعي', 'ai', 'سوار', 'سوار ذكي', 'تسجيل صوت', 'مسجل صوت', 'ذكاء اصطناعي', 'نبض القلب', 'أكسجين', 'نوم', 'رياضة', 'لياقة', 'إشعارات',
      'wristband', 'smart band', 'smart wristband', 'ai recording', 'voice recorder', 'ai recorder', 'fitness tracker', 'heart rate', 'spo2', 'o2', 'sleep tracker', 'health', 'bracelet', 'whoop',
    ],
  },
  'prod-54': {
    arName: 'نظارة ذكية Lenovo AI بكاميرا 16K (3000W) وعدسات متغيرة الإضاءة ومنفذ ذاكرة',
    enName: 'Lenovo AI Smart Glasses (16K Ultra-HD 3000W Camera, Photochromic Lenses & SD Slot)',
    typeAr: 'نظارة ذكية · منتجات AI',
    typeEn: 'AI Smart Glasses · AI Products',
    keywords: [
      'منتجات ai', 'منتجات الذكاء الاصطناعي', 'ai', 'نظارة', 'نظارات', 'نظارة ذكية', 'نظارات ذكية', 'نظارة شمسية', 'لينوفو', 'ذكاء اصطناعي', 'كاميرا', 'تصوير', 'ذاكرة', 'لمس', 'مكالمات', 'مساعد صوتي',
      'lenovo', 'glasses', 'smart glasses', 'ai glasses', 'ai smart glasses', 'ai products', 'camera', '16k', '3000w', 'photochromic', 'sunglasses', 'sd card', 'touch control', 'voice assistant', 'calls', 'lunettes',
    ],
  },
  'prod-55': {
    arName: 'نظارة ذكية GUHUAVMI Google AI بكاميرا Sony 8MP وترجمة فورية وخرائط AR',
    enName: 'GUHUAVMI Google AI Smart Glasses (Sony 8MP 125° Camera, 40+ Language Translation & AR Maps)',
    typeAr: 'نظارة ذكية · منتجات AI',
    typeEn: 'Google AI Smart Glasses · AI Products',
    keywords: [
      'منتجات ai', 'منتجات الذكاء الاصطناعي', 'ai', 'نظارة', 'نظارات', 'نظارة ذكية', 'نظارات ذكية', 'جوجل', 'قوقل', 'غوغل', 'سوني', 'ذكاء اصطناعي', 'كاميرا', 'تصوير', 'ترجمة', 'خرائط', 'اندرويد', 'ايفون',
      'guhuavmi', 'google glass', 'google', 'sony', '8mp', '1080p', 'ultra wide', 'glasses', 'smart glasses', 'ai glasses', 'ai smart glasses', 'ai products', 'translation', 'google assistant', 'google maps', 'photochromic', 'polarized', 'lunettes',
    ],
  },
  'prod-56': {
    arName: 'محول سيارة ذكي CarRocket 4-in-1 لاسلكي CarPlay وAndroid Auto وعكس الشاشة',
    enName: 'CarRocket 4-in-1 Wireless CarPlay, Android Auto & Screen Mirroring Adapter',
    typeAr: 'محول سيارة ذكي · منتجات AI',
    typeEn: 'Smart Car Wireless Adapter · AI Products',
    keywords: [
      'منتجات ai', 'منتجات الذكاء الاصطناعي', 'ai', 'سيارة', 'محول سيارة', 'كار بلاي', 'اندرويد اوتو', 'شاشة السيارة', 'عكس الشاشة', 'لاسلكي', 'واي فاي', 'بلوتوث', 'ذكي',
      'carrocket', 'carplay', 'wireless carplay', 'android auto', 'wireless adapter', '4 in 1', '4-in-1', 'airplay', 'mirror', 'car', 'smart car', 'dongle', 'ai box', 'plug and play', 'wifi', 'bluetooth',
    ],
  },
  'prod-57': {
    arName: 'نظارة ذكية Lenovo AI بكاميرتين 12K (2600W) وترجمة فورية ومكالمات',
    enName: 'Lenovo AI Smart Glasses (12K Dual Cameras 2600W, Translation & Calling)',
    typeAr: 'نظارة ذكية · منتجات AI',
    typeEn: 'AI Smart Glasses · AI Products',
    keywords: [
      'منتجات ai', 'منتجات الذكاء الاصطناعي', 'ai', 'نظارة', 'نظارات', 'نظارة ذكية', 'نظارات ذكية', 'لينوفو', 'ذكاء اصطناعي', 'كاميرا', 'كاميرتين', 'تصوير', 'فيديو', 'ترجمة', 'مكالمات', 'اندرويد', 'ايفون',
      'lenovo', 'glasses', 'smart glasses', 'ai glasses', 'ai smart glasses', 'ai products', 'dual camera', '12k', '2600w', 'translation', 'calls', 'android', 'ios', 'video', 'lunettes',
    ],
  },
  'prod-58': {
    arName: 'نظارة ذكية Lenovo AI بكاميرا 8K Ultra-HD وعدسات متغيرة اللون وتحكم باللمس',
    enName: 'Lenovo AI Smart Glasses (8K Ultra-HD, Photochromic Lenses & Touch Control)',
    typeAr: 'نظارة ذكية · منتجات AI',
    typeEn: 'AI Smart Glasses · AI Products',
    keywords: [
      'منتجات ai', 'منتجات الذكاء الاصطناعي', 'ai', 'نظارة', 'نظارات', 'نظارة ذكية', 'نظارات ذكية', 'نظارة شمسية', 'لينوفو', 'ذكاء اصطناعي', 'كاميرا', 'تصوير', 'ترجمة', 'لمس', 'مكالمات', 'سماعة',
      'lenovo', 'glasses', 'smart glasses', 'ai glasses', 'ai smart glasses', 'ai products', 'camera', '8k', 'ultra hd', 'photochromic', 'discoloration', 'touch control', 'translation', 'calls', 'audio', 'lunettes',
    ],
  },
  'prod-59': {
    arName: 'ساعة ذكية DAORKOW 2 في 1 مع سماعات TWS مدمجة (100+ وضع رياضي وNFC)',
    enName: 'DAORKOW 2-in-1 Smart Watch & Built-in HiFi TWS Earphones (NFC, 100+ Sports Modes)',
    typeAr: 'ساعة ذكية وسماعات · منتجات AI',
    typeEn: '2-in-1 Smart Watch & TWS · AI Products',
    keywords: [
      'منتجات ai', 'منتجات الذكاء الاصطناعي', 'ai', 'ساعة', 'ساعات', 'ساعة ذكية', 'سمارت واتش', 'سماعة', 'سماعات', 'بلوتوث', 'رياضة', 'نوم', 'مكالمات', 'ستانلس', 'داوركو',
      'daorkow', 'smart watch', 'smartwatch', 'tws', 'earphones', 'earbuds', '2 in 1', '2-in-1', 'hifi', 'nfc', 'sports', 'sleep monitoring', 'wireless call', 'stainless steel', 'ios', 'android', 'montre',
    ],
  },
  'prod-60': {
    arName: 'نظارة ذكية Lenovo AI بكاميرا 8K (2400W) وصوت Hi-Fi وعدسات متغيرة اللون',
    enName: 'Lenovo AI Smart Glasses (8K 2400W Camera, Hi-Fi Audio & Photochromic Lenses)',
    typeAr: 'نظارة ذكية · منتجات AI',
    typeEn: 'AI Smart Glasses · AI Products',
    keywords: [
      'منتجات ai', 'منتجات الذكاء الاصطناعي', 'ai', 'نظارة', 'نظارات', 'نظارة ذكية', 'نظارات ذكية', 'نظارة شمسية', 'لينوفو', 'ذكاء اصطناعي', 'كاميرا', 'تصوير', 'ترجمة', 'لمس', 'مكالمات', 'ذاكرة', 'سماعة',
      'lenovo', 'glasses', 'smart glasses', 'ai glasses', 'ai smart glasses', 'ai products', 'camera', '8k', '2400w', 'hifi', 'audio', 'photochromic', 'discoloration', 'sd card', 'touch control', 'translation', 'calls', 'lunettes',
    ],
  },
  'prod-61': {
    arName: 'ساعة ذكية GUHUAVMI AI للمراقبة الصحية ECG+PPG وفحص Health Glance',
    enName: 'GUHUAVMI AI Health Smart Watch (ECG+PPG, HRV, SpO2 & 650mAh Battery)',
    typeAr: 'ساعة ذكية صحية · منتجات AI',
    typeEn: 'AI Health Smart Watch · AI Products',
    keywords: [
      'منتجات ai', 'منتجات الذكاء الاصطناعي', 'ai', 'ساعة', 'ساعات', 'ساعة ذكية', 'سمارت واتش', 'صحية', 'صحة', 'تخطيط القلب', 'نبض', 'أكسجين', 'حرارة', 'نوم', 'بلوتوث', 'مكالمات',
      'guhuavmi', 'smart watch', 'smartwatch', 'health watch', 'ecg', 'ppg', 'hrv', 'spo2', 'temperature', 'sleep', 'bluetooth call', '650mah', 'multi sport', 'health glance', 'montre',
    ],
  },
  'prod-62': {
    arName: 'نظارة ركوب الدراجات الذكية AI Cycling Glasses (Sony IMX219 8MP · 1200P · ترجمة فورية)',
    enName: 'Ultimate AI Cycling Smart Glasses (Sony IMX219 8MP, 1200P Video & ChatGPT AI)',
    typeAr: 'نظارة دراجات ذكية · منتجات AI',
    typeEn: 'AI Cycling Glasses · AI Products',
    keywords: [
      'منتجات ai', 'منتجات الذكاء الاصطناعي', 'ai', 'نظارة', 'نظارات', 'نظارة ذكية', 'نظارات ذكية', 'دراجات', 'دراجة', 'ركوب الدراجات', 'رياضة', 'رياضية', 'سوني', 'كاميرا', 'تصوير', 'ترجمة', 'واي فاي', 'مساعد صوتي', 'شات جي بي تي',
      'cycling glasses', 'ai cycling glasses', 'smart glasses', 'ai glasses', 'sony', 'imx219', '8mp', '1200p', 'eis', 'dual core', 'wifi', 'translation', 'voice wake up', 'chatgpt', 'multimodal', 'cycling', 'bike', 'sport', 'lunettes',
    ],
  },
  'prod-63': {
    arName: 'نظارة رياضية ذكية GUHUAVMI AI بكاميرا 32MP وصوت 360° ومقاومة IP65',
    enName: 'GUHUAVMI 2026 AI Smart Sports Glasses (32MP Ultra-HD, 360° Sound & IP65 Waterproof)',
    typeAr: 'نظارة رياضية ذكية · منتجات AI',
    typeEn: 'AI Smart Sports Glasses · AI Products',
    keywords: [
      'منتجات ai', 'منتجات الذكاء الاصطناعي', 'ai', 'نظارة', 'نظارات', 'نظارة ذكية', 'نظارات ذكية', 'رياضة', 'رياضية', 'دراجات', 'تزلج', 'تسلق', 'كاميرا', 'تصوير', 'فيديو', 'ترجمة', 'صوت محيطي', 'مقاومة للماء', 'شات جي بي تي',
      'guhuavmi', 'smart sports glasses', 'sports glasses', 'smart glasses', 'ai glasses', '32mp', 'ultra hd', '360 surround sound', 'ip65', 'waterproof', 'cycling', 'skiing', 'climb', 'anti shake', 'chatgpt', 'voice interaction', 'fast charging', 'lunettes',
    ],
  },
  'prod-64': {
    arName: 'نظارة ذكية AI بكاميرا 4K Ultra-HD (800W) وذاكرة 32GB ونقل WiFi وترجمة فورية',
    enName: 'AI Smart Glasses (4K Ultra-HD 800W Camera, 32GB Memory, WiFi & Translation)',
    typeAr: 'نظارة ذكية · منتجات AI',
    typeEn: 'AI Smart Glasses · AI Products',
    keywords: [
      'منتجات ai', 'منتجات الذكاء الاصطناعي', 'ai', 'نظارة', 'نظارات', 'نظارة ذكية', 'نظارات ذكية', 'كاميرا', 'تصوير', 'فيديو', 'ذاكرة', 'واي فاي', 'ترجمة', 'محادثة ذكية', 'مكالمات',
      'smart glasses', 'ai glasses', '4k', 'ultra hd', '800w', '8mp', '32gb', '32 memory', 'wifi', 'translation', 'ai conversation', 'ai recognition', 'camera', 'video', 'calls', 'lunettes',
    ],
  },
  'prod-65': {
    arName: 'ساعة عسكرية ذكية GUHUAVMI GPS بخرائط أوفلاين وبطارية 1200mAh ومقاومة IPX8',
    enName: 'GUHUAVMI Military GPS Smart Watch (Offline Map, Compass, IPX8 & 1200mAh Battery)',
    typeAr: 'ساعة عسكرية ذكية · منتجات AI',
    typeEn: 'Military GPS Smart Watch · AI Products',
    keywords: [
      'منتجات ai', 'منتجات الذكاء الاصطناعي', 'ai', 'ساعة', 'ساعات', 'ساعة ذكية', 'ساعة عسكرية', 'سمارت واتش', 'جي بي اس', 'خرائط', 'بوصلة', 'بارومتر', 'كشاف', 'سباحة', 'رياضة', 'مكالمات', 'صحة', 'بطارية',
      'guhuavmi', 'military watch', 'rugged smartwatch', 'smartwatch', 'smart watch', 'gps', 'offline map', 'dual band gps', 'compass', 'altimeter', 'barometer', 'ipx8', 'waterproof', '1200mah', '170 sport modes', 'bluetooth call', 'health monitoring', 'montre',
    ],
  },
  'prod-66': {
    arName: 'جهاز تحليل الوجه والبشرة الاحترافي بالذكاء الاصطناعي Mecavie AI Facial Analyzer',
    enName: 'Mecavie AI Facial & Skin Analyzer Pro Machine (Touchscreen & Microscopic Probe)',
    typeAr: 'جهاز فحص البشرة الذكي · منتجات AI',
    typeEn: 'AI Facial Analyzer · AI Products',
    keywords: [
      'منتجات ai', 'منتجات الذكاء الاصطناعي', 'ai', 'بشرة', 'الوجه', 'تحليل البشرة', 'جهاز فحص البشرة', 'تجميل', 'عيادة', 'صالون', 'مسام', 'بقع', 'فروة الرأس', 'شمس', 'عناية',
      'mecavie', 'facial analyzer', 'skin analyzer', 'ai skin analysis', 'skin detector', 'microscopic detection', 'pores', 'spots', 'age detection', 'scalp analysis', 'beauty machine', 'clinic', 'salon', 'skincare',
    ],
  },
  'prod-67': {
    arName: 'ساعة ومكبر صوت مكتب ذكي TF26 Pro بشاشة لمس HD ومساعد AI صوتي',
    enName: 'TF26 Pro Smart Large-Screen Desk Clock & AI Voice Assistant Speaker',
    typeAr: 'ساعة ذكية ومكبر صوت · منتجات AI',
    typeEn: 'AI Smart Desk Clock Speaker · AI Products',
    keywords: [
      'منتجات ai', 'منتجات الذكاء الاصطناعي', 'ai', 'ساعة', 'منبه', 'مكبر صوت', 'سماعة', 'مكتب', 'شاشة', 'مساعد صوتي', 'بلوتوث', 'طقس', 'موسيقى', 'مكالمات', 'إضاءة',
      'tf26', 'tf26 pro', 'smart clock', 'desk clock', 'ai voice assistant', 'smart speaker', 'hd screen', 'bluetooth 5.4', 'weather display', 'hourly chime', 'music', 'hands-free calling', 'rgb',
    ],
  },
  'prod-68': {
    arName: 'كلب روبوت ذكي Oike AI بأوامر صوتية وحركات استعراضية مع بطاريتين',
    enName: 'Oike Intelligent AI Stunt Robot Dog (Voice Command, Programming & Dual Batteries)',
    typeAr: 'روبوت ذكي تفاعلي · منتجات AI',
    typeEn: 'AI Stunt Robot Dog · AI Products',
    keywords: [
      'منتجات ai', 'منتجات الذكاء الاصطناعي', 'ai', 'روبوت', 'كلب روبوت', 'ألعاب ذكية', 'أطفال', 'أوامر صوتية', 'برمجة', 'موسيقى', 'رقص', 'ريموت', 'تحكم عن بعد', 'بطارية',
      'oike', 'robot dog', 'smart robot', 'ai robot', 'voice command', 'stunt moves', 'smart programming', 'music', 'dance', 'remote control', 'toy', 'robotic pet', 'dual battery',
    ],
  },
  'prod-69': {
    arName: 'قاعدة تبريد عمودية وشاحن مزدوج ليد التحكم PS4 / Pro / Slim مع حامل أقراص',
    enName: 'PS4 / Pro / Slim Vertical Cooling Stand & Dual Controller Charger Dock',
    typeAr: 'ملحق أجهزة ألعاب · أجهزة ألعاب الفيديو والحواسيب',
    typeEn: 'Console Cooling Stand · Video Game Consoles & Computers',
    keywords: [
      'أجهزة ألعاب الفيديو والحواسيب', 'اجهزة العاب الفيديو والحواسيب', 'ألعاب الفيديو', 'حاسوب', 'حواسيب', 'بلايستيشن', 'بلايستيشن 4', 'بلاي ستيشن', 'كونسول', 'يد تحكم', 'ذراع تحكم', 'شاحن يد', 'قاعدة تبريد', 'مروحة تبريد', 'تبريد', 'حامل اقراص',
      'ps4', 'ps4 pro', 'ps4 slim', 'playstation', 'console', 'video game', 'video games', 'gaming', 'computer', 'pc', 'cooling stand', 'cooling fan', 'vertical stand', 'dual charger', 'charging dock', 'controller charger', 'usb hub', 'non-slip',
    ],
  },
  'prod-70': {
    arName: 'جهاز ألعاب Sony PlayStation 4 Slim مع يد تحكم DualShock 4 (نون)',
    enName: 'Sony PlayStation 4 Slim Console + DualShock 4 Wireless Controller',
    typeAr: 'جهاز ألعاب فيديو · أجهزة ألعاب الفيديو والحواسيب',
    typeEn: 'PS4 Gaming Console · Video Game Consoles & Computers',
    keywords: [
      'أجهزة ألعاب الفيديو والحواسيب', 'اجهزة العاب الفيديو والحواسيب', 'ألعاب الفيديو', 'بلايستيشن', 'بلايستيشن 4', 'بلاي ستيشن', 'سوني', 'جهاز العاب', 'كونسول', 'يد تحكم', 'نون',
      'sony', 'ps4', 'ps4 slim', 'playstation 4', 'playstation', 'dualshock 4', 'console', 'video game', 'gaming console', 'noon',
    ],
  },
  'prod-71': {
    arName: 'جهاز ألعاب Sony PlayStation 4 Slim مع يدي تحكم DualShock 4 (أسود + تمويه · نون)',
    enName: 'Sony PlayStation 4 Slim Console + Dual Controllers (Black & Green Camo)',
    typeAr: 'جهاز ألعاب فيديو مع يدين · أجهزة ألعاب الفيديو والحواسيب',
    typeEn: 'PS4 Console Dual Controller Bundle · Video Game Consoles & Computers',
    keywords: [
      'أجهزة ألعاب الفيديو والحواسيب', 'اجهزة العاب الفيديو والحواسيب', 'ألعاب الفيديو', 'بلايستيشن', 'بلايستيشن 4', 'بلاي ستيشن', 'سوني', 'جهاز العاب', 'كونسول', 'يدين', 'يدي تحكم', 'ذراع تحكم', 'تمويه', 'نون',
      'sony', 'ps4', 'ps4 slim', 'playstation 4', 'playstation', 'dualshock 4', 'camo', 'camouflage', 'dual controller', 'two controllers', 'console', 'video game', 'gaming console', 'noon',
    ],
  },
  'prod-72': {
    arName: 'جهاز ألعاب Sony PlayStation 5 Slim (نسخة الأقراص · 1TB) مع يد DualSense (نون)',
    enName: 'Sony PlayStation 5 Slim Console (Disc Edition · 1TB + DualSense)',
    typeAr: 'جهاز ألعاب فيديو PS5 · أجهزة ألعاب الفيديو والحواسيب',
    typeEn: 'PS5 Slim Gaming Console · Video Game Consoles & Computers',
    keywords: [
      'أجهزة ألعاب الفيديو والحواسيب', 'اجهزة العاب الفيديو والحواسيب', 'ألعاب الفيديو', 'بلايستيشن', 'بلايستيشن 5', 'بلاي ستيشن 5', 'سوني', 'جهاز العاب', 'كونسول', 'يد تحكم', 'نون', 'سليم', 'اقراص',
      'sony', 'ps5', 'ps5 slim', 'playstation 5', 'playstation', 'dualsense', 'disc edition', '1tb', '4k', 'hdr', 'console', 'video game', 'gaming console', 'noon',
    ],
  },
  'prod-73': {
    arName: 'جهاز ألعاب Sony PlayStation 5 (نسخة ديجيتال) مع يد DualSense — خصم 37% (نون)',
    enName: 'Sony PlayStation 5 Console (Digital Edition + DualSense · 37% Off)',
    typeAr: 'جهاز ألعاب فيديو PS5 ديجيتال · أجهزة ألعاب الفيديو والحواسيب',
    typeEn: 'PS5 Digital Edition Gaming Console · Video Game Consoles & Computers',
    keywords: [
      'أجهزة ألعاب الفيديو والحواسيب', 'اجهزة العاب الفيديو والحواسيب', 'ألعاب الفيديو', 'بلايستيشن', 'بلايستيشن 5', 'بلاي ستيشن 5', 'سوني', 'جهاز العاب', 'كونسول', 'يد تحكم', 'نون', 'ديجيتال', 'رقمي', 'خصم',
      'sony', 'ps5', 'ps5 digital', 'digital edition', 'playstation 5', 'playstation', 'dualsense', '4k', 'hdr', 'console', 'video game', 'gaming console', 'noon',
    ],
  },
  'prod-74': {
    arName: 'جهاز ألعاب Sony PlayStation 5 Slim (نسخة الأقراص) مع يد DualSense ولعبة God of War Ragnarök (نون)',
    enName: 'Sony PlayStation 5 Slim (Disc Edition) + DualSense & God of War Ragnarök Bundle',
    typeAr: 'حزمة جهاز ألعاب PS5 Slim + لعبة · أجهزة ألعاب الفيديو والحواسيب',
    typeEn: 'PS5 Slim Disc Bundle + Game · Video Game Consoles & Computers',
    keywords: [
      'أجهزة ألعاب الفيديو والحواسيب', 'اجهزة العاب الفيديو والحواسيب', 'ألعاب الفيديو', 'بلايستيشن', 'بلايستيشن 5', 'بلاي ستيشن 5', 'سوني', 'جهاز العاب', 'كونسول', 'يد تحكم', 'نون', 'سليم', 'اقراص', 'جود اوف وار', 'راجناروك', 'حزمة', 'خصم',
      'sony', 'ps5', 'ps5 slim', 'playstation 5', 'playstation', 'dualsense', 'disc edition', 'god of war', 'god of war ragnarok', 'ragnarok', 'bundle', 'console', 'video game', 'gaming console', 'noon',
    ],
  },
  'prod-75': {
    arName: 'جهاز ألعاب Sony PlayStation 5 (نسخة ديجيتال · 825GB) حزمة Fortnite مع يد DualSense (نون)',
    enName: 'Sony PlayStation 5 Digital Edition (825GB) Fortnite Flowering Chaos Bundle + DualSense',
    typeAr: 'حزمة جهاز ألعاب PS5 ديجيتال + Fortnite · أجهزة ألعاب الفيديو والحواسيب',
    typeEn: 'PS5 Digital Fortnite Bundle · Video Game Consoles & Computers',
    keywords: [
      'أجهزة ألعاب الفيديو والحواسيب', 'اجهزة العاب الفيديو والحواسيب', 'ألعاب الفيديو', 'بلايستيشن', 'بلايستيشن 5', 'بلاي ستيشن 5', 'سوني', 'جهاز العاب', 'كونسول', 'يد تحكم', 'نون', 'ديجيتال', 'فورتنايت', 'حزمة',
      'sony', 'ps5', 'ps5 digital', 'digital edition', '825gb', 'playstation 5', 'playstation', 'dualsense', 'fortnite', 'flowering chaos', 'bundle', 'console', 'video game', 'gaming console', 'noon',
    ],
  },
  'prod-76': {
    arName: "جهاز ألعاب Sony PlayStation 5 Slim (نسخة الأقراص · 1TB) حزمة Marvel's Spider-Man 2 (نون)",
    enName: "Sony PlayStation 5 Slim Console (Disc Edition · 1TB) Marvel's Spider-Man 2 Bundle + DualSense",
    typeAr: 'حزمة جهاز ألعاب PS5 Slim + Spider-Man 2 · أجهزة ألعاب الفيديو والحواسيب',
    typeEn: "PS5 Slim Spider-Man 2 Bundle · Video Game Consoles & Computers",
    keywords: [
      'أجهزة ألعاب الفيديو والحواسيب', 'اجهزة العاب الفيديو والحواسيب', 'ألعاب الفيديو', 'بلايستيشن', 'بلايستيشن 5', 'بلاي ستيشن 5', 'سوني', 'جهاز العاب', 'كونسول', 'يد تحكم', 'نون', 'سليم', 'اقراص', 'سبايدرمان', 'سبايدر مان', 'حزمة',
      'sony', 'ps5', 'ps5 slim', 'disc edition', '1tb', 'playstation 5', 'playstation', 'dualsense', 'spider-man', 'spider-man 2', 'spiderman', 'marvel', 'bundle', 'console', 'video game', 'gaming console', 'noon',
    ],
  },
  'prod-77': {
    arName: 'جهاز ألعاب Sony PlayStation 5 (نسخة الأقراص القياسية) مع يد DualSense — خصم 41% (نون)',
    enName: 'Sony PlayStation 5 Console (Standard Disc Edition + DualSense · 41% Off)',
    typeAr: 'جهاز ألعاب فيديو PS5 أقراص · أجهزة ألعاب الفيديو والحواسيب',
    typeEn: 'PS5 Standard Disc Gaming Console · Video Game Consoles & Computers',
    keywords: [
      'أجهزة ألعاب الفيديو والحواسيب', 'اجهزة العاب الفيديو والحواسيب', 'ألعاب الفيديو', 'بلايستيشن', 'بلايستيشن 5', 'بلاي ستيشن 5', 'سوني', 'جهاز العاب', 'كونسول', 'يد تحكم', 'نون', 'اقراص', 'قياسية', 'خصم',
      'sony', 'ps5', 'ps5 disc', 'standard edition', 'disc edition', 'playstation 5', 'playstation', 'dualsense', '4k', 'hdr', 'console', 'video game', 'gaming console', 'noon',
    ],
  },
  'prod-78': {
    arName: 'حزمة Sony PlayStation 5 Slim (نسخة الأقراص) مع عجلة قيادة ودواسات Logitech G29 (نون)',
    enName: 'Sony PlayStation 5 Slim (Disc Edition) + Logitech G29 Racing Wheel & Pedals Bundle',
    typeAr: 'حزمة جهاز ألعاب PS5 Slim + عجلة سباقات · أجهزة ألعاب الفيديو والحواسيب',
    typeEn: 'PS5 Slim + Logitech G29 Racing Bundle · Video Game Consoles & Computers',
    keywords: [
      'أجهزة ألعاب الفيديو والحواسيب', 'اجهزة العاب الفيديو والحواسيب', 'ألعاب الفيديو', 'بلايستيشن', 'بلايستيشن 5', 'بلاي ستيشن 5', 'سوني', 'جهاز العاب', 'كونسول', 'يد تحكم', 'نون', 'سليم', 'اقراص', 'عجلة قيادة', 'دركسيون', 'دواسات', 'لوجيتك', 'سباقات', 'حزمة',
      'sony', 'ps5', 'ps5 slim', 'disc edition', 'playstation 5', 'playstation', 'dualsense', 'logitech', 'logitech g29', 'g29', 'racing wheel', 'steering wheel', 'pedals', 'driving force', 'bundle', 'console', 'video game', 'noon',
    ],
  },
  'prod-79': {
    arName: 'جهاز ألعاب Sony PlayStation 4 Slim (أبيض جليدي) مع يد تحكم DualShock 4 (نون)',
    enName: 'Sony PlayStation 4 Slim Console (Glacier White) + DualShock 4 Wireless Controller',
    typeAr: 'جهاز ألعاب فيديو PS4 أبيض · أجهزة ألعاب الفيديو والحواسيب',
    typeEn: 'PS4 Slim Glacier White Console · Video Game Consoles & Computers',
    keywords: [
      'أجهزة ألعاب الفيديو والحواسيب', 'اجهزة العاب الفيديو والحواسيب', 'ألعاب الفيديو', 'بلايستيشن', 'بلايستيشن 4', 'بلاي ستيشن 4', 'سوني', 'جهاز العاب', 'كونسول', 'يد تحكم', 'نون', 'سليم', 'أبيض',
      'sony', 'ps4', 'ps4 slim', 'playstation 4', 'playstation', 'glacier white', 'white', 'dualshock 4', 'console', 'video game', 'gaming console', 'noon',
    ],
  },
  'prod-80': {
    arName: 'جهاز ألعاب Sony PlayStation 5 Slim (ديجيتال · 825GB) حزمة Fortnite الشرق الأوسط (نون)',
    enName: 'Sony PlayStation 5 Slim Digital Edition (825GB) Fortnite Flowering Chaos Bundle (ME)',
    typeAr: 'حزمة جهاز ألعاب PS5 Slim ديجيتال + Fortnite · أجهزة ألعاب الفيديو والحواسيب',
    typeEn: 'PS5 Slim Digital Fortnite Bundle · Video Game Consoles & Computers',
    keywords: [
      'أجهزة ألعاب الفيديو والحواسيب', 'اجهزة العاب الفيديو والحواسيب', 'ألعاب الفيديو', 'بلايستيشن', 'بلايستيشن 5', 'بلاي ستيشن 5', 'سوني', 'جهاز العاب', 'كونسول', 'يد تحكم', 'نون', 'سليم', 'ديجيتال', 'فورتنايت', 'حزمة',
      'sony', 'ps5', 'ps5 slim', 'ps5 digital', 'digital edition', '825gb', 'playstation 5', 'playstation', 'dualsense', 'fortnite', 'flowering chaos', 'bundle', 'console', 'video game', 'gaming console', 'noon',
    ],
  },
  'prod-81': {
    arName: 'حزمة Sony PlayStation 5 Pro مع يدي DualSense ولعبة Grand Theft Auto VI (نون)',
    enName: 'Sony PlayStation 5 Pro Console + 2 DualSense Controllers & GTA VI Bundle',
    typeAr: 'حزمة جهاز ألعاب PS5 Pro + يدين + GTA 6 · أجهزة ألعاب الفيديو والحواسيب',
    typeEn: 'PS5 Pro + 2 Controllers + GTA VI Bundle · Video Game Consoles & Computers',
    keywords: [
      'أجهزة ألعاب الفيديو والحواسيب', 'اجهزة العاب الفيديو والحواسيب', 'ألعاب الفيديو', 'بلايستيشن', 'بلايستيشن 5', 'بلايستيشن 5 برو', 'سوني', 'جهاز العاب', 'كونسول', 'يدين', 'يدي تحكم', 'قراند', 'جي تي اي', 'حزمة', 'نون',
      'sony', 'ps5', 'ps5 pro', 'playstation 5', 'playstation 5 pro', 'playstation', 'dualsense', 'dual controller', 'two controllers', 'gta 6', 'gta vi', 'grand theft auto 6', 'grand theft auto vi', 'rockstar', 'bundle', 'console', 'video game', 'noon',
    ],
  },
  'prod-82': {
    arName: 'حزمة Sony PlayStation 5 Slim مع يد DualSense ولعبة Grand Theft Auto VI (نون)',
    enName: 'Sony PlayStation 5 Slim Console + DualSense Controller & GTA VI Bundle',
    typeAr: 'حزمة جهاز ألعاب PS5 Slim + GTA 6 · أجهزة ألعاب الفيديو والحواسيب',
    typeEn: 'PS5 Slim + GTA VI Bundle · Video Game Consoles & Computers',
    keywords: [
      'أجهزة ألعاب الفيديو والحواسيب', 'اجهزة العاب الفيديو والحواسيب', 'ألعاب الفيديو', 'بلايستيشن', 'بلايستيشن 5', 'بلايستيشن 5 سليم', 'سوني', 'جهاز العاب', 'كونسول', 'يد تحكم', 'قراند', 'جي تي اي', 'حزمة', 'نون', 'سليم',
      'sony', 'ps5', 'ps5 slim', 'playstation 5', 'playstation 5 slim', 'playstation', 'dualsense', 'gta 6', 'gta vi', 'grand theft auto 6', 'grand theft auto vi', 'rockstar', 'bundle', 'console', 'video game', 'noon',
    ],
  },
  'prod-83': {
    arName: 'جهاز ألعاب Sony PlayStation 5 Slim (نسخة الأقراص · SSD فائق السرعة · نون)',
    enName: 'Sony PlayStation 5 Slim Console (Disc Edition · Ultra-High Speed SSD)',
    typeAr: 'جهاز ألعاب فيديو PS5 Slim أقراص · أجهزة ألعاب الفيديو والحواسيب',
    typeEn: 'PS5 Slim Disc Edition Console · Video Game Consoles & Computers',
    keywords: [
      'أجهزة ألعاب الفيديو والحواسيب', 'اجهزة العاب الفيديو والحواسيب', 'ألعاب الفيديو', 'بلايستيشن', 'بلايستيشن 5', 'بلايستيشن 5 سليم', 'سوني', 'جهاز العاب', 'كونسول', 'اقراص', 'سليم', 'نون',
      'sony', 'ps5', 'ps5 slim', 'disc edition', 'playstation 5', 'playstation 5 slim', 'playstation', 'ssd', '3d audio', 'haptic feedback', 'console', 'video game', 'gaming console', 'noon',
    ],
  },
  'prod-84': {
    arName: 'جهاز ألعاب Sony PlayStation 5 (نسخة الأقراص) مع يد DualSense وقاعدة تثبيت (نون)',
    enName: 'Sony PlayStation 5 Console (Standard Disc Edition) + DualSense & Stand',
    typeAr: 'جهاز ألعاب فيديو PS5 أقراص · أجهزة ألعاب الفيديو والحواسيب',
    typeEn: 'PS5 Standard Disc Console · Video Game Consoles & Computers',
    keywords: [
      'أجهزة ألعاب الفيديو والحواسيب', 'اجهزة العاب الفيديو والحواسيب', 'ألعاب الفيديو', 'بلايستيشن', 'بلايستيشن 5', 'بلاي ستيشن 5', 'سوني', 'جهاز العاب', 'كونسول', 'يد تحكم', 'اقراص', 'قياسية', 'نون',
      'sony', 'ps5', 'ps5 disc', 'standard edition', 'disc edition', 'playstation 5', 'playstation', 'dualsense', 'stand', 'console', 'video game', 'gaming console', 'noon',
    ],
  },
  'prod-85': {
    arName: 'قارئ أقراص Sony PlayStation 5 Disc Drive الأصلي لأجهزة Slim الديجيتال — خصم 41% (نون)',
    enName: 'Official Sony PlayStation Disc Drive for PS5 Digital Edition (Slim)',
    typeAr: 'قارئ أقراص PS5 الأصلي · أجهزة ألعاب الفيديو والحواسيب',
    typeEn: 'PS5 Disc Drive Add-On · Video Game Consoles & Computers',
    keywords: [
      'أجهزة ألعاب الفيديو والحواسيب', 'اجهزة العاب الفيديو والحواسيب', 'ألعاب الفيديو', 'بلايستيشن', 'بلايستيشن 5', 'سوني', 'قارئ أقراص', 'محرك أقراص', 'سليم', 'ديجيتال', 'أقراص', 'ملحقات', 'خصم', 'نون',
      'sony', 'ps5', 'ps5 slim', 'ps5 pro', 'disc drive', 'blu-ray', 'digital edition', 'playstation 5', 'playstation', 'slim', 'addon', 'accessory', 'noon',
    ],
  },
  'prod-86': {
    arName: 'جهاز ألعاب Microsoft Xbox Series S (أبيض) مع يد تحكم لاسلكية Xbox (نون)',
    enName: 'Microsoft Xbox Series S Console (Robot White) + Xbox Wireless Controller',
    typeAr: 'جهاز ألعاب فيديو Xbox Series S · أجهزة ألعاب الفيديو والحواسيب',
    typeEn: 'Xbox Series S Gaming Console · Video Game Consoles & Computers',
    keywords: [
      'أجهزة ألعاب الفيديو والحواسيب', 'اجهزة العاب الفيديو والحواسيب', 'ألعاب الفيديو', 'اكس بوكس', 'إكس بوكس', 'اكسبوكس', 'سيريس اس', 'مايكروسوفت', 'جهاز العاب', 'كونسول', 'يد تحكم', 'نون', 'أبيض',
      'microsoft', 'xbox', 'xbox series s', 'series s', 'robot white', 'digital', 'controller', 'console', 'video game', 'gaming console', 'noon',
    ],
  },
  'prod-87': {
    arName: 'جهاز ألعاب Microsoft Xbox Series S (512GB ديجيتال) مع يد تحكم لاسلكية (نون)',
    enName: 'Microsoft Xbox Series S (512GB Digital Console) + Wireless Controller',
    typeAr: 'جهاز ألعاب فيديو Xbox Series S 512GB · أجهزة ألعاب الفيديو والحواسيب',
    typeEn: 'Xbox Series S 512GB Digital Console · Video Game Consoles & Computers',
    keywords: [
      'أجهزة ألعاب الفيديو والحواسيب', 'اجهزة العاب الفيديو والحواسيب', 'ألعاب الفيديو', 'اكس بوكس', 'إكس بوكس', 'اكسبوكس', 'سيريس اس', 'مايكروسوفت', 'جهاز العاب', 'كونسول', 'يد تحكم', 'نون', '512', 'ديجيتال',
      'microsoft', 'xbox', 'xbox series s', 'series s', '512gb', '512 gb', 'digital', 'wireless controller', 'console', 'video game', 'gaming console', 'noon',
    ],
  },
  'prod-88': {
    arName: 'جهاز ألعاب Microsoft Xbox Series S مع يدي تحكم لاسلكيتين (أبيض + أسود · نون)',
    enName: 'Microsoft Xbox Series S Console + 2 Wireless Controllers (White & Carbon Black)',
    typeAr: 'حزمة جهاز ألعاب Xbox Series S مع يدين · أجهزة ألعاب الفيديو والحواسيب',
    typeEn: 'Xbox Series S Dual Controller Bundle · Video Game Consoles & Computers',
    keywords: [
      'أجهزة ألعاب الفيديو والحواسيب', 'اجهزة العاب الفيديو والحواسيب', 'ألعاب الفيديو', 'اكس بوكس', 'إكس بوكس', 'اكسبوكس', 'سيريس اس', 'مايكروسوفت', 'جهاز العاب', 'كونسول', 'يدين', 'يدي تحكم', 'ذراعين', 'أسود', 'أبيض', 'نون',
      'microsoft', 'xbox', 'xbox series s', 'series s', 'dual controller', 'two controllers', '2 controllers', 'carbon black', 'robot white', 'digital', 'console', 'video game', 'gaming console', 'noon',
    ],
  },
  'prod-89': {
    arName: 'جهاز ألعاب Microsoft Xbox Series S مع يدي تحكم لاسلكيتين (أبيض روبوتي · نون)',
    enName: 'Microsoft Xbox Series S Console + 2 Robot White Wireless Controllers',
    typeAr: 'حزمة جهاز ألعاب Xbox Series S مع يدين بيضاوين · أجهزة ألعاب الفيديو والحواسيب',
    typeEn: 'Xbox Series S Twin White Controller Bundle · Video Game Consoles & Computers',
    keywords: [
      'أجهزة ألعاب الفيديو والحواسيب', 'اجهزة العاب الفيديو والحواسيب', 'ألعاب الفيديو', 'اكس بوكس', 'إكس بوكس', 'اكسبوكس', 'سيريس اس', 'مايكروسوفت', 'جهاز العاب', 'كونسول', 'يدين', 'يدي تحكم', 'ذراعين', 'أبيض', 'نون',
      'microsoft', 'xbox', 'xbox series s', 'series s', 'dual controller', 'two controllers', '2 controllers', 'robot white', 'white', 'digital', 'console', 'video game', 'gaming console', 'noon',
    ],
  },
  'prod-90': {
    arName: 'جهاز ألعاب Microsoft Xbox Series S (إصدار 1TB أسود كربوني) مع يد لاسلكية (نون)',
    enName: 'Microsoft Xbox Series S (1TB Carbon Black Edition) + Wireless Controller',
    typeAr: 'جهاز ألعاب فيديو Xbox Series S 1TB أسود · أجهزة ألعاب الفيديو والحواسيب',
    typeEn: 'Xbox Series S 1TB Carbon Black · Video Game Consoles & Computers',
    keywords: [
      'أجهزة ألعاب الفيديو والحواسيب', 'اجهزة العاب الفيديو والحواسيب', 'ألعاب الفيديو', 'اكس بوكس', 'إكس بوكس', 'اكسبوكس', 'سيريس اس', 'مايكروسوفت', 'جهاز العاب', 'كونسول', 'يد تحكم', 'أسود', '1 تيرا', 'نون',
      'microsoft', 'xbox', 'xbox series s', 'series s', '1tb', 'carbon black', 'black', 'digital', 'wireless controller', 'console', 'video game', 'gaming console', 'noon',
    ],
  },
  'prod-91': {
    arName: 'جهاز ألعاب Sony PlayStation 5 (نسخة الأقراص) مع يدي تحكم DualSense أبيض + أزرق (نون)',
    enName: 'Sony PlayStation 5 (Disc Edition) + 2 DualSense Controllers (White & Starlight Blue)',
    typeAr: 'جهاز ألعاب فيديو PS5 مع يدين DualSense · أجهزة ألعاب الفيديو والحواسيب',
    typeEn: 'PS5 Disc Edition Dual Controller Bundle · Video Game Consoles & Computers',
    keywords: [
      'أجهزة ألعاب الفيديو والحواسيب', 'اجهزة العاب الفيديو والحواسيب', 'ألعاب الفيديو', 'بلايستيشن', 'بلايستيشن 5', 'بلاي ستيشن 5', 'سوني', 'جهاز العاب', 'كونسول', 'يدين', 'يدي تحكم', 'أزرق', 'أبيض', 'اقراص', 'خصم', 'نون',
      'sony', 'ps5', 'ps5 disc', 'disc edition', 'playstation 5', 'playstation', 'dualsense', 'dual controller', 'two controllers', '2 controllers', 'starlight blue', 'blue', 'console', 'video game', 'noon',
    ],
  },
  'prod-92': {
    arName: 'جهاز ألعاب Microsoft Xbox Series X (إصدار 2TB Galaxy Black الخاص) مع يد لاسلكية (نون)',
    enName: 'Microsoft Xbox Series X (2TB Galaxy Black Special Edition) + Wireless Controller',
    typeAr: 'جهاز ألعاب فيديو Xbox Series X 2TB · أجهزة ألعاب الفيديو والحواسيب',
    typeEn: 'Xbox Series X 2TB Galaxy Black · Video Game Consoles & Computers',
    keywords: [
      'أجهزة ألعاب الفيديو والحواسيب', 'اجهزة العاب الفيديو والحواسيب', 'ألعاب الفيديو', 'اكس بوكس', 'إكس بوكس', 'اكسبوكس', 'سيريس اكس', 'مايكروسوفت', 'جهاز العاب', 'كونسول', 'يد تحكم', 'اسود', '2 تيرا', 'اقراص', 'نون',
      'microsoft', 'xbox', 'xbox series x', 'series x', '2tb', 'galaxy black', 'special edition', 'black', 'disc', '4k', 'wireless controller', 'console', 'video game', 'gaming console', 'noon',
    ],
  },
  'prod-93': {
    arName: 'جهاز ألعاب Microsoft Xbox Series X (1TB) مع يدي تحكم لاسلكيتين أسود كربوني (نون)',
    enName: 'Microsoft Xbox Series X (1TB Disc Edition) + 2 Carbon Black Wireless Controllers',
    typeAr: 'حزمة جهاز ألعاب Xbox Series X مع يدين · أجهزة ألعاب الفيديو والحواسيب',
    typeEn: 'Xbox Series X 1TB Dual Controller Bundle · Video Game Consoles & Computers',
    keywords: [
      'أجهزة ألعاب الفيديو والحواسيب', 'اجهزة العاب الفيديو والحواسيب', 'ألعاب الفيديو', 'اكس بوكس', 'إكس بوكس', 'اكسبوكس', 'سيريس اكس', 'مايكروسوفت', 'جهاز العاب', 'كونسول', 'يدين', 'يدي تحكم', 'ذراعين', 'أسود', '1 تيرا', 'اقراص', 'نون',
      'microsoft', 'xbox', 'xbox series x', 'series x', '1tb', 'carbon black', 'dual controller', 'two controllers', '2 controllers', 'disc', '4k', 'console', 'video game', 'gaming console', 'noon',
    ],
  },
  'prod-94': {
    arName: 'حزمة Microsoft Xbox Series X (1TB) مع يد تحكم ولعبة Call of Duty: Vanguard (نون)',
    enName: 'Microsoft Xbox Series X (1TB) + Wireless Controller & Call of Duty: Vanguard Bundle',
    typeAr: 'حزمة جهاز ألعاب Xbox Series X + Call of Duty · أجهزة ألعاب الفيديو والحواسيب',
    typeEn: 'Xbox Series X Call of Duty Vanguard Bundle · Video Game Consoles & Computers',
    keywords: [
      'أجهزة ألعاب الفيديو والحواسيب', 'اجهزة العاب الفيديو والحواسيب', 'ألعاب الفيديو', 'اكس بوكس', 'إكس بوكس', 'اكسبوكس', 'سيريس اكس', 'مايكروسوفت', 'جهاز العاب', 'كونسول', 'يد تحكم', 'كول اوف ديوتي', 'فانغارد', 'فانجارد', 'اسود', '1 تيرا', 'اقراص', 'نون',
      'microsoft', 'xbox', 'xbox series x', 'series x', '1tb', 'call of duty', 'vanguard', 'cod', 'cod vanguard', 'carbon black', 'disc', '4k', 'wireless controller', 'bundle', 'console', 'video game', 'noon',
    ],
  },
  'prod-95': {
    arName: 'جهاز ألعاب Microsoft Xbox Series X (1TB) مع يدين (أسود + Forza Horizon 5 · نون)',
    enName: 'Microsoft Xbox Series X (1TB) + 2 Controllers (Carbon Black & Forza Horizon 5 Limited Edition)',
    typeAr: 'حزمة جهاز ألعاب Xbox Series X مع يدين · أجهزة ألعاب الفيديو والحواسيب',
    typeEn: 'Xbox Series X Forza Horizon 5 Controller Bundle · Video Game Consoles & Computers',
    keywords: [
      'أجهزة ألعاب الفيديو والحواسيب', 'اجهزة العاب الفيديو والحواسيب', 'ألعاب الفيديو', 'اكس بوكس', 'إكس بوكس', 'اكسبوكس', 'سيريس اكس', 'مايكروسوفت', 'جهاز العاب', 'كونسول', 'يدين', 'يدي تحكم', 'ذراعين', 'فورزا', 'فورزا هورايزن', 'اصدار محدود', 'أسود', '1 تيرا', 'اقراص', 'نون',
      'microsoft', 'xbox', 'xbox series x', 'series x', '1tb', 'forza', 'forza horizon 5', 'limited edition', 'carbon black', 'dual controller', 'two controllers', '2 controllers', 'disc', '4k', 'console', 'video game', 'noon',
    ],
  },
  'prod-96': {
    arName: 'جهاز ألعاب فيديو من نون (خصم 15%)',
    enName: 'Video Game Console Deal from Noon (15% Off)',
    typeAr: 'جهاز ألعاب فيديو · أجهزة ألعاب الفيديو والحواسيب',
    typeEn: 'Video Game Console · Video Game Consoles & Computers',
    isGenericTitle: true,
    keywords: [
      'أجهزة ألعاب الفيديو والحواسيب', 'اجهزة العاب الفيديو والحواسيب', 'ألعاب الفيديو', 'جهاز العاب', 'أجهزة ألعاب', 'اجهزة العاب', 'كونسول', 'اقراص', 'قرص', 'شريط', 'بلايستيشن', 'اكس بوكس', 'نينتندو', 'خصم', 'نون',
      'video game console', 'gaming console', 'console', 'video game', 'gaming', 'disc', 'discount', 'noon',
    ],
  },
  'prod-97': {
    arName: 'قرص / لعبة PS4 من نون (خصم 63%)',
    enName: 'PS4 Video Game Disc Deal from Noon (63% Off)',
    typeAr: 'ألعاب PS4 · قسم الألعاب',
    typeEn: 'PS4 Game Disc · Games Section',
    isGenericTitle: true,
    keywords: [
      'ألعاب ps4', 'العاب ps4', 'قسم الألعاب', 'قسم الالعاب', 'ألعاب', 'العاب', 'اقراص', 'قرص', 'شريط', 'اسطوانة', 'لعبة', 'العاب الفيديو', 'بلايستيشن', 'بلايستيشن 4', 'ps4', 'خصم', 'نون',
      'ps4 games', 'games section', 'gaming', 'game', 'game disc', 'disc', 'video game', 'blu-ray', 'discount', 'noon',
    ],
  },
  'prod-98': {
    arName: 'قرص / لعبة PS4 من نون (خصم 58%)',
    enName: 'PS4 Video Game Disc Deal from Noon (58% Off)',
    typeAr: 'ألعاب PS4 · قسم الألعاب',
    typeEn: 'PS4 Game Disc · Games Section',
    isGenericTitle: true,
    keywords: [
      'ألعاب ps4', 'العاب ps4', 'قسم الألعاب', 'قسم الالعاب', 'ألعاب', 'العاب', 'اقراص', 'قرص', 'شريط', 'اسطوانة', 'لعبة', 'العاب الفيديو', 'بلايستيشن', 'بلايستيشن 4', 'ps4', 'خصم', 'نون',
      'ps4 games', 'games section', 'gaming', 'game', 'game disc', 'disc', 'video game', 'blu-ray', 'discount', 'noon',
    ],
  },
  'prod-99': {
    arName: 'قرص / لعبة PS5 من نون',
    enName: 'PS5 Video Game Disc Product from Noon',
    typeAr: 'ألعاب PS5 · قسم الألعاب',
    typeEn: 'PS5 Game Disc · Games Section',
    isGenericTitle: true,
    keywords: [
      'ألعاب ps5', 'العاب ps5', 'قسم الألعاب', 'قسم الالعاب', 'ألعاب', 'العاب', 'اقراص', 'قرص', 'شريط', 'اسطوانة', 'لعبة', 'العاب الفيديو', 'بلايستيشن', 'بلايستيشن 5', 'ps5', 'نون',
      'ps5 games', 'games section', 'gaming', 'game', 'game disc', 'disc', 'video game', 'blu-ray', 'noon',
    ],
  },
  'prod-100': {
    arName: 'قرص / لعبة PS5 من نون (خصم 8%)',
    enName: 'PS5 Video Game Disc Deal from Noon (8% Off)',
    typeAr: 'ألعاب PS5 · قسم الألعاب',
    typeEn: 'PS5 Game Disc · Games Section',
    isGenericTitle: true,
    keywords: [
      'ألعاب ps5', 'العاب ps5', 'قسم الألعاب', 'قسم الالعاب', 'ألعاب', 'العاب', 'اقراص', 'قرص', 'شريط', 'اسطوانة', 'لعبة', 'العاب الفيديو', 'بلايستيشن', 'بلايستيشن 5', 'ps5', 'خصم', 'نون',
      'ps5 games', 'games section', 'gaming', 'game', 'game disc', 'disc', 'video game', 'blu-ray', 'discount', 'noon',
    ],
  },
  'prod-101': {
    arName: 'لعبة God of War Ragnarök لجهاز PS5 من نون (خصم 64%)',
    enName: 'God of War Ragnarök (PS5) Game Disc Deal from Noon (64% Off)',
    typeAr: 'ألعاب PS5 · قسم الألعاب',
    typeEn: 'PS5 Game Disc · Games Section',
    isGenericTitle: false,
    keywords: [
      'god of war', 'god of war ragnarok', 'ragnarok', 'kratos', 'atreus', 'freya', 'thor', 'odin', 'mimir', 'santa monica studio', 'playstation studios',
      'جود اوف وار', 'قود اوف وار', 'غود اوف وور', 'راغناروك', 'راجناروك', 'إله الحرب', 'اله الحرب', 'كريتوس', 'كراتوس', 'أتريوس', 'اتريوس', 'لعبة الفاس', 'الراجل القرع',
      'ألعاب ps5', 'العاب ps5', 'قسم الألعاب', 'قسم الالعاب', 'ألعاب', 'العاب', 'اقراص', 'قرص', 'شريط', 'اسطوانة', 'لعبة', 'العاب الفيديو', 'بلايستيشن', 'بلايستيشن 5', 'ps5', 'خصم', 'نون',
      'ps5 games', 'games section', 'gaming', 'game', 'game disc', 'disc', 'video game', 'blu-ray', 'discount', 'noon',
    ],
  },
  'prod-102': {
    arName: 'لعبة Split Fiction لجهاز PS5 من نون (خصم 7%)',
    enName: 'Split Fiction (PS5) Game Disc Deal from Noon (7% Off)',
    typeAr: 'ألعاب PS5 · قسم الألعاب',
    typeEn: 'PS5 Game Disc · Games Section',
    isGenericTitle: false,
    keywords: [
      'split fiction', 'hazelight', 'ea originals', 'it takes two', 'mio', 'mio hudson', 'zoe', 'zoe foster', 'two player co-op', 'coop', 'co-op', 'pegi 16',
      'سبليت فيكشن', 'سبلت فكشن', 'ميو', 'زوي', 'هازيلايت', 'ات تيكس تو', 'لعبة تعاونية', 'لعب تعاوني', 'لاعبيين', 'اثنين', 'شريط لاعبين',
      'ألعاب ps5', 'العاب ps5', 'قسم الألعاب', 'قسم الالعاب', 'ألعاب', 'العاب', 'اقراص', 'قرص', 'شريط', 'اسطوانة', 'لعبة', 'العاب الفيديو', 'بلايستيشن', 'بلايستيشن 5', 'ps5', 'خصم', 'نون',
      'ps5 games', 'games section', 'gaming', 'game', 'game disc', 'disc', 'video game', 'blu-ray', 'discount', 'noon',
    ],
  },
  'prod-103': {
    arName: "لعبة Marvel's Spider-Man 2 لجهاز PS5 من نون (خصم 49%)",
    enName: "Marvel's Spider-Man 2 (PS5) Game Disc Deal from Noon (49% Off)",
    typeAr: 'ألعاب PS5 · قسم الألعاب',
    typeEn: 'PS5 Game Disc · Games Section',
    isGenericTitle: false,
    keywords: [
      'spider-man 2', 'spiderman 2', 'spider man 2', 'marvel', 'insomniac games', 'playstation studios', 'peter parker', 'miles morales', 'venom', 'kraven', 'pegi 16',
      'سبايدرمان 2', 'سبايدر مان 2', 'سبايدرمان', 'الرجل العنكبوت', 'بيتر باركر', 'مايلز موراليس', 'فينوم', 'كرافن',
      'ألعاب ps5', 'العاب ps5', 'قسم الألعاب', 'قسم الالعاب', 'ألعاب', 'العاب', 'اقراص', 'قرص', 'شريط', 'اسطوانة', 'لعبة', 'العاب الفيديو', 'بلايستيشن', 'بلايستيشن 5', 'ps5', 'خصم', 'نون',
      'ps5 games', 'games section', 'gaming', 'game', 'game disc', 'disc', 'video game', 'blu-ray', 'discount', 'noon',
    ],
  },
  'prod-104': {
    arName: 'لعبة Black Myth: Wukong لجهاز PS5 من نون (خصم 5%)',
    enName: 'Black Myth: Wukong (PS5) Game Disc Deal from Noon (5% Off)',
    typeAr: 'ألعاب PS5 · قسم الألعاب',
    typeEn: 'PS5 Game Disc · Games Section',
    isGenericTitle: false,
    keywords: [
      'black myth wukong', 'black myth', 'wukong', 'sun wukong', 'monkey king', 'destined one', 'game science', 'deluxe edition upgrade', 'esrb t',
      'بلاك ميث ووكونغ', 'بلاك ميث', 'الاسطورة السوداء', 'الأسطورة السوداء', 'ووكونغ', 'وكونغ', 'وكونج', 'سون ووكونغ', 'ملك القردة', 'لعبة القرد', 'القرد',
      'ألعاب ps5', 'العاب ps5', 'قسم الألعاب', 'قسم الالعاب', 'ألعاب', 'العاب', 'اقراص', 'قرص', 'شريط', 'اسطوانة', 'لعبة', 'العاب الفيديو', 'بلايستيشن', 'بلايستيشن 5', 'ps5', 'خصم', 'نون',
      'ps5 games', 'games section', 'gaming', 'game', 'game disc', 'disc', 'video game', 'blu-ray', 'discount', 'noon',
    ],
  },
  'prod-105': {
    arName: 'لعبة Resident Evil 4 لجهاز PS5 من نون',
    enName: 'Resident Evil 4 (PS5) Game Disc from Noon',
    typeAr: 'ألعاب PS5 · قسم الألعاب',
    typeEn: 'PS5 Game Disc · Games Section',
    isGenericTitle: false,
    keywords: [
      'resident evil 4', 'resident evil', 're4', 're4 remake', 'biohazard', 'capcom', 'leon kennedy', 'leon s kennedy', 'ashley graham', 'ada wong', 'saddler', 'krauser', 'pegi 18',
      'ريزدنت ايفل 4', 'ريزدنت إيفل 4', 'رزدنت ايفل 4', 'ريزدنت ايفل', 'الشر المقيم', 'ليون كينيدي', 'ليون', 'آشلي', 'ايدا وونغ', 'لعبة الزومبي', 'زومبي',
      'ألعاب ps5', 'العاب ps5', 'قسم الألعاب', 'قسم الالعاب', 'ألعاب', 'العاب', 'اقراص', 'قرص', 'شريط', 'اسطوانة', 'لعبة', 'العاب الفيديو', 'بلايستيشن', 'بلايستيشن 5', 'ps5', 'نون',
      'ps5 games', 'games section', 'gaming', 'game', 'game disc', 'disc', 'video game', 'blu-ray', 'noon',
    ],
  },
  'prod-106': {
    arName: 'لعبة شبح يوتيه Ghost of Yōtei لجهاز PS5 من نون (خصم 13%)',
    enName: 'Ghost of Yōtei (PS5) Arabic Edition Game Disc Deal from Noon (13% Off)',
    typeAr: 'ألعاب PS5 · قسم الألعاب',
    typeEn: 'PS5 Game Disc · Games Section',
    isGenericTitle: false,
    keywords: [
      'ghost of yotei', 'ghost of yōtei', 'yotei', 'atsu', 'sucker punch', 'playstation studios', 'samurai', 'katana',
      'شبح يوتيه', 'شبح يوتي', 'يوتيه', 'غوست اوف يوتيه', 'جوست اوف يوتيه', 'أتسو', 'اتسو', 'ساموراي', 'لعبة السيوف',
      'ألعاب ps5', 'العاب ps5', 'قسم الألعاب', 'قسم الالعاب', 'ألعاب', 'العاب', 'اقراص', 'قرص', 'شريط', 'اسطوانة', 'لعبة', 'العاب الفيديو', 'بلايستيشن', 'بلايستيشن 5', 'ps5', 'خصم', 'نون',
      'ps5 games', 'games section', 'gaming', 'game', 'game disc', 'disc', 'video game', 'blu-ray', 'discount', 'noon',
    ],
  },
  'prod-107': {
    arName: 'لعبة Elden Ring لجهاز PS5 من نون (خصم 33%)',
    enName: 'Elden Ring (PS5) Game Disc Deal from Noon (33% Off)',
    typeAr: 'ألعاب PS5 · قسم الألعاب',
    typeEn: 'PS5 Game Disc · Games Section',
    isGenericTitle: false,
    keywords: [
      'elden ring', 'fromsoftware', 'bandai namco', 'malenia', 'radahn', 'ranni', 'melina', 'godfrey', 'tarnished', 'pegi 16',
      'إيلدن رينج', 'ايلدن رينج', 'إلدن رينغ', 'الدن رينغ', 'ايلدن رينق', 'خاتم ايلدن', 'مالينيا', 'رادان', 'راني', 'ميلينا', 'غودفري', 'سولز',
      'ألعاب ps5', 'العاب ps5', 'قسم الألعاب', 'قسم الالعاب', 'ألعاب', 'العاب', 'اقراص', 'قرص', 'شريط', 'اسطوانة', 'لعبة', 'العاب الفيديو', 'بلايستيشن', 'بلايستيشن 5', 'ps5', 'خصم', 'نون',
      'ps5 games', 'games section', 'gaming', 'game', 'game disc', 'disc', 'video game', 'blu-ray', 'discount', 'noon',
    ],
  },
  'prod-108': {
    arName: 'لعبة ماين كرافت Minecraft (+3500 Tokens) لجهاز PS5 من نون',
    enName: 'Minecraft + 3500 Tokens (PS5) Game Disc from Noon',
    typeAr: 'ألعاب PS5 · قسم الألعاب',
    typeEn: 'PS5 Game Disc · Games Section',
    isGenericTitle: false,
    keywords: [
      'minecraft', 'mojang', 'mojang studios', '3500 tokens', 'steve', 'alex', 'creeper', 'pegi 7',
      'ماين كرافت', 'ماينكرافت', 'مانكرافت', 'ستيف', 'اليكس', 'أليكس', 'كريبر', 'لعبة المكعبات',
      'ألعاب ps5', 'العاب ps5', 'قسم الألعاب', 'قسم الالعاب', 'ألعاب', 'العاب', 'اقراص', 'قرص', 'شريط', 'اسطوانة', 'لعبة', 'العاب الفيديو', 'بلايستيشن', 'بلايستيشن 5', 'ps5', 'نون',
      'ps5 games', 'games section', 'gaming', 'game', 'game disc', 'disc', 'video game', 'blu-ray', 'noon',
    ],
  },
  'prod-109': {
    arName: 'لعبة شبح تسوشيما Ghost of Tsushima Director’s Cut لجهاز PS5 من نون (خصم 10%)',
    enName: "Ghost of Tsushima Director's Cut (PS5) Game Disc Deal from Noon (10% Off)",
    typeAr: 'ألعاب PS5 · قسم الألعاب',
    typeEn: 'PS5 Game Disc · Games Section',
    isGenericTitle: false,
    keywords: [
      'ghost of tsushima', "ghost of tsushima director's cut", 'director cut', 'directors cut', 'tsushima', 'jin sakai', 'lord shimura', 'khotun khan', 'yuna', 'iki island', 'sucker punch', 'playstation studios', 'samurai', 'katana',
      'شبح تسوشيما', 'شبح سوشيما', 'تسوشيما', 'غوست اوف تسوشيما', 'جوست اوف تسوشيما', 'جين ساكاي', 'شيمورا', 'ساموراي', 'دايركتورز كت', 'مناسب لعمر 18',
      'ألعاب ps5', 'العاب ps5', 'قسم الألعاب', 'قسم الالعاب', 'ألعاب', 'العاب', 'اقراص', 'قرص', 'شريط', 'اسطوانة', 'لعبة', 'العاب الفيديو', 'بلايستيشن', 'بلايستيشن 5', 'ps5', 'خصم', 'نون',
      'ps5 games', 'games section', 'gaming', 'game', 'game disc', 'disc', 'video game', 'blu-ray', 'discount', 'noon',
    ],
  },
  'prod-110': {
    arName: 'لعبة هورايزن فوربيدن ويست Horizon Forbidden West لجهاز PS5 من نون (خصم 7%)',
    enName: 'Horizon Forbidden West (PS5) Game Disc Deal from Noon (7% Off)',
    typeAr: 'ألعاب PS5 · قسم الألعاب',
    typeEn: 'PS5 Game Disc · Games Section',
    isGenericTitle: false,
    keywords: [
      'horizon forbidden west', 'horizon 2', 'horizon ii', 'horizon', 'forbidden west', 'aloy', 'sylens', 'varl', 'erend', 'sunwing', 'guerrilla', 'guerrilla games', 'playstation studios', 'pegi 16',
      'هورايزن فوربيدن ويست', 'هورايزن', 'هورازين', 'هورايزن 2', 'فوربيدن ويست', 'الغرب المحظور', 'ألوي', 'إلوي', 'الوي', 'غوريلا',
      'ألعاب ps5', 'العاب ps5', 'قسم الألعاب', 'قسم الالعاب', 'ألعاب', 'العاب', 'اقراص', 'قرص', 'شريط', 'اسطوانة', 'لعبة', 'العاب الفيديو', 'بلايستيشن', 'بلايستيشن 5', 'ps5', 'خصم', 'نون',
      'ps5 games', 'games section', 'gaming', 'game', 'game disc', 'disc', 'video game', 'blu-ray', 'discount', 'noon',
    ],
  },
  'prod-111': {
    arName: 'لعبة Call of Duty: Black Ops 7 لجهاز PS5 من نون (خصم 68%)',
    enName: 'Call of Duty: Black Ops 7 (PS5) Game Disc Deal from Noon (68% Off)',
    typeAr: 'ألعاب PS5 · قسم الألعاب',
    typeEn: 'PS5 Game Disc · Games Section',
    isGenericTitle: false,
    keywords: [
      'call of duty', 'call of duty black ops 7', 'black ops 7', 'black ops', 'cod', 'cod bo7', 'bo7', 'david mason', 'frank woods', 'menendez', 'adler', 'treyarch', 'activision', 'pegi 18',
      'كول اوف ديوتي', 'كول أوف ديوتي', 'كود', 'كود 7', 'بلاك اوبس 7', 'بلاك أوبس 7', 'بلاك اوبس', 'ديفيد ميسون', 'وودز', 'نداء الواجب', 'تصويب',
      'ألعاب ps5', 'العاب ps5', 'قسم الألعاب', 'قسم الالعاب', 'ألعاب', 'العاب', 'اقراص', 'قرص', 'شريط', 'اسطوانة', 'لعبة', 'العاب الفيديو', 'بلايستيشن', 'بلايستيشن 5', 'ps5', 'خصم', 'نون',
      'ps5 games', 'games section', 'gaming', 'game', 'game disc', 'disc', 'video game', 'blu-ray', 'discount', 'noon',
    ],
  },
  'prod-112': {
    arName: 'لعبة EA SPORTS FC 27 (فيفا 27) لجهاز PS5 من نون (خصم 28%)',
    enName: 'EA SPORTS FC 27 (PS5) Game Disc Deal from Noon (28% Off)',
    typeAr: 'ألعاب PS5 · قسم الألعاب',
    typeEn: 'PS5 Game Disc · Games Section',
    isGenericTitle: false,
    keywords: [
      'ea sports fc 27', 'fc 27', 'fc27', 'ea fc 27', 'fifa 27', 'fifa', 'ea sports fc', 'electronic arts', 'ea sports', 'kylian mbappe', 'mbappe', 'real madrid', 'the grounds', 'uefa champions league', 'premier league', 'rsl', 'football', 'soccer',
      'فيفا 27', 'فيفا', 'اف سي 27', 'إف سي 27', 'مبابي', 'كيليان مبابي', 'ريال مدريد', 'كرة القدم', 'كورة', 'البالون', 'فوت', 'دوري ابطال اوروبا', 'مناسب لعمر 3',
      'ألعاب ps5', 'العاب ps5', 'قسم الألعاب', 'قسم الالعاب', 'ألعاب', 'العاب', 'اقراص', 'قرص', 'شريط', 'اسطوانة', 'لعبة', 'العاب الفيديو', 'بلايستيشن', 'بلايستيشن 5', 'ps5', 'خصم', 'نون',
      'ps5 games', 'games section', 'gaming', 'game', 'game disc', 'disc', 'video game', 'blu-ray', 'discount', 'noon',
    ],
  },
  'prod-113': {
    arName: 'لعبة مصارعة المحترفين WWE 2K23 لجهاز PS5 من نون',
    enName: 'WWE 2K23 (PS5) Game Disc from Noon',
    typeAr: 'ألعاب PS5 · قسم الألعاب',
    typeEn: 'PS5 Game Disc · Games Section',
    isGenericTitle: false,
    keywords: [
      'wwe 2k23', 'wwe 2k', 'wwe', '2k23', '2k', '2k sports', 'visual concepts', 'john cena', 'roman reigns', 'cody rhodes', 'undertaker', 'the rock', 'wrestling', 'u c me', 'gcam 18',
      'مصارعة', 'مصارعه', 'مصارعة حرة', 'دبليو دبليو اي', 'جون سينا', 'رومان رينز', 'كودي رودز', 'أندرتيكر', 'ذا روك', 'مناسب لعمر 18',
      'ألعاب ps5', 'العاب ps5', 'قسم الألعاب', 'قسم الالعاب', 'ألعاب', 'العاب', 'اقراص', 'قرص', 'شريط', 'اسطوانة', 'لعبة', 'العاب الفيديو', 'بلايستيشن', 'بلايستيشن 5', 'ps5', 'نون',
      'ps5 games', 'games section', 'gaming', 'game', 'game disc', 'disc', 'video game', 'blu-ray', 'noon',
    ],
  },
  'prod-114': {
    arName: 'لعبة أونيموشا: طريق السيف Onimusha: Way of the Sword لجهاز PS5 من نون (خصم 10%)',
    enName: 'Onimusha: Way of the Sword (PS5) Game Disc Deal from Noon (10% Off)',
    typeAr: 'ألعاب PS5 · قسم الألعاب',
    typeEn: 'PS5 Game Disc · Games Section',
    isGenericTitle: false,
    keywords: [
      'onimusha way of the sword', 'onimusha', 'way of the sword', 'miyamoto musashi', 'musashi', 'oni gauntlet', 'capcom', 'samurai', 'katana', 'pegi 18',
      'أونيموشا', 'اونيموشا', 'أونيموشا طريق السيف', 'طريق السيف', 'مياموتو موساشي', 'موساشي', 'ساموراي', 'كابكوم',
      'ألعاب ps5', 'العاب ps5', 'قسم الألعاب', 'قسم الالعاب', 'ألعاب', 'العاب', 'اقراص', 'قرص', 'شريط', 'اسطوانة', 'لعبة', 'العاب الفيديو', 'بلايستيشن', 'بلايستيشن 5', 'ps5', 'خصم', 'نون',
      'ps5 games', 'games section', 'gaming', 'game', 'game disc', 'disc', 'video game', 'blu-ray', 'discount', 'noon',
    ],
  },
  'prod-115': {
    arName: 'لعبة God of War لجهاز PS4 من نون (خصم 79%)',
    enName: 'God of War (PS4) Game Disc Deal from Noon (79% Off)',
    typeAr: 'ألعاب PS4 · قسم الألعاب',
    typeEn: 'PS4 Game Disc · Games Section',
    isGenericTitle: false,
    keywords: [
      'god of war', 'god of war 2018', 'god of war 4', 'kratos', 'atreus', 'baldur', 'freya', 'mimir', 'brok', 'sindri', 'leviathan axe', 'santa monica studio', 'only on playstation', 'pegi 18',
      'جود اوف وار', 'قود اوف وار', 'غود اوف وور', 'جود اوف وار 4', 'إله الحرب', 'اله الحرب', 'كريتوس', 'كراتوس', 'أتريوس', 'اتريوس', 'لعبة الفاس', 'الراجل القرع',
      'ألعاب ps4', 'العاب ps4', 'قسم الألعاب', 'قسم الالعاب', 'ألعاب', 'العاب', 'اقراص', 'قرص', 'شريط', 'اسطوانة', 'لعبة', 'العاب الفيديو', 'بلايستيشن', 'بلايستيشن 4', 'ps4', 'خصم', 'نون',
      'ps4 games', 'games section', 'gaming', 'game', 'game disc', 'disc', 'video game', 'blu-ray', 'discount', 'noon',
    ],
  },
  'prod-116': {
    arName: 'لعبة Rise of the Tomb Raider: 20 Year Celebration لجهاز PS4 من نون (خصم 72%)',
    enName: 'Rise of the Tomb Raider: 20 Year Celebration (PS4) Game Disc Deal from Noon (72% Off)',
    typeAr: 'ألعاب PS4 · قسم الألعاب',
    typeEn: 'PS4 Game Disc · Games Section',
    isGenericTitle: false,
    keywords: [
      'rise of the tomb raider', 'tomb raider', '20 year celebration', 'lara croft', 'jonah maiava', 'konstantin', 'crystal dynamics', 'square enix', 'pegi 18',
      'تومب رايدر', 'توم رايدر', 'رايز اوف ذا تومب رايدر', 'لارا كروفت', 'لارا', 'صعود تومب رايدر', 'نهوض تومب رايدر', 'سكوير انيكس',
      'ألعاب ps4', 'العاب ps4', 'قسم الألعاب', 'قسم الالعاب', 'ألعاب', 'العاب', 'اقراص', 'قرص', 'شريط', 'اسطوانة', 'لعبة', 'العاب الفيديو', 'بلايستيشن', 'بلايستيشن 4', 'ps4', 'خصم', 'نون',
      'ps4 games', 'games section', 'gaming', 'game', 'game disc', 'disc', 'video game', 'blu-ray', 'discount', 'noon',
    ],
  },
  'prod-117': {
    arName: 'لعبة The Last of Us Part II لجهاز PS4 من نون (خصم 64%)',
    enName: 'The Last of Us Part II (PS4) Game Disc Deal from Noon (64% Off)',
    typeAr: 'ألعاب PS4 · قسم الألعاب',
    typeEn: 'PS4 Game Disc · Games Section',
    isGenericTitle: false,
    keywords: [
      'the last of us part ii', 'the last of us part 2', 'the last of us 2', 'the last of us', 'last of us', 'tlou2', 'tlou 2', 'tlou', 'ellie', 'abby', 'joel', 'dina', 'naughty dog', 'only on playstation', 'pegi 18',
      'ذا لاست اوف اس', 'ذا لاست اوف اس 2', 'لاست اوف اس', 'لاست اوف اس 2', 'الجزء الثاني', 'اخرنا', 'آخرنا', 'ايلي', 'إيلي', 'ابي', 'آبي', 'جويل', 'جول', 'دينا', 'نوتي دوغ',
      'ألعاب ps4', 'العاب ps4', 'قسم الألعاب', 'قسم الالعاب', 'ألعاب', 'العاب', 'اقراص', 'قرص', 'شريط', 'اسطوانة', 'لعبة', 'العاب الفيديو', 'بلايستيشن', 'بلايستيشن 4', 'ps4', 'خصم', 'نون',
      'ps4 games', 'games section', 'gaming', 'game', 'game disc', 'disc', 'video game', 'blu-ray', 'discount', 'noon',
    ],
  },
  'prod-118': {
    arName: 'سروال رياضي كحلي واسع بطبعة سيف كاتانا ياباني ذهبي ورموز 運命 (خصم 60%)',
    enName: 'Navy Wide-Leg Baggy Sweatpants with Gold Japanese Katana & Kanji Print (60% Off)',
    typeAr: 'سروال رياضي واسع · Comfort & Style',
    typeEn: 'Baggy Sweatpants · Comfort & Style',
    isGenericTitle: false,
    keywords: [
      'سروال', 'سراويل', 'بنطلون', 'بناطيل', 'رياضي', 'جوغر', 'ترينينغ', 'واسع', 'باغي', 'كحلي', 'ازرق', 'ياباني', 'سيف', 'كاتانا', 'ذهبي', 'ملابس', 'خصم', 'comfort & style',
      'sweatpants', 'joggers', 'pants', 'trousers', 'baggy', 'wide leg', 'navy', 'katana', 'sword', 'japanese', 'kanji', 'streetwear', 'gold print', 'apparel', 'comfort', 'style', 'pantalon', 'jogging',
    ],
  },
  'prod-119': {
    arName: 'سماعات بلوتوث للأطفال بتصميم مجسم قطة وإضاءة RGB (خصم 55%)',
    enName: 'Cute Kids Bluetooth Headphones with Cat Figurine Capsule & RGB Light (55% Off)',
    typeAr: 'سماعات بلوتوث للأطفال · إلكترونيات مستوردة',
    typeEn: 'Kids Bluetooth Headphones · Imported Electronics',
    isGenericTitle: false,
    keywords: [
      'سماعات', 'سماعة', 'سماعات اطفال', 'سماعات بلوتوث', 'بلوتوث', 'كاسك', 'رأس', 'اطفال', 'قطة', 'قط', 'اضاءة', 'بطارية', 'لاسلكية', 'الكترونيات', 'إلكترونيات مستوردة', 'خصم',
      'headphones', 'headset', 'kids headphones', 'bluetooth', 'wireless', 'cute', 'cat', 'rgb', '20h', 'low latency', 'electronics', 'imported electronics', 'audio', 'kids', 'casque', 'enfant',
    ],
  },
  'prod-120': {
    arName: 'طقم ساعة يد رجالية رياضية سوداء بمينا مفتوح ملون مع إكسسوارات 4 قطع (خصم 75%)',
    enName: '4-Piece Men\'s Black Skeleton Tonneau Watch, Bracelet, Necklace & Ring Set (75% Off)',
    typeAr: 'طقم ساعة وإكسسوارات رجالية · Touch of Style',
    typeEn: 'Men\'s Watch & Accessories Set · Touch of Style',
    isGenericTitle: false,
    keywords: [
      'ساعة', 'ساعات', 'ساعة يد', 'طقم', 'اطقم', 'اكسسوارات', 'رجالي', 'رجالية', 'سوار', 'اسوار', 'قلادة', 'سلسلة', 'خاتم', 'اسود', 'ملون', 'رياضية', 'هدية', 'المميز', 'خصم', 'touch of style',
      'watch', 'watches', 'men watch', 'tonneau', 'skeleton', 'bracelet', 'necklace', 'ring', 'set', '4 pieces', 'black', 'colorful', 'accessories', 'gift', 'featured', 'touch', 'style', 'montre', 'coffret',
    ],
  },
  'prod-121': {
    arName: 'ساعة يد رجالية سوداء Rclock بتصميم مثلث رياضي ومينا كرونوغراف (خصم 71%)',
    enName: 'Rclock Men\'s Black Triangular Shield Sport Watch with Chronograph Sub-Dials (71% Off)',
    typeAr: 'ساعة يد رجالية كرونوغراف · Touch of Style',
    typeEn: 'Men\'s Sport Chronograph Watch · Touch of Style',
    isGenericTitle: false,
    keywords: [
      'ساعة', 'ساعات', 'ساعة يد', 'رجالي', 'رجالية', 'اسود', 'مثلث', 'كرونوغراف', 'سوار معدني', 'رياضية', 'فخمة', 'المميز', 'خصم', 'rclock', 'touch of style',
      'watch', 'watches', 'men watch', 'chronograph', 'triangle', 'triangular', 'shield', 'black', 'stainless steel', 'carbon fiber', 'sport', 'luxury', 'featured', 'touch', 'style', 'montre', 'reloj',
    ],
  },
  'prod-122': {
    arName: 'سروال رياضي أبيض واسع بطبعة سيف قوطي أسود وعبارة Born to Die (خصم 59%)',
    enName: 'White Wide-Leg Baggy Sweatpants with Black Gothic Sword & Born to Die Print (59% Off)',
    typeAr: 'سروال رياضي واسع · Comfort & Style',
    typeEn: 'Baggy Sweatpants · Comfort & Style',
    isGenericTitle: false,
    keywords: [
      'سروال', 'سراويل', 'بنطلون', 'بناطيل', 'رياضي', 'جوغر', 'ترينينغ', 'واسع', 'باغي', 'ابيض', 'سيف', 'قوطي', 'اسود', 'ملابس', 'خصم', 'comfort & style',
      'sweatpants', 'joggers', 'pants', 'trousers', 'baggy', 'wide leg', 'white', 'gothic', 'sword', 'born to die', 'streetwear', 'apparel', 'comfort', 'style', 'pantalon', 'jogging',
    ],
  },
  'prod-123': {
    arName: 'قميص كوردروي رجالي بغطاء رأس وجيب متباين أسود وكريمي (خصم 58%)',
    enName: 'Men\'s Black & Cream Colorblock Corduroy Hooded Overshirt (58% Off)',
    typeAr: 'قميص بغطاء رأس · T-Shirts Hub',
    typeEn: 'Hooded Corduroy Overshirt · T-Shirts Hub',
    isGenericTitle: false,
    keywords: [
      'قميص', 'قمصان', 'تيشيرت', 'تيشيرتات', 'هودي', 'غطاء راس', 'كوردروي', 'اسود', 'كريمي', 'ابيض', 'جاكيت', 'رجالي', 'ملابس', 'خصم', 't-shirts hub',
      'shirt', 'overshirt', 'corduroy', 'hooded', 'hoodie', 't-shirt', 't-shirts', 'tshirts hub', 't-shirts hub', 'jacket', 'colorblock', 'black', 'cream', 'men', 'apparel', 'chemise',
    ],
  },
  'prod-124': {
    arName: 'جاكيت دنيم أزرق بغطاء رأس أسود وطبعة نيويورك 1976 (خصم 41%)',
    enName: 'Light Blue Distressed Denim Hooded Jacket with 1976 New York Back Graphic (41% Off)',
    typeAr: 'جاكيت دنيم بغطاء رأس · T-Shirts Hub',
    typeEn: 'Hooded Denim Jacket · T-Shirts Hub',
    isGenericTitle: false,
    keywords: [
      'جاكيت', 'جينز', 'دنيم', 'تيشيرت', 'تشرت', 'تيشيرتات', 'هودي', 'غطاء راس', 'ازرق', 'نيويورك', '1976', 'ملابس', 'رجالي', 'ستريت وير', 'خصم', 't-shirts hub',
      'denim', 'jacket', 'jean jacket', 'hooded', 'hoodie', '1976', 'new york', 'brooklyn', 'manhattan', 'distressed', 'streetwear', 'light blue', 't-shirts hub', 'apparel', 'veste',
    ],
  },
  'prod-125': {
    arName: 'سروال رياضي أسود واسع بطبعة شبكة العنكبوت البيضاء (خصم 51%)',
    enName: 'Black Wide-Leg Baggy Sweatpants with White Spider & Web Graphic (51% Off)',
    typeAr: 'سروال رياضي واسع · Comfort & Style',
    typeEn: 'Baggy Sweatpants · Comfort & Style',
    isGenericTitle: false,
    keywords: [
      'سروال', 'سراويل', 'بنطلون', 'بناطيل', 'رياضي', 'جوغر', 'ترينينغ', 'واسع', 'باغي', 'اسود', 'عنكبوت', 'شبكة عنكبوت', 'ابيض', 'ملابس', 'خصم', 'comfort & style',
      'sweatpants', 'joggers', 'pants', 'trousers', 'baggy', 'wide leg', 'black', 'spider', 'spiderweb', 'spider web', 'y2k', 'gothic', 'streetwear', 'apparel', 'comfort', 'style', 'pantalon', 'jogging',
    ],
  },
  'prod-126': {
    arName: 'جاكيت صوف شيربا شتوي بغطاء رأس وتصميم متباين رمادي وأبيض (خصم 57%)',
    enName: 'Cream & Grey Colorblock Sherpa Fleece Hooded Winter Jacket (57% Off)',
    typeAr: 'جاكيت شيربا بغطاء رأس · T-Shirts Hub',
    typeEn: 'Sherpa Fleece Hooded Jacket · T-Shirts Hub',
    isGenericTitle: false,
    keywords: [
      'جاكيت', 'فليس', 'شيربا', 'صوف', 'شتوي', 'هودي', 'غطاء راس', 'رمادي', 'ابيض', 'كريمي', 'تيشيرت', 'تشرت', 'تيشيرتات', 'ملابس', 'رجالي', 'ستريت وير', 'خصم', 't-shirts hub',
      'jacket', 'fleece', 'sherpa', 'winter jacket', 'hooded', 'hoodie', 'colorblock', 'grey', 'gray', 'cream', 'white', 'streetwear', 't-shirts hub', 'apparel', 'veste',
    ],
  },
  'prod-127': {
    arName: 'سروال رياضي أسود واسع بطبعة أنمي Attack on Titan (خصم 64%)',
    enName: 'Black Wide-Leg Attack on Titan Anime Graphic Sweatpants (64% Off)',
    typeAr: 'سروال رياضي واسع · Comfort & Style',
    typeEn: 'Baggy Anime Sweatpants · Comfort & Style',
    isGenericTitle: false,
    keywords: [
      'سروال', 'سراويل', 'بنطلون', 'بناطيل', 'رياضي', 'جوغر', 'ترينينغ', 'واسع', 'باغي', 'اسود', 'انمي', 'اتاك اون تايتن', 'هجوم العمالقة', 'ايرين', 'ملابس', 'خصم', 'comfort & style',
      'sweatpants', 'joggers', 'pants', 'trousers', 'baggy', 'wide leg', 'black', 'anime', 'attack on titan', 'shingeki no kyojin', 'eren', 'scout regiment', 'streetwear', 'apparel', 'comfort', 'style', 'pantalon',
    ],
  },
  'prod-128': {
    arName: 'جاكيت دنيم أزرق بغطاء رأس أبيض وطبعة أنمي One Piece Zoro',
    enName: 'Light Blue Distressed Denim Hooded Jacket with One Piece Zoro Graphic',
    typeAr: 'جاكيت دنيم أنمي · T-Shirts Hub',
    typeEn: 'Hooded Denim Anime Jacket · T-Shirts Hub',
    isGenericTitle: false,
    keywords: [
      'جاكيت', 'جينز', 'دنيم', 'هودي', 'غطاء راس', 'ازرق', 'ابيض', 'انمي', 'ون بيس', 'زورو', 'رورونوا زورو', 'ملابس', 'ستريت وير', 'تشرت', 'تيشيرت', 't-shirts hub',
      'denim', 'jacket', 'jean jacket', 'hooded', 'hoodie', 'anime', 'one piece', 'zoro', 'roronoa zoro', 'light blue', 'white', 'streetwear', 'apparel', 't-shirts hub', 'veste',
    ],
  },
  'prod-129': {
    arName: 'غطاء حماية رفيع لجهاز سامسونج Galaxy Tab A11 8.7 بوصة (2025) — أسود مطفي',
    enName: 'Slim Matte Black Protective Case for Samsung Galaxy Tab A11 8.7" (2025)',
    typeAr: 'حافظة تابلت · Temu',
    typeEn: 'Tablet Protective Case · Temu',
    isGenericTitle: false,
    keywords: [
      'تيمو', 'تمو', 'غطاء', 'كفر', 'حافظة', 'جراب', 'حماية', 'تابلت', 'لوحي', 'سامسونج', 'جالاكسي', 'غالاكسي', 'تاب', 'اسود', 'اكسسوارات',
      'temu', 'case', 'cover', 'shell', 'protective case', 'tablet case', 'samsung', 'galaxy', 'tab a11', 'a11', '8.7', '2025', 'sm-x133', 'x133', 'x135', 'x135f', 'matte black', 'tablet',
    ],
  },
  'prod-130': {
    arName: 'جهاز لوحي (تابلت) 2 في 1 بشاشة عالية الدقة مع لوحة مفاتيح لاسلكية وحافظة قماشية رمادية',
    enName: '2-in-1 Tablet PC Kit with Wireless Keyboard & Textured Grey Folio Case',
    typeAr: 'تابلت 2 في 1 مع لوحة مفاتيح · Temu',
    typeEn: '2-in-1 Tablet & Keyboard · Temu',
    isGenericTitle: false,
    keywords: [
      'تيمو', 'تمو', 'تابلت', 'جهاز لوحي', 'لوحي', 'لوحة مفاتيح', 'كيبورد', 'حافظة', 'كفر', 'دراسة', 'عمل', 'لابتوب', 'كمبيوتر', 'اندرويد',
      'temu', 'tablet', 'tablet pc', '2 in 1', 'keyboard', 'bluetooth keyboard', 'wireless keyboard', 'folio case', 'android tablet', 'work', 'study',
    ],
  },
  'prod-131': {
    arName: 'جاكيت فرو شتوي نسائي فاخر باللون البني الشوكولاتة (قصّة قصيرة أنيقة)',
    enName: "Luxury Dark Brown Cropped Faux Fur Winter Jacket (Women's Fashion)",
    typeAr: "جاكيت فرو نسائي · Women's Fashion",
    typeEn: "Faux Fur Jacket · Women's Fashion",
    isGenericTitle: false,
    keywords: [
      'تيمو', 'تمو', 'فرو', 'جاكيت', 'جاكيت فرو', 'معطف', 'كوت', 'شتوي', 'نسائي', 'نسائية', 'حريمي', 'بناتي', 'نساء', 'أزياء نسائية', 'موضة', 'بني', 'ملابس', "women's fashion",
      'temu', 'fur', 'faux fur', 'fur jacket', 'fur coat', 'jacket', 'coat', 'winter', 'women', 'womens', 'womens fashion', 'ladies', 'brown', 'chocolate brown', 'cropped', 'outerwear', 'apparel', 'femme', 'fourrure', 'veste',
    ],
  },
  'prod-132': {
    arName: 'تابلت Android 16 بشاشة 10.1 بوصة Incell HD+ (12GB RAM + 128GB ROM) مع كيبورد وماوس وقلم وحافظة',
    enName: '10.1" Incell HD+ Android 16 Tablet Bundle (12GB RAM, 128GB ROM) + Keyboard, Mouse & Stylus',
    typeAr: 'تابلت Android 16 متكامل · Tech & Gadgets',
    typeEn: 'Android 16 Tablet Bundle · Tech & Gadgets',
    isGenericTitle: false,
    keywords: [
      'تيمو', 'تمو', 'تابلت', 'جهاز لوحي', 'لوحي', 'اندرويد 16', 'اندرويد', 'كيبورد', 'لوحة مفاتيح', 'ماوس', 'فأرة', 'قلم', 'حافظة', 'واي فاي', '128 جيجا', '12 جيجا', 'الكترونيات', 'tech & gadgets',
      'temu', 'tablet', 'tablet pc', 'android 16', 'android', '10.1', 'incell hd', 'widevine l1', 'gms', '5g wifi', '12gb ram', '128gb rom', 'keyboard', 'mouse', 'stylus', 'folio case', 'tech', 'gadgets', 'tech & gadgets',
    ],
  },
  'prod-133': {
    arName: 'تابلت ITMEIPC المدمج (18.5 × 12 سم) مع حافظة مسند قماشية رمادية قابلة للطي',
    enName: 'ITMEIPC Compact 7" Tablet PC (18.5 × 12 cm) with Dark Grey Foldable Folio Stand Case',
    typeAr: 'تابلت مدمج مع حافظة · Tech & Gadgets',
    typeEn: 'Compact Tablet & Folio Case · Tech & Gadgets',
    isGenericTitle: false,
    keywords: [
      'تيمو', 'تمو', 'تابلت', 'جهاز لوحي', 'لوحي', 'حافظة', 'مسند', 'رمادي', 'مكتبي', 'دراسة', 'قراءة', 'الكترونيات', 'tech & gadgets',
      'temu', 'itmeipc', 'tablet', 'tablet pc', 'compact tablet', '7 inch', '7.28 inch', 'folio case', 'stand cover', 'grey case', 'electronics', 'tech', 'gadgets', 'tech & gadgets',
    ],
  },
  'prod-134': {
    arName: 'كاميرا سيارة داش كام بعدستين (أمامية 1080P + داخلية 720P دوّارة 230°) مع رؤية ليلية وحامل تثبيت',
    enName: 'Dual-Lens Car Dash Cam (1080P Front + 230° Rotatable 720P Cabin) with Night Vision & G-Sensor',
    typeAr: 'كاميرا سيارة داش كام · Tech & Gadgets',
    typeEn: 'Dual-Lens Car Dash Cam · Tech & Gadgets',
    isGenericTitle: false,
    keywords: [
      'تيمو', 'تمو', 'كاميرا', 'كاميرا سيارة', 'داش كام', 'تصوير', 'سيارة', 'سيارات', 'عدستين', 'رؤية ليلية', 'حساس صدمات', 'تسجيل', 'الكترونيات', 'tech & gadgets',
      'temu', 'dash cam', 'dashcam', 'car camera', 'dual lens', '1080p', '720p', 'night vision', 'g-sensor', 'loop recording', 'motion detection', '170 degree', 'dvr', 'car electronics', 'tech', 'gadgets', 'tech & gadgets',
    ],
  },
  'prod-135': {
    arName: 'طقم رياضي كاجوال قطعتين (هودي بسحاب + سروال رياضي) بطبعة LOS ANGELES رمادي',
    enName: 'Los Angeles 2-Piece Heather Grey Zip-Up Hoodie & Jogger Tracksuit Set',
    typeAr: 'طقم هودي وسروال رياضي · T-Shirts Hub',
    typeEn: '2-Piece Hoodie & Jogger Set · T-Shirts Hub',
    isGenericTitle: false,
    keywords: [
      'تيمو', 'تمو', 'طقم', 'طقم رياضي', 'هودي', 'سويتشيرت', 'سروال', 'بنطلون', 'جوجر', 'رمادي', 'لوس انجلوس', 'ملابس', 'كاجوال', 'تشرت', 'تيشيرت', 't-shirts hub',
      'temu', 'los angeles', 'tracksuit', '2 piece', 'hoodie', 'zip hoodie', 'jogger', 'sweatpants', 'grey', 'heather grey', 'casual', 'streetwear', 'apparel', 't-shirts hub',
    ],
  },
  'prod-136': {
    arName: 'معطف ترنش نسائي قصير أنيق بحزام خصر وياقة مرتفعة — بني شوكولاتة',
    enName: "Chic Cropped Double-Breasted Belted Trench Jacket — Espresso Brown (Women's Fashion)",
    typeAr: "معطف ترنش نسائي · Women's Fashion",
    typeEn: "Cropped Trench Jacket · Women's Fashion",
    isGenericTitle: false,
    keywords: [
      'تيمو', 'تمو', 'معطف', 'ترنش', 'ترينش', 'جاكيت', 'كوت', 'حزام', 'نسائي', 'نسائية', 'نساء', 'أزياء نسائية', 'بنات', 'شتوي', 'خريفي', 'بني', 'ملابس', "women's fashion",
      'temu', 'trench', 'trench coat', 'cropped trench', 'belted jacket', 'double breasted', 'funnel neck', 'brown', 'espresso brown', 'women', 'womens', 'womens fashion', 'ladies', 'outerwear', 'coat', 'jacket', 'femme', 'manteau',
    ],
  },
  'prod-137': {
    arName: 'طقم نسائي محتشم قطعتين (فستان طويل + جاكيت قصير بياقة بيضاء وسحاب) — بيج رمادي',
    enName: "Modest 2-Piece Taupe A-Line Dress & Contrast White-Collar Cropped Jacket Set (Women's Fashion)",
    typeAr: "طقم فستان وجاكيت نسائي · Women's Fashion",
    typeEn: "2-Piece Dress & Jacket Set · Women's Fashion",
    isGenericTitle: false,
    keywords: [
      'تيمو', 'تمو', 'فستان', 'طقم', 'طقم نسائي', 'جاكيت', 'محجبات', 'محتشم', 'عباية', 'بيج', 'تاوب', 'نسائي', 'نسائية', 'نساء', 'أزياء نسائية', 'ملابس', "women's fashion",
      'temu', 'dress', '2 piece set', 'modest dress', 'a-line dress', 'cropped jacket', 'white collar', 'taupe', 'beige', 'women', 'womens', 'womens fashion', 'ladies', 'outfit', 'robe', 'femme',
    ],
  },
  'prod-138': {
    arName: 'مكنسة لاسلكية محمولة للمراتب والأرائك بقدرة شفط قوية لإزالة الغبار والعث',
    enName: 'Cordless Handheld Mattress & Dust Mite Vacuum Cleaner (Deep Cyclone Suction)',
    typeAr: 'مكنسة مراتب وأرائك لاسلكية · Tech & Gadgets',
    typeEn: 'Mattress & Dust Mite Vacuum · Tech & Gadgets',
    isGenericTitle: false,
    keywords: [
      'تيمو', 'تمو', 'مكنسة', 'مكنسة كهربائية', 'مكنسة لاسلكية', 'مراتب', 'فراش', 'سرير', 'ارائك', 'كنب', 'غبار', 'تنظيف', 'عث', 'الكترونيات', 'منزل ذكي', 'tech & gadgets',
      'temu', 'vacuum', 'vacuum cleaner', 'mattress vacuum', 'dust mite', 'handheld vacuum', 'cordless vacuum', 'bed cleaner', 'sofa cleaner', 'suction', 'smart home', 'electronics', 'tech', 'gadgets', 'tech & gadgets',
    ],
  },
  'prod-139': {
    arName: 'سروال نسائي واسع بنقشة الفهد مع خطوط جانبية بيضاء رياضية',
    enName: "Women's Leopard Print Wide-Leg Trousers with Contrast White Side Stripes (Women's Fashion)",
    typeAr: "سروال نسائي واسع · Women's Fashion",
    typeEn: "Wide-Leg Leopard Trousers · Women's Fashion",
    isGenericTitle: false,
    keywords: [
      'تيمو', 'تمو', 'سروال', 'بنطلون', 'واسع', 'فهد', 'تايغر', 'نمر', 'ليوبارد', 'خطوط جانبية', 'نسائي', 'نسائية', 'نساء', 'أزياء نسائية', 'ملابس', "women's fashion",
      'temu', 'leopard print', 'wide leg', 'trousers', 'pants', 'track pants', 'side stripe', 'cheetah', 'women', 'womens', 'womens fashion', 'ladies', 'streetwear', 'pantalon', 'femme',
    ],
  },
  'prod-140': {
    arName: 'طقم نسائي شتوي قطعتين (هودي WARM HOURS + سروال واسع) — عنابي وأبيض',
    enName: "Women's Colorblock \"WARM HOURS\" 2-Piece Hoodie & Wide-Leg Tracksuit Set — Burgundy & Cream",
    typeAr: "طقم شتوي نسائي · Women's Fashion",
    typeEn: "2-Piece Fleece Tracksuit · Women's Fashion",
    isGenericTitle: false,
    keywords: [
      'تيمو', 'تمو', 'طقم', 'طقم نسائي', 'طقم شتوي', 'هودي', 'سروال', 'واسع', 'عنابي', 'احمر', 'ابيض', 'نسائي', 'نسائية', 'نساء', 'أزياء نسائية', 'ملابس', "women's fashion",
      'temu', 'warm hours', 'tracksuit', '2 piece', 'hoodie', 'fleece', 'wide leg', 'sweatpants', 'burgundy', 'maroon', 'cream', 'colorblock', 'loungewear', 'women', 'womens', 'womens fashion', 'ladies', 'femme',
    ],
  },
  'prod-141': {
    arName: 'طقم نسائي أسود قطعتين (هودي + سروال واسع) بطبعة فيونكة بيضاء أنيقة',
    enName: "Women's Black White-Bow Graphic 2-Piece Hoodie & Wide-Leg Sweatpants Set",
    typeAr: "طقم نسائي أسود · Women's Fashion",
    typeEn: "Black Bow 2-Piece Tracksuit · Women's Fashion",
    isGenericTitle: false,
    keywords: [
      'تيمو', 'تمو', 'طقم', 'طقم نسائي', 'طقم اسود', 'هودي', 'سروال', 'واسع', 'فيونكة', 'اسود', 'نسائي', 'نسائية', 'نساء', 'أزياء نسائية', 'ملابس', "women's fashion",
      'temu', 'bow', 'white bow', 'coquette', 'black tracksuit', '2 piece', 'hoodie', 'fleece', 'wide leg', 'sweatpants', 'black', 'loungewear', 'women', 'womens', 'womens fashion', 'ladies', 'femme',
    ],
  },
  'prod-142': {
    arName: 'طقم نسائي واسع أوفرسايز قطعتين (هودي بسحاب + سروال باغي) — رمادي فاتح',
    enName: "Women's Oversized Heather Grey Zip-Up Hoodie & Baggy Wide-Leg Sweatpants Set",
    typeAr: "طقم أوفرسايز نسائي · Women's Fashion",
    typeEn: "Oversized Grey Tracksuit · Women's Fashion",
    isGenericTitle: false,
    keywords: [
      'تيمو', 'تمو', 'طقم', 'طقم نسائي', 'اوفرسايز', 'هودي', 'سحاب', 'سروال', 'باغي', 'واسع', 'رمادي', 'نسائي', 'نسائية', 'نساء', 'أزياء نسائية', 'ملابس', "women's fashion",
      'temu', 'oversized', 'baggy', 'wide leg', 'zip hoodie', 'grey tracksuit', 'heather grey', '2 piece', 'fleece', 'sweatpants', 'loungewear', 'streetwear', 'women', 'womens', 'womens fashion', 'ladies', 'femme',
    ],
  },
  'prod-143': {
    arName: 'طقم نسائي قطعتين كلاسيكي (هودي أبيض سادة + سروال واسع أسود)',
    enName: "Women's Minimalist Contrast 2-Piece White Hoodie & Black Wide-Leg Sweatpants Set",
    typeAr: "طقم نسائي أبيض وأسود · Women's Fashion",
    typeEn: "Contrast 2-Piece Tracksuit · Women's Fashion",
    isGenericTitle: false,
    keywords: [
      'تيمو', 'تمو', 'طقم', 'طقم نسائي', 'هودي', 'سروال', 'واسع', 'ابيض', 'اسود', 'سادة', 'نسائي', 'نسائية', 'نساء', 'أزياء نسائية', 'ملابس', "women's fashion",
      'temu', 'white hoodie', 'black pants', 'contrast', 'minimalist', '2 piece', 'hoodie', 'fleece', 'wide leg', 'sweatpants', 'loungewear', 'women', 'womens', 'womens fashion', 'ladies', 'femme',
    ],
  },
  'prod-144': {
    arName: 'طقم نسائي شتوي مبطن قطعتين (هودي أبيض + سروال جوجر فحمي) بنقشة هندسية عصرية',
    enName: "Women's Fleece-Lined 2-Piece Geometric Graphic Hoodie & Charcoal Jogger Set",
    typeAr: "طقم شتوي مبطن نسائي · Women's Fashion",
    typeEn: "Fleece-Lined Jogger Set · Women's Fashion",
    isGenericTitle: false,
    keywords: [
      'تيمو', 'تمو', 'طقم', 'طقم نسائي', 'طقم شتوي', 'مبطن', 'فرو', 'هودي', 'جوجر', 'سروال', 'ابيض', 'رمادي', 'فحمي', 'نسائي', 'نسائية', 'نساء', 'أزياء نسائية', 'ملابس', "women's fashion",
      'temu', 'ootd', 'fleece lined', 'warm', 'winter tracksuit', '2 piece', 'hoodie', 'jogger', 'charcoal', 'white', 'geometric', 'loungewear', 'women', 'womens', 'womens fashion', 'ladies', 'femme',
    ],
  },
  'prod-145': {
    arName: 'طقم نسائي وردي ناعم قطعتين (هودي + سروال) بطبعة MILANO ITALIA الأنيقة',
    enName: "Women's Blush Pink \"MILANO ITALIA\" 2-Piece Hoodie & Sweatpants Tracksuit Set",
    typeAr: "طقم نسائي وردي · Women's Fashion",
    typeEn: "Pink Milano 2-Piece Tracksuit · Women's Fashion",
    isGenericTitle: false,
    keywords: [
      'تيمو', 'تمو', 'طقم', 'طقم نسائي', 'وردي', 'زهري', 'ميلانو', 'ايطاليا', 'هودي', 'سروال', 'نسائي', 'نسائية', 'نساء', 'أزياء نسائية', 'ملابس', "women's fashion",
      'temu', 'milano', 'italia', 'italy', 'pink', 'blush pink', 'rose', 'tracksuit', '2 piece', 'hoodie', 'fleece', 'sweatpants', 'loungewear', 'women', 'womens', 'womens fashion', 'ladies', 'femme',
    ],
  },
  'prod-146': {
    arName: 'طقم نسائي كاجوال قطعتين (سويت شيرت بياقة بولو + سروال واسع) — بيج ورمادي',
    enName: "Women's Beige & Heather Grey Colorblock Polo Sweatshirt & Wide-Leg Pants 2-Piece Set",
    typeAr: "طقم سفر كاجوال نسائي · Women's Fashion",
    typeEn: "Colorblock Polo 2-Piece Set · Women's Fashion",
    isGenericTitle: false,
    keywords: [
      'تيمو', 'تمو', 'طقم', 'طقم نسائي', 'سفر', 'كاجوال', 'سويت شيرت', 'ياقة بولو', 'سروال', 'واسع', 'بيج', 'رمادي', 'نسائي', 'نسائية', 'نساء', 'أزياء نسائية', 'ملابس', "women's fashion",
      'temu', 'beige', 'grey', 'gray', 'colorblock', 'polo collar', 'sweatshirt', 'wide leg', 'side stripe', 'tracksuit', 'travel outfit', '2 piece', 'loungewear', 'women', 'womens', 'womens fashion', 'ladies', 'femme',
    ],
  },
  'prod-147': {
    arName: 'كنزة شتوية نسائية محبوكة وناعمة مخططة باللون العنابي والأبيض الكريمي',
    enName: "Women's Cozy Fuzzy Burgundy & Cream Striped Knit Crewneck Sweater",
    typeAr: "كنزة صوفية مخططة نسائية · Women's Fashion",
    typeEn: "Striped Knit Sweater · Women's Fashion",
    isGenericTitle: false,
    keywords: [
      'تيمو', 'تمو', 'كنزة', 'بلوفر', 'تريكو', 'صوف', 'شتوي', 'مخطط', 'مقلم', 'عنابي', 'احمر', 'كريمي', 'ابيض', 'نسائي', 'نسائية', 'نساء', 'أزياء نسائية', 'ملابس', "women's fashion",
      'temu', 'sweater', 'pullover', 'knit', 'knitwear', 'fuzzy', 'fluffy', 'striped', 'stripes', 'burgundy', 'maroon', 'wine red', 'cream', 'white', 'crewneck', 'winter', 'cozy', 'women', 'womens', 'womens fashion', 'ladies', 'femme',
    ],
  },
  'prod-148': {
    arName: 'جهاز لوحي (تابلت) ذكي بتصميم معدني رمادي عصري وشاشة عريضة بحواف نحيفة وكاميرا خلفية ثلاثية',
    enName: 'Slim Metallic Grey Tablet PC with Wide Bezel-Less Display & Triple Rear Camera',
    typeAr: 'جهاز لوحي (تابلت) · Tech & Gadgets',
    typeEn: 'Slim Metallic Tablet PC · Tech & Gadgets',
    isGenericTitle: false,
    keywords: [
      'تيمو', 'تمو', 'تابلت', 'جهاز لوحي', 'لوحي', 'ايباد', 'شاشة عريضة', 'رمادي', 'معدني', 'كاميرا ثلاثية', 'الكترونيات', 'إلكترونيات', 'دراسة', 'عمل', 'tech & gadgets',
      'temu', 'tablet', 'tablet pc', 'slate', 'slim tablet', 'metallic grey', 'space grey', 'triple camera', 'wide display', 'electronics', 'tech', 'gadgets', 'tech & gadgets', 'tablette',
    ],
  },
  'prod-149': {
    arName: 'هاتف ذكي SHARP AQUOS بمستشعر كاميرا احترافي 1 بوصة (19mm F1.9 ASPH) وشاشة كاملة',
    enName: 'SHARP AQUOS Flagship Smartphone with 1-Inch Camera Sensor (19mm F1.9 ASPH.) & Full Display',
    typeAr: 'هاتف ذكي احترافي · Mobile Phones & Accessories',
    typeEn: 'Flagship Smartphone · Mobile Phones & Accessories',
    isGenericTitle: false,
    keywords: [
      'تيمو', 'تمو', 'هاتف', 'جوال', 'موبايل', 'تلفون', 'هواتف', 'شارب', 'اكوس', 'كاميرا احترافية', 'مستشعر 1 بوصة', 'اسود', 'الكترونيات', 'إلكترونيات', 'اكسسوارات الهواتف', 'mobile phones & accessories',
      'temu', 'sharp', 'aquos', 'sharp aquos', 'smartphone', 'mobile', 'phone', 'cellphone', 'mobile phones', 'accessories', '1 inch sensor', '19mm', 'f1.9', 'asph', 'camera phone', 'flagship', 'black', 'electronics', 'telephone',
    ],
  },
  'prod-150': {
    arName: 'هاتف جيب صغير قابل للطي (Mini Flip Phone) بلون ذهبي شامبين وشاشة إشعارات خارجية (خصم 59%)',
    enName: 'Champagne Gold Mini Foldable Flip Phone with Outer Notification Display (59% OFF)',
    typeAr: 'هاتف صغير قابل للطي · Mobile Phones & Accessories',
    typeEn: 'Mini Foldable Flip Phone · Mobile Phones & Accessories',
    isGenericTitle: false,
    keywords: [
      'تيمو', 'تمو', 'هاتف', 'هاتف صغير', 'هاتف قابل للطي', 'فليب فون', 'موبايل', 'جوال', 'تلفون', 'ذهبي', 'شامبين', 'شاشة خارجية', 'خصم 59%', 'تخفيض', 'mobile phones & accessories',
      'temu', 'mini phone', 'flip phone', 'foldable phone', 'pocket phone', 'clamshell', 'champagne gold', 'gold', 'keypad phone', 'discount', '59% off', 'mobile', 'phone', 'mobile phones', 'accessories', 'electronics',
    ],
  },
  'prod-151': {
    arName: 'هاتف ذكي صغير ONEMYTH A17 Mini بشاشة 3.0 بوصة HD (ذاكرة 2GB+16GB وبطارية 900mAh)',
    enName: 'ONEMYTH A17 Mini 3.0" HD Smartphone (2GB+16GB, 3G Network, 900mAh Battery)',
    typeAr: 'هاتف ذكي صغير · Mobile Phones & Accessories',
    typeEn: 'Mini Smartphone · Mobile Phones & Accessories',
    isGenericTitle: false,
    keywords: [
      'تيمو', 'تمو', 'هاتف', 'هاتف صغير', 'ميني', 'ون ميث', 'موبايل', 'جوال', 'تلفون', '3 بوصة', '16 جيجا', '2 جيجا', '3G', '900mAh', 'برتقالي', 'وردي', 'اسود', 'فضي', 'كحلي', 'mobile phones & accessories',
      'temu', 'onemyth', 'a17 mini', 'mini smartphone', '3.0 inch', 'hd screen', '2gb', '16gb', '3g', '900mah', 'pocket phone', 'orange', 'pink', 'navy', 'silver', 'black', 'mobile', 'phone', 'mobile phones', 'accessories',
    ],
  },
  'prod-152': {
    arName: 'حامل ومحدد تثبيت مخفي 2 في 1 من الألومنيوم بمسطرة قياس لآلة التشذيب 65 مم',
    enName: '2-in-1 Aluminum Slotted Bracket & Invisible Fastener Punch Locator with Scale for 65mm Trimming Machine',
    typeAr: 'أداة نجارة ومعدات ورشة · Tools & Hardware',
    typeEn: 'Woodworking Tool & Locator · Tools & Hardware',
    isGenericTitle: false,
    keywords: [
      'بانجود', 'بانغود', 'معدات', 'ادوات', 'نجارة', 'حامل', 'محدد', 'تثبيت مخفي', 'مسطرة قياس', 'تشذيب', 'راوتر', '65 مم', 'الومنيوم', 'خزائن', 'دواليب', 'ورشة',
      'banggood', 'trimming machine', '65mm', 'slotted bracket', 'invisible fasteners', 'wardrobe', 'cupboard', 'panel punch locator', 'aluminum', 'with scale', 'woodworking', 'router', 'tools', 'hardware', 'workshop',
    ],
  },
  'prod-153': {
    arName: 'قاعدة راوتر وتشذيب خالية من الغبار مع قالب قص دائري وعمق تفريز قابل للتعديل (64-65 مم)',
    enName: 'Dust-Free Router Trimmer Base & Circle Cutting Jig with Adjustable Depth & Shield (64-65mm)',
    typeAr: 'قاعدة راوتر ومعدات نجارة · Tools & Hardware',
    typeEn: 'Router Trimmer Base & Jig · Tools & Hardware',
    isGenericTitle: false,
    keywords: [
      'بانجود', 'بانغود', 'معدات', 'ادوات', 'نجارة', 'قاعدة راوتر', 'تشذيب', 'خالية من الغبار', 'شفط الغبار', 'قص دائري', 'تفريز', 'درع حماية', '64 مم', '65 مم', 'ورشة',
      'banggood', 'dust free', 'router trimmer base', 'circle cutting jig', 'adjustable milling knife depth', 'woodworking', 'trimming base', 'protective shield', '64mm', '65mm', 'trimmer', 'tools', 'hardware', 'workshop',
    ],
  },
  'prod-154': {
    arName: 'هاتف متين مضاد للصدمات X56 بشاشة 6.75 بوصة (4GB RAM + 128GB وبطارية 4000mAh)',
    enName: 'X56 6.75" 4G Rugged Smartphone (4GB RAM, 128GB ROM, Android 12.0, 4000mAh, Dual SIM, Octa-Core)',
    typeAr: 'هاتف ذكي متين · Mobile Phones & Accessories',
    typeEn: '4G Rugged Smartphone · Mobile Phones & Accessories',
    isGenericTitle: false,
    keywords: [
      'بانجود', 'بانغود', 'هاتف', 'هاتف متين', 'ضد الصدمات', 'موبايل', 'جوال', 'تلفون', '6.75 بوصة', '4 جيجا', '128 جيجا', '4000mAh', 'اندرويد 12', '4G', 'شريحتين', 'mobile phones & accessories',
      'banggood', 'x56', 'rugged smartphone', '6.75 inch', '4gb ram', '128gb rom', 'android 12', '4000mah', 'dual sim', 'mediatek', 'mt6762', 'octa core', '4g', 'smartphone', 'mobile', 'phone', 'mobile phones', 'accessories',
    ],
  },
  'prod-155': {
    arName: 'هاتف ذكي صغير SOYES M17 Pro Mini بشاشة 4 بوصة (Android 12.0 وبطارية 2000mAh)',
    enName: 'SOYES M17 Pro Mini 4.0" 4G Smartphone (Android 12.0, 2GB+16GB / 3GB+64GB, 2000mAh, Face Unlock)',
    typeAr: 'هاتف ذكي صغير · Mobile Phones & Accessories',
    typeEn: 'Mini 4G Smartphone · Mobile Phones & Accessories',
    isGenericTitle: false,
    keywords: [
      'بانجود', 'بانغود', 'سويس', 'هاتف', 'هاتف صغير', 'ميني', 'موبايل', 'جوال', 'تلفون', '4 بوصة', '2000mAh', 'اندرويد 12', '4G', 'شريحتين', 'بصمة الوجه', 'كاميرا 5MP', 'mobile phones & accessories',
      'banggood', 'soyes', 'm17 pro', 'mini smartphone', '4 inch', 'android 12', '2gb', '16gb', '3gb', '64gb', 'dual sim', '2000mah', '5mp', 'facial recognition', 'face unlock', '4g', 'smartphone', 'mobile', 'phone', 'mobile phones', 'accessories',
    ],
  },
  'prod-156': {
    arName: 'هاتف متين مقاوم للماء IP68 UNIWA F917 (كاميرا 48MP، 8GB+128GB وبطارية 7500mAh)',
    enName: 'UNIWA F917 6.79" IP68 Waterproof 4G Rugged Smartphone (48MP, 8GB+128GB, 7500mAh, 33W, NFC, Helio G85)',
    typeAr: 'هاتف ذكي متين ومقاوم للماء · Mobile Phones & Accessories',
    typeEn: 'IP68 Waterproof 4G Rugged Smartphone · Mobile Phones & Accessories',
    isGenericTitle: false,
    keywords: [
      'بانجود', 'بانغود', 'يونيوا', 'هاتف', 'هاتف متين', 'مقاوم للماء', 'ضد الماء', 'موبايل', 'جوال', 'تلفون', '6.79 بوصة', '8 جيجا', '128 جيجا', '7500mAh', 'شحن سريع 33W', '48MP', 'NFC', '4G', 'mobile phones & accessories',
      'banggood', 'uniwa', 'f917', '48mp', '8gb', '128gb', '6.79 inch', '7500mah', '33w', 'fast charging', 'nfc', 'helio g85', 'ip68', 'waterproof', '4g', 'rugged smartphone', 'smartphone', 'mobile', 'phone', 'mobile phones', 'accessories',
    ],
  },
  'prod-157': {
    arName: 'هاتف ذكي صغير ONEMYTH A19 PRO Mini بشاشة 4.5 بوصة (Android 10.0 وبطارية 2000mAh)',
    enName: 'ONEMYTH A19 PRO Mini 4.5" 4G Smartphone (Android 10.0, 2GB+16GB / 3GB+64GB, 2000mAh, Type-C)',
    typeAr: 'هاتف ذكي صغير · Mobile Phones & Accessories',
    typeEn: 'Mini 4G Smartphone · Mobile Phones & Accessories',
    isGenericTitle: false,
    keywords: [
      'بانجود', 'بانغود', 'ون ميث', 'هاتف', 'هاتف صغير', 'ميني', 'موبايل', 'جوال', 'تلفون', '4.5 بوصة', '2000mAh', 'اندرويد 10', '4G', 'شريحتين', 'بصمة الوجه', 'Type-C', 'mobile phones & accessories',
      'banggood', 'onemyth', 'a19 pro', 'mini smartphone', '4.5 inch', 'android 10', '2gb', '16gb', '3gb', '64gb', 'dual sim', 'unlocked', '2mp', 'face recognition', '2000mah', '4g', 'quad core', 'type c', 'smartphone', 'mobile', 'phone', 'mobile phones', 'accessories',
    ],
  },
  'prod-158': {
    arName: 'هاتف قابل للطي Blackview HERO 10 بشاشة 6.9 بوصة 2.5K AMOLED (36GB+256GB وكاميرا 108MP)',
    enName: 'Blackview HERO 10 6.9" 2.5K AMOLED Foldable Smartphone (36GB+256GB, 108MP, 45W, NFC, Helio G99)',
    typeAr: 'هاتف قابل للطي · Mobile Phones & Accessories',
    typeEn: 'Foldable AMOLED Smartphone · Mobile Phones & Accessories',
    isGenericTitle: false,
    keywords: [
      'بانجود', 'بانغود', 'بلاك فيو', 'هيرو 10', 'هاتف', 'هاتف قابل للطي', 'فولد', 'فليب', 'موبايل', 'جوال', 'تلفون', '6.9 بوصة', 'اموليد', '36 جيجا', '256 جيجا', 'كاميرا 108MP', 'شحن سريع 45W', 'NFC', '4G', 'mobile phones & accessories',
      'banggood', 'blackview', 'hero 10', 'foldable smartphone', 'folding display', '6.9 inch', '2.5k', 'amoled', '36gb', '256gb', '45w', 'fast charge', '108mp', 'nfc', 'helio g99', 'octa core', '4g', 'smartphone', 'mobile', 'phone', 'mobile phones', 'accessories',
    ],
  },
  'prod-159': {
    arName: 'هاتف ذكي صغير SOYES XS15 Mini بشاشة 3.0 بوصة (2GB RAM + 16GB وبطارية 1000mAh)',
    enName: 'SOYES XS15 Mini 3.0" Smartphone (2GB RAM, 16GB ROM, 1000mAh, Dual SIM, WiFi, GPS, Android 8.1)',
    typeAr: 'هاتف ذكي مصغر · Mobile Phones & Accessories',
    typeEn: 'Mini Pocket Smartphone · Mobile Phones & Accessories',
    isGenericTitle: false,
    keywords: [
      'بانجود', 'بانغود', 'سويس', 'هاتف', 'هاتف صغير', 'ميني', 'موبايل', 'جوال', 'تلفون', '3 بوصة', '2 جيجا', '16 جيجا', '1000mAh', 'واي فاي', 'GPS', 'اندرويد 8.1', '3G', 'شريحتين', 'mobile phones & accessories',
      'banggood', 'soyes', 'xs15', 'mini smartphone', '3.0 inch', '2gb ram', '16gb rom', '1000mah', 'dual sim', 'wifi', 'gps', 'android 8.1', '3g', 'quad core', 'mobile phone', 'smartphone', 'mobile', 'phone', 'mobile phones', 'accessories',
    ],
  },
  'prod-160': {
    arName: 'جهاز ألعاب محمول ANBERNIC RG 55G1 بشاشة 5.5 بوصة (8+128GB و Snapdragon G1 Gen 2)',
    enName: 'ANBERNIC RG 55G1 5.5" Handheld Game Console (8+128GB, Snapdragon G1 Gen 2, Android 14.0, 6000mAh)',
    typeAr: 'جهاز ألعاب محمول وإلكترونيات · Tech & Gadgets',
    typeEn: 'Handheld Game Console & Electronics · Tech & Gadgets',
    isGenericTitle: false,
    keywords: [
      'بانجود', 'بانغود', 'انبرنيك', 'جهاز العاب', 'العاب محمول', 'كونسول', 'الكترونيات', '5.5 بوصة', '8 جيجا', '128 جيجا', 'سناب دراجون', 'اندرويد 14', '6000mAh', 'تبريد نشط',
      'banggood', 'anbernic', 'rg 55g1', 'handheld game console', 'retro console', '5.5 inch', '8+128g', 'snapdragon g1 gen 2', 'android 14', 'hall effect', '6000mah', 'active cooling', 'ai gaming assistant', 'portable video game player', 'electronics',
    ],
  },
  'prod-161': {
    arName: 'جهاز ألعاب تلفزيوني G66 بسعة 128GB مع ذراعي تحكم لاسلكيين (+35000 لعبة 4K)',
    enName: 'G66 128GB 4K 3D TV Game Console with Dual Wireless Controllers (35,000+ Retro Games)',
    typeAr: 'جهاز ألعاب تلفزيوني وإلكترونيات · Tech & Gadgets',
    typeEn: '4K TV Retro Game Console & Electronics · Tech & Gadgets',
    isGenericTitle: false,
    keywords: [
      'بانجود', 'بانغود', 'جهاز العاب', 'العاب تلفاز', 'كونسول', 'الكترونيات', '128 جيجا', '35000 لعبة', 'ذراعين لاسلكي', 'يد تحكم', '4K', '3D', 'ريترو', 'G66',
      'banggood', 'g66', 'tv game console', 'dual wireless controllers', 'quad core', '4k', '3d', '128gb', '35000 games', 'open source', 'retro gaming console', 'electronics',
    ],
  },
  'prod-162': {
    arName: 'ماوس ألعاب مزدوج الوضع MACHENIKE M721 بدقة 10000 DPI وبطارية 1000mAh',
    enName: 'MACHENIKE M721 Dual-Mode Gaming Mouse (10000 DPI, PixArt 3325, RGB, 1000Hz, 1000mAh Type-C)',
    typeAr: 'ماوس ألعاب وإلكترونيات · Tech & Gadgets',
    typeEn: 'Dual-Mode Esports Gaming Mouse · Tech & Gadgets',
    isGenericTitle: false,
    keywords: [
      'بانجود', 'بانغود', 'ماشينيك', 'ماوس', 'فأرة', 'ماوس العاب', 'غيمنغ', 'لاسلكي', 'الكترونيات', '10000 DPI', 'RGB', '1000mAh', 'Type-C',
      'banggood', 'machenike', 'm721', 'dual mode', 'gaming mouse', '10000 dpi', 'pixart 3325', 'rgb', '1000hz', '1000mah', 'rechargeable', '100 hours', 'type c', 'esports', 'pc gaming', 'electronics',
    ],
  },
  'prod-163': {
    arName: 'ماوس ألعاب ثلاثي الأوضاع ATTACK SHARK V6 مع قاعدة شحن RGB (25000 DPI ووزن 65g)',
    enName: 'ATTACK SHARK V6 Tri-Mode Gaming Mouse with RGB Charging Dock (PAW3311, 25000 DPI, 65g)',
    typeAr: 'ماوس ألعاب وإلكترونيات · Tech & Gadgets',
    typeEn: 'Tri-Mode Esports Gaming Mouse · Tech & Gadgets',
    isGenericTitle: false,
    keywords: [
      'بانجود', 'بانغود', 'اتاك شارك', 'ماوس', 'فأرة', 'ماوس العاب', 'قاعدة شحن', 'غيمنغ', 'لاسلكي', 'الكترونيات', '25000 DPI', 'RGB', '65g', 'خفيف الوزن',
      'banggood', 'attack shark', 'v6', 'tri mode', 'gaming mouse', 'rgb charging dock', 'paw3311', 'bk52820', '25000dpi', '1khz', 'ergonomics', 'esports', 'gamer mice', '65g', 'lightweight', 'electronics',
    ],
  },
  'prod-164': {
    arName: 'ماوس ألعاب لاسلكي ثلاثي الأوضاع MCHOSE A7 V3 Ultra+ (50000 DPI و 8K)',
    enName: 'MCHOSE A7 V3 Ultra+ Tri-Mode Wireless Gaming Mouse (PAW3955 Ti, 50000 DPI, 8K Polling, 59g)',
    typeAr: 'ماوس ألعاب احترافي وإلكترونيات · Tech & Gadgets',
    typeEn: 'Pro 8K Wireless Gaming Mouse · Tech & Gadgets',
    isGenericTitle: false,
    keywords: [
      'بانجود', 'بانغود', 'مكوس', 'ماوس', 'فأرة', 'ماوس العاب', 'غيمنغ', 'لاسلكي', 'الكترونيات', '50000 DPI', '8K', '59g', 'خفيف الوزن',
      'banggood', 'mchose', 'a7 v3 ultra', 'wireless gaming mouse', 'tri mode', 'paw3955', '8k polling rate', '59g', 'ultra lightweight', '50000 dpi', 'ergonomic', 'gamer mice', 'electronics',
    ],
  },
  'prod-165': {
    arName: 'ماوس ألعاب ثلاثي الأوضاع XUNFOX H16Pro بشاشة رقمية وإضاءة RGB (12000 DPI)',
    enName: 'XUNFOX H16Pro Tri-Mode RGB Gaming Mouse with Digital Display (12000 DPI, Dual 1K, 70g)',
    typeAr: 'ماوس ألعاب بشاشة رقمية وإلكترونيات · Tech & Gadgets',
    typeEn: 'Digital Display RGB Gaming Mouse · Tech & Gadgets',
    isGenericTitle: false,
    keywords: [
      'بانجود', 'بانغود', 'زانفوكس', 'ماوس', 'فأرة', 'ماوس العاب', 'شاشة رقمية', 'غيمنغ', 'لاسلكي', 'الكترونيات', '12000 DPI', 'RGB', '70g',
      'banggood', 'xunfox', 'h16pro', 'tri mode', 'rgb gaming mouse', 'digital screen display', '12000dpi', 'dual 1k', '70g', 'lightweight', 'gamer mice', 'pc', 'laptop', 'electronics',
    ],
  },
  'prod-166': {
    arName: 'ماوس ألعاب لاسلكي ثلاثي الأوضاع HXSJ T90 بإضاءة RGB وبطارية 750mAh',
    enName: 'HXSJ T90 2.4G Triple-Mode Wireless RGB Gaming Mouse (800-3600 DPI, 750mAh Type-C)',
    typeAr: 'ماوس ألعاب لاسلكي وإلكترونيات · Tech & Gadgets',
    typeEn: 'Triple-Mode Wireless RGB Gaming Mouse · Tech & Gadgets',
    isGenericTitle: false,
    keywords: [
      'بانجود', 'بانغود', 'ماوس', 'فأرة', 'ماوس العاب', 'غيمنغ', 'لاسلكي', 'الكترونيات', '3600 DPI', 'RGB', '750mAh', 'Type-C',
      'banggood', 'hxsj', 't90', '2.4g', 'triple mode', 'wireless mouse', '3600dpi', 'rgb backlight', '750mah', 'type c', 'rechargeable', 'gamer mouse', 'electronics',
    ],
  },
  'prod-167': {
    arName: 'كيبورد ألعاب مغناطيسي AULA HERO68 XS ثلاثي الأوضاع (68 مفتاحاً و 8K)',
    enName: 'AULA HERO68 XS Tri-Mode Magnetic Switch Keyboard (68 Keys, RGB, Dual 8K, 0.005RT, 6000mAh)',
    typeAr: 'لوحة مفاتيح ألعاب مغناطيسية وإلكترونيات · Tech & Gadgets',
    typeEn: 'Tri-Mode Magnetic Switch Keyboard · Tech & Gadgets',
    isGenericTitle: false,
    keywords: [
      'بانجود', 'بانغود', 'اولا', 'كيبورد', 'لوحة مفاتيح', 'مغناطيسي', 'كيبورد العاب', 'غيمنغ', 'لاسلكي', 'الكترونيات', '68 مفتاح', '8K', 'RGB', '6000mAh',
      'banggood', 'aula', 'hero68 xs', 'magnetic switch', 'keyboard', 'tri mode', 'rgb', '68 keys', 'dual 8k', 'polling rate', '0.005rt', '6000mah', 'low delay', 'gaming keyboard', 'electronics',
    ],
  },
  'prod-168': {
    arName: 'كيبورد ألعاب مغناطيسي سلكي MCHOSE Mix87 Hall Effect مع زر تحكم بالصوت وإضاءة ARGB',
    enName: 'MCHOSE Mix87 Hall Effect Magnetic Switch Gaming Keyboard (Volume Knob, ARGB, Apollo Switch)',
    typeAr: 'لوحة مفاتيح ألعاب مغناطيسية وإلكترونيات · Tech & Gadgets',
    typeEn: 'Hall Effect Magnetic Gaming Keyboard · Tech & Gadgets',
    isGenericTitle: false,
    keywords: [
      'بانجود', 'بانغود', 'مكوس', 'كيبورد', 'لوحة مفاتيح', 'ميكانيكي', 'مغناطيسي', 'كيبورد العاب', 'غيمنغ', 'سلكي', 'الكترونيات', 'زر صوت', 'ARGB', 'Hall Effect', 'Apollo',
      'banggood', 'mchose', 'mix87', 'hall effect', 'magnetic switch', 'mechanical keyboard', 'volume knob', 'argb', 'apollo switch', 'wired', 'esports', 'gaming keyboard', 'electronics',
    ],
  },
  'prod-169': {
    arName: 'كيبورد ميكانيكي للألعاب AULA L99 ثلاثي الأوضاع بشاشة لمس IPS وبطارية 8000mAh',
    enName: 'AULA L99 Tri-Mode Mechanical Gaming Keyboard (IPS Touch Screen, 84 Keys, 8000mAh, Hot-Swap, RGB)',
    typeAr: 'لوحة مفاتيح ميكانيكية للألعاب وإلكترونيات · Tech & Gadgets',
    typeEn: 'IPS Touch Screen Mechanical Keyboard · Tech & Gadgets',
    isGenericTitle: false,
    keywords: [
      'بانجود', 'بانغود', 'اولا', 'كيبورد', 'لوحة مفاتيح', 'ميكانيكي', 'كيبورد العاب', 'غيمنغ', 'شاشة لمس', 'ثلاثي الاوضاع', 'لاسلكي', 'الكترونيات', '84 مفتاح', '8000mAh', 'RGB',
      'banggood', 'aula', 'l99', 'tri mode', 'mechanical gaming keyboard', 'ips touch screen', '8000mah', '84 keys', 'hot swap', 'gasket structure', 'rgb', 'pbt keycaps', 'esports', 'keyboard', 'electronics',
    ],
  },
  'prod-170': {
    arName: 'ساعة يد رجالية كوارتز SHAARMS بميناء أزرق وإطار ذهبي مضلع وسوار ستانلس ثنائي اللون',
    enName: "SHAARMS Men's Quartz Watch Blue Dial Two-Tone Gold Silver",
    typeAr: 'ساعة يد رجالية كوارتز فاخرة · Touch of Style · Temu',
    typeEn: "Men's Quartz Wristwatch · Touch of Style · Temu",
    isGenericTitle: false,
    keywords: [
      'تيمو', 'ساعة', 'ساعات', 'ساعة يد', 'ساعة رجالية', 'كوارتز', 'شارمز', 'أزرق', 'ذهبي', 'فضي', 'كريستال', 'تاريخ', 'رومانيه',
      'temu', 'shaarms', 'watch', 'watches', 'mens watch', 'quartz watch', 'blue dial', 'two tone', 'gold', 'silver', 'roman numerals',
    ],
  },
  'prod-171': {
    arName: 'جاكيت صوف شيربا شتوي رجالي بنصف سحاب أسود ورمادي',
    enName: "Men's Half-Zip Sherpa Fleece Colorblock Jacket Black Grey",
    typeAr: 'جاكيت وبلوفر رجالي شتوي · ملابس الرجال · T-Shirts Hub · Temu',
    typeEn: "Men's Winter Sherpa Jacket · Men's Clothing · T-Shirts Hub · Temu",
    isGenericTitle: false,
    keywords: [
      'تيمو', 'جاكيت', 'صوف', 'شيربا', 'بلوفر', 'كنزة', 'سحاب', 'رجالي', 'ملابس الرجال', 'شتوي', 'أسود', 'رمادي', 'تيشيرت', 'تشرت',
      'temu', 'jacket', 'sherpa', 'fleece', 'pullover', 'half zip', 'colorblock', 'mens', 'menswear', 'black', 'grey', 'charcoal', 'winter',
    ],
  },
  'prod-172': {
    arName: 'كنزة شتوية نسائية محبوكة واسعة أوفرسايز رمادي ميلانج',
    enName: "Women's Oversized Knit Pullover Sweater Heather Grey",
    typeAr: "كنزة شتوية نسائية · ملابس النساء · Women's Fashion · Temu",
    typeEn: "Women's Knit Sweater · Women's Clothing · Women's Fashion · Temu",
    isGenericTitle: false,
    keywords: [
      'تيمو', 'كنزة', 'بلوفر', 'تريكو', 'صوف', 'شتوية', 'نسائية', 'نسائي', 'النساء', 'ملابس النساء', 'ملابس نسائية', 'واسعة', 'أوفرسايز', 'رمادي',
      'temu', 'sweater', 'pullover', 'knit', 'knitwear', 'oversized', 'women', 'womens', 'womenswear', 'grey', 'gray', 'winter',
    ],
  },
  'prod-173': {
    arName: 'جاكيت شتوي نسائي مبطن بالفرو الكثيف مع قبعة أسود',
    enName: "Women's Plush Faux-Fur Lined Hooded Winter Jacket Black",
    typeAr: "جاكيت شتوي نسائي · ملابس النساء · Women's Fashion · Temu",
    typeEn: "Women's Fur-Lined Winter Jacket · Women's Clothing · Women's Fashion · Temu",
    isGenericTitle: false,
    keywords: [
      'تيمو', 'جاكيت', 'معطف', 'باركا', 'فرو', 'مبطن', 'شتوي', 'شتوية', 'نسائي', 'نسائية', 'النساء', 'ملابس النساء', 'ملابس نسائية', 'أسود', 'قبعة',
      'temu', 'jacket', 'coat', 'parka', 'faux fur', 'fur lined', 'hooded', 'warm', 'soft', 'women', 'womens', 'womenswear', 'black', 'winter',
    ],
  },
  'prod-174': {
    arName: 'كنزة صوفية نسائية شتوية ناعمة بنقشة المعينات وياقة بولو أزرق سماوي وبني',
    enName: "Women's Fuzzy Argyle Polo-Collar Knit Sweater Ice Blue Brown",
    typeAr: "كنزة شتوية نسائية · ملابس النساء · Women's Fashion · Temu",
    typeEn: "Women's Argyle Knit Sweater · Women's Clothing · Women's Fashion · Temu",
    isGenericTitle: false,
    keywords: [
      'تيمو', 'كنزة', 'بلوفر', 'صوف', 'تريكو', 'بولو', 'معينات', 'شتوية', 'نسائية', 'نسائي', 'النساء', 'ملابس النساء', 'ملابس نسائية', 'أزرق', 'سماوي', 'بني',
      'temu', 'sweater', 'pullover', 'argyle', 'polo collar', 'knit', 'fuzzy', 'women', 'womens', 'womenswear', 'blue', 'brown', 'winter',
    ],
  },
  'prod-175': {
    arName: 'طقم نسائي شتوي قطعتين كنزة وسروال واسع بطبعة دبدوب بني شوكولاتة',
    enName: "Women's 2-Piece Teddy Bear Knit Sweater & Wide-Leg Pants Set Brown",
    typeAr: "طقم نسائي شتوي قطعتين · ملابس النساء · Women's Fashion · Temu",
    typeEn: "Women's 2-Piece Lounge Set · Women's Clothing · Women's Fashion · Temu",
    isGenericTitle: false,
    keywords: [
      'تيمو', 'طقم', 'طقم نسائي', 'قطعتين', 'كنزة', 'سروال', 'بنطلون', 'واسع', 'دبدوب', 'بني', 'شتوي', 'نسائي', 'نسائية', 'النساء', 'ملابس النساء', 'ملابس نسائية',
      'temu', 'set', '2 piece', 'two piece', 'lounge set', 'sweater', 'pants', 'wide leg', 'teddy bear', 'brown', 'women', 'womens', 'womenswear', 'winter',
    ],
  },
  'prod-176': {
    arName: 'جاكيت جلد نسائي أسود عصري أوفرسايز بياقة كلاسيكية وسحاب',
    enName: "Women's Oversized Black Faux-Leather Zip Bomber Jacket",
    typeAr: "جاكيت جلد نسائي · ملابس النساء · Women's Fashion · Temu",
    typeEn: "Women's Faux-Leather Jacket · Women's Clothing · Women's Fashion · Temu",
    isGenericTitle: false,
    keywords: [
      'تيمو', 'جاكيت', 'جاكيت جلد', 'جلد', 'جلدي', 'أسود', 'أوفرسايز', 'معطف', 'بومبر', 'نسائي', 'نسائية', 'النساء', 'ملابس النساء', 'ملابس نسائية', 'شتوي',
      'temu', 'jacket', 'leather jacket', 'faux leather', 'pu leather', 'bomber', 'black', 'oversized', 'women', 'womens', 'womenswear', 'streetwear',
    ],
  },
  'prod-177': {
    arName: 'جاكيت بومبر جلد أسود بسحاب dönabebe للأولاد والشباب',
    enName: 'dönabebe Black Faux-Leather Zip Bomber Jacket Boys Youth',
    typeAr: 'جاكيت جلد بومبر · ملابس الرجال والأولاد · T-Shirts Hub · Temu',
    typeEn: 'Faux-Leather Bomber Jacket · Apparel · T-Shirts Hub · Temu',
    isGenericTitle: false,
    keywords: [
      'تيمو', 'جاكيت', 'جاكيت جلد', 'جلد', 'بومبر', 'أسود', 'سحاب', 'اولاد', 'أولاد', 'اطفال', 'أطفال', 'رجالي', 'ملابس الرجال', 'شتوي',
      'temu', 'donabebe', 'jacket', 'leather jacket', 'faux leather', 'bomber', 'black', 'boys', 'kids', 'youth', 'zip up', 'outerwear',
    ],
  },
  'prod-178': {
    arName: 'سروال كارغو نسائي أسود واسع باغي بجيوب وسحابات مائلة',
    enName: "Women's Black Baggy Wide-Leg Cargo Pants Zip Pockets",
    typeAr: "سروال كارغو نسائي · ملابس النساء · Women's Fashion · Temu",
    typeEn: "Women's Cargo Pants · Women's Clothing · Women's Fashion · Temu",
    isGenericTitle: false,
    keywords: [
      'تيمو', 'سروال', 'بنطلون', 'كارغو', 'باغي', 'واسع', 'سروال نسائي', 'بنطلون نسائي', 'أسود', 'سحاب', 'جيوب', 'نسائي', 'نسائية', 'النساء', 'ملابس النساء', 'ملابس نسائية',
      'temu', 'cargo pants', 'baggy', 'wide leg', 'trousers', 'pants', 'black', 'zipper', 'pockets', 'd-ring', 'streetwear', 'women', 'womens', 'womenswear',
    ],
  },
  'prod-179': {
    arName: 'طقم ملابس رجالي قطعتين سويت شيرت أبيض وسروال رياضي أسود',
    enName: "Men's 2-Piece Waffle-Knit Sweatshirt & Black Jogger Set",
    typeAr: 'طقم ملابس رجالي · ملابس الرجال · T-Shirts Hub · Temu',
    typeEn: "Men's 2-Piece Tracksuit Set · Men's Clothing · T-Shirts Hub · Temu",
    isGenericTitle: false,
    keywords: [
      'تيمو', 'طقم', 'طقم رجالي', 'قطعتين', 'سويت شيرت', 'تيشرت', 'كنزة', 'سروال', 'بنطلون', 'سروال رياضي', 'جوغر', 'أبيض', 'أسود', 'رجالي', 'رجال', 'ملابس الرجال', 'ملابس رجالية',
      'temu', 'mens set', '2 piece', 'two piece', 'tracksuit', 'sweatshirt', 'waffle knit', 'joggers', 'sweatpants', 'white', 'black', 'men', 'menswear', 'mens clothing',
    ],
  },
  'prod-180': {
    arName: 'طقم ملابس رجالي قطعتين أسود مطبوع عليه شيكاغو CHICAGO',
    enName: "Men's 2-Piece Black CHICAGO Print Sweatshirt & Jogger Set",
    typeAr: 'طقم ملابس رجالي · ملابس الرجال · T-Shirts Hub · Temu',
    typeEn: "Men's 2-Piece Tracksuit Set · Men's Clothing · T-Shirts Hub · Temu",
    isGenericTitle: false,
    keywords: [
      'تيمو', 'طقم', 'طقم رجالي', 'قطعتين', 'شيكاغو', 'سويت شيرت', 'تيشرت', 'كنزة', 'سروال', 'بنطلون', 'سروال رياضي', 'جوغر', 'أسود', 'رجالي', 'رجال', 'ملابس الرجال', 'ملابس رجالية',
      'temu', 'chicago', 'mens set', '2 piece', 'two piece', 'tracksuit', 'sweatshirt', 'joggers', 'sweatpants', 'black', 'streetwear', 'men', 'menswear', 'mens clothing',
    ],
  },
  'prod-181': {
    arName: 'واقي شاشة وعدسة زجاجي لكاميرا DJI Osmo Pocket 3',
    enName: 'Tempered Glass Screen & Lens Protector for DJI Osmo Pocket 3',
    typeAr: 'إكسسوار كاميرا وواقي زجاجي · إلكترونيات · Extra Deals · Temu',
    typeEn: 'Camera Screen & Lens Protector · Electronics · Extra Deals · Temu',
    isGenericTitle: false,
    keywords: [
      'تيمو', 'واقي شاشة', 'زجاج حماية', 'حماية عدسة', 'كاميرا', 'جيمبال', 'أوزمو', 'بوكيت 3', 'إلكترونيات',
      'temu', 'dji', 'osmo', 'pocket 3', 'screen protector', 'lens protector', 'tempered glass', 'gimbal', 'camera accessory',
    ],
  },
  'prod-182': {
    arName: 'طقم ملابس رجالي قطعتين صيفي تيشرت وشورت Los Angeles 79',
    enName: "Men's 2-Piece Los Angeles 79 Pinstripe T-Shirt & Shorts Set",
    typeAr: 'طقم ملابس رجالي صيفي · ملابس الرجال · T-Shirts Hub · Temu',
    typeEn: "Men's 2-Piece Summer Tracksuit Set · Men's Clothing · T-Shirts Hub · Temu",
    isGenericTitle: false,
    keywords: [
      'تيمو', 'طقم', 'طقم رجالي', 'طقم صيفي', 'قطعتين', 'تيشرت', 'تي شيرت', 'شورت', 'مخطط', 'لوس أنجلوس', '79', 'أبيض', 'أسود', 'رجالي', 'رجال', 'ملابس الرجال', 'ملابس رجالية',
      'temu', 'los angeles', '79', 'mens set', '2 piece', 'two piece', 'pinstripe', 'jersey', 't-shirt', 'shorts', 'summer', 'white', 'streetwear', 'men', 'menswear', 'mens clothing',
    ],
  },
  'prod-183': {
    arName: 'كارديغان نسائي كحلي محبوك بتطريز الشمس والقمر والفراشات',
    enName: "Women's Embroidered Sun Moon & Moth Knitted Cardigan",
    typeAr: "كارديغان وسترة نسائية · ملابس النساء · Women's Fashion · Temu",
    typeEn: "Women's Knitted Cardigan · Women's Clothing · Women's Fashion · Temu",
    isGenericTitle: false,
    keywords: [
      'تيمو', 'كارديغان', 'كارديجان', 'سترة', 'سترة صوف', 'كنزة', 'بلوفر', 'صوف', 'محبوك', 'تريكو', 'تطريز', 'شمس', 'قمر', 'نجوم', 'فراشة', 'كحلي', 'أسود', 'نسائي', 'نسائية', 'النساء', 'ملابس النساء', 'ملابس نسائية',
      'temu', 'cardigan', 'sweater', 'knitwear', 'knitted', 'embroidered', 'sun', 'moon', 'stars', 'moth', 'celestial', 'navy', 'v-neck', 'button up', 'women', 'womens', 'womenswear',
    ],
  },
  'prod-184': {
    arName: 'طقم 3 بلوزات أطفال وأولاد بياقة عالية وأكمام طويلة',
    enName: "Boys' 3-Pack Mock-Neck Long-Sleeve Pullover Tops",
    typeAr: 'طقم ملابس أطفال وأولاد · T-Shirts Hub · Temu',
    typeEn: "Boys' Long-Sleeve Tops · Apparel · T-Shirts Hub · Temu",
    isGenericTitle: false,
    keywords: [
      'تيمو', 'طقم', '3 قطع', 'تيشرت', 'تي شيرت', 'بلوزة', 'كنزة', 'سويت شيرت', 'أكمام طويلة', 'ياقة عالية', 'كول موتي', 'أولاد', 'اولاد', 'أطفال', 'اطفال', 'أبيض', 'بيج', 'أسود', 'شتوي', 'خريفي', 'ملابس الرجال',
      'temu', '3 pack', 'boys', 'kids', 'toddler', 'mock neck', 'turtleneck', 'long sleeve', 'pullover', 't-shirt', 'shirt', 'tops', 'white', 'khaki', 'beige', 'black', 'autumn', 'winter',
    ],
  },
  'prod-185': {
    arName: 'طقم ملابس بناتي قطعتين بتطريز الكرز بلوزة وردية وجينز',
    enName: "Girls' 2-Piece Cherry Embroidered Pink Waffle Top & Jeans Set",
    typeAr: "طقم ملابس بناتي · أزياء النساء والبنات · Women's Fashion · Temu",
    typeEn: "Girls' 2-Piece Outfit Set · Women's & Girls' Fashion · Temu",
    isGenericTitle: false,
    keywords: [
      'تيمو', 'طقم', 'طقم بناتي', 'بناتي', 'بنات', 'أطفال', 'اطفال', 'قطعتين', 'بلوزة', 'سويت شيرت', 'كنزة', 'وردي', 'زهري', 'كرز', 'تطريز', 'جينز', 'سروال جينز', 'بنطلون جينز', 'أزرق', 'ملابس نسائية', 'ملابس النساء',
      'temu', 'girls', 'kids', 'toddler', '2 piece', 'two piece', 'outfit', 'set', 'cherry', 'embroidered', 'pink', 'waffle knit', 'collared', 'pullover', 'denim', 'jeans', 'womens fashion',
    ],
  },
  'prod-186': {
    arName: 'هودي بسحاب أسود ستايل Y2K بطبعة غرافيك بيضاء',
    enName: "Men's Black Y2K Gothic Graphic Zip-Up Hoodie",
    typeAr: 'هودي وجاكيت رجالي · ملابس الرجال · T-Shirts Hub · Temu',
    typeEn: "Men's Zip-Up Hoodie · Men's Clothing · T-Shirts Hub · Temu",
    isGenericTitle: false,
    keywords: [
      'تيمو', 'هودي', 'سويت شيرت', 'جاكيت', 'كنزة', 'سحاب', 'قبعة', 'كابيشون', 'أسود', 'أبيض', 'غرافيك', 'غوثيك', 'ستريت وير', 'رجالي', 'رجال', 'ملابس الرجال', 'ملابس رجالية', 'شتوي',
      'temu', 'hoodie', 'zip up', 'zipper', 'jacket', 'sweatshirt', 'y2k', 'gothic', 'cybersigilism', 'tribal', 'graphic', 'black', 'streetwear', 'men', 'menswear', 'mens clothing',
    ],
  },
  'prod-187': {
    arName: 'سروال رياضي رجالي رمادي واسع بطبعة حروف بيضاء',
    enName: "Men's Grey Wide-Leg Bubble Letter Graphic Sweatpants",
    typeAr: 'سروال رياضي واسع · ملابس وسراويل · Comfort & Style · Temu',
    typeEn: "Men's Wide-Leg Sweatpants · Apparel & Pants · Comfort & Style · Temu",
    isGenericTitle: false,
    keywords: [
      'تيمو', 'سروال', 'سراويل', 'بنطلون', 'بناطيل', 'سروال رياضي', 'جوغر', 'باغي', 'واسع', 'رمادي', 'أبيض', 'غرافيك', 'حروف', 'ستريت وير', 'رجالي', 'رجال', 'ملابس الرجال', 'ملابس وسراويل', 'comfort & style',
      'temu', 'sweatpants', 'joggers', 'wide leg', 'baggy', 'track pants', 'trousers', 'grey', 'gray', 'charcoal', 'white', 'graphic', 'bubble letter', 'streetwear', 'men', 'menswear', 'apparel & pants',
    ],
  },
  'prod-188': {
    arName: 'سويت شيرت شتوي رجالي مبطن بالفرو عنابي',
    enName: "Men's Burgundy Thermal Fleece-Lined Crewneck Sweatshirt",
    typeAr: 'سويت شيرت شتوي رجالي · ملابس الرجال · T-Shirts Hub · Temu',
    typeEn: "Men's Fleece-Lined Sweatshirt · Men's Clothing · T-Shirts Hub · Temu",
    isGenericTitle: false,
    keywords: [
      'تيمو', 'سويت شيرت', 'كنزة', 'بلوفر', 'تيشرت', 'شتوي', 'مبطن', 'فرو', 'دافئ', 'حراري', 'عنابي', 'أحمر داكن', 'رجالي', 'رجال', 'ملابس الرجال', 'ملابس رجالية',
      'temu', 'sweatshirt', 'pullover', 'crewneck', 'fleece lined', 'sherpa', 'thermal', 'warm', 'winter', 'burgundy', 'maroon', 'wine red', 'men', 'menswear', 'mens clothing',
    ],
  },
  'prod-189': {
    arName: 'حامل وقالب شق وتثبيت مخفي 2 في 1 ENJOYWOOD للراوتر',
    enName: 'ENJOYWOOD Adjustable 2-in-1 Invisible Fastener Slotting Bracket & Mortising Jig',
    typeAr: 'قالب نجارة وأداة راوتر · أدوات وورشة · Tools & Hardware · Banggood',
    typeEn: 'Woodworking Mortising Jig · Tools & Hardware · Banggood',
    isGenericTitle: false,
    keywords: [
      'بانجود', 'انجوي وود', 'قالب', 'محدد', 'حامل', 'تثبيت مخفي', 'شق', 'حفر', 'تفريز', 'راوتر', 'تشذيب', 'ماكينة تشذيب', 'نجارة', 'أدراج', 'خزائن', 'ألومنيوم', 'أدوات', 'معدات', 'ورشة',
      'banggood', 'enjoywood', '2 in 1', 'adjustable', 'invisible fastener', 'slotting bracket', 'mortising jig', 'wood trimmer', 'router', 'drawer handle', 'punching template', 'woodworking', 'tools', 'hardware', 'workshop',
    ],
  },
  'prod-190': {
    arName: 'طاولة راوتر مكتبية للنجارة ENJOYWOOD مع مقياس زاوية ودليل',
    enName: 'ENJOYWOOD Bench-Top Router Table Workbench with Miter Gauge & Fence',
    typeAr: 'طاولة راوتر ونجارة · أدوات وورشة · Tools & Hardware · Banggood',
    typeEn: 'Bench-Top Router Table Workbench · Tools & Hardware · Banggood',
    isGenericTitle: false,
    keywords: [
      'بانجود', 'انجوي وود', 'طاولة راوتر', 'طاولة نجارة', 'طاولة عمل', 'بنك عمل', 'راوتر', 'تشذيب', 'تفريز', 'مقياس زاوية', 'دليل', 'شفط غبار', 'نجارة', 'أدوات', 'معدات', 'ورشة',
      'banggood', 'enjoywood', 'benchtop', 'bench top', 'router table', 'workbench', 'miter gauge', 'profile fence', 'dust collection', 'dust port', 'woodworking', 'router', 'tools', 'hardware', 'workshop',
    ],
  },
  'prod-191': {
    arName: 'منزلق وقالب توجيه لطاولة الراوتر ENJOYWOOD لأبواب الخزائن',
    enName: 'ENJOYWOOD Hooked On Wood Precision Router Table Rail Coping Sled',
    typeAr: 'منزلق وأداة راوتر · أدوات وورشة · Tools & Hardware · Banggood',
    typeEn: 'Precision Router Table Coping Sled · Tools & Hardware · Banggood',
    isGenericTitle: false,
    keywords: [
      'بانجود', 'انجوي وود', 'منزلق', 'قالب', 'موجه', 'طاولة راوتر', 'راوتر', 'تشذيب', 'تفريز', 'أبواب خزائن', 'أدراج', 'وصلات خشب', 'أمان', 'تثبيت', 'نجارة', 'أدوات', 'معدات', 'ورشة',
      'banggood', 'enjoywood', 'hooked on wood', 'coping sled', 'rail coping sled', 'rail guide', 'router table', 'cabinet door', 'drawer fronts', 'woodworking', 'jig', 'clamps', 'tools', 'hardware', 'workshop',
    ],
  },
  'prod-192': {
    arName: 'نظام مفصلات طاولة العمل HONGDUI H040 لمسارات T-Slot',
    enName: 'HONGDUI H040 BenchTop Quick-Mount Hinge System for T-Slot Tracks',
    typeAr: 'نظام مفصلات وتوجيه للنجارة · أدوات وورشة · Tools & Hardware · Banggood',
    typeEn: 'BenchTop MFT Hinge System · Tools & Hardware · Banggood',
    isGenericTitle: false,
    keywords: [
      'بانجود', 'هونغدوي', 'هونجدوي', 'مفصلات', 'طاولة عمل', 'مسار', 'قضيب توجيه', 'راوتر', 'نجارة', 'ألومنيوم', 'فولاذ', 'دقيق', 'أدوات', 'معدات', 'ورشة',
      'banggood', 'hongdui', 'h040', 'mft hinge system', 'benchtop', 'quick mount', 'hinge system', 't-slot', 'tracks', 'guide rail', 'quad setup', 'aluminum', 'stainless steel', 'woodworking', 'routing', 'tools', 'hardware', 'workshop',
    ],
  },
  'prod-193': {
    arName: 'جهاز ألعاب التلفاز الكلاسيكي X10 Ultra 4K مع 4 أذرع تحكم و50,000 لعبة',
    enName: 'X10 Ultra 128G 3D 4K Retro TV Game Stick with Quad Controller',
    typeAr: 'جهاز ألعاب ريترو للتلفاز · عروض فلاش · أجهزة ألعاب الفيديو · Banggood',
    typeEn: 'Retro TV Game Console · Flash Deal · Computers & Gaming · Banggood',
    isGenericTitle: false,
    keywords: [
      'بانجود', 'بانقود', 'فلاش', 'عروض فلاش', 'جهاز ألعاب', 'ألعاب تلفاز', 'كلاسيكي', 'ريتروا', 'ريتر', 'أذرع تحكم', 'يد تحكم', 'مانيط', '50000 لعبة', '128 جيجا', 'كونسول', 'محاكي',
      'banggood', 'flash deal', 'flash deals', 'x10 ultra', 'game stick', 'tv game', 'retro', '4k', '3d', '905x3', 's905x3', '128g', '128gb', '50000 games', 'quad controller', '4 controllers', 'wireless gamepad', 'plug and play', 'classic console', 'gaming', 'emulator',
    ],
  },
  'prod-194': {
    arName: 'جهاز ألعاب التلفاز الكلاسيكي X10 Pro 128G مع ذراعي تحكم و50,000 لعبة',
    enName: '128G X10 Pro 50000+ Games TV Game Stick with Dual 2.4G Wireless Controller',
    typeAr: 'جهاز ألعاب ريترو للتلفاز · عروض فلاش · أجهزة ألعاب الفيديو · Banggood',
    typeEn: 'Retro TV Game Console · Flash Deal · Computers & Gaming · Banggood',
    isGenericTitle: false,
    keywords: [
      'بانجود', 'بانقود', 'فلاش', 'عروض فلاش', 'جهاز ألعاب', 'ألعاب تلفاز', 'كلاسيكي', 'ريتروا', 'ريتر', 'ذراعي تحكم', 'يد تحكم', 'مانيط', '50000 لعبة', '128 جيجا', 'كونسول', 'محاكي',
      'banggood', 'flash deal', 'flash deals', 'x10 pro', 'game stick', 'tv game', 'retro', '4k', '3d', 'emuelec', '128g', '128gb', '50000 games', 'dual controller', '2.4g wireless', 'wireless gamepad', 'hd output', 'plug and play', 'classic console', 'gaming', 'emulator',
    ],
  },
  'prod-195': {
    arName: 'جهاز ألعاب التلفاز الكلاسيكي M66 128G مع ذراعي تحكم و30+ محاكي',
    enName: '128G M66 TV Game Console 4K HD Retro Gaming Stick with Dual 2.4G Controllers',
    typeAr: 'جهاز ألعاب ريترو للتلفاز · عروض فلاش · أجهزة ألعاب الفيديو · Banggood',
    typeEn: 'Retro TV Game Console · Flash Deal · Computers & Gaming · Banggood',
    isGenericTitle: false,
    keywords: [
      'بانجود', 'بانقود', 'فلاش', 'عروض فلاش', 'جهاز ألعاب', 'ألعاب تلفاز', 'كلاسيكي', 'ريتروا', 'ذراعي تحكم', 'يد تحكم', 'مانيط', '128 جيجا', 'كونسول', 'محاكي', 'بي اس بي', 'لينكس',
      'banggood', 'flash deal', 'flash deals', 'm66', 'game console', 'gaming stick', 'tv game', 'retro', '4k', 'hd', 'linux', 'psp', '30+ emulators', '128g', '128gb', 'dual wireless', '2.4g controller', 'plug and play', 'home entertainment', 'gaming',
    ],
  },
  'prod-196': {
    arName: 'جهاز ألعاب التلفاز الكلاسيكي G66 128G بدقة 4K مع ذراعي تحكم و35,000 لعبة',
    enName: '128G G66 TV Game Console Quad-core 4K 3D 35000+ Games Retro Console',
    typeAr: 'جهاز ألعاب ريترو للتلفاز · عروض فلاش · أجهزة ألعاب الفيديو · Banggood',
    typeEn: 'Retro TV Game Console · Flash Deal · Computers & Gaming · Banggood',
    isGenericTitle: false,
    keywords: [
      'بانجود', 'بانقود', 'فلاش', 'عروض فلاش', 'جهاز ألعاب', 'ألعاب تلفاز', 'كلاسيكي', 'ريتروا', 'ذراعي تحكم', 'يد تحكم', 'مانيط', '128 جيجا', '35000 لعبة', 'كونسول', 'رباعي النواة',
      'banggood', 'flash deal', 'flash deals', 'g66', 'tv game console', 'retro gaming console', 'quad-core', '4k', '3d', '128g', '128gb', '35000+ games', 'open-source', 'dual wireless controllers', 'gaming',
    ],
  },
  'prod-197': {
    arName: 'وحدة تحكم ألعاب لاسلكية CX-268 بشاشة تفاعلية ذكية وعصي Hall Effect',
    enName: 'CX-268 Wireless Gaming Controller with Smart Interactive Display & Hall Triggers',
    typeAr: 'ذراع تحكم ألعاب لاسلكية · إلكترونيات وملحقات تقنية · Banggood',
    typeEn: 'Wireless Gaming Controller · Tech & Gadgets · Banggood',
    isGenericTitle: false,
    keywords: [
      'بانجود', 'بانقود', 'ذراع تحكم', 'يد تحكم', 'وحدة تحكم', 'مانيط', 'جويستيك', 'شاشة ذكية', 'تفاعلية', 'هال افيكت', 'توربو', 'أزرار خلفية', 'بلايستيشن 4', 'سويتش', 'كمبيوتر', 'اندرويد', 'ايفون',
      'banggood', 'cx-268', 'cx268', 'wireless controller', 'gaming controller', 'gamepad', 'smart display', 'interactive display', 'hall joystick', 'hall trigger', 'hall effect', 'rgb', 'turbo', 'programmable back buttons', '1000mah', 'ps4', 'switch', 'pc', 'android', 'ios',
    ],
  },
  'prod-198': {
    arName: 'جهاز ألعاب التلفاز الكلاسيكي M8 Pro 128G مع ذراعي تحكم و40,000 لعبة',
    enName: '128G M8 Pro 4K HD TV Game Console with Dual 2.4G Wireless Controllers',
    typeAr: 'جهاز ألعاب ريترو للتلفاز · عروض فلاش · أجهزة ألعاب الفيديو · Banggood',
    typeEn: 'Retro TV Game Console · Flash Deal · Computers & Gaming · Banggood',
    isGenericTitle: false,
    keywords: [
      'بانجود', 'بانقود', 'فلاش', 'عروض فلاش', 'جهاز ألعاب', 'ألعاب تلفاز', 'كلاسيكي', 'ريتروا', 'أركيد', 'ذراعي تحكم', 'يد تحكم', 'مانيط', '128 جيجا', '40000 لعبة', 'كونسول', 'لينكس',
      'banggood', 'flash deal', 'flash deals', 'm8 pro', 'game stick', 'tv game console', 'arcade system', 'retro games', '4k', 'hd', 'linux', 'open source', '128g', '128gb', '40000+ games', 'dual controllers', '2.4g wireless', 'plug and play', 'gaming',
    ],
  },
  'prod-199': {
    arName: 'محطة شحن مكتبية Blitzwolf BW-S31 بقوة 240W GaN مع 6 منافذ وشاشة رقمية',
    enName: 'Blitzwolf BW-S31 240W 6-Port GaN USB PD Desktop Fast Charging Station',
    typeAr: 'شاحن ومحطة شحن سريع · هواتف وملحقاتها · عروض فلاش · Banggood',
    typeEn: 'GaN Fast Desktop Charger · Mobile Phones & Accessories · Flash Deal · Banggood',
    isGenericTitle: false,
    keywords: [
      'بانجود', 'بانقود', 'فلاش', 'عروض فلاش', 'شاحن', 'شاحن سريع', 'محطة شحن', 'شاحن مكتبي', 'ايفون', 'ماك بوك', 'ساعة ابل', 'ايربودز', 'تايب سي', 'شاشة رقمية', 'هواتف', 'ملحقات',
      'banggood', 'flash deal', 'blitzwolf', 'bw-s31', 'bws31', 'gan', '240w', '6 port', 'usb pd', 'usb-c', 'usb-a', 'qc', 'fast charger', 'charging station', 'digital display', 'iphone 16', 'iphone 15', 'macbook pro', 'airpods', 'apple watch', 'mobile accessories',
    ],
  },
  'prod-200': {
    arName: 'محطة شحن مكتبية BlitzWolf BW-S33 بقوة 420W GaN مع 8 منافذ وشاشة رقمية',
    enName: 'BlitzWolf BW-S33 420W 8-Port GaN USB PD Desktop Fast Charging Station',
    typeAr: 'شاحن ومحطة شحن سريع · هواتف وملحقاتها · عروض فلاش · Banggood',
    typeEn: 'GaN Fast Desktop Charger · Mobile Phones & Accessories · Flash Deal · Banggood',
    isGenericTitle: false,
    keywords: [
      'بانجود', 'بانقود', 'فلاش', 'عروض فلاش', 'كوبون', 'شاحن', 'شاحن سريع', 'محطة شحن', 'شاحن مكتبي', 'ايفون', 'ماك بوك', 'لابتوب', 'تايب سي', 'شاشة رقمية', 'هواتف', 'ملحقات',
      'banggood', 'flash deal', 'bg0e4721', 'blitzwolf', 'bw-s33', 'bws33', 'gan', '420w', '8 port', 'usb pd', 'usb-c', 'usb-a', '140w', '100w', '60w', 'qc', 'fast charger', 'charging station', 'digital display', 'mobile accessories',
    ],
  },
  'prod-201': {
    arName: 'مكعب شحن ومقبس جداري BlitzWolf BW-EC2 8 في 1 بقدرة 4000W',
    enName: 'BlitzWolf BW-EC2 8-in-1 Wall Cube Socket EU Plug 4000W with 4 AC + 2 USB-A + 2 USB-C',
    typeAr: 'مكعب شحن ومقبس طاقة · هواتف وملحقاتها · عروض فلاش · Banggood',
    typeEn: 'Wall Cube Power Charger · Mobile Phones & Accessories · Flash Deal · Banggood',
    isGenericTitle: false,
    keywords: [
      'بانجود', 'بانقود', 'فلاش', 'عروض فلاش', 'مقبس', 'موزع كهرباء', 'شاحن جداري', 'مكعب شحن', 'تايب سي', 'سفر', 'منزل', 'هواتف', 'ملحقات',
      'banggood', 'flash deal', 'blitzwolf', 'bw-ec2', 'bwec2', 'wall cube', '8 in 1', 'power outlet extender', 'eu plug', '4000w', '4 ac outlets', 'usb-c', 'usb-a', 'switch', 'travel', 'bedroom', 'mobile accessories',
    ],
  },
  'prod-202': {
    arName: 'محطة شحن مكتبية Bakeey WLX-60E بقوة 210W GaN مع كابلين قابلين للسحب',
    enName: 'Bakeey WLX-60E 210W 6-Port GaN Desktop Charging Station with Dual Stretching Cables',
    typeAr: 'شاحن ومحطة شحن سريع · هواتف وملحقاتها · عروض فلاش · Banggood',
    typeEn: 'GaN Retractable Desktop Charger · Mobile Phones & Accessories · Flash Deal · Banggood',
    isGenericTitle: false,
    keywords: [
      'بانجود', 'بانقود', 'فلاش', 'عروض فلاش', 'باكي', 'شاحن', 'شاحن سريع', 'محطة شحن', 'شاحن مكتبي', 'كابل سحب', 'ايفون 17', 'ايفون 16', 'هواوي', 'اوبو', 'فيفو', 'تايب سي', 'هواتف', 'ملحقات',
      'banggood', 'flash deal', 'bakeey', 'wlx-60e', 'wlx60e', 'gan', '210w', '6 port', 'retractable cable', 'stretching cable', 'dual stretch', 'usb pd', 'usb-c', 'usb-a', 'eu plug', 'iphone 17', 'iphone 16', 'huawei', 'oppo', 'vivo', 'charging station',
    ],
  },
  'prod-203': {
    arName: 'محطة شحن مكتبية نحيفة BlitzWolf BW-S30 بقوة 175W GaN مع 6 منافذ',
    enName: 'BlitzWolf BW-S30 175W 6-Port GaN Slim Desktop Fast Charger with Digital Display',
    typeAr: 'شاحن ومحطة شحن سريع · هواتف وملحقاتها · عروض فلاش · Banggood',
    typeEn: 'GaN Slim Desktop Charger · Mobile Phones & Accessories · Flash Deal · Banggood',
    isGenericTitle: false,
    keywords: [
      'بانجود', 'بانقود', 'فلاش', 'عروض فلاش', 'كوبون', 'شاحن', 'شاحن سريع', 'محطة شحن', 'شاحن مكتبي', 'لابتوب', 'تايب سي', 'شاشة رقمية', 'هواتف', 'ملحقات',
      'banggood', 'flash deal', 'bg0c3ed8', 'blitzwolf', 'bw-s30', 'bws30', 'gan', '175w', '6 port', 'usb pd', 'usb-c', 'usb-a', '100w', '60w', '20w', 'fast charger', 'desktop charger', 'digital display', 'mobile accessories',
    ],
  },
  'prod-204': {
    arName: 'مسدس تدليك العضلات الكهربائي المحمول مع 4 رؤوس ومنفذ USB-C',
    enName: 'Portable Deep-Tissue Electric Massage Gun with 4 Heads & USB-C',
    typeAr: 'جهاز تدليك ومساج للعضلات · إلكترونيات وملحقات تقنية · Temu',
    typeEn: 'Portable Muscle Massage Gun · Tech & Gadgets · Temu',
    isGenericTitle: false,
    keywords: [
      'تيمو', 'مسدس تدليك', 'مساج', 'جهاز تدليك', 'تدليك عضلات', 'استشفاء عضلي', 'رقبة', 'ظهر', 'رياضة', 'أجهزة كهربائية', 'تايب سي', 'إلكترونيات',
      'temu', 'massage gun', 'fascia gun', 'muscle massager', 'deep tissue', 'percussion massager', '4 heads', 'usb-c', 'led', 'fitness', 'recovery', 'neck', 'back', 'electronics', 'gadgets',
    ],
  },
  'prod-205': {
    arName: 'سماعة رأس للألعاب خفيفة الوزن 274غ بإضاءة RGB وميكروفون عازل للضوضاء',
    enName: 'Ultra-Lightweight 274g White RGB Gaming Headset with 50mm Drivers & Mic',
    typeAr: 'سماعة رأس للألعاب · إلكترونيات وملحقات تقنية · Temu',
    typeEn: 'RGB Over-Ear Gaming Headset · Tech & Gadgets · Temu',
    isGenericTitle: false,
    keywords: [
      'تيمو', 'سماعة', 'سماعات', 'سماعة رأس', 'سماعة قيمنق', 'ألعاب', 'ميكروفون', 'عزل ضوضاء', 'بلايستيشن', 'اكس بوكس', 'سويتش', 'كمبيوتر', 'بيضاء',
      'temu', 'gaming headset', 'headphones', 'headset', 'rgb', '274g', 'lightweight', '50mm drivers', 'noise canceling mic', 'memory foam', 'pc', 'ps4', 'ps5', 'xbox', 'switch', 'white headset', 'gaming',
    ],
  },
  'prod-206': {
    arName: 'طقم ألعاب HXSJ لوحة مفاتيح بيد واحدة 35 مفتاحاً مع ماوس مثقب RGB',
    enName: 'HXSJ 2-in-1 35-Key One-Handed RGB Gaming Keypad & Honeycomb Mouse Combo',
    typeAr: 'طقم لوحة مفاتيح وماوس للألعاب · إلكترونيات وملحقات تقنية · Temu',
    typeEn: 'RGB One-Handed Keypad & Mouse Combo · Tech & Gadgets · Temu',
    isGenericTitle: false,
    keywords: [
      'تيمو', 'كيبورد', 'لوحة مفاتيح', 'يد واحدة', 'ماوس', 'فأرة', 'ماوس ألعاب', 'طقم ألعاب', 'قيمنق', 'مثقب', 'كمبيوتر', 'بلايستيشن', 'موبايل',
      'temu', 'hxsj', 'gaming combo', 'one handed keyboard', '35 key', 'keypad', 'wrist rest', 'honeycomb mouse', 'gaming mouse', 'rgb', 'wired', 'pc', 'fps', 'gaming',
    ],
  },
  'prod-207': {
    arName: 'حزمة ألعاب T-WOLF TF880 5 في 1 كيبورد وماوس وسماعة ومكبرا صوت ووسادة',
    enName: 'T-WOLF TF880 5-in-1 RGB Gaming Keyboard Mouse Headset Speakers & Pad Kit',
    typeAr: 'حزمة ألعاب متكاملة 5 في 1 · إلكترونيات وملحقات تقنية · Temu',
    typeEn: '5-in-1 RGB PC Gaming Bundle · Tech & Gadgets · Temu',
    isGenericTitle: false,
    keywords: [
      'تيمو', 'كيبورد', 'لوحة مفاتيح', 'ماوس', 'فأرة', 'سماعة', 'سماعات', 'مكبر صوت', 'سبيكر', 'باف', 'باد ماوس', 'وسادة ماوس', 'طقم ألعاب', 'حزمة ألعاب', 'قيمنق', 'كمبيوتر',
      'temu', 't-wolf', 'twolf', 'tf880', '5 in 1', 'game combination', 'gaming bundle', 'rgb keyboard', 'gaming mouse', 'headphones', 'headset', 'speakers', 'mouse pad', 'mouse mat', 'pc gaming', 'combo',
    ],
  },
  'prod-208': {
    arName: 'عجلة قيادة ألعاب السباقات QEOME مع ناقل حركة مدمج',
    enName: 'QEOME Racing Game Steering Wheel with Built-In Gear Shifter',
    typeAr: 'عجلة قيادة لألعاب السباق · إلكترونيات وملحقات تقنية · Temu',
    typeEn: 'Sim Racing Steering Wheel · Tech & Gadgets · Temu',
    isGenericTitle: false,
    keywords: [
      'تيمو', 'عجلة قيادة', 'مقود', 'فولون', 'ألعاب سيارات', 'سباق', 'قيمنق', 'ناقل حركة', 'فيتاس', 'محاكي قيادة', 'كمبيوتر', 'بلايستيشن',
      'temu', 'qeome', 'steering wheel', 'racing wheel', 'game steering wheel', 'gear shifter', 'sim racing', 'driving simulator', 'gaming', 'pc', 'controller',
    ],
  },
  'prod-209': {
    arName: 'لعبة Beast of Reincarnation لجهاز PS5 نسخة الأقراص',
    enName: 'Beast of Reincarnation PS5 PlayStation 5 Physical Game',
    typeAr: 'لعبة فيديو وأقراص · ألعاب PS5 · Temu',
    typeEn: 'PlayStation 5 Video Game · PS5 Games · Temu',
    isGenericTitle: false,
    keywords: [
      'تيمو', 'لعبة', 'ألعاب', 'قرص', 'سيدي', 'بلايستيشن 5', 'بي اس 5', 'اكشن', 'مغامرة', 'جيم فريك',
      'temu', 'ps5', 'playstation 5', 'beast of reincarnation', 'game freak', 'fictions', 'happinet', 'cero', 'disc', 'physical edition', 'action rpg', 'video game',
    ],
  },
  'prod-210': {
    arName: 'لعبة Resonance A Plague Tale Legacy لجهاز PS5 نسخة الأقراص',
    enName: 'Resonance: A Plague Tale Legacy PS5 Physical Boxed Game',
    typeAr: 'لعبة فيديو وأقراص · ألعاب PS5 · Temu',
    typeEn: 'PlayStation 5 Video Game · PS5 Games · Temu',
    isGenericTitle: false,
    keywords: [
      'تيمو', 'لعبة', 'ألعاب', 'قرص', 'سيدي', 'بلايستيشن 5', 'بي اس 5', 'اكشن', 'مغامرة', 'اسوبو', 'فوكس',
      'temu', 'ps5', 'playstation 5', 'resonance', 'a plague tale legacy', 'plague tale', 'asobo studio', 'focus entertainment', 'pegi 16', 'disc', 'physical edition', 'adventure', 'video game',
    ],
  },
  'prod-211': {
    arName: 'لعبة Crimson Desert لجهاز PS5 نسخة الأقراص',
    enName: 'Crimson Desert PS5 PlayStation 5 Physical Boxed Game',
    typeAr: 'لعبة فيديو وأقراص · ألعاب PS5 · Temu',
    typeEn: 'PlayStation 5 Video Game · PS5 Games · Temu',
    isGenericTitle: false,
    keywords: [
      'تيمو', 'لعبة', 'ألعاب', 'قرص', 'سيدي', 'بلايستيشن 5', 'بي اس 5', 'اكشن', 'عالم مفتوح', 'بيرل أبيس',
      'temu', 'ps5', 'playstation 5', 'crimson desert', 'pearl abyss', 'cero z', 'disc', 'physical edition', 'open world', 'action adventure', 'video game',
    ],
  },
  'prod-212': {
    arName: 'نظارة الواقع الافتراضي ثلاثية الأبعاد VR Headset للهواتف',
    enName: '3D Virtual Reality VR Headset Glasses with Adjustable Strap & Soft Cushion',
    typeAr: 'نظارة واقع افتراضي 3D VR · إلكترونيات وملحقات تقنية · Temu',
    typeEn: '3D VR Headset Glasses · Tech & Gadgets · Temu',
    isGenericTitle: false,
    keywords: [
      'تيمو', 'نظارة', 'واقع افتراضي', 'في ار', 'ثلاثية الأبعاد', 'ألعاب', 'أفلام', 'هاتف', 'موبايل', 'إلكترونيات',
      'temu', 'vr', 'virtual reality', 'vr headset', 'vr glasses', '3d', 'immersive', 'adjustable strap', 'soft cushion', 'smartphone', 'gaming', 'movies', 'gadgets',
    ],
  },
  'prod-213': {
    arName: 'تيشيرت بولو رجالي أسود بياقة مخططة وشعار حصان مطرز',
    enName: "Men's Black Breathable Polo Shirt with White-Trimmed Collar & Horse Emblem",
    typeAr: 'تيشيرت بولو رجالي صيفي · ملابس وتيشيرتات · Temu',
    typeEn: "Men's Polo Shirt · T-Shirts Hub · Temu",
    isGenericTitle: false,
    keywords: [
      'تيمو', 'تيشيرت', 'قميص', 'بولو', 'رجالي', 'أسود', 'صيفي', 'كاجوال', 'رياضي', 'ياقة', 'حصان', 'ملابس',
      'temu', 'polo', 'polo shirt', 'mens polo', 't-shirt', 'shirt', 'black', 'short sleeve', 'breathable', 'collar', 'horse', 'casual', 'summer', 'apparel',
    ],
  },
  'prod-214': {
    arName: 'ساعة يد رجالية رياضية كوارتز AURIONN D2 B237 بمينا أزرق وسوار سيليكون',
    enName: "AURIONN D2 B237 Men's Sport Quartz Watch with Blue Dial & Silicone Strap",
    typeAr: 'ساعة يد رجالية رياضية كوارتز · القسم المميز · Temu',
    typeEn: "Men's Sport Quartz Watch · Touch of Style · Temu",
    isGenericTitle: false,
    keywords: [
      'تيمو', 'ساعة', 'ساعة يد', 'ساعة رجالية', 'كوارتز', 'ساعة رياضية', 'أزرق', 'سيليكون', 'أوريون', 'إكسسوارات',
      'temu', 'aurionn', 'd2 b237', 'watch', 'wristwatch', 'mens watch', 'sport watch', 'quartz', 'blue dial', 'silicone strap', 'chronograph look', 'lifestyle',
    ],
  },
  'prod-215': {
    arName: 'يد تحكم ألعاب سلكية GameSir Tegenaria Lite بتصميم متماثل',
    enName: 'GameSir Tegenaria Lite Wired Symmetric Game Controller',
    typeAr: 'وحدة تحكم ألعاب سلكية · إلكترونيات وملحقات ألعاب · Temu',
    typeEn: 'Wired Game Controller · Tech & Gadgets · Temu',
    isGenericTitle: false,
    keywords: [
      'تيمو', 'يد تحكم', 'ذراع تحكم', 'مانيط', 'وحدة تحكم', 'ألعاب', 'جيم باد', 'جيم سير', 'سلكية', 'كمبيوتر', 'بي سي',
      'temu', 'gamesir', 'tegenaria lite', 'controller', 'gamepad', 'wired controller', 'symmetric', 'joystick', 'pc gaming', 'retro grey', 'electronics',
    ],
  },
  'prod-216': {
    arName: 'طقم ملابس رجالي قطعتين ستريت وير أبيض بطبعة غوثيك Y2K',
    enName: "Men's 2-Piece White Gothic Y2K Streetwear Graphic Tee & Sweatpants Set",
    typeAr: 'طقم ملابس قطعتين رجالي · تيشيرت وسروال رياضي · Temu',
    typeEn: "Men's 2-Piece Streetwear Set · T-Shirts Hub · Temu",
    isGenericTitle: false,
    keywords: [
      'تيمو', 'طقم', 'طقم ملابس', 'قطعتين', 'تيشيرت', 'سروال', 'سروال رياضي', 'أبيض', 'ستريت وير', 'غوثيك', 'رجالي', 'شبابي',
      'temu', 'outfit', '2 piece set', 'tracksuit', 't-shirt', 'sweatpants', 'streetwear', 'y2k', 'gothic', 'white', 'mens apparel', 'graphic tee',
    ],
  },
  'prod-217': {
    arName: 'كيبورد ميكانيكي للألعاب 65% سلكي (68 مفتاحاً · مفاتيح Blue Switch)',
    enName: '65% Compact 68-Key Wired Mechanical Gaming Keyboard with Blue Switches & Great Wave Art',
    typeAr: 'لوحة مفاتيح ميكانيكية للألعاب · إلكترونيات وملحقات تقنية · Temu',
    typeEn: '65% Mechanical Gaming Keyboard · Tech & Gadgets · Temu',
    isGenericTitle: false,
    keywords: [
      'تيمو', 'كيبورد', 'لوحة مفاتيح', 'ميكانيكي', 'ألعاب', 'جيمنج', 'سلكي', 'بلو سويتش', '68 مفتاح', 'كمبيوتر', 'بي سي',
      'temu', 'keyboard', 'mechanical keyboard', '65%', '68 key', 'blue switch', 'wired', 'usb-c', 'backlit', 'ice blue led', 'japanese wave', 'gaming keyboard', 'pc accessories',
    ],
  },
  'prod-218': {
    arName: 'تيشيرت رجالي أرجواني وأسود بأكمام طويلة مدمجة وطبعة نجمة',
    enName: "Men's Purple & Black Fake 2-Piece Long-Sleeve Streetwear Tee with Star Graphic",
    typeAr: 'تيشيرت ستريت وير أكمام طويلة · ملابس وتيشيرتات · Temu',
    typeEn: "Men's Long-Sleeve Streetwear Tee · T-Shirts Hub · Temu",
    isGenericTitle: false,
    keywords: [
      'تيمو', 'تيشيرت', 'قميص', 'أكمام طويلة', 'أرجواني', 'بنفسجي', 'أسود', 'ستريت وير', 'نجمة', 'رجالي', 'شبابي', 'كاجوال',
      'temu', 't-shirt', 'tee', 'long sleeve', 'fake two piece', 'layered', 'purple', 'black', 'star graphic', 'wisdom', 'streetwear', 'y2k', 'mens apparel',
    ],
  },
  'prod-219': {
    arName: 'كنزة صوفية رجالية محبوكة بياقة بولو وسحاب نصفي (ستايل أولد ماني)',
    enName: "Men's Cream Cable-Knit Half-Zip Polo Collar Sweater",
    typeAr: 'كنزة شتوية محبوكة رجالية · ملابس وتيشيرتات · Temu',
    typeEn: "Men's Cable-Knit Sweater · T-Shirts Hub · Temu",
    isGenericTitle: false,
    keywords: [
      'تيمو', 'كنزة', 'سويتر', 'تريكو', 'صوف', 'بلوفر', 'ياقة', 'سحاب نصفي', 'أولد ماني', 'كريمي', 'أبيض', 'شتوي', 'رجالي',
      'temu', 'sweater', 'pullover', 'knitwear', 'cable knit', 'half zip', 'quarter zip', 'polo collar', 'old money', 'cream', 'mens knit', 'winter apparel',
    ],
  },
  'prod-220': {
    arName: 'هودي جيمنج GTA VI وردي باستيل بطبعة الصدر والأكمام',
    enName: 'GTA VI Grand Theft Auto 6 Pastel Pink Pullover Gaming Hoodie',
    typeAr: 'هودي جيمنج شتوي · ملابس وهوديات · Temu',
    typeEn: 'Gaming Pullover Hoodie · T-Shirts Hub · Temu',
    isGenericTitle: false,
    keywords: [
      'تيمو', 'هودي', 'سويت شيرت', 'جي تي اي', 'قراند', 'gta 6', 'gta vi', 'وردي', 'ألعاب', 'جيمنج', 'شتوي', 'كاجوال', 'ملابس',
      'temu', 'hoodie', 'pullover', 'sweatshirt', 'gta', 'gta 6', 'gta vi', 'grand theft auto', 'pink', 'pastel pink', 'gaming hoodie', 'vice city', 'apparel',
    ],
  },
  'prod-221': {
    arName: 'قميص رجالي أبيض بأكمام طويلة بتصميم غير متماثل مع ربطة عنق سوداء',
    enName: "Men's White Long-Sleeve Designer Dress Shirt with Black Necktie",
    typeAr: 'قميص رجالي رسمي وعصري · ملابس وقمصان · Temu',
    typeEn: "Men's Designer Dress Shirt · T-Shirts Hub · Temu",
    isGenericTitle: false,
    keywords: [
      'تيمو', 'قميص', 'قميص رجالي', 'أبيض', 'أكمام طويلة', 'ربطة عنق', 'كرافات', 'رسمي', 'سهرة', 'كلاسيكي', 'ملابس',
      'temu', 'shirt', 'dress shirt', 'white shirt', 'long sleeve', 'necktie', 'tie', 'asymmetric', 'designer', 'mens fashion', 'formal', 'smart casual', 'apparel',
    ],
  },
  'prod-222': {
    arName: 'ماوس ألعاب سلكي RGB بتصميم ميكا معدني 3200 DPI',
    enName: 'Wired RGB Mecha FPS Gaming Mouse 3200 DPI',
    typeAr: 'ماوس ألعاب سلكي RGB · إلكترونيات وملحقات كمبيوتر · Temu',
    typeEn: 'Wired RGB Gaming Mouse · Tech & Gadgets · Temu',
    isGenericTitle: false,
    keywords: [
      'تيمو', 'ماوس', 'فأرة', 'ألعاب', 'جيمنج', 'سلكي', 'إضاءة rgb', 'كمبيوتر', 'لابتوب', 'بي سي', 'dpi',
      'temu', 'mouse', 'gaming mouse', 'wired mouse', 'rgb', 'mecha', 'fps', '3200 dpi', 'usb', 'braided cable', 'pc gaming', 'electronics',
    ],
  },
  'prod-223': {
    arName: 'موزع منافذ USB-C متعدد 11 في 1 من الألومنيوم (HDMI 4K وRJ45)',
    enName: '11-in-1 Aluminum USB-C Multiport Hub Docking Station 4K HDMI VGA RJ45',
    typeAr: 'محول وموزع منافذ USB-C · إلكترونيات وملحقات لابتوب · Temu',
    typeEn: '11-in-1 USB-C Hub Adapter · Tech & Gadgets · Temu',
    isGenericTitle: false,
    keywords: [
      'تيمو', 'موزع', 'محول', 'هاب', 'usb-c', 'تايب سي', 'hdmi', '4k', 'vga', 'إيثرنت', 'قارئ كروت', 'لابتوب', 'ماك بوك',
      'temu', 'usb-c hub', '11 in 1', 'docking station', 'adapter', 'hdmi 4k', 'vga', 'ethernet', 'rj45', 'sd card reader', 'usb 3.0', 'pd charging', 'laptop accessories',
    ],
  },
  'prod-224': {
    arName: 'تابلت Android 16 شاشة 10 بوصة (26GB RAM + 128GB) مع كيبورد وماوس وحافظة',
    enName: '10-Inch Android 16 2-in-1 Tablet Bundle (26GB RAM / 128GB + Keyboard & Mouse)',
    typeAr: 'جهاز لوحي (تابلت 2 في 1) · إلكترونيات وأجهزة ذكية · Temu',
    typeEn: '10-Inch Android 16 Tablet Bundle · Tech & Gadgets · Temu',
    isGenericTitle: false,
    keywords: [
      'تيمو', 'تابلت', 'جهاز لوحي', 'أندرويد 16', '10 بوصة', '26 جيجا رام', '128 جيجا', 'كيبورد', 'ماوس', 'قلم', 'حافظة', 'دراسة',
      'temu', 'tablet', 'android 16', '10 inch', '26gb ram', '128gb', '2 in 1 tablet', 'keyboard', 'mouse', 'stylus', 'case', 'electronics',
    ],
  },
  'prod-225': {
    arName: 'عجلة قيادة ألعاب السباقات RGB مع ناقل سرعات يدوي ودواستين',
    enName: 'RGB Racing Steering Wheel Set with 6-Speed Shifter & Dual Pedals',
    typeAr: 'عجلة قيادة لألعاب السباقات والمحاكاة · إلكترونيات وألعاب · Temu',
    typeEn: 'Sim Racing Steering Wheel & Pedals Set · Tech & Gadgets · Temu',
    isGenericTitle: false,
    keywords: [
      'تيمو', 'عجلة قيادة', 'دركسيون', 'مقود ألعاب', 'سباقات', 'دواسات', 'ناقل حركة', 'قير', 'محاكاة', 'ألعاب سيارات',
      'temu', 'racing wheel', 'steering wheel', 'sim racing', 'gear shifter', 'pedals', 'gaming wheel', 'rgb', 'paddle shifters',
    ],
  },
  'prod-226': {
    arName: 'نظارة الواقع الافتراضي ثلاثية الأبعاد VRG Pro مع سماعات مدمجة',
    enName: 'VRG Pro 3D VR Headset with Integrated Stereo Headphones',
    typeAr: 'نظارة واقع افتراضي 3D مع سماعات · إلكترونيات وألعاب · Temu',
    typeEn: '3D Virtual Reality Headset with Headphones · Tech & Gadgets · Temu',
    isGenericTitle: false,
    keywords: [
      'تيمو', 'نظارة واقع افتراضي', 'في آر', 'vr', 'vrg', '3d', 'ثلاثية الأبعاد', 'سماعات', 'ألعاب', 'سينما', 'هاتف',
      'temu', 'vr headset', 'virtual reality', 'vrg pro', '3d glasses', 'headphones', 'gaming', 'smartphone vr',
    ],
  },
};

const MULTILINGUAL_SYNONYM_GROUPS: string[][] = [
  [
    'ساعة', 'ساعات', 'ساعة يد', 'ساعة ذكية', 'سمارت واتش', 'ساعة مكتب', 'منبه', 'كرونوغراف', 'اوتوماتيك', 'مونتر',
    'watch', 'watches', 'wristwatch', 'smartwatch', 'smart watch', 'desk clock', 'chronograph', 'quartz', 'olevs', 'genova', 'shaarms', 'rclock', 'daorkow', 'guhuavmi', 'montre', 'montres', 'horloge', 'reloj', 'uhr', 'saat',
  ],
  [
    'طقم', 'اطقم', 'هدية', 'هدايا', 'صندوق هدايا', 'محفظة', 'بزطام', 'سوار', 'اسوار', 'أساور', 'براسلي', 'خاتم', 'خواتم', 'قلادة', 'سلسلة', 'حلق', 'أقراط', 'مجوهرات',
    'gift', 'gift set', 'wallet', 'bracelet', 'bracelets', 'ring', 'necklace', 'pendant', 'earrings', 'jewelry', 'cadeau', 'coffret', 'portefeuille', 'bague', 'collier',
  ],
  [
    'هودي', 'هوديات', 'سويت شيرت', 'كنزة', 'بلوفر', 'كابيش', 'كابيشو', 'جاكيت', 'جكيت', 'سترة', 'فيست', 'معطف', 'قناع', 'بالاكلافا',
    'hoodie', 'hoodies', 'sweatshirt', 'pullover', 'jacket', 'jackets', 'windbreaker', 'coat', 'balaclava', 'outerwear', 'veste', 'blouson', 'chaqueta', 'jacke', 'mont',
  ],
  [
    'قميص', 'قمصان', 'تيشيرت', 'تي شيرت', 'تشرت', 'تشرتات', 'تيشيرتات', 'تشيرتات', 'شوميز', 'اوفرشيرت', 'كوردروي',
    'shirt', 'shirts', 't-shirt', 'tshirt', 't-shirts', 'tshirts', 'overshirt', 'corduroy', 'chemise', 'polo',
  ],
  [
    'سروال', 'سراويل', 'بنطلون', 'بنطال', 'بناطيل', 'جينز', 'دجين', 'باغي', 'جوغر', 'ترينينغ',
    'pants', 'pant', 'trousers', 'jeans', 'sweatpants', 'joggers', 'baggy', 'wide leg', 'pantalon', 'jean', 'jogging', 'hose',
  ],
  [
    'ملابس', 'أزياء', 'ثياب', 'لباس', 'ستريت وير',
    'apparel', 'clothes', 'clothing', 'fashion', 'streetwear', 'vetements', 'mode', 'ropa', 'kleidung', 'giyim',
  ],
  [
    'فرو', 'جاكيت فرو', 'معطف فرو',
    'fur', 'faux fur', 'fur coat', 'fur jacket', 'fourrure',
  ],
  [
    'نسائي', 'نسائية', 'النساء', 'نساء', 'للنساء', 'حريمي', 'بناتي', 'بنات', 'أزياء نسائية', 'ملابس نسائية', 'ملابس النساء',
    'women', 'womens', "women's", "women's fashion", 'womens fashion', 'womens clothing', 'womenswear', 'female', 'ladies', 'femme',
  ],
  [
    'رجالي', 'رجالية', 'الرجال', 'رجال', 'للرجال', 'شبابي', 'شباب', 'أزياء رجالية', 'ملابس رجالية', 'ملابس الرجال',
    'men', 'mens', "men's", "men's fashion", 'mens fashion', 'mens clothing', 'menswear', 'male', 'gentlemen', 'homme',
  ],
  [
    'قفاز', 'قفازات', 'ليغون', 'مقاوم للماء',
    'glove', 'gloves', 'winter gloves', 'touchscreen gloves', 'gants', 'guantes', 'handschuhe', 'eldiven',
  ],
  [
    'سكوتر', 'تروتينيت', 'تروتينييت', 'طروتينيط', 'دراجة كهربائية', 'دراجة',
    'scooter', 'escooter', 'e-scooter', 'electric scooter', 'trottinette', 'patinete',
  ],
  [
    'عطر', 'عطور', 'عطرية', 'عود', 'فانيليا', 'بخور', 'مسك', 'عنبر', 'برفان', 'بارفان',
    'perfume', 'perfumes', 'fragrance', 'fragrances', 'cologne', 'parfum', 'parfums', 'fragancia', 'duft', 'oud', 'edp', 'edt', 'extrait', 'scent',
  ],
  [
    'لوحة مفاتيح', 'مفاتيح', 'كيبورد', 'كلافيي',
    'keyboard', 'keyboards', 'mechanical', 'clavier', 'claviers', 'teclado', 'tastatur', 'klavye',
  ],
  [
    'ماوس', 'فأرة', 'سوري',
    'mouse', 'mice', 'souris', 'raton', 'maus', 'fare',
  ],
  [
    'يد', 'يد تحكم', 'ذراع', 'ذراع تحكم', 'وحدة تحكم', 'قبضة', 'قبضتا', 'تحكم', 'مانيت', 'مانييت', 'جويستيك',
    'controller', 'gamepad', 'joystick', 'joycon', 'joy-con', 'manette', 'manettes', 'mando',
  ],
  [
    'لعبة', 'ألعاب', 'العاب', 'الالعاب', 'قسم الالعاب', 'قيم', 'جيم', 'قرص', 'أقراص', 'اقراص', 'شريط', 'اسطوانة', 'كاسيط', 'كاسيطة', 'ديسك', 'سيدي', 'سي دي', 'بلوراي', 'كارتريدج',
    'game', 'games', 'video game', 'video games', 'disc', 'disk', 'game disc', 'dvd', 'blu-ray', 'bluray', 'cartridge', 'jeu', 'jeux', 'disque', 'cassette', 'juego', 'juegos', 'disco', 'spiel', 'spiele', 'gioco', 'giochi', 'jogo', 'jogos', 'oyun', 'oyunlar', 'spel', 'spellen', 'игра', 'игры', 'диск', '游戏', '光盘', 'ゲーム', 'ディスク', '게임', '디스크', 'खेल', 'بازی',
  ],
  [
    'سبايدرمان', 'سبايدر مان', 'الرجل العنكبوت', 'مايلز موراليس', 'بيتر باركر', 'فينوم', 'فينم', 'كرافن', 'الدكتور اوكتوبوس',
    'spiderman', 'spider-man', 'spider man', 'miles morales', 'peter parker', 'venom', 'kraven', 'green goblin', 'mary jane', 'doc ock', 'hombre arana', 'araignee', 'человек паук', 'スパイダーマン', '스파이더맨', '蜘蛛侠',
  ],
  [
    'فورتنايت', 'فورت نايت', 'جونزي', 'في باكس', 'fortnite', 'jonesy', 'peely', 'vbucks', 'v-bucks', 'フォートナイト', '포트나이트', 'фортнайт', '堡垒之夜',
  ],
  [
    'جراند', 'قراند', 'غراند', 'ڨراند', 'قيتا', 'جيتيا', 'جي تي اي', 'حرامي السيارات', 'روكستار', 'مايكل', 'فرانكلين', 'تريفور', 'لوسيا', 'جيسون', 'سي جي', 'تومي فيرسيتي',
    'gta', 'gta 5', 'gta v', 'gta 6', 'gta vi', 'grand theft auto', 'grand theft auto v', 'grand theft auto vi', 'rockstar', 'trevor', 'michael', 'franklin', 'cj', 'carl johnson', 'lucia', 'jason', 'vice city', 'los santos', 'гта', 'グランドセフトオート', '侠盗猎车手',
  ],
  [
    'فيفا', 'فيفا 27', 'اف سي', 'اف سي 27', 'إف سي 27', 'بيس', 'اي اي سبورتس', 'كرة القدم', 'كورة', 'البالون', 'فوت', 'ميسي', 'رونالدو', 'كريستيانو', 'مبابي', 'كيليان مبابي', 'بيلينجهام', 'فينيسيوس', 'هالاند', 'صلاح', 'نيمار', 'زيدان',
    'fifa', 'fifa 27', 'fc 24', 'fc 25', 'fc 26', 'fc 27', 'fc27', 'ea fc', 'ea fc 27', 'ea sports fc', 'ea sports fc 27', 'efootball', 'pes', 'football', 'soccer', 'futbol', 'futebol', 'fussball', 'calcio', 'messi', 'ronaldo', 'cristiano', 'mbappe', 'kylian mbappe', 'bellingham', 'vinicius', 'haaland', 'salah', 'neymar', 'фифа', 'футбол', 'サッカー', '足球',
  ],
  [
    'كول اوف ديوتي', 'كود', 'نداء الواجب', 'call of duty', 'cod', 'activision', 'кол оф дьюти', 'コールオブデューティ', '使命召唤',
  ],
  [
    'فانغارد', 'فانجارد', 'فانغوارد', 'فانكارد', 'ارثر كينغسلي', 'بولينا بتروفا', 'vanguard', 'arthur kingsley', 'polina petrova', 'lucas riggs', 'wade jackson',
  ],
  [
    'مودرن وارفير', 'وارزون', 'كابتن برايس', 'برايس', 'غوست', 'جوست', 'سوب', 'ماكاروف',
    'modern warfare', 'mw2', 'mw3', 'warzone', 'captain price', 'ghost', 'soap', 'mactavish', 'makarov', 'gaz',
  ],
  [
    'بلاك اوبس', 'بلاك أوبس 7', 'بلاك اوبس 7', 'وودز', 'ميسون', 'ديفيد ميسون', 'أدلر', 'black ops', 'black ops 7', 'bo6', 'bo7', 'frank woods', 'woods', 'david mason', 'mason', 'adler', 'treyarch',
  ],
  [
    'جود اوف وار', 'قود اوف وار', 'إله الحرب', 'اله الحرب', 'راجناروك', 'كراتوس', 'كريتوس', 'اتريوس', 'أتريوس', 'فريا', 'اودين', 'ثور', 'ميمير', 'بالدور', 'الراجل القرع', 'لعبة الفاس',
    'god of war', 'ragnarok', 'kratos', 'atreus', 'freya', 'odin', 'thor', 'mimir', 'baldur', 'spartan', 'dieu de la guerre', 'dios de la guerra', 'кратос', 'ゴッドオブウォー', '战神',
  ],
  [
    'ريد ديد', 'ريد ديد ريدمبشن', 'الفداء الاحمر', 'ارثر مورغان', 'آرثر مورغان', 'جون مارستون', 'داتش', 'سادي ادلر', 'مايكا', 'كاوبوي', 'رعاة البقر',
    'red dead', 'red dead redemption', 'rdr', 'rdr2', 'arthur morgan', 'john marston', 'dutch', 'sadie adler', 'micah', 'cowboy', 'ред дед', 'レッドデッド', '荒野大镖客',
  ],
  [
    'إيلدن رينج', 'ايلدن رينق', 'ايلدن رينج', 'إلدن رينغ', 'الدن رينغ', 'خاتم ايلدن', 'مالينيا', 'رادان', 'راني', 'ميلينا', 'غودفري',
    'elden ring', 'shadow of the erdtree', 'fromsoftware', 'bandai namco', 'malenia', 'radahn', 'ranni', 'melina', 'godfrey', 'tarnished', 'элден ринг', 'エルデンリング', '艾尔登法环',
  ],
  [
    'هوغورتس', 'هوجورتس', 'تراث هوغورتس', 'هاري بوتر', 'فولدمورت', 'دمبلدور', 'هيرمايوني',
    'hogwarts', 'hogwarts legacy', 'harry potter', 'voldemort', 'dumbledore', 'hermione', 'ron weasley', 'professor fig', 'хогвартс', 'ホグワーツ', '霍格沃茨',
  ],
  [
    'اساسنز كريد', 'أساسنز كريد', 'عقيدة القتلة', 'الحشاشين', 'ميراج', 'السراب', 'إيزيو', 'ايزيو', 'ألتير', 'الطائر', 'باسم', 'بايك', 'إيفور', 'ناوي', 'ياسوكي', 'كاساندرا',
    'assassins creed', 'assassin creed', 'mirage', 'valhalla', 'odyssey', 'origins', 'ubisoft', 'ezio', 'altair', 'basim', 'bayek', 'eivor', 'naoe', 'yasuke', 'kassandra', 'ассасин', 'アサシンクリード', '刺客信条',
  ],
  [
    'ريزدنت ايفل', 'ريزدنت إيفل', 'الشر المقيم', 'ليون كينيدي', 'ليون', 'ايدا وونغ', 'كلير ريدفيلد', 'كريس ريدفيلد', 'جيل فالنتين', 'ايثان وينترز', 'ديمتريسكو', 'ويسكر', 'نيميسيس',
    'resident evil', 'biohazard', 'capcom', 'leon kennedy', 'ada wong', 'claire redfield', 'chris redfield', 'jill valentine', 'ethan winters', 'lady dimitrescu', 'wesker', 'nemesis', 'резидент ивел', 'バイオハザード', '生化危机',
  ],
  [
    'مورتال كومبات', 'القتال المميت', 'سكوربيون', 'سب زيرو', 'رايدن', 'ليو كانغ', 'جوني كيج',
    'mortal kombat', 'mk1', 'mk11', 'scorpion', 'sub-zero', 'sub zero', 'raiden', 'liu kang', 'johnny cage', 'kitana', 'мортал комбат', '真人快打',
  ],
  [
    'تيكن', 'جين كازاما', 'كازويا', 'هيهاتشي', 'tekken', 'tekken 8', 'jin kazama', 'kazuya', 'heihachi', 'теккен', '鉄拳',
  ],
  [
    'ستريت فايتر', 'ريو', 'تشون لي', 'street fighter', 'ryu', 'chun-li',
  ],
  [
    'مصارعة', 'مصارعه', 'مصارعة حرة', 'دبليو دبليو اي', 'جون سينا', 'رومان رينز', 'كودي رودز', 'أندرتيكر', 'ذا روك', 'wwe', 'wwe 2k', 'wwe 2k23', '2k23', 'wrestling', 'roman reigns', 'john cena', 'cody rhodes', 'undertaker', 'the rock',
  ],
  [
    'ذا لاست اوف اس', 'ذا لاست اوف اس 2', 'لاست اوف اس', 'لاست اوف اس 2', 'اخرنا', 'آخرنا', 'جول', 'جويل', 'ايلي', 'إيلي', 'ابي', 'آبي', 'نوتي دوغ',
    'the last of us', 'the last of us 2', 'the last of us part 2', 'the last of us part ii', 'last of us', 'tlou', 'tlou2', 'tlou 2', 'joel', 'ellie', 'abby', 'dina', 'naughty dog', 'одни из нас', 'ラストオブアス', '最后生还者',
  ],
  [
    'انشارتد', 'أنشارتد', 'ناثان دريك', 'سولي', 'uncharted', 'nathan drake', 'sully',
  ],
  [
    'تومب رايدر', 'توم رايدر', 'لارا كروفت', 'رايز اوف ذا تومب رايدر', 'صعود تومب رايدر',
    'tomb raider', 'rise of the tomb raider', '20 year celebration', 'lara croft', 'crystal dynamics', 'square enix', 'лара крофт', 'トゥームレイダー', '古墓丽影',
  ],
  [
    'شبح يوتيه', 'شبح يوتي', 'غوست اوف يوتيه', 'جوست اوف يوتيه', 'أتسو', 'اتسو', 'ghost of yotei', 'yotei', 'atsu',
  ],
  [
    'شبح تسوشيما', 'شبح سوشيما', 'غوست اوف تسوشيما', 'جوست اوف تسوشيما', 'جين ساكاي', 'تسوشيما', 'ghost of tsushima', "director's cut", 'tsushima', 'jin sakai', 'lord shimura', 'khotun khan', 'iki island', 'призрак цусимы', '对马岛之魂',
  ],
  [
    'أونيموشا', 'اونيموشا', 'أونيموشا طريق السيف', 'طريق السيف', 'مياموتو موساشي', 'موساشي', 'onimusha', 'onimusha way of the sword', 'way of the sword', 'miyamoto musashi', 'musashi', '鬼武者',
  ],
  [
    'فورزا', 'فورزا هورايزن', 'forza', 'forza horizon', 'forza horizon 5', 'форза',
  ],
  [
    'غران توريزمو', 'جران توريزمو', 'gran turismo', 'gt7', 'grand turismo', 'グランツーリスモ',
  ],
  [
    'نيد فور سبيد', 'need for speed', 'nfs',
  ],
  [
    'ماينكرافت', 'ماين كرافت', 'مانكرافت', 'ستيف', 'أليكس', 'اليكس', 'كريبر', 'minecraft', 'mojang', 'steve', 'alex', 'creeper', 'майнкрафт', 'マインクラフト', '我的世界',
  ],
  [
    'سايبربانك', 'جوني سيلفرهاند', 'كيانو ريفز', 'بانام', 'جودي', 'cyberpunk', 'cyberpunk 2077', 'johnny silverhand', 'keanu reeves', 'panam', 'judy', 'киберпанк',
  ],
  [
    'ذا ويتشر', 'جيرالت', 'جيرلت', 'ينيفر', 'سيري', 'witcher', 'the witcher', 'geralt', 'yennefer', 'ciri',
  ],
  [
    'ات تيكس تو', 'سبليت فيكشن', 'سبلت فكشن', 'ميو', 'زوي', 'هازيلايت', 'استرو بوت', 'لعبة تعاونية',
    'it takes two', 'astro bot', 'split fiction', 'mio', 'mio hudson', 'zoe', 'zoe foster', 'hazelight', 'ea originals',
  ],
  [
    'هورايزن', 'هورازين', 'هورايزن فوربيدن ويست', 'فوربيدن ويست', 'الغرب المحظور', 'إلوي', 'ألوي', 'الوي', 'horizon forbidden west', 'forbidden west', 'horizon zero dawn', 'aloy', 'guerrilla', '地平线', 'ホライゾン',
  ],
  [
    'بلاك ميث', 'ووكونغ', 'وكونغ', 'وكونج', 'سون ووكونغ', 'ملك القردة', 'لعبة القرد', 'القرد',
    'black myth', 'wukong', 'sun wukong', 'monkey king', 'game science', '黑神话',
  ],
  [
    'ديترويت', 'كونور', 'detroit', 'detroit become human', 'connor', 'kara', 'markus',
  ],
  [
    'باتمان', 'الجوكر', 'هارلي كوين', 'batman', 'arkham', 'joker', 'harley quinn',
  ],
  [
    'نينتندو', 'سويتش', 'ماريو', 'سوبر ماريو', 'لويجي', 'باوزر', 'بيتش', 'nintendo', 'nintendo switch', 'switch', 'mario', 'super mario', 'luigi', 'bowser', 'نينتندو', 'марио', 'マリオ', '任天堂',
  ],
  [
    'زيلدا', 'لينك', 'zelda', 'legend of zelda', 'ganondorf', 'ゼルダ',
  ],
  [
    'بوكيمون', 'بيكاتشو', 'pokemon', 'pikachu',
  ],
  [
    'سونيك', 'شادو', 'تيلز', 'sonic', 'shadow', 'tails',
  ],
  [
    'كراش', 'كراش بانديكوت', 'crash', 'crash bandicoot', 'spyro',
  ],
  [
    'غوكو', 'فيجيتا', 'دراغون بول', 'goku', 'vegeta', 'dragon ball',
  ],
  [
    'ناروتو', 'ساسوكي', 'naruto', 'sasuke',
  ],
  [
    'لوفي', 'زورو', 'ون بيس', 'luffy', 'zoro', 'one piece',
  ],
  [
    'جهاز', 'اجهزة', 'أجهزة', 'كونسول', 'console', 'device', 'hardware',
  ],
  [
    'بلايستيشن 4', 'بلاي ستيشن 4', 'بليستيشن 4', 'بلاي 4', 'سوني 4', 'بي اس 4',
    'playstation 4', 'ps4', 'dualshock 4',
  ],
  [
    'بلايستيشن 5', 'بلاي ستيشن 5', 'بليستيشن 5', 'بلاي 5', 'سوني 5', 'بي اس 5', 'فايف',
    'playstation 5', 'ps5', 'dualsense',
  ],
  [
    'بلايستيشن', 'بلاي ستيشن', 'بليستيشن',
    'playstation', '플레이스테이션', 'プレイステーション', 'плейстейшн',
  ],
  [
    'اكس بوكس', 'إكس بوكس', 'اكسبوكس', 'مايكروسوفت', 'سيريس اكس', 'سيريس اس', 'xbox', 'xbox series x', 'xbox series s', 'xbox one', 'series x', 'series s', 'икс бокс', 'エックスボックス',
  ],
  [
    'حاسوب', 'لابتوب', 'كمبيوتر', 'بيسي', 'تابلت', 'موبايل', 'هاتف', 'جوال', 'تلفون',
    'laptop', 'computer', 'notebook', 'pc', 'ordinateur', 'portatil', 'bilgisayar', 'tablet', 'smartphone', 'phone',
  ],
  [
    'ماك بوك', 'ماكبوك', 'ماك', 'macbook', 'macbook air', 'macbook pro', 'mac',
  ],
  [
    'غطاء', 'حماية', 'كفر', 'حافظة', 'جراب',
    'case', 'cover', 'shell', 'coque', 'housse', 'funda', 'hulle', 'kilif',
  ],
  [
    'تيمو', 'تمو', 'temu',
  ],
  [
    'طابعة', 'طابعات', 'حبر', 'سكانير', 'مكتب', 'أمبريمونت',
    'printer', 'printers', 'ink', 'scanner', 'imprimante', 'imprimantes', 'encre', 'impresora', 'drucker', 'yazici',
  ],
  [
    'كاميرا', 'ويب', 'كام', 'تصوير',
    'webcam', 'camera', 'cam', 'camara', 'kamera', '4k', '2k',
  ],
  [
    'سماعة', 'سماعات', 'سماعة رأس', 'هيدسيت', 'كاسك', 'ميكروفون',
    'headset', 'headphones', 'earphones', 'earbuds', 'tws', 'microphone', 'casque', 'ecouteurs', 'auriculares', 'kopfhorer', 'kulaklik', 'hyperx',
  ],
  [
    'نظارة', 'نظارات', 'نظارة ذكية', 'نظارات ذكية', 'نظارة شمسية',
    'glasses', 'smart glasses', 'ai glasses', 'sunglasses', 'lunettes',
  ],
  [
    'شاحن', 'شواحن', 'شحن', 'شحن لاسلكي', 'حامل شحن',
    'charger', 'charging', 'charging dock', 'qi', 'chargeur', 'cargador', 'ladegerat', 'sarj',
  ],
  [
    'روبوت', 'كلب روبوت', 'oike',
    'robot', 'robot dog', 'robotic', 'robotic pet',
  ],
  [
    'منزل ذكي', 'لوحة تحكم', 'اليكسا', 'زيجبي',
    'smart home', 'alexa', 'tuya', 'zigbee', 'control panel',
  ],
  [
    'أدوات', 'ورشة', 'الورشة', 'نجارة', 'منشار', 'سياج', 'مزلقة', 'سكة', 'قالب', 'راوتر', 'موجه', 'مقياس', 'معايرة', 'خشب',
    'workshop', 'tools', 'tool', 'woodworking', 'saw', 'router', 'fence', 'jig', 'sled', 'gauge', 'calibrator', 'outils', 'atelier', 'scie', 'bois', 'bricolage', 'herramientas', 'taller', 'sierra', 'madera', 'werkzeug', 'werkstatt', 'sage', 'alet', 'enjoywood',
  ],
  [
    'مستورد', 'مستوردة', 'مميز', 'مميزة', 'جديد', 'جديدة', 'عروض', 'خصم', 'تخفيض', 'نون',
    'imported', 'featured', 'latest', 'new', 'deals', 'discount', 'noon', 'offre', 'nouveau', 'import',
  ],
];

const NORMALIZED_SYNONYM_GROUPS: string[][] = MULTILINGUAL_SYNONYM_GROUPS.map(
  (group) => group.map((term) => normalizeSearchText(term)).filter(Boolean),
);

const ARABIC_VARIANTS_CACHE = new Map<string, string[]>();
const TOKEN_SYNONYMS_CACHE = new Map<string, string[]>();

function getArabicTokenVariants(token: string): string[] {
  const cached = ARABIC_VARIANTS_CACHE.get(token);
  if (cached) return cached;

  const variants = new Set<string>([token]);
  if (token.startsWith('ال') && token.length >= 5) {
    variants.add(token.slice(2));
  }
  if (token.startsWith('وال') && token.length >= 6) {
    variants.add(token.slice(3));
  }
  if (token.length >= 4 && token.endsWith('ات')) {
    variants.add(token.slice(0, -2));
    variants.add(`${token.slice(0, -2)}ه`);
  }
  if (token.length >= 4 && token.endsWith('ه')) {
    variants.add(token.slice(0, -1));
  }
  if (token.length >= 4 && token.endsWith('s')) {
    variants.add(token.slice(0, -1));
  }
  const result = token.length === 1 ? [token] : Array.from(variants).filter((v) => v.length >= 2);
  if (ARABIC_VARIANTS_CACHE.size > 4000) ARABIC_VARIANTS_CACHE.clear();
  ARABIC_VARIANTS_CACHE.set(token, result);
  return result;
}

const GENERIC_EXPANSION_STOPWORDS = new Set([
  'game', 'games', 'war', 'of', 'the', 'red', 'black', 'dead', 'last', 'man',
  'pro', 'max', 'edition', 'series', 'star', 'ring', 'zero', 'one', 'two',
  'super', 'dragon', 'ghost', 'horizon', 'play', 'ps4', 'ps5', 'xbox',
  'لعبه', 'لعبة', 'العاب', 'شريط', 'قرص', 'الحرب', 'حرب', 'احمر', 'اسود',
]);

function expandTokenSynonyms(token: string): string[] {
  const cached = TOKEN_SYNONYMS_CACHE.get(token);
  if (cached) return cached;

  if (token.length < 2) {
    return [token];
  }
  const variants = getArabicTokenVariants(token);
  const results = new Set<string>(variants);

  for (const group of NORMALIZED_SYNONYM_GROUPS) {
    const matchesGroup = variants.some((v) =>
      group.some(
        (term) =>
          term === v ||
          (!term.includes(' ') &&
            v.length >= 4 &&
            !GENERIC_EXPANSION_STOPWORDS.has(v) &&
            term.startsWith(v)),
      ),
    );
    if (matchesGroup) {
      for (const term of group) {
        results.add(term);
        if (term.startsWith('ال') && term.length >= 5) {
          results.add(term.slice(2));
        }
      }
    }
  }
  const result = Array.from(results);
  if (TOKEN_SYNONYMS_CACHE.size > 4000) TOKEN_SYNONYMS_CACHE.clear();
  TOKEN_SYNONYMS_CACHE.set(token, result);
  return result;
}

export function getProductTrueIdentity(productId: string): ProductTrueIdentity | undefined {
  return PRODUCT_TRUE_IDENTITY[productId];
}

export interface GameCoverSearchMeta {
  id: string;
  imageUrl: string;
  detectedTitleEn: string;
  detectedTitleAr: string;
  printedText: string;
  characters?: string[];
  dialectAliases?: string[];
  multilingualAliases: string[];
}

const DIALECT_FILLER_TOKENS = new Set([
  'تاع', 'نتاع', 'ديال', 'بتاع', 'متاع', 'حق', 'مال', 'هداك', 'هاديك', 'هذاك', 'هذيك',
  'اللي', 'الي', 'لي', 'اسمو', 'اسمه', 'اسمها', 'معاه', 'معاها', 'فيها', 'فيه',
  'شخصيه', 'شخصية', 'بطل', 'لعبه', 'لعبة', 'اللعبه', 'شريط', 'الشريط', 'كاسيط', 'الكاسيط', 'كاسيطه', 'قرص', 'القرص',
  'اريد', 'ابحث', 'عن', 'وين', 'وينها', 'شكون', 'شكونو', 'بغيت', 'نحوس', 'عايز', 'عاوز', 'كاين', 'عندكم', 'علا', 'على',
  'ta3', 'nta3', 'dyal', 'dial', 'bta3', 'bghit', 'kayen', 'with', 'the', 'of', 'game', 'character', 'personnage', 'jeu', 'pour', 'avec', 'dans', 'sur',
]);

const COMPOUND_SYNONYM_PHRASES = new Set([
  'بلاي ستيشن 4', 'بلاي 4', 'سوني 4', 'بي اس 4',
  'بلاي ستيشن 5', 'بلاي 5', 'سوني 5', 'بي اس 5',
  'بلاي ستيشن', 'اكس بوكس', 'اكس بوكس سيريس',
  'ماك بوك', 'تي شيرت', 'سويت شيرت', 'سمارت واتش',
  'سبايدر مان', 'ماين كرافت', 'ايلدن رينج', 'ايلدن رينق', 'الدن رينغ',
  'ريزدنت ايفل', 'رزدنت ايفل', 'كول اوف ديوتي', 'بلاك اوبس', 'مودرن وارفير',
  'جود اوف وار', 'قود اوف وار', 'ذا لاست اوف اس', 'لاست اوف اس', 'ريد ديد',
  'اساسنز كريد', 'مورتال كومبات', 'ستريت فايتر', 'تومب رايدر', 'بلاك ميث',
  'هاري بوتر', 'grand theft auto', 'god of war', 'elden ring', 'resident evil',
  'call of duty', 'red dead', 'spider man', 'last of us', 'nintendo switch',
]);

function extractSearchContentTokens(normQuery: string): string[] {
  const raw = normQuery.split(/\s+/).filter(Boolean);
  const meaningful = raw.filter((t) => !DIALECT_FILLER_TOKENS.has(t));
  const base = meaningful.length > 0 ? meaningful : raw;
  if (base.length <= 1) return base;

  const merged: string[] = [];
  let i = 0;
  while (i < base.length) {
    if (i + 2 < base.length) {
      const tri = `${base[i]} ${base[i + 1]} ${base[i + 2]}`;
      if (COMPOUND_SYNONYM_PHRASES.has(tri)) {
        merged.push(tri);
        i += 3;
        continue;
      }
    }
    if (i + 1 < base.length) {
      const bi = `${base[i]} ${base[i + 1]}`;
      if (COMPOUND_SYNONYM_PHRASES.has(bi)) {
        merged.push(bi);
        i += 2;
        continue;
      }
    }
    merged.push(base[i]);
    i++;
  }
  return merged;
}

export function buildMainProductSearchFields(
  product: Product,
  translatedCatalog?: Record<string, TranslatedProductCopy>,
  dynamicCoverMeta?: Record<string, GameCoverSearchMeta>,
): {
  titleNorm: string;
  identityNorm: string;
  haystackNorm: string;
} {
  const enCopy = getLocalizedProductFields(product, 'en');
  const translatedCopy = translatedCatalog?.[product.id];
  const arSection = getLocalizedSectionLabel(product.section, 'ar');
  const enSection = getLocalizedSectionLabel(product.section, 'en');
  const identity = PRODUCT_TRUE_IDENTITY[product.id];
  const coverMeta = dynamicCoverMeta?.[product.id];

  const coverText = coverMeta
    ? [
        coverMeta.detectedTitleAr,
        coverMeta.detectedTitleEn,
        coverMeta.printedText,
        ...(coverMeta.characters ?? []),
        ...(coverMeta.dialectAliases ?? []),
        ...coverMeta.multilingualAliases,
      ]
        .filter(Boolean)
        .join(' ')
    : '';

  const identityText = [
    identity
      ? [
          identity.arName,
          identity.enName,
          identity.typeAr,
          identity.typeEn,
          ...identity.keywords,
        ].join(' ')
      : '',
    coverText,
  ]
    .filter(Boolean)
    .join(' ');

  const haystack = [
    product.title,
    enCopy.title,
    translatedCopy?.title ?? '',
    identityText,
    product.categoryLabel,
    enCopy.categoryLabel,
    translatedCopy?.categoryLabel ?? '',
    arSection,
    enSection,
    product.description,
    enCopy.description,
    translatedCopy?.description ?? '',
    product.priceFormatted,
    product.secondaryPrice ?? '',
    formatProductPrimaryPrice(product, 'en'),
  ].join(' ');

  return {
    titleNorm: normalizeSearchText(
      `${product.title} ${enCopy.title} ${translatedCopy?.title ?? ''} ${coverMeta?.detectedTitleEn ?? ''} ${coverMeta?.detectedTitleAr ?? ''}`,
    ),
    identityNorm: normalizeSearchText(identityText),
    haystackNorm: normalizeSearchText(haystack),
  };
}

function isWithinOneEdit(a: string, b: string): boolean {
  const la = a.length;
  const lb = b.length;
  if (Math.abs(la - lb) > 1 || la < 4 || lb < 4) return false;
  if (a === b) return true;
  if (la === lb) {
    let diffs = 0;
    for (let i = 0; i < la; i++) {
      if (a[i] !== b[i]) {
        diffs++;
        if (diffs > 1) {
          if (
            diffs === 2 &&
            i > 0 &&
            a[i] === b[i - 1] &&
            a[i - 1] === b[i]
          ) {
            // Single adjacent transposition
            continue;
          }
          return false;
        }
      }
    }
    return diffs <= 2;
  }
  const shorter = la < lb ? a : b;
  const longer = la < lb ? b : a;
  let i = 0;
  let j = 0;
  let skipped = false;
  while (i < shorter.length && j < longer.length) {
    if (shorter[i] === longer[j]) {
      i++;
      j++;
    } else {
      if (skipped) return false;
      skipped = true;
      j++;
    }
  }
  return true;
}

function splitWords(text: string): string[] {
  return text ? text.split(/\s+/).filter(Boolean) : [];
}

function matchesWholeOrCliticWord(word: string, target: string): boolean {
  if (word === target) return true;
  if (
    word === `ال${target}` ||
    word === `و${target}` ||
    word === `وال${target}` ||
    word === `ب${target}` ||
    word === `ل${target}` ||
    word === `بال${target}` ||
    word === `لل${target}`
  ) {
    return true;
  }
  if (/^[a-z0-9-]+$/i.test(target) && target.length >= 4) {
    if (word === `${target}s` || word === `${target}es`) return true;
  }
  return false;
}

function matchesSearchTerm(normText: string, words: string[], term: string): boolean {
  if (!term) return false;
  if (term.includes(' ')) {
    return normText.includes(term);
  }
  return words.some((w) => matchesWholeOrCliticWord(w, term));
}

function scoreEntryAgainstTokens(
  entry: {
    titleNorm: string;
    identityNorm: string;
    haystackNorm: string;
    identityWords?: string[];
    titleWords?: string[];
    haystackWords?: string[];
    compactIdentity?: string;
    compactTitle?: string;
    compactHaystack?: string;
  },
  normQuery: string,
  expandedTokens: Array<{
    raw: string;
    variants: string[];
    synonyms: string[];
    compactVariants?: string[];
    compactSynonyms?: string[];
  }>,
): { score: number; usedFuzzyCorrection?: string } {
  let score = 0;
  let usedFuzzyCorrection: string | undefined;
  const identityWords = entry.identityWords ?? splitWords(entry.identityNorm);
  const titleWords = entry.titleWords ?? splitWords(entry.titleNorm);
  const haystackWords = entry.haystackWords ?? splitWords(entry.haystackNorm);
  const compactIdentity = entry.compactIdentity ?? entry.identityNorm.replace(/\s+/g, '');
  const compactTitle = entry.compactTitle ?? entry.titleNorm.replace(/\s+/g, '');
  const compactHaystack = entry.compactHaystack ?? entry.haystackNorm.replace(/\s+/g, '');

  for (const {
    raw,
    variants,
    synonyms,
    compactVariants: preCompactVariants,
    compactSynonyms: preCompactSynonyms,
  } of expandedTokens) {
    if (raw.length === 1) {
      if (identityWords.some((w) => w.startsWith(raw))) {
        score += 7;
      } else if (titleWords.some((w) => w.startsWith(raw))) {
        score += 5;
      } else {
        return { score: 0 };
      }
      continue;
    }

    const compactVariants =
      preCompactVariants ??
      variants.filter((v) => v.length >= 5).map((v) => v.replace(/\s+/g, ''));
    const compactSynonyms =
      preCompactSynonyms ??
      synonyms
        .filter((s) => s.includes(' ') && s.length >= 6)
        .map((s) => s.replace(/\s+/g, ''));

    const hasCompactVariant = (hay: string) =>
      compactVariants.some((cv) => hay.includes(cv));
    const hasCompactSynonym = (hay: string) =>
      compactSynonyms.some((cs) => hay.includes(cs));

    const allowPrefixMatch = expandedTokens.length === 1 || raw.length >= 4;

    if (variants.some((v) => identityWords.some((w) => matchesWholeOrCliticWord(w, v)))) {
      score += 11;
    } else if (variants.some((v) => titleWords.some((w) => matchesWholeOrCliticWord(w, v)))) {
      score += 9;
    } else if (allowPrefixMatch && variants.some((v) => identityWords.some((w) => w.startsWith(v)))) {
      score += 8;
    } else if (allowPrefixMatch && variants.some((v) => titleWords.some((w) => w.startsWith(v)))) {
      score += 6;
    } else if (variants.some((v) => v.includes(' ') && entry.identityNorm.includes(v))) {
      score += 7;
    } else if (variants.some((v) => v.includes(' ') && entry.titleNorm.includes(v))) {
      score += 5;
    } else if (allowPrefixMatch && variants.some((v) => haystackWords.some((w) => w.startsWith(v)))) {
      score += 3.5;
    } else if (variants.some((v) => matchesSearchTerm(entry.haystackNorm, haystackWords, v))) {
      score += 3;
    } else if (
      synonyms.some((syn) => matchesSearchTerm(entry.identityNorm, identityWords, syn))
    ) {
      score += 4.5;
    } else if (
      synonyms.some((syn) => matchesSearchTerm(entry.titleNorm, titleWords, syn))
    ) {
      score += 2.5;
    } else if (
      synonyms.some((syn) => matchesSearchTerm(entry.haystackNorm, haystackWords, syn))
    ) {
      score += 1.5;
    } else if (hasCompactVariant(compactIdentity) || hasCompactVariant(compactTitle)) {
      score += 5;
    } else if (raw.length >= 4 && hasCompactVariant(compactHaystack)) {
      score += 2;
    } else if (hasCompactSynonym(compactIdentity) || hasCompactSynonym(compactHaystack)) {
      score += 1;
    } else if (raw.length >= 4) {
      const fuzzyWord =
        identityWords.find((w) => isWithinOneEdit(raw, w)) ??
        titleWords.find((w) => isWithinOneEdit(raw, w));
      if (fuzzyWord) {
        score += 2.5;
        if (!usedFuzzyCorrection) {
          usedFuzzyCorrection = fuzzyWord;
        }
      } else {
        return { score: 0 };
      }
    } else {
      return { score: 0 };
    }
  }

  const compactQuery = normQuery.replace(/\s+/g, '');
  if (
    entry.identityNorm.includes(normQuery) ||
    (compactQuery.length >= 3 && compactIdentity.includes(compactQuery))
  ) {
    score += 12;
  } else if (
    entry.titleNorm.includes(normQuery) ||
    (compactQuery.length >= 3 && compactTitle.includes(compactQuery))
  ) {
    score += 10;
  }

  // Prefer items whose actual title explicitly names the searched term/platform
  if (
    expandedTokens.length > 0 &&
    expandedTokens.every(
      ({ variants, synonyms }) =>
        variants.some((v) => matchesSearchTerm(entry.titleNorm, titleWords, v)) ||
        synonyms.some((s) => matchesSearchTerm(entry.titleNorm, titleWords, s)),
    )
  ) {
    score += 8;
  }

  return { score, usedFuzzyCorrection };
}

export function scoreMainProductSearch(
  product: Product,
  query: string,
  translatedCatalog?: Record<string, TranslatedProductCopy>,
  dynamicCoverMeta?: Record<string, GameCoverSearchMeta>,
): number {
  const normQuery = normalizeSearchText(query);
  if (!normQuery) return 1;

  const constraints = detectStrictSearchConstraints(normQuery);
  const identity = PRODUCT_TRUE_IDENTITY[product.id];
  const entityRole = inferMainProductRole(product, identity);
  const apparelGender =
    entityRole === 'apparel' ? inferApparelGender(product, identity) : undefined;

  const fields = buildMainProductSearchFields(
    product,
    translatedCatalog,
    dynamicCoverMeta,
  );
  const haystackWords = splitWords(fields.haystackNorm);

  if (
    !matchesStrictSearchConstraints(
      entityRole,
      haystackWords,
      product.section,
      constraints,
      apparelGender,
    )
  ) {
    return 0;
  }

  const tokens = extractSearchContentTokens(normQuery);
  if (tokens.length === 0) return 1;

  const expandedTokens = tokens.map((token) => ({
    raw: token,
    variants: getArabicTokenVariants(token),
    synonyms: expandTokenSynonyms(token),
  }));

  return scoreEntryAgainstTokens(fields, normQuery, expandedTokens).score;
}

export function matchesMainProductSearch(
  product: Product,
  query: string,
  translatedCatalog?: Record<string, TranslatedProductCopy>,
  dynamicCoverMeta?: Record<string, GameCoverSearchMeta>,
): boolean {
  return (
    scoreMainProductSearch(product, query, translatedCatalog, dynamicCoverMeta) >
    0
  );
}

export function matchesNoonTextSearch(
  fields: {
    titleAr: string;
    titleEn: string;
    subtitleAr: string;
    subtitleEn: string;
    categoryAr: string;
    categoryEn: string;
    priceText?: string;
    extraKeywords?: string;
  },
  query: string,
): boolean {
  const normQuery = normalizeSearchText(query);
  if (!normQuery) return true;

  const tokens = extractSearchContentTokens(normQuery);
  if (tokens.length === 0) return true;

  const expandedTokens = tokens.map((token) => ({
    raw: token,
    variants: getArabicTokenVariants(token),
    synonyms: expandTokenSynonyms(token),
  }));

  const titleNorm = normalizeSearchText(`${fields.titleAr} ${fields.titleEn}`);
  const identityNorm = normalizeSearchText(
    `${fields.titleAr} ${fields.titleEn} ${fields.categoryAr} ${fields.categoryEn} ${fields.extraKeywords ?? ''}`,
  );
  const haystackNorm = normalizeSearchText(
    `${fields.titleAr} ${fields.titleEn} ${fields.subtitleAr} ${fields.subtitleEn} ${fields.categoryAr} ${fields.categoryEn} ${fields.priceText ?? ''} ${fields.extraKeywords ?? ''}`,
  );

  return (
    scoreEntryAgainstTokens(
      { titleNorm, identityNorm, haystackNorm },
      normQuery,
      expandedTokens,
    ).score > 0
  );
}

export type SearchEntityRole =
  | 'console'
  | 'game-disc'
  | 'accessory'
  | 'watch'
  | 'device'
  | 'apparel'
  | 'perfume'
  | 'tools'
  | 'other';

export type ApparelGender = 'men' | 'women';

export interface SearchIntentSummary {
  preferredRole: SearchEntityRole | 'all';
  intentLabelAr: string;
  intentLabelEn: string;
  platformHint?: 'ps5' | 'ps4' | 'playstation' | 'xbox' | 'switch';
  apparelGenderHint?: ApparelGender;
  isGenericApparelQuery?: boolean;
  wantsDiscount: boolean;
  isBroadCategorySearch: boolean;
}

export interface UnifiedSearchResult {
  id: string;
  source: 'main' | 'noon-perfume' | 'noon-product';
  title: string;
  trueProductHint?: string;
  sourceLabel: string;
  sectionBadge?: string;
  entityRole: SearchEntityRole;
  apparelGender?: ApparelGender;
  roleLabelAr: string;
  roleLabelEn: string;
  numericPriceDa?: number;
  discountPercent?: number;
  targetView: 'main' | 'noon' | 'play';
  targetAnchor?: string;
  priceText: string;
  originalPriceText?: string;
  discountText?: string;
  imageUrl?: string;
  affiliateUrl: string;
  mainProduct?: Product;
  noonAnchor?: 'signature-perfumes' | 'noon-products';
}

export interface SearchPredictionSuggestion {
  label: string;
  query: string;
  kind: 'product' | 'character' | 'category';
}

export interface StoreSearchHint {
  label: string;
  query: string;
  count: number;
  kind: 'concept' | 'product' | 'category';
}

export interface PredictiveSearchResponse {
  results: UnifiedSearchResult[];
  suggestions: SearchPredictionSuggestion[];
  inlineCompletion: string | null;
  didYouMean: string | null;
  highlightTerms: string[];
  intent: SearchIntentSummary;
}

interface SearchableEntry {
  result: UnifiedSearchResult;
  titleNorm: string;
  identityNorm: string;
  haystackNorm: string;
  titleWords: string[];
  identityWords: string[];
  haystackWords: string[];
  compactTitle: string;
  compactIdentity: string;
  compactHaystack: string;
  predictionPhrases: Array<{ label: string; norm: string; kind: SearchPredictionSuggestion['kind'] }>;
  semanticHints: string;
  semanticPriority: number;
}

export interface UnifiedSearchIndex {
  entries: SearchableEntry[];
  phraseBank: Array<{ label: string; norm: string; kind: SearchPredictionSuggestion['kind'] }>;
}

function parseDiscountPercentValue(...texts: Array<string | undefined>): number | undefined {
  for (const text of texts) {
    if (!text) continue;
    const m = text.match(/(?:خصم|تخفيض|save|off|afslag)?\s*(\d{1,2})\s*%/i);
    if (m) {
      const val = Number(m[1]);
      if (val > 0 && val < 100) return val;
    }
  }
  return undefined;
}

export function inferApparelGender(
  product: Product,
  identity?: ProductTrueIdentity,
): ApparelGender {
  if (product.section === 'womens-fashion') {
    return 'women';
  }
  const checkText = normalizeSearchText(
    `${product.title} ${identity?.arName ?? ''} ${identity?.enName ?? ''} ${identity?.typeAr ?? ''} ${identity?.typeEn ?? ''} ${(identity?.keywords ?? []).join(' ')}`,
  );
  if (
    /\b(?:نسائي|نسائيه|نسايي|نساييه|النساء|نساء|حريمي|بنات|بناتي|فستان|فساتين|محجبات|عبايه|women|womens|woman|ladies|female|femme|dress|robe)\b/.test(
      checkText,
    )
  ) {
    return 'women';
  }
  return 'men';
}

function inferMainProductRole(
  product: Product,
  identity?: ProductTrueIdentity,
): SearchEntityRole {
  if (product.section === 'play-games' || product.section === 'play-games-ps5') {
    return 'game-disc';
  }
  if (product.section === 'workshop') return 'tools';
  if (product.section === 'womens-fashion') return 'apparel';

  const idText = normalizeSearchText(
    `${product.title} ${identity?.arName ?? ''} ${identity?.enName ?? ''} ${identity?.typeEn ?? ''}`,
  );
  const idWords = splitWords(idText);

  const isWatchItem =
    idWords.some((w) =>
      ['ساعه', 'ساعات', 'watch', 'watches', 'smartwatch', 'clock', 'wristwatch'].includes(w),
    ) ||
    idText.includes('ساعه يد') ||
    idText.includes('ساعه ذكيه') ||
    idText.includes('smart watch');

  if (isWatchItem) {
    return 'watch';
  }

  // Accessories / peripherals / cooling stands / controllers / disc drives MUST be checked BEFORE consoles
  // because accessories often name the compatible console (e.g. "لجهاز PS4" or "DualSense / Joy-Con for Switch").
  const looksLikeAccessory =
    idText.includes('disc drive') ||
    idText.includes('قارئ اقراص') ||
    idText.includes('قاعده تبريد') ||
    idText.includes('cooling') ||
    idText.includes('شاحن مزدوج') ||
    idText.includes('controller') ||
    idText.includes('gamepad') ||
    idText.includes('joycon') ||
    idText.includes('joy con') ||
    idText.includes('قبضتا تحكم') ||
    idText.includes('ذراع تحكم') ||
    idText.includes('وحدة تحكم') ||
    idText.includes('وحده تحكم') ||
    idText.includes('keyboard') ||
    idText.includes('لوحه مفاتيح') ||
    idText.includes('كيبورد') ||
    idText.includes('mouse') ||
    idText.includes('ماوس') ||
    idText.includes('سماعات') ||
    idText.includes('سماعه') ||
    idText.includes('headphones') ||
    idText.includes('headset') ||
    idText.includes('webcam') ||
    idText.includes('charger') ||
    idText.includes('قفاز') ||
    idText.includes('gloves');

  const isExplicitAddon =
    idText.includes('disc drive') ||
    idText.includes('قارئ اقراص') ||
    idText.includes('قاعده تبريد') ||
    idText.includes('cooling') ||
    idText.includes('شاحن مزدوج') ||
    idText.includes('قبضتا تحكم') ||
    idText.includes('وحده تحكم');

  const isConsoleBundle =
    !isExplicitAddon &&
    (idText.includes('جهاز العاب') ||
      idText.includes('حزمه جهاز') ||
      idText.includes('حزمه sony') ||
      idText.includes('حزمه microsoft') ||
      idText.includes('جهاز ألعاب') ||
      /\b(?:gaming|playstation|ps5|ps4|xbox|nintendo switch)\b.*\bconsole\b/.test(idText) ||
      /\bconsole\b/.test(normalizeSearchText(`${product.title} ${identity?.enName ?? ''}`)));

  if (product.section === 'gaming-pc') {
    if (looksLikeAccessory && !isConsoleBundle) {
      return 'accessory';
    }
    if (
      isConsoleBundle ||
      idText.includes('playstation') ||
      idText.includes('xbox') ||
      idText.includes('nintendo switch')
    ) {
      return 'console';
    }
    return 'device';
  }

  if (looksLikeAccessory) {
    return 'accessory';
  }
  if (
    product.category === 'apparel' ||
    /بنطلون|سروال|جينز|هودي|جاكيت|قميص|تيشيرت|تشرت|كنزه|معطف|فستان|طقم نسائي|pants|jeans|hoodie|jacket|shirt|overshirt|sweatpants|sweater|trench|dress/.test(
      idText,
    )
  ) {
    return 'apparel';
  }
  if (/عطر|برفان|بارفان|perfume|fragrance|oud/.test(idText)) {
    return 'perfume';
  }
  if (product.category === 'electronics' || product.category === 'ai') {
    return 'device';
  }
  return 'other';
}

interface StrictSearchConstraints {
  strictRole?: SearchEntityRole;
  platformHint?: 'ps5' | 'ps4' | 'playstation' | 'xbox' | 'switch';
  apparelGenderHint?: ApparelGender;
}

const WOMEN_GENDER_QUERY_TOKENS = [
  'نسائي', 'نسائيه', 'نسايي', 'نساييه', 'النساء', 'نساء', 'للنساء', 'حريمي', 'بنات', 'بناتي', 'فستان', 'فساتين', 'محجبات', 'عبايه', 'عبايات',
  'women', 'womens', "women's", 'woman', 'ladies', 'female', 'femme', 'dress', 'dresses', 'womenswear',
];

const MEN_GENDER_QUERY_TOKENS = [
  'رجالي', 'رجاليه', 'الرجال', 'رجال', 'للرجال', 'شباب', 'شبابي',
  'men', 'mens', "men's", 'male', 'gentlemen', 'homme', 'menswear',
];

function detectStrictSearchConstraints(normQuery: string): StrictSearchConstraints {
  const words = splitWords(normQuery);
  const hasToken = (candidates: string[]) =>
    candidates.some(
      (c) =>
        words.some((w) => matchesWholeOrCliticWord(w, c)) ||
        (c.length >= 4 && c.includes(' ') && normQuery.includes(c)),
    );

  let platformHint: StrictSearchConstraints['platformHint'];
  if (hasToken(['ps5', 'بلاي 5', 'سوني 5', 'بي اس 5', 'فايف', 'بلايستيشن 5'])) {
    platformHint = 'ps5';
  } else if (hasToken(['ps4', 'بلاي 4', 'سوني 4', 'بي اس 4', 'بلايستيشن 4'])) {
    platformHint = 'ps4';
  } else if (hasToken(['بلايستيشن', 'بلاي ستيشن', 'بليستيشن', 'سوني', 'playstation'])) {
    platformHint = 'playstation';
  } else if (hasToken(['xbox', 'اكس بوكس', 'اكسبوكس', 'سيريس'])) {
    platformHint = 'xbox';
  } else if (hasToken(['switch', 'سويتش', 'نينتندو', 'ننتندو'])) {
    platformHint = 'switch';
  }

  const explicitGameRoleTokens = [
    'لعبه', 'لعبة', 'العاب', 'الالعاب', 'شريط', 'اشرطه', 'قرص', 'اقراص', 'ديسك', 'ديسكات', 'كاسيط', 'سيدي',
    'game', 'games', 'disc', 'disk', 'discs', 'jeu', 'jeux', 'video game', 'video games',
  ];
  const explicitConsoleRoleTokens = [
    'جهاز', 'اجهزه', 'أجهزة', 'كونسول', 'console', 'consoles', 'hardware', 'bundle', 'حزمه', 'حزمة',
  ];
  const explicitWatchRoleTokens = [
    'ساعه', 'ساعة', 'ساعات', 'سمارت واتش', 'watch', 'watches', 'smartwatch', 'wristwatch', 'montre', 'montres',
  ];
  const explicitAccessoryRoleTokens = [
    'يد تحكم', 'يدي تحكم', 'يد سوني', 'يد بلايستيشن', 'يد اكس بوكس', 'يدين', 'ذراع', 'ذراع تحكم', 'اذرع', 'قبضه', 'قبضة', 'قبضتا', 'وحده تحكم', 'مانيت', 'دراع', 'دراعات', 'جويستيك',
    'قاري', 'قارئ', 'شاحن', 'شواحن', 'تبريد', 'قاعده تبريد', 'حامل',
    'كيبورد', 'لوحه مفاتيح', 'لوحات مفاتيح', 'ماوس', 'فاره', 'سماعه', 'سماعة', 'سماعات', 'كاسك', 'كاميرا', 'قفاز', 'قفازات',
    'controller', 'controllers', 'gamepad', 'joystick', 'joycon', 'joy-con',
    'disc drive', 'charger', 'cooling', 'keyboard', 'keyboards', 'mouse', 'mice', 'headset', 'headphones', 'earphones', 'earbuds', 'webcam', 'gloves',
    'accessory', 'accessories', 'ملحقات', 'اكسسوارات',
  ];
  const explicitStandOrDriveTokens = [
    'قاري', 'قارئ', 'حامل', 'قاعده تبريد', 'تبريد', 'شاحن', 'شواحن', 'disc drive', 'cooling', 'charger',
  ];

  const hasExplicitWatch = hasToken(explicitWatchRoleTokens);
  const hasExplicitGame = hasToken(explicitGameRoleTokens);
  const hasExplicitConsole = hasToken(explicitConsoleRoleTokens);
  const hasExplicitAccessory = hasToken(explicitAccessoryRoleTokens);
  const hasStandOrDrive = hasToken(explicitStandOrDriveTokens);

  let strictRole: SearchEntityRole | undefined;

  if (hasExplicitWatch && !hasExplicitAccessory) {
    strictRole = 'watch';
  } else if (hasStandOrDrive || (hasExplicitAccessory && !hasExplicitConsole && !hasExplicitGame && !hasExplicitWatch)) {
    strictRole = 'accessory';
  } else if (hasExplicitGame && !hasExplicitConsole) {
    strictRole = 'game-disc';
  } else if (hasExplicitConsole) {
    strictRole = 'console';
  } else if (
    hasToken([
      'هودي', 'هوديات', 'سروال', 'سراويل', 'بنطلون', 'بناطيل', 'جينز', 'جاكيت', 'جاكيتات', 'معطف', 'ترنش', 'فستان', 'فساتين', 'كنزه', 'سويت شيرت',
      'قميص', 'قمصان', 'تيشيرت', 'تشرت', 'تشرتات', 'تيشيرتات', 'تشيرتات', 'ملابس', 'ازياء', 'ثياب', 'لباس',
      'hoodie', 'hoodies', 'pants', 'jeans', 'sweatpants', 'joggers', 'jacket', 'jackets', 'coat', 'trench', 'dress', 'dresses', 'sweater',
      'shirt', 'shirts', 't-shirt', 'tshirt', 'tshirts', 't-shirts', 'overshirt', 'apparel', 'clothes', 'clothing', 'fashion', 'womenswear', 'menswear',
    ])
  ) {
    strictRole = 'apparel';
  } else if (
    hasToken(['عطر', 'عطور', 'برفان', 'بارفان', 'perfume', 'perfumes', 'fragrance', 'fragrances', 'parfum'])
  ) {
    strictRole = 'perfume';
  } else if (
    hasToken(['منشار', 'نجاره', 'ورشه', 'ادوات الورشه', 'saw', 'router', 'workshop', 'woodworking'])
  ) {
    strictRole = 'tools';
  }

  let apparelGenderHint: ApparelGender | undefined;
  if (strictRole === 'apparel') {
    const asksWomen = hasToken(WOMEN_GENDER_QUERY_TOKENS);
    const asksMen = hasToken(MEN_GENDER_QUERY_TOKENS);
    if (asksWomen && !asksMen) {
      apparelGenderHint = 'women';
    } else if (asksMen && !asksWomen) {
      apparelGenderHint = 'men';
    }
  }

  return { strictRole, platformHint, apparelGenderHint };
}

function hasHaystackWord(haystackWords: string[], target: string): boolean {
  return haystackWords.some((w) => matchesWholeOrCliticWord(w, target));
}

function matchesStrictSearchConstraints(
  entityRole: SearchEntityRole,
  haystackWords: string[],
  section: Product['section'] | undefined,
  constraints: StrictSearchConstraints,
  apparelGender?: ApparelGender,
): boolean {
  if (constraints.strictRole && entityRole !== constraints.strictRole) {
    return false;
  }

  if (
    constraints.strictRole === 'apparel' &&
    constraints.apparelGenderHint &&
    apparelGender &&
    apparelGender !== constraints.apparelGenderHint
  ) {
    return false;
  }

  if (constraints.platformHint) {
    if (constraints.platformHint === 'ps5') {
      if (section === 'play-games') return false;
      if (section !== 'play-games-ps5' && !hasHaystackWord(haystackWords, 'ps5')) {
        return false;
      }
    } else if (constraints.platformHint === 'ps4') {
      if (section === 'play-games-ps5') return false;
      if (section !== 'play-games' && !hasHaystackWord(haystackWords, 'ps4')) {
        return false;
      }
    } else if (constraints.platformHint === 'playstation') {
      if (
        section !== 'play-games' &&
        section !== 'play-games-ps5' &&
        !hasHaystackWord(haystackWords, 'playstation') &&
        !hasHaystackWord(haystackWords, 'ps5') &&
        !hasHaystackWord(haystackWords, 'ps4')
      ) {
        return false;
      }
      if (hasHaystackWord(haystackWords, 'xbox') && entityRole === 'console') {
        return false;
      }
    } else if (constraints.platformHint === 'xbox') {
      if (section === 'play-games' || section === 'play-games-ps5') return false;
      if (!hasHaystackWord(haystackWords, 'xbox')) return false;
    } else if (constraints.platformHint === 'switch') {
      if (section === 'play-games' || section === 'play-games-ps5') return false;
      if (!hasHaystackWord(haystackWords, 'switch') && !hasHaystackWord(haystackWords, 'nintendo')) {
        return false;
      }
    }
  }

  return true;
}

function getEntityRoleLabels(
  role: SearchEntityRole,
  apparelGender?: ApparelGender,
): { ar: string; en: string } {
  switch (role) {
    case 'console':
      return { ar: 'أجهزة الألعاب والكونسول', en: 'Gaming Consoles' };
    case 'game-disc':
      return { ar: 'أقراص وألعاب الفيديو', en: 'Video Games' };
    case 'accessory':
      return { ar: 'ملحقات وأذرع تحكم', en: 'Accessories & Gear' };
    case 'watch':
      return { ar: 'ساعات وساعات ذكية', en: 'Watches & Smartwatches' };
    case 'device':
      return { ar: 'أجهزة وإلكترونيات', en: 'Devices & Tech' };
    case 'apparel':
      if (apparelGender === 'women') {
        return { ar: 'ملابس النساء', en: "Women's Clothing" };
      }
      if (apparelGender === 'men') {
        return { ar: 'ملابس الرجال', en: "Men's Clothing" };
      }
      return { ar: 'ملابس وأزياء', en: 'Apparel & Fashion' };
    case 'perfume':
      return { ar: 'عطور فاخرة', en: 'Luxury Perfumes' };
    case 'tools':
      return { ar: 'أدوات الورشة', en: 'Workshop Tools' };
    default:
      return { ar: 'منتجات متنوعة', en: 'Store Picks' };
  }
}

function detectSearchIntent(normQuery: string): SearchIntentSummary {
  const words = splitWords(normQuery);
  const hasWord = (candidates: string[]) =>
    candidates.some(
      (c) =>
        words.some((w) => matchesWholeOrCliticWord(w, c)) ||
        (c.length >= 4 && c.includes(' ') && normQuery.includes(c)),
    );
  const hasPrefix = (candidates: string[]) =>
    candidates.some((c) => words.some((w) => w.startsWith(c)));

  const gameIntentWords = [
    'لعبه', 'لعبة', 'العاب', 'الالعاب', 'شريط', 'اشرطة', 'قرص', 'اقراص', 'ديسك', 'كاسيط', 'سيدي',
    'game', 'games', 'disc', 'disk', 'jeu', 'jeux', 'kratos', 'كريتوس', 'god', 'ragnarok', 'راغناروك',
    'split', 'سبليت', 'سبلت', 'mio', 'ميو', 'zoe', 'زوي', 'gta', 'قراند', 'جراند', 'fifa', 'فيفا',
    'spiderman', 'سبايدرمان', 'vanguard', 'فانغارد', 'forza', 'فورزا', 'elden', 'ايلدن', 'hogwarts',
    'red dead', 'ريد ديد', 'resident', 'ريزدنت', 'tekken', 'تيكن', 'mortal', 'مورتال', 'wwe', 'minecraft', 'ماينكرافت',
  ];
  const consoleDeviceWords = [
    'جهاز', 'اجهزه', 'أجهزة', 'كونسول', 'console', 'device', 'hardware', 'bundle', 'حزمه', 'حزمة',
    'slim', 'سليم', 'pro', 'برو', 'ديجيتال', 'digital', '1tb', '2tb', '825gb', '512gb',
    'اكسبوكس', 'اكس بوكس', 'xbox', 'series', 'سيريس',
  ];
  const psConsoleTriggerWords = [
    'بلايستيشن', 'بلاي ستيشن', 'بليستيشن', 'بلاي 5', 'بلاي 4', 'فايف', 'سوني 5', 'سوني 4', 'بي اس 5', 'بي اس 4', 'playstation',
  ];
  const watchWords = [
    'ساعه', 'ساعة', 'ساعات', 'سمارت واتش', 'watch', 'watches', 'smartwatch', 'wristwatch', 'montre', 'montres',
  ];
  const accessoryWords = [
    'ملحقات', 'اكسسوارات', 'accessory', 'accessories',
    'يد تحكم', 'يدي تحكم', 'يد سوني', 'يد بلايستيشن', 'يد اكس بوكس', 'يدين', 'ذراع', 'ذراع تحكم', 'قبضه', 'قبضة', 'مانيت', 'دراع', 'دراعات', 'جويستيك', 'controller', 'gamepad',
    'قارئ', 'قاري', 'disc drive', 'كيبورد', 'لوحه مفاتيح', 'keyboard', 'ماوس', 'mouse', 'سماعه', 'سماعة', 'سماعات',
    'headset', 'headphones', 'earphones', 'كاسك', 'شاحن', 'شواحن', 'charger', 'كاميرا', 'webcam', 'قفاز', 'قفازات', 'gloves',
  ];
  const deviceTechWords = [
    'هاتف', 'جوال', 'موبايل', 'تلفون', 'لابتوب', 'ماك بوك', 'حاسوب', 'كمبيوتر', 'pc', 'laptop', 'computer', 'macbook',
    'طابعه', 'طابعة', 'printer', 'سكوتر', 'scooter', 'تروتينيت', 'روبوت', 'robot', 'نظاره', 'نظارة', 'نظارات', 'glasses',
  ];
  const apparelWords = [
    'هودي', 'هوديات', 'سروال', 'سراويل', 'بنطلون', 'جينز', 'ملابس', 'ازياء', 'ثياب', 'لباس',
    'جاكيت', 'جاكيتات', 'معطف', 'ترنش', 'فستان', 'فساتين', 'كنزه', 'سويت شيرت',
    'قميص', 'قمصان', 'تيشيرت', 'تشرت', 'تشرتات', 'تيشيرتات', 'تشيرتات',
    'hoodie', 'pants', 'jeans', 'sweatpants', 'jacket', 'jackets', 'coat', 'trench', 'dress', 'dresses', 'sweater',
    'shirt', 'shirts', 't-shirt', 'tshirt', 'tshirts', 't-shirts', 'overshirt', 'apparel', 'clothes', 'clothing', 'fashion', 'menswear', 'womenswear',
  ];
  const genericApparelOnlyTokens = new Set([
    'ملابس', 'ازياء', 'أزياء', 'ثياب', 'لباس',
    'apparel', 'clothes', 'clothing', 'fashion', 'vetements', 'mode', 'ropa', 'kleidung', 'giyim',
  ]);
  const perfumeWords = ['عطر', 'عطور', 'برفان', 'بارفان', 'عود', 'perfume', 'perfumes', 'parfum', 'fragrance', 'oud'];
  const toolsWords = ['ادوات', 'أدوات', 'ورشه', 'ورشة', 'نجاره', 'نجارة', 'منشار', 'workshop', 'tools', 'saw', 'router'];

  let platformHint: SearchIntentSummary['platformHint'];
  if (hasWord(['ps5', 'بلاي 5', 'سوني 5', 'بي اس 5', 'فايف', 'بلايستيشن 5'])) platformHint = 'ps5';
  else if (hasWord(['ps4', 'بلاي 4', 'سوني 4', 'بي اس 4', 'بلايستيشن 4'])) platformHint = 'ps4';
  else if (hasWord(['بلايستيشن', 'بلاي ستيشن', 'بليستيشن', 'سوني', 'playstation'])) platformHint = 'playstation';
  else if (hasWord(['xbox', 'اكس بوكس', 'اكسبوكس', 'سيريس'])) platformHint = 'xbox';
  else if (hasWord(['switch', 'سويتش', 'نينتندو', 'ننتندو'])) platformHint = 'switch';

  const wantsDiscount = hasWord(['خصم', 'تخفيض', 'عروض', 'رخيص', 'discount', 'off', 'sale', 'promo']);

  const asksWatch = hasWord(watchWords);
  const asksConsoleExplicitly =
    hasWord(consoleDeviceWords) ||
    (hasWord(psConsoleTriggerWords) && !hasWord(['لعبه', 'لعبة', 'شريط', 'قرص', 'اقراص', 'ديسك', 'العاب']));
  const asksGameExplicitly = hasWord(gameIntentWords) || hasPrefix(['كراتوس', 'كريتوس', 'سبليت', 'سبلت', 'كود']);
  const asksAccessory = hasWord(accessoryWords);
  const asksDeviceTech = hasWord(deviceTechWords);
  const asksApparel = hasWord(apparelWords);
  const asksPerfume = hasWord(perfumeWords);
  const asksTools = hasWord(toolsWords);

  let preferredRole: SearchEntityRole | 'all' = 'all';
  let intentLabelAr = 'بحث ذكي شامل في المتجر';
  let intentLabelEn = 'Smart Store Search';
  let apparelGenderHint: ApparelGender | undefined;
  let isGenericApparelQuery = false;

  if (asksWatch && !asksAccessory) {
    preferredRole = 'watch';
    intentLabelAr = 'ساعات وساعات ذكية';
    intentLabelEn = 'Watches & Smartwatches';
  } else if (asksAccessory && !asksConsoleExplicitly && !asksGameExplicitly) {
    preferredRole = 'accessory';
    intentLabelAr = 'ملحقات وأذرع تحكم وإكسسوارات تقنية';
    intentLabelEn = 'Accessories & Controllers';
  } else if (asksGameExplicitly && !asksConsoleExplicitly) {
    preferredRole = 'game-disc';
    intentLabelAr = platformHint
      ? `ألعاب وأقراص ${platformHint === 'playstation' ? 'PlayStation' : platformHint.toUpperCase()}`
      : 'ألعاب وأقراص الفيديو';
    intentLabelEn = platformHint
      ? `${platformHint === 'playstation' ? 'PlayStation' : platformHint.toUpperCase()} Video Games`
      : 'Video Games & Discs';
  } else if (asksConsoleExplicitly) {
    preferredRole = 'console';
    intentLabelAr = platformHint
      ? `أجهزة ألعاب ${platformHint === 'playstation' ? 'PlayStation' : platformHint.toUpperCase()} والكونسول`
      : 'أجهزة الألعاب والكونسول';
    intentLabelEn = platformHint
      ? `${platformHint === 'playstation' ? 'PlayStation' : platformHint.toUpperCase()} Consoles & Hardware`
      : 'Gaming Consoles & Devices';
  } else if (asksDeviceTech) {
    preferredRole = 'device';
    intentLabelAr = 'أجهزة ذكية وإلكترونيات وحواسيب';
    intentLabelEn = 'Electronics & Smart Devices';
  } else if (asksPerfume) {
    preferredRole = 'perfume';
    intentLabelAr = 'عطور فاخرة ومختارات نون';
    intentLabelEn = 'Signature Perfumes';
  } else if (asksApparel) {
    preferredRole = 'apparel';
    const asksWomen = hasWord(WOMEN_GENDER_QUERY_TOKENS);
    const asksMen = hasWord(MEN_GENDER_QUERY_TOKENS);
    if (asksWomen && !asksMen) {
      apparelGenderHint = 'women';
      intentLabelAr = 'ملابس النساء';
      intentLabelEn = "Women's Clothing";
    } else if (asksMen && !asksWomen) {
      apparelGenderHint = 'men';
      intentLabelAr = 'ملابس الرجال (التشيرتات والسراويل)';
      intentLabelEn = "Men's Clothing (Shirts & Pants)";
    } else {
      const onlyGenericApparel =
        words.length > 0 &&
        words.every((w) => genericApparelOnlyTokens.has(w) || ['في', 'من', 'على', 'او', 'و'].includes(w));
      if (onlyGenericApparel) {
        isGenericApparelQuery = true;
        intentLabelAr = 'ملابس النساء وملابس الرجال';
        intentLabelEn = "Women's & Men's Clothing";
      } else {
        intentLabelAr = 'ملابس وأزياء';
        intentLabelEn = 'Apparel & Fashion';
      }
    }
  } else if (asksTools) {
    preferredRole = 'tools';
    intentLabelAr = 'أدوات الورشة والنجارة';
    intentLabelEn = 'Workshop & Woodworking Tools';
  }

  const broadCategoryTokens = new Set([
    'جهاز', 'اجهزه', 'أجهزة', 'كونسول', 'console', 'hardware',
    'لعبه', 'لعبة', 'العاب', 'ألعاب', 'الالعاب', 'شريط', 'اشرطه', 'قرص', 'اقراص', 'ديسك', 'game', 'games', 'disc', 'disk',
    'ps5', 'ps4', 'xbox', 'switch', 'نينتندو', 'ننتندو', 'اكسبوكس', 'اكس', 'بوكس', 'بلايستيشن', 'بلاي', 'ستيشن', 'سوني', 'playstation', '4', '5',
    'ملحقات', 'اكسسوارات', 'accessories', 'accessory',
    'ساعه', 'ساعة', 'ساعات', 'watch', 'watches',
    'عطر', 'عطور', 'برفان', 'perfume', 'perfumes', 'fragrance', 'parfum',
    'ملابس', 'ازياء', 'أزياء', 'ثياب', 'لباس', 'apparel', 'clothes', 'clothing', 'fashion', 'menswear', 'womenswear', 'vetements',
    'نسائي', 'نسائيه', 'نسايي', 'نساييه', 'النساء', 'نساء', 'للنساء', 'حريمي', 'بنات', 'بناتي', 'women', 'womens', 'ladies', 'female', 'femme',
    'رجالي', 'رجاليه', 'الرجال', 'رجال', 'للرجال', 'شباب', 'شبابي', 'men', 'mens', 'male', 'homme',
    'ادوات', 'أدوات', 'ورشه', 'ورشة', 'الورشة', 'نجاره', 'نجارة', 'tools', 'workshop',
    'خصم', 'تخفيض', 'عروض', 'رخيص', 'discount', 'off', 'sale', 'promo',
    'في', 'من', 'على', 'مع', 'او', 'و',
  ]);
  const isBroadCategorySearch =
    words.length > 0 &&
    words.length <= 3 &&
    words.every((w) => broadCategoryTokens.has(w)) &&
    (preferredRole !== 'all' || Boolean(platformHint));

  return {
    preferredRole,
    intentLabelAr,
    intentLabelEn,
    platformHint,
    apparelGenderHint,
    isGenericApparelQuery,
    wantsDiscount,
    isBroadCategorySearch,
  };
}

function parseNoonDaNumeric(
  priceLabel?: string,
  overrideRates?: Record<string, number>,
): number | undefined {
  if (!priceLabel) return undefined;
  const numeric = Number(priceLabel.replace(/[^0-9.]/g, ''));
  if (!numeric || Number.isNaN(numeric)) return undefined;
  const liveDzd = getCurrencyRatePerUsd('DZD', overrideRates);
  const liveAed = getCurrencyRatePerUsd('AED', overrideRates);
  if (/USD|\$/i.test(priceLabel)) {
    return Number((numeric * liveDzd).toFixed(2));
  }
  return Number(((numeric / (liveAed > 0 ? liveAed : AED_PER_USD)) * liveDzd).toFixed(2));
}

function getMainTargetAnchor(section: Product['section']): {
  targetView: 'main' | 'play';
  targetAnchor: string;
} {
  if (section === 'play-games' || section === 'play-games-ps5') {
    return { targetView: 'play', targetAnchor: 'games-section' };
  }
  if (section === 'gaming-pc') {
    return { targetView: 'main', targetAnchor: 'gaming-pc-consoles' };
  }
  if (section === 'workshop') {
    return { targetView: 'main', targetAnchor: 'workshop-tools' };
  }
  if (section === 'featured') {
    return { targetView: 'main', targetAnchor: 'featured-products' };
  }
  if (section === 'more') {
    return { targetView: 'main', targetAnchor: 'more-products' };
  }
  if (section === 'extra') {
    return { targetView: 'main', targetAnchor: 'extra-products' };
  }
  if (section === 'mobile-phones') {
    return { targetView: 'main', targetAnchor: 'mobile-phones-products' };
  }
  if (section === 'latest') {
    return { targetView: 'main', targetAnchor: 'latest-products' };
  }
  return { targetView: 'main', targetAnchor: 'catalog-controls' };
}

function buildAllUnifiedEntries(
  lang: StoreLang,
  mainProducts: Product[],
  fragrances: FragranceItem[],
  noonProducts: NoonProductItem[],
  currency?: StoreCurrency,
  liveFxRates?: Record<string, number>,
  translatedCatalog?: Record<string, TranslatedProductCopy>,
  dynamicCoverMeta?: Record<string, GameCoverSearchMeta>,
): SearchableEntry[] {
  const isEn = !isArabicLang(lang);
  const activeCurrency = currency || (isEn ? 'USD' : 'DZD');
  const entries: SearchableEntry[] = [];

  for (const product of mainProducts) {
    const localizedCopy = getLocalizedProductFields(product, lang, translatedCatalog);
    const arSection = getLocalizedSectionLabel(product.section, 'ar');
    const targetSection = getLocalizedSectionLabel(product.section, lang);
    const identity = PRODUCT_TRUE_IDENTITY[product.id];
    const coverMeta = dynamicCoverMeta?.[product.id];
    const displayTitle = isEn ? localizedCopy.title : product.title;
    const displayPrice = formatProductPrimaryPrice(
      product,
      lang,
      activeCurrency,
      liveFxRates,
    );
    const fields = buildMainProductSearchFields(
      product,
      translatedCatalog,
      dynamicCoverMeta,
    );

    const coverHint = coverMeta
      ? isEn
        ? coverMeta.detectedTitleEn || coverMeta.detectedTitleAr
        : coverMeta.detectedTitleAr || coverMeta.detectedTitleEn
      : undefined;

    const trueProductHint =
      coverHint && (!identity || identity.isGenericTitle)
        ? coverHint
        : identity
          ? isEn
            ? identity.isGenericTitle
              ? identity.enName
              : coverHint || identity.enName
            : identity.isGenericTitle
              ? identity.arName
              : coverHint || identity.arName
          : coverHint;

    const isDiscOrConsole =
      product.section === 'play-games' ||
      product.section === 'play-games-ps5' ||
      product.section === 'gaming-pc';

    const entityRole = inferMainProductRole(product, identity);
    const apparelGender =
      entityRole === 'apparel' ? inferApparelGender(product, identity) : undefined;
    const roleLabels = getEntityRoleLabels(entityRole, apparelGender);
    const discountPercent = parseDiscountPercentValue(product.title, product.description);
    const { targetView, targetAnchor } = getMainTargetAnchor(product.section);

    const apparelGenderKeywords =
      entityRole === 'apparel'
        ? apparelGender === 'women'
          ? 'ملابس نسائية ملابس النساء ملابس بنات أزياء نسائية ثياب نسائية womens clothing womenswear womens fashion'
          : 'ملابس رجالية ملابس الرجال ملابس شباب أزياء رجالية ثياب رجالية تيشيرتات تشرتات تشيرتات سراويل mens clothing menswear mens fashion shirts and pants'
        : '';

    const enrichedIdentityNorm = apparelGenderKeywords
      ? normalizeSearchText(`${fields.identityNorm} ${apparelGenderKeywords}`)
      : fields.identityNorm;
    const enrichedHaystackNorm = apparelGenderKeywords
      ? normalizeSearchText(`${fields.haystackNorm} ${apparelGenderKeywords}`)
      : fields.haystackNorm;

    const semanticHints = [
      trueProductHint,
      arSection,
      roleLabels.ar,
      identity?.typeEn,
      coverMeta?.detectedTitleEn,
      coverMeta?.detectedTitleAr,
      coverMeta?.printedText,
      ...(coverMeta?.characters ?? []).slice(0, 12),
      ...(coverMeta?.dialectAliases ?? []).slice(0, 8),
      ...(coverMeta?.multilingualAliases ?? []).slice(0, 8),
      product.description.slice(0, 140),
    ]
      .filter(Boolean)
      .join(' | ');

    const predictionPhrases: SearchableEntry['predictionPhrases'] = [];
    const primaryLabel = trueProductHint && trueProductHint !== displayTitle ? trueProductHint : displayTitle;
    if (primaryLabel) {
      predictionPhrases.push({ label: primaryLabel, norm: normalizeSearchText(primaryLabel), kind: 'product' });
    }
    if (coverMeta?.detectedTitleEn) {
      predictionPhrases.push({ label: coverMeta.detectedTitleEn, norm: normalizeSearchText(coverMeta.detectedTitleEn), kind: 'product' });
    }
    if (coverMeta?.detectedTitleAr) {
      predictionPhrases.push({ label: coverMeta.detectedTitleAr, norm: normalizeSearchText(coverMeta.detectedTitleAr), kind: 'product' });
    }
    for (const ch of (coverMeta?.characters ?? []).slice(0, 6)) {
      predictionPhrases.push({ label: ch, norm: normalizeSearchText(ch), kind: 'character' });
    }
    if (identity?.enName) {
      predictionPhrases.push({ label: identity.enName, norm: normalizeSearchText(identity.enName), kind: 'product' });
    }
    if (identity?.arName) {
      predictionPhrases.push({ label: identity.arName, norm: normalizeSearchText(identity.arName), kind: 'product' });
    }
    if (identity?.keywords) {
      for (const kw of identity.keywords.slice(0, 6)) {
        predictionPhrases.push({ label: kw, norm: normalizeSearchText(kw), kind: 'character' });
      }
    }
    if (targetSection) {
      predictionPhrases.push({ label: targetSection, norm: normalizeSearchText(targetSection), kind: 'category' });
    }
    if (arSection && arSection !== targetSection) {
      predictionPhrases.push({ label: arSection, norm: normalizeSearchText(arSection), kind: 'category' });
    }

    entries.push({
      result: {
        id: `main-${product.id}`,
        source: 'main',
        title: displayTitle,
        trueProductHint,
        sourceLabel: isEn ? `Main Store · ${targetSection}` : `المتجر الرئيسي · ${arSection}`,
        sectionBadge: isEn ? targetSection : arSection,
        entityRole,
        apparelGender,
        roleLabelAr: roleLabels.ar,
        roleLabelEn: roleLabels.en,
        numericPriceDa:
          product.priceDa > 0 || parseSecondaryPriceMeta(product.secondaryPrice)
            ? getProductNativePriceInCurrency(product, 'DZD', liveFxRates)
            : undefined,
        discountPercent,
        discountText: discountPercent ? (isEn ? `${discountPercent}% OFF` : `خصم ${discountPercent}%`) : undefined,
        targetView,
        targetAnchor,
        priceText: displayPrice,
        imageUrl: product.imageUrl,
        affiliateUrl: product.affiliateUrl,
        mainProduct: product,
      },
      titleNorm: fields.titleNorm,
      identityNorm: enrichedIdentityNorm,
      haystackNorm: enrichedHaystackNorm,
      titleWords: splitWords(fields.titleNorm),
      identityWords: splitWords(enrichedIdentityNorm),
      haystackWords: splitWords(enrichedHaystackNorm),
      compactTitle: fields.titleNorm.replace(/\s+/g, ''),
      compactIdentity: enrichedIdentityNorm.replace(/\s+/g, ''),
      compactHaystack: enrichedHaystackNorm.replace(/\s+/g, ''),
      predictionPhrases,
      semanticHints,
      semanticPriority:
        product.section === 'play-games' || product.section === 'play-games-ps5'
          ? 0
          : isDiscOrConsole
            ? 1
            : 2,
    });
  }

  for (const item of fragrances) {
    const enCopy = getLocalizedFragranceFields(item, lang);
    const displayTitle = isEn ? enCopy.title : item.title;
    const priceText =
      formatNoonPrice(item.priceLabel, lang, activeCurrency, liveFxRates) ?? '';
    const originalPriceText = formatNoonPrice(
      item.originalPriceLabel,
      lang,
      activeCurrency,
      liveFxRates,
    );
    const discountText = formatNoonDiscount(item.discountLabel, lang);
    const identityText = 'عطر رجالي فاخر عطور مميزة أو دو بارفان برفان parfum perfume fragrance oud';

    const haystack = [
      item.title,
      enCopy.title,
      item.subtitle,
      enCopy.subtitle,
      identityText,
      item.priceLabel ?? '',
      priceText,
      discountText ?? '',
    ].join(' ');

    const titleNorm = normalizeSearchText(`${item.title} ${enCopy.title}`);
    const identityNorm = normalizeSearchText(`${item.title} ${enCopy.title} ${identityText}`);
    const haystackNorm = normalizeSearchText(haystack);
    const roleLabels = getEntityRoleLabels('perfume');

    entries.push({
      result: {
        id: `fragrance-${item.id}`,
        source: 'noon-perfume',
        title: displayTitle,
        trueProductHint: isEn ? 'Luxury Fragrance · Perfume' : 'عطر فاخر · Signature Perfume',
        sourceLabel: isEn ? 'Noon · Signature Perfumes' : 'عطور مميزة · نون',
        sectionBadge: isEn ? 'Perfumes' : 'عطور مميزة',
        entityRole: 'perfume',
        roleLabelAr: roleLabels.ar,
        roleLabelEn: roleLabels.en,
        numericPriceDa: parseNoonDaNumeric(item.priceLabel, liveFxRates),
        discountPercent: parseDiscountPercentValue(item.discountLabel),
        targetView: 'noon',
        targetAnchor: 'signature-perfumes',
        priceText,
        originalPriceText,
        discountText,
        imageUrl: item.imageUrl,
        affiliateUrl: item.affiliateUrl,
        noonAnchor: 'signature-perfumes',
      },
      titleNorm,
      identityNorm,
      haystackNorm,
      titleWords: splitWords(titleNorm),
      identityWords: splitWords(identityNorm),
      haystackWords: splitWords(haystackNorm),
      compactTitle: titleNorm.replace(/\s+/g, ''),
      compactIdentity: identityNorm.replace(/\s+/g, ''),
      compactHaystack: haystackNorm.replace(/\s+/g, ''),
      predictionPhrases: [
        { label: displayTitle, norm: normalizeSearchText(displayTitle), kind: 'product' },
      ],
      semanticHints: `${enCopy.title} | ${item.subtitle}`,
      semanticPriority: 3,
    });
  }

  for (const item of noonProducts) {
    const enCopy = getLocalizedNoonProductFields(item, lang);
    const displayTitle = isEn ? enCopy.title : item.title;
    const priceText =
      formatNoonPrice(item.priceLabel, lang, activeCurrency, liveFxRates) ?? '';
    const originalPriceText = formatNoonPrice(
      item.originalPriceLabel,
      lang,
      activeCurrency,
      liveFxRates,
    );
    const discountText = formatNoonDiscount(item.discountLabel, lang);
    const identityText = `${item.categoryLabel} ${enCopy.categoryLabel} noon نون`;

    const haystack = [
      item.title,
      enCopy.title,
      item.categoryLabel,
      enCopy.categoryLabel,
      item.subtitle,
      enCopy.subtitle,
      'بعض من منتجات نون selected noon products نون',
      item.priceLabel ?? '',
      priceText,
      discountText ?? '',
    ].join(' ');

    const titleNorm = normalizeSearchText(`${item.title} ${enCopy.title}`);
    const identityNorm = normalizeSearchText(`${item.title} ${enCopy.title} ${identityText}`);
    const haystackNorm = normalizeSearchText(haystack);
    const inferredNoonRole: SearchEntityRole = /عطر|perfume/i.test(identityText)
      ? 'perfume'
      : /ساعة|ساعات|watch|smartwatch/i.test(`${item.title} ${identityText}`)
        ? 'watch'
        : /سماعة|سماعات|كيبورد|لوحة مفاتيح|ماوس|كاميرا|شاحن|غطاء|headset|keyboard|mouse|webcam|charger|case/i.test(
              `${item.title} ${identityText}`,
            )
          ? 'accessory'
          : /إلكترونيات|حاسوب|لابتوب|طابعة|macbook|laptop|printer|tech|electronics/i.test(
                `${item.title} ${identityText}`,
              )
            ? 'device'
            : 'other';
    const roleLabels = getEntityRoleLabels(inferredNoonRole);

    entries.push({
      result: {
        id: `noon-prod-${item.id}`,
        source: 'noon-product',
        title: displayTitle,
        trueProductHint: isEn ? enCopy.categoryLabel : item.categoryLabel,
        sourceLabel: isEn ? 'Selected Noon Products' : 'بعض من منتجات نون',
        sectionBadge: isEn ? enCopy.categoryLabel : item.categoryLabel,
        entityRole: inferredNoonRole,
        roleLabelAr: roleLabels.ar,
        roleLabelEn: roleLabels.en,
        numericPriceDa: parseNoonDaNumeric(item.priceLabel, liveFxRates),
        discountPercent: parseDiscountPercentValue(item.discountLabel),
        targetView: 'noon',
        targetAnchor: 'noon-products',
        priceText,
        originalPriceText,
        discountText,
        imageUrl: item.imageUrl,
        affiliateUrl: item.affiliateUrl,
        noonAnchor: 'noon-products',
      },
      titleNorm,
      identityNorm,
      haystackNorm,
      titleWords: splitWords(titleNorm),
      identityWords: splitWords(identityNorm),
      haystackWords: splitWords(haystackNorm),
      compactTitle: titleNorm.replace(/\s+/g, ''),
      compactIdentity: identityNorm.replace(/\s+/g, ''),
      compactHaystack: haystackNorm.replace(/\s+/g, ''),
      predictionPhrases: [
        { label: displayTitle, norm: normalizeSearchText(displayTitle), kind: 'product' },
        {
          label: isEn ? enCopy.categoryLabel : item.categoryLabel,
          norm: normalizeSearchText(isEn ? enCopy.categoryLabel : item.categoryLabel),
          kind: 'category',
        },
      ],
      semanticHints: `${enCopy.title} | ${item.categoryLabel} | ${enCopy.categoryLabel}`,
      semanticPriority: 3,
    });
  }

  return entries;
}

export function createUnifiedSearchIndex(
  lang: StoreLang,
  mainProducts: Product[],
  fragrances: FragranceItem[],
  noonProducts: NoonProductItem[],
  currency?: StoreCurrency,
  liveFxRates?: Record<string, number>,
  translatedCatalog?: Record<string, TranslatedProductCopy>,
  dynamicCoverMeta?: Record<string, GameCoverSearchMeta>,
): UnifiedSearchIndex {
  const entries = buildAllUnifiedEntries(
    lang,
    mainProducts,
    fragrances,
    noonProducts,
    currency,
    liveFxRates,
    translatedCatalog,
    dynamicCoverMeta,
  );
  const seenNorms = new Set<string>();
  const phraseBank: UnifiedSearchIndex['phraseBank'] = [];
  for (const entry of entries) {
    for (const phrase of entry.predictionPhrases) {
      if (phrase.norm && !seenNorms.has(phrase.norm)) {
        seenNorms.add(phrase.norm);
        phraseBank.push(phrase);
      }
    }
  }
  return { entries, phraseBank };
}

const SEARCH_RESPONSE_CACHE = new WeakMap<UnifiedSearchIndex, Map<string, PredictiveSearchResponse>>();

export function searchIndexedSiteProducts(
  index: UnifiedSearchIndex,
  query: string,
): PredictiveSearchResponse {
  const normQuery = normalizeSearchText(query);
  const emptyIntent: SearchIntentSummary = {
    preferredRole: 'all',
    intentLabelAr: 'بحث ذكي شامل في المتجر',
    intentLabelEn: 'Smart Store Search',
    wantsDiscount: false,
    isBroadCategorySearch: false,
  };

  if (!normQuery) {
    return {
      results: [],
      suggestions: [],
      inlineCompletion: null,
      didYouMean: null,
      highlightTerms: [],
      intent: emptyIntent,
    };
  }

  let indexCache = SEARCH_RESPONSE_CACHE.get(index);
  if (!indexCache) {
    indexCache = new Map();
    SEARCH_RESPONSE_CACHE.set(index, indexCache);
  } else {
    const cached = indexCache.get(normQuery);
    if (cached) return cached;
  }

  const intent = detectSearchIntent(normQuery);
  const strictConstraints = detectStrictSearchConstraints(normQuery);
  const tokens = extractSearchContentTokens(normQuery);
  if (tokens.length === 0) {
    return {
      results: [],
      suggestions: [],
      inlineCompletion: null,
      didYouMean: null,
      highlightTerms: [],
      intent,
    };
  }

  const expandedTokens = tokens.map((token) => {
    const variants = getArabicTokenVariants(token);
    const synonyms = expandTokenSynonyms(token);
    return {
      raw: token,
      variants,
      synonyms,
      compactVariants: variants
        .filter((v) => v.length >= 5)
        .map((v) => v.replace(/\s+/g, '')),
      compactSynonyms: synonyms
        .filter((s) => s.includes(' ') && s.length >= 6)
        .map((s) => s.replace(/\s+/g, '')),
    };
  });

  const scored: Array<{
    entry: SearchableEntry;
    score: number;
    fuzzyWord?: string;
  }> = [];

  for (const entry of index.entries) {
    if (
      !matchesStrictSearchConstraints(
        entry.result.entityRole,
        entry.haystackWords,
        entry.result.mainProduct?.section,
        strictConstraints,
        entry.result.apparelGender,
      )
    ) {
      continue;
    }

    const match = scoreEntryAgainstTokens(entry, normQuery, expandedTokens);
    let adjustedScore = match.score;

    // Pure broad role/intent boost or fallback when user searches e.g. "جهاز ألعاب" / "لعبة"
    if (adjustedScore > 0) {
      if (intent.preferredRole !== 'all') {
        const roleBoost = intent.isBroadCategorySearch ? 28 : 10;
        if (entry.result.entityRole === intent.preferredRole) {
          adjustedScore += roleBoost;
        } else if (
          intent.preferredRole === 'console' &&
          entry.result.entityRole === 'game-disc'
        ) {
          adjustedScore -= 10;
        } else if (
          intent.preferredRole === 'game-disc' &&
          entry.result.entityRole === 'console'
        ) {
          adjustedScore -= 8;
        }
      }
      if (intent.platformHint) {
        const matchesPlatform =
          intent.platformHint === 'playstation'
            ? entry.haystackNorm.includes('playstation') ||
              entry.haystackNorm.includes('ps5') ||
              entry.haystackNorm.includes('ps4')
            : entry.haystackNorm.includes(intent.platformHint);

        if (matchesPlatform) {
          adjustedScore += 22;
        } else if (
          (intent.platformHint === 'xbox' &&
            (entry.haystackNorm.includes('ps5') || entry.haystackNorm.includes('ps4'))) ||
          (intent.platformHint === 'ps5' &&
            (entry.haystackNorm.includes('xbox') || entry.haystackNorm.includes('ps4'))) ||
          (intent.platformHint === 'ps4' &&
            (entry.haystackNorm.includes('xbox') || entry.haystackNorm.includes('ps5'))) ||
          (intent.platformHint === 'playstation' && entry.haystackNorm.includes('xbox'))
        ) {
          adjustedScore -= 14;
        }

        // When user searches a gaming platform directly (e.g. "ps4" or "ps5"), rank consoles first, then games, then accessories
        if (intent.preferredRole === 'all') {
          if (entry.result.entityRole === 'console') {
            adjustedScore += 10;
          } else if (entry.result.entityRole === 'game-disc') {
            adjustedScore += 4;
          }
        }
      }
      if (intent.wantsDiscount && entry.result.discountPercent) {
        adjustedScore += 10 + Math.min(entry.result.discountPercent / 5, 10);
      }
      scored.push({
        entry,
        score: adjustedScore,
        fuzzyWord: match.usedFuzzyCorrection,
      });
    } else if (
      intent.preferredRole !== 'all' &&
      intent.isBroadCategorySearch &&
      entry.result.entityRole === intent.preferredRole &&
      (!intent.platformHint ||
        (intent.platformHint === 'playstation'
          ? (entry.haystackNorm.includes('playstation') ||
              entry.haystackNorm.includes('ps5') ||
              entry.haystackNorm.includes('ps4')) &&
            !entry.haystackNorm.includes('xbox')
          : entry.haystackNorm.includes(intent.platformHint)))
    ) {
      scored.push({
        entry,
        score: 14,
      });
    }
  }

  scored.sort((a, b) => b.score - a.score);

  let finalScored = scored;
  if (scored.length > 1 && !intent.isBroadCategorySearch) {
    const topScore = scored[0].score;
    if (topScore >= 24) {
      const minThreshold = Math.max(10, Math.floor(topScore * 0.52));
      finalScored = scored.filter((item) => item.score >= minThreshold);
    }
  }

  const results = finalScored.map((item) => item.entry.result);
  const didYouMean =
    finalScored.length > 0 && finalScored[0].fuzzyWord && finalScored[0].score < 6
      ? finalScored[0].fuzzyWord
      : null;

  // Build predictive query suggestions from top matching entries + phrase bank
  const suggestions: SearchPredictionSuggestion[] = [];
  const seenLabels = new Set<string>();
  const trimmedLower = query.trim().toLowerCase();
  let inlineCompletion: string | null = null;

  const tryAddSuggestion = (
    label: string,
    kind: SearchPredictionSuggestion['kind'],
  ) => {
    const clean = label.trim();
    const key = normalizeSearchText(clean);
    if (!clean || !key || key === normQuery || seenLabels.has(key)) return;
    if (clean.length > 68) return;
    seenLabels.add(key);
    if (
      !inlineCompletion &&
      clean.toLowerCase().startsWith(trimmedLower) &&
      clean.length > trimmedLower.length
    ) {
      inlineCompletion = clean;
    }
    suggestions.push({ label: clean, query: clean, kind });
  };

  for (const item of finalScored.slice(0, 8)) {
    for (const phrase of item.entry.predictionPhrases) {
      if (
        phrase.norm.startsWith(normQuery) ||
        phrase.norm.includes(normQuery) ||
        tokens.some((t) => t.length >= 2 && phrase.norm.includes(t))
      ) {
        tryAddSuggestion(phrase.label, phrase.kind);
      }
      if (suggestions.length >= 6) break;
    }
    if (suggestions.length >= 6) break;
  }

  if (suggestions.length < 5) {
    for (const phrase of index.phraseBank) {
      if (phrase.norm.startsWith(normQuery) || phrase.norm.includes(normQuery)) {
        tryAddSuggestion(phrase.label, phrase.kind);
      }
      if (suggestions.length >= 6) break;
    }
  }

  const highlightTerms = Array.from(
    new Set([
      query.trim(),
      ...tokens,
      ...(didYouMean ? [didYouMean] : []),
    ]),
  ).filter((t) => t.length >= 2);

  const response: PredictiveSearchResponse = {
    results,
    suggestions,
    inlineCompletion,
    didYouMean,
    highlightTerms,
    intent,
  };
  if (indexCache.size > 300) indexCache.clear();
  indexCache.set(normQuery, response);
  return response;
}

export function searchAllSiteProducts(
  query: string,
  lang: StoreLang,
  mainProducts: Product[],
  fragrances: FragranceItem[],
  noonProducts: NoonProductItem[],
  currency?: StoreCurrency,
  liveFxRates?: Record<string, number>,
  translatedCatalog?: Record<string, TranslatedProductCopy>,
  dynamicCoverMeta?: Record<string, GameCoverSearchMeta>,
): UnifiedSearchResult[] {
  const index = createUnifiedSearchIndex(
    lang,
    mainProducts,
    fragrances,
    noonProducts,
    currency,
    liveFxRates,
    translatedCatalog,
    dynamicCoverMeta,
  );
  return searchIndexedSiteProducts(index, query).results;
}

interface StoreConceptHintDef {
  ar: string;
  en: string;
  queryAr: string;
  queryEn: string;
  kind: StoreSearchHint['kind'];
  triggers: string[];
}

const STORE_CONCEPT_HINTS: StoreConceptHintDef[] = [
  {
    ar: 'ساعة',
    en: 'Watch',
    queryAr: 'ساعة',
    queryEn: 'watch',
    kind: 'concept',
    triggers: ['ساعة', 'ساعات', 'ساعة يد', 'مونتر', 'كرونوغراف', 'olevs', 'genova', 'shaarms', 'rclock', 'watch', 'watches', 'wristwatch', 'montre', 'reloj', 'saat'],
  },
  {
    ar: 'ساعات ذكية',
    en: 'Smartwatch',
    queryAr: 'ساعة ذكية',
    queryEn: 'smartwatch',
    kind: 'concept',
    triggers: ['ساعة ذكية', 'ساعات ذكية', 'سمارت واتش', 'daorkow', 'guhuavmi', 'smartwatch', 'smart watch'],
  },
  {
    ar: 'عطر',
    en: 'Perfume',
    queryAr: 'عطر',
    queryEn: 'perfume',
    kind: 'category',
    triggers: ['عطر', 'عطور', 'برفان', 'بارفان', 'عود', 'مسك', 'عنبر', 'perfume', 'perfumes', 'fragrance', 'parfum', 'oud'],
  },
  {
    ar: 'ملابس النساء (أزياء نسائية)',
    en: "Women's Clothing",
    queryAr: 'ملابس النساء',
    queryEn: "women's clothing",
    kind: 'category',
    triggers: ['ملابس', 'أزياء', 'ثياب', 'لباس', 'ملابس النساء', 'ملابس نسائية', 'أزياء نسائية', 'نسائي', 'نسائية', 'نساء', 'حريمي', 'بناتي', 'فستان', 'clothes', 'clothing', 'apparel', 'fashion', 'women', 'womens', 'womens clothing', 'femme'],
  },
  {
    ar: 'ملابس الرجال (تيشيرتات وسراويل)',
    en: "Men's Clothing (Shirts & Pants)",
    queryAr: 'ملابس الرجال',
    queryEn: "men's clothing",
    kind: 'category',
    triggers: ['ملابس', 'أزياء', 'ثياب', 'لباس', 'ملابس الرجال', 'ملابس رجالية', 'رجالي', 'رجالية', 'رجال', 'شباب', 'تيشيرت', 'تيشيرتات', 'تشرت', 'سروال', 'سراويل', 'clothes', 'clothing', 'apparel', 'fashion', 'men', 'mens', 'mens clothing', 'homme'],
  },
  {
    ar: 'سروال',
    en: 'Pants & Sweatpants',
    queryAr: 'سروال',
    queryEn: 'pants',
    kind: 'concept',
    triggers: ['سروال', 'سراويل', 'بنطلون', 'بنطال', 'بناطيل', 'جينز', 'جوغر', 'باغي', 'pants', 'sweatpants', 'joggers', 'jeans', 'trousers', 'pantalon'],
  },
  {
    ar: 'سماعات',
    en: 'Headphones',
    queryAr: 'سماعات',
    queryEn: 'headphones',
    kind: 'concept',
    triggers: ['سماعات', 'سماعة', 'سماعة رأس', 'هيدسيت', 'كاسك', 'hyperx', 'headphones', 'headset', 'earphones', 'earbuds', 'casque'],
  },
  {
    ar: 'جاكيت',
    en: 'Jacket',
    queryAr: 'جاكيت',
    queryEn: 'jacket',
    kind: 'concept',
    triggers: ['جاكيت', 'جكيت', 'جاكيتات', 'سترة', 'فيست', 'معطف', 'jacket', 'jackets', 'windbreaker', 'denim jacket', 'veste'],
  },
  {
    ar: 'هودي',
    en: 'Hoodie',
    queryAr: 'هودي',
    queryEn: 'hoodie',
    kind: 'concept',
    triggers: ['هودي', 'هوديات', 'سويت شيرت', 'كنزة', 'كابيش', 'كابيشو', 'hoodie', 'hoodies', 'sweatshirt', 'pullover'],
  },
  {
    ar: 'قميص وتيشيرت',
    en: 'Shirt & Overshirt',
    queryAr: 'قميص',
    queryEn: 'shirt',
    kind: 'concept',
    triggers: ['قميص', 'قمصان', 'تيشيرت', 'تي شيرت', 'تشرت', 'تيشيرتات', 'تشرتات', 'تشيرتات', 'كوردروي', 'shirt', 't-shirt', 'tshirt', 'overshirt', 'corduroy', 'chemise'],
  },
  {
    ar: 'طقم هدايا',
    en: 'Gift Set',
    queryAr: 'طقم',
    queryEn: 'gift set',
    kind: 'concept',
    triggers: ['طقم', 'اطقم', 'هدية', 'هدايا', 'صندوق هدايا', 'سوار', 'خاتم', 'قلادة', 'gift', 'gift set', 'bracelet', 'jewelry', 'coffret'],
  },
  {
    ar: 'نظارة ذكية',
    en: 'Smart Glasses',
    queryAr: 'نظارة ذكية',
    queryEn: 'smart glasses',
    kind: 'concept',
    triggers: ['نظارة', 'نظارات', 'نظارة ذكية', 'نظارات ذكية', 'نظارة شمسية', 'لينوفو', 'glasses', 'smart glasses', 'ai glasses', 'lenovo', 'lunettes'],
  },
  {
    ar: 'لوحة مفاتيح',
    en: 'Keyboard',
    queryAr: 'لوحة مفاتيح',
    queryEn: 'keyboard',
    kind: 'concept',
    triggers: ['لوحة مفاتيح', 'كيبورد', 'كلافيي', 'ميكانيكية', 'aula', 'dareu', 'nacodex', 'keyboard', 'keyboards', 'mechanical', 'clavier'],
  },
  {
    ar: 'ماوس ألعاب',
    en: 'Gaming Mouse',
    queryAr: 'ماوس',
    queryEn: 'mouse',
    kind: 'concept',
    triggers: ['ماوس', 'فأرة', 'سوري', 'hxsj', 'gravastar', 'mouse', 'gaming mouse', 'mice', 'souris'],
  },
  {
    ar: 'ذراع تحكم',
    en: 'Game Controller',
    queryAr: 'ذراع تحكم',
    queryEn: 'controller',
    kind: 'concept',
    triggers: ['ذراع', 'ذراع تحكم', 'يد تحكم', 'وحدة تحكم', 'قبضة', 'مانيت', 'جويستيك', '8bitdo', 'controller', 'gamepad', 'joystick', 'manette'],
  },
  {
    ar: 'أجهزة PS4 (بلايستيشن 4)',
    en: 'PS4 Consoles',
    queryAr: 'جهاز ps4',
    queryEn: 'ps4 console',
    kind: 'category',
    triggers: ['ps4', 'جهاز ps4', 'اجهزة ps4', 'أجهزة ps4', 'بلايستيشن 4', 'بلاي ستيشن 4', 'بليستيشن 4', 'سوني 4', 'بي اس 4', 'جهاز بلايستيشن 4', 'playstation 4', 'ps4 console', 'ps4 slim'],
  },
  {
    ar: 'ألعاب PS4',
    en: 'PS4 Games',
    queryAr: 'العاب ps4',
    queryEn: 'ps4 games',
    kind: 'category',
    triggers: ['ps4', 'العاب ps4', 'ألعاب ps4', 'العاب بلايستيشن 4', 'اقراص ps4', 'اشرطة ps4', 'بلايستيشن 4', 'ps4 games', 'playstation 4'],
  },
  {
    ar: 'ملحقات PS4',
    en: 'PS4 Accessories',
    queryAr: 'ملحقات ps4',
    queryEn: 'ps4 accessories',
    kind: 'category',
    triggers: ['ps4', 'ملحقات ps4', 'اكسسوارات ps4', 'تبريد ps4', 'شاحن ps4', 'ذراع ps4', 'ps4 accessories', 'dualshock 4'],
  },
  {
    ar: 'أجهزة PS5 (بلايستيشن 5)',
    en: 'PS5 Consoles',
    queryAr: 'جهاز ps5',
    queryEn: 'ps5 console',
    kind: 'category',
    triggers: ['ps5', 'جهاز ps5', 'اجهزة ps5', 'أجهزة ps5', 'بلايستيشن 5', 'بلاي ستيشن 5', 'بليستيشن 5', 'سوني 5', 'بي اس 5', 'فايف', 'جهاز بلايستيشن 5', 'playstation 5', 'ps5 console', 'ps5 slim', 'ps5 pro'],
  },
  {
    ar: 'ألعاب PS5',
    en: 'PS5 Games',
    queryAr: 'العاب ps5',
    queryEn: 'ps5 games',
    kind: 'category',
    triggers: ['ps5', 'العاب ps5', 'ألعاب ps5', 'العاب بلايستيشن 5', 'اقراص ps5', 'اشرطة ps5', 'بلايستيشن 5', 'ps5 games', 'playstation 5'],
  },
  {
    ar: 'ملحقات PS5',
    en: 'PS5 Accessories',
    queryAr: 'ملحقات ps5',
    queryEn: 'ps5 accessories',
    kind: 'category',
    triggers: ['ps5', 'ملحقات ps5', 'اكسسوارات ps5', 'قارئ اقراص ps5', 'ذراع ps5', 'dualsense', 'ps5 accessories', 'disc drive'],
  },
  {
    ar: 'أجهزة بلايستيشن',
    en: 'PlayStation Consoles',
    queryAr: 'جهاز بلايستيشن',
    queryEn: 'playstation console',
    kind: 'category',
    triggers: ['بلايستيشن', 'بلاي ستيشن', 'بليستيشن', 'جهاز بلايستيشن', 'كونسول', 'سوني', 'playstation', 'ps', 'console'],
  },
  {
    ar: 'أجهزة إكس بوكس',
    en: 'Xbox Consoles',
    queryAr: 'اكس بوكس',
    queryEn: 'xbox',
    kind: 'category',
    triggers: ['اكس بوكس', 'إكس بوكس', 'اكسبوكس', 'سيريس', 'مايكروسوفت', 'xbox', 'series x', 'series s'],
  },
  {
    ar: 'ملحقات Nintendo Switch',
    en: 'Nintendo Switch Gear',
    queryAr: 'nintendo switch',
    queryEn: 'nintendo switch',
    kind: 'category',
    triggers: ['نينتندو', 'ننتندو', 'سويتش', 'جوي كون', 'nintendo', 'switch', 'nintendo switch', 'joycon'],
  },
  {
    ar: 'ألعاب الفيديو',
    en: 'Video Games',
    queryAr: 'العاب',
    queryEn: 'games',
    kind: 'category',
    triggers: ['العاب', 'ألعاب', 'لعبة', 'أقراص', 'قرص', 'شريط', 'كاسيط', 'ديسك', 'games', 'game', 'video games', 'disc'],
  },
  {
    ar: 'روبوت ذكي',
    en: 'Smart Robot',
    queryAr: 'روبوت',
    queryEn: 'robot',
    kind: 'concept',
    triggers: ['روبوت', 'كلب روبوت', 'تويا', 'oike', 'robot', 'robot dog', 'tuya'],
  },
  {
    ar: 'سكوتر كهربائي',
    en: 'Electric Scooter',
    queryAr: 'سكوتر',
    queryEn: 'scooter',
    kind: 'concept',
    triggers: ['سكوتر', 'سكوتر كهربائي', 'تروتينيت', 'طروتينيط', 'دراجة كهربائية', 'scooter', 'electric scooter', 'escooter', 'trottinette'],
  },
  {
    ar: 'طابعة لاسلكية',
    en: 'Wireless Printer',
    queryAr: 'طابعة',
    queryEn: 'printer',
    kind: 'concept',
    triggers: ['طابعة', 'طابعات', 'حبر', 'epson', 'hp', 'printer', 'imprimante'],
  },
  {
    ar: 'كاميرا ويب',
    en: 'Webcam',
    queryAr: 'كاميرا',
    queryEn: 'webcam',
    kind: 'concept',
    triggers: ['كاميرا', 'كاميرا ويب', 'ويب كام', 'ugreen', 'anker', 'webcam', 'camera'],
  },
  {
    ar: 'شاحن لاسلكي',
    en: 'Wireless Charger',
    queryAr: 'شاحن',
    queryEn: 'charger',
    kind: 'concept',
    triggers: ['شاحن', 'شواحن', 'شحن', 'شحن لاسلكي', 'charger', 'wireless charger'],
  },
  {
    ar: 'لابتوب ماك بوك',
    en: 'MacBook Laptop',
    queryAr: 'ماك بوك',
    queryEn: 'macbook',
    kind: 'concept',
    triggers: ['لابتوب', 'حاسوب', 'كمبيوتر', 'ماك', 'ماك بوك', 'أبل', 'apple', 'macbook', 'laptop'],
  },
  {
    ar: 'سوار ذكي',
    en: 'Smart Wristband',
    queryAr: 'سوار ذكي',
    queryEn: 'wristband',
    kind: 'concept',
    triggers: ['سوار', 'سوار ذكي', 'مسجل صوت', 'wristband', 'smart band'],
  },
  {
    ar: 'قفازات شتوية',
    en: 'Winter Gloves',
    queryAr: 'قفازات',
    queryEn: 'gloves',
    kind: 'concept',
    triggers: ['قفاز', 'قفازات', 'ليغون', 'شتوية', 'gloves', 'winter gloves', 'gants'],
  },
  {
    ar: 'Tools & Hardware',
    en: 'Tools & Hardware',
    queryAr: 'ادوات الورشة',
    queryEn: 'tools hardware workshop',
    kind: 'category',
    triggers: ['ادوات', 'أدوات', 'ورشة', 'الورشة', 'نجارة', 'منشار', 'راوتر', 'enjoywood', 'workshop', 'tools', 'hardware', 'woodworking', 'saw', 'router'],
  },
  {
    ar: 'جراند / GTA',
    en: 'Grand Theft Auto (GTA)',
    queryAr: 'gta',
    queryEn: 'gta',
    kind: 'product',
    triggers: ['جراند', 'قراند', 'غراند', 'جيتيا', 'جي تي اي', 'حرامي السيارات', 'gta', 'grand theft auto', 'rockstar'],
  },
  {
    ar: 'فيفا / FC 27',
    en: 'EA SPORTS FC 27 (FIFA)',
    queryAr: 'فيفا',
    queryEn: 'fifa',
    kind: 'product',
    triggers: ['فيفا', 'اف سي', 'كرة القدم', 'كورة', 'مبابي', 'fifa', 'fc 27', 'ea fc', 'football', 'soccer'],
  },
  {
    ar: 'جود اوف وار',
    en: 'God of War',
    queryAr: 'جود اوف وار',
    queryEn: 'god of war',
    kind: 'product',
    triggers: ['جود اوف وار', 'قود اوف وار', 'اله الحرب', 'كريتوس', 'كراتوس', 'راجناروك', 'god of war', 'ragnarok', 'kratos'],
  },
  {
    ar: 'سبايدرمان',
    en: 'Spider-Man 2',
    queryAr: 'سبايدرمان',
    queryEn: 'spider-man',
    kind: 'product',
    triggers: ['سبايدرمان', 'سبايدر مان', 'الرجل العنكبوت', 'بيتر باركر', 'مايلز', 'spider-man', 'spiderman'],
  },
  {
    ar: 'ماينكرافت',
    en: 'Minecraft',
    queryAr: 'ماينكرافت',
    queryEn: 'minecraft',
    kind: 'product',
    triggers: ['ماينكرافت', 'ماين كرافت', 'ستيف', 'كريبر', 'minecraft'],
  },
  {
    ar: 'ايلدن رينج',
    en: 'Elden Ring',
    queryAr: 'ايلدن رينج',
    queryEn: 'elden ring',
    kind: 'product',
    triggers: ['ايلدن رينج', 'إيلدن رينج', 'الدن رينغ', 'مالينيا', 'elden ring'],
  },
  {
    ar: 'ريزدنت ايفل',
    en: 'Resident Evil 4',
    queryAr: 'ريزدنت ايفل',
    queryEn: 'resident evil',
    kind: 'product',
    triggers: ['ريزدنت ايفل', 'رزدنت ايفل', 'ليون', 'زومبي', 'resident evil', 'biohazard'],
  },
  {
    ar: 'كول اوف ديوتي',
    en: 'Call of Duty',
    queryAr: 'كول اوف ديوتي',
    queryEn: 'call of duty',
    kind: 'product',
    triggers: ['كول اوف ديوتي', 'كود', 'بلاك اوبس', 'فانغارد', 'call of duty', 'black ops', 'vanguard', 'cod'],
  },
  {
    ar: 'بلاك ميث ووكونغ',
    en: 'Black Myth: Wukong',
    queryAr: 'ووكونغ',
    queryEn: 'wukong',
    kind: 'product',
    triggers: ['بلاك ميث', 'ووكونغ', 'وكونغ', 'ملك القردة', 'black myth', 'wukong'],
  },
  {
    ar: 'عطور لطافة',
    en: 'Lattafa Perfumes',
    queryAr: 'لطافة',
    queryEn: 'lattafa',
    kind: 'product',
    triggers: ['لطافة', 'خمرة', 'انغام', 'يارا', 'قمة', 'lattafa', 'khamrah', 'angham', 'yara'],
  },
  {
    ar: 'عطر غوتشي عود',
    en: 'Gucci Intense Oud',
    queryAr: 'غوتشي',
    queryEn: 'gucci',
    kind: 'product',
    triggers: ['غوتشي', 'جوتشي', 'gucci', 'intense oud'],
  },
  {
    ar: 'عطور أفنان',
    en: 'Afnan Perfumes',
    queryAr: 'أفنان',
    queryEn: 'afnan',
    kind: 'product',
    triggers: ['أفنان', 'افنان', 'سوبريماسي', 'afnan', 'supremacy', '9pm'],
  },
];

interface PrecomputedConceptHint {
  def: StoreConceptHintDef;
  arNorm: string;
  enNorm: string;
  triggersNorm: Array<{ norm: string; words: string[] }>;
}

const PRECOMPUTED_CONCEPT_HINTS: PrecomputedConceptHint[] = STORE_CONCEPT_HINTS.map((def) => ({
  def,
  arNorm: normalizeSearchText(def.ar),
  enNorm: normalizeSearchText(def.en),
  triggersNorm: def.triggers.map((trig) => {
    const norm = normalizeSearchText(trig);
    return { norm, words: splitWords(norm) };
  }),
}));

export function getStoreSearchHints(
  index: UnifiedSearchIndex,
  rawQuery: string,
  lang: StoreLang,
  limit = 7,
): StoreSearchHint[] {
  const normQuery = normalizeSearchText(rawQuery);
  if (!normQuery) return [];

  const isEn = !isArabicLang(lang);
  const noAlQuery =
    normQuery.startsWith('ال') && normQuery.length >= 3 ? normQuery.slice(2) : normQuery;
  const queryWords = splitWords(normQuery);
  const directSearch = searchIndexedSiteProducts(index, rawQuery);
  const activePlatform = directSearch.intent.platformHint;

  // When the user searches a generic clothing term ("ملابس" / "clothes"), immediately offer ONLY the two clear choices: Women's vs Men's Clothing
  if (directSearch.intent.isGenericApparelQuery) {
    const womenQuery = isEn ? "women's clothing" : 'ملابس النساء';
    const menQuery = isEn ? "men's clothing" : 'ملابس الرجال';
    const womenCount = searchIndexedSiteProducts(index, womenQuery).results.length;
    const menCount = searchIndexedSiteProducts(index, menQuery).results.length;
    const choices: StoreSearchHint[] = [];
    if (womenCount > 0) {
      choices.push({
        label: isEn ? "Women's Clothing" : 'ملابس النساء',
        query: womenQuery,
        count: womenCount,
        kind: 'category',
      });
    }
    if (menCount > 0) {
      choices.push({
        label: isEn ? "Men's Clothing (Shirts & Pants)" : 'ملابس الرجال (تيشيرتات وسراويل)',
        query: menQuery,
        count: menCount,
        kind: 'category',
      });
    }
    if (choices.length > 0) return choices;
  }

  const scoreMatch = (
    candidateNorm: string,
    candidateWords: string[],
    primaryLabelNorm: string,
  ): number => {
    if (!candidateNorm) return 0;
    if (primaryLabelNorm === normQuery || primaryLabelNorm === noAlQuery) return 120;
    if (primaryLabelNorm.startsWith(normQuery) || primaryLabelNorm.startsWith(noAlQuery)) return 105;
    if (candidateNorm === normQuery || candidateNorm === noAlQuery) return 96;
    if (candidateNorm.startsWith(normQuery) || candidateNorm.startsWith(noAlQuery)) return 88;

    if (candidateWords.some((w) => w.startsWith(normQuery) || w.startsWith(noAlQuery))) return 74;
    if (
      queryWords.length >= 2 &&
      queryWords.every((qw) =>
        candidateWords.some((cw) => matchesWholeOrCliticWord(cw, qw) || cw.startsWith(qw)),
      )
    ) {
      return 68;
    }
    if (normQuery.length >= 4 && candidateNorm.includes(normQuery)) return 52;
    if (noAlQuery.length >= 4 && candidateNorm.includes(noAlQuery)) return 48;
    if (normQuery.length >= 6 && candidateWords.some((w) => w.length >= 5 && isWithinOneEdit(normQuery, w))) return 34;
    return 0;
  };

  const preRankedConcepts: Array<{
    def: StoreConceptHintDef;
    label: string;
    hintQuery: string;
    queryKey: string;
    rankScore: number;
  }> = [];

  for (const item of PRECOMPUTED_CONCEPT_HINTS) {
    const { def } = item;
    const label = isEn ? def.en : def.ar;
    const hintQuery = isEn ? def.queryEn : def.queryAr;
    const primaryNorm = isEn ? item.enNorm : item.arNorm;
    const primaryWords = splitWords(primaryNorm);

    let bestScore = scoreMatch(primaryNorm, primaryWords, primaryNorm);
    for (const trig of item.triggersNorm) {
      const s = scoreMatch(trig.norm, trig.words, primaryNorm);
      if (s > bestScore) bestScore = s;
    }

    if (bestScore <= 0) continue;

    // When user specifies PS4 or PS5, keep platform-specific hints ahead of generic PlayStation
    if (
      (activePlatform === 'ps4' || activePlatform === 'ps5') &&
      def.queryEn === 'playstation console'
    ) {
      bestScore -= 30;
    }

    const isConsoleCategory =
      def.queryEn === 'ps4 console' ||
      def.queryEn === 'ps5 console' ||
      def.queryEn === 'playstation console' ||
      def.queryEn === 'xbox';
    const consolePriorityBoost =
      isConsoleCategory && directSearch.intent.preferredRole !== 'game-disc' ? 3 : 0;
    const tieBoost = (def.kind === 'concept' ? 6 : def.kind === 'category' ? 4 : 2) + consolePriorityBoost;

    preRankedConcepts.push({
      def,
      label,
      hintQuery,
      queryKey: normalizeSearchText(hintQuery),
      rankScore: bestScore + tieBoost,
    });
  }

  preRankedConcepts.sort((a, b) => b.rankScore - a.rankScore);

  const conceptCandidates: Array<{ hint: StoreSearchHint; rank: number }> = [];
  const seenQueries = new Set<string>();

  for (const cand of preRankedConcepts) {
    if (conceptCandidates.length >= limit) break;
    if (seenQueries.has(cand.queryKey)) continue;

    const count = searchIndexedSiteProducts(index, cand.hintQuery).results.length;
    if (count === 0) continue;

    seenQueries.add(cand.queryKey);
    conceptCandidates.push({
      hint: { label: cand.label, query: cand.hintQuery, count, kind: cand.def.kind },
      rank: cand.rankScore + Math.min(count, 20) * 0.1,
    });
  }

  conceptCandidates.sort((a, b) => b.rank - a.rank);

  // Pull real, localized matching products directly from the store's search results
  // across ALL entity roles (consoles, devices, watches, perfumes, apparel, games, accessories).
  const isGenericProductTitle = (r: UnifiedSearchResult): boolean => {
    const t = normalizeSearchText(r.title);
    if (
      /^(منتج جديد مختار|منتج مميز جديد|منتج مستورد جديد|منتج مستورد حديث|منتج العاب من نون|gaming product|imported product|featured product|new featured|selected new)/.test(
        t,
      )
    ) {
      return !r.trueProductHint || Boolean(r.mainProduct && PRODUCT_TRUE_IDENTITY[r.mainProduct.id]?.isGenericTitle);
    }
    return Boolean(r.mainProduct && PRODUCT_TRUE_IDENTITY[r.mainProduct.id]?.isGenericTitle);
  };

  const pickProductHintLabel = (r: UnifiedSearchResult): string => {
    if (r.source === 'main' && r.mainProduct) {
      const identity = PRODUCT_TRUE_IDENTITY[r.mainProduct.id];
      const titleIsGeneric =
        identity?.isGenericTitle ||
        /^(منتج ألعاب من نون|منتج جديد مختار|منتج مميز جديد|منتج مستورد|gaming product|new featured|selected new|imported product)/i.test(
          r.title,
        );
      if (titleIsGeneric && r.trueProductHint) {
        return r.trueProductHint;
      }
    }
    return r.title;
  };

  const roleOrder: SearchEntityRole[] = [
    'console',
    'device',
    'watch',
    'perfume',
    'apparel',
    'tools',
    'game-disc',
    'accessory',
    'other',
  ];

  const groupedNamed = new Map<SearchEntityRole, UnifiedSearchResult[]>();
  const groupedGeneric = new Map<SearchEntityRole, UnifiedSearchResult[]>();
  for (const r of directSearch.results) {
    const targetMap = isGenericProductTitle(r) ? groupedGeneric : groupedNamed;
    const list = targetMap.get(r.entityRole);
    if (list) list.push(r);
    else targetMap.set(r.entityRole, [r]);
  }

  const orderedProductResults: UnifiedSearchResult[] = [];
  const collectRoundRobin = (groups: Map<SearchEntityRole, UnifiedSearchResult[]>) => {
    let added = true;
    let depth = 0;
    while (added && orderedProductResults.length < limit * 2) {
      added = false;
      for (const role of roleOrder) {
        const list = groups.get(role);
        if (list && depth < list.length) {
          orderedProductResults.push(list[depth]);
          added = true;
        }
      }
      depth++;
    }
  };

  collectRoundRobin(groupedNamed);
  if (orderedProductResults.length < limit) {
    collectRoundRobin(groupedGeneric);
  }

  const labelFrequencyMap = new Map<string, number>();
  for (const r of directSearch.results) {
    const k = normalizeSearchText(pickProductHintLabel(r).trim());
    if (k) labelFrequencyMap.set(k, (labelFrequencyMap.get(k) ?? 0) + 1);
  }

  const productHints: StoreSearchHint[] = [];
  const maxProductSlots = Math.max(0, limit - Math.min(3, conceptCandidates.length));
  for (const item of orderedProductResults) {
    if (productHints.length >= Math.max(maxProductSlots, 4)) break;
    const label = pickProductHintLabel(item).trim();
    if (!label) continue;
    const key = normalizeSearchText(label);
    if (!key || seenQueries.has(key)) continue;

    // Specific multi-word product titles come directly from directSearch.results; avoid running expensive full-index searches per hint line
    const hintWordCount = key.split(/\s+/).length;
    const hintQuery = label;
    const count =
      hintWordCount <= 2
        ? searchIndexedSiteProducts(index, hintQuery).results.length || (labelFrequencyMap.get(key) ?? 1)
        : (labelFrequencyMap.get(key) ?? 1);

    seenQueries.add(key);
    productHints.push({
      label,
      query: hintQuery,
      count,
      kind: 'product',
    });
  }

  // Combine top category/concept options + diverse real product options
  const maxConcepts =
    productHints.length > 0 ? Math.min(3, conceptCandidates.length) : limit;
  const chosenConcepts = conceptCandidates.slice(0, maxConcepts).map((c) => c.hint);
  const remainingSlots = Math.max(0, limit - chosenConcepts.length);
  const finalHints: StoreSearchHint[] = [
    ...chosenConcepts,
    ...productHints.slice(0, remainingSlots),
  ];

  // If still fewer than limit and extra concept hints exist, append them
  if (finalHints.length < limit && conceptCandidates.length > chosenConcepts.length) {
    for (const extra of conceptCandidates.slice(chosenConcepts.length)) {
      if (finalHints.length >= limit) break;
      finalHints.push(extra.hint);
    }
  }

  return finalHints.slice(0, limit);
}

export function buildSemanticSearchCatalog(
  lang: StoreLang,
  mainProducts: Product[],
  fragrances: FragranceItem[],
  noonProducts: NoonProductItem[],
  currency?: StoreCurrency,
  liveFxRates?: Record<string, number>,
  translatedCatalog?: Record<string, TranslatedProductCopy>,
  dynamicCoverMeta?: Record<string, GameCoverSearchMeta>,
): Array<{ id: string; title: string; hints: string }> {
  const entries = buildAllUnifiedEntries(
    lang,
    mainProducts,
    fragrances,
    noonProducts,
    currency,
    liveFxRates,
    translatedCatalog,
    dynamicCoverMeta,
  );
  entries.sort((a, b) => a.semanticPriority - b.semanticPriority);
  return entries.slice(0, 110).map((entry) => ({
    id: entry.result.id,
    title: entry.result.trueProductHint || entry.result.title,
    hints:
      entry.semanticPriority <= 1
        ? entry.semanticHints.slice(0, 180)
        : entry.result.sourceLabel,
  }));
}

export function resolveSemanticSearchResults(
  matchedIds: string[],
  normalizedTerms: string[],
  lang: StoreLang,
  mainProducts: Product[],
  fragrances: FragranceItem[],
  noonProducts: NoonProductItem[],
  currency?: StoreCurrency,
  liveFxRates?: Record<string, number>,
  translatedCatalog?: Record<string, TranslatedProductCopy>,
  dynamicCoverMeta?: Record<string, GameCoverSearchMeta>,
): UnifiedSearchResult[] {
  const entries = buildAllUnifiedEntries(
    lang,
    mainProducts,
    fragrances,
    noonProducts,
    currency,
    liveFxRates,
    translatedCatalog,
    dynamicCoverMeta,
  );
  const byId = new Map(entries.map((e) => [e.result.id, e.result]));
  const seen = new Set<string>();
  const resolved: UnifiedSearchResult[] = [];

  for (const id of matchedIds) {
    const found = byId.get(id);
    if (found && !seen.has(found.id)) {
      seen.add(found.id);
      resolved.push(found);
    }
  }

  // If the AI already identified the exact matching product ID(s), return ONLY those exact matches.
  if (resolved.length > 0) {
    return resolved;
  }

  if (normalizedTerms.length > 0) {
    const primaryHits = searchAllSiteProducts(
      normalizedTerms[0],
      lang,
      mainProducts,
      fragrances,
      noonProducts,
      currency,
      liveFxRates,
      translatedCatalog,
      dynamicCoverMeta,
    );
    for (const hit of primaryHits) {
      if (!seen.has(hit.id)) {
        seen.add(hit.id);
        resolved.push(hit);
      }
    }
  }

  return resolved;
}
