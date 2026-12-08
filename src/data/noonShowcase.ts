import noonDealsBannerImg from '../assets/images/noon_daily_deals_banner_1794653199818.jpg';
import noonPromoBannerImg from '../assets/images/noon_promo_banner_1795478980793.jpg';
import { resolveLocalAssetUrl } from './localAssets';

export interface NoonCouponItem {
  id: string;
  code: string;
  cashbackPercent: number;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  applyUrl: string;
}

export interface FragranceItem {
  id: string;
  title: string;
  subtitle: string;
  affiliateUrl: string;
  imageUrl?: string;
  priceLabel?: string;
  originalPriceLabel?: string;
  discountLabel?: string;
  isPlaceholder?: boolean;
}

export interface NoonDealPortal {
  id: string;
  regionLabel: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  url: string;
}

export const NOON_BANNER_IMAGE = noonDealsBannerImg;
export const NOON_PROMO_BANNER_IMAGE = noonPromoBannerImg;

export const NOON_CASHBACK_COUPONS: NoonCouponItem[] = [
  {
    id: 'noon-coupon-yxztg',
    code: 'YXZTG',
    cashbackPercent: 10,
    titleAr: 'كود كاش باك 10% · جميع منتجات نون',
    titleEn: '10% Cashback · All Noon Products',
    subtitleAr: 'فعّال على العطور الفاخرة والإلكترونيات وكل الطلبات في نون',
    subtitleEn: 'Valid across signature perfumes, electronics & daily deals on Noon',
    applyUrl: 'https://s.noon.com/F0unB46_z-o',
  },
  {
    id: 'noon-coupon-zskdr',
    code: 'ZSKDR',
    cashbackPercent: 10,
    titleAr: 'كود كاش باك 10% · نون إكسبرس',
    titleEn: '10% Cashback · Noon Express & Tech',
    subtitleAr: 'مناسب لأجهزة ماك بوك، السماعات، اللوحات المفاتيح والعروض السريعة',
    subtitleEn: 'Ideal for laptops, headphones, gaming gear & express deliveries',
    applyUrl: 'https://s.noon.com/UVKCjGDnhqw',
  },
  {
    id: 'noon-coupon-utold',
    code: 'UTOLD',
    cashbackPercent: 10,
    titleAr: 'كود كاش باك 10% · عروض الإمارات والسعودية',
    titleEn: '10% Cashback · Noon UAE & KSA Deals',
    subtitleAr: 'استخدم الكود عند إتمام الشراء للاستفادة من استرداد نقدي فوري 10%',
    subtitleEn: 'Enter at checkout for instant 10% cashback across Noon stores',
    applyUrl: 'https://s.noon.com/F0unB46_z-o',
  },
];

const RAW_INITIAL_FRAGRANCES: FragranceItem[] = [
  {
    id: 'perfume-signature-18',
    title: 'Gucci Intense Oud EDP — عطر غوتشي إنتنس عود',
    subtitle: 'عطر شرقي فاخر من دار غوتشي بنفحات العود الغني، البخور، العنبر، والجلد الفاخر لثبات قوي وحضور استثنائي في المناسبات.',
    affiliateUrl: 'https://s.noon.com/nxN-0m80kXs',
    imageUrl: '/assets/aistudio/17954803556121796264527331906779_a1b6e732.jpg',
    priceLabel: '292.02',
    originalPriceLabel: '680.00',
    discountLabel: 'خصم 57%',
    isPlaceholder: false,
  },
  {
    id: 'perfume-signature-17',
    title: 'Laverne Fearless EDP — عطر لافيرن فيرلس',
    subtitle: 'عطر فاخر من دار لافيرن (Laverne) بنفحات منعشة ودافئة تجمع بين الحمضيات والزعفران والعنبر والأخشاب الفاخرة بحضور جريء وثبات عالٍ.',
    affiliateUrl: 'https://s.noon.com/I_M4CLv5y2M',
    imageUrl: '/assets/aistudio/17954802231574087071180258336355_df35053b.jpg',
    priceLabel: '115.00',
    originalPriceLabel: '145.00',
    discountLabel: 'خصم 20%',
    isPlaceholder: false,
  },
  {
    id: 'perfume-signature-16',
    title: "Afnan Supremacy Collector's Edition EDP — عطر أفنان سوبريماسي كوليكتورز إديشن",
    subtitle: 'عطر رجالي فاخر من دار أفنان بتوليفة عصرية غنية تجمع بين الأناناس المدخن والزهور البيضاء والأخشاب العنبرية بثبات قوي وحضور مميز.',
    affiliateUrl: 'https://s.noon.com/WJnQj5iQ7rk',
    imageUrl: '/assets/aistudio/17954800953261732155596587843965_7576c2fb.jpg',
    priceLabel: '144.00',
    originalPriceLabel: '180.00',
    discountLabel: 'خصم 20%',
    isPlaceholder: false,
  },
  {
    id: 'perfume-signature-15',
    title: 'Lattafa Angham EDP — عطر لطافة أنغام',
    subtitle: 'عطر فاخر بتوليفة دافئة تجمع بين الفانيليا، الزنجبيل، اللافندر، والكاكاو الفاخر بزجاجة ذهبية أنيقة وثبات يدوم طويلاً.',
    affiliateUrl: 'https://s.noon.com/cY3c0UR_hh0',
    imageUrl: '/assets/aistudio/17954799606615760015916802115875_f0ae651e.jpg',
    priceLabel: '85.49',
    isPlaceholder: false,
  },
  {
    id: 'perfume-signature-14',
    title: 'Lattafa Yara EDP (100ml) — عطر لطافة يارا',
    subtitle: 'عطر نسائي فاخر من دار لطافة (أو دو بارفان 100 مل) بنفحات الفانيليا الكريمية والزهور الاستوائية والمسك الناعم بثبات يدوم طويلاً.',
    affiliateUrl: 'https://s.noon.com/yFAtIn1j7Qw',
    imageUrl: '/assets/aistudio/17954797880675952819304272967167_fadb168d.jpg',
    priceLabel: '53.45',
    originalPriceLabel: '64.00',
    discountLabel: 'خصم 16%',
    isPlaceholder: false,
  },
  {
    id: 'perfume-signature-13',
    title: 'LOUZAN طقم عطور المسك الفاخر (4 زجاجات)',
    subtitle: 'صندوق هدايا جلدي فاخر من لوزان (LOUZAN) يضم 4 عطور مسك مميزة: مسك بخور، مسك جولد، مسك كرز، ومسك باودر بثبات راقٍ مثالي للإهداء والاستخدام اليومي.',
    affiliateUrl: 'https://s.noon.com/2PARkVgHSI0',
    imageUrl: '/assets/aistudio/17954796354408794176752010465306_aa86e809.jpg',
    priceLabel: '250.00',
    originalPriceLabel: '500.00',
    discountLabel: 'خصم 50%',
    isPlaceholder: false,
  },
  {
    id: 'perfume-lucent',
    title: 'Perfume Lucent — عطر لوسنت',
    subtitle: 'عطر فاخر مختار بعناية بتوازن عطري أنيق يلائم الإطلالات اليومية والمناسبات الخاصة.',
    affiliateUrl: 'https://s.noon.com/jvOrvLRAIIo',
    imageUrl: 'https://f.nooncdn.com/p/pzsku/ZA69A8ECDD1519A8D675AZ/45/_/1791898032/d1131db4-e34f-4a21-8b10-21bd1a578f61.jpg?width=800',
    priceLabel: '69.00',
    originalPriceLabel: '199.00',
    discountLabel: 'خصم 65%',
    isPlaceholder: false,
  },
  {
    id: 'perfume-signature-2',
    title: 'Jaguar Classic Black EDT (100ml) — عطر جاغوار كلاسيك بلاك',
    subtitle: 'عطر رجالي كلاسيكي (أو دو تواليت 100 مل) بتوازن أنيق يجمع بين الانتعاش والنفحات الدافئة للاستخدام اليومي والمناسبات.',
    affiliateUrl: 'https://s.noon.com/ZenAIJ6qVao',
    imageUrl: 'https://f.nooncdn.com/p/pzsku/Z2A7172342215DE5FA7D5Z/45/_/1779094781/4d45f60b-e9f3-4702-aa35-2d3447bf5940.jpg?width=800',
    priceLabel: '39.00',
    originalPriceLabel: '229.00',
    discountLabel: 'خصم 82%',
    isPlaceholder: false,
  },
  {
    id: 'perfume-signature-3',
    title: 'Lattafa Qimmah EDP (100ml) — عطر لطافة قمة',
    subtitle: 'عطر شرقي فاخر (أو دو بارفان 100 مل) بنفحات عطرية غنية وثبات عالٍ يلائم الإطلالات اليومية والمناسبات الخاصة.',
    affiliateUrl: 'https://s.noon.com/VVsch2njEPQ',
    imageUrl: 'https://f.nooncdn.com/p/v1597729362/N38463927A_3.jpg?width=800',
    priceLabel: '45.00',
    originalPriceLabel: '68.00',
    discountLabel: 'خصم 33%',
    isPlaceholder: false,
  },
  {
    id: 'perfume-signature-4',
    title: 'Villain Snake EDP (100ml) — عطر فيلين سنيك',
    subtitle: 'عطر رجالي فاخر (أو دو بارفان 100 مل) بنفحات قوية وجريئة وثبات عالٍ يلائم السهرات والمناسبات الخاصة.',
    affiliateUrl: 'https://s.noon.com/heGTKE3sOoc',
    imageUrl: 'https://f.nooncdn.com/p/pzsku/ZD75B8ED6BB48ECEDBC87Z/45/_/1786089794/7bc62c49-e429-4f48-a2cf-d8381e49f6a4.jpg?width=800',
    priceLabel: '49.00',
    originalPriceLabel: '149.00',
    discountLabel: 'خصم 67%',
    isPlaceholder: false,
  },
  {
    id: 'perfume-signature-5',
    title: 'U Noir Nectar of Oud EDP (80ml) — عطر نكتار أوف عود',
    subtitle: 'عطر شرقي فاخر (أو دو بارفان 80 مل) بنفحات العود الفاخر والورد والتوت الأحمر لثبات مميز في جميع المناسبات.',
    affiliateUrl: 'https://s.noon.com/3yGkHc3iPlU',
    imageUrl: 'https://f.nooncdn.com/p/pzsku/ZC0026572071CBC4E3171Z/45/1768033301/08a6f5cb-e3c3-467f-ab58-f8452984338f.jpg?width=800',
    priceLabel: '74.71',
    originalPriceLabel: '199.00',
    discountLabel: 'خصم 62%',
    isPlaceholder: false,
  },
  {
    id: 'perfume-signature-6',
    title: 'Villain Smoked Oud EDP (100ml) — عطر فيلين سموكد عود',
    subtitle: 'عطر شرقي مدخن فاخر (أو دو بارفان 100 مل) بنفحات العود الدافئ والبخور لثبات قوي وحضور مميز في المناسبات.',
    affiliateUrl: 'https://s.noon.com/TNfzBvPHKjM',
    imageUrl: 'https://f.nooncdn.com/p/pzsku/Z4DD93ECAE73AA9B2A756Z/45/_/1784699176/89bf5173-c4bf-444b-92dd-f755d4b50442.jpg?width=800',
    priceLabel: '60.03',
    originalPriceLabel: '299.00',
    discountLabel: 'خصم 79%',
    isPlaceholder: false,
  },
  {
    id: 'perfume-signature-7',
    title: 'Beardo Whisky Smoke EDP (50ml) — عطر بيردو ويسكي سموك',
    subtitle: 'عطر رجالي دافئ (أو دو بارفان 50 مل) بنفحات خشبية مدخنة وتوابل غنية لثبات قوي في السهرات والأمسيات الخاصة.',
    affiliateUrl: 'https://s.noon.com/3lNF8KJWFW4',
    imageUrl: 'https://f.nooncdn.com/p/pzsku/Z148CF3CD2C8D7B54AEE6Z/45/1763375864/44e2b1fd-cc43-4d6a-ae8c-79ace510801e.jpg?width=800',
    priceLabel: '30.19',
    originalPriceLabel: '36.32',
    discountLabel: 'خصم 16%',
    isPlaceholder: false,
  },
  {
    id: 'perfume-signature-8',
    title: 'Versace Eros — عطر فرزاتشي إيروس',
    subtitle: 'عطر رجالي فاخر من دار فرزاتشي بتركيبة عطرية منعشة وجذابة تجمع بين النعناع والفانيليا والأخشاب الفاخرة.',
    affiliateUrl: 'https://s.noon.com/7m_6h9oNPyc',
    imageUrl: 'https://f.nooncdn.com/p/pzsku/ZD4AC76144936DDFFF59BZ/45/_/1779704534/d7d931b1-6a2a-41f3-98ce-934ea32c79de.jpg?width=800',
    priceLabel: '172.55',
    originalPriceLabel: '419.00',
    discountLabel: 'خصم 58%',
    isPlaceholder: false,
  },
  {
    id: 'perfume-signature-9',
    title: 'Afnan 9pm Night Out Extrait (100ml) — عطر أفنان 9 بي إم نايت أوت',
    subtitle: 'عطر فاخر بتركيز عالٍ (إكستريت دو بارفان 100 مل) بنفحات مسائية جذابة وثبات يدوم طويلاً للسهرات والمناسبات.',
    affiliateUrl: 'https://s.noon.com/jihLeZIIuDY',
    imageUrl: 'https://f.nooncdn.com/p/pzsku/ZF1B5CCC0538DDA07B833Z/45/1767849641/36fc1efd-9311-44f8-8fb1-fd17d08a7e34.jpg?width=800',
    priceLabel: '128.25',
    originalPriceLabel: '180.00',
    discountLabel: 'خصم 28%',
    isPlaceholder: false,
  },
  {
    id: 'perfume-signature-10',
    title: 'Afnan Supremacy Tapis Rouge — عطر أفنان سوبريماسي تابيس روج',
    subtitle: 'عطر فاخر من دار أفنان بنفحات فاكهية وزهرية دافئة مع لمسة شرقية أنيقة وثبات مميز طوال اليوم.',
    affiliateUrl: 'https://s.noon.com/zWpGgrkxo6Y',
    imageUrl: 'https://f.nooncdn.com/p/pzsku/Z7BDBFCD826328A282FDCZ/45/1767809140/c615df3d-5c24-4932-bb4e-948a073b0d29.jpg?width=800',
    priceLabel: '119.99',
    originalPriceLabel: '180.00',
    discountLabel: 'خصم 33%',
    isPlaceholder: false,
  },
  {
    id: 'perfume-signature-11',
    title: 'Lattafa Khamrah EDP (100ml) — عطر لطافة خمرة',
    subtitle: 'عطر شرقي فاخر (أو دو بارفان 100 مل) بنفحات القرفة والتمر والفانيليا والعنبر الدافئ لثبات استثنائي وحضور راقٍ.',
    affiliateUrl: 'https://s.noon.com/SkjuzCze7YY',
    imageUrl: 'https://f.nooncdn.com/p/pzsku/ZF23DE5EC51560ADE2D7EZ/45/1748345898/d89102f7-fc15-4b19-a050-bf8f544e4765.jpg?width=800',
    priceLabel: '79.00',
    originalPriceLabel: '129.00',
    discountLabel: 'خصم 38%',
    isPlaceholder: false,
  },
  {
    id: 'perfume-signature-12',
    title: 'Liquid Brun — عطر ليكويد برون',
    subtitle: 'عطر فاخر بتوليفة دافئة من الفانيليا والقرفة والأخشاب الشرقية يمنحك حضوراً مميزاً وثباتاً يدوم طويلاً.',
    affiliateUrl: 'https://s.noon.com/bPJtYFAYoTE',
    imageUrl: 'https://f.nooncdn.com/p/pzsku/Z9958B34101783F071412Z/45/_/1775489494/cfb4bdc8-da1d-42a2-bd1a-0ec5bedeeb32.jpg?width=800',
    priceLabel: '99.00',
    originalPriceLabel: '180.00',
    discountLabel: 'خصم 45%',
    isPlaceholder: false,
  },
];

export const INITIAL_FRAGRANCES: FragranceItem[] = RAW_INITIAL_FRAGRANCES.map((item) => ({
  ...item,
  imageUrl: item.imageUrl ? resolveLocalAssetUrl(item.imageUrl) : item.imageUrl,
}));

export interface NoonProductItem {
  id: string;
  categoryLabel: string;
  title: string;
  subtitle: string;
  affiliateUrl: string;
  imageUrl: string;
  priceLabel?: string;
  originalPriceLabel?: string;
  discountLabel?: string;
}

export const NOON_SELECTED_PRODUCTS: NoonProductItem[] = [
  {
    id: 'noon-prod-macbook-m5',
    categoryLabel: 'منتجات نون المختارة · إلكترونيات',
    title: 'Apple MacBook Air 13" M5 (16GB / 512GB)',
    subtitle:
      'حاسوب محمول Apple MacBook Air مقاس 13 بوصة بمعالج Apple M5 Air وذاكرة 16GB RAM وسعة تخزين 512GB ونظام macOS مع ضمان عالمي.',
    affiliateUrl: 'https://s.noon.com/iDm7_nj5nr0',
    imageUrl:
      'https://f.nooncdn.com/p/pzsku/ZF33AD308ED7C8FEF62AFZ/45/_/1779094631/3e10b820-8dd7-4906-8363-7348ab0f9279.jpg?width=800',
    priceLabel: '4,899.00',
    originalPriceLabel: '6,199.00',
    discountLabel: 'خصم 20%',
  },
  {
    id: 'noon-prod-macbook-case-mf',
    categoryLabel: 'منتجات نون المختارة · إكسسوارات',
    title: 'M&F غطاء حماية صلب لأجهزة MacBook',
    subtitle:
      'غطاء حماية صلب شفاف بتصميم نحيف وأنيق من M&F لحماية جهاز MacBook من الخدوش والصدمات اليومية مع فتحات تهوية دقيقة.',
    affiliateUrl: 'https://s.noon.com/797DJpSYX-4',
    imageUrl:
      'https://f.nooncdn.com/p/pzsku/Z9760E0B1FB58F0D5368BZ/45/_/1789756610/0913ee0d-bef6-4ede-89b3-2e6af646ae57.jpg?width=800',
    priceLabel: '43.00',
    originalPriceLabel: '89.00',
    discountLabel: 'خصم 51%',
  },
  {
    id: 'noon-prod-mf-keyboard-rgb',
    categoryLabel: 'منتجات نون المختارة · ألعاب وإلكترونيات',
    title: 'M&F لوحة مفاتيح ميكانيكية للألعاب (65% RGB · USB-C)',
    subtitle:
      'لوحة مفاتيح ميكانيكية مدمجة بنسبة 65% (68 مفتاحاً) من M&F بإضاءة RGB متعددة الألوان، مفاتيح متدرجة اللون، وكابل USB-C قابل للفصل.',
    affiliateUrl: 'https://s.noon.com/qqS28mRanPw',
    imageUrl:
      'https://f.nooncdn.com/p/pzsku/Z9917061F75A87497AFC0Z/45/_/1789733650/484b426f-208d-4948-8721-ece82caf55ca.jpg?width=800',
    priceLabel: '109.00',
    originalPriceLabel: '197.99',
    discountLabel: 'خصم 44%',
  },
  {
    id: 'noon-prod-hyperx-headset',
    categoryLabel: 'منتجات نون المختارة · ألعاب وصوتيات',
    title: 'HyperX Cloud Stinger Core سماعة ألعاب مع ميكروفون',
    subtitle:
      'سماعة ألعاب خفيفة الوزن من HyperX باللون الأبيض والأحمر مع وسادات مريحة وصوت نقي وميكروفون مدمج عازل للضوضاء.',
    affiliateUrl: 'https://s.noon.com/Fy3o3eow1sA',
    imageUrl:
      'https://f.nooncdn.com/p/pzsku/ZFC9FF81AF37EBA22FF68Z/45/_/1779339858/06f82832-7894-4b7d-96e2-b0f7bde5ba62.jpg?width=800',
    priceLabel: '99.00',
    originalPriceLabel: '175.00',
    discountLabel: 'خصم 43%',
  },
  {
    id: 'noon-prod-nacodex-keyboard-60',
    categoryLabel: 'منتجات نون المختارة · ألعاب وإلكترونيات',
    title: 'NACODEX لوحة مفاتيح ميكانيكية للألعاب (60% أبيض · Red Switch)',
    subtitle:
      'لوحة مفاتيح ميكانيكية مدمجة بنسبة 60% باللون الأبيض من NACODEX بمفاتيح حمراء سريعة الاستجابة و17 وضع إضاءة RGB.',
    affiliateUrl: 'https://s.noon.com/wosaAgeXleE',
    imageUrl:
      'https://f.nooncdn.com/p/pzsku/Z912CBE6EE9EB90D176FDZ/45/_/1793090678/5d95c1a4-3744-4504-9085-a152509c8655.jpg?width=800',
    priceLabel: '65.80',
    originalPriceLabel: '188.00',
    discountLabel: 'خصم 65%',
  },
  {
    id: 'noon-prod-hp-smart-tank-580',
    categoryLabel: 'منتجات نون المختارة · طابعات ومكتب',
    title: 'HP Smart Tank 580 طابعة لاسلكية متعددة الوظائف',
    subtitle:
      'طابعة HP Smart Tank 580 الكل في واحد (طباعة، مسح ضوئي، نسخ) بنظام خزانات الحبر الاقتصادي واتصال Wi-Fi لاسلكي.',
    affiliateUrl: 'https://s.noon.com/LkO9KZeyVIA',
    imageUrl:
      'https://f.nooncdn.com/p/pzsku/Z3EF6789E5876AD831729Z/45/_/1780306442/b8c56709-8005-415f-9179-469e6c247bcd.jpg?width=800',
    priceLabel: '629.00',
    originalPriceLabel: '799.00',
    discountLabel: 'خصم 21%',
  },
  {
    id: 'noon-prod-epson-ecotank',
    categoryLabel: 'منتجات نون المختارة · طابعات ومكتب',
    title: 'Epson EcoTank طابعة لاسلكية متعددة الوظائف (مع حبر 3 سنوات)',
    subtitle:
      'طابعة Epson EcoTank الكل في واحد بمغذي مستندات تلقائي (ADF) وشاشة ملونة واتصال لاسلكي مع 5 عبوات حبر تكفي حتى 3 سنوات.',
    affiliateUrl: 'https://s.noon.com/iFcfqi2qFtc',
    imageUrl:
      'https://f.nooncdn.com/p/pzsku/Z0C7BEFFCF0904709036FZ/45/_/1787649698/5153a988-8ccd-431d-9100-f4fe136de5f6.jpg?width=800',
    priceLabel: '1,449.00',
  },
  {
    id: 'noon-prod-ugreen-4k-webcam',
    categoryLabel: 'منتجات نون المختارة · كاميرات وملحقات',
    title: 'UGREEN كاميرا ويب 4K UHD مع ميكروفون AI وحامل ثلاثي',
    subtitle:
      'كاميرا ويب احترافية بدقة 4K AF من UGREEN مزودة بميكروفون ذكي عازل للضوضاء، غطاء خصوصية مدمج، محول USB-C وحامل ثلاثي.',
    affiliateUrl: 'https://s.noon.com/VNF7MLU78RY',
    imageUrl:
      'https://f.nooncdn.com/p/pzsku/Z22494A062CDD7216FDEAZ/45/_/1785995226/6915e0ff-a418-4894-80d7-282d0a8607ae.jpg?width=800',
    priceLabel: '249.00',
    originalPriceLabel: '323.70',
    discountLabel: 'خصم 23%',
  },
  {
    id: 'noon-prod-anker-powerconf-c200',
    categoryLabel: 'منتجات نون المختارة · كاميرات وملحقات',
    title: 'Anker PowerConf C200 كاميرا ويب 2K HD مع غطاء خصوصية',
    subtitle:
      'كاميرا ويب Anker PowerConf C200 بدقة 2K فائقة الوضوح، زاوية رؤية قابلة للتعديل حتى 95°، ميكروفونات AI مزدوجة وغطاء خصوصية مدمج.',
    affiliateUrl: 'https://s.noon.com/jH7a7uvOyZE',
    imageUrl:
      'https://f.nooncdn.com/p/pzsku/ZD65DAF657ECD29E2EFD8Z/45/1759222549/22d44afb-8590-4a4e-9a25-8de3e34a709e.jpg?width=800',
    priceLabel: '159.00',
    originalPriceLabel: '349.00',
    discountLabel: 'خصم 54%',
  },
  {
    id: 'noon-prod-anker-wireless-stand',
    categoryLabel: 'منتجات نون المختارة · شواحن وإكسسوارات',
    title: 'Anker حامل شحن لاسلكي سريع 10W (معتمد Qi)',
    subtitle:
      'حامل شحن لاسلكي من Anker بقدرة 10 واط معتمد بشهادة Qi، يدعم الشحن العمودي والأفقي للهواتف الذكية بتصميم أنيق ومؤشر LED.',
    affiliateUrl: 'https://s.noon.com/YPtn1epCA4U',
    imageUrl:
      'https://f.nooncdn.com/p/pzsku/Z164B0AF00BDF1E180623Z/45/1759223328/166bfaa2-5ea4-4f64-a904-e3c056139c9f.jpg?width=800',
    priceLabel: '58.00',
    originalPriceLabel: '99.00',
    discountLabel: 'خصم 41%',
  },
];

export const NOON_DEAL_PORTALS: NoonDealPortal[] = [
  {
    id: 'noon-uae',
    regionLabel: 'الإمارات العربية المتحدة · UAE Store',
    title: 'عروض نون الإمارات — Homepage UAE',
    subtitle:
      'تصفح أحدث العروض والتخفيضات اليومية الحصرية على العطور، الإلكترونيات، الأزياء، ومنتجات المنزل في متجر نون الإمارات.',
    ctaLabel: 'تصفح عروض الإمارات',
    url: 'https://s.noon.com/F0unB46_z-o',
  },
  {
    id: 'noon-ksa',
    regionLabel: 'المملكة العربية السعودية · KSA Store',
    title: 'عروض نون السعودية — Homepage KSA',
    subtitle:
      'اكتشف آلاف المنتجات والعروض الكبرى اليومية في متجر نون السعودية بأسعار تنافسية وتشكيلات متجددة باستمرار.',
    ctaLabel: 'تصفح عروض السعودية',
    url: 'https://s.noon.com/UVKCjGDnhqw',
  },
];

export function generateNoonShowcaseHtml(fragrances: FragranceItem[]): string {
  const safeFragrances = JSON.stringify(
    fragrances.map((item) => ({
      ...item,
      imageUrl:
        item.imageUrl && item.imageUrl.startsWith('http') ? item.imageUrl : '',
    })),
  ).replace(/</g, '\\u003c');
  const safePortals = JSON.stringify(NOON_DEAL_PORTALS).replace(/</g, '\\u003c');

  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-2N36SF84RN"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-2N36SF84RN');
  </script>
  <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-PPT6Z8QP"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
  </script>
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>عطور مميزة وعروض نون الكبرى — Signature Perfumes &amp; Daily Deals</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@600;700;800&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    :root { --bg:#fafaf8; --surface:#ffffff; --stone:#f3f1ed; --border:#e5e3de; --ink:#18181b; --muted:#52525b; --subtle:#71717a; --gold:#d97706; --accent:#ff9900; }
    * { box-sizing:border-box; }
    body { margin:0; background:var(--bg); color:var(--ink); font-family:"IBM Plex Sans Arabic",Arial,sans-serif; line-height:1.6; }
    h1,h2,h3 { font-family:"Cairo",Arial,sans-serif; margin:0; }
    a { text-decoration:none; color:inherit; }
    .container { max-width:1200px; margin:0 auto; padding:0 16px; }
    .topbar { background:var(--surface); border-bottom:1px solid var(--border); height:64px; display:flex; align-items:center; }
    .topbar-inner { display:flex; align-items:center; justify-content:space-between; width:100%; gap:20px; }
    .brand { font-family:"Cairo",sans-serif; font-weight:800; font-size:19px; }
    .nav { display:flex; gap:20px; font-size:14px; font-weight:500; color:var(--muted); }
    .hero { background:var(--surface); border-bottom:1px solid var(--border); padding:48px 0; }
    .hero-meta { font-size:13px; color:var(--subtle); margin-bottom:12px; }
    .hero h1 { font-size:clamp(28px,4vw,42px); font-weight:800; line-height:1.25; max-width:700px; }
    .hero p { margin:14px 0 0; max-width:640px; color:var(--muted); font-size:16px; }
    .hero-actions { display:flex; flex-wrap:wrap; gap:12px; margin-top:24px; }
    .btn-primary { display:inline-flex; align-items:center; justify-content:center; min-height:44px; padding:0 22px; border-radius:8px; background:var(--accent); color:var(--ink); font-size:14px; font-weight:700; border:0; cursor:pointer; }
    .btn-dark { display:inline-flex; align-items:center; justify-content:center; min-height:44px; padding:0 22px; border-radius:8px; background:var(--ink); color:#fff; font-size:14px; font-weight:700; border:0; cursor:pointer; }
    .btn-outline { display:inline-flex; align-items:center; justify-content:center; min-height:44px; padding:0 20px; border-radius:8px; background:var(--surface); color:var(--ink); border:1px solid #d4d4d8; font-size:14px; font-weight:600; cursor:pointer; }
    .section { padding:44px 0; }
    .section-head { display:flex; flex-wrap:wrap; align-items:flex-end; justify-content:space-between; gap:16px; border-bottom:1px solid var(--border); padding-bottom:14px; margin-bottom:24px; }
    .section-head p { margin:6px 0 0; color:var(--muted); font-size:15px; }
    .grid-3 { display:flex; flex-direction:row; gap:20px; overflow-x:auto; padding-bottom:14px; scroll-snap-type:x mandatory; }
    .card { width:275px; flex-shrink:0; scroll-snap-align:start; background:var(--surface); border:1px solid var(--border); border-radius:14px; overflow:hidden; display:flex; flex-direction:column; }
    .card-media { aspect-ratio:4/3; background:var(--stone); display:flex; align-items:center; justify-content:center; padding:18px; }
    .card-media img { width:100%; height:100%; object-fit:contain; }
    .card-body { padding:20px; display:flex; flex-direction:column; flex:1; }
    .card-kicker { font-size:12px; color:var(--subtle); margin-bottom:6px; }
    .card-title { font-size:18px; font-weight:800; }
    .card-pricing { display:flex; flex-wrap:wrap; align-items:baseline; gap:8px; margin-top:8px; font-variant-numeric:tabular-nums; }
    .price-now { font-size:18px; font-weight:800; color:#92400e; }
    .price-was { font-size:14px; color:var(--subtle); text-decoration:line-through; }
    .price-off { font-size:12px; font-weight:700; color:#047857; }
    .card-desc { font-size:14px; color:var(--muted); margin:10px 0 18px; flex:1; }
    .deals-band { background:var(--ink); color:#fff; padding:48px 0; }
    .deals-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(300px,1fr)); gap:20px; margin-top:26px; }
    .deal-card { background:#27272a; border:1px solid #3f3f46; border-radius:14px; padding:24px; display:flex; flex-direction:column; justify-content:space-between; }
    .deal-card p { color:#d4d4d8; font-size:14px; margin:10px 0 20px; }
    .empty-card { border:1px dashed #d4d4d0; background:var(--stone); border-radius:14px; padding:24px; display:flex; flex-direction:column; justify-content:space-between; min-height:320px; }
  </style>
</head>
<body>
  <noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-PPT6Z8QP" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
  <header class="topbar">
    <div class="container topbar-inner">
      <a href="#top" class="brand">Signature Perfumes &amp; Daily Deals</a>
      <nav class="nav">
        <a href="#signature-perfumes">عطور مميزة</a>
        <a href="#daily-deals">عروض نون الكبرى</a>
      </nav>
    </div>
  </header>
  <main id="top">
    <section class="hero">
      <div class="container">
        <div class="hero-meta">واجهة متجر مخصصة · عطور مميزة · عروض نون الكبرى</div>
        <h1>عطور مميزة وعروض نون الكبرى في واجهة أنيقة ومباشرة</h1>
        <p>تشكيلة مختارة بعناية من أرقى العطور لتلائم كل المناسبات، إلى جانب بوابة مباشرة لأكبر العروض اليومية في نون الإمارات ونون السعودية.</p>
        <div class="hero-actions">
          <a href="#signature-perfumes" class="btn-dark">تصفح العطور المميزة</a>
          <a href="#daily-deals" class="btn-primary">عروض نون الكبرى</a>
        </div>
      </div>
    </section>

    <section id="signature-perfumes" class="section">
      <div class="container">
        <div class="section-head">
          <div>
            <h2>عطور مميزة / Signature Perfumes</h2>
            <p>تشكيلة مختارة بعناية من أرقى العطور لتلائم كل المناسبات.</p>
          </div>
        </div>
        <div class="grid-3" id="perfume-grid"></div>
      </div>
    </section>

    <section id="daily-deals" class="deals-band">
      <div class="container">
        <div style="font-size:13px;color:#a1a1aa;margin-bottom:8px;">المتجر الشامل والعروض الكبرى · Daily Deals</div>
        <h2 style="font-size:28px;font-weight:800;">عروض نون الكبرى / Daily Deals</h2>
        <p style="color:#d4d4d8;margin-top:8px;max-width:650px;">تصفح آلاف المنتجات والعروض اليومية الحصرية بأفضل الأسعار.</p>
        <div class="deals-grid" id="deals-grid"></div>
      </div>
    </section>
  </main>
  <script>
    (function(){
      var fragrances = ${safeFragrances};
      var portals = ${safePortals};
      function esc(s){ return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
      var bottleSvg = '<svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#92400e" stroke-width="1.4"><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M8 7h8l1.5 3.5V19a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-8.5L8 7z"/><path d="M9.5 13h5"/></svg>';
      var pHtml = fragrances.map(function(item){
        var pricingHtml = '';
        if (item.priceLabel || item.originalPriceLabel || item.discountLabel) {
          pricingHtml = '<div class="card-pricing">' +
            (item.priceLabel ? '<span class="price-now" dir="ltr">' + esc(item.priceLabel) + '</span>' : '') +
            (item.originalPriceLabel ? '<span class="price-was" dir="ltr">' + esc(item.originalPriceLabel) + '</span>' : '') +
            ((item.priceLabel || item.originalPriceLabel) && item.discountLabel ? '<span aria-hidden="true" style="color:#a1a1aa;">·</span>' : '') +
            (item.discountLabel ? '<span class="price-off">' + esc(item.discountLabel) + '</span>' : '') +
          '</div>';
        }
        return '<article class="card">' +
          '<div class="card-media">' + (item.imageUrl ? '<img src="'+esc(item.imageUrl)+'" alt="'+esc(item.title)+'" referrerpolicy="no-referrer" />' : bottleSvg) + '</div>' +
          '<div class="card-body">' +
            '<div class="card-kicker">عطور مميزة · Signature Perfumes</div>' +
            '<h3 class="card-title">' + esc(item.title) + '</h3>' +
            pricingHtml +
            '<p class="card-desc">' + esc(item.subtitle) + '</p>' +
            '<a href="' + esc(item.affiliateUrl) + '" target="_blank" rel="noopener noreferrer" class="btn-dark" style="width:100%;">تسوق العطر الآن</a>' +
          '</div>' +
        '</article>';
      }).join('');
      document.getElementById('perfume-grid').innerHTML = pHtml;
      document.getElementById('deals-grid').innerHTML = portals.map(function(p, idx){
        return '<article class="deal-card">' +
          '<div>' +
            '<div style="font-size:12px;color:#a1a1aa;margin-bottom:6px;">' + esc(p.regionLabel) + '</div>' +
            '<h3 style="font-size:20px;font-weight:800;">' + esc(p.title) + '</h3>' +
            '<p>' + esc(p.subtitle) + '</p>' +
          '</div>' +
          '<a href="' + esc(p.url) + '" target="_blank" rel="noopener noreferrer" class="' + (idx === 0 ? 'btn-primary' : 'btn-outline') + '" style="width:100%;">' + esc(p.ctaLabel) + '</a>' +
        '</article>';
      }).join('');
    })();
  </script>
</body>
</html>`;
}
