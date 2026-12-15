import { startTransition, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUp,
  ArrowUpDown,
  CheckCircle2,
  Clock,
  ExternalLink,
  Gamepad2,
  Globe,
  Layers,
  MapPin,
  Scale,
  Search,
  ShieldCheck,
  Store,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { AiRobotSection } from './components/AiRobotSection';
import { CompareModal } from './components/CompareModal';
import { HeroSection } from './components/HeroSection';
import { ContactUsModal, PrivacyPolicyModal } from './components/LegalContactModals';
import { MiniAiRobot } from './components/MiniAiRobot';
import { Navbar } from './components/Navbar';
import { NoonShowcaseView } from './components/NoonShowcaseView';
import { PlayDiscoverView, type LaunchedPlayGame } from './components/PlayDiscoverView';
import { ProductCard } from './components/ProductCard';
import { ProductModal } from './components/ProductModal';
import { ResilientImage } from './components/ResilientImage';
import { SavedDrawer } from './components/SavedDrawer';
import { StorePlatformsSection } from './components/StorePlatformsSection';
import { TemuShowcaseView } from './components/TemuShowcaseView';
import { ThemedShowcaseSection } from './components/ThemedShowcaseSection';
import {
  clearManualLocaleOverrides,
  countryCodeToFlag,
  createUnifiedSearchIndex,
  detectVisitorCountryCode,
  formatProductPrimaryPrice,
  getCountryDisplayName,
  getCurrencyOption,
  getInitialStoreCurrency,
  getInitialStoreLang,
  getInitialVisitorCountry,
  getLanguageOption,
  getLocalizedLocalDept,
  getLocalizedProductFields,
  getManualCurrencyPreference,
  getManualLanguagePreference,
  getManualRegionPreference,
  getPreferredSectionOrderForRegion,
  getProductTrueIdentity,
  getProductUsdAmount,
  getRegionZone,
  getRuntimeFxRates,
  getStoreSearchHints,
  getUrlCountryOverride,
  inferApparelGender,
  isArabicLang,
  isRtlLang,
  refreshLiveExchangeRates,
  resolveCurrencyForCountryCode,
  resolveLangForCountryCode,
  saveManualCurrencyPreference,
  saveManualLanguagePreference,
  saveManualRegionPreference,
  searchIndexedSiteProducts,
  tUi,
  type GameCoverSearchMeta,
  type MainStoreSectionId,
  type StoreCurrency,
  type StoreLang,
  type TranslatedProductCopy,
} from './data/i18n';
import {
  INITIAL_FRAGRANCES,
  NOON_SELECTED_PRODUCTS,
  type FragranceItem,
} from './data/noonShowcase';
import { resolveLocalAssetUrl } from './data/localAssets';
import {
  INITIAL_PRODUCTS,
  LOCAL_DEPARTMENTS,
  type Product,
  type ProductCategory,
  type ProductOrigin,
} from './data/products';
import {
  normalizeClientStoreTheme,
  STORAGE_STORE_THEME_KEY,
  STORE_THEME_METADATA,
  type StoreThemeId,
} from './data/storeThemes';

type OriginFilter = 'all' | ProductOrigin;
type CategoryFilter = 'all' | ProductCategory;
type SortMode = 'default' | 'price-asc' | 'price-desc';

const STORAGE_SAVED_KEY = 'omnimarket_saved_ids_v1';
const STORAGE_COMPARE_KEY = 'omnimarket_compare_ids_v1';
const STORAGE_RECENT_KEY = 'omnimarket_recent_ids_v1';
const STORAGE_LIGHTS_KEY = 'omnimarket_ambient_lights_v1';
const STORAGE_PRODUCTS_KEY_V1 = 'omnimarket_products_v1';
const STORAGE_PRODUCTS_KEY_V2 = 'omnimarket_products_v2';
const STORAGE_PRODUCTS_KEY = 'omnimarket_products_v3';
const STORAGE_TR_CACHE_PREFIX = 'omnimarket_tr_cache_v1_';
const STORAGE_COVER_OCR_KEY = 'omnimarket_game_cover_ocr_v2';

const RAW_INITIAL_GAME_COVER_META: Record<string, GameCoverSearchMeta> = {
  'prod-101': {
    id: 'prod-101',
    imageUrl: '/assets/aistudio/17953700156886937337842040953980_37fb7716.jpg',
    detectedTitleEn: 'God of War Ragnarök (PS5)',
    detectedTitleAr: 'غود أوف وور راغناروك (PS5)',
    printedText: 'PS5 GOD OF WAR RAGNAROK Santa Monica Studio PlayStation Studios PEGI 18',
    characters: [
      'Kratos',
      'Atreus',
      'Freya',
      'Thor',
      'Odin',
      'Mimir',
      'Brok',
      'Sindri',
      'كريتوس',
      'كراتوس',
      'أتريوس',
      'اتريوس',
      'فريا',
      'ثور',
      'أودين',
      'ميمير',
    ],
    dialectAliases: [
      'جود اوف وار',
      'قود اوف وار',
      'غود اوف وور',
      'راغناروك',
      'راجناروك',
      'كريتوس',
      'لعبة كريتوس',
      'إله الحرب',
      'اله الحرب',
      'لعبة الفاس',
      'الراجل القرع',
      'شريط فايس 5',
      'ديسك ps5',
    ],
    multilingualAliases: [
      'God of War Ragnarok',
      'God of War Ragnarök',
      'God of War PS5',
      'Dieu de la guerre Ragnarok',
      'Dios de la guerra Ragnarok',
      'Кратос Рагнарёк',
      'ゴッドオブウォー ラグナロク',
      '战神 诸神黄昏',
    ],
  },
  'prod-102': {
    id: 'prod-102',
    imageUrl: '/assets/aistudio/17953704374788162186351183287862_696deeda.jpg',
    detectedTitleEn: 'Split Fiction (PS5)',
    detectedTitleAr: 'سبليت فيكشن Split Fiction (PS5)',
    printedText: 'PS5 SPLIT FICTION TWO PLAYER CO-OP ONLY COOP A DEUX UNIQUEMENT FROM THE MAKERS OF IT TAKES TWO hazelight EA ORIGINALS PEGI 16',
    characters: [
      'Mio',
      'Mio Hudson',
      'Zoe',
      'Zoe Foster',
      'ميو',
      'ميو هدسون',
      'زوي',
      'زوي فوستر',
    ],
    dialectAliases: [
      'سبليت فيكشن',
      'سبلت فكشن',
      'سبليت فكشن',
      'لعبة ميو وزوي',
      'لعبة البنتين',
      'لعبة اثنين',
      'لعبة تعاونية',
      'شريط لاعبين',
      'شريط كو اوب',
      'من صناع ات تيكس تو',
      'ات تيكس تو',
      'شريط فايس 5',
      'ديسك ps5',
    ],
    multilingualAliases: [
      'Split Fiction',
      'Split Fiction PS5',
      'Hazelight Split Fiction',
      'It Takes Two makers',
      'Coop a deux uniquement',
      'Two player co-op',
      'Сплит Фикшн',
      'スプリット・フィクション',
      '双影奇境',
    ],
  },
  'prod-103': {
    id: 'prod-103',
    imageUrl: '/assets/aistudio/17953734556405298085342328337060_2e8fd276.jpg',
    detectedTitleEn: "Marvel's Spider-Man 2 (PS5)",
    detectedTitleAr: "مارفل سبايدرمان 2 Spider-Man 2 (PS5)",
    printedText: 'PS5 MARVEL SPIDER-MAN 2 INSOMNIAC GAMES PLAYSTATION STUDIOS PEGI 16',
    characters: [
      'Peter Parker',
      'Miles Morales',
      'Spider-Man',
      'Venom',
      'Kraven',
      'بيتر باركر',
      'مايلز موراليس',
      'سبايدرمان',
      'فينوم',
      'كرافن',
    ],
    dialectAliases: [
      'سبايدرمان 2',
      'سبايدر مان 2',
      'سبايدرمان',
      'الرجل العنكبوت 2',
      'الرجل العنكبوت',
      'مايلز موراليس',
      'بيتر باركر',
      'فينوم',
      'شريط فايس 5',
      'ديسك ps5',
    ],
    multilingualAliases: [
      "Marvel's Spider-Man 2",
      'Spider-Man 2 PS5',
      'Spiderman 2',
      'Insomniac Games',
      'Hombre Arana 2',
      'Человек-паук 2',
      'スパイダーマン2',
      '漫威蜘蛛侠2',
    ],
  },
  'prod-104': {
    id: 'prod-104',
    imageUrl: '/assets/aistudio/17953743988422621913351267776420_02ae9d92.jpg',
    detectedTitleEn: 'Black Myth: Wukong (PS5)',
    detectedTitleAr: 'بلاك ميث ووكونغ Black Myth: Wukong (PS5)',
    printedText: 'PS5 BLACK MYTH WUKONG INCLUDES DELUXE EDITION UPGRADE GAME SCIENCE ESRB T TEEN ADOLESCENTS',
    characters: [
      'Sun Wukong',
      'Wukong',
      'The Destined One',
      'Monkey King',
      'Erlang Shen',
      'سون ووكونغ',
      'ووكونغ',
      'ملك القردة',
      'المختار',
    ],
    dialectAliases: [
      'بلاك ميث ووكونغ',
      'بلاك ميث',
      'الاسطورة السوداء',
      'الأسطورة السوداء',
      'ووكونغ',
      'وكونغ',
      'وكونج',
      'ملك القردة',
      'لعبة القرد',
      'القرد',
      'ديلوكس اديشن',
      'شريط فايس 5',
      'ديسك ps5',
    ],
    multilingualAliases: [
      'Black Myth Wukong',
      'Black Myth: Wukong',
      'Black Myth Wukong PS5',
      'Game Science',
      'Deluxe Edition Upgrade',
      '黑神话：悟空',
      '黒神話：悟空',
      'Чёрный миф: Укун',
    ],
  },
  'prod-105': {
    id: 'prod-105',
    imageUrl: '/assets/aistudio/1795374721398807696073013698212_f64f0c88.jpg',
    detectedTitleEn: 'Resident Evil 4 (PS5)',
    detectedTitleAr: 'ريزدنت إيفل 4 Resident Evil 4 (PS5)',
    printedText: 'PS5 RESIDENT EVIL 4 CAPCOM PEGI 18',
    characters: [
      'Leon S. Kennedy',
      'Leon Kennedy',
      'Ashley Graham',
      'Ada Wong',
      'Jack Krauser',
      'Osmund Saddler',
      'Luis Serra',
      'ليون كينيدي',
      'آشلي غراهام',
      'ايدا وونغ',
      'كراوزر',
      'سادلر',
    ],
    dialectAliases: [
      'ريزدنت ايفل 4',
      'ريزدنت إيفل 4',
      'رزدنت ايفل 4',
      'ريزدنت ايفل',
      'الشر المقيم 4',
      'لعبة ليون',
      'لعبة الزومبي',
      'ليون كينيدي',
      'كابكوم',
      'شريط فايس 5',
      'ديسك ps5',
    ],
    multilingualAliases: [
      'Resident Evil 4',
      'Resident Evil 4 Remake',
      'RE4 PS5',
      'RE4 Remake',
      'Biohazard RE:4',
      'Capcom',
      'バイオハザード RE:4',
      '生化危机4',
      'Обитель зла 4',
    ],
  },
  'prod-106': {
    id: 'prod-106',
    imageUrl: '/assets/aistudio/17953749578988854807281263073432_41e6d35f.jpg',
    detectedTitleEn: 'Ghost of Yōtei (PS5)',
    detectedTitleAr: 'شبح يوتيه Ghost of Yōtei (PS5)',
    printedText: 'PS5 شبح يوتيه مناسب لعمر 18 فما فوق GCAM SUCKER PUNCH PLAYSTATION STUDIOS',
    characters: [
      'Atsu',
      'أتسو',
      'اتسو',
    ],
    dialectAliases: [
      'شبح يوتيه',
      'شبح يوتي',
      'غوست اوف يوتيه',
      'غوست اوف يوتي',
      'جوست اوف يوتيه',
      'لعبة الساموراي',
      'لعبة السيوف',
      'أتسو',
      'شريط فايس 5',
      'ديسك ps5',
    ],
    multilingualAliases: [
      'Ghost of Yotei',
      'Ghost of Yōtei',
      'Ghost of Yotei PS5',
      'Sucker Punch Productions',
      'PlayStation Studios',
      'ゴースト・オブ・ヨウテイ',
      '羊蹄山之魂',
      'Призрак Ётэй',
    ],
  },
  'prod-107': {
    id: 'prod-107',
    imageUrl: '/assets/aistudio/1795375144763731702835728932806_27b8c6a6.jpg',
    detectedTitleEn: 'Elden Ring (PS5)',
    detectedTitleAr: 'إيلدن رينج Elden Ring (PS5)',
    printedText: 'PS5 ELDEN RING BANDAI NAMCO ENTERTAINMENT PEGI 16 FROMSOFTWARE',
    characters: [
      'Malenia',
      'Radahn',
      'Ranni',
      'Melina',
      'Godfrey',
      'The Tarnished',
      'Margit',
      'مالينيا',
      'رادان',
      'راني',
      'ميلينا',
      'غودفري',
    ],
    dialectAliases: [
      'ايلدن رينج',
      'إيلدن رينج',
      'إلدن رينغ',
      'الدن رينغ',
      'ايلدن رينق',
      'خاتم ايلدن',
      'مالينيا',
      'رادان',
      'فروم سوفتوير',
      'لعبة السولز',
      'سولز',
      'شريط فايس 5',
      'ديسك ps5',
    ],
    multilingualAliases: [
      'Elden Ring',
      'Elden Ring PS5',
      'FromSoftware',
      'Bandai Namco Entertainment',
      'Элден Ринг',
      'エルデンリング',
      '艾尔登法环',
    ],
  },
  'prod-108': {
    id: 'prod-108',
    imageUrl: '/assets/aistudio/1795375368964819549821319470829_8a7a4089.jpg',
    detectedTitleEn: 'Minecraft + 3500 Tokens (PS5)',
    detectedTitleAr: 'ماين كرافت + 3500 توكنز Minecraft (PS5)',
    printedText: 'PS5 MINECRAFT MOJANG STUDIOS +3500 TOKENS PEGI 7',
    characters: [
      'Steve',
      'Alex',
      'Creeper',
      'Allay',
      'ستيف',
      'أليكس',
      'اليكس',
      'كريبر',
    ],
    dialectAliases: [
      'ماين كرافت',
      'ماينكرافت',
      'مانكرافت',
      'ستيف',
      'اليكس',
      'أليكس',
      'كريبر',
      'لعبة المكعبات',
      'شريط فايس 5',
      'ديسك ps5',
    ],
    multilingualAliases: [
      'Minecraft',
      'Minecraft PS5',
      'Minecraft 3500 Tokens',
      'Mojang Studios',
      'Майнкрафт',
      'マインクラフト',
      '我的世界',
    ],
  },
  'prod-109': {
    id: 'prod-109',
    imageUrl: '/assets/aistudio/17953756228746025563754317076883_dcc9f52a.jpg',
    detectedTitleEn: "Ghost of Tsushima Director's Cut (PS5)",
    detectedTitleAr: "شبح تسوشيما Ghost of Tsushima Director's Cut (PS5)",
    printedText: "PS5 GHOST OF TSUSHIMA DIRECTOR'S CUT PLAYSTATION STUDIOS SUCKER PUNCH SUITABLE FOR 18",
    characters: [
      'Jin Sakai',
      'Lord Shimura',
      'Khotun Khan',
      'Yuna',
      'Kenji',
      'Masako Adachi',
      'Ishikawa',
      'جين ساكاي',
      'اللورد شيمورا',
      'خوتون خان',
      'يونا',
      'كينجي',
    ],
    dialectAliases: [
      'شبح تسوشيما',
      'شبح سوشيما',
      'غوست اوف تسوشيما',
      'جوست اوف تسوشيما',
      'تسوشيما',
      'جين ساكاي',
      'الشبح',
      'ساموراي',
      'لعبة الساموراي',
      'دايركتورز كت',
      'مناسب لعمر 18',
      'شريط فايس 5',
      'ديسك ps5',
    ],
    multilingualAliases: [
      'Ghost of Tsushima',
      "Ghost of Tsushima Director's Cut",
      'Ghost of Tsushima PS5',
      'Sucker Punch',
      'PlayStation Studios',
      'Iki Island',
      'Призрак Цусимы',
      '対馬の幽霊',
      '对马岛之魂',
    ],
  },
  'prod-110': {
    id: 'prod-110',
    imageUrl: '/assets/aistudio/17953765608991033939660439316053_4ac40861.jpg',
    detectedTitleEn: 'Horizon Forbidden West (PS5)',
    detectedTitleAr: 'هورايزن فوربيدن ويست Horizon Forbidden West (PS5)',
    printedText: 'PS5 HORIZON II FORBIDDEN WEST PLAYSTATION STUDIOS GUERRILLA PEGI 16',
    characters: [
      'Aloy',
      'Sylens',
      'Varl',
      'Erend',
      'Beta',
      'Tilda',
      'Sunwing',
      'ألوي',
      'إلوي',
      'الوي',
      'سايلنس',
      'فارل',
    ],
    dialectAliases: [
      'هورايزن',
      'هورازين',
      'هورايزن 2',
      'هورايزن فوربيدن ويست',
      'الغرب المحظور',
      'فوربيدن ويست',
      'ألوي',
      'إلوي',
      'الوي',
      'الديناصورات الالية',
      'غوريلا',
      'شريط فايس 5',
      'ديسك ps5',
    ],
    multilingualAliases: [
      'Horizon Forbidden West',
      'Horizon 2',
      'Horizon II Forbidden West',
      'Horizon PS5',
      'Guerrilla Games',
      'PlayStation Studios',
      'Горизонт Запретный Запад',
      'ホライゾン フォビドゥン ウエスト',
      '地平线 西之绝境',
    ],
  },
  'prod-111': {
    id: 'prod-111',
    imageUrl: '/assets/aistudio/17953766932437588030555491381370_e17ee13f.jpg',
    detectedTitleEn: 'Call of Duty: Black Ops 7 (PS5)',
    detectedTitleAr: 'كول أوف ديوتي بلاك أوبس 7 Call of Duty: Black Ops 7 (PS5)',
    printedText: 'PS5 CALL OF DUTY BLACK OPS 7 PEGI 18 INTERNET REQUIRED REQUIRES CONTENT DOWNLOAD',
    characters: [
      'David Mason',
      'Frank Woods',
      'Raul Menendez',
      'Russell Adler',
      'ديفيد ميسون',
      'فرانك وودز',
      'راؤول مينينديز',
      'أدلر',
    ],
    dialectAliases: [
      'بلاك اوبس 7',
      'بلاك أوبس 7',
      'بلاك اوبس',
      'كول اوف ديوتي بلاك اوبس 7',
      'كول اوف ديوتي 7',
      'كول اوف ديوتي',
      'كود 7',
      'كود بلاك اوبس',
      'كود',
      'ديفيد ميسون',
      'وودز',
      'زومبي',
      'شريط فايس 5',
      'ديسك ps5',
    ],
    multilingualAliases: [
      'Call of Duty Black Ops 7',
      'Black Ops 7',
      'COD Black Ops 7',
      'COD BO7',
      'BO7',
      'Treyarch',
      'Activision',
      'Кол оф Дьюти Блэк Опс 7',
      'コール オブ デューティ ブラックオプス 7',
      '使命召唤 黑色行动7',
    ],
  },
  'prod-112': {
    id: 'prod-112',
    imageUrl: '/assets/aistudio/17953768510355129439999938730168_cbe921d7.jpg',
    detectedTitleEn: 'EA SPORTS FC 27 (PS5)',
    detectedTitleAr: 'إي إيه سبورتس إف سي 27 EA SPORTS FC 27 (PS5)',
    printedText: 'PS5 EA SPORTS FC 27 THE GROUNDS UEFA CHAMPIONS LEAGUE PREMIER LEAGUE RSL SUITABLE FOR 3',
    characters: [
      'Kylian Mbappe',
      'Jude Bellingham',
      'Vinicius Junior',
      'Erling Haaland',
      'كيليان مبابي',
      'مبابي',
      'بيلينجهام',
      'فينيسيوس',
      'هالاند',
    ],
    dialectAliases: [
      'فيفا 27',
      'فيفا',
      'اف سي 27',
      'إف سي 27',
      'اي اي سبورتس اف سي 27',
      'كرة القدم',
      'كورة',
      'فوت',
      'البالون',
      'مبابي',
      'كيليان مبابي',
      'ريال مدريد',
      'مناسب لعمر 3',
      'شريط فايس 5',
      'ديسك ps5',
    ],
    multilingualAliases: [
      'EA SPORTS FC 27',
      'EA FC 27',
      'FC 27',
      'FC27',
      'FIFA 27',
      'The Grounds',
      'EA Sports',
      'Electronic Arts',
      'ИГРЫ ФК 27',
      'イーエースポーツ FC 27',
    ],
  },
  'prod-113': {
    id: 'prod-113',
    imageUrl: '/assets/aistudio/17953770013928007558823002669305_220bb66a.jpg',
    detectedTitleEn: 'WWE 2K23 (PS5)',
    detectedTitleAr: 'مصارعة المحترفين WWE 2K23 (PS5)',
    printedText: 'PS5 WWE 2K23 2K JOHN CENA U C ME مناسب لعمر 18 فما فوق GCAM',
    characters: [
      'John Cena',
      'Roman Reigns',
      'Cody Rhodes',
      'Brock Lesnar',
      'Undertaker',
      'The Rock',
      'جون سينا',
      'رومان رينز',
      'كودي رودز',
      'أندرتيكر',
      'ذا روك',
    ],
    dialectAliases: [
      'مصارعة',
      'مصارعه',
      'مصارعة حرة',
      'لعبة المصارعة',
      'دبليو دبليو اي',
      'دبليو دبليو إي 2K23',
      'جون سينا',
      'رومان رينز',
      'كودي رودز',
      'أندرتيكر',
      'مناسب لعمر 18',
      'شريط فايس 5',
      'ديسك ps5',
    ],
    multilingualAliases: [
      'WWE 2K23',
      'WWE 2K',
      'WWE',
      '2K23',
      '2K Sports',
      'Visual Concepts',
      'John Cena',
      'Рестлинг WWE 2K23',
      'WWE 2K23 プロレス',
    ],
  },
  'prod-114': {
    id: 'prod-114',
    imageUrl: '/assets/aistudio/17953771999338094231159376584067_ceda79fb.jpg',
    detectedTitleEn: 'Onimusha: Way of the Sword (PS5)',
    detectedTitleAr: 'أونيموشا: طريق السيف Onimusha: Way of the Sword (PS5)',
    printedText: 'PS5 ONIMUSHA WAY OF THE SWORD CAPCOM PEGI 18',
    characters: [
      'Miyamoto Musashi',
      'Oni Gauntlet',
      'مياموتو موساشي',
      'موساشي',
      'قفاز الأوني',
    ],
    dialectAliases: [
      'أونيموشا',
      'اونيموشا',
      'طريق السيف',
      'أونيموشا طريق السيف',
      'مياموتو موساشي',
      'موساشي',
      'ساموراي',
      'لعبة السيوف',
      'شريط فايس 5',
      'ديسك ps5',
    ],
    multilingualAliases: [
      'Onimusha Way of the Sword',
      'Onimusha',
      'Way of the Sword',
      'Onimusha PS5',
      'Capcom',
      '鬼武者 Way of the Sword',
      '鬼武者',
      'Онимуша',
    ],
  },
  'prod-115': {
    id: 'prod-115',
    imageUrl: '/assets/aistudio/17954768328615124927625512998069_f6889f31.jpg',
    detectedTitleEn: 'God of War (PS4)',
    detectedTitleAr: 'غود أوف وور God of War (PS4)',
    printedText: 'PS4 Only On PlayStation GOD OF WAR Santa Monica Studio PEGI 18',
    characters: [
      'Kratos',
      'Atreus',
      'Baldur',
      'Freya',
      'Mimir',
      'Brok',
      'Sindri',
      'كريتوس',
      'كراتوس',
      'أتريوس',
      'اتريوس',
      'فريا',
      'ميمير',
    ],
    dialectAliases: [
      'جود اوف وار',
      'قود اوف وار',
      'غود اوف وور',
      'جود اوف وار 4',
      'كريتوس',
      'لعبة كريتوس',
      'إله الحرب',
      'اله الحرب',
      'لعبة الفاس',
      'الراجل القرع',
      'شريط فايس 4',
      'ديسك ps4',
    ],
    multilingualAliases: [
      'God of War',
      'God of War 2018',
      'God of War 4',
      'God of War PS4',
      'Santa Monica Studio',
      'Dieu de la guerre',
      'Dios de la guerra',
      'Кратос',
      'ゴッドオブウォー',
      '战神',
    ],
  },
  'prod-116': {
    id: 'prod-116',
    imageUrl: '/assets/aistudio/17954770935023635606274981084555_464dc787.jpg',
    detectedTitleEn: 'Rise of the Tomb Raider: 20 Year Celebration (PS4)',
    detectedTitleAr: 'رايز أوف ذا تومب رايدر Rise of the Tomb Raider (PS4)',
    printedText:
      'PS4 RISE OF THE TOMB RAIDER 20 YEAR CELEBRATION OVER 75 BEST OF NOMINATIONS AND AWARDS CRYSTAL DYNAMICS SQUARE ENIX LARA CROFT 20 YEARS OF AN ICON TOMB RAIDER PEGI 18',
    characters: [
      'Lara Croft',
      'Jonah Maiava',
      'Ana',
      'Konstantin',
      'Jacob',
      'لارا كروفت',
      'جونا',
      'آنا',
      'كونستانتين',
      'جاكوب',
    ],
    dialectAliases: [
      'تومب رايدر',
      'توم رايدر',
      'رايز اوف ذا تومب رايدر',
      'لارا كروفت',
      'لعبة لارا كروفت',
      'لارا',
      'صعود تومب رايدر',
      'نهوض تومب رايدر',
      'شريط تومب رايدر',
      'ديسك ps4',
    ],
    multilingualAliases: [
      'Rise of the Tomb Raider',
      'Rise of the Tomb Raider: 20 Year Celebration',
      'Tomb Raider',
      '20 Year Celebration',
      'Lara Croft',
      'Crystal Dynamics',
      'Square Enix',
      'Tomb Raider PS4',
      'Лара Крофт',
      'トゥームレイダー',
      '古墓丽影',
    ],
  },
  'prod-117': {
    id: 'prod-117',
    imageUrl: '/assets/aistudio/17954774733475418118622663708709_30a3e82a.jpg',
    detectedTitleEn: 'The Last of Us Part II (PS4)',
    detectedTitleAr: 'ذا لاست أوف أس الجزء الثاني The Last of Us Part II (PS4)',
    printedText: 'PS4 Only On PlayStation THE LAST OF US PART II NAUGHTY DOG PEGI 18 PROVISIONAL',
    characters: [
      'Ellie',
      'Abby',
      'Joel',
      'Dina',
      'Tommy',
      'Jesse',
      'إيلي',
      'ايلي',
      'آبي',
      'ابي',
      'جويل',
      'جول',
      'دينا',
    ],
    dialectAliases: [
      'ذا لاست اوف اس',
      'ذا لاست اوف اس 2',
      'لاست اوف اس 2',
      'لاست اوف اس الجزء الثاني',
      'اخرنا 2',
      'آخرنا 2',
      'لعبة ايلي',
      'لعبة إيلي',
      'ايلي',
      'نوتي دوغ',
      'شريط لاست اوف اس',
      'ديسك ps4',
    ],
    multilingualAliases: [
      'The Last of Us Part II',
      'The Last of Us Part 2',
      'The Last of Us 2',
      'The Last of Us',
      'TLOU2',
      'TLOU 2',
      'TLOU',
      'Naughty Dog',
      'The Last of Us PS4',
      'Одни из нас 2',
      'ラストオブアス2',
      '最后生还者2',
    ],
  },
};

const INITIAL_GAME_COVER_META: Record<string, GameCoverSearchMeta> = Object.fromEntries(
  Object.entries(RAW_INITIAL_GAME_COVER_META).map(([key, meta]) => [
    key,
    {
      ...meta,
      imageUrl: resolveLocalAssetUrl(meta.imageUrl),
    },
  ]),
);

function normalizeStoredProduct(item: Product): Product {
  const inferredOrigin: ProductOrigin =
    item.origin ?? (item.section?.startsWith('local-') ? 'local' : 'imported');
  return {
    ...item,
    imageUrl: resolveLocalAssetUrl(item.imageUrl),
    origin: inferredOrigin,
  };
}

function hasValidImage(item: Product): boolean {
  return Boolean(item && item.imageUrl && item.imageUrl.trim().length > 0);
}

function mergeNewDefaultProducts(stored: Product[]): Product[] {
  const customItems = stored
    .filter((item) => item?.id?.startsWith('custom-'))
    .map(normalizeStoredProduct)
    .filter(hasValidImage);
  const freshDefaults = INITIAL_PRODUCTS.filter(hasValidImage);
  return [...customItems, ...freshDefaults];
}

export default function App() {
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const rawV3 = localStorage.getItem(STORAGE_PRODUCTS_KEY);
      if (rawV3) {
        const parsed = JSON.parse(rawV3) as Product[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return mergeNewDefaultProducts(parsed);
        }
      }

      const rawV2 = localStorage.getItem(STORAGE_PRODUCTS_KEY_V2);
      if (rawV2) {
        const parsedV2 = JSON.parse(rawV2) as Product[];
        if (Array.isArray(parsedV2) && parsedV2.length > 0) {
          const prevProd8 = parsedV2.find((p) => p.id === 'prod-8');
          const customFromV2 = parsedV2
            .filter((p) => p.id.startsWith('custom-'))
            .map(normalizeStoredProduct)
            .filter(hasValidImage);
          const merged = INITIAL_PRODUCTS.map((item) => {
            if (item.id === 'prod-8' && prevProd8) {
              return {
                ...item,
                title:
                  prevProd8.title && prevProd8.title !== 'منتج جديد مختار (AliExpress)'
                    ? prevProd8.title
                    : item.title,
                priceDa: prevProd8.priceDa || item.priceDa,
                priceFormatted:
                  prevProd8.priceDa > 0 ? prevProd8.priceFormatted : item.priceFormatted,
                imageUrl: prevProd8.imageUrl || item.imageUrl,
              };
            }
            return item;
          }).filter(hasValidImage);
          return [...customFromV2, ...merged];
        }
      }

      const rawV1 = localStorage.getItem(STORAGE_PRODUCTS_KEY_V1);
      if (rawV1) {
        const parsedV1 = JSON.parse(rawV1) as Product[];
        if (Array.isArray(parsedV1)) {
          const customFromV1 = parsedV1
            .filter((p) => p.id.startsWith('custom-'))
            .map(normalizeStoredProduct)
            .filter(hasValidImage);
          return [...customFromV1, ...INITIAL_PRODUCTS.filter(hasValidImage)];
        }
      }
    } catch {
      // Fallback to initial catalog
    }
    return INITIAL_PRODUCTS.filter(hasValidImage);
  });

  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_SAVED_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as string[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage read errors
    }
    return [];
  });

  const [activeView, setActiveView] = useState<'main' | 'noon' | 'temu' | 'play' | 'stores'>(() => {
    const hash = window.location.hash;
    if (hash === '#signature-perfumes' || hash === '#daily-deals') {
      return 'noon';
    }
    if (hash === '#temu-products' || hash === '#temu' || hash === '#temu-showcase') {
      return 'temu';
    }
    if (hash === '#play-and-discover' || hash === '#games-section') {
      return 'play';
    }
    if (hash === '#brand-stores' || hash === '#stores') {
      return 'stores';
    }
    return 'main';
  });
  const [playInitialGame, setPlayInitialGame] = useState<LaunchedPlayGame | null>(null);

  const [fragrances] = useState<FragranceItem[]>(INITIAL_FRAGRANCES);

  const [visitorCountry, setVisitorCountry] = useState<string>(() =>
    getInitialVisitorCountry(),
  );
  const [lang, setLang] = useState<StoreLang>(() => getInitialStoreLang());
  const [currency, setCurrency] = useState<StoreCurrency>(() =>
    getInitialStoreCurrency(getInitialStoreLang()),
  );
  const [liveFxRates, setLiveFxRates] = useState<Record<string, number>>(() =>
    getRuntimeFxRates(),
  );
  const [translatedCatalog, setTranslatedCatalog] = useState<
    Record<string, TranslatedProductCopy>
  >({});
  const [gameCoverMeta, setGameCoverMeta] = useState<
    Record<string, GameCoverSearchMeta>
  >(() => {
    try {
      const raw = localStorage.getItem(STORAGE_COVER_OCR_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, GameCoverSearchMeta>;
        if (parsed && typeof parsed === 'object') {
          return { ...INITIAL_GAME_COVER_META, ...parsed };
        }
      }
    } catch {
      // Ignore storage read error
    }
    return { ...INITIAL_GAME_COVER_META };
  });

  const isAr = isArabicLang(lang);
  const isEn = !isAr;
  const isRtl = isRtlLang(lang);
  const currencyMeta = useMemo(() => getCurrencyOption(currency), [currency]);

  const [originFilter, setOriginFilter] = useState<OriginFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [sortMode, setSortMode] = useState<SortMode>('default');
  const [searchQuery, setSearchQuery] = useState('');
  const [catalogSearchDraft, setCatalogSearchDraft] = useState('');
  const deferredCatalogDraft = useDeferredValue(catalogSearchDraft);
  const catalogDebounceRef = useRef<number | null>(null);
  const [isCatalogSearchFocused, setIsCatalogSearchFocused] = useState(false);
  const catalogSearchInputRef = useRef<HTMLInputElement | null>(null);

  const applySearchQueryNow = useCallback((nextValue: string) => {
    if (catalogDebounceRef.current !== null) {
      window.clearTimeout(catalogDebounceRef.current);
      catalogDebounceRef.current = null;
    }
    setCatalogSearchDraft(nextValue);
    startTransition(() => {
      setSearchQuery(nextValue);
    });
  }, []);

  useEffect(() => {
    return () => {
      if (catalogDebounceRef.current !== null) {
        window.clearTimeout(catalogDebounceRef.current);
      }
    };
  }, []);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [isSavedDrawerOpen, setIsSavedDrawerOpen] = useState(false);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [ambientLights, setAmbientLights] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LIGHTS_KEY);
      if (saved !== null) return saved === 'true';
    } catch {
      // Ignore storage read errors
    }
    return true;
  });

  const [storeTheme, setStoreTheme] = useState<StoreThemeId>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_STORE_THEME_KEY);
      const valid = normalizeClientStoreTheme(saved);
      if (valid) return valid;
    } catch {
      // Ignore storage read errors
    }
    return 'obsidian';
  });

  const [compareIds, setCompareIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_COMPARE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as string[];
        if (Array.isArray(parsed)) return parsed.slice(0, 4);
      }
    } catch {
      // Ignore storage read errors
    }
    return [];
  });

  const [recentIds, setRecentIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_RECENT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as string[];
        if (Array.isArray(parsed)) return parsed.slice(0, 6);
      }
    } catch {
      // Ignore storage read errors
    }
    return [];
  });

  const notify = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 2600);
  }, []);

  const handleSelectLang = useCallback(
    (nextLang: string) => {
      const clean = nextLang.trim();
      const langMeta = getLanguageOption(clean);
      const regionLang = resolveLangForCountryCode(visitorCountry);
      const autoCurr = (
        clean === regionLang
          ? resolveCurrencyForCountryCode(visitorCountry)
          : langMeta.defaultCurrency || 'USD'
      ).toUpperCase();
      setLang(clean);
      saveManualLanguagePreference(clean);
      setCurrency(autoCurr);
      saveManualCurrencyPreference(autoCurr);
      const currInfo = getCurrencyOption(autoCurr);
      const displayFlag =
        clean === regionLang ? countryCodeToFlag(visitorCountry) : langMeta.flag;
      notify(
        isArabicLang(clean)
          ? `${displayFlag} تم تحويل المتجر إلى ${langMeta.nativeName} (${currInfo.code})`
          : `${displayFlag} ${langMeta.nativeName} · ${currInfo.code} (${currInfo.symbol})`,
      );
    },
    [notify, visitorCountry],
  );

  const handleSelectCurrency = useCallback(
    (nextCurr: string) => {
      const upper = nextCurr.trim().toUpperCase();
      setCurrency(upper);
      saveManualCurrencyPreference(upper);
      const currInfo = getCurrencyOption(upper);
      notify(
        isArabicLang(lang)
          ? `تم تحويل جميع الأسعار إلى ${currInfo.nameAr} (${currInfo.code})`
          : `All prices converted to ${currInfo.nameEn} (${currInfo.code} ${currInfo.symbol})`,
      );
    },
    [lang, notify],
  );

  const handleSelectRegion = useCallback(
    (countryCode: string) => {
      const upper = countryCode.trim().toUpperCase();
      if (!/^[A-Z]{2}$/.test(upper)) return;
      const nextLang = resolveLangForCountryCode(upper);
      const nextCurr = resolveCurrencyForCountryCode(upper);
      setVisitorCountry(upper);
      setLang(nextLang);
      setCurrency(nextCurr);
      saveManualRegionPreference(upper);
      saveManualLanguagePreference(nextLang);
      saveManualCurrencyPreference(nextCurr);
      const flag = countryCodeToFlag(upper);
      const countryName = getCountryDisplayName(upper, nextLang);
      const currInfo = getCurrencyOption(nextCurr);
      notify(
        isArabicLang(nextLang)
          ? `${flag} تم ضبط المتجر لمنطقة ${countryName} · العملة ${currInfo.code}`
          : `${flag} Store adapted for ${countryName} · ${currInfo.code} (${currInfo.symbol})`,
      );
    },
    [notify],
  );

  const handleResetAutoRegion = useCallback(() => {
    clearManualLocaleOverrides();
    detectVisitorCountryCode(undefined, { bypassCache: true }).then((countryCode) => {
      const resolved = countryCode || getInitialVisitorCountry();
      const nextLang = resolveLangForCountryCode(resolved);
      const nextCurr = resolveCurrencyForCountryCode(resolved);
      setVisitorCountry(resolved);
      setLang(nextLang);
      setCurrency(nextCurr);
      const flag = countryCodeToFlag(resolved);
      const countryName = getCountryDisplayName(resolved, nextLang);
      notify(
        isArabicLang(nextLang)
          ? `${flag} تم التحديث التلقائي حسب موقعك: ${countryName} (${nextCurr})`
          : `${flag} Auto-synced to ${countryName} (${nextCurr})`,
      );
    });
  }, [notify]);

  const toggleLang = useCallback(() => {
    handleSelectLang(isArabicLang(lang) ? 'en' : 'ar');
  }, [handleSelectLang, lang]);

  const handleRobotStoreLocaleChange = useCallback(
    (action: { language?: string; currency?: string; theme?: string }) => {
      const nextLang = action.language?.trim();
      const nextCurr = action.currency?.trim().toUpperCase();
      const nextTheme = normalizeClientStoreTheme(action.theme);

      if (nextTheme) {
        setStoreTheme(nextTheme);
      }

      if (nextLang && nextCurr) {
        const langMeta = getLanguageOption(nextLang);
        const currInfo = getCurrencyOption(nextCurr);
        setLang(nextLang);
        saveManualLanguagePreference(nextLang);
        setCurrency(nextCurr);
        saveManualCurrencyPreference(nextCurr);
        notify(
          isArabicLang(nextLang)
            ? `${langMeta.flag} تم تحويل المتجر إلى ${langMeta.nativeName} · ${currInfo.code} (${currInfo.symbol})`
            : `${langMeta.flag} ${langMeta.nativeName} · ${currInfo.code} (${currInfo.symbol})`,
        );
        return;
      }
      if (nextLang) {
        handleSelectLang(nextLang);
        return;
      }
      if (nextCurr) {
        handleSelectCurrency(nextCurr);
        return;
      }
      if (nextTheme) {
        const themeMeta = STORE_THEME_METADATA[nextTheme];
        notify(
          isArabicLang(lang)
            ? `🎨 تم تغيير لون المتجر إلى ${themeMeta.nameAr}`
            : `🎨 Store theme changed to ${themeMeta.nameEn}`,
        );
      }
    },
    [handleSelectCurrency, handleSelectLang, lang, notify],
  );

  const didMountViewRef = useRef(false);

  useEffect(() => {
    document.documentElement.dataset.storeTheme = storeTheme;
    try {
      localStorage.setItem(STORAGE_STORE_THEME_KEY, storeTheme);
    } catch {
      // Ignore storage write errors
    }
  }, [storeTheme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    document.body.dir = isRtl ? 'rtl' : 'ltr';
    document.documentElement.dataset.region = visitorCountry;
    document.documentElement.dataset.regionZone = getRegionZone(visitorCountry);
    document.documentElement.dataset.layout = isRtl ? 'rtl' : 'ltr';
    document.title = isAr
      ? 'OmniMarket Global — السوق الشامل للمنتجات المحلية والمستوردة'
      : 'OmniMarket Global — Curated Imported Deals, Tech & Noon Showcase';
  }, [lang, isRtl, isAr, visitorCountry]);

  useEffect(() => {
    let active = true;
    let lastCheckedAt = 0;

    const syncRates = (force = false) => {
      const now = Date.now();
      if (!force && now - lastCheckedAt < 60_000) return;
      lastCheckedAt = now;
      refreshLiveExchangeRates().then((rates) => {
        if (active && rates && Object.keys(rates).length > 0) {
          setLiveFxRates(rates);
        }
      });
    };

    syncRates(true);
    const intervalId = window.setInterval(() => syncRates(true), 15 * 60 * 1000);
    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        syncRates(false);
      }
    };
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    return () => {
      active = false;
      window.clearInterval(intervalId);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, []);

  useEffect(() => {
    if (!didMountViewRef.current) {
      didMountViewRef.current = true;
      return;
    }
    const win = window as Window & {
      dataLayer?: Array<Record<string, unknown>>;
      gtag?: (...args: unknown[]) => void;
    };
    const pagePath =
      activeView === 'noon'
        ? '/noon-showcase'
        : activeView === 'temu'
          ? '/temu-products'
          : activeView === 'play'
            ? '/games-section'
            : activeView === 'stores'
              ? '/brand-stores'
              : '/';
    win.dataLayer = win.dataLayer || [];
    win.dataLayer.push({
      event: 'virtual_page_view',
      page_path: pagePath,
      page_title: document.title,
    });
    if (typeof win.gtag === 'function') {
      win.gtag('event', 'page_view', {
        send_to: 'G-2N36SF84RN',
        page_path: pagePath,
        page_title: document.title,
      });
    }
  }, [activeView]);

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) return;
    const timer = window.setTimeout(() => {
      const win = window as Window & { gtag?: (...args: unknown[]) => void };
      if (typeof win.gtag === 'function') {
        win.gtag('event', 'search', {
          send_to: 'G-2N36SF84RN',
          search_term: trimmed,
        });
      }
    }, 900);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const urlOverride = getUrlCountryOverride();
    const hasManualRegion = Boolean(getManualRegionPreference());
    const hasManualLang = Boolean(getManualLanguagePreference());
    const hasManualCurr = Boolean(getManualCurrencyPreference());
    if (!urlOverride && hasManualRegion && hasManualLang && hasManualCurr) return;

    const controller = new AbortController();
    detectVisitorCountryCode(controller.signal, {
      bypassCache: Boolean(urlOverride) || !hasManualRegion,
    }).then((countryCode) => {
      if (!countryCode || controller.signal.aborted) return;
      setVisitorCountry((prev) => (prev === countryCode ? prev : countryCode));
      if (urlOverride || !hasManualLang) {
        const detectedLang = resolveLangForCountryCode(countryCode);
        setLang((prev) => (prev === detectedLang ? prev : detectedLang));
      }
      if (urlOverride || !hasManualCurr) {
        const detectedCurr = resolveCurrencyForCountryCode(countryCode);
        setCurrency((prev) => (prev === detectedCurr ? prev : detectedCurr));
      }
    });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PRODUCTS_KEY, JSON.stringify(products));
    } catch {
      // Ignore quota errors
    }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore quota errors
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_COMPARE_KEY, JSON.stringify(compareIds));
    } catch {
      // Ignore quota errors
    }
  }, [compareIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_RECENT_KEY, JSON.stringify(recentIds));
    } catch {
      // Ignore quota errors
    }
  }, [recentIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LIGHTS_KEY, String(ambientLights));
    } catch {
      // Ignore quota errors
    }
  }, [ambientLights]);

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 420);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const toggleSaveProduct = (id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const toggleCompareProduct = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 4) {
        notify(
          isEn
            ? 'Comparison tray is full (max 4 items) — oldest replaced'
            : 'قائمة المقارنة ممتلئة (4 منتجات) — تم استبدال الأقدم',
        );
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  const handleOpenQuickView = (product: Product) => {
    setQuickViewProduct(product);
    setRecentIds((prev) => [product.id, ...prev.filter((id) => id !== product.id)].slice(0, 6));
  };

  const visibleProducts = useMemo(() => products.filter(hasValidImage), [products]);

  // Dynamic AI catalog localization for all world languages beyond Arabic & English
  useEffect(() => {
    const clean = lang.trim();
    if (clean === 'ar' || clean === 'en') {
      setTranslatedCatalog({});
      return;
    }

    const cacheKey = `${STORAGE_TR_CACHE_PREFIX}${clean}`;
    let cachedMap: Record<string, TranslatedProductCopy> = {};
    try {
      const raw = localStorage.getItem(cacheKey);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, TranslatedProductCopy>;
        if (parsed && typeof parsed === 'object') {
          cachedMap = parsed;
        }
      }
    } catch {
      // Ignore cache read error
    }

    setTranslatedCatalog(cachedMap);

    const missing = visibleProducts.filter((p) => !cachedMap[p.id]);
    if (missing.length === 0) return;

    let cancelled = false;
    const langMeta = getLanguageOption(clean);
    const targetLangName = langMeta.nameEn || clean;

    const translateMissingInBatches = async () => {
      const workingMap: Record<string, TranslatedProductCopy> = { ...cachedMap };
      for (let i = 0; i < missing.length; i += 20) {
        if (cancelled) return;
        const batch = missing.slice(i, i + 20).map((p) => {
          const enCopy = getLocalizedProductFields(p, 'en');
          return {
            id: p.id,
            title: enCopy.title,
            categoryLabel: enCopy.categoryLabel,
            description: enCopy.description,
          };
        });

        try {
          const res = await fetch('/api/translate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              targetLang: clean,
              targetLangName,
              items: batch,
            }),
          });
          if (!res.ok) continue;
          const data = (await res.json()) as {
            translations?: Array<{
              id: string;
              title?: string;
              categoryLabel?: string;
              description?: string;
            }>;
          };
          if (cancelled || !Array.isArray(data.translations)) continue;

          let changed = false;
          for (const tr of data.translations) {
            if (tr && tr.id && tr.title) {
              workingMap[tr.id] = {
                title: tr.title,
                categoryLabel: tr.categoryLabel,
                description: tr.description,
              };
              changed = true;
            }
          }

          if (changed && !cancelled) {
            setTranslatedCatalog({ ...workingMap });
            try {
              localStorage.setItem(cacheKey, JSON.stringify(workingMap));
            } catch {
              // Ignore quota error
            }
          }
        } catch {
          // Graceful fallback to English base copy
        }
      }
    };

    void translateMissingInBatches();

    return () => {
      cancelled = true;
    };
  }, [lang, visibleProducts]);

  // Vision OCR extraction for game discs & gaming bundles so search understands cover text in any language
  useEffect(() => {
    const gameItems = visibleProducts.filter(
      (p) =>
        (p.section === 'play-games' ||
          p.section === 'play-games-ps5' ||
          p.section === 'gaming-pc') &&
        Boolean(p.imageUrl && /^https?:\/\//i.test(p.imageUrl)),
    );

    const priorityWeight = (p: Product) => {
      if (p.section === 'play-games' || p.section === 'play-games-ps5') return 0;
      if (p.id === 'prod-96') return 1;
      return 2;
    };

    const uncached = gameItems
      .filter((p) => {
        const existing = gameCoverMeta[p.id];
        return (
          !existing ||
          existing.imageUrl !== p.imageUrl ||
          !Array.isArray(existing.characters) ||
          !Array.isArray(existing.dialectAliases)
        );
      })
      .sort((a, b) => priorityWeight(a) - priorityWeight(b));

    if (uncached.length === 0) return;

    let cancelled = false;

    const extractCoversInBatches = async () => {
      const workingMap: Record<string, GameCoverSearchMeta> = { ...gameCoverMeta };
      const batches: Array<Array<{ id: string; imageUrl: string; title: string }>> = [];
      for (let i = 0; i < uncached.length; i += 4) {
        batches.push(
          uncached.slice(i, i + 4).map((p) => ({
            id: p.id,
            imageUrl: p.imageUrl,
            title: p.title,
          })),
        );
      }

      await Promise.all(
        batches.map(async (batch) => {
          if (cancelled) return;
          try {
            const res = await fetch('/api/products/read-game-covers', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ items: batch }),
            });
            if (!res.ok) return;
            const data = (await res.json()) as {
              covers?: GameCoverSearchMeta[];
            };
            if (cancelled || !Array.isArray(data.covers)) return;

            let changed = false;
            for (const cover of data.covers) {
              if (cover && cover.id && cover.imageUrl) {
                workingMap[cover.id] = cover;
                changed = true;
              }
            }

            if (changed && !cancelled) {
              setGameCoverMeta({ ...workingMap });
              try {
                localStorage.setItem(
                  STORAGE_COVER_OCR_KEY,
                  JSON.stringify(workingMap),
                );
              } catch {
                // Ignore quota error
              }
            }
          } catch {
            // Non-fatal network fallback
          }
        }),
      );
    };

    void extractCoversInBatches();

    return () => {
      cancelled = true;
    };
    // Only re-scan when the product catalog changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visibleProducts]);

  const importedAll = useMemo(
    () => visibleProducts.filter((p) => p.origin === 'imported'),
    [visibleProducts],
  );

  const localAll = useMemo(
    () => visibleProducts.filter((p) => p.origin === 'local'),
    [visibleProducts],
  );

  useEffect(() => {
    if (localAll.length === 0 && originFilter === 'local') {
      setOriginFilter('all');
    }
  }, [localAll.length, originFilter]);

  const unifiedSearchIndex = useMemo(
    () =>
      createUnifiedSearchIndex(
        lang,
        visibleProducts,
        fragrances,
        NOON_SELECTED_PRODUCTS,
        currency,
        liveFxRates,
        translatedCatalog,
        gameCoverMeta,
      ),
    [
      lang,
      visibleProducts,
      fragrances,
      currency,
      liveFxRates,
      translatedCatalog,
      gameCoverMeta,
    ],
  );

  const indexedSearchResponse = useMemo(() => {
    const query = searchQuery.trim();
    if (!query) return null;
    return searchIndexedSiteProducts(unifiedSearchIndex, query);
  }, [unifiedSearchIndex, searchQuery]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim();

    if (!query || !indexedSearchResponse) {
      const matched = visibleProducts.filter((product) => {
        if (originFilter !== 'all' && product.origin !== originFilter) return false;
        if (categoryFilter !== 'all' && product.category !== categoryFilter) return false;
        return true;
      });
      if (sortMode === 'price-asc') {
        return [...matched].sort(
          (a, b) => getProductUsdAmount(a, liveFxRates) - getProductUsdAmount(b, liveFxRates),
        );
      }
      if (sortMode === 'price-desc') {
        return [...matched].sort(
          (a, b) => getProductUsdAmount(b, liveFxRates) - getProductUsdAmount(a, liveFxRates),
        );
      }
      return matched;
    }

    const matched = indexedSearchResponse.results
      .map((r) => (r.source === 'main' ? r.mainProduct : undefined))
      .filter((product): product is Product => {
        if (!product) return false;
        if (originFilter !== 'all' && product.origin !== originFilter) return false;
        if (categoryFilter !== 'all' && product.category !== categoryFilter) return false;
        return true;
      });

    if (sortMode === 'price-asc') {
      return [...matched].sort(
        (a, b) => getProductUsdAmount(a, liveFxRates) - getProductUsdAmount(b, liveFxRates),
      );
    }
    if (sortMode === 'price-desc') {
      return [...matched].sort(
        (a, b) => getProductUsdAmount(b, liveFxRates) - getProductUsdAmount(a, liveFxRates),
      );
    }
    return matched;
  }, [
    visibleProducts,
    originFilter,
    categoryFilter,
    sortMode,
    searchQuery,
    indexedSearchResponse,
    liveFxRates,
  ]);

  const latestProducts = useMemo(
    () => importedAll.filter((p) => p.section === 'latest'),
    [importedAll],
  );

  const featuredProducts = useMemo(
    () => importedAll.filter((p) => p.section === 'featured'),
    [importedAll],
  );

  const moreProducts = useMemo(
    () => importedAll.filter((p) => p.section === 'more'),
    [importedAll],
  );

  const womensFashionProducts = useMemo(
    () => importedAll.filter((p) => p.section === 'womens-fashion'),
    [importedAll],
  );

  const extraProducts = useMemo(
    () => importedAll.filter((p) => p.section === 'extra'),
    [importedAll],
  );

  const mobilePhonesProducts = useMemo(
    () => importedAll.filter((p) => p.section === 'mobile-phones'),
    [importedAll],
  );

  const workshopProducts = useMemo(
    () => importedAll.filter((p) => p.section === 'workshop'),
    [importedAll],
  );

  const gamingPcProducts = useMemo(
    () => importedAll.filter((p) => p.section === 'gaming-pc'),
    [importedAll],
  );

  const aiProducts = useMemo(
    () => importedAll.filter((p) => p.section === 'ai'),
    [importedAll],
  );

  const nonEmptyLocalDepartments = useMemo(
    () => LOCAL_DEPARTMENTS.filter((dept) => localAll.some((p) => p.section === dept.section)),
    [localAll],
  );

  const savedProducts = useMemo(
    () => visibleProducts.filter((p) => savedIds.includes(p.id)),
    [visibleProducts, savedIds],
  );

  const compareProducts = useMemo(
    () =>
      compareIds
        .map((id) => visibleProducts.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p)),
    [compareIds, visibleProducts],
  );

  const recentlyViewedProducts = useMemo(
    () =>
      recentIds
        .map((id) => visibleProducts.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p)),
    [recentIds, visibleProducts],
  );

  const [searchResultBucket, setSearchResultBucket] = useState<string>('all');

  useEffect(() => {
    setSearchResultBucket('all');
  }, [searchQuery]);

  const getSearchClassification = useCallback(
    (product: Product): { key: string; label: string } => {
      if (product.section === 'play-games' || product.section === 'play-games-ps5') {
        return {
          key: 'games',
          label: isEn ? 'Video Games & Discs' : 'ألعاب وأقراص الفيديو',
        };
      }
      if (product.section === 'gaming-pc') {
        if (
          !/disc drive|قارئ أقراص|controller|ذراع|قبضة|وحدة تحكم|تبريد|keyboard|mouse|لوحة مفاتيح|ماوس/i.test(
            product.title,
          ) &&
          /playstation|xbox|switch|جهاز ألعاب|حزمة/i.test(product.title)
        ) {
          return {
            key: 'consoles',
            label: isEn ? 'Gaming Consoles' : 'أجهزة الألعاب والكونسول',
          };
        }
        return {
          key: 'accessories',
          label: isEn ? 'Accessories & Gear' : 'ملحقات وأذرع تحكم',
        };
      }
      if (/قفاز|gloves/i.test(product.title)) {
        return {
          key: 'accessories',
          label: isEn ? 'Accessories & Gear' : 'ملحقات وأذرع تحكم',
        };
      }
      if (product.category === 'apparel' || product.section === 'womens-fashion') {
        const gender = inferApparelGender(product, getProductTrueIdentity(product.id));
        return gender === 'women'
          ? {
              key: 'apparel-women',
              label: isEn ? "Women's Clothing" : 'ملابس النساء',
            }
          : {
              key: 'apparel-men',
              label: isEn ? "Men's Clothing" : 'ملابس الرجال',
            };
      }
      const localized = getLocalizedProductFields(product, lang, translatedCatalog);
      return {
        key: product.category,
        label: localized.categoryLabel,
      };
    },
    [isEn, lang, translatedCatalog],
  );

  const catalogSearchHints = useMemo(() => {
    if (!deferredCatalogDraft.trim()) return [];
    return getStoreSearchHints(unifiedSearchIndex, deferredCatalogDraft, lang, 7);
  }, [unifiedSearchIndex, deferredCatalogDraft, lang]);

  const isCatalogApparelDisambiguation =
    catalogSearchHints.length === 2 &&
    catalogSearchHints.every(
      (h) =>
        h.query === 'ملابس النساء' ||
        h.query === 'ملابس الرجال' ||
        h.query === "women's clothing" ||
        h.query === "men's clothing",
    );

  const noonSearchMatches = useMemo(() => {
    if (!indexedSearchResponse || originFilter === 'local') return [];
    const hits = indexedSearchResponse.results.filter((r) => {
      if (r.source === 'main') return false;
      if (categoryFilter === 'all') return true;
      if (categoryFilter === 'lifestyle') return r.entityRole === 'perfume';
      if (categoryFilter === 'electronics' || categoryFilter === 'ai') {
        return r.entityRole === 'device' || r.entityRole === 'accessory' || r.entityRole === 'watch';
      }
      return false;
    });
    if (sortMode === 'price-asc') {
      return [...hits].sort((a, b) => (a.numericPriceDa ?? 0) - (b.numericPriceDa ?? 0));
    }
    if (sortMode === 'price-desc') {
      return [...hits].sort((a, b) => (b.numericPriceDa ?? 0) - (a.numericPriceDa ?? 0));
    }
    return hits;
  }, [indexedSearchResponse, originFilter, categoryFilter, sortMode]);

  const searchBuckets = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const map = new Map<string, { key: string; label: string; count: number }>();
    for (const product of filteredProducts) {
      const cls = getSearchClassification(product);
      const existing = map.get(cls.key);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(cls.key, { ...cls, count: 1 });
      }
    }
    for (const item of noonSearchMatches) {
      const key = item.source === 'noon-perfume' ? 'noon-perfume' : 'noon-product';
      const label =
        item.source === 'noon-perfume'
          ? isEn
            ? 'Signature Perfumes'
            : 'عطور مميزة'
          : isEn
            ? 'Noon Electronics & Tech'
            : 'منتجات نون المختارة';
      const existing = map.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(key, { key, label, count: 1 });
      }
    }
    return Array.from(map.values());
  }, [filteredProducts, noonSearchMatches, getSearchClassification, searchQuery, isEn]);

  const displayedSearchProducts = useMemo(() => {
    if (!searchQuery.trim() || searchResultBucket === 'all') {
      return filteredProducts;
    }
    if (searchResultBucket === 'noon-perfume' || searchResultBucket === 'noon-product') {
      return [];
    }
    return filteredProducts.filter(
      (p) => getSearchClassification(p).key === searchResultBucket,
    );
  }, [filteredProducts, getSearchClassification, searchQuery, searchResultBucket]);

  const displayedNoonSearchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    if (searchResultBucket === 'all') return noonSearchMatches;
    if (searchResultBucket === 'noon-perfume') {
      return noonSearchMatches.filter((r) => r.source === 'noon-perfume');
    }
    if (searchResultBucket === 'noon-product') {
      return noonSearchMatches.filter((r) => r.source === 'noon-product');
    }
    return [];
  }, [noonSearchMatches, searchQuery, searchResultBucket]);

  const totalSearchMatchesCount = filteredProducts.length + noonSearchMatches.length;
  const displayedTotalCount = displayedSearchProducts.length + displayedNoonSearchResults.length;

  const womenApparelBucketCount =
    searchBuckets.find((b) => b.key === 'apparel-women')?.count ?? 0;
  const menApparelBucketCount =
    searchBuckets.find((b) => b.key === 'apparel-men')?.count ?? 0;

  const isSearchResultsMode = searchQuery.trim().length > 0;

  const showFullMarketplace =
    originFilter === 'all' &&
    categoryFilter === 'all' &&
    !searchQuery.trim() &&
    sortMode === 'default';

  const resetAllFilters = () => {
    setOriginFilter('all');
    setCategoryFilter('all');
    applySearchQueryNow('');
    setSearchResultBucket('all');
    setSortMode('default');
  };

  return (
    <div
      id="app-store-root"
      dir={isRtl ? 'rtl' : 'ltr'}
      className="relative min-h-screen overflow-x-hidden bg-[#06070B] text-[#F4F4F5]"
    >
      {ambientLights && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        >
          <div
            className="absolute -top-40 start-1/3 h-96 w-96 rounded-full bg-[#FF9900]/[0.06] blur-[140px]"
            style={
              storeTheme !== 'obsidian'
                ? { backgroundColor: 'var(--store-glow-1)' }
                : undefined
            }
          />
          <div
            className="absolute top-1/2 -end-32 h-96 w-96 rounded-full bg-[#22D3EE]/[0.05] blur-[140px]"
            style={
              storeTheme !== 'obsidian'
                ? { backgroundColor: 'var(--store-glow-2)' }
                : undefined
            }
          />
        </div>
      )}

      <Navbar
        lang={lang}
        visitorCountry={visitorCountry}
        onToggleLang={toggleLang}
        onSelectLang={handleSelectLang}
        onSelectRegion={handleSelectRegion}
        onResetAutoRegion={handleResetAutoRegion}
        currency={currency}
        onSelectCurrency={handleSelectCurrency}
        liveFxRates={liveFxRates}
        translatedCatalog={translatedCatalog}
        gameCoverMeta={gameCoverMeta}
        unifiedSearchIndex={unifiedSearchIndex}
        ambientLights={ambientLights}
        onToggleAmbientLights={() =>
          setAmbientLights((prev) => {
            const next = !prev;
            notify(
              next
                ? isEn
                  ? 'Ambient store lights enabled'
                  : 'تم تشغيل أضواء المتجر التفاعلية'
                : isEn
                  ? 'Pure stealth obsidian mode enabled'
                  : 'تم تفعيل الوضع الأسود الصافي',
            );
            return next;
          })
        }
        savedCount={savedProducts.length}
        hasLocalProducts={localAll.length > 0}
        activeView={activeView}
        onSelectView={setActiveView}
        onOpenSaved={() => setIsSavedDrawerOpen(true)}
        onOpenContact={() => setIsContactOpen(true)}
        onOpenPrivacy={() => setIsPrivacyOpen(true)}
        mainProducts={visibleProducts}
        fragrances={fragrances}
        noonProducts={NOON_SELECTED_PRODUCTS}
        activeStoreQuery={searchQuery}
        onQuickViewMainProduct={handleOpenQuickView}
        onNavigateNoonSection={(anchor) => {
          setActiveView('noon');
          window.setTimeout(() => {
            document
              .getElementById(anchor)
              ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 80);
        }}
        onNavigateSearchTarget={(view, anchor) => {
          setActiveView(view);
          window.setTimeout(() => {
            if (anchor) {
              const el = document.getElementById(anchor);
              if (el) {
                el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                return;
              }
            }
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }, 90);
        }}
        onApplyStoreSearch={(q) => {
          setActiveView('main');
          setOriginFilter('all');
          setCategoryFilter('all');
          setSortMode('default');
          setSearchResultBucket('all');
          applySearchQueryNow(q);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Clean Standalone Interface Switcher */}
      <div className="relative z-10 border-b border-white/10 bg-[#090B12]">
        <div className="mx-auto flex max-w-[1200px] flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-2 sm:gap-3 px-3 py-2 sm:px-6 sm:py-2.5 lg:px-8">
          <div className="grid grid-cols-2 sm:inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#0F131F] p-1 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setActiveView('main')}
              className={`min-h-[38px] rounded-md px-2 sm:px-3.5 py-1.5 text-[11px] sm:text-sm font-bold transition-all text-center whitespace-nowrap truncate ${
                activeView === 'main'
                  ? 'bg-[#06241B] text-[#A7F3D0] border border-[#34D399]/65 shadow-[0_0_18px_rgba(52,211,153,0.28)]'
                  : 'text-[#34D399] hover:bg-white/5 hover:text-[#A7F3D0] border border-transparent'
              }`}
            >
              {isEn ? 'Main Store' : 'المتجر الرئيسي'}
            </button>
            <button
              type="button"
              onClick={() => setActiveView('noon')}
              className={`min-h-[38px] rounded-md px-2 sm:px-3.5 py-1.5 text-[11px] sm:text-sm font-bold transition-all text-center whitespace-nowrap truncate ${
                activeView === 'noon'
                  ? 'bg-[#241E04] text-[#FEEE00] border border-[#FACC15]/75 shadow-[0_0_18px_rgba(250,204,21,0.3)]'
                  : 'text-[#FACC15] hover:bg-white/5 hover:text-[#FEF08A] border border-transparent'
              }`}
            >
              {tUi(lang, 'nav_perfumes_noon')}
            </button>
            <button
              type="button"
              onClick={() => setActiveView('temu')}
              className={`min-h-[38px] rounded-md px-2 sm:px-3.5 py-1.5 text-[11px] sm:text-sm font-bold transition-all text-center whitespace-nowrap truncate ${
                activeView === 'temu'
                  ? 'bg-[#261204] text-[#FED7AA] border border-[#FB7701]/70 shadow-[0_0_18px_rgba(251,119,1,0.32)]'
                  : 'text-[#FB923C] hover:bg-white/5 hover:text-[#FED7AA] border border-transparent'
              }`}
            >
              {tUi(lang, 'nav_temu')}
            </button>
            <button
              type="button"
              onClick={() => setActiveView('stores')}
              className={`inline-flex items-center justify-center gap-1 sm:gap-1.5 min-h-[38px] rounded-md px-2 sm:px-3.5 py-1.5 text-[11px] sm:text-sm font-bold transition-all text-center whitespace-nowrap truncate ${
                activeView === 'stores'
                  ? 'bg-[#22110C] text-[#FED7AA] border border-[#FF5A2A]/60 shadow-[0_0_18px_rgba(255,90,42,0.28)]'
                  : 'text-[#FDBA74] hover:bg-white/5 hover:text-[#FED7AA] border border-transparent'
              }`}
            >
              <Store className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{tUi(lang, 'nav_stores')}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveView('play')}
              className={`col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1 sm:gap-1.5 min-h-[38px] rounded-md px-2 sm:px-3.5 py-1.5 text-[11px] sm:text-sm font-bold transition-all text-center whitespace-nowrap truncate ${
                activeView === 'play'
                  ? 'bg-[#082F49] text-[#67E8F9] border border-[#22D3EE]/60 shadow-[0_0_18px_rgba(34,211,238,0.28)]'
                  : 'text-[#38BDF8] hover:bg-white/5 hover:text-[#67E8F9] border border-transparent'
              }`}
            >
              <Gamepad2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{tUi(lang, 'nav_games')}</span>
            </button>
          </div>
          <span className="hidden lg:inline text-xs font-medium text-[#94A3B8]">
            {activeView === 'main'
              ? isEn
                ? `All-in-One Store: Curated imported picks priced in ${currencyMeta.code} (${currencyMeta.symbol})`
                : `المتجر الشامل: منتجات مستوردة بأسعار محدثة بعملة ${currencyMeta.code}`
              : activeView === 'noon'
                ? isEn
                  ? `Curated Showcase: Signature Perfumes & Noon Daily Deals (${currencyMeta.code})`
                  : `واجهة مخصصة: Signature Perfumes & Noon Daily Deals (${currencyMeta.code})`
                : activeView === 'temu'
                  ? isEn
                    ? 'Temu Storefront: Handpicked products & direct marketplace deals'
                    : 'واجهة منتجات Temu: مختارات حصرية ومحرك بحث مستقل وروابط مباشرة'
                  : activeView === 'stores'
                    ? isEn
                      ? 'AliExpress, Banggood, Noon & Temu — organized by brand with independent search engines'
                      : 'AliExpress وBanggood وNoon وTemu — كل شركة بشعارها ومحرك بحث مستقل'
                    : isEn
                      ? 'Click any game icon to launch & play, and discover curated picks'
                      : 'انقر على أيقونة اللعبة للبدء باللعب واستكشاف مختارات المتجر'}
          </span>
        </div>
      </div>

      <main className="relative z-10">
        {activeView === 'noon' ? (
          <NoonShowcaseView
            lang={lang}
            currency={currency}
            liveFxRates={liveFxRates}
            fragrances={fragrances}
            onSwitchToMainStore={() => setActiveView('main')}
          />
        ) : activeView === 'temu' ? (
          <TemuShowcaseView
            lang={lang}
            currency={currency}
            liveFxRates={liveFxRates}
            translatedCatalog={translatedCatalog}
            gameCoverMeta={gameCoverMeta}
            products={visibleProducts}
            savedIds={savedIds}
            onToggleSave={toggleSaveProduct}
            onQuickView={handleOpenQuickView}
            compareIds={compareIds}
            onToggleCompare={toggleCompareProduct}
            ambientLights={ambientLights}
            onSwitchToMainStore={() => setActiveView('main')}
            onSwitchToStoresDirectory={() => setActiveView('stores')}
          />
        ) : activeView === 'stores' ? (
          <StorePlatformsSection
            lang={lang}
            currency={currency}
            liveFxRates={liveFxRates}
            translatedCatalog={translatedCatalog}
            gameCoverMeta={gameCoverMeta}
            products={visibleProducts}
            fragrances={fragrances}
            noonProducts={NOON_SELECTED_PRODUCTS}
            savedIds={savedIds}
            onToggleSave={toggleSaveProduct}
            onQuickView={handleOpenQuickView}
            compareIds={compareIds}
            onToggleCompare={toggleCompareProduct}
            ambientLights={ambientLights}
            onSwitchToMainStore={() => setActiveView('main')}
            onOpenTemuView={() => {
              setActiveView('temu');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : activeView === 'play' ? (
          <PlayDiscoverView
            lang={lang}
            currency={currency}
            liveFxRates={liveFxRates}
            translatedCatalog={translatedCatalog}
            gameCoverMeta={gameCoverMeta}
            products={visibleProducts}
            savedIds={savedIds}
            compareIds={compareIds}
            initialGame={playInitialGame}
            onToggleSave={toggleSaveProduct}
            onToggleCompare={toggleCompareProduct}
            onQuickView={handleOpenQuickView}
            onSwitchToMainStore={() => {
              setPlayInitialGame(null);
              setActiveView('main');
            }}
            onCloseInitialGame={() => setPlayInitialGame(null)}
          />
        ) : (
          <>
            {!isSearchResultsMode && (
              <HeroSection
                lang={lang}
                currency={currency}
                visitorCountry={visitorCountry}
                liveFxRates={liveFxRates}
                ambientLights={ambientLights}
                totalProducts={visibleProducts.length}
                importedCount={importedAll.length}
                localCount={localAll.length}
              />
            )}

        {/* Unified Filter, Search, Budget Tier & Quick Department Bar */}
        <section
          id="departments"
          aria-label={isEn ? 'Filters, search, and quick department links' : 'تصفية وبحث وتنقل الأقسام'}
          className="mx-auto max-w-[1200px] px-3 pt-5 sm:px-6 sm:pt-8 lg:px-8"
        >
          <div
            className={`rounded-xl border border-white/10 bg-[#0C0F18] p-3 sm:p-4 space-y-3 sm:space-y-3.5 ${
              ambientLights ? 'shadow-[0_14px_40px_-20px_rgba(255,153,0,0.2)]' : ''
            }`}
          >
            <div className="flex flex-col gap-3 sm:gap-3.5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-center gap-1 overflow-x-auto custom-scrollbar rounded-lg border border-white/10 bg-[#121624] p-1">
                {(
                  [
                    {
                      id: 'all',
                      label: isEn
                        ? `All Products (${visibleProducts.length})`
                        : `كل المنتجات (${visibleProducts.length})`,
                    },
                    {
                      id: 'imported',
                      label: isEn
                        ? `Imported (${importedAll.length})`
                        : `المستوردة (${importedAll.length})`,
                    },
                    ...(localAll.length > 0
                      ? [
                          {
                            id: 'local' as const,
                            label: isEn
                              ? `Local (${localAll.length})`
                              : `المحلية (${localAll.length})`,
                          },
                        ]
                      : []),
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setOriginFilter(tab.id)}
                    className={`min-h-[34px] sm:min-h-[36px] rounded-md px-2.5 sm:px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 ${
                      originFilter === tab.id
                        ? 'bg-[#1D2337] text-white border border-[#FF9900]/45 shadow-[0_0_12px_rgba(255,153,0,0.16)]'
                        : 'text-[#94A3B8] hover:text-white border border-transparent'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    applySearchQueryNow(catalogSearchDraft);
                    setIsCatalogSearchFocused(false);
                    catalogSearchInputRef.current?.blur();
                  }}
                  className="relative col-span-2 sm:w-64 sm:flex-none"
                >
                  <Search
                    className={`pointer-events-none absolute top-1/2 ${
                      isRtl ? 'right-3' : 'left-3'
                    } h-4 w-4 -translate-y-1/2 text-[#94A3B8]`}
                    aria-hidden="true"
                  />
                  <input
                    ref={catalogSearchInputRef}
                    type="search"
                    value={catalogSearchDraft}
                    onFocus={() => setIsCatalogSearchFocused(true)}
                    onBlur={() => setIsCatalogSearchFocused(false)}
                    onChange={(e) => {
                      const nextVal = e.target.value;
                      setCatalogSearchDraft(nextVal);
                      if (catalogDebounceRef.current !== null) {
                        window.clearTimeout(catalogDebounceRef.current);
                      }
                      if (!nextVal.trim()) {
                        catalogDebounceRef.current = null;
                        startTransition(() => {
                          setSearchQuery('');
                        });
                        return;
                      }
                      catalogDebounceRef.current = window.setTimeout(() => {
                        catalogDebounceRef.current = null;
                        startTransition(() => {
                          setSearchQuery(nextVal);
                        });
                      }, 120);
                    }}
                    placeholder={isEn ? 'Search product or price...' : 'ابحث عن منتج أو سعر...'}
                    aria-label={isEn ? 'Search for a product' : 'ابحث عن منتج'}
                    className={`h-10 w-full rounded-lg border border-white/12 bg-[#121624] ${
                      isRtl ? 'pr-9 pl-8' : 'pl-9 pr-8'
                    } text-sm text-white placeholder:text-[#64748B] focus:border-[#FF9900] focus:bg-[#161B2B] focus:outline-none`}
                  />
                  {catalogSearchDraft && (
                    <button
                      type="button"
                      onClick={() => {
                        applySearchQueryNow('');
                        catalogSearchInputRef.current?.focus();
                      }}
                      aria-label={isEn ? 'Clear filter search' : 'مسح البحث'}
                      className={`absolute top-1/2 ${
                        isRtl ? 'left-2' : 'right-2'
                      } -translate-y-1/2 rounded p-1 text-[#94A3B8] hover:bg-white/10 hover:text-white`}
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}

                  {isCatalogSearchFocused && catalogSearchDraft.trim().length >= 1 && catalogSearchHints.length > 0 && (
                    <div
                      role="listbox"
                      aria-label={isEn ? 'Search hints' : 'تلميحات البحث'}
                      className="absolute inset-x-0 top-full z-40 mt-1.5 overflow-hidden rounded-xl border border-white/15 bg-[#0E121D] shadow-[0_18px_42px_rgba(0,0,0,0.65)]"
                    >
                      <div className="border-b border-white/10 px-3 py-1.5 text-[11px] font-semibold text-[#94A3B8]">
                        {isCatalogApparelDisambiguation
                          ? isEn
                            ? 'Choose clothing category:'
                            : 'اختر تصنيف الملابس:'
                          : isEn
                            ? 'Quick hints'
                            : 'تلميحات البحث'}
                      </div>
                      <div className="divide-y divide-white/5">
                        {catalogSearchHints.map((hint) => (
                          <button
                            key={`cat-hint-${hint.query}-${hint.label}`}
                            type="button"
                            role="option"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => {
                              setOriginFilter('all');
                              setCategoryFilter('all');
                              setSearchResultBucket('all');
                              applySearchQueryNow(hint.query);
                              setIsCatalogSearchFocused(false);
                              catalogSearchInputRef.current?.blur();
                            }}
                            className="flex w-full items-center justify-between gap-2.5 px-3 py-2 text-start text-xs font-bold text-white transition-colors hover:bg-[#192033]"
                          >
                            <span className="truncate">{hint.label}</span>
                            <span
                              dir="ltr"
                              className="shrink-0 rounded-md border border-white/10 bg-[#141A29] px-1.5 py-0.5 tabular-nums text-[10px] font-bold text-[#FBBF24]"
                            >
                              {isEn ? hint.count : `${hint.count} منتج`}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </form>

                <div className="relative">
                  <Layers
                    className={`pointer-events-none absolute top-1/2 ${
                      isRtl ? 'right-2.5 sm:right-3' : 'left-2.5 sm:left-3'
                    } h-4 w-4 -translate-y-1/2 text-[#94A3B8]`}
                    aria-hidden="true"
                  />
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value as CategoryFilter)}
                    aria-label={isEn ? 'Filter by category' : 'تصفية حسب التصنيف'}
                    className={`h-10 w-full appearance-none rounded-lg border border-white/12 bg-[#121624] ${
                      isRtl ? 'pr-8 sm:pr-9 pl-5 sm:pl-7' : 'pl-8 sm:pl-9 pr-5 sm:pr-7'
                    } text-xs sm:text-sm font-medium text-[#F4F4F5] focus:border-[#FF9900] focus:bg-[#161B2B] focus:outline-none`}
                  >
                    <option value="all">{isEn ? 'All Categories' : 'كل التصنيفات'}</option>
                    <option value="apparel">{isEn ? 'Apparel & Footwear' : 'ملابس وأحذية'}</option>
                    <option value="electronics">{isEn ? 'Electronics & Tech' : 'إلكترونيات وهواتف'}</option>
                    <option value="ai">{tUi(lang, 'sec_ai')}</option>
                    <option value="tools">{tUi(lang, 'sec_workshop')}</option>
                    <option value="home">{isEn ? 'Home & Kitchen' : 'منزل ومطبخ'}</option>
                    <option value="crafts">{isEn ? 'Traditional Crafts' : 'صناعات تقليدية'}</option>
                    <option value="lifestyle">{isEn ? 'Care & Daily Picks' : 'عناية ومختارات يومية'}</option>
                  </select>
                </div>

                <div className="relative">
                  <ArrowUpDown
                    className={`pointer-events-none absolute top-1/2 ${
                      isRtl ? 'right-2.5 sm:right-3' : 'left-2.5 sm:left-3'
                    } h-4 w-4 -translate-y-1/2 text-[#94A3B8]`}
                    aria-hidden="true"
                  />
                  <select
                    value={sortMode}
                    onChange={(e) => setSortMode(e.target.value as SortMode)}
                    aria-label={isEn ? 'Sort products by price' : 'ترتيب المنتجات حسب السعر'}
                    className={`h-10 w-full appearance-none rounded-lg border border-white/12 bg-[#121624] ${
                      isRtl ? 'pr-8 sm:pr-9 pl-5 sm:pl-7' : 'pl-8 sm:pl-9 pr-5 sm:pr-7'
                    } text-xs sm:text-sm font-medium text-[#F4F4F5] focus:border-[#FF9900] focus:bg-[#161B2B] focus:outline-none`}
                  >
                    <option value="default">{isEn ? 'Default Order' : 'الترتيب الافتراضي'}</option>
                    <option value="price-asc">{isEn ? 'Price: Low to High' : 'السعر: الأقل أولاً'}</option>
                    <option value="price-desc">{isEn ? 'Price: High to Low' : 'السعر: الأعلى أولاً'}</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Recently Viewed Horizontal Strip */}
          {recentlyViewedProducts.length > 0 && (
            <div className="mt-4 rounded-xl border border-white/10 bg-[#0C0F18] p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-[#22D3EE]" aria-hidden="true" />
                  <h2 className="font-display text-sm font-bold text-white">
                    {isEn
                      ? `Recently Viewed (${recentlyViewedProducts.length})`
                      : `شاهدتها مؤخراً (${recentlyViewedProducts.length})`}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setRecentIds([])}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#94A3B8] hover:text-red-300 transition-colors"
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                  <span>{isEn ? 'Clear History' : 'مسح السجل'}</span>
                </button>
              </div>
              <div className="flex gap-3 overflow-x-auto pb-1 custom-scrollbar">
                {recentlyViewedProducts.map((item) => {
                  const localized = getLocalizedProductFields(item, lang, translatedCatalog);
                  const priceText = formatProductPrimaryPrice(item, lang, currency, liveFxRates);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleOpenQuickView(item)}
                      className="group flex w-60 shrink-0 items-center gap-3 rounded-lg border border-white/10 bg-[#121624] p-2.5 text-start transition-colors hover:border-[#FF9900]/50 hover:bg-[#171C2D]"
                    >
                      <ResilientImage
                        src={item.imageUrl}
                        alt={localized.title}
                        className="h-12 w-12 shrink-0 rounded-md bg-white object-contain p-1 ring-1 ring-white/15"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold text-[#F8FAFC] group-hover:text-[#FBBF24]">
                          {localized.title}
                        </p>
                        <p dir="ltr" className="mt-0.5 tabular-nums text-xs font-extrabold text-[#FBBF24]">
                          {priceText}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* Marketplace Content */}
        {!showFullMarketplace ? (
          <section
            id="search-results-view"
            className="mx-auto max-w-[1200px] px-3 py-5 sm:px-6 sm:py-8 lg:px-8"
          >
            <div className="mb-4 sm:mb-6 rounded-xl border border-white/10 bg-[#0C0F18] p-3.5 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="font-display text-lg sm:text-2xl font-extrabold text-white">
                    {searchQuery.trim()
                      ? isEn
                        ? `Results for "${searchQuery.trim()}"`
                        : `نتائج البحث: "${searchQuery.trim()}"`
                      : originFilter === 'local'
                        ? isEn
                          ? 'Local Market Results'
                          : 'نتائج السوق المحلي'
                        : originFilter === 'imported'
                          ? isEn
                            ? 'Imported Products Results'
                            : 'نتائج المنتجات المستوردة'
                          : isEn
                            ? 'Filtered Results'
                            : 'نتائج التصفية'}
                  </h2>
                  <span className="rounded-md border border-white/10 bg-[#141827] px-2.5 py-0.5 tabular-nums text-xs font-bold text-[#FBBF24] whitespace-nowrap">
                    {isEn
                      ? `${displayedTotalCount} items`
                      : `${displayedTotalCount} منتج`}
                  </span>
                  {isSearchResultsMode && indexedSearchResponse?.intent && (
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-[#22D3EE]/35 bg-[#082430]/80 px-2.5 py-0.5 text-xs font-semibold text-[#67E8F9]">
                      <Tag className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>
                        {indexedSearchResponse.intent.apparelGenderHint === 'women'
                          ? isEn
                            ? "Understood: Women's Clothing"
                            : 'فهم المنتج: ملابس النساء'
                          : indexedSearchResponse.intent.apparelGenderHint === 'men'
                            ? isEn
                              ? "Understood: Men's Clothing (Shirts & Pants)"
                              : 'فهم المنتج: ملابس الرجال (التشيرتات والسراويل)'
                            : isEn
                              ? `Understood: ${indexedSearchResponse.intent.intentLabelEn}`
                              : `فهم المنتج: ${indexedSearchResponse.intent.intentLabelAr}`}
                      </span>
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#121624] px-3 py-1.5 text-xs font-bold text-[#E2E8F0] transition-colors hover:border-[#FF9900] hover:text-[#FDE68A]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isEn ? 'Back to All Store Sections' : 'العودة لجميع أقسام المتجر'}</span>
                </button>
              </div>

              {isSearchResultsMode &&
                indexedSearchResponse?.intent.isGenericApparelQuery &&
                (womenApparelBucketCount > 0 || menApparelBucketCount > 0) && (
                  <div className="mt-3.5 rounded-xl border border-[#FF9900]/30 bg-[#121625] p-3 sm:p-4">
                    <p className="text-xs sm:text-sm font-bold text-[#F8FAFC]">
                      {isEn
                        ? 'Which clothing department would you like to view?'
                        : 'هل تبحث عن ملابس النساء أم ملابس الرجال؟ اختر الصنف المطلوب:'}
                    </p>
                    <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <button
                        type="button"
                        onClick={() => {
                          setOriginFilter('all');
                          setCategoryFilter('all');
                          setSearchResultBucket('all');
                          applySearchQueryNow(isEn ? "women's clothing" : 'ملابس النساء');
                        }}
                        className="group flex items-center justify-between gap-3 rounded-lg border border-pink-400/35 bg-[#1B1222] px-3.5 py-2.5 text-start transition-all hover:border-pink-400 hover:bg-[#261731]"
                      >
                        <div>
                          <div className="text-sm font-extrabold text-white group-hover:text-pink-200">
                            {isEn ? "Women's Clothing" : 'ملابس النساء'}
                          </div>
                          <div className="mt-0.5 text-[11px] text-[#CBD5E1]">
                            {isEn
                              ? "Coats, jackets, dresses & women's sets"
                              : 'معاطف، جاكيتات، فساتين وأطقم نسائية'}
                          </div>
                        </div>
                        <span
                          dir="ltr"
                          className="shrink-0 rounded-md border border-pink-400/40 bg-black/30 px-2.5 py-1 tabular-nums text-xs font-extrabold text-pink-200"
                        >
                          {isEn ? `${womenApparelBucketCount}` : `${womenApparelBucketCount} منتج`}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setOriginFilter('all');
                          setCategoryFilter('all');
                          setSearchResultBucket('all');
                          applySearchQueryNow(isEn ? "men's clothing" : 'ملابس الرجال');
                        }}
                        className="group flex items-center justify-between gap-3 rounded-lg border border-cyan-400/35 bg-[#0C1B29] px-3.5 py-2.5 text-start transition-all hover:border-cyan-400 hover:bg-[#10273B]"
                      >
                        <div>
                          <div className="text-sm font-extrabold text-white group-hover:text-cyan-200">
                            {isEn ? "Men's Clothing" : 'ملابس الرجال'}
                          </div>
                          <div className="mt-0.5 text-[11px] text-[#CBD5E1]">
                            {isEn
                              ? 'T-shirts, shirts, hoodies & pants'
                              : 'تيشيرتات، قمصان، هوديات وسراويل'}
                          </div>
                        </div>
                        <span
                          dir="ltr"
                          className="shrink-0 rounded-md border border-cyan-400/40 bg-black/30 px-2.5 py-1 tabular-nums text-xs font-extrabold text-cyan-200"
                        >
                          {isEn ? `${menApparelBucketCount}` : `${menApparelBucketCount} منتج`}
                        </span>
                      </button>
                    </div>
                  </div>
                )}

              {isSearchResultsMode && searchBuckets.length > 1 && (
                <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-white/10 pt-3">
                  <button
                    type="button"
                    onClick={() => setSearchResultBucket('all')}
                    className={`rounded-md border px-3 py-1 text-xs font-bold transition-colors ${
                      searchResultBucket === 'all'
                        ? 'border-[#FF9900] bg-[#1E1607] text-[#FDE68A]'
                        : 'border-white/10 bg-[#121624] text-[#94A3B8] hover:text-white'
                    }`}
                  >
                    {isEn
                      ? `All (${totalSearchMatchesCount})`
                      : `الكل (${totalSearchMatchesCount})`}
                  </button>
                  {searchBuckets.map((bucket) => (
                    <button
                      key={bucket.key}
                      type="button"
                      onClick={() => setSearchResultBucket(bucket.key)}
                      className={`rounded-md border px-3 py-1 text-xs font-semibold transition-colors ${
                        searchResultBucket === bucket.key
                          ? 'border-[#22D3EE] bg-[#082430] text-[#67E8F9]'
                          : 'border-white/10 bg-[#121624] text-[#CBD5E1] hover:border-white/25 hover:text-white'
                      }`}
                    >
                      {bucket.label} ({bucket.count})
                    </button>
                  ))}
                </div>
              )}
            </div>

            {displayedTotalCount === 0 ? (
              <div className="rounded-xl border border-white/10 bg-[#0C0F18] p-8 sm:p-12 text-center">
                <p className="font-display text-lg font-bold text-white">
                  {isEn
                    ? `No products matched "${searchQuery.trim()}"`
                    : `لم يتم العثور على منتجات مطابقة لـ "${searchQuery.trim()}"`}
                </p>
                <p className="mt-1.5 text-sm text-[#94A3B8]">
                  {isEn
                    ? 'Try another keyword or return to browse all store sections.'
                    : 'جرّب كلمة بحث أخرى أو عد لتصفح جميع أقسام المتجر.'}
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="inline-flex min-h-[40px] items-center rounded-lg bg-[#FF9900] px-5 py-2 text-sm font-bold text-[#090B10] hover:bg-[#FBBF24]"
                  >
                    {isEn ? 'Show All Sections' : 'عرض جميع الأقسام'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 sm:gap-5 lg:grid-cols-4">
                {displayedSearchProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    lang={lang}
                    currency={currency}
                    liveFxRates={liveFxRates}
                    translatedCatalog={translatedCatalog}
                    product={product}
                    isSaved={savedIds.includes(product.id)}
                    onToggleSave={toggleSaveProduct}
                    onQuickView={handleOpenQuickView}
                    isCompared={compareIds.includes(product.id)}
                    onToggleCompare={toggleCompareProduct}
                    compactMobile
                  />
                ))}
                {displayedNoonSearchResults.map((item) => (
                  <article
                    key={item.id}
                    className="group flex h-full flex-col overflow-hidden rounded-xl border border-white/10 bg-[#0C0F18] transition-all hover:border-[#FBBF24]/50 hover:shadow-[0_12px_32px_rgba(0,0,0,0.45)]"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.06)_0%,rgba(8,10,17,0.96)_72%)]">
                      {item.imageUrl ? (
                        <ResilientImage
                          src={item.imageUrl}
                          alt={item.title}
                          className="relative z-10 h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : null}
                      {item.discountText && (
                        <span className="absolute top-2 start-2 z-20 rounded bg-[#B91C1C] px-1.5 py-0.5 text-[10px] font-extrabold text-white shadow">
                          {item.discountText}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-2.5 sm:p-4">
                      <span className="text-[10px] sm:text-xs font-semibold text-[#FBBF24]">
                        {item.sourceLabel}
                      </span>
                      <h3 className="mt-1 line-clamp-2 text-xs sm:text-sm font-bold leading-snug text-white">
                        {item.title}
                      </h3>
                      <div className="mt-2 flex flex-wrap items-baseline gap-1.5" dir="ltr">
                        {item.priceText && (
                          <span className="tabular-nums text-sm sm:text-base font-extrabold text-[#FBBF24]">
                            {item.priceText}
                          </span>
                        )}
                        {item.originalPriceText && (
                          <span className="tabular-nums text-[11px] text-[#64748B] line-through">
                            {item.originalPriceText}
                          </span>
                        )}
                      </div>
                      <div className="mt-auto flex flex-col gap-1.5 pt-3">
                        <a
                          href={item.affiliateUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded-lg bg-[#FF9900] px-3 py-1.5 text-xs font-extrabold text-[#090B10] transition-colors hover:bg-[#FBBF24]"
                        >
                          <span>{isEn ? 'Order on Noon' : 'اطلب الآن من نون'}</span>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        </a>
                        {item.noonAnchor && (
                          <button
                            type="button"
                            onClick={() => {
                              setActiveView('noon');
                              window.setTimeout(() => {
                                document
                                  .getElementById(item.noonAnchor!)
                                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                              }, 80);
                            }}
                            className="inline-flex min-h-[32px] w-full items-center justify-center rounded-lg border border-white/12 bg-[#121624] px-2.5 py-1 text-[11px] font-semibold text-[#CBD5E1] transition-colors hover:border-white/25 hover:text-white"
                          >
                            {isEn ? 'View in Noon Section' : 'عرض في قسم نون'}
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        ) : (
          <>
            {/* DIVISION 1: IMPORTED MARKETPLACE */}
            <div id="imported-market" className="mt-6 sm:mt-8 border-t border-white/10 bg-[#06070B]">
              <div className="mx-auto max-w-[1200px] px-3 pt-6 sm:px-6 sm:pt-10 lg:px-8">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0C0F18] px-3.5 py-3 sm:px-5 sm:py-4">
                  <div className="flex items-center gap-2.5 sm:gap-3">
                    <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-lg border border-[#FF9900]/35 bg-[#1B1205] text-[#FF9900]">
                      <Globe className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h2 className="font-display text-lg sm:text-2xl font-extrabold text-white">
                        {localAll.length > 0
                          ? isEn
                            ? 'Section 1: Imported Products'
                            : 'القسم الأول: المنتجات المستوردة'
                          : isEn
                            ? 'Imported Products'
                            : 'المنتجات المستوردة'}
                      </h2>
                      <p className="text-[11px] sm:text-sm text-[#94A3B8]">
                        {isEn
                          ? `Global deals organized cleanly with direct ordering links and ${currencyMeta.code} prices`
                          : `عروض عالمية منظمة في شبكات واضحة بروابط طلب مباشرة وأسعار محدثة بعملة ${currencyMeta.code}`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="tabular-nums text-xs sm:text-sm font-bold text-[#FBBF24]">
                      {isEn
                        ? `${importedAll.length} Imported Items`
                        : `${importedAll.length} منتج مستورد`}
                    </span>
                  </div>
                </div>
              </div>

              {/* Region-aware dynamic storefront layout ordering */}
              {getPreferredSectionOrderForRegion(visitorCountry).map((sectionId: MainStoreSectionId, sectionIdx: number) => {
                if (sectionId === 'latest') {
                  return (
                    <ThemedShowcaseSection
                      key="latest"
                      id="latest-products"
                      theme="latest"
                      lang={lang}
                      currency={currency}
                      liveFxRates={liveFxRates}
                      translatedCatalog={translatedCatalog}
                      titleAr="Comfort & Style"
                      titleEn={tUi(lang, 'sec_latest')}
                      subtitleAr="سراويل رياضية مريحة، تصاميم واسعة عصرية وإطلالات يومية أنيقة"
                      subtitleEn="Comfortable baggy sweatpants, streetwear trousers, and everyday relaxed fits"
                      badgeAr="Comfort & Style"
                      badgeEn="Comfort & Style"
                      products={latestProducts}
                      savedIds={savedIds}
                      onToggleSave={toggleSaveProduct}
                      onQuickView={handleOpenQuickView}
                      compareIds={compareIds}
                      onToggleCompare={toggleCompareProduct}
                      isTopSection={sectionIdx === 0}
                    />
                  );
                }
                if (sectionId === 'featured') {
                  return (
                    <ThemedShowcaseSection
                      key="featured"
                      id="featured-products"
                      theme="featured"
                      lang={lang}
                      currency={currency}
                      liveFxRates={liveFxRates}
                      translatedCatalog={translatedCatalog}
                      titleAr="Touch of Style"
                      titleEn={tUi(lang, 'sec_featured')}
                      subtitleAr="تشكيلة فاخرة من الساعات الأنيقة، الإكسسوارات والهدايا المختارة بعناية"
                      subtitleEn="Luxury watches, curated gift sets, and signature style accessories"
                      badgeAr="Touch of Style"
                      badgeEn="Touch of Style"
                      products={featuredProducts}
                      savedIds={savedIds}
                      onToggleSave={toggleSaveProduct}
                      onQuickView={handleOpenQuickView}
                      compareIds={compareIds}
                      onToggleCompare={toggleCompareProduct}
                      isTopSection={sectionIdx === 0}
                    />
                  );
                }
                if (sectionId === 'more') {
                  return (
                    <ThemedShowcaseSection
                      key="more"
                      id="more-products"
                      theme="more"
                      lang={lang}
                      currency={currency}
                      liveFxRates={liveFxRates}
                      translatedCatalog={translatedCatalog}
                      titleAr="T-Shirts Hub"
                      titleEn={tUi(lang, 'sec_more')}
                      subtitleAr="تيشيرتات، قمصان كوردروي وأزياء كاجوال مستوردة بروابط طلب مباشرة"
                      subtitleEn="Curated t-shirts, overshirts, and casual imported apparel deals"
                      badgeAr="T-Shirts Hub"
                      badgeEn="T-Shirts Hub"
                      products={moreProducts}
                      savedIds={savedIds}
                      onToggleSave={toggleSaveProduct}
                      onQuickView={handleOpenQuickView}
                      compareIds={compareIds}
                      onToggleCompare={toggleCompareProduct}
                      isTopSection={sectionIdx === 0}
                    />
                  );
                }
                if (sectionId === 'womens-fashion') {
                  return (
                    <ThemedShowcaseSection
                      key="womens-fashion"
                      id="womens-fashion-products"
                      theme="womens-fashion"
                      lang={lang}
                      currency={currency}
                      liveFxRates={liveFxRates}
                      translatedCatalog={translatedCatalog}
                      titleAr="Women's Fashion"
                      titleEn={tUi(lang, 'sec_womens_fashion')}
                      subtitleAr="أزياء نسائية مختارة، معاطف وجواكت عصرية وإطلالات شتوية أنيقة"
                      subtitleEn="Curated women's fashion, chic outerwear, and seasonal statement pieces"
                      badgeAr="Women's Fashion"
                      badgeEn="Women's Fashion"
                      products={womensFashionProducts}
                      savedIds={savedIds}
                      onToggleSave={toggleSaveProduct}
                      onQuickView={handleOpenQuickView}
                      compareIds={compareIds}
                      onToggleCompare={toggleCompareProduct}
                      isTopSection={sectionIdx === 0}
                    />
                  );
                }
                if (sectionId === 'extra') {
                  return (
                    <ThemedShowcaseSection
                      key="extra"
                      id="extra-products"
                      theme="extra"
                      lang={lang}
                      currency={currency}
                      liveFxRates={liveFxRates}
                      translatedCatalog={translatedCatalog}
                      titleAr="Tech & Gadgets"
                      titleEn={tUi(lang, 'sec_extra')}
                      subtitleAr="شريط مخصص لأجهزة التابلت، الألعاب، لوحات المفاتيح، الماوس والملحقات التقنية"
                      subtitleEn="Curated tablets, gaming gear, smart home panels, keyboards, mice, and electronics"
                      badgeAr="Tech & Gadgets"
                      badgeEn="Tech & Gadgets"
                      products={extraProducts}
                      savedIds={savedIds}
                      onToggleSave={toggleSaveProduct}
                      onQuickView={handleOpenQuickView}
                      compareIds={compareIds}
                      onToggleCompare={toggleCompareProduct}
                      isTopSection={sectionIdx === 0}
                    />
                  );
                }
                if (sectionId === 'mobile-phones') {
                  return (
                    <ThemedShowcaseSection
                      key="mobile-phones"
                      id="mobile-phones-products"
                      theme="mobile-phones"
                      lang={lang}
                      currency={currency}
                      liveFxRates={liveFxRates}
                      translatedCatalog={translatedCatalog}
                      titleAr="Mobile Phones & Accessories"
                      titleEn={tUi(lang, 'sec_mobile_phones')}
                      subtitleAr="هواتف ذكية رائدة وملحقات الهواتف المحمولة المختارة بروابط شراء مباشرة"
                      subtitleEn="Flagship smartphones and essential mobile phone accessories with direct ordering links"
                      badgeAr="Mobile Phones & Accessories"
                      badgeEn="Mobile Phones & Accessories"
                      products={mobilePhonesProducts}
                      savedIds={savedIds}
                      onToggleSave={toggleSaveProduct}
                      onQuickView={handleOpenQuickView}
                      compareIds={compareIds}
                      onToggleCompare={toggleCompareProduct}
                      isTopSection={sectionIdx === 0}
                    />
                  );
                }
                if (sectionId === 'gaming-pc') {
                  return (
                    <ThemedShowcaseSection
                      key="gaming-pc"
                      id="gaming-pc-consoles"
                      theme="gaming-pc"
                      lang={lang}
                      currency={currency}
                      liveFxRates={liveFxRates}
                      translatedCatalog={translatedCatalog}
                      titleAr="Computers & Gaming"
                      titleEn={tUi(lang, 'sec_gaming_pc')}
                      subtitleAr="منصات الألعاب، قواعد التبريد، الشواحن الاحترافية ومستلزمات الحاسوب المختارة"
                      subtitleEn="Gaming consoles, cooling docks, controller chargers, and selected PC hardware"
                      badgeAr="Computers & Gaming"
                      badgeEn="Computers & Gaming"
                      products={gamingPcProducts}
                      savedIds={savedIds}
                      onToggleSave={toggleSaveProduct}
                      onQuickView={handleOpenQuickView}
                      compareIds={compareIds}
                      onToggleCompare={toggleCompareProduct}
                      isTopSection={sectionIdx === 0}
                    />
                  );
                }
                if (sectionId === 'ai') {
                  return (
                    <AiRobotSection
                      key="ai"
                      lang={lang}
                      currency={currency}
                      liveFxRates={liveFxRates}
                      translatedCatalog={translatedCatalog}
                      products={aiProducts}
                      savedIds={savedIds}
                      onToggleSave={toggleSaveProduct}
                      onQuickView={handleOpenQuickView}
                      compareIds={compareIds}
                      onToggleCompare={toggleCompareProduct}
                    />
                  );
                }
                return (
                  <ThemedShowcaseSection
                    key="workshop"
                    id="workshop-tools"
                    theme="workshop"
                    lang={lang}
                    currency={currency}
                    liveFxRates={liveFxRates}
                    translatedCatalog={translatedCatalog}
                    titleAr="Tools & Hardware"
                    titleEn={tUi(lang, 'sec_workshop')}
                    subtitleAr="معدات النجارة الدقيقة، قوالب التوجيه وأنظمة القياس الاحترافية المستوردة"
                    subtitleEn="Precision woodworking systems, workshop hardware, and pro tool accessories"
                    badgeAr="Tools & Hardware"
                    badgeEn="Tools & Hardware"
                    products={workshopProducts}
                    savedIds={savedIds}
                    onToggleSave={toggleSaveProduct}
                    onQuickView={handleOpenQuickView}
                    compareIds={compareIds}
                    onToggleCompare={toggleCompareProduct}
                    isTopSection={sectionIdx === 0}
                  />
                );
              })}
            </div>

            {/* DIVISION 2: LOCAL ALGERIAN MARKETPLACE (rendered only when non-empty local products exist) */}
            {localAll.length > 0 && nonEmptyLocalDepartments.length > 0 && (
              <section
                id="local-market"
                className="border-t border-white/10 bg-[#06070B] py-8 sm:py-12 scroll-mt-16"
              >
                <div className="mx-auto max-w-[1200px] px-3 sm:px-6 lg:px-8">
                  <div className="mb-5 sm:mb-8 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#34D399]/30 bg-[#0A1814] px-3.5 py-3.5 sm:px-5 sm:py-5">
                    <div className="flex items-center gap-2.5 sm:gap-3">
                      <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-lg border border-[#34D399]/40 bg-[#06291E] text-[#34D399]">
                        <MapPin className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
                      </div>
                      <div>
                        <h2 className="font-display text-lg sm:text-2xl font-extrabold text-white">
                          {isEn
                            ? 'Section 2: Local Products'
                            : 'القسم الثاني: المنتجات المحلية (السوق الجزائري)'}
                        </h2>
                        <p className="text-[11px] sm:text-sm text-[#CBD5E1]">
                          {isEn
                            ? 'Curated selection of locally available products'
                            : 'تشكيلة مختارة من المنتجات المحلية المتوفرة في السوق الجزائري'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="tabular-nums text-xs sm:text-sm font-bold text-[#34D399]">
                        {isEn ? `${localAll.length} Local Items` : `${localAll.length} منتج محلي`}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:gap-6">
                    {nonEmptyLocalDepartments.map((dept) => {
                      const deptItems = localAll.filter((p) => p.section === dept.section);
                      const localizedDept = getLocalizedLocalDept(dept, lang);
                      return (
                        <div
                          key={dept.section}
                          id={dept.section}
                          className="scroll-mt-20 rounded-xl border border-white/10 bg-[#0C0F18] p-3.5 sm:p-5 flex flex-col justify-between"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-white/10 pb-3">
                            <div>
                              <h3 className="font-display text-base sm:text-lg font-extrabold text-white">
                                {localizedDept.title}
                              </h3>
                              <p className="mt-0.5 text-[11px] sm:text-sm text-[#94A3B8]">
                                {localizedDept.subtitle}
                              </p>
                            </div>

                            <span className="tabular-nums text-xs font-bold text-[#34D399] whitespace-nowrap shrink-0">
                              {isEn ? `${deptItems.length} items` : `${deptItems.length} منتج`}
                            </span>
                          </div>

                          <div className="mt-4 sm:mt-5 space-y-4">
                            <div className="grid grid-cols-2 gap-2.5 sm:gap-5 lg:grid-cols-4">
                              {deptItems.map((product) => (
                                <ProductCard
                                  key={product.id}
                                  lang={lang}
                                  currency={currency}
                                  liveFxRates={liveFxRates}
                                  translatedCatalog={translatedCatalog}
                                  product={product}
                                  isSaved={savedIds.includes(product.id)}
                                  onToggleSave={toggleSaveProduct}
                                  onQuickView={handleOpenQuickView}
                                  isCompared={compareIds.includes(product.id)}
                                  onToggleCompare={toggleCompareProduct}
                                  compactMobile
                                />
                              ))}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>
            )}
          </>
        )}

        {/* Store Value Proposition / About Strip */}
        <section
          id="about-store"
          className="border-t border-white/10 bg-[#090B12]"
        >
          <div className="mx-auto max-w-[1200px] px-3 py-8 sm:px-6 sm:py-12 lg:px-8">
            <div className="grid grid-cols-1 gap-4 sm:gap-8 md:grid-cols-3">
              <div className="flex items-start gap-3.5 rounded-xl border border-white/10 bg-[#0D101A] p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#FF9900]/35 bg-[#1B1205] text-[#FF9900]">
                  <Store className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-white">
                    {isEn
                      ? 'Global & Local Under One Roof'
                      : 'محلي ومستورد تحت سقف واحد'}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#94A3B8]">
                    {isEn
                      ? 'Clearly organized sections covering international electronics, fashion, lifestyle picks, and luxury perfumes in one store.'
                      : 'تقسيم واضح بين السلع المستوردة العالمية والمنتجات المحلية الجزائرية لتلبية جميع احتياجاتك في منصة واحدة.'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-xl border border-white/10 bg-[#0D101A] p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#22D3EE]/35 bg-[#081A24] text-[#22D3EE]">
                  <Tag className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-white">
                    {isEn
                      ? `Multi-Currency (${currencyMeta.code}) Pricing`
                      : `أسعار واضحة بعملة ${currencyMeta.nameAr} (${currencyMeta.code})`}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#94A3B8]">
                    {isEn
                      ? 'Every store language automatically adapts its currency, and you can switch between all world currencies anytime.'
                      : 'تتغيّر عملة الأسعار تلقائياً عند تغيير لغة المتجر، كما يمكنك اختيار أي عملة عالمية بحرية في أي وقت.'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-xl border border-white/10 bg-[#0D101A] p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#34D399]/35 bg-[#062219] text-[#34D399]">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-white">
                    {isEn
                      ? 'Trusted Direct Order Links'
                      : 'روابط طلب مباشرة وموثوقة'}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#94A3B8]">
                    {isEn
                      ? 'Every order button links directly to the verified official product listing for smooth and secure checkout.'
                      : 'ينقلك زر الطلب مباشرة إلى صفحة المنتج الرسمية سواء لدى المورد المحلي أو المتجر العالمي.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
          </>
        )}
      </main>

      <footer className="relative z-10 border-t border-white/10 bg-[#050609]">
        <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-5 px-4 py-8 text-sm text-[#94A3B8] md:flex-row sm:px-6 lg:px-8">
          <div className={`flex flex-wrap items-center justify-center gap-2 text-center ${isRtl ? 'md:text-right' : 'md:text-left'}`}>
            <span dir="ltr" className="font-display font-bold text-white">
              OmniMarket <span className="text-[#FF9900]">Global</span>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {isEn
                ? 'Your All-in-One Global & Local Marketplace'
                : 'السوق الشامل للمنتجات المحلية والمستوردة'}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3">
            <a
              href="#signature-perfumes"
              onClick={(e) => {
                e.preventDefault();
                setActiveView('noon');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-white transition-colors"
            >
              {tUi(lang, 'nav_perfumes_noon')}
            </a>
            <a
              href="#temu-products"
              onClick={(e) => {
                e.preventDefault();
                setActiveView('temu');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="font-semibold text-[#FB923C] hover:text-[#FED7AA] transition-colors"
            >
              {tUi(lang, 'nav_temu')}
            </a>
            <a
              href="#games-section"
              onClick={(e) => {
                e.preventDefault();
                setActiveView('play');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="font-semibold text-[#38BDF8] hover:text-[#67E8F9] transition-colors"
            >
              {tUi(lang, 'nav_games')}
            </a>
            <a
              href="#imported-market"
              onClick={() => setActiveView('main')}
              className="hover:text-white transition-colors"
            >
              {tUi(lang, 'nav_imported')}
            </a>
            <a
              href="#brand-stores"
              onClick={(e) => {
                e.preventDefault();
                setActiveView('stores');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="font-semibold text-[#FDBA74] hover:text-white transition-colors"
            >
              {tUi(lang, 'nav_stores')}
            </a>
            {localAll.length > 0 && (
              <a
                href="#local-market"
                onClick={() => setActiveView('main')}
                className="hover:text-white transition-colors"
              >
                {tUi(lang, 'nav_local')}
              </a>
            )}
            <a
              href="#departments"
              onClick={() => setActiveView('main')}
              className="hover:text-white transition-colors"
            >
              {tUi(lang, 'nav_departments')}
            </a>
            <a
              href="https://omnimarket-shop.blogspot.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#67E8F9] hover:text-white hover:underline underline-offset-4 transition-colors"
            >
              {tUi(lang, 'nav_blog')}
            </a>
            <button
              type="button"
              onClick={() => setIsPrivacyOpen(true)}
              className="font-medium text-[#CBD5E1] hover:text-white hover:underline underline-offset-4 transition-colors"
            >
              {tUi(lang, 'nav_privacy')}
            </button>
            <button
              type="button"
              onClick={() => setIsContactOpen(true)}
              className="font-semibold text-[#FBBF24] hover:text-[#FDE68A] hover:underline underline-offset-4 transition-colors"
            >
              {tUi(lang, 'nav_contact')}
            </button>
          </div>
        </div>
      </footer>

      {/* Floating Product Comparison Tray */}
      {compareProducts.length > 0 && (
        <div
          className="fixed bottom-4 inset-x-3 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 z-40 mx-auto max-w-xl"
          style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
        >
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#22D3EE]/45 bg-[#090D16]/95 px-3.5 py-2.5 shadow-[0_16px_45px_rgba(0,0,0,0.85),0_0_28px_rgba(34,211,238,0.2)] backdrop-blur-md">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex -space-x-2 rtl:space-x-reverse">
                {compareProducts.map((item) => (
                  <ResilientImage
                    key={item.id}
                    src={item.imageUrl}
                    alt={getLocalizedProductFields(item, lang).title}
                    className="h-9 w-9 rounded-lg border border-white/20 bg-white object-contain p-0.5"
                  />
                ))}
              </div>
              <span className="text-xs sm:text-sm font-bold text-[#E2E8F0] tabular-nums truncate">
                {isEn
                  ? `Compare (${compareProducts.length}/4)`
                  : `للمقارنة (${compareProducts.length}/4)`}
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setIsCompareOpen(true)}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[#22D3EE] px-3 py-1.5 text-xs font-extrabold text-[#06121A] transition-colors hover:bg-[#67E8F9] whitespace-nowrap"
              >
                <Scale className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isEn ? 'Compare Now' : 'قارن الآن'}</span>
              </button>
              <button
                type="button"
                onClick={() => setCompareIds([])}
                aria-label={isEn ? 'Clear comparison list' : 'مسح قائمة المقارنة'}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-[#94A3B8] hover:text-white"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Scroll-to-Top Luminous Button */}
      {showScrollTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label={isEn ? 'Back to top' : 'العودة إلى الأعلى'}
          className={`fixed ${
            compareProducts.length > 0 && activeView !== 'play'
              ? 'bottom-20 sm:bottom-4'
              : 'bottom-4'
          } ${
            isRtl ? 'left-4' : 'right-4'
          } z-30 inline-flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full border border-[#FF9900]/45 bg-[#0D101A]/95 text-[#FBBF24] shadow-[0_8px_28px_rgba(255,153,0,0.3)] backdrop-blur-md transition-all hover:scale-105 hover:border-[#FBBF24] hover:text-white`}
        >
          <ArrowUp className="h-4 w-4" aria-hidden="true" />
        </button>
      )}

      {/* Non-blocking Luminous Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 left-1/2 -translate-x-1/2 z-50 inline-flex items-center gap-2 rounded-xl border border-[#34D399]/50 bg-[#071D16]/95 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#ECFDF5] shadow-[0_12px_36px_rgba(0,0,0,0.75)] backdrop-blur-md"
        >
          <CheckCircle2 className="h-4 w-4 text-[#34D399] shrink-0" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}

      <ProductModal
        lang={lang}
        currency={currency}
        liveFxRates={liveFxRates}
        translatedCatalog={translatedCatalog}
        product={quickViewProduct}
        isSaved={quickViewProduct ? savedIds.includes(quickViewProduct.id) : false}
        onToggleSave={toggleSaveProduct}
        onClose={() => setQuickViewProduct(null)}
        isCompared={quickViewProduct ? compareIds.includes(quickViewProduct.id) : false}
        onToggleCompare={toggleCompareProduct}
        onNotify={notify}
      />

      <CompareModal
        lang={lang}
        currency={currency}
        liveFxRates={liveFxRates}
        translatedCatalog={translatedCatalog}
        isOpen={isCompareOpen}
        products={compareProducts}
        onClose={() => setIsCompareOpen(false)}
        onRemove={toggleCompareProduct}
        onClearAll={() => setCompareIds([])}
      />

      <SavedDrawer
        lang={lang}
        currency={currency}
        liveFxRates={liveFxRates}
        translatedCatalog={translatedCatalog}
        isOpen={isSavedDrawerOpen}
        savedProducts={savedProducts}
        onClose={() => setIsSavedDrawerOpen(false)}
        onRemove={toggleSaveProduct}
        onClearAll={() => setSavedIds([])}
        onNotify={notify}
      />

      <PrivacyPolicyModal
        lang={lang}
        isOpen={isPrivacyOpen}
        onClose={() => setIsPrivacyOpen(false)}
        onOpenContact={() => setIsContactOpen(true)}
      />

      <ContactUsModal
        lang={lang}
        isOpen={isContactOpen}
        onClose={() => setIsContactOpen(false)}
      />

      <MiniAiRobot
        lang={lang}
        currency={currency}
        siteTheme={storeTheme}
        liveFxRates={liveFxRates}
        translatedCatalog={translatedCatalog}
        gameCoverMeta={gameCoverMeta}
        products={visibleProducts}
        activeView={activeView}
        compareCount={compareProducts.length}
        ambientLights={ambientLights}
        onSelectView={setActiveView}
        onQuickViewProduct={handleOpenQuickView}
        onChangeStoreLocale={handleRobotStoreLocaleChange}
        onNavigateToSection={(view, anchor, openGame) => {
          if (view === 'play' && openGame === 'truth_or_dare') {
            setPlayInitialGame('truth_or_dare');
          } else if (view !== 'play') {
            setPlayInitialGame(null);
          }
          setActiveView(view);
          if (anchor) {
            window.setTimeout(() => {
              document
                .getElementById(anchor)
                ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 140);
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }}
      />
    </div>
  );
}
