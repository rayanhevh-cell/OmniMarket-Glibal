import { resolveLocalAssetUrl } from './localAssets';

export type ProductOrigin = 'imported' | 'local';

export type ProductSection =
  | 'latest'
  | 'featured'
  | 'more'
  | 'womens-fashion'
  | 'extra'
  | 'mobile-phones'
  | 'workshop'
  | 'gaming-pc'
  | 'ai'
  | 'play-games'
  | 'play-games-ps5'
  | 'local-fashion'
  | 'local-home'
  | 'local-crafts'
  | 'local-daily';

export type ProductCategory = 'apparel' | 'lifestyle' | 'electronics' | 'home' | 'crafts' | 'tools' | 'ai';

export interface LocalDepartmentConfig {
  section: Extract<ProductSection, 'local-fashion' | 'local-home' | 'local-crafts' | 'local-daily'>;
  title: string;
  subtitle: string;
  defaultCategory: ProductCategory;
  defaultCategoryLabel: string;
}

export const LOCAL_DEPARTMENTS: LocalDepartmentConfig[] = [
  {
    section: 'local-fashion',
    title: 'أزياء وأحذية محلية',
    subtitle: 'مكان مخصص لروابط الملابس، الأحذية، والإكسسوارات المصنوعة أو المتوفرة محلياً',
    defaultCategory: 'apparel',
    defaultCategoryLabel: 'أزياء محلية',
  },
  {
    section: 'local-home',
    title: 'إلكترونيات ولوازم منزلية محلية',
    subtitle: 'مكان مخصص لروابط الأجهزة، الهواتف، ومستلزمات المنزل والمطبخ من الموردين المحليين',
    defaultCategory: 'home',
    defaultCategoryLabel: 'منزل وإلكترونيات محلية',
  },
  {
    section: 'local-crafts',
    title: 'صناعات تقليدية ومنتجات بلدية',
    subtitle: 'مكان مخصص للحرف اليدوية، الزيوت الطبيعية، والمنتجات الجزائرية الأصيلة',
    defaultCategory: 'crafts',
    defaultCategoryLabel: 'صناعات تقليدية',
  },
  {
    section: 'local-daily',
    title: 'مستلزمات يومية وعناية',
    subtitle: 'مكان مخصص لمنتجات العناية الشخصية، العطور، والاحتياجات اليومية المحلية',
    defaultCategory: 'lifestyle',
    defaultCategoryLabel: 'عناية ومستلزمات يومية',
  },
];

export function getOriginLabel(origin: ProductOrigin): string {
  return origin === 'local' ? 'منتج محلي' : 'مستورد';
}

export function getSectionLabel(section: ProductSection): string {
  switch (section) {
    case 'latest':
      return 'Comfort & Style';
    case 'featured':
      return 'Touch of Style';
    case 'more':
      return 'T-Shirts Hub';
    case 'womens-fashion':
      return "Women's Fashion";
    case 'extra':
      return 'Tech & Gadgets';
    case 'mobile-phones':
      return 'Mobile Phones & Accessories';
    case 'workshop':
      return 'Tools & Hardware';
    case 'gaming-pc':
      return 'Computers & Gaming';
    case 'ai':
      return 'منتجات AI';
    case 'play-games':
      return 'ألعاب PS4';
    case 'play-games-ps5':
      return 'ألعاب PS5';
    case 'local-fashion':
      return 'أزياء وأحذية محلية';
    case 'local-home':
      return 'إلكترونيات ومنزل محلي';
    case 'local-crafts':
      return 'صناعات تقليدية';
    case 'local-daily':
      return 'مستلزمات يومية محلية';
  }
}

export interface Product {
  id: string;
  title: string;
  priceDa: number;
  priceFormatted: string;
  secondaryPrice?: string;
  imageUrl: string;
  affiliateUrl: string;
  origin: ProductOrigin;
  section: ProductSection;
  category: ProductCategory;
  categoryLabel: string;
  description: string;
  imageFit: 'contain' | 'cover';
  isFlashDeal?: boolean;
}

const RAW_INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-226',
    title: 'نظارة الواقع الافتراضي ثلاثية الأبعاد VRG Pro مع سماعات ستيريو مدمجة للألعاب والأفلام (خصم 62%)',
    priceDa: 3755.21,
    priceFormatted: '3,755.21 DA',
    secondaryPrice: '€25.03',
    imageUrl: '/assets/aistudio/temu_item_1795650600.webp',
    affiliateUrl: 'https://temu.to/k/e4awtc5f1aw',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'إلكترونيات مستوردة',
    description:
      'نظارة الواقع الافتراضي VRG Pro ثلاثية الأبعاد بزاوية مشاهدة غامرة للهواتف الذكية، مزودة بسماعات أذن ستيريو مدمجة عالية الوضوح وعازلة للضوضاء مع حزام رأس مريح وقابل للتعديل لتجربة ألعاب سباق غامرة وسينما 3D منزلية من Temu، مضافة إلى قسم الملحقات والأجهزة التقنية (Tech & Gadgets) بسعر مخفض €25.03 (خصم 62% بدلاً من €65.17).',
    imageFit: 'cover',
  },
  {
    id: 'prod-225',
    title: 'عجلة قيادة ألعاب السباقات RGB مع ناقل سرعات يدوي 6 سرعات ودواستين ومبدلات سرعة (خصم 39%)',
    priceDa: 20324.39,
    priceFormatted: '20,324.39 DA',
    secondaryPrice: '€135.47',
    imageUrl: '/assets/aistudio/temu_item_1795650500.webp',
    affiliateUrl: 'https://temu.to/k/e80jsoyfi64',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'إلكترونيات مستوردة',
    description:
      'مقود قيادة احترافي لألعاب السباقات والمحاكاة مزود بحلقة إضاءة RGB متدرجة، وبدّالات سرعة خلفية معدنية (Paddle Shifters)، ومقبض مخرّم مريح مع شريط تحديد المنتصف الأحمر، مرفق بناقل حركة يدوي H-Pattern منفصل بـ 6 سرعات ووحدة دواستين (بنزين وفرامل) بسطح معدني ومسند قدم قابل للطي من Temu، مضاف إلى قسم الملحقات والأجهزة التقنية (Tech & Gadgets) بسعر مخفض €135.47 (خصم 39% بدلاً من €223.53).',
    imageFit: 'contain',
  },
  {
    id: 'prod-224',
    title: 'تابلت Android 16 شاشة 10 بوصة (26GB RAM + 128GB) مع كيبورد وماوس وحافظة وقلم لمس (خصم 51%)',
    priceDa: 10673.45,
    priceFormatted: '10,673.45 DA',
    secondaryPrice: '€71.77',
    imageUrl: '/assets/aistudio/temu_item_1795650400.webp',
    affiliateUrl: 'https://temu.to/k/egbs0xmzmmv',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'إلكترونيات مستوردة',
    description:
      'جهاز لوحي (تابلت) متكامل 2 في 1 بشاشة قياس 10 بوصات ونظام Android 16، مزود بذاكرة وصول عشوائي تصل إلى 26GB RAM (6GB + 20GB موسعة) وسعة تخزين داخلية 128GB، ويأتي مع باقة ملحقات كاملة للدراسة والعمل: حافظة مسند قابلة للطي، لوحة مفاتيح بلوتوث لاسلكية، ماوس لاسلكي، قلم لمس، واقي شاشة وكابل شحن USB-C من Temu، مضاف إلى قسم الملحقات والأجهزة التقنية (Tech & Gadgets) بسعر مخفض 10,673.45 DA / €71.77 (خصم 51% بدلاً من 21,978.94 DA / €147.79 · توفير 11,305.49 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-223',
    title: 'موزع منافذ USB-C متعدد 11 في 1 من الألومنيوم (HDMI 4K، VGA، إيثرنت RJ45، قارئ SD وPD · خصم 64%)',
    priceDa: 871.48,
    priceFormatted: '871.48 DA',
    secondaryPrice: '€5.86',
    imageUrl: '/assets/aistudio/temu_item_1795650300.webp',
    affiliateUrl: 'https://temu.to/k/e7eqvz4u8wz',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'إلكترونيات مستوردة',
    description:
      'محول وموزع منافذ احترافي 11 في 1 بمنفذ USB-C وهيكل ألومنيوم أنيق، يجمع منفذ HDMI بدقة 4K Ultra HD ومنفذ شاشات VGA، ومنفذ شبكة إنترنت سلكية RJ45 Ethernet، ومنافذ USB عالية السرعة، وقارئ بطاقات الذاكرة SD وMicroSD (TF)، ومنفذ صوت 3.5mm AUX ومنفذ شحن سريع USB-C PD للابتوب والماك بوك والهواتف من Temu، مضاف إلى قسم الملحقات والأجهزة التقنية (Tech & Gadgets) بسعر مخفض 871.48 DA / €5.86 (خصم 64% بدلاً من 2,441.94 DA / €16.42 · توفير 1,570.46 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-222',
    title: 'ماوس ألعاب سلكي احترافي RGB بتصميم ميكا معدني ودقة تصل إلى 3200 DPI (خصم 64%)',
    priceDa: 792.66,
    priceFormatted: '792.66 DA',
    secondaryPrice: '€5.33',
    imageUrl: '/assets/aistudio/temu_item_1795650200.webp',
    affiliateUrl: 'https://temu.to/k/ebwhg0ld5sj',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'إلكترونيات مستوردة',
    description:
      'ماوس ألعاب سلكي احترافي بتصميم ميكا هيكلي أسود بلمسات معدنية فضية وإضاءة RGB متعددة الألوان (PROFESSIONAL FPS SHOOTER)، مزود بمؤشر وزر تبديل حساسية DPI لأربع مستويات (1200 / 1800 / 2400 / 3200 DPI)، وأزرار جانبية مساعدة وكابل USB مضفر متين للحواسيب واللابتوب من Temu، مضاف إلى قسم الملحقات والأجهزة التقنية (Tech & Gadgets) بسعر مخفض 792.66 DA / €5.33 (خصم 64% بدلاً من 2,203.99 DA / €14.82 · توفير 1,411.33 DA).',
    imageFit: 'cover',
  },
  {
    id: 'prod-221',
    title: 'قميص رجالي أبيض بأكمام طويلة بتصميم عصري غير متماثل مع ربطة عنق سوداء (خصم 62%)',
    priceDa: 1442.56,
    priceFormatted: '1,442.56 DA',
    secondaryPrice: '€9.70',
    imageUrl: '/assets/aistudio/temu_item_1795650100.webp',
    affiliateUrl: 'https://temu.to/k/e35cdj04cuy',
    origin: 'imported',
    section: 'more',
    category: 'apparel',
    categoryLabel: 'T-Shirts Hub',
    description:
      'قميص رجالي أنيق باللون الأبيض الناصع بأكمام طويلة وأساور بأزرار، يتميز بتصميم عصري فريد مزود بحزام تثبيت جانبي غير متماثل وزر معدني أنيق يحمل ربطة عنق سوداء متناسقة لإطلالة رسمية وعصرية متكاملة في المناسبات والعمل من Temu، مضاف إلى قسم الملابس (T-Shirts Hub) بسعر مخفض 1,442.56 DA / €9.70 (خصم 62% بدلاً من 3,762.55 DA / €25.30 · توفير 2,319.99 DA).',
    imageFit: 'cover',
  },
  {
    id: 'prod-220',
    title: 'هودي جيمنج GTA VI (Grand Theft Auto 6) وردي باستيل بطبعة على الصدر والأكمام والقبعة (خصم 62%)',
    priceDa: 1827.74,
    priceFormatted: '1,827.74 DA',
    secondaryPrice: '€12.29',
    imageUrl: '/assets/aistudio/temu_item_1795650000.webp',
    affiliateUrl: 'https://temu.to/k/e2gmsutpyhh',
    origin: 'imported',
    section: 'more',
    category: 'apparel',
    categoryLabel: 'T-Shirts Hub',
    description:
      'هودي شبابي دافئ لعشاق الألعاب باللون الوردي الباستيل مزين بشعار Grand Theft Auto VI (GTA 6) بألوان الغروب وأشجار النخيل على الصدر، مع طبعة Grand Theft Auto على طول الأكمام وشعار صغير على القبعة من الخلف، مزود بجيب كانغارو أمامي وأربطة بيضاء وأساور مضلعة مريحة من Temu، مضاف إلى قسم الملابس (T-Shirts Hub) بسعر مخفض 1,827.74 DA / €12.29 (خصم 62% بدلاً من 4,764.91 DA / €32.04 · توفير 2,937.17 DA).',
    imageFit: 'cover',
  },
  {
    id: 'prod-219',
    title: 'كنزة صوفية رجالية محبوكة بياقة بولو وسحاب نصفي (ستايل أولد ماني كريمي · خصم 65%)',
    priceDa: 2492.5,
    priceFormatted: '2,492.50 DA',
    secondaryPrice: '€16.76',
    imageUrl: '/assets/aistudio/temu_item_1795649900.webp',
    affiliateUrl: 'https://temu.to/k/exraqastuaq',
    origin: 'imported',
    section: 'more',
    category: 'apparel',
    categoryLabel: 'T-Shirts Hub',
    description:
      'كنزة شتوية رجالية فاخرة بأسلوب أولد ماني (Old Money) باللون الأبيض الكريمي وبنقشة ضفائر محبوكة بارزة (Cable-Knit)، مزودة بياقة بولو أنيقة وسحاب نصفي بلسان جلد بني وأطراف مضلعة دافئة للخريف والشتاء (البيع للكنزة فقط) من Temu، مضافة إلى قسم الملابس (T-Shirts Hub) بسعر مخفض 2,492.50 DA / €16.76 (خصم 65% بدلاً من 7,037.31 DA / €47.32 · توفير 4,544.81 DA).',
    imageFit: 'cover',
  },
  {
    id: 'prod-218',
    title: 'تيشيرت رجالي ستريت وير أرجواني وأسود بأكمام طويلة مدمجة وطبعة نجمة WISDOM (خصم 62%)',
    priceDa: 1131.74,
    priceFormatted: '1,131.74 DA',
    secondaryPrice: '€7.61',
    imageUrl: '/assets/aistudio/temu_item_1795649800.webp',
    affiliateUrl: 'https://temu.to/k/eqgj0z83po2',
    origin: 'imported',
    section: 'more',
    category: 'apparel',
    categoryLabel: 'T-Shirts Hub',
    description:
      'تيشيرت رجالي وشبابي ستريت وير عصري بتصميم الطبقات المزدوجة (Fake Two-Piece) يجمع بين تيشيرت أرجواني داكن بياقة دائرية وأكمام طويلة سوداء متباينة، مزين بطبعة نجمة جريئة وكلمة WISDOM باللون الأسود على الصدر وقصة واسعة مريحة للربيع والخريف من Temu، مضاف إلى قسم التيشيرتات والملابس (T-Shirts Hub) بسعر مخفض 1,131.74 DA / €7.61 (خصم 62% بدلاً من 2,950.55 DA / €19.84 · توفير 1,818.81 DA).',
    imageFit: 'cover',
  },
  {
    id: 'prod-217',
    title: 'كيبورد ميكانيكي للألعاب 65% سلكي (68 مفتاحاً بمفاتيح Blue Switch وإضاءة جليدية وزخرفة الموجة اليابانية · خصم 63%)',
    priceDa: 3386.29,
    priceFormatted: '3,386.29 DA',
    secondaryPrice: '€22.77',
    imageUrl: '/assets/aistudio/temu_item_1795649700.webp',
    affiliateUrl: 'https://temu.to/k/eg0z4ff9mb1',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'إلكترونيات مستوردة',
    description:
      'لوحة مفاتيح ميكانيكية مدمجة للألعاب بحجم 65% (68 مفتاحاً) مزودة بمفاتيح Blue Switch الميكانيكية ذات النقرة الملموسة، وإضاءة خلفية زرقاء جليدية (Ice Blue LED) وكابل USB-C قابل للفصل، وتتميز بأغطية مفاتيح ثنائية اللون أسود وأبيض مع مسطرة Spacebar ومفتاح Esc مزينة برسمة الموجة اليابانية العظيمة والشمس الحمراء، ومرفقة بمفاتيح إضافية وأداة نزع الأغطية من Temu، مضافة إلى قسم الملحقات التقنية (Tech & Gadgets) بسعر مخفض 3,386.29 DA / €22.77 (خصم 63% بدلاً من 9,140.17 DA / €61.46 · توفير 5,753.88 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-216',
    title: 'طقم ملابس رجالي قطعتين ستريت وير أبيض: تيشيرت وسروال رياضي واسع بطبعة غوثيك Y2K (خصم 60%)',
    priceDa: 2473.17,
    priceFormatted: '2,473.17 DA',
    secondaryPrice: '€16.63',
    imageUrl: '/assets/aistudio/temu_item_1795649600.webp',
    affiliateUrl: 'https://temu.to/k/evw86ngi5yf',
    origin: 'imported',
    section: 'more',
    category: 'apparel',
    categoryLabel: 'T-Shirts Hub',
    description:
      'طقم ملابس ستريت وير شبابي ورجالي مكون من قطعتين باللون الأبيض الناصع بتصميم Y2K غوثيك عصري: تيشيرت واسع بأكمام قصيرة وياقة دائرية مطبوع على الصدر والكم والظهر برسومات فنية بالأبيض والأسود، مع سروال رياضي مريح برباط خصر ونفس الطبعات الغرافيكية على الأرجل من Temu، مضاف إلى قسم التيشيرتات والملابس (T-Shirts Hub) بسعر مخفض 2,473.17 DA / €16.63 (خصم 60% بدلاً من 6,180.69 DA / €41.56 · توفير 3,707.52 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-215',
    title: 'وحدة تحكم ألعاب سلكية GameSir Tegenaria Lite بتصميم متماثل وعصي Hall Effect (خصم 66%)',
    priceDa: 1891.69,
    priceFormatted: '1,891.69 DA',
    secondaryPrice: '€12.72',
    imageUrl: '/assets/aistudio/temu_item_1795649500.webp',
    affiliateUrl: 'https://temu.to/k/ehhd75zuz43',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'إلكترونيات مستوردة',
    description:
      'يد تحكم ألعاب سلكية احترافية GameSir Tegenaria Lite بتصميم كلاسيكي متماثل لعصي التحكم المزدوجة (أبيض/رمادي ريترو أو رمادي داكن)، مزودة بعصي تحكم دقيقة، وأزرار Capture وHome وM متعددة الوظائف لاستجابة سريعة بدون تأخير على الكمبيوتر والمنصات المتوافقة من Temu، مضافة إلى قسم الملحقات التقنية (Tech & Gadgets) بسعر مخفض 1,891.69 DA / €12.72 (خصم 66% بدلاً من 5,591.77 DA / €37.60 · توفير 3,700.08 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-214',
    title: 'ساعة يد رجالية رياضية كوارتز AURIONN D2 B237 بمينا أزرق داكن وسوار سيليكون (خصم 68%)',
    priceDa: 348.0,
    priceFormatted: '348.00 DA',
    secondaryPrice: '€2.34',
    imageUrl: '/assets/aistudio/temu_item_1795649400.webp',
    affiliateUrl: 'https://temu.to/k/ez7lj3zckzs',
    origin: 'imported',
    section: 'featured',
    category: 'lifestyle',
    categoryLabel: 'القسم المميز',
    description:
      'ساعة يد رجالية رياضية أنيقة من علامة AURIONN طراز D2 B237 بهيكل أسود معدني ومينا أزرق ملكي بلمعة شمسية و3 عدادات فرعية مع عقارب ومؤشرات مضيئة وسوار سيليكون أزرق كحلي مريح للمعصم (تأتي بدون علبة) من Temu، مضافة إلى القسم المميز (Touch of Style) بسعر مخفض 348.00 DA / €2.34 (خصم 68% بدلاً من 1,093.07 DA / €7.35 · توفير 745.07 DA).',
    imageFit: 'cover',
  },
  {
    id: 'prod-213',
    title: 'تيشيرت بولو رجالي أسود بياقة مخططة وشعار حصان مطرز (قماش مسامي خفيف · خصم 60%)',
    priceDa: 765.89,
    priceFormatted: '765.89 DA',
    secondaryPrice: '€5.15',
    imageUrl: '/assets/aistudio/temu_item_1795649300.webp',
    affiliateUrl: 'https://temu.to/k/e4pizl1j43c',
    origin: 'imported',
    section: 'more',
    category: 'apparel',
    categoryLabel: 'T-Shirts Hub',
    description:
      'تيشيرت بولو رجالي كلاسيكي باللون الأسود مع ياقة بولو بلمسة خط أبيض رفيع وثلاثة أزرار أمامية وشعار حصان أبيض مطرز على الصدر، مصنوع من نسيج بوليستر شبكي ناعم ومطاطي يسمح بالتهوية في الصيف والإطلالات اليومية من Temu، مضاف إلى قسم التيشيرتات والملابس (T-Shirts Hub) بسعر مخفض 765.89 DA / €5.15 (خصم 60% بدلاً من 1,925.89 DA / €12.95 · توفير 1,160.00 DA).',
    imageFit: 'cover',
  },
  {
    id: 'prod-212',
    title: 'نظارة الواقع الافتراضي ثلاثية الأبعاد VR Headset للهواتف الذكية مع وسادة ناعمة وضبط البؤرة (خصم 65%)',
    priceDa: 1336.97,
    priceFormatted: '1,336.97 DA',
    secondaryPrice: '€8.99',
    imageUrl: '/assets/aistudio/temu_item_1795649200.webp',
    affiliateUrl: 'https://temu.to/k/e97shjhrq5s',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'إلكترونيات مستوردة',
    description:
      'نظارة الواقع الافتراضي الغامرة 3D VR Headset باللون الأسود لتجربة أفلام وألعاب ثلاثية الأبعاد عبر الهاتف الذكي، مزودة بـ 3 عجلات علوية لضبط البؤرة والمسافة بين العدستين (IPD)، ووسادة إسفنجية ناعمة مريحة للوجه مع حزام رأس مرن قابل للتعديل من Temu، مضافة إلى قسم الملحقات والأجهزة التقنية (Tech & Gadgets) بسعر مخفض 1,336.97 DA / €8.99 (خصم 65% بدلاً من 3,817.58 DA / €25.67 · توفير 2,480.61 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-211',
    title: 'لعبة PlayStation 5: Crimson Desert (نسخة الأقراص الفيزيائية PS5 · خصم 42%)',
    priceDa: 10346.27,
    priceFormatted: '10,346.27 DA',
    secondaryPrice: '€69.57',
    imageUrl: '/assets/aistudio/temu_item_1795649100.webp',
    affiliateUrl: 'https://temu.to/k/eixcjhqjqlb',
    origin: 'imported',
    section: 'play-games-ps5',
    category: 'electronics',
    categoryLabel: 'ألعاب PS5',
    description:
      'نسخة الأقراص الفيزيائية الأصلية من لعبة الأكشن والعالم المفتوح الملحمية Crimson Desert لجهاز PlayStation 5 (من تطوير ونشر Pearl Abyss)، تأتي بعلبة PS5 أصلية وتصنيف CERO Z من Temu، مضافة إلى قسم ألعاب PS5 بسعر مخفض 10,346.27 DA / €69.57 (خصم 42% بدلاً من 17,927.88 DA / €120.55 · توفير 7,581.61 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-210',
    title: 'لعبة PlayStation 5: Resonance - A Plague Tale Legacy (نسخة الأقراص PS5 · خصم 76%)',
    priceDa: 5330.03,
    priceFormatted: '5,330.03 DA',
    secondaryPrice: '€35.84',
    imageUrl: '/assets/aistudio/temu_item_1795649000.webp',
    affiliateUrl: 'https://temu.to/k/e68prodo3fg',
    origin: 'imported',
    section: 'play-games-ps5',
    category: 'electronics',
    categoryLabel: 'ألعاب PS5',
    description:
      'نسخة الأقراص الفيزيائية الأصلية من لعبة المغامرات والأكشن Resonance: A Plague Tale Legacy لجهاز PlayStation 5 (من تطوير Asobo Studio ونشر Focus Entertainment)، تأتي بعلبة PS5 أصلية وتصنيف PEGI 16 من Temu، مضافة إلى قسم ألعاب PS5 بسعر مخفض 5,330.03 DA / €35.84 (خصم 76% بدلاً من 21,800.48 DA / €146.59 · توفير 16,470.45 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-209',
    title: 'لعبة PlayStation 5: Beast of Reincarnation (نسخة الأقراص الفيزيائية PS5 · خصم 73%)',
    priceDa: 4174.5,
    priceFormatted: '4,174.50 DA',
    secondaryPrice: '€28.07',
    imageUrl: '/assets/aistudio/temu_item_1795648900.webp',
    affiliateUrl: 'https://temu.to/k/eay4d1uv1ip',
    origin: 'imported',
    section: 'play-games-ps5',
    category: 'electronics',
    categoryLabel: 'ألعاب PS5',
    description:
      'نسخة الأقراص الأصلية الفيزيائية من لعبة الأكشن والمغامرة Beast of Reincarnation لجهاز PlayStation 5 (من تطوير Game Freak ونشر Fictions / Happinet)، تأتي بعلبة PS5 أصلية مع تصميم فني غني يجمع بين المحارب والذئب الأبيض من Temu، مضافة إلى قسم ألعاب PS5 بسعر مخفض 4,174.50 DA / €28.07 (خصم 73% بدلاً من 15,594.51 DA / €104.86 · توفير 11,420.01 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-208',
    title: 'عجلة قيادة ألعاب السباقات الاحترافية QEOME مع ناقل حركة مدمج ومؤشرات LED (خصم 54%)',
    priceDa: 15161.74,
    priceFormatted: '15,161.74 DA',
    secondaryPrice: '€101.95',
    imageUrl: '/assets/aistudio/temu_item_1795648800.webp',
    affiliateUrl: 'https://temu.to/k/edyeh2qq5ot',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'إلكترونيات مستوردة',
    description:
      'عجلة قيادة ومقود ألعاب سباقات السيارات الواقعية QEOME بتصميم رياضي D-Shape بقبضة مريحة ولمسات معدنية فضية، مزودة بناقل حركة (فيتاس) جانبي مدمج وأزرار تحكم كاملة (D-Pad وأزرار وظائف ومؤشرات LED زرقاء) لتجربة سباق غامرة على الحاسوب ومنصات الألعاب المتوافقة من Temu، مضافة إلى قسم الملحقات والأجهزة التقنية (Tech & Gadgets) بسعر مخفض 15,161.74 DA / €101.95 (خصم 54% بدلاً من 33,059.88 DA / €222.30 · توفير 17,898.14 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-207',
    title: 'حزمة ألعاب متكاملة T-WOLF TF880 (5 في 1): كيبورد وماوس وسماعة ومكبرا صوت ووسادة ماوس RGB (خصم 63%)',
    priceDa: 5753.88,
    priceFormatted: '5,753.88 DA',
    secondaryPrice: '€38.69',
    imageUrl: '/assets/aistudio/temu_item_1795648700.webp',
    affiliateUrl: 'https://temu.to/k/embv00fac20',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'إلكترونيات مستوردة',
    description:
      'باقة ألعاب مكتبية متكاملة 5 في 1 من T-WOLF طراز TF880 تضم كل ما تحتاجه لتجهيز مكتب الألعاب: لوحة مفاتيح كاملة 104 مفاتيح بإضاءة RGB ملونة، وماوس ألعاب سلكي بإضاءة RGB متشعبة، وسماعة رأس ألعاب مريحة بميكروفون وإضاءة RGB، ومكبري صوت ستيريو بإضاءة LED زرقاء، ووسادة ماوس احترافية حمراء من Temu، مضافة إلى قسم الملحقات والأجهزة التقنية (Tech & Gadgets) بسعر مخفض 5,753.88 DA / €38.69 (خصم 63% بدلاً من 15,500.81 DA / €104.23 · توفير 9,746.93 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-206',
    title: 'طقم ألعاب HXSJ سلكي 2 في 1: لوحة مفاتيح بيد واحدة (35 مفتاحاً) مع ماوس مثقب بإضاءة RGB (خصم 64%)',
    priceDa: 2538.61,
    priceFormatted: '2,538.61 DA',
    secondaryPrice: '€17.07',
    imageUrl: '/assets/aistudio/temu_item_1795648600.webp',
    affiliateUrl: 'https://temu.to/k/el1bl5ql7c4',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'إلكترونيات مستوردة',
    description:
      'طقم ألعاب متكامل 2 في 1 من HXSJ يجمع بين لوحة مفاتيح ألعاب سلكية بيد واحدة تضم 35 مفتاحاً بإضاءة RGB ملونة ومسند راحة يد مدمج، مع ماوس ألعاب أبيض خفيف الوزن بتصميم قرص العسل (Honeycomb) وإضاءة RGB وعجلة تمرير مضيئة للتحكم السريع في ألعاب FPS وMOBA على الحاسوب والأجهزة المتوافقة من Temu، مضاف إلى قسم الملحقات والأجهزة التقنية (Tech & Gadgets) بسعر مخفض 2,538.61 DA / €17.07 (خصم 64% بدلاً من 7,061.10 DA / €47.48 · توفير 4,522.49 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-205',
    title: 'سماعة رأس للألعاب خفيفة الوزن (274غ) بإضاءة RGB وميكروفون عازل للضوضاء ومحركات 50 مم (خصم 63%)',
    priceDa: 1836.66,
    priceFormatted: '1,836.66 DA',
    secondaryPrice: '€12.35',
    imageUrl: '/assets/aistudio/temu_item_1795648500.webp',
    affiliateUrl: 'https://temu.to/k/em0s6kug4pr',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'إلكترونيات مستوردة',
    description:
      'سماعة رأس للألعاب باللون الأبيض وإضاءة RGB جذابة بوزن فائق الخفة 274 جرام لراحة كاملة طوال اليوم، مزودة بمحركات صوت عالية الدقة 50 مم لبَاس عميق وصوت محيطي، وميكروفون متعدد الاتجاهات عازل للضوضاء مع وسائد أذن إسفنجية ناعمة (Memory Foam)، متوافقة مع الحاسوب وPS4 وPS5 وXbox وNintendo Switch من Temu، مضافة إلى قسم الملحقات والأجهزة التقنية (Tech & Gadgets) بسعر مخفض 1,836.66 DA / €12.35 (خصم 63% بدلاً من 4,990.96 DA / €33.56 · توفير 3,154.30 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-204',
    title: 'مسدس تدليك العضلات الكهربائي المحمول مع 4 رؤوس ومؤشر سرعات LED ومنفذ USB-C (خصم 65%)',
    priceDa: 1634.4,
    priceFormatted: '1,634.40 DA',
    secondaryPrice: '€10.99',
    imageUrl: '/assets/aistudio/temu_item_1795648300.webp',
    affiliateUrl: 'https://temu.to/k/esirsakkxhq',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'إلكترونيات مستوردة',
    description:
      'جهاز تدليك العضلات العميق المحمول (Massage Gun) بتصميم أنيق باللون الأسود مع لمسات ذهبية، مزود بـ 6 مستويات سرعة ومؤشر إضاءة LED ومنفذ شحن حديث USB Type-C، ويأتي مع 4 رؤوس تدليك قابلة للتبديل (كروي، شوكي، مسطح، وأسطواني) لتخفيف آلام العضلات والرقبة والظهر بعد التمارين أو العمل من Temu، مضاف إلى قسم الملحقات والأجهزة التقنية (Tech & Gadgets) بسعر مخفض 1,634.40 DA / €10.99 (خصم 65% بدلاً من 4,711.37 DA / €31.68 · توفير 3,076.97 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-203',
    title: 'محطة شحن مكتبية نحيفة BlitzWolf BW-S30 بقوة 175W وتقنية GaN مع 6 منافذ وشاشة رقمية (كوبون BG0c3ed8)',
    priceDa: 4308.46,
    priceFormatted: '4,308.46 DA',
    secondaryPrice: 'US$31.49',
    imageUrl: '/assets/aistudio/banggood_item_1795648200.webp',
    affiliateUrl: 'https://ar.banggood.com/custlink/vGKO5B5l9J',
    origin: 'imported',
    section: 'mobile-phones',
    category: 'electronics',
    categoryLabel: 'Mobile Phones & Accessories',
    description:
      'محطة شحن مكتبية نحيفة وعملية BlitzWolf BW-S30 بتقنية GaN وقدرة 175 واط، مزودة بشاشة رقمية LED تعرض الواط الفوري، وتضم 6 منافذ شحن سريع (3 منافذ USB-C بقدرة 100W + منفذ USB-C بقدرة 20W + منفذي USB-A بقدرة 60W) لشحن الهواتف الذكية والأجهزة اللوحية والحواسيب المحمولة بفعالية عالية من Banggood (كوبون BG0c3ed8)، مضافة إلى قسم الهواتف وملحقاتها (Mobile Phones & Accessories) بسعر 4,308.46 DA / US$31.49.',
    imageFit: 'contain',
    isFlashDeal: true,
  },
  {
    id: 'prod-202',
    title: 'محطة شحن مكتبية Bakeey WLX-60E بقوة 210W وتقنية GaN مع كابلين قابلين للسحب و6 منافذ (خصم 24%)',
    priceDa: 6155.53,
    priceFormatted: '6,155.53 DA',
    secondaryPrice: 'US$44.99',
    imageUrl: '/assets/aistudio/banggood_item_1795648100.webp',
    affiliateUrl: 'https://ar.banggood.com/custlink/G3KaF0Pl8m',
    origin: 'imported',
    section: 'mobile-phones',
    category: 'electronics',
    categoryLabel: 'Mobile Phones & Accessories',
    description:
      'محطة شحن مكتبية متطورة Bakeey WLX-60E بتقنية GaN وقدرة 210 واط بمقبس أوروبي (EU Plug)، مزودة بكابلين مدمجين USB-C قابلين للسحب التلقائي (30W لكل كابل) بالإضافة إلى 3 منافذ USB-C بقدرة تصل إلى 45W ومنفذ USB-A بقدرة 30W، مثالية لشحن هواتف iPhone 17 / 16 / 15 / 14 وHuawei وOPPO وVIVO في وقت واحد من Banggood، مضافة إلى قسم الهواتف وملحقاتها (Mobile Phones & Accessories) بسعر مخفض 6,155.53 DA / US$44.99 (خصم 24% بدلاً من 8,071.01 DA / US$58.99 · توفير 1,915.48 DA).',
    imageFit: 'contain',
    isFlashDeal: true,
  },
  {
    id: 'prod-201',
    title: 'مكعب شحن ومقبس جداري BlitzWolf BW-EC2 8 في 1 بقدرة 4000W مع 4 مخارج كهرباء و2 USB-C و2 USB-A (خصم 37%)',
    priceDa: 2598.21,
    priceFormatted: '2,598.21 DA',
    secondaryPrice: 'US$18.99',
    imageUrl: '/assets/aistudio/banggood_item_1795648000.webp',
    affiliateUrl: 'https://ar.banggood.com/custlink/K3DaH0FlHw',
    origin: 'imported',
    section: 'mobile-phones',
    category: 'electronics',
    categoryLabel: 'Mobile Phones & Accessories',
    description:
      'موزع طاقة وشاحن جداري مكعب 8 في 1 من BlitzWolf طراز BW-EC2 بمقبس أوروبي (EU Plug) وقدرة عالية تصل إلى 4000 واط مع زر تشغيل رئيسي، يضم 4 مخارج كهرباء AC + منفذي شحن USB-C + منفذي USB-A لشحن الهواتف والأجهزة المنزلية والمكتبية بسهولة في المنزل وغرف النوم والسفر من Banggood، مضاف إلى قسم الهواتف وملحقاتها (Mobile Phones & Accessories) بسعر مخفض 2,598.21 DA / US$18.99 (خصم 37% بدلاً من 4,103.23 DA / US$29.99 · توفير 1,505.02 DA).',
    imageFit: 'contain',
    isFlashDeal: true,
  },
  {
    id: 'prod-200',
    title: 'محطة شحن مكتبية BlitzWolf BW-S33 بقوة 420W وتقنية GaN مع 8 منافذ وشاشة رقمية (كوبون BG0e4721)',
    priceDa: 7592.14,
    priceFormatted: '7,592.14 DA',
    secondaryPrice: 'US$55.49',
    imageUrl: '/assets/aistudio/banggood_item_1795647900.webp',
    affiliateUrl: 'https://ar.banggood.com/custlink/v3KOH6VjFq',
    origin: 'imported',
    section: 'mobile-phones',
    category: 'electronics',
    categoryLabel: 'Mobile Phones & Accessories',
    description:
      'محطة شحن مكتبية عملاقة BlitzWolf BW-S33 بتقنية GaN وقدرة إجمالية 420 واط، مزودة بشاشة رقمية ذكية تعرض قدرة كل منفذ لحظياً، وتضم 8 منافذ شحن سريع (6 منافذ USB-C بقدرة تصل إلى 140W و100W + منفذي USB-A QC بقدرة 60W) لشحن الهواتف الذكية والأجهزة اللوحية والحواسيب المحمولة وساعات اليد في وقت واحد من Banggood (كوبون BG0e4721)، مضافة إلى قسم الهواتف وملحقاتها (Mobile Phones & Accessories) بسعر 7,592.14 DA / US$55.49.',
    imageFit: 'contain',
    isFlashDeal: true,
  },
  {
    id: 'prod-199',
    title: 'محطة شحن مكتبية Blitzwolf BW-S31 بقوة 240W وتقنية GaN مع 6 منافذ وشاشة رقمية (خصم 46%)',
    priceDa: 5745.07,
    priceFormatted: '5,745.07 DA',
    secondaryPrice: 'US$41.99',
    imageUrl: '/assets/aistudio/banggood_item_1795647800.webp',
    affiliateUrl: 'https://ar.banggood.com/custlink/KKmOF65jF4',
    origin: 'imported',
    section: 'mobile-phones',
    category: 'electronics',
    categoryLabel: 'Mobile Phones & Accessories',
    description:
      'محطة شحن مكتبية فائقة السرعة Blitzwolf BW-S31 بتقنية GaN وقدرة إجمالية 240 واط، مزودة بشاشة رقمية ذكية لعرض الواط وإضاءة LED، وتضم 6 منافذ (4 منافذ USB-C بقدرة تصل إلى 140W و65W + منفذي USB-A بقدرة 60W) تدعم الشحن السريع PD وQC لهواتف iPhone 16 / 15 / 14 / 13 Pro Max وأجهزة MacBook Pro وسماعات AirPods وساعات Apple Watch من Banggood، مضافة إلى قسم الهواتف وملحقاتها (Mobile Phones & Accessories) بسعر مخفض 5,745.07 DA / US$41.99 (خصم 46% بدلاً من 10,567.98 DA / US$77.24 · توفير 4,822.91 DA).',
    imageFit: 'contain',
    isFlashDeal: true,
  },
  {
    id: 'prod-198',
    title: 'جهاز ألعاب التلفاز الكلاسيكي M8 Pro سعة 128 جيجابايت بدقة 4K HD مع ذراعي تحكم لاسلكيتين و40,000+ لعبة (عرض فلاش · خصم 8%)',
    priceDa: 5060.97,
    priceFormatted: '5,060.97 DA',
    secondaryPrice: 'US$36.99',
    imageUrl: '/assets/aistudio/banggood_item_1795647700.webp',
    affiliateUrl: 'https://ar.banggood.com/custlink/GKmLP6r5Ba',
    origin: 'imported',
    section: 'gaming-pc',
    category: 'electronics',
    categoryLabel: 'أجهزة ألعاب الفيديو والحواسيب',
    description:
      'جهاز ألعاب الأركيد والتلفاز الكلاسيكي M8 Pro بنظام Linux مفتوح المصدر ودقة 4K HD، مزود بذاكرة 128 جيجابايت محملة بأكثر من 40,000 لعبة كلاسيكية جاهزة للتشغيل الفوري (Plug & Play) عبر منفذ HDMI، مرفق بذراعي تحكم لاسلكيتين 2.4G بتصميم مريح باللونين الأبيض والأسود مع كابل HDMI وكابل الطاقة من Banggood ضمن عروض الفلاش، مضاف إلى قسم أجهزة الألعاب (Computers & Gaming) بسعر مخفض 5,060.97 DA / US$36.99 (خصم 8% بدلاً من 5,471.43 DA / US$39.99 · توفير 410.46 DA).',
    imageFit: 'contain',
    isFlashDeal: true,
  },
  {
    id: 'prod-197',
    title: 'وحدة تحكم ألعاب لاسلكية CX-268 بشاشة تفاعلية ذكية وعصي وزِناد Hall Effect وإضاءة RGB (خصم 26%)',
    priceDa: 4650.51,
    priceFormatted: '4,650.51 DA',
    secondaryPrice: 'US$33.99',
    imageUrl: '/assets/aistudio/banggood_item_1795647600.webp',
    affiliateUrl: 'https://ar.banggood.com/custlink/KvmOVgpH48',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'إلكترونيات مستوردة',
    description:
      'وحدة تحكم ألعاب لاسلكية احترافية CX-268 مزودة بشاشة تفاعلية ذكية مدمجة للتحكم السريع بالإعدادات، وعصي تحكم وزِناد بتقنية Hall Effect فائقة الدقة، وإضاءة RGB محيطية، واهتزاز مزدوج مع ميزة Turbo وأزرار خلفية قابلة للبرمجة وبطارية 1000mAh، متوافقة مع PS4 وNintendo Switch والكمبيوتر وأندرويد وiOS من Banggood، مضافة إلى قسم الملحقات التقنية (Tech & Gadgets) بسعر مخفض 4,650.51 DA / US$33.99 (خصم 26% بدلاً من 6,292.35 DA / US$45.99 · توفير 1,641.84 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-196',
    title: 'جهاز ألعاب التلفاز الكلاسيكي G66 رباعي النواة بدقة 4K 3D وسعة 128 جيجابايت مع ذراعي تحكم لاسلكيتين و35,000+ لعبة (عرض فلاش)',
    priceDa: 6839.63,
    priceFormatted: '6,839.63 DA',
    secondaryPrice: 'US$49.99',
    imageUrl: '/assets/aistudio/banggood_item_1795647500.webp',
    affiliateUrl: 'https://ar.banggood.com/custlink/3mGaVazvgG',
    origin: 'imported',
    section: 'gaming-pc',
    category: 'electronics',
    categoryLabel: 'أجهزة ألعاب الفيديو والحواسيب',
    description:
      'جهاز ألعاب التلفاز الكلاسيكي G66 بمعالج رباعي النواة ونظام مفتوح المصدر (Open-source System) بدقة 4K ثلاثية الأبعاد، يأتي بسعة 128 جيجابايت محملة بأكثر من 35,000 لعبة كلاسيكية مع ذراعي تحكم لاسلكيتين مزدوجتين بالأحمر والأزرق السماوي للعب الفوري على شاشة التلفاز من Banggood ضمن عروض الفلاش، مضاف إلى قسم أجهزة الألعاب (Computers & Gaming) بسعر 6,839.63 DA / US$49.99.',
    imageFit: 'contain',
    isFlashDeal: true,
  },
  {
    id: 'prod-195',
    title: 'جهاز ألعاب التلفاز الكلاسيكي M66 سعة 128 جيجابايت بدقة 4K HD مع ذراعي تحكم لاسلكيتين ودعم +30 محاكي (عرض فلاش)',
    priceDa: 7523.73,
    priceFormatted: '7,523.73 DA',
    secondaryPrice: 'US$54.99',
    imageUrl: '/assets/aistudio/banggood_item_1795647400.webp',
    affiliateUrl: 'https://ar.banggood.com/custlink/vDKoPgrHBP',
    origin: 'imported',
    section: 'gaming-pc',
    category: 'electronics',
    categoryLabel: 'أجهزة ألعاب الفيديو والحواسيب',
    description:
      'جهاز ألعاب التلفاز المنزلي M66 بتصميم مستوحى من منصات الألعاب الحديثة ودقة 4K HD، يعمل بنظام Linux ويدعم أكثر من 30 محاكي ألعاب (منها PSP) بسعة 128 جيجابايت مع التوصيل والتشغيل الفوري (Plug & Play)، مرفق بذراعي تحكم لاسلكيتين 2.4G بالأحمر والأزرق السماوي مع كابل HDMI وكابل الطاقة USB-C من Banggood ضمن عروض الفلاش، مضاف إلى قسم أجهزة الألعاب (Computers & Gaming) بسعر 7,523.73 DA / US$54.99.',
    imageFit: 'contain',
    isFlashDeal: true,
  },
  {
    id: 'prod-194',
    title: 'جهاز ألعاب التلفاز الكلاسيكي X10 Pro بسعة 128 جيجابايت ودقة 4K مع ذراعي تحكم لاسلكيتين و50,000+ لعبة (عرض فلاش)',
    priceDa: 6702.81,
    priceFormatted: '6,702.81 DA',
    secondaryPrice: 'US$48.99',
    imageUrl: '/assets/aistudio/banggood_item_1795647300.webp',
    affiliateUrl: 'https://ar.banggood.com/custlink/vGvOF6c5Br',
    origin: 'imported',
    section: 'gaming-pc',
    category: 'electronics',
    categoryLabel: 'أجهزة ألعاب الفيديو والحواسيب',
    description:
      'جهاز ألعاب التلفاز الكلاسيكي X10 Pro بنظام EmuELEC 4.7 ودقة 4K Ultra HD للألعاب ثلاثية الأبعاد، مزود ببطاقة ذاكرة 128 جيجابايت تضم أكثر من 50,000 لعبة كلاسيكية جاهزة للتشغيل الفوري (Plug & Play) عبر منفذ HDMI، مرفق بذراعي تحكم لاسلكيتين 2.4G ومستقبل USB وكابلات التوصيل من Banggood ضمن عروض الفلاش، مضاف إلى قسم أجهزة الألعاب (Computers & Gaming) بسعر مخفض 6,702.81 DA / US$48.99 (خصم 18% بدلاً من 8,207.83 DA / US$59.99 · توفير 1,505.02 DA).',
    imageFit: 'contain',
    isFlashDeal: true,
  },
  {
    id: 'prod-193',
    title: 'جهاز ألعاب التلفاز الكلاسيكي X10 Ultra بدقة 4K وسعة 128 جيجابايت مع 4 أذرع تحكم لاسلكية وأكثر من 50,000 لعبة (عرض فلاش)',
    priceDa: 9712.85,
    priceFormatted: '9,712.85 DA',
    secondaryPrice: 'US$70.99',
    imageUrl: '/assets/aistudio/banggood_item_1795647200.webp',
    affiliateUrl: 'https://ar.banggood.com/custlink/K3mjF0JV4y',
    origin: 'imported',
    section: 'gaming-pc',
    category: 'electronics',
    categoryLabel: 'أجهزة ألعاب الفيديو والحواسيب',
    description:
      'جهاز ألعاب التلفاز الكلاسيكي المحمول X10 Ultra بدقة 4K HDR وصوت وصورة ثلاثية الأبعاد، يعمل بمعالج S905X3 مع بطاقة ذاكرة 128 جيجابايت محملة مسبقاً بأكثر من 50,000 لعبة كلاسيكية و50+ محاكي بنظام التوصيل والتشغيل الفوري (Plug & Play)، مرفق بـ 4 أذرع تحكم لاسلكية 2.4G للعب الجماعي مع مستقبلَي USB وكابل HDMI من Banggood ضمن عروض الفلاش، مضاف إلى قسم أجهزة الألعاب (Computers & Gaming) بسعر مخفض 9,712.85 DA / US$70.99 (خصم 5% بدلاً من 10,260.13 DA / US$74.99 · توفير 547.28 DA).',
    imageFit: 'contain',
    isFlashDeal: true,
  },
  {
    id: 'prod-192',
    title: 'نظام مفصلات طاولة العمل سريع التركيب HONGDUI H040 المتوافق مع مسارات T-Slot للنجارة والراوتر',
    priceDa: 25447.15,
    priceFormatted: '25,447.15 DA',
    secondaryPrice: 'US$185.99',
    imageUrl: '/assets/aistudio/banggood_item_1795647100.webp',
    affiliateUrl: 'https://ar.banggood.com/custlink/33mOP0J5gD',
    origin: 'imported',
    section: 'workshop',
    category: 'tools',
    categoryLabel: 'Tools & Hardware',
    description:
      'نظام مفصلات طاولة عمل (MFT Hinge System) سريع التركيب وعالي الدقة من HONGDUI طراز H040، مصنوع من الألومنيوم المؤكسد والفولاذ المقاوم للصدأ مع ذراع ضبط رباعي متوافق مع مسارات T-Slot وقضبان التوجيه العالمية لأعمال النجارة والقص والراوتر من Banggood، مضاف إلى قسم الأدوات والورشة (Tools & Hardware) بسعر 25,447.15 DA / US$185.99.',
    imageFit: 'cover',
  },
  {
    id: 'prod-191',
    title: 'منزلق وقالب توجيه احترافي لطاولة الراوتر ENJOYWOOD × Hooked On Wood لأبواب الخزائن والأدراج (خصم 47%)',
    priceDa: 17785.23,
    priceFormatted: '17,785.23 DA',
    secondaryPrice: 'US$129.99',
    imageUrl: '/assets/aistudio/banggood_item_1795647000.webp',
    affiliateUrl: 'https://ar.banggood.com/custlink/3DvO5S728m',
    origin: 'imported',
    section: 'workshop',
    category: 'tools',
    categoryLabel: 'Tools & Hardware',
    description:
      'منزلق توجيه وأمان دقيق لطاولة الراوتر (Rail Coping Sled) بالتعاون بين ENJOYWOOD وHooked On Wood، مثالي لتفريز وتوصيل إطارات أبواب الخزائن وواجهات الأدراج بثبات وأمان عالٍ مع لوح ألومنيوم مؤكسد ومشبكين تثبيت سريعين ومقبضين مريحين ودليل أكريليك شفاف من Banggood، مضاف إلى قسم الأدوات والورشة (Tools & Hardware) بسعر مخفض 17,785.23 DA / US$129.99 (خصم 47% بدلاً من 33,348.51 DA / US$243.74 · توفير 15,563.28 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-190',
    title: 'طاولة راوتر مكتبية للنجارة ENJOYWOOD مع مقياس زاوية ودليل جانبي ومنفذ غبار (خصم 38%)',
    priceDa: 34203.63,
    priceFormatted: '34,203.63 DA',
    secondaryPrice: 'US$249.99',
    imageUrl: '/assets/aistudio/banggood_item_1795646900.webp',
    affiliateUrl: 'https://ar.banggood.com/custlink/mKKOH6CHlu',
    origin: 'imported',
    section: 'workshop',
    category: 'tools',
    categoryLabel: 'Tools & Hardware',
    description:
      'طاولة عمل وراوتر مكتبية احترافية للنجارة من ENJOYWOOD متوافقة مع معظم ماكينات الراوتر والتشذيب، مزودة بنظام دليل جانبي من الألومنيوم (Profile Fence) ومقياس زاوية دقيق (Miter Gauge) وغطاء حماية شفاف ومنفذ شفط غبار مع قاعدة فولاذية متينة من Banggood، مضافة إلى قسم الأدوات والورشة (Tools & Hardware) بسعر مخفض 34,203.63 DA / US$249.99 (خصم 38% بدلاً من 54,726.63 DA / US$399.99 · توفير 20,523.00 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-189',
    title: 'حامل وقالب شق وتثبيت مخفي 2 في 1 قابل للتعديل ENJOYWOOD لآلة الراوتر والتشذيب (خصم 55%)',
    priceDa: 2461.39,
    priceFormatted: '2,461.39 DA',
    secondaryPrice: 'US$17.99',
    imageUrl: '/assets/aistudio/banggood_item_1795646800.webp',
    affiliateUrl: 'https://ar.banggood.com/custlink/3v3LV6p5oz',
    origin: 'imported',
    section: 'workshop',
    category: 'tools',
    categoryLabel: 'Tools & Hardware',
    description:
      'قالب توجيه وحامل تثبيت مخفي 2 في 1 قابل للتعديل من ENJOYWOOD مصنوع من الألومنيوم المؤكسد مع مقياس تدريجي دقيق ومسامير نحاسية للضبط، مثالي لأعمال شق المفصلات المخفية وثقب مقابض الأدراج والخزائن باستخدام ماكينة التشذيب والراوتر من Banggood، مضاف إلى قسم الأدوات والورشة (Tools & Hardware) بسعر مخفض 2,461.39 DA / US$17.99 (خصم 55% بدلاً من 5,471.43 DA / US$39.99 · توفير 3,010.04 DA).',
    imageFit: 'cover',
  },
  {
    id: 'prod-188',
    title: 'سويت شيرت شتوي رجالي مبطن بالفرو الدافئ باللون العنابي الداكن (خصم 66%)',
    priceDa: 2438.97,
    priceFormatted: '2,438.97 DA',
    secondaryPrice: '€16.40',
    imageUrl: '/assets/aistudio/temu_item_1795646700.webp',
    affiliateUrl: 'https://temu.to/k/ezjr3ki1jsk',
    origin: 'imported',
    section: 'more',
    category: 'apparel',
    categoryLabel: 'T-Shirts Hub',
    description:
      'سويت شيرت شتوي رجالي دافئ بياقة دائرية باللون العنابي (Burgundy) مع تطريز أبيض بسيط على الصدر وبطانة داخلية سميكة من الفرو الصوفي الناعم (Fleece / Sherpa Lined) لعزل حراري مثالي في البرد من Temu، مضاف إلى قسم الملابس (T-Shirts Hub) بسعر مخفض 2,438.97 DA / €16.40 (خصم 66% بدلاً من 7,133.97 DA / €47.97 · توفير 4,695.00 DA).',
    imageFit: 'cover',
  },
  {
    id: 'prod-187',
    title: 'سروال رياضي رجالي رمادي واسع الساق بطبعة حروف بارزة بيضاء وخصر مزدوج (خصم 70%)',
    priceDa: 1722.15,
    priceFormatted: '1,722.15 DA',
    secondaryPrice: '€11.58',
    imageUrl: '/assets/aistudio/temu_item_1795646600.webp',
    affiliateUrl: 'https://temu.to/k/enx6exh3hsw',
    origin: 'imported',
    section: 'latest',
    category: 'apparel',
    categoryLabel: 'ملابس وسراويل',
    description:
      'سروال رياضي (جوغر) رجالي كاجوال بقصة مستقيمة واسعة باللون الرمادي الداكن مع خصر مطاطي مزدوج بحافة بيضاء تحمل شارة FASHION ورباط أبيض، مزين بطبعة حروف غرافيك بيضاء كبيرة على الجانبين لإطلالة ستريت وير عصرية من Temu، مضاف إلى قسم السراويل (Comfort & Style) بسعر مخفض 1,722.15 DA / €11.58 (خصم 70% بدلاً من 5,786.59 DA / €38.91 · توفير 4,064.44 DA).',
    imageFit: 'cover',
  },
  {
    id: 'prod-186',
    title: 'هودي بسحاب أسود ستايل Y2K بطبعة غرافيك بيضاء على الصدر والأكمام (خصم 65%)',
    priceDa: 2241.17,
    priceFormatted: '2,241.17 DA',
    secondaryPrice: '€15.07',
    imageUrl: '/assets/aistudio/temu_item_1795646500.webp',
    affiliateUrl: 'https://temu.to/k/esm2rowzekk',
    origin: 'imported',
    section: 'more',
    category: 'apparel',
    categoryLabel: 'T-Shirts Hub',
    description:
      'هودي رجالي وشبابي ستريت وير بلون أسود داكن مع سحاب أمامي كامل وقبعة برباط وجيوب كانغارو أمامية، يتميز بطبعة غرافيك غوثيك Y2K بيضاء جريئة على الصدر والأكمام من Temu، مضاف إلى قسم الملابس (T-Shirts Hub) بسعر مخفض 2,241.17 DA / €15.07 (خصم 65% بدلاً من 6,421.62 DA / €43.18 · توفير 4,180.45 DA).',
    imageFit: 'cover',
  },
  {
    id: 'prod-185',
    title: 'طقم ملابس بناتي قطعتين بتطريز الكرز: بلوزة وردية بياقة قميص وسروال جينز أزرق (خصم 68%)',
    priceDa: 1671.58,
    priceFormatted: '1,671.58 DA',
    secondaryPrice: '€11.24',
    imageUrl: '/assets/aistudio/temu_item_1795646400.webp',
    affiliateUrl: 'https://temu.to/k/eva6p4wvhxk',
    origin: 'imported',
    section: 'womens-fashion',
    category: 'apparel',
    categoryLabel: "Women's Fashion",
    description:
      "طقم بناتي أنيق مكون من قطعتين بتصميم عصري ناعم: بلوزة وردية محبوكة بنسيج وافل (Waffle Knit) مع ياقة قميص بيضاء مدمجة بأزرار وتطريز كرز وردي على الصدر، مرفقة بسروال جينز أزرق واسع بخصر مطاطي مكشكش وتطريز كرز متناسق على الساقين من Temu، مضاف إلى قسم أزياء النساء والبنات (Women's Fashion) بسعر مخفض 1,671.58 DA / €11.24 (خصم 68% بدلاً من 5,209.57 DA / €35.03 · توفير 3,537.99 DA).",
    imageFit: 'cover',
  },
  {
    id: 'prod-184',
    title: 'طقم 3 تيشرتات أطفال وأولاد بأكمام طويلة وياقة عالية (أبيض، بيج، أسود · خصم 67%)',
    priceDa: 1577.89,
    priceFormatted: '1,577.89 DA',
    secondaryPrice: '€10.61',
    imageUrl: '/assets/aistudio/temu_item_1795646300.webp',
    affiliateUrl: 'https://temu.to/k/eemqzfe1pmb',
    origin: 'imported',
    section: 'more',
    category: 'apparel',
    categoryLabel: 'T-Shirts Hub',
    description:
      'طقم عملي مكون من 3 بلوزات أطفال وأولاد كاجوال بأكمام طويلة وياقة عالية مريحة (Mock Neck) بألوان أساسية أنيقة (أبيض، بيج كاكي، وأسود) مع شارة مطبوعة "YOU ARE SUPER COOL TODAY" لإطلالة يومية دافئة في الخريف والشتاء من Temu، مضاف إلى قسم الملابس (T-Shirts Hub) بسعر مخفض 1,577.89 DA / €10.61 (خصم 67% بدلاً من 4,718.80 DA / €31.73 · توفير 3,140.91 DA).',
    imageFit: 'cover',
  },
  {
    id: 'prod-183',
    title: 'كارديغان نسائي كحلي محبوك بتطريز الشمس والقمر والفراشات (أزرار أمامية · خصم 66%)',
    priceDa: 2383.94,
    priceFormatted: '2,383.94 DA',
    secondaryPrice: '€16.03',
    imageUrl: '/assets/aistudio/temu_item_1795646200.webp',
    affiliateUrl: 'https://temu.to/k/exbclhi2szb',
    origin: 'imported',
    section: 'womens-fashion',
    category: 'apparel',
    categoryLabel: "Women's Fashion",
    description:
      "كارديغان صوفي نسائي أنيق باللون الكحلي الداكن بتصميم ياقة V وثلاثة أزرار أمامية، مزين بتطريز متقن للشمس الذهبية والأهلة والنجوم والفراشات وأوراق النبات على الصدر والأكمام المضلعة لإطلالة كاجوال دافئة من Temu، مضاف إلى قسم أزياء النساء (Women's Fashion) بسعر مخفض 2,383.94 DA / €16.03 (خصم 66% بدلاً من 6,997.15 DA / €47.05 · توفير 4,613.21 DA).",
    imageFit: 'cover',
  },
  {
    id: 'prod-182',
    title: 'طقم ملابس رجالي قطعتين صيفي: تيشرت وشورت مخطط بطبعة Los Angeles 79 (خصم 61%)',
    priceDa: 1331.02,
    priceFormatted: '1,331.02 DA',
    secondaryPrice: '€8.95',
    imageUrl: '/assets/aistudio/temu_item_1795646100.webp',
    affiliateUrl: 'https://temu.to/k/e6wixj32f2m',
    origin: 'imported',
    section: 'more',
    category: 'apparel',
    categoryLabel: 'T-Shirts Hub',
    description:
      'طقم كاجوال صيفي رجالي مكون من قطعتين بتصميم جيرسي رياضي عصري: تيشرت أبيض بأكمام قصيرة وخطوط عمودية سوداء وياقة وأطراف سوداء مع طبعة Los Angeles 79، مرفق بشورت متناسق برباط خصر ونفس الطبعة من Temu، مضاف إلى قسم الملابس (T-Shirts Hub) بسعر مخفض 1,331.02 DA / €8.95 (خصم 61% بدلاً من 3,450.24 DA / €23.20 · توفير 2,119.22 DA).',
    imageFit: 'cover',
  },
  {
    id: 'prod-181',
    title: 'واقي شاشة وعدسة زجاجي مقوى لكاميرا DJI Osmo Pocket 3 (حماية مزدوجة · خصم 70%)',
    priceDa: 203.74,
    priceFormatted: '203.74 DA',
    secondaryPrice: '€1.37',
    imageUrl: '/assets/aistudio/temu_item_1795646000.webp',
    affiliateUrl: 'https://temu.to/k/e8hakxs7ytm',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'Extra Deals Hub',
    description:
      'طقم حماية زجاجي مقوى (Tempered Glass) لشاشة وعدسة كاميرا DJI Osmo Pocket 3 يمنح مقاومة عالية للخدوش والصدمات مع شفافية فائقة ودقة لمس كاملة دون التأثير على جودة التصوير من Temu، بسعر مخفض 203.74 DA / €1.37 (خصم 70% بدلاً من 678.15 DA / €4.56 · توفير 474.41 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-180',
    title: 'طقم ملابس رجالي قطعتين أسود مطبوع عليه CHICAGO (سويت شيرت وسروال جوغر · خصم 60%)',
    priceDa: 3529.06,
    priceFormatted: '3,529.06 DA',
    secondaryPrice: '€23.73',
    imageUrl: '/assets/aistudio/image_9c9dac0f.png',
    affiliateUrl: 'https://temu.to/k/elja5a2zjdr',
    origin: 'imported',
    section: 'more',
    category: 'apparel',
    categoryLabel: 'T-Shirts Hub',
    description:
      'طقم كاجوال رجالي أسود مكون من قطعتين بتصميم عصري: سويت شيرت بأكمام طويلة ونسيج بارز بطبعة CHICAGO البيضاء وحافة سفلية مزدوجة باللون الأبيض، مرفق بسروال رياضي جوغر أسود برباط أبيض وأساور مطاطية وشعار CHICAGO الجانبي من Temu، مضاف إلى قسم الملابس (T-Shirts Hub) بسعر مخفض 3,529.06 DA / €23.73 (خصم 60% بدلاً من 8,862.07 DA / €59.59 · توفير 5,333.01 DA).',
    imageFit: 'cover',
  },
  {
    id: 'prod-179',
    title: 'طقم ملابس رجالي قطعتين: سويت شيرت أبيض بنقشة بارزة وسروال رياضي أسود (خصم 68%)',
    priceDa: 2681.37,
    priceFormatted: '2,681.37 DA',
    secondaryPrice: '€18.03',
    imageUrl: '/assets/aistudio/temu_item_1795645900.webp',
    affiliateUrl: 'https://temu.to/k/ezyf0a0moq2',
    origin: 'imported',
    section: 'more',
    category: 'apparel',
    categoryLabel: 'T-Shirts Hub',
    description:
      'طقم كاجوال رجالي أنيق مكون من قطعتين: سويت شيرت أبيض بأكمام طويلة ونسيج مربعات بارز (Waffle Knit) مع حواف ياقة وحاشية سوداء متباينة، مرفق بسروال جوغر أسود برباط خصر مريح وأساور مطاطية من Temu، مضاف إلى قسم الملابس (T-Shirts Hub) بسعر مخفض 2,681.37 DA / €18.03 (خصم 68% بدلاً من 8,285.05 DA / €55.71 · توفير 5,603.68 DA).',
    imageFit: 'cover',
  },
  {
    id: 'prod-178',
    title: 'سروال كارغو نسائي أسود واسع (باغي) بجيوب جانبية وسحابات مائلة (خصم 65%)',
    priceDa: 1922.92,
    priceFormatted: '1,922.92 DA',
    secondaryPrice: '€12.93',
    imageUrl: '/assets/aistudio/temu_item_1795645800.webp',
    affiliateUrl: 'https://temu.to/k/ebtbs1lrtsm',
    origin: 'imported',
    section: 'womens-fashion',
    category: 'apparel',
    categoryLabel: "Women's Fashion",
    description:
      'سروال كارغو نسائي عصري بقصة واسعة مريحة (Baggy / Wide-Leg) باللون الأسود مع خصر مطاطي بزر أمامي وحلقتين معدنيتين (D-ring)، مزود بجيوب كارغو علوية بأغطية وجيوب سفلية بسحابات فضية مائلة لإطلالة ستريت وير عصرية من Temu، بسعر مخفض 1,922.92 DA / €12.93 (خصم 65% بدلاً من 5,508.49 DA / €37.04 · توفير 3,585.57 DA).',
    imageFit: 'cover',
  },
  {
    id: 'prod-177',
    title: 'جاكيت بومبر جلد أسود بسحاب أمامي وياقة وأطراف مضلعة dönabebe (خصم 67%)',
    priceDa: 1177.84,
    priceFormatted: '1,177.84 DA',
    secondaryPrice: '€7.92',
    imageUrl: '/assets/aistudio/temu_item_1795645700.webp',
    affiliateUrl: 'https://temu.to/k/ep9lios8glo',
    origin: 'imported',
    section: 'more',
    category: 'apparel',
    categoryLabel: 'T-Shirts Hub',
    description:
      'جاكيت بومبر أنيق للأولاد والشباب من dönabebe من الجلد الصناعي الأسود الفاخر بسحاب معدني أمامي كامل، ياقة بيسبول وأساور أكمام وخصر مضلعة مطاطية مع جيوب جانبية عملية من Temu، مضاف إلى قسم الملابس (T-Shirts Hub) بسعر مخفض 1,177.84 DA / €7.92 (خصم 67% بدلاً من 3,578.14 DA / €24.06 · توفير 2,400.30 DA).',
    imageFit: 'cover',
  },
  {
    id: 'prod-176',
    title: 'جاكيت جلد نسائي أسود عصري (أوفرسايز) بياقة كلاسيكية وسحاب أمامي (خصم 68%)',
    priceDa: 3032.35,
    priceFormatted: '3,032.35 DA',
    secondaryPrice: '€20.39',
    imageUrl: '/assets/aistudio/temu_item_1795645600.webp',
    affiliateUrl: 'https://temu.to/k/eb1l89rjwa8',
    origin: 'imported',
    section: 'womens-fashion',
    category: 'apparel',
    categoryLabel: "Women's Fashion",
    description:
      'جاكيت جلد صناعي نسائي فاخر باللون الأسود الأنيق بقصّة واسعة عصرية (أوفرسايز)، مزود بياقة كلاسيكية وسحاب معدني أمامي كامل مع أطراف أكمام بأزرار وحافة سفلية مطاطية مريحة من Temu بسعر مخفض 3,032.35 DA / €20.39 (خصم 68% بدلاً من 9,410.84 DA / €63.28 · توفير 6,378.49 DA).',
    imageFit: 'cover',
  },
  {
    id: 'prod-175',
    title: 'طقم نسائي شتوي ناعم قطعتين (كنزة + سروال واسع) بطبعة دبدوب لطيف — بني شوكولاتة (خصم 62%)',
    priceDa: 2505.89,
    priceFormatted: '2,505.89 DA',
    secondaryPrice: '€16.85',
    imageUrl: '/assets/aistudio/temu_item_1795645500.webp',
    affiliateUrl: 'https://temu.to/k/efnqvudhia6',
    origin: 'imported',
    section: 'womens-fashion',
    category: 'apparel',
    categoryLabel: "Women's Fashion",
    description:
      'طقم نسائي شتوي مريح وأنيق مكوّن من قطعتين باللون البني الشوكولاتة الدافئ: كنزة ناعمة بياقة دائرية مع طبعة دبدوب لطيف بربطة عنق كاروهات، وسروال واسع مريح بخصر مطاطي وجيوب جانبية بطبعة دبدوب متناسقة من Temu بسعر مخفض 2,505.89 DA / €16.85 (خصم 62% بدلاً من 6,533.15 DA / €43.93 · توفير 4,027.26 DA).',
    imageFit: 'cover',
  },
  {
    id: 'prod-174',
    title: 'كنزة صوفية نسائية شتوية ناعمة بنقشة المعينات وياقة بولو — أزرق سماوي وبني (خصم 66%)',
    priceDa: 2397.32,
    priceFormatted: '2,397.32 DA',
    secondaryPrice: '€16.12',
    imageUrl: '/assets/aistudio/temu_item_1795645400.webp',
    affiliateUrl: 'https://temu.to/k/eiray2ky8xg',
    origin: 'imported',
    section: 'womens-fashion',
    category: 'apparel',
    categoryLabel: "Women's Fashion",
    description:
      'كنزة شتوية نسائية ناعمة ودافئة من الصوف المحبوك الوبري بنقشة المعينات الكلاسيكية (Argyle) بتداخل اللونين الأزرق السماوي الفاتح والبني الشوكولاتة، مع ياقة بولو أنيقة بفتحة V وأطراف أكمام وخصر مضلعة من Temu بسعر مخفض 2,397.32 DA / €16.12 (خصم 66% بدلاً من 6,982.28 DA / €46.95 · توفير 4,584.96 DA).',
    imageFit: 'cover',
  },
  {
    id: 'prod-173',
    title: 'جاكيت شتوي نسائي فاخر مبطن بالفرو الكثيف الناعم مع قبعة وسحاب — أسود (خصم 67%)',
    priceDa: 3714.96,
    priceFormatted: '3,714.96 DA',
    secondaryPrice: '€24.98',
    imageUrl: '/assets/aistudio/temu_item_1795645300.webp',
    affiliateUrl: 'https://temu.to/k/ezv26bx4a85',
    origin: 'imported',
    section: 'womens-fashion',
    category: 'apparel',
    categoryLabel: "Women's Fashion",
    description:
      'جاكيت شتوي نسائي فائق الدفء والنعومة باللون الأسود الأنيق بسحاب أمامي كامل، مزود ببطانة داخلية كثيفة من الفرو الصناعي الفاخر باللون البيج الدافئ وقبعة واسعة محاطة بالفرو الناعم لإطلالة شتوية راقية ومريحة من Temu بسعر مخفض 3,714.96 DA / €24.98 (خصم 67% بدلاً من 11,132.98 DA / €74.86 · توفير 7,418.02 DA).',
    imageFit: 'cover',
  },
  {
    id: 'prod-172',
    title: 'كنزة شتوية نسائية محبوكة واسعة (أوفرسايز) بأكمام عريضة — رمادي ميلانج (خصم 65%)',
    priceDa: 2785.48,
    priceFormatted: '2,785.48 DA',
    secondaryPrice: '€18.73',
    imageUrl: '/assets/aistudio/temu_item_1795645200.webp',
    affiliateUrl: 'https://temu.to/k/edv1qp9mdw5',
    origin: 'imported',
    section: 'womens-fashion',
    category: 'apparel',
    categoryLabel: "Women's Fashion",
    description:
      'كنزة صوفية نسائية شتوية ناعمة ودافئة محبوكة بقصّة واسعة مريحة (أوفرسايز) باللون الرمادي الميلانج الأنيق، تتميز بياقة دائرية وأكمام فضفاضة بأطراف مضلعة وفتحات جانبية سفلية لإطلالة كاجوال شتوية راقية من Temu بسعر مخفض 2,785.48 DA / €18.73 (خصم 65% بدلاً من 7,855.25 DA / €52.82 · توفير 5,069.77 DA).',
    imageFit: 'cover',
  },
  {
    id: 'prod-171',
    title: 'جاكيت صوف شيربا شتوي رجالي بنصف سحاب وتصميم متباين أسود ورمادي (خصم 65%)',
    priceDa: 2192.09,
    priceFormatted: '2,192.09 DA',
    secondaryPrice: '€14.74',
    imageUrl: '/assets/aistudio/temu_apparel_1795645100.webp',
    affiliateUrl: 'https://temu.to/k/e0174woles5',
    origin: 'imported',
    section: 'more',
    category: 'apparel',
    categoryLabel: 'T-Shirts Hub',
    description:
      'جاكيت وبلوفر شتوي دافئ للرجال من صوف الشيربا الناعم بتصميم عصري متباين باللونين الأسود والرمادي الداكن، بياقة مرتفعة وسحاب نصفي وتطريز أبيض أنيق على الصدر مع جيوب جانبية من Temu، مضاف إلى قسم T-Shirts Hub بسعر مخفض 2,192.09 DA / €14.74 (خصم 65% بدلاً من 6,234.23 DA / €41.92 · توفير 4,042.14 DA).',
    imageFit: 'cover',
  },
  {
    id: 'prod-170',
    title: 'ساعة يد رجالية كوارتز فاخرة SHAARMS بميناء أزرق داكن وإطار ذهبي مضلع (خصم 68%)',
    priceDa: 563.64,
    priceFormatted: '563.64 DA',
    secondaryPrice: '€3.79',
    imageUrl: '/assets/aistudio/temu_watch_1795645000.webp',
    affiliateUrl: 'https://temu.to/k/e68k4of9kqg',
    origin: 'imported',
    section: 'featured',
    category: 'lifestyle',
    categoryLabel: 'القسم المميز',
    description:
      'ساعة يد رجالية كوارتز أنيقة من SHAARMS بميناء أزرق داكن مزين بأرقام رومانية ومؤشرات مرصعة بالكريستال مع نافذة عرض اليوم والتاريخ، وإطار ذهبي مضلع فاخر مع سوار معدني ثنائي اللون (فضي وذهبي) من Temu بسعر مخفض 563.64 DA / €3.79 (خصم 68% بدلاً من 1,739.99 DA / €11.70 · توفير 1,176.35 DA).',
    imageFit: 'cover',
  },
  {
    id: 'prod-169',
    title: 'كيبورد ميكانيكي للألعاب AULA L99 ثلاثي الأوضاع بشاشة لمس IPS وبطارية 8000mAh (84 مفتاحاً)',
    priceDa: 18469.33,
    priceFormatted: '18,469.33 DA',
    secondaryPrice: 'US$134.99',
    imageUrl: 'https://imgaz.staticbg.com/images/oaupload/banggood/images/DB/67/8ee7be75-8c5a-4054-9735-d37d616bbb1d.jpg.webp',
    affiliateUrl: 'https://ar.banggood.com/custlink/K3DjFOMD4k',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'Tech & Gadgets',
    description:
      'لوحة مفاتيح ميكانيكية احترافية للألعاب AULA L99 بثلاثة أوضاع اتصال (Tri-mode) وشاشة لمس ذكية IPS، مكونة من 84 مفتاحاً قابلاً للتبديل الفوري (Hot-swap) بهيكل Gasket مع إضاءة RGB وأغطية PBT وبطارية ضخمة 8000mAh من Banggood بسعر 18,469.33 DA (US$134.99).',
    imageFit: 'contain',
  },
  {
    id: 'prod-168',
    title: 'كيبورد ألعاب مغناطيسي سلكي MCHOSE Mix87 Hall Effect مع زر تحكم بالصوت وإضاءة ARGB',
    priceDa: 13270.17,
    priceFormatted: '13,270.17 DA',
    secondaryPrice: 'US$96.99',
    imageUrl: 'https://imgaz.staticbg.com/images/oaupload/banggood/images/4A/27/870e0f91-9296-4aa8-a21e-9d6c00b56ae1.jpg.webp',
    affiliateUrl: 'https://ar.banggood.com/custlink/Gm3aVaMmeN',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'Tech & Gadgets',
    description:
      'لوحة مفاتيح ميكانيكية للألعاب بمفاتيح مغناطيسية Hall Effect من MCHOSE Mix87، مزودة ببكرة مدمجة للتحكم بالصوت، إضاءة ARGB، ومفاتيح Apollo قابلة للتخصيص لاستجابة فائقة السرعة في الألعاب التنافسية (Wired Esports) من Banggood بسعر 13,270.17 DA (US$96.99).',
    imageFit: 'contain',
  },
  {
    id: 'prod-167',
    title: 'كيبورد ألعاب مغناطيسي AULA HERO68 XS ثلاثي الأوضاع (68 مفتاحاً، 8K، 0.005RT وبطارية 6000mAh)',
    priceDa: 14091.09,
    priceFormatted: '14,091.09 DA',
    secondaryPrice: 'US$102.99',
    imageUrl: 'https://imgaz.staticbg.com/images/oaupload/banggood/images/71/4E/b644e26f-b9db-43bb-9560-42df49885389.png.webp',
    affiliateUrl: 'https://ar.banggood.com/custlink/m33OFoM3ee',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'Tech & Gadgets',
    description:
      'لوحة مفاتيح ألعاب احترافية بمفاتيح مغناطيسية مخصصة AULA HERO68 XS بـ 68 مفتاحاً وثلاثة أوضاع اتصال مع إضاءة RGB، معدل استجابة مزدوج فائق السرعة 8K وزمن تشغيل 0.005mm RT وتأخير منخفض جداً مع بطارية ضخمة 6000mAh من Banggood بسعر 14,091.09 DA (US$102.99).',
    imageFit: 'contain',
  },
  {
    id: 'prod-166',
    title: 'ماوس ألعاب لاسلكي ثلاثي الأوضاع HXSJ T90 بإضاءة RGB (800-3600 DPI وبطارية 750mAh Type-C)',
    priceDa: 2461.39,
    priceFormatted: '2,461.39 DA',
    secondaryPrice: 'US$17.99',
    imageUrl: 'https://imgaz.staticbg.com/images/oaupload/banggood/images/C1/A1/efd4647a-618d-401f-9286-98169198c421.jpg.webp',
    affiliateUrl: 'https://ar.banggood.com/custlink/mDDl5oqKgj',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'Tech & Gadgets',
    description:
      'ماوس ألعاب لاسلكي ثلاثي الأوضاع HXSJ T90 بتقنية 2.4G وإضاءة خلفية RGB قابلة للتعديل، حساسية 800-3600 DPI مع بطارية 750mAh قابلة للشحن عبر منفذ Type-C من Banggood بسعر 2,461.39 DA (US$17.99).',
    imageFit: 'contain',
  },
  {
    id: 'prod-165',
    title: 'ماوس ألعاب ثلاثي الأوضاع XUNFOX H16Pro بشاشة رقمية وإضاءة RGB (12000 DPI ووزن 70g)',
    priceDa: 3145.49,
    priceFormatted: '3,145.49 DA',
    secondaryPrice: 'US$22.99',
    imageUrl: 'https://imgaz.staticbg.com/images/oaupload/banggood/images/B8/01/0d5aa3a7-9b44-4ef0-82c3-25803746cebb.jpg.webp',
    affiliateUrl: 'https://ar.banggood.com/custlink/DKDltlUK0S',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'Tech & Gadgets',
    description:
      'ماوس ألعاب ثلاثي الأوضاع XUNFOX H16Pro للكمبيوتر واللابتوب مزود بشاشة عرض رقمية مدمجة وإضاءة RGB جذابة، يدعم حساسية 800-12000 DPI ومعدل استجابة مزدوج 1K بوزن خفيف 70 جرام من Banggood بسعر 3,145.49 DA (US$22.99).',
    imageFit: 'contain',
  },
  {
    id: 'prod-164',
    title: 'ماوس ألعاب لاسلكي ثلاثي الأوضاع MCHOSE A7 V3 Ultra+ (مستشعر PAW3955 Ti، دقة 50000 DPI و 8K)',
    priceDa: 11217.87,
    priceFormatted: '11,217.87 DA',
    secondaryPrice: 'US$81.99',
    imageUrl: 'https://imgaz.staticbg.com/images/oaupload/banggood/images/6C/9B/fd6b0425-8e06-4615-b2f3-298ca121a18d.jpg.webp',
    affiliateUrl: 'https://ar.banggood.com/custlink/mD3j5OkD05',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'Tech & Gadgets',
    description:
      'ماوس ألعاب احترافي لاسلكي ثلاثي الأوضاع MCHOSE A7 V3 Ultra+ بوزن فائق الخفة 59 جرام وتصميم مريح لليد، مزود بمستشعر PAW3955 Ti الرائد بدقة تصل إلى 50000 DPI ومعدل استجابة فائق 8K من Banggood بسعر 11,217.87 DA (US$81.99).',
    imageFit: 'contain',
  },
  {
    id: 'prod-163',
    title: 'ماوس ألعاب ثلاثي الأوضاع ATTACK SHARK V6 مع قاعدة شحن RGB (25000 DPI ووزن خفيف 65g)',
    priceDa: 5745.07,
    priceFormatted: '5,745.07 DA',
    secondaryPrice: 'US$41.99',
    imageUrl: 'https://imgaz.staticbg.com/images/oaupload/banggood/images/4F/3A/f395a9fe-3fa4-4b6c-9fd9-dd8cd77346e6.jpg.webp',
    affiliateUrl: 'https://ar.banggood.com/custlink/3mmjtlUmeJ',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'Tech & Gadgets',
    description:
      'ماوس ألعاب إلكترونية ثلاثي الأوضاع ATTACK SHARK V6 بوزن فائق الخفة 65 جرام مع قاعدة شحن مغناطيسية بإضاءة RGB، مزود بمستشعر PAW3311 بدقة تصل إلى 25000 DPI ومعالج BK52820 ومعدل استجابة 1KHz من Banggood بسعر 5,745.07 DA (US$41.99).',
    imageFit: 'contain',
  },
  {
    id: 'prod-162',
    title: 'ماوس ألعاب مزدوج الوضع MACHENIKE M721 بدقة 10000 DPI (PixArt 3325، إضاءة RGB وبطارية 1000mAh)',
    priceDa: 5471.43,
    priceFormatted: '5,471.43 DA',
    secondaryPrice: 'US$39.99',
    imageUrl: 'https://imgaz.staticbg.com/images/oaupload/banggood/images/79/5F/77b98304-499d-4c68-bdc5-3ed591f156cf.png.webp',
    affiliateUrl: 'https://ar.banggood.com/custlink/3GDLFlU34Y',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'Tech & Gadgets',
    description:
      'ماوس ألعاب إلكترونية مزدوج الوضع MACHENIKE M721 بمستشعر PixArt 3325 ودقة تصل إلى 10000 DPI ومعدل استجابة 1000Hz مع إضاءة RGB وبطارية 1000mAh قابلة للشحن عبر Type-C تدوم حتى 100 ساعة من Banggood بسعر 5,471.43 DA (US$39.99).',
    imageFit: 'contain',
  },
  {
    id: 'prod-161',
    title: 'جهاز ألعاب تلفزيوني G66 بسعة 128GB مع ذراعي تحكم لاسلكيين (+35000 لعبة ريترو 4K 3D)',
    priceDa: 6839.63,
    priceFormatted: '6,839.63 DA',
    secondaryPrice: 'US$49.99',
    imageUrl: 'https://imgaz.staticbg.com/images/oaupload/banggood/images/06/5A/4710fb09-a740-4b8e-a5b2-c76c88c7fe03.jpg.webp',
    affiliateUrl: 'https://ar.banggood.com/custlink/3mGaVazvgG',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'Tech & Gadgets',
    description:
      'جهاز ألعاب فيديو للتلفاز G66 بمعالج رباعي النواة ونظام مفتوح المصدر يدعم عرض 4K 3D، يأتي بسعة 128GB محمّلة بأكثر من 35,000 لعبة ريترو كلاسيكية مع وحدتي تحكم لاسلكيتين مزدوجتين من Banggood بسعر 6,839.63 DA (US$49.99).',
    imageFit: 'contain',
  },
  {
    id: 'prod-160',
    title: 'جهاز ألعاب محمول ANBERNIC RG 55G1 بشاشة 5.5 بوصة (8+128GB، Snapdragon G1 Gen 2 و Android 14.0)',
    priceDa: 30509.49,
    priceFormatted: '30,509.49 DA',
    secondaryPrice: 'US$222.99',
    imageUrl: 'https://imgaz.staticbg.com/images/oaupload/banggood/images/B1/8E/f3deb6f9-8466-4d26-8dff-fc0f06268ce0.jpg.webp',
    affiliateUrl: 'https://ar.banggood.com/custlink/KmKlFaqDlT',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'Tech & Gadgets',
    description:
      'جهاز ألعاب فيديو محمول ANBERNIC RG 55G1 (النسخة الأساسية) بشاشة 5.5 بوصة ومعالج Snapdragon G1 Gen 2 ونظام Android 14.0، مزود بذاكرة 8GB+128GB وأذرع تحكم وأزرار 3D Hall Effect مع تبريد نشط وبطارية 6000mAh ومساعد ألعاب بالذكاء الاصطناعي من Banggood بسعر 30,509.49 DA (US$222.99).',
    imageFit: 'contain',
  },
  {
    id: 'prod-159',
    title: 'هاتف ذكي صغير SOYES XS15 Mini بشاشة 3.0 بوصة (2GB RAM + 16GB، بطارية 1000mAh، WiFi و GPS)',
    priceDa: 5608.25,
    priceFormatted: '5,608.25 DA',
    secondaryPrice: 'US$40.99',
    imageUrl: 'https://imgaz.staticbg.com/images/oaupload/banggood/images/64/E4/8228a29e-e579-4167-a313-fe9207f241cb.png.webp',
    affiliateUrl: 'https://ar.banggood.com/custlink/D3maHLMDOq',
    origin: 'imported',
    section: 'mobile-phones',
    category: 'electronics',
    categoryLabel: 'Mobile Phones & Accessories',
    description:
      'هاتف ذكي مصغر للجيب SOYES XS15 Mini بشاشة 3.0 بوصة ونظام Android 8.1، يأتي بذاكرة 2GB RAM وسعة تخزين 16GB ROM ومعالج رباعي النواة مع دعم شريحتي اتصال 3G وWiFi وGPS وبطارية 1000mAh من قسم Mobile Phones & Accessories عبر Banggood بسعر 5,608.25 DA (US$40.99).',
    imageFit: 'contain',
  },
  {
    id: 'prod-158',
    title: 'هاتف قابل للطي Blackview HERO 10 بشاشة 6.9 بوصة 2.5K AMOLED (ذاكرة 36GB+256GB، كاميرا 108MP، شحن 45W)',
    priceDa: 73881.43,
    priceFormatted: '73,881.43 DA',
    secondaryPrice: 'US$539.99',
    imageUrl: 'https://imgaz.staticbg.com/images/oaupload/banggood/images/C7/64/48d928e5-9d72-41db-bfa0-fc53e0681cb3.jpg.webp',
    affiliateUrl: 'https://ar.banggood.com/custlink/GKDj5aMmlA',
    origin: 'imported',
    section: 'mobile-phones',
    category: 'electronics',
    categoryLabel: 'Mobile Phones & Accessories',
    description:
      'هاتف ذكي قابل للطي Blackview HERO 10 بشاشة مرنة 6.9 بوصة بدقة 2.5K AMOLED، معالج Helio G99 ثماني النواة، ذاكرة تصل إلى 36GB RAM وسعة تخزين 256GB مع كاميرا 108MP وشحن سريع 45W ودعم NFC وشبكة 4G من قسم Mobile Phones & Accessories عبر Banggood بسعر 73,881.43 DA (US$539.99).',
    imageFit: 'contain',
  },
  {
    id: 'prod-157',
    title: 'هاتف ذكي صغير ONEMYTH A19 PRO Mini بشاشة 4.5 بوصة (Android 10.0، بطارية 2000mAh، منفذ Type-C و 4G)',
    priceDa: 9336.6,
    priceFormatted: '9,336.60 DA',
    secondaryPrice: 'US$68.24',
    imageUrl: 'https://imgaz.staticbg.com/images/oaupload/banggood/images/FE/CF/a45f688e-8bee-417e-8a0f-23738371919f.jpg.webp',
    affiliateUrl: 'https://ar.banggood.com/custlink/DDmotOUDaB',
    origin: 'imported',
    section: 'mobile-phones',
    category: 'electronics',
    categoryLabel: 'Mobile Phones & Accessories',
    description:
      'هاتف ذكي صغير الحجم مفتوح الشبكة ONEMYTH A19 PRO Mini بشاشة 4.5 بوصة ونظام Android 10.0، متوفر بخيارات ذاكرة 2GB+16GB أو 3GB+64GB مع دعم شريحتي اتصال 4G ومعالج رباعي النواة وبطارية 2000mAh بمنفذ Type-C وميزة التعرف على الوجه من قسم Mobile Phones & Accessories عبر Banggood بسعر 9,336.60 DA (US$68.24).',
    imageFit: 'contain',
  },
  {
    id: 'prod-156',
    title: 'هاتف متين مقاوم للماء IP68 UNIWA F917 (كاميرا 48MP، 8GB+128GB، بطارية 7500mAh وشحن سريع 33W)',
    priceDa: 28730.83,
    priceFormatted: '28,730.83 DA',
    secondaryPrice: 'US$209.99',
    imageUrl: 'https://imgaz.staticbg.com/images/oaupload/banggood/images/0E/A8/41e940ac-b219-4f80-ae2f-e99fab4612d7.jpg.webp',
    affiliateUrl: 'https://ar.banggood.com/custlink/D3DLVOqmoj',
    origin: 'imported',
    section: 'mobile-phones',
    category: 'electronics',
    categoryLabel: 'Mobile Phones & Accessories',
    description:
      'هاتف متين مقاوم للماء والغبار بمعيار IP68 UNIWA F917 بشاشة 6.79 بوصة، مزود بكاميرا 48MP ومعالج Helio G85 وذاكرة 8GB RAM وسعة 128GB ROM مع بطارية ضخمة 7500mAh وشحن سريع 33W ودعم NFC وشبكة 4G من قسم Mobile Phones & Accessories عبر Banggood بسعر 28,730.83 DA (US$209.99).',
    imageFit: 'contain',
  },
  {
    id: 'prod-155',
    title: 'هاتف ذكي صغير SOYES M17 Pro Mini بشاشة 4 بوصة (Android 12.0، بطارية 2000mAh، فتح بالوجه 4G)',
    priceDa: 10773.21,
    priceFormatted: '10,773.21 DA',
    secondaryPrice: 'US$78.74',
    imageUrl: 'https://imgaz.staticbg.com/images/oaupload/banggood/images/5D/84/cbcc7ae6-b633-443d-93f2-34bd44ebe446.jpg.webp',
    affiliateUrl: 'https://ar.banggood.com/custlink/mmvoPoMDLi',
    origin: 'imported',
    section: 'mobile-phones',
    category: 'electronics',
    categoryLabel: 'Mobile Phones & Accessories',
    description:
      'هاتف ذكي صغير ومضغوط SOYES M17 Pro Mini بشاشة 4.0 بوصة ونظام Android 12.0، متوفر بخيارات ذاكرة 2GB+16GB أو 3GB+64GB مع دعم شريحتي اتصال 4G وبطارية 2000mAh وكاميرا 5MP HD وميزة التعرف على الوجه من قسم Mobile Phones & Accessories عبر Banggood بسعر 10,773.21 DA (US$78.74).',
    imageFit: 'contain',
  },
  {
    id: 'prod-154',
    title: 'هاتف متين مضاد للصدمات X56 بشاشة 6.75 بوصة (4GB RAM + 128GB، بطارية 4000mAh، معالج ثماني النواة 4G)',
    priceDa: 19153.43,
    priceFormatted: '19,153.43 DA',
    secondaryPrice: 'US$139.99',
    imageUrl: 'https://imgaz.staticbg.com/images/oaupload/banggood/images/08/DC/47824adc-f9cb-4a8a-8e93-7d55132b3930.jpg.webp',
    affiliateUrl: 'https://ar.banggood.com/custlink/mG3OPLzGLP',
    origin: 'imported',
    section: 'mobile-phones',
    category: 'electronics',
    categoryLabel: 'Mobile Phones & Accessories',
    description:
      'هاتف ذكي متين ومقاوم X56 بشاشة كبيرة 6.75 بوصة ونظام Android 12.0، يأتي بذاكرة 4GB RAM وسعة تخزين 128GB ROM ومعالج ثماني النواة MediaTek MT6762 مع دعم شريحتي اتصال 4G وبطارية 4000mAh من قسم Mobile Phones & Accessories عبر Banggood بسعر 19,153.43 DA (US$139.99).',
    imageFit: 'contain',
  },
  {
    id: 'prod-153',
    title: 'قاعدة راوتر وتشذيب خالية من الغبار مع قالب قص دائري وعمق تفريز قابل للتعديل (لقطر 64-65 مم)',
    priceDa: 2187.75,
    priceFormatted: '2,187.75 DA',
    secondaryPrice: 'US$15.99',
    imageUrl: 'https://imgaz.staticbg.com/images/oaupload/banggood/images/6D/77/66f01c92-80c8-457d-a28e-a8468afa8306.jpg.webp',
    affiliateUrl: 'https://ar.banggood.com/custlink/KvGa5ozvjc',
    origin: 'imported',
    section: 'workshop',
    category: 'tools',
    categoryLabel: 'Tools & Hardware',
    description:
      'قاعدة حماية وتوجيه خالية من الغبار لآلات الراوتر والتشذيب بقطر 64-65 مم مزودة بقالب قص دائري ونظام ضبط دقيق لعمق سكين التفريز، مثالية لأعمال النجارة النظيفة والدقيقة من Banggood بسعر 2,187.75 DA (US$15.99).',
    imageFit: 'contain',
  },
  {
    id: 'prod-152',
    title: 'حامل ومحدد تثبيت مخفي 2 في 1 من الألومنيوم بمسطرة قياس لآلة التشذيب 65 مم (لألواح الخزائن والدواليب)',
    priceDa: 2324.57,
    priceFormatted: '2,324.57 DA',
    secondaryPrice: 'US$16.99',
    imageUrl: 'https://imgaz.staticbg.com/images/oaupload/banggood/images/1B/5C/1ad7c0f5-145d-419a-ac7f-c6cc95e1c848.jpg.webp',
    affiliateUrl: 'https://ar.banggood.com/custlink/mDGoPLUKL3',
    origin: 'imported',
    section: 'workshop',
    category: 'tools',
    categoryLabel: 'Tools & Hardware',
    description:
      'حامل توجيه ومحدد ثقوب مخفي 2 في 1 مصنوع من سبيكة الألومنيوم مع مقياس تدريجي دقيق، مخصص لآلات التشذيب والراوتر بقطر 65 مم لتثبيت ألواح خزائن الملابس والدواليب بدقة عالية من Banggood بسعر 2,324.57 DA (US$16.99).',
    imageFit: 'contain',
  },
  {
    id: 'prod-151',
    title: 'هاتف ذكي صغير ONEMYTH A17 Mini بشاشة 3.0 بوصة HD (ذاكرة 2GB+16GB وبطارية 900mAh)',
    priceDa: 4629.57,
    priceFormatted: '4,629.57 DA',
    secondaryPrice: '€31.13',
    imageUrl: '/assets/aistudio/17957268007256876805271589063241_7e0b209b.jpg',
    affiliateUrl: 'https://temu.to/k/eun7ee7l9nu',
    origin: 'imported',
    section: 'mobile-phones',
    category: 'electronics',
    categoryLabel: 'Mobile Phones & Accessories',
    description:
      'هاتف ذكي صغير الحجم ONEMYTH A17 Mini بشاشة لمس 3.0 بوصة HD، يأتي بذاكرة 2GB RAM وسعة تخزين 16GB ودعم شبكة 3G مع بطارية 900mAh وتصميم عصري بعدسات ثلاثية متوفر بعدة ألوان جذابة (البرتقالي، الوردي، الكحلي، الفضي، الأسود) من قسم Mobile Phones & Accessories عبر Temu بسعر 4,629.57 DA (€31.13).',
    imageFit: 'contain',
  },
  {
    id: 'prod-150',
    title: 'هاتف جيب صغير قابل للطي (Mini Flip Phone) بلون ذهبي شامبين وشاشة إشعارات خارجية (خصم 59%)',
    priceDa: 3976.7,
    priceFormatted: '3,976.70 DA',
    secondaryPrice: '€26.74',
    imageUrl: '/assets/aistudio/17957262287722251701226176302169_40c897a0.jpg',
    affiliateUrl: 'https://temu.to/k/e757nbk614v',
    origin: 'imported',
    section: 'mobile-phones',
    category: 'electronics',
    categoryLabel: 'Mobile Phones & Accessories',
    description:
      'هاتف محمول صغير الحجم قابل للطي بتصميم أنيق بلون ذهبي شامبين معدني ومفصل داكن متين، مزود بشاشة خارجية مصغرة لإشعارات المكالمات والرسائل والموسيقى ووحدة كاميرا ثلاثية الشكل مع فلاش LED ولوحة مفاتيح داخلية عملية من قسم Mobile Phones & Accessories عبر Temu بسعر مخفض 3,976.70 DA (€26.74 · خصم 59%).',
    imageFit: 'contain',
  },
  {
    id: 'prod-149',
    title: 'هاتف ذكي SHARP AQUOS بمستشعر كاميرا احترافي 1 بوصة (19mm F1.9 ASPH) وشاشة كاملة',
    priceDa: 80500.72,
    priceFormatted: '80,500.72 DA',
    secondaryPrice: '€541.30',
    imageUrl: '/assets/aistudio/17957261201492147511819843024393_c3b13069.jpg',
    affiliateUrl: 'https://temu.to/k/esisohkzot9',
    origin: 'imported',
    section: 'mobile-phones',
    category: 'electronics',
    categoryLabel: 'Mobile Phones & Accessories',
    description:
      'هاتف ذكي رائد SHARP AQUOS باللون الأسود المطفي بتصميم أنيق وحواف فائقة النحافة، يتميز بعدسة تصوير احترافية دائرية بمستشعر كبير مقاس 1 بوصة (19mm F1.9 ASPH) مع فلاش LED وشاشة أمامية كاملة بكاميرا سيلفي مدمجة من قسم Mobile Phones & Accessories عبر Temu بسعر 80,500.72 DA (€541.30).',
    imageFit: 'contain',
  },
  {
    id: 'prod-148',
    title: 'جهاز لوحي (تابلت) ذكي بتصميم معدني رمادي عصري وشاشة عريضة بحواف نحيفة وكاميرا خلفية ثلاثية',
    priceDa: 9091.09,
    priceFormatted: '9,091.09 DA',
    secondaryPrice: '€61.13',
    imageUrl: '/assets/aistudio/17957258478183941657798446439304_102314df.jpg',
    affiliateUrl: 'https://temu.to/k/eb2nhdu0wn9',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'Tech & Gadgets',
    description:
      'جهاز لوحي (تابلت) أنيق بهيكل معدني نحيف باللون الرمادي المعدني، يتميز بشاشة عرض عريضة بحواف رفيعة وألوان زاهية مع كاميرا أمامية لمكالمات الفيديو ووحدة كاميرا خلفية ثلاثية العدسات مع فلاش LED، مثالي للدراسة والعمل والترفيه والتصفح اليومي من Temu بسعر 9,091.09 DA (€61.13).',
    imageFit: 'contain',
  },
  {
    id: 'prod-147',
    title: 'كنزة شتوية نسائية محبوكة وناعمة مخططة باللون العنابي والأبيض الكريمي',
    priceDa: 1664.15,
    priceFormatted: '1,664.15 DA',
    secondaryPrice: '€11.19',
    imageUrl: '/assets/aistudio/17957252292577020160063960291548_d7689f76.jpg',
    affiliateUrl: 'https://temu.to/k/erypwnay0ys',
    origin: 'imported',
    section: 'womens-fashion',
    category: 'apparel',
    categoryLabel: "Women's Fashion",
    description:
      'كنزة صوفية شتوية دافئة وملمسها ناعم وفروي بتصميم مخطط أفقي عريض باللونين العنابي العميق والأبيض الكريمي، تتميز بياقة دائرية مضلعة وأكمام مريحة بأساور وحاشية مضلعة لإطلالة كاجوال شتوية أنيقة من Temu بسعر 1,664.15 DA (€11.19).',
    imageFit: 'cover',
  },
  {
    id: 'prod-146',
    title: 'طقم نسائي كاجوال قطعتين (سويت شيرت بياقة بولو + سروال واسع) — بيج ورمادي',
    priceDa: 2409.22,
    priceFormatted: '2,409.22 DA',
    secondaryPrice: '€16.20',
    imageUrl: '/assets/aistudio/1795722545591886192848086444257_1907ded5.jpg',
    affiliateUrl: 'https://temu.to/k/ellxzyhw6pe',
    origin: 'imported',
    section: 'womens-fashion',
    category: 'apparel',
    categoryLabel: "Women's Fashion",
    description:
      'طقم نسائي أنيق ومريح للسفر والإطلالات اليومية مكون من قطعتين بتداخل لوني عصري (البيج الدافئ والرمادي الفاتح): سويت شيرت بياقة بولو مفتوحة وأكمام رمادية بأساور مطاطية، مع سروال واسع متناسق بشريط جانبي رمادي وشعار قلب أنيق عند الخصر من Temu بسعر 2,409.22 DA (€16.20).',
    imageFit: 'cover',
  },
  {
    id: 'prod-145',
    title: 'طقم نسائي وردي ناعم قطعتين (هودي + سروال) بطبعة MILANO ITALIA الأنيقة',
    priceDa: 3396.71,
    priceFormatted: '3,396.71 DA',
    secondaryPrice: '€22.84',
    imageUrl: '/assets/aistudio/17957222584024225494418949580473_dbd807fe.jpg',
    affiliateUrl: 'https://temu.to/k/ey7vfeav151',
    origin: 'imported',
    section: 'womens-fashion',
    category: 'apparel',
    categoryLabel: "Women's Fashion",
    description:
      'طقم نسائي مريح وعصري بلون وردي باستيل ناعم مكون من قطعتين: هودي واسع بقبعة وجيب أمامي مع طبعة MILANO ITALIA وشعار العلم الإيطالي، وسروال متناسق بنفس الطبعة لإطلالة كاجوال شتوية أنيقة من Temu بسعر 3,396.71 DA (€22.84).',
    imageFit: 'cover',
  },
  {
    id: 'prod-144',
    title: 'طقم نسائي شتوي مبطن قطعتين (هودي أبيض + سروال جوجر فحمي) بنقشة هندسية عصرية',
    priceDa: 3146.86,
    priceFormatted: '3,146.86 DA',
    secondaryPrice: '€21.16',
    imageUrl: '/assets/aistudio/17957221519109087427796863472097_520ac932.jpg',
    affiliateUrl: 'https://temu.to/k/e8dj153yy1q',
    origin: 'imported',
    section: 'womens-fashion',
    category: 'apparel',
    categoryLabel: "Women's Fashion",
    description:
      'طقم نسائي شتوي مبطن بالصوف الناعم والدافئ مكون من قطعتين: هودي أبيض مريح بقبعة وجيب أمامي مع طبعة جبلية هندسية داكنة، وسروال جوجر رمادي فحمي بأساور مطاطية عند الكاحل وخطوط جانبية بيضاء لإطلالة رياضية دافئة من Temu بسعر 3,146.86 DA (€21.16).',
    imageFit: 'cover',
  },
  {
    id: 'prod-143',
    title: 'طقم نسائي قطعتين كلاسيكي (هودي أبيض سادة + سروال واسع أسود)',
    priceDa: 3161.73,
    priceFormatted: '3,161.73 DA',
    secondaryPrice: '€21.26',
    imageUrl: '/assets/aistudio/17956447543073456748781410487402_a053bece.jpg',
    affiliateUrl: 'https://temu.to/k/ephqla0ag4j',
    origin: 'imported',
    section: 'womens-fashion',
    category: 'apparel',
    categoryLabel: "Women's Fashion",
    description:
      'طقم نسائي عصري وأنيق بلونين متباينين (الأبيض والأسود) مكون من هودي أبيض ناعم بقبعة وأساور مطاطية، وسروال رياضي أسود واسع ومريح برباط خصر لإطلالة كاجوال يومية أنيقة من Temu بسعر 3,161.73 DA (€21.26).',
    imageFit: 'cover',
  },
  {
    id: 'prod-142',
    title: 'طقم نسائي واسع أوفرسايز قطعتين (هودي بسحاب + سروال باغي) — رمادي فاتح',
    priceDa: 5471.31,
    priceFormatted: '5,471.31 DA',
    secondaryPrice: '€36.79',
    imageUrl: '/assets/aistudio/17956446537763150830574161778990_2f7ab4ab.jpg',
    affiliateUrl: 'https://temu.to/k/ex34kekvziy',
    origin: 'imported',
    section: 'womens-fashion',
    category: 'apparel',
    categoryLabel: "Women's Fashion",
    description:
      'طقم نسائي فاخر بقصّة أوفرسايز واسعة ومريحة باللون الرمادي الفاتح، يتكون من هودي بسحاب كامل وقبعة وجيوب جانبية مريحة مع سروال رياضي باغي واسع لإطلالة ستريت وير دافئة وعصرية من Temu بسعر 5,471.31 DA (€36.79).',
    imageFit: 'cover',
  },
  {
    id: 'prod-141',
    title: 'طقم نسائي أسود قطعتين (هودي + سروال واسع) بطبعة فيونكة بيضاء أنيقة',
    priceDa: 3390.76,
    priceFormatted: '3,390.76 DA',
    secondaryPrice: '€22.80',
    imageUrl: '/assets/aistudio/1795644375769696771251599268933_f0e292c6.jpg',
    affiliateUrl: 'https://share.temu.com/Hddf3n5PTkB',
    origin: 'imported',
    section: 'womens-fashion',
    category: 'apparel',
    categoryLabel: "Women's Fashion",
    description:
      'طقم نسائي دافئ ومريح باللون الأسود مكون من قطعتين: هودي واسع بقبعة وطبعة فيونكة بيضاء على الصدر، مع سروال رياضي واسع بخصر مطاطي ورباط مزين بطبعة الفيونكة البيضاء وعبارة عصرية لإطلالة يومية أنيقة من Temu بسعر 3,390.76 DA (€22.80).',
    imageFit: 'cover',
  },
  {
    id: 'prod-140',
    title: 'طقم نسائي شتوي قطعتين (هودي WARM HOURS + سروال واسع) — عنابي وأبيض',
    priceDa: 4152.19,
    priceFormatted: '4,152.19 DA',
    secondaryPrice: '€27.92',
    imageUrl: '/assets/aistudio/1795644286633313099019788965759_6438a970.jpg',
    affiliateUrl: 'https://share.temu.com/hB6il5OVaAB',
    origin: 'imported',
    section: 'womens-fashion',
    category: 'apparel',
    categoryLabel: "Women's Fashion",
    description:
      'طقم نسائي شتوي دافئ ومريح مكون من قطعتين بتداخل لوني أنيق (العنابي مع الأبيض الكريمي): هودي واسع بقبعة وجيب أمامي مع عبارة WARM HOURS، وسروال رياضي واسع بشريط جانبي أبيض لإطلالة يومية أنيقة من Temu بسعر 4,152.19 DA (€27.92).',
    imageFit: 'cover',
  },
  {
    id: 'prod-139',
    title: 'سروال نسائي واسع بنقشة الفهد مع خطوط جانبية بيضاء رياضية',
    priceDa: 1278.97,
    priceFormatted: '1,278.97 DA',
    secondaryPrice: '€8.60',
    imageUrl: '/assets/aistudio/17956440887934727572409387215796_297adad5.jpg',
    affiliateUrl: 'https://temu.to/k/ete4kjj8w5d',
    origin: 'imported',
    section: 'womens-fashion',
    category: 'apparel',
    categoryLabel: "Women's Fashion",
    description:
      'سروال نسائي عصري بقصّة واسعة ومريحة (Wide-Leg) بنقشة الفهد الجذابة مع شريطين جانبيين باللون الأبيض، يجمع بين الأناقة والستايل الرياضي اليومي لإطلالات الكاجوال والشارع من Temu بسعر 1,278.97 DA (€8.60).',
    imageFit: 'cover',
  },
  {
    id: 'prod-138',
    title: 'مكنسة لاسلكية محمولة للمراتب والأرائك بقدرة شفط قوية لإزالة الغبار والعث',
    priceDa: 4147.73,
    priceFormatted: '4,147.73 DA',
    secondaryPrice: '€27.89',
    imageUrl: '/assets/aistudio/17956439464505525047237599056503_d8739339.jpg',
    affiliateUrl: 'https://temu.to/k/ek3eo6b7y82',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'Tech & Gadgets',
    description:
      'مكنسة كهربائية محمولة ولاسلكية مخصصة لتنظيف المراتب والوسائد والأرائك والفرش بعمق، تتميز بشفط إعصاري قوي لإزالة الغبار الدقيق وعث الفراش وشعر الحيوانات مع خزان شفاف سهل التفريغ وتصميم أنيق باللون الذهبي الشامبين والأسود من Temu بسعر 4,147.73 DA (€27.89).',
    imageFit: 'contain',
  },
  {
    id: 'prod-137',
    title: 'طقم نسائي محتشم قطعتين (فستان طويل + جاكيت قصير بياقة بيضاء وسحاب) — بيج رمادي',
    priceDa: 3334.24,
    priceFormatted: '3,334.24 DA',
    secondaryPrice: '€22.42',
    imageUrl: '/assets/aistudio/17956438643982955315038808033855_508ccc4d.jpg',
    affiliateUrl: 'https://temu.to/k/e6xmx7caerk',
    origin: 'imported',
    section: 'womens-fashion',
    category: 'apparel',
    categoryLabel: "Women's Fashion",
    description:
      'طقم نسائي أنيق ومحتشم من قطعتين بلون بيج رمادي (تاوب): فستان واسع بدون أكمام بقصّة A-line، مع جاكيت قصير متناسق بأكمام طويلة وأساور مطاطية وياقة بيضاء متباينة وسحاب أمامي بحلقة ورباط سفلي قابل للتعديل من Temu بسعر 3,334.24 DA (€22.42).',
    imageFit: 'cover',
  },
  {
    id: 'prod-136',
    title: 'معطف ترنش نسائي قصير أنيق بحزام خصر وياقة مرتفعة — بني شوكولاتة',
    priceDa: 2532.66,
    priceFormatted: '2,532.66 DA',
    secondaryPrice: '€17.03',
    imageUrl: '/assets/aistudio/17956436950591608406221461873053_583b064c.jpg',
    affiliateUrl: 'https://temu.to/k/ercsiemsd2c',
    origin: 'imported',
    section: 'womens-fashion',
    category: 'apparel',
    categoryLabel: "Women's Fashion",
    description:
      'جاكيت ومعطف ترنش نسائي قصير بتصميم عصري فاخر باللون البني الشوكولاتة، يتميز بياقة مرتفعة بأزرار أنيقة، صفين من الأزرار الأمامية، أكمام بأشرطة قابلة للضبط وحزام خصر متناسق لإطلالة خريفية وشتوية راقية من Temu بسعر 2,532.66 DA (€17.03).',
    imageFit: 'cover',
  },
  {
    id: 'prod-135',
    title: 'طقم رياضي كاجوال قطعتين (هودي بسحاب + سروال رياضي) بطبعة LOS ANGELES رمادي',
    priceDa: 3233.12,
    priceFormatted: '3,233.12 DA',
    secondaryPrice: '€21.74',
    imageUrl: '/assets/aistudio/17956343436111034885536957900251_17d7586e.jpg',
    affiliateUrl: 'https://temu.to/k/e76a1r4p2on',
    origin: 'imported',
    section: 'more',
    category: 'apparel',
    categoryLabel: 'T-Shirts Hub',
    description:
      'طقم كاجوال أنيق مكون من قطعتين باللون الرمادي الميلانج: هودي بسحاب كامل وقبعة برباط مع جيوب أمامية، وسروال رياضي متناسق بخصر مطاطي مع طبعة LOS ANGELES الأنيقة، مضاف إلى قسم T-Shirts Hub بسعر 3,233.12 DA (€21.74).',
    imageFit: 'cover',
  },
  {
    id: 'prod-134',
    title: 'كاميرا سيارة داش كام بعدستين (أمامية 1080P + داخلية 720P دوّارة 230°) مع رؤية ليلية وحامل تثبيت',
    priceDa: 1723.63,
    priceFormatted: '1,723.63 DA',
    secondaryPrice: '€11.59',
    imageUrl: '/assets/aistudio/17956326820516569488903746037216_79575636.jpg',
    affiliateUrl: 'https://temu.to/k/eplr876047b',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'Tech & Gadgets',
    description:
      'كاميرا مراقبة وتسجيل للسيارة (Dash Cam) بعدسة مزدوجة: أمامية بدقة 1080P بزاوية عريضة 170° وعدسة داخلية 720P قابلة للدوران 230° مع رؤية ليلية، تدعم حساس الصدمات (G-Sensor)، كشف الحركة والتسجيل المتكرر (Loop Recording) مع حامل شفط للزجاج من Temu بسعر 1,723.63 DA (€11.59).',
    imageFit: 'contain',
  },
  {
    id: 'prod-133',
    title: 'تابلت ITMEIPC المدمج (18.5 × 12 سم) مع حافظة مسند قماشية رمادية قابلة للطي',
    priceDa: 4889.83,
    priceFormatted: '4,889.83 DA',
    secondaryPrice: '€32.88',
    imageUrl: '/assets/aistudio/17956321329052740433533050742506_1919f22d.jpg',
    affiliateUrl: 'https://temu.to/k/e6rqv726vf4',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'Tech & Gadgets',
    description:
      'جهاز لوحي (تابلت) مدمج من ITMEIPC بأبعاد 18.5 × 12 سم (7.28 × 4.72 بوصة) مزود بحافظة حماية قماشية أنيقة باللون الرمادي الداكن تتحول إلى مسند مكتبي عملي للمشاهدة والقراءة والدراسة مع فتحات دقيقة للكاميرا ومكبر الصوت من Temu بسعر 4,889.83 DA (€32.88).',
    imageFit: 'contain',
  },
  {
    id: 'prod-132',
    title: 'تابلت Android 16 بشاشة 10.1 بوصة Incell HD+ (12GB RAM + 128GB ROM) مع كيبورد وماوس وقلم وحافظة',
    priceDa: 10264.47,
    priceFormatted: '10,264.47 DA',
    secondaryPrice: '€69.02',
    imageUrl: '/assets/aistudio/17956295729637357047956723218281_4d57e794.jpg',
    affiliateUrl: 'https://temu.to/k/e23ybkzua0k',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'Tech & Gadgets',
    description:
      'تابلت متكامل يعمل بنظام Android 16 بدعم خدمات Google (GMS) وWidevine L1 وواي فاي 5G، بشاشة 10.1 بوصة Incell HD+ وذاكرة 12GB RAM (4+8GB قابلة للتوسيع) وسعة 128GB ROM، يأتي مع طقم ملحقات كامل: لوحة مفاتيح لاسلكية، ماوس لاسلكي، حافظة بمسند قابل للطي، قلم لمس، واقي شاشة وكابل Type-C من Temu بسعر 10,264.47 DA (€69.02).',
    imageFit: 'contain',
  },
  {
    id: 'prod-131',
    title: 'جاكيت فرو شتوي نسائي فاخر باللون البني الشوكولاتة (قصّة قصيرة أنيقة)',
    priceDa: 4083.78,
    priceFormatted: '4,083.78 DA',
    secondaryPrice: '€27.46',
    imageUrl: '/assets/aistudio/17956286830071596746276760255669_ab4b230e.jpg',
    affiliateUrl: 'https://temu.to/k/eb2hs1kd0oy',
    origin: 'imported',
    section: 'womens-fashion',
    category: 'apparel',
    categoryLabel: "Women's Fashion",
    description:
      "جاكيت فرو نسائي شتوي فاخر ودافئ باللون البني الشوكولاتة الداكن بقصّة قصيرة عصرية وياقة عريضة ناعمة، مناسب للإطلالات اليومية والمسائية من Temu بسعر 4,083.78 DA (€27.46).",
    imageFit: 'cover',
  },
  {
    id: 'prod-130',
    title: 'جهاز لوحي (تابلت) 2 في 1 بشاشة عالية الدقة مع لوحة مفاتيح لاسلكية وحافظة قماشية رمادية',
    priceDa: 11967.29,
    priceFormatted: '11,967.29 DA',
    secondaryPrice: '€80.47',
    imageUrl: '/assets/aistudio/1795595045000387070699844427018_d042d33b.jpg',
    affiliateUrl: 'https://temu.to/k/ez9b5dp64iu',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'منتجات Temu · إلكترونيات',
    description:
      'جهاز لوحي (تابلت) متكامل 2 في 1 يأتي مع لوحة مفاتيح لاسلكية قابلة للفصل، وحافظة حماية خلفية أنيقة بملمس قماشي رمادي وفتحة لكاميرا مزدوجة (AI Camera)، مناسب للدراسة والعمل والتصفح بسعر 11,967.29 DA (€80.47).',
    imageFit: 'contain',
  },
  {
    id: 'prod-129',
    title: 'غطاء حماية رفيع لجهاز سامسونج Galaxy Tab A11 8.7 بوصة (2025) — أسود مطفي',
    priceDa: 303.38,
    priceFormatted: '303.38 DA',
    secondaryPrice: '€2.04',
    imageUrl: '/assets/aistudio/17955942175502016279470813057743_1bf680a7.jpg',
    affiliateUrl: 'https://temu.to/k/e65gotozddw',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'منتجات Temu · إلكترونيات',
    description:
      'حافظة حماية خلفية أنيقة بلون أسود مطفي مصممة خصيصاً لجهاز لوحي Samsung Galaxy Tab A11 مقاس 8.7 بوصة (إصدار 2025 · طرازات SM-X133 / X135 / X135F) بفتحات دقيقة للكاميرا والأزرار ومكبرات الصوت (الغلاف فقط بدون الجهاز اللوحي) بسعر 303.38 DA (€2.04).',
    imageFit: 'contain',
  },
  {
    id: 'prod-128',
    title: 'جاكيت دنيم أزرق بغطاء رأس أبيض وطبعة أنمي One Piece Zoro',
    priceDa: 686,
    priceFormatted: '686 DA',
    secondaryPrice: 'US$5.01',
    imageUrl: '/assets/aistudio/17955631423423748605223793243008_06b583ad.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_EytCfd8',
    origin: 'imported',
    section: 'more',
    category: 'apparel',
    categoryLabel: 'T-Shirts Hub',
    description: 'جاكيت جينز (دنيم) أزرق فاتح بتصميم ستريت وير مع غطاء رأس وأكمام سفلية بيضاء مبطنة وطبعة شخصية رورونوا زورو (One Piece · Zoro) في الخلف بسعر 686 DA.',
    imageFit: 'cover',
  },
  {
    id: 'prod-127',
    title: 'سروال رياضي أسود واسع بطبعة أنمي Attack on Titan (خصم 64%)',
    priceDa: 1719.5,
    priceFormatted: '1,719.5 DA',
    secondaryPrice: 'US$12.57',
    imageUrl: '/assets/aistudio/17955629065351679773506324469332_49be50ba.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_EzBRb6Q',
    origin: 'imported',
    section: 'latest',
    category: 'apparel',
    categoryLabel: 'ملابس وسراويل',
    description: 'سروال رياضي أسود واسع (باغِي) بخصر مطاطي ورباط أبيض، يتميز بطبعة أنمي Attack on Titan (進撃の巨人) وشعار فيلق الاستطلاع بسعر مخفض 1,719.5 DA (خصم 64% بدلاً من 4,902.16 DA · توفير 3,182.66 DA).',
    imageFit: 'cover',
  },
  {
    id: 'prod-125',
    title: 'سروال رياضي أسود واسع بطبعة شبكة العنكبوت البيضاء (خصم 51%)',
    priceDa: 3074,
    priceFormatted: '3,074 DA',
    secondaryPrice: 'US$22.47',
    imageUrl: '/assets/aistudio/17955603750781758261810807814525_149a7943.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_EyvjrM2',
    origin: 'imported',
    section: 'latest',
    category: 'apparel',
    categoryLabel: 'ملابس وسراويل',
    description: 'سروال رياضي واسع (باغِي) باللون الأسود مع خصر مطاطي ورباط أبيض، يتميز بطبعة عنكبوت وشبكة عنكبوت بيضاء بتصميم ستريت وير جريء على الساق بسعر مخفض 3,074 DA (خصم 51% بدلاً من 6,273.47 DA · توفير 3,199.47 DA).',
    imageFit: 'cover',
  },
  {
    id: 'prod-122',
    title: 'سروال رياضي أبيض واسع بطبعة سيف قوطي أسود وعبارة Born to Die (خصم 59%)',
    priceDa: 3556.68,
    priceFormatted: '3,556.68 DA',
    secondaryPrice: 'US$26.00',
    imageUrl: '/assets/aistudio/17955520181884853303710042658507_6f01c023.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c4Muw5Vn',
    origin: 'imported',
    section: 'latest',
    category: 'apparel',
    categoryLabel: 'ملابس وسراويل',
    description: 'سروال رياضي واسع (باغِي) باللون الأبيض الناصع مع خصر مطاطي ورباط، يتميز بطبعة سيف قوطي أسود وزخارف فنية وعبارة Born to Die على الساق بسعر مخفض 3,556.68 DA (خصم 59% بدلاً من 8,832 DA · توفير 5,275.32 DA).',
    imageFit: 'cover',
  },
  {
    id: 'prod-118',
    title: 'سروال رياضي كحلي واسع بطبعة سيف كاتانا ياباني ورموز 運命 (خصم 60%)',
    priceDa: 2978.06,
    priceFormatted: '2,978.06 DA',
    secondaryPrice: 'US$21.77',
    imageUrl: '/assets/aistudio/17955506719387542620392955398191_8e41dcfa.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c2RSepTF',
    origin: 'imported',
    section: 'latest',
    category: 'apparel',
    categoryLabel: 'ملابس وسراويل',
    description: 'سروال رياضي واسع (باغِي) باللون الكحلي الداكن مع رباط خصر أبيض، مطبوع عليه سيف كاتانا ياباني ذهبي محاط بدخان وكتابة كانجي يابانية (運命) بسعر مخفض 2,978.06 DA (خصم 60% بدلاً من 7,470.74 DA · توفير 4,492.68 DA).',
    imageFit: 'cover',
  },
  {
    id: 'prod-1',
    title: 'منتج مميز مختار لأجلك',
    priceDa: 2282,
    priceFormatted: '2,282 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/S35a39542fcd44fcabee1923686ce92b2h.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c31FwfZv',
    origin: 'imported',
    section: 'latest',
    category: 'lifestyle',
    categoryLabel: 'مختارات حصرية',
    description: 'منتج عملي عالي الجودة تم انتقاؤه بعناية ليجمع بين الأناقة والسعر المنافس مع إمكانية الطلب المباشر.',
    imageFit: 'cover',
  },
  {
    id: 'prod-2',
    title: 'سروال جديد أنيق',
    priceDa: 1158,
    priceFormatted: '1,158 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/S0694bb07213b4f46a28a69d99be39a3cs.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c3npE3f5',
    origin: 'imported',
    section: 'latest',
    category: 'apparel',
    categoryLabel: 'ملابس وسراويل',
    description: 'سروال بتصميم عصري وخامة مريحة للاستخدام اليومي، مناسب لمختلف الإطلالات الكاجوال بسعر اقتصادي.',
    imageFit: 'contain',
  },
  {
    id: 'prod-3',
    title: 'منتج عصري أنيق',
    priceDa: 1022,
    priceFormatted: '1,022 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/S3137cdba133f426184275f2808419755K.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c3m8W5zZ',
    origin: 'imported',
    section: 'latest',
    category: 'lifestyle',
    categoryLabel: 'إطلالة يومية',
    description: 'اختيار أنيق وموثوق بتفاصيل عصرية وجودة تصنيع ممتازة ضمن قائمة أحدث المنتجات المضافة.',
    imageFit: 'cover',
  },
  {
    id: 'prod-4',
    title: 'سروال عصري أنيق',
    priceDa: 1409,
    priceFormatted: '1,409 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/S284bde27f714445a8f30fad788d2f901K.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c3eN9wob',
    origin: 'imported',
    section: 'latest',
    category: 'apparel',
    categoryLabel: 'ملابس وسراويل',
    description: 'سروال بقصة مريحة ومظهر متناسق يلائم التنسيق اليومي بسهولة مع تقييمات عالية من المشترين.',
    imageFit: 'cover',
  },
  {
    id: 'prod-35',
    title: 'منتج مستورد حديث (تخفيض 70%)',
    priceDa: 1200.14,
    priceFormatted: '1,200.14 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/S8dbbb4fc54b8442d9ee92085715afc3bT.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c4MSWcHl',
    origin: 'imported',
    section: 'latest',
    category: 'lifestyle',
    categoryLabel: 'أحدث الإضافات',
    description: 'منتج مستورد مضاف حديثاً إلى قسم أحدث المنتجات المستوردة بسعر مخفض (1,200.14 DA بدلاً من 4,001.60 DA — توفير 2,801.48 DA) متاح للطلب المباشر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-36',
    title: 'منتج مستورد حديث ومميز',
    priceDa: 2678,
    priceFormatted: '2,678 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/Sd4b4ec2e97c34a5f8c699a24a33f2984q.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c3k2szhp',
    origin: 'imported',
    section: 'latest',
    category: 'lifestyle',
    categoryLabel: 'أحدث الإضافات',
    description: 'منتج مستورد مضاف حديثاً إلى قسم أحدث المنتجات المستوردة بسعر 2,678 DA متاح للطلب الفوري عبر الرابط المباشر.',
    imageFit: 'cover',
  },
  {
    id: 'prod-37',
    title: 'منتج مستورد حديث وعصري',
    priceDa: 1111,
    priceFormatted: '1,111 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/Sc8c014c28ff847c99ad2dc0d9953d3cfe.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c4ry879h',
    origin: 'imported',
    section: 'latest',
    category: 'lifestyle',
    categoryLabel: 'أحدث الإضافات',
    description: 'منتج مستورد مضاف حديثاً إلى قسم أحدث المنتجات المستوردة بسعر 1,111 DA متاح للطلب الفوري عبر الرابط المباشر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-38',
    title: 'منتج مستورد مختار حديثاً',
    priceDa: 2960,
    priceFormatted: '2,960 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/S353af6ae0c594204933027f1f7ad9020Y.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c39hnCOB',
    origin: 'imported',
    section: 'latest',
    category: 'lifestyle',
    categoryLabel: 'أحدث الإضافات',
    description: 'منتج مستورد مضاف حديثاً إلى قسم أحدث المنتجات المستوردة بسعر 2,960 DA متاح للطلب الفوري عبر الرابط المباشر.',
    imageFit: 'cover',
  },
  {
    id: 'prod-39',
    title: 'منتج مستورد حديث أنيق',
    priceDa: 2971,
    priceFormatted: '2,971 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/Sfb4234e1e4724d31be49a6fa685bc6559.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c2zSfZzh',
    origin: 'imported',
    section: 'latest',
    category: 'lifestyle',
    categoryLabel: 'أحدث الإضافات',
    description: 'منتج مستورد مضاف حديثاً إلى قسم أحدث المنتجات المستوردة بسعر 2,971 DA متاح للطلب الفوري عبر الرابط المباشر.',
    imageFit: 'cover',
  },
  {
    id: 'prod-40',
    title: 'منتج مستورد حديث ومميز',
    priceDa: 2666,
    priceFormatted: '2,666 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/Sb2d36f4a1e5646c694af5ca364ea1f80E.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c3pdGidH',
    origin: 'imported',
    section: 'latest',
    category: 'lifestyle',
    categoryLabel: 'أحدث الإضافات',
    description: 'منتج مستورد مضاف حديثاً إلى قسم أحدث المنتجات المستوردة بسعر 2,666 DA متاح للطلب الفوري عبر الرابط المباشر.',
    imageFit: 'cover',
  },
  {
    id: 'prod-41',
    title: 'منتج مستورد حديث أنيق',
    priceDa: 2905,
    priceFormatted: '2,905 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/S8795787769ac43708718da194ef06f8aZ.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c4EyPio3',
    origin: 'imported',
    section: 'latest',
    category: 'lifestyle',
    categoryLabel: 'أحدث الإضافات',
    description: 'منتج مستورد مضاف حديثاً إلى قسم أحدث المنتجات المستوردة بسعر 2,905 DA متاح للطلب الفوري عبر الرابط المباشر.',
    imageFit: 'cover',
  },
  {
    id: 'prod-121',
    title: 'ساعة يد رجالية سوداء Rclock بتصميم مثلث رياضي ومينا كرونوغراف (خصم 71%)',
    priceDa: 1001.31,
    priceFormatted: '1,001.31 DA',
    secondaryPrice: 'US$7.32',
    imageUrl: '/assets/aistudio/17955516951526723048126275885585_c059f7c4.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c4Bkh3j7',
    origin: 'imported',
    section: 'featured',
    category: 'lifestyle',
    categoryLabel: 'القسم المميز',
    description: 'ساعة يد رجالية فاخرة Rclock باللون الأسود المعدني بتصميم إطار مثلث مميز مع أرقام حمراء ومينا بنقشة ألياف الكربون بثلاثة عدادات فرعية للكرونوغراف وسوار معدني متين بسعر مخفض 1,001.31 DA (خصم 71% بدلاً من 3,508.12 DA · توفير 2,506.81 DA).',
    imageFit: 'cover',
  },
  {
    id: 'prod-120',
    title: 'طقم ساعة يد رجالية رياضية سوداء بمينا مفتوح ملون مع إكسسوارات 4 قطع (خصم 75%)',
    priceDa: 723.27,
    priceFormatted: '723.27 DA',
    secondaryPrice: 'US$5.29',
    imageUrl: '/assets/aistudio/17955516566696435926699710127605_f35badfb.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c4CffWTR',
    origin: 'imported',
    section: 'featured',
    category: 'lifestyle',
    categoryLabel: 'القسم المميز',
    description: 'طقم رجالي أنيق مكوّن من 4 قطع باللون الأسود الداكن: ساعة يد بتصميم برميلي (Tonneau) ومينا هيكلي مكشوف بألوان متعددة وسوار سيليكون، بالإضافة إلى سوار مضفر وقلادة حجرية سوداء وخاتم منقوش بسعر مخفض 723.27 DA (خصم 75% بدلاً من 2,928.82 DA · توفير 2,205.55 DA).',
    imageFit: 'cover',
  },
  {
    id: 'prod-5',
    title: 'منتج مميز جديد',
    priceDa: 1794,
    priceFormatted: '1,794 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/A182e0745445e49a8b7a5148b46f91144c.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c2y1DZJH',
    origin: 'imported',
    section: 'featured',
    category: 'lifestyle',
    categoryLabel: 'القسم المميز',
    description: 'قطعة مختارة في القسم الجديد تتميز بالتصميم العملي والأداء الموثوق بسعر مدروس بالدينار الجزائري.',
    imageFit: 'cover',
  },
  {
    id: 'prod-6',
    title: 'منتج مميز جديد',
    priceDa: 1738,
    priceFormatted: '1,738 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/S15433562ab7e4f1ca022a98433f7123cM.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c3pFloNV',
    origin: 'imported',
    section: 'featured',
    category: 'lifestyle',
    categoryLabel: 'القسم المميز',
    description: 'إضافة مميزة لقسم المختارات ذات الإقبال المرتفع، تجمع بين المظهر العصري والقيمة الممتازة.',
    imageFit: 'cover',
  },
  {
    id: 'prod-7',
    title: 'منتج مميز جديد',
    priceDa: 1200,
    priceFormatted: '1,200 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/S44a3a0bf51c64dbcaa1d7157b8c30592N.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c4Cwoxxl',
    origin: 'imported',
    section: 'featured',
    category: 'lifestyle',
    categoryLabel: 'القسم المميز',
    description: 'خيار اقتصادي وأنيق من أحدث عروض القسم المميز متوفر للطلب الفوري عبر الرابط المباشر.',
    imageFit: 'cover',
  },
  {
    id: 'prod-8',
    title: 'منتج مميز جديد',
    priceDa: 2631.48,
    priceFormatted: '2,631.48 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/Se41b894a565445548aba05bfd7537f93T.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c4DMWRV1',
    origin: 'imported',
    section: 'featured',
    category: 'lifestyle',
    categoryLabel: 'القسم المميز',
    description: 'طقم ساعة يد رجالية وهدايا مضاف إلى القسم المميز بسعر مخفض (2,631.48 DA بدلاً من 7,046.9 DA — توفير 4,415.47 DA) متاح للطلب الفوري عبر الرابط المباشر.',
    imageFit: 'cover',
  },
  {
    id: 'prod-9',
    title: 'منتج مميز جديد',
    priceDa: 2393,
    priceFormatted: '2,393 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/Se7d9fa8ccdb9498d9b43d8437836cb19B.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c4eaRhTd',
    origin: 'imported',
    section: 'featured',
    category: 'lifestyle',
    categoryLabel: 'القسم المميز',
    description: 'منتج مضاف حديثاً إلى شريط القسم الجديد (منتجات مميزة) متوفر للطلب الفوري عبر الرابط المباشر.',
    imageFit: 'cover',
  },
  {
    id: 'prod-10',
    title: 'منتج مميز جديد',
    priceDa: 1360,
    priceFormatted: '1,360 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/S5870db3adf5944a4972d6a8fc4a6d36fl.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c3lxKoMT',
    origin: 'imported',
    section: 'featured',
    category: 'lifestyle',
    categoryLabel: 'القسم المميز',
    description: 'منتج مضاف حديثاً إلى شريط القسم الجديد (منتجات مميزة) متاح للطلب المباشر عبر الرابط الأصلي.',
    imageFit: 'cover',
  },
  {
    id: 'prod-11',
    title: 'منتج مميز جديد',
    priceDa: 1297,
    priceFormatted: '1,297 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/Sc536196dc23c42fd8678dabb0ce70587y.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c3czxX5h',
    origin: 'imported',
    section: 'featured',
    category: 'lifestyle',
    categoryLabel: 'القسم المميز',
    description: 'منتج مضاف حديثاً إلى شريط القسم الجديد (منتجات مميزة) متاح للطلب المباشر عبر الرابط الأصلي.',
    imageFit: 'cover',
  },
  {
    id: 'prod-12',
    title: 'منتج مميز جديد',
    priceDa: 4390,
    priceFormatted: '4,390 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/S738b0dd37bb54503a0593c5039fc064br.png',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c3Y5nMtd',
    origin: 'imported',
    section: 'featured',
    category: 'lifestyle',
    categoryLabel: 'القسم المميز',
    description: 'منتج مضاف حديثاً إلى شريط القسم الجديد (منتجات مميزة) متاح للطلب المباشر عبر الرابط الأصلي.',
    imageFit: 'cover',
  },
  {
    id: 'prod-32',
    title: 'منتج مميز بتخفيض كبير (عرض خاص)',
    priceDa: 990,
    priceFormatted: '990 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/A4cddb78f2e554ab096898ed93a8cf71f3.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c4PvgfCB',
    origin: 'imported',
    section: 'featured',
    category: 'lifestyle',
    categoryLabel: 'القسم المميز',
    description: 'منتج مستورد مميز مضاف إلى القسم المميز بسعر مخفض (990 DA بدلاً من 2,499.49 DA — توفير 1,509.49 DA) متاح للطلب المباشر.',
    imageFit: 'cover',
  },
  {
    id: 'prod-33',
    title: 'منتج مميز بتخفيض خاص (عرض محدود)',
    priceDa: 992,
    priceFormatted: '992 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/Sb54b7bd8a9de4d75aa6719ef5475583au.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c3gAWfmj',
    origin: 'imported',
    section: 'featured',
    category: 'lifestyle',
    categoryLabel: 'القسم المميز',
    description: 'منتج مستورد مميز مضاف إلى القسم المميز بسعر مخفض (992 DA بدلاً من 2,172.65 DA — توفير 1,180.65 DA) متاح للطلب المباشر.',
    imageFit: 'cover',
  },
  {
    id: 'prod-49',
    title: 'ساعة يد فاخرة مرصعة بالكريستال (أرقام عربية ورومانية)',
    priceDa: 461.08,
    priceFormatted: '461.08 DA',
    secondaryPrice: 'US$3.37',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/S33bc732db14143adab4bf064d923a76aK.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c35dRQIz',
    origin: 'imported',
    section: 'featured',
    category: 'lifestyle',
    categoryLabel: 'القسم المميز',
    description: 'ساعة يد كوارتز فاخرة مرصعة بالكريستال اللامع (تصميم Iced Out) بخيارات الأرقام العربية أو الرومانية، مضافة إلى القسم المميز بسعر مخفض (461.08 DA بدلاً من 1,076.77 DA — توفير 615.69 DA / US$4.50، خصم 57%) ومتاحة للطلب المباشر.',
    imageFit: 'cover',
  },
  {
    id: 'prod-126',
    title: 'جاكيت صوف شيربا شتوي بغطاء رأس وتصميم متباين رمادي وأبيض (خصم 57%)',
    priceDa: 5113.08,
    priceFormatted: '5,113.08 DA',
    secondaryPrice: 'US$37.37',
    imageUrl: '/assets/aistudio/1795562332194258051722993683738_cf6535ba.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_EJkwP0a',
    origin: 'imported',
    section: 'more',
    category: 'apparel',
    categoryLabel: 'T-Shirts Hub',
    description: 'جاكيت شتوي دافئ من الصوف الناعم (شيربا/فليس) بغطاء رأس ورباط، بتصميم متباين بلون أبيض كريمي ورمادي مع خطوط رياضية على الأكمام، تطريز بارز ورقعة قماشية عصرية بسعر مخفض 5,113.08 DA (خصم 57% بدلاً من 12,074.15 DA · توفير 6,961.07 DA).',
    imageFit: 'cover',
  },
  {
    id: 'prod-124',
    title: 'جاكيت دنيم أزرق بغطاء رأس أسود وطبعة نيويورك 1976 (خصم 41%)',
    priceDa: 7282,
    priceFormatted: '7,282 DA',
    secondaryPrice: 'US$53.22',
    imageUrl: '/assets/aistudio/17955598355754451923087112803060_4492ae45.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_EwXEKq2',
    origin: 'imported',
    section: 'more',
    category: 'apparel',
    categoryLabel: 'T-Shirts Hub',
    description: 'جاكيت جينز (دنيم) أزرق فاتح بتصميم ستريت وير مع غطاء رأس وأساور سفلية سوداء، تمزقات عصرية، جيب كم وطبعة أفق مدينة نيويورك 1976 في الخلف، بسعر مخفض 7,282 DA (خصم 41% بدلاً من 12,555.17 DA · توفير 5,273.17 DA).',
    imageFit: 'cover',
  },
  {
    id: 'prod-123',
    title: 'قميص كوردروي رجالي بغطاء رأس وجيب متباين أسود وكريمي (خصم 58%)',
    priceDa: 3331.47,
    priceFormatted: '3,331.47 DA',
    secondaryPrice: 'US$24.35',
    imageUrl: '/assets/aistudio/17955591421875078077673829260434_48ced96f.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_EHWUzlc',
    origin: 'imported',
    section: 'more',
    category: 'apparel',
    categoryLabel: 'T-Shirts Hub',
    description: 'قميص كاجوال رجالي مضلع (كوردروي) بأكمام طويلة وأزرار أمامية باللون الأسود مع غطاء رأس وجيب صدر بلون كريمي متباين ورباط أبيض، بسعر مخفض 3,331.47 DA (خصم 58% بدلاً من 8,028.18 DA · توفير 4,696.71 DA).',
    imageFit: 'cover',
  },
  {
    id: 'prod-13',
    title: 'منتج جديد مختار',
    priceDa: 1617,
    priceFormatted: '1,617 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/S07e2f9a6082d4514925e3e6681e30728s.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c3bOerun',
    origin: 'imported',
    section: 'more',
    category: 'lifestyle',
    categoryLabel: 'منتوجات جديدة',
    description: 'منتج مضاف حديثاً إلى سطر منتوجات أخرى جديدة متاح للطلب المباشر عبر الرابط الأصلي.',
    imageFit: 'cover',
  },
  {
    id: 'prod-14',
    title: 'منتج مستورد جديد',
    priceDa: 1334,
    priceFormatted: '1,334 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/S160c5d962dce4bde8abc07f48bd0fea7h.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c3g8kceX',
    origin: 'imported',
    section: 'more',
    category: 'lifestyle',
    categoryLabel: 'منتوجات جديدة',
    description: 'منتج مستورد مضاف حديثاً إلى سطر منتوجات مستوردة أخرى جديدة متاح للطلب المباشر عبر الرابط الأصلي.',
    imageFit: 'cover',
  },
  {
    id: 'prod-15',
    title: 'منتج مستورد جديد',
    priceDa: 1265,
    priceFormatted: '1,265 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/Sf8e05f9a801a474faf4b0f047b6e88e6c.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c2QirJEx',
    origin: 'imported',
    section: 'more',
    category: 'lifestyle',
    categoryLabel: 'منتوجات جديدة',
    description: 'منتج مستورد مضاف حديثاً إلى سطر منتوجات مستوردة أخرى جديدة متاح للطلب المباشر عبر الرابط الأصلي.',
    imageFit: 'cover',
  },
  {
    id: 'prod-16',
    title: 'منتج مستورد جديد',
    priceDa: 3590,
    priceFormatted: '3,590 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/Sc20054a2244d422fb948338e2a69c752e.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c3YOIT9Z',
    origin: 'imported',
    section: 'more',
    category: 'lifestyle',
    categoryLabel: 'منتوجات جديدة',
    description: 'منتج مستورد مضاف حديثاً إلى سطر منتوجات مستوردة أخرى جديدة متاح للطلب المباشر عبر الرابط الأصلي.',
    imageFit: 'cover',
  },
  {
    id: 'prod-17',
    title: 'منتج مستورد جديد',
    priceDa: 1633,
    priceFormatted: '1,633 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/Sa52c6654a19940c68145abfb52434270G.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c45Hb0tV',
    origin: 'imported',
    section: 'more',
    category: 'lifestyle',
    categoryLabel: 'منتوجات جديدة',
    description: 'منتج مستورد مضاف حديثاً إلى سطر منتوجات مستوردة أخرى جديدة متاح للطلب المباشر عبر الرابط الأصلي.',
    imageFit: 'cover',
  },
  {
    id: 'prod-18',
    title: 'منتج مستورد جديد',
    priceDa: 1774,
    priceFormatted: '1,774 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/Se6d0c2de0a614944b1ab0f599bd685b9G.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c2uAARFV',
    origin: 'imported',
    section: 'more',
    category: 'lifestyle',
    categoryLabel: 'منتوجات جديدة',
    description: 'منتج مستورد مضاف حديثاً إلى سطر منتوجات مستوردة أخرى جديدة متاح للطلب المباشر عبر الرابط الأصلي.',
    imageFit: 'cover',
  },
  {
    id: 'prod-19',
    title: 'منتج مستورد جديد',
    priceDa: 693,
    priceFormatted: '693 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/S47bece263a0547928f3224a27798f7a9c.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c39KOMkj',
    origin: 'imported',
    section: 'more',
    category: 'lifestyle',
    categoryLabel: 'منتوجات جديدة',
    description: 'منتج مستورد مضاف حديثاً إلى سطر منتوجات مستوردة أخرى جديدة متاح للطلب المباشر عبر الرابط الأصلي.',
    imageFit: 'cover',
  },
  {
    id: 'prod-20',
    title: 'منتج مستورد جديد',
    priceDa: 2054,
    priceFormatted: '2,054 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/Sd76710a3ad424c3c8c3f28463cd8ed04I.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c31NFKLp',
    origin: 'imported',
    section: 'more',
    category: 'lifestyle',
    categoryLabel: 'منتوجات جديدة',
    description: 'منتج مستورد مضاف حديثاً إلى سطر منتوجات مستوردة أخرى جديدة متاح للطلب المباشر عبر الرابط الأصلي.',
    imageFit: 'cover',
  },
  {
    id: 'prod-34',
    title: 'منتج مستورد جديد (عرض توفير 60%)',
    priceDa: 2948.92,
    priceFormatted: '2,948.92 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/S25019abe9fe648c6b7b6bf507aa608d6j.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c3J37dPH',
    origin: 'imported',
    section: 'more',
    category: 'lifestyle',
    categoryLabel: 'منتوجات جديدة',
    description: 'منتج مستورد مضاف حديثاً إلى قسم منتوجات مستوردة جديدة بسعر مخفض (2,948.92 DA بدلاً من 7,407.53 DA — توفير 4,458.61 DA) متاح للطلب المباشر.',
    imageFit: 'cover',
  },
  {
    id: 'prod-119',
    title: 'سماعات بلوتوث للأطفال بتصميم مجسم قطة وإضاءة RGB (خصم 55%)',
    priceDa: 4233,
    priceFormatted: '4,233 DA',
    secondaryPrice: 'US$30.94',
    imageUrl: '/assets/aistudio/17955508365454825004048552317851_88e092e0.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c4cKRnM9',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'إلكترونيات مستوردة',
    description: 'سماعات رأس بلوتوث للأطفال باللون الأزرق السماوي ولمسات ذهبية مع نافذة مضيئة تحتوي على مجسم قطة لطيف وإضاءة RGB، بطارية تدوم 20 ساعة، صوت منخفض التأخير وتوافق واسع مع الأجهزة بسعر مخفض 4,233 DA (خصم 55% بدلاً من 9,406.67 DA · توفير 5,173.67 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-43',
    title: 'قبضتا تحكم ألعاب NS01 لجهاز Switch بالبلوتوث وإضاءة RGB',
    priceDa: 3145,
    priceFormatted: '3,145 DA',
    secondaryPrice: 'US$22.99',
    imageUrl: 'https://imgaz.staticbg.com/images/oaupload/banggood/images/7C/8D/561025d6-865d-44eb-aaa1-05e7e08395b3.jpg.webp',
    affiliateUrl: 'https://ar.banggood.com/custlink/3K3oVZfM5V',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'إلكترونيات مستوردة',
    description: 'مجموعة قبضتي تحكم يمين ويسار NS01 متوافقة مع Nintendo Switch بإضاءة RGB وبلوتوث وميزة الإيقاظ عن بُعد Remote Wake-up (US$22.99 ≈ 3,145 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-42',
    title: 'ذراع تحكم ألعاب قابل للتمديد BSP D09 بالبلوتوث (Hall Effect)',
    priceDa: 7113,
    priceFormatted: '7,113 DA',
    secondaryPrice: 'US$51.99',
    imageUrl: 'https://imgaz.staticbg.com/images/oaupload/banggood/images/26/1F/2733c293-6d05-4a42-bce4-b205581016c7.jpg.webp',
    affiliateUrl: 'https://ar.banggood.com/custlink/GvKjHi7kHr',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'إلكترونيات مستوردة',
    description: 'وحدة تحكم ألعاب لاسلكية BSP D09 قابلة للتمديد للهواتف والأجهزة اللوحية، مزودة بأزرار وعصي تحكم Hall Effect عالية الدقة وتدعم Switch وPS3 وPS4 والكمبيوتر (US$51.99 ≈ 7,113 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-21',
    title: 'منتج إلكتروني مستورد',
    priceDa: 72152,
    priceFormatted: '72,152 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/Sed95e831b1c947fe81cee53fb287bbefK.jpeg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c399dejp',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'إلكترونيات مستوردة',
    description: 'منتج مضاف حديثاً إلى شريط إلكترونيات مستوردة متاح للطلب المباشر عبر الرابط الأصلي.',
    imageFit: 'contain',
  },
  {
    id: 'prod-22',
    title: 'وحدة تحكم ألعاب لاسلكية 8Bitdo Ultimate 3 (Xbox)',
    priceDa: 17239,
    priceFormatted: '17,239 DA',
    secondaryPrice: 'US$125.99',
    imageUrl: 'https://imgaz.staticbg.com/images/oaupload/banggood/images/85/83/f9e09bca-012a-4568-ae85-70848f7718a3.jpg.webp',
    affiliateUrl: 'https://ar.banggood.com/XBOX-Certified-8Bitdo-Ultimate-3-Wireless-Game-Controller-Mossy-Lagoon-with-Magnetic-Charging-Dock-bluetooth-USB-Wired-Hair-Trigger-Back-Buttons-Gaming-Pad-for-PC-Steam-Windows-Android-Xbox-p-2057920.html?ID=6287837&warehouse=CN&p=MJ131379121648202611&custlinkid=5349316',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'إلكترونيات مستوردة',
    description: 'وحدة تحكم ألعاب لاسلكية 8Bitdo Ultimate 3 معتمدة رسمياً لـ Xbox مع قاعدة شحن مغناطيسية (US$125.99 ≈ 17,239 DA وفق سعر الصرف الرسمي).',
    imageFit: 'contain',
  },
  {
    id: 'prod-23',
    title: 'وحدة تحكم ألعاب لاسلكية P07 بإضاءة RGB وعصي هال',
    priceDa: 6840,
    priceFormatted: '6,840 DA',
    secondaryPrice: 'US$49.99',
    imageUrl: 'https://imgaz.staticbg.com/images/oaupload/banggood/images/24/EF/9d88dd1f-4f22-43dd-8630-5fa550ec0d26.jpg.webp',
    affiliateUrl: 'https://ar.banggood.com/P07-Wireless-bluetooth-Game-Controller-with-Hall-Effect-Joysticks-RGB-Lighting-Back-Keys-Programmable-Macro-PS5-PC-Android-iOS-1000mAh-Wireless-Gampad-p-2058135.html?ID=6287830&warehouse=CN&p=MJ131379121648202611&custlinkid=5349489',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'إلكترونيات مستوردة',
    description: 'وحدة تحكم ألعاب لاسلكية P07 بلوتوث بعصي Hall Effect وإضاءة RGB وأزرار خلفية قابلة للبرمجة وبطارية 1000mAh متوافقة مع PS5 والكمبيوتر والأندرويد وiOS (US$49.99 ≈ 6,840 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-24',
    title: 'روبوت تويا ذكي تعليمي للأطفال بتقنية WiFi والتفاعل الصوتي',
    priceDa: 5608,
    priceFormatted: '5,608 DA',
    secondaryPrice: 'US$40.99',
    imageUrl: 'https://imgaz.staticbg.com/images/oaupload/banggood/images/34/6D/117c60a2-0dc6-4a1d-84f9-c3f7d43d8a85.jpg.webp',
    affiliateUrl: 'https://ar.banggood.com/Tuya-Smart-AI-Robot-WiFi-Early-Education-Toys-for-Children-Speech-Recognition-and-Voice-Interactive-Educational-Learning-Machine-p-2055774.html?ID=6294241&warehouse=CN&p=MJ131379121648202611&custlinkid=5349490',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'إلكترونيات مستوردة',
    description: 'روبوت تويا ذكي للتعليم المبكر للأطفال يدعم الواي فاي والتعرف على الصوت والتفاعل الصوتي الذكي (US$40.99 ≈ 5,608 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-25',
    title: 'لوحة تحكم ذكية للمنزل TUAON 7 Pro بشاشة 6.9 بوصة',
    priceDa: 40361,
    priceFormatted: '40,361 DA',
    secondaryPrice: 'US$294.99',
    imageUrl: 'https://imgaz.staticbg.com/images/oaupload/banggood/images/9E/F1/00de5a9b-2593-47bb-a5bd-1a0b6a13c8ee.jpg.webp',
    affiliateUrl: 'https://ar.banggood.com/TUAON-7-Pro-Tuya-Smart-Control-Panel-6_9-Inch-HD-Screen-Built-in-Alexa-Voice-Control-Zigbe-bluetooth-Gateway-Wi-Fi-Smart-Home-Controller-for-Lighting-Security-and-Devices-p-2056642.html?ID=6287830&warehouse=CN&p=MJ131379121648202611&custlinkid=5349491',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'إلكترونيات مستوردة',
    description: 'لوحة تحكم ذكية TUAON 7 Pro من Tuya بشاشة HD مقاس 6.9 بوصة مع تحكم صوتي مدمج Alexa وبوابة Zigbee وBluetooth وWi-Fi لإدارة الإضاءة والأمن والأجهزة المنزلية (US$294.99 ≈ 40,361 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-26',
    title: 'لوحة مفاتيح ألعاب AULA F75HE بمفاتيح مغناطيسية هال وRGB',
    priceDa: 13133,
    priceFormatted: '13,133 DA',
    secondaryPrice: 'US$95.99',
    imageUrl: 'https://imgaz.staticbg.com/images/oaupload/banggood/images/DE/12/92f47e7b-9028-4b66-9771-bd0e79b77851.jpg.webp',
    affiliateUrl: 'https://ar.banggood.com/AULA-F75HE-Hall-Effect-Magnetic-Switch-Gaming-Keyboard-Hot-swap-Tri-Mode-8000Hz-Polling-RGB-PBT-Keycaps-Custom-E-Sports-Keyboard-p-2056651.html?ID=63142796341248&warehouse=CN&p=MJ131379121648202611&custlinkid=5349492',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'إلكترونيات مستوردة',
    description: 'لوحة مفاتيح ألعاب احترافية AULA F75HE بمفاتيح مغناطيسية Hall Effect قابلة للتبديل الساخن، اتصال ثلاثي الوضعيات، استجابة 8000Hz، وإضاءة RGB مع أغطية PBT (US$95.99 ≈ 13,133 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-27',
    title: 'لوحة مفاتيح ميكانيكية DAREU FLEX75 بعجلة تحكم وRGB',
    priceDa: 10396,
    priceFormatted: '10,396 DA',
    secondaryPrice: 'US$75.98',
    imageUrl: 'https://imgaz.staticbg.com/images/oaupload/banggood/images/6C/7F/6d4b2b1d-75da-4f9a-8838-9b49f38a91c9.png.webp',
    affiliateUrl: 'https://ar.banggood.com/DAREU-FLEX75-Tri-Mode-Mechanical-Keyboard-with-Rotary-Knob-Hot-Swappable-Gasket-Mount-1000Hz-Polling-Rate-4000mAh-Battery-RGB-75-pencent-Layout-79-Keys-Gaming-Keyboards-p-2056868.html?ID=6287830&warehouse=CN&p=MJ131379121648202611&custlinkid=5349493',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'إلكترونيات مستوردة',
    description: 'لوحة مفاتيح ميكانيكية للألعاب DAREU FLEX75 ثلاثية الوضعيات بعجلة تحكم وتصميم Gasket قابل للتبديل الساخن، استجابة 1000Hz، بطارية 4000mAh وإضاءة RGB بتخطيط 75% (US$75.98 ≈ 10,396 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-28',
    title: 'ماوس ألعاب لاسلكي مزدوج الوضع HXSJ T28 بإضاءة RGB',
    priceDa: 2119,
    priceFormatted: '2,119 DA',
    secondaryPrice: 'US$15.49',
    imageUrl: 'https://imgaz.staticbg.com/images/oaupload/banggood/images/3B/D3/4f9cc56b-9210-4ae3-97ea-1ae7d2dd9149.jpg.webp',
    affiliateUrl: 'https://ar.banggood.com/HXSJ-T28-Dual-Mode-Wireless-Mouse-Hollow-Design-800-4800DPI-RGB-Backlight-600mAh-Rechargeable-2_4G-or-bluetooth-Gamer-Mice-p-2042893.html?ID=6287830&warehouse=CN&p=MJ131379121648202611&custlinkid=5349494',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'إلكترونيات مستوردة',
    description: 'ماوس ألعاب لاسلكي HXSJ T28 مزدوج الوضع (2.4G وبلوتوث) بتصميم خفيف ومجوّف، حساسية حتى 4800DPI، إضاءة RGB وبطارية 600mAh قابلة لإعادة الشحن (US$15.49 ≈ 2,119 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-29',
    title: 'ماوس ألعاب Gravastar Mercury M2 بمستشعر PAW3395 وRGB',
    priceDa: 10397,
    priceFormatted: '10,397 DA',
    secondaryPrice: 'US$75.99',
    imageUrl: 'https://imgaz.staticbg.com/images/oaupload/banggood/images/FA/0A/4aa56536-b3fe-47f3-aba5-61601f4b0ad6.png.webp',
    affiliateUrl: 'https://ar.banggood.com/Gravastar-Mercurys-M2-Gaming-Mouse-PAW3395-Sensor-Tri-mode-Skeletal-Frame-Design-RGB-Lights-26000DPI-5-Programmable-Buttons-1KHz-Polling-Rate-Wireless-Mouse-p-2053230.html?ID=6287845&warehouse=CN&p=MJ131379121648202611&custlinkid=5349495',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'إلكترونيات مستوردة',
    description: 'ماوس ألعاب لاسلكي Gravastar Mercury M2 بتصميم هيكلي ثلاثي الأوضاع، مستشعر PAW3395 بدقة تصل إلى 26000DPI، إضاءة RGB و5 أزرار قابلة للبرمجة (US$75.99 ≈ 10,397 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-30',
    title: 'لوحة مفاتيح ميكانيكية Gravastar Mercury K1 PRO ألمنيوم وRGB',
    priceDa: 27363,
    priceFormatted: '27,363 DA',
    secondaryPrice: 'US$199.99',
    imageUrl: 'https://imgaz.staticbg.com/images/oaupload/banggood/images/A9/F2/67965649-dc8e-4fed-81be-99d0213ecac0.jpg.webp',
    affiliateUrl: 'https://ar.banggood.com/Gravastar-Mercurys-K1-PRO-Mechanical-Keyboard-Tri-mode-Hot-Swappable-Gasket-RGB-Aluminum-Alloy-75-pencent-Layout-Customized-Wireless-Gaming-Keyboard-p-2053248.html?ID=6287844&warehouse=CN&p=MJ131379121648202611&custlinkid=5349496',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'إلكترونيات مستوردة',
    description: 'لوحة مفاتيح ميكانيكية للألعاب Gravastar Mercury K1 PRO بهيكل من سبيكة الألمنيوم، اتصال ثلاثي الوضعيات، قابلة للتبديل الساخن بتصميم Gasket وإضاءة RGB بتخطيط 75% (US$199.99 ≈ 27,363 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-31',
    title: 'ماوس ألعاب لاسلكي HXSJ M10 بتقنية 2.4G وإضاءة RGB',
    priceDa: 2188,
    priceFormatted: '2,188 DA',
    secondaryPrice: 'US$15.99',
    imageUrl: 'https://imgaz.staticbg.com/images/oaupload/banggood/images/06/F2/c43dcf8b-1c41-4029-bede-d4a78a06d2d1.jpg.webp',
    affiliateUrl: 'https://ar.banggood.com/HXSJ-M10-2_4G-Wireless-Gaming-Mouse-with-RGB-Lights-2400DPI-6-Keys-Ergonomics-Design-600mAh-Type-C-Rechargeable-E-sports-Gamer-Mice-for-PC-Laptop-Computer-p-2056866.html?ID=6287830&warehouse=CN&p=MJ131379121648202611&custlinkid=5349497',
    origin: 'imported',
    section: 'extra',
    category: 'electronics',
    categoryLabel: 'إلكترونيات مستوردة',
    description: 'ماوس ألعاب لاسلكي HXSJ M10 بتقنية 2.4G وإضاءة RGB، حساسية 2400DPI، تصميم مريح بـ 6 أزرار وبطارية 600mAh قابلة للشحن عبر منفذ Type-C (US$15.99 ≈ 2,188 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-44',
    title: 'نظام سياج ممتد ENJOYWOOD لمنشار الطاولة والمنشار الشريطي',
    priceDa: 19153,
    priceFormatted: '19,153 DA',
    secondaryPrice: 'US$139.99',
    imageUrl: 'https://imgaz.staticbg.com/images/oaupload/banggood/images/5E/EE/5596836c-bd5c-4c36-a7b1-1ee99dced884.jpg.webp',
    affiliateUrl: 'https://ar.banggood.com/custlink/G3GOVSuUHe',
    origin: 'imported',
    section: 'workshop',
    category: 'tools',
    categoryLabel: 'Tools & Hardware',
    description: 'نظام سياج إضافي ممتد من الألومنيوم ENJOYWOOD لمنشار الطاولة والمنشار الشريطي وطاولة الراوتر لرفع دقة وكفاءة أعمال النجارة (US$139.99 ≈ 19,153 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-45',
    title: 'موجه دفع وأمان ممتد ENJOYWOOD 160mm بعجلة أحادية الاتجاه',
    priceDa: 5061,
    priceFormatted: '5,061 DA',
    secondaryPrice: 'US$36.99',
    imageUrl: 'https://imgaz.staticbg.com/images/oaupload/banggood/images/20/BE/4d7c82f3-8e75-445c-8b50-b96cd604d9a1.jpg.webp',
    affiliateUrl: 'https://ar.banggood.com/custlink/3K3lti7UHQ',
    origin: 'imported',
    section: 'workshop',
    category: 'tools',
    categoryLabel: 'Tools & Hardware',
    description: 'دليل توجيه وأمان ممتد ENJOYWOOD بطول 160 مم مزود بعجلة أحادية الاتجاه لمنع الارتداد، مناسب لمناشير الطاولة والشريط والدائري (خصم 47%: US$36.99 بدلاً من US$69.99 ≈ 5,061 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-46',
    title: 'قالب تسوية الألواح الخشبية والريزن ENJOYWOOD للراوتر',
    priceDa: 19974,
    priceFormatted: '19,974 DA',
    secondaryPrice: 'US$145.99',
    imageUrl: 'https://imgaz.staticbg.com/images/oaupload/banggood/images/1B/9D/df39fa8c-c854-449d-bb45-5458627f71d2.jpg.webp',
    affiliateUrl: 'https://ar.banggood.com/custlink/GK3OFZw25M',
    origin: 'imported',
    section: 'workshop',
    category: 'tools',
    categoryLabel: 'Tools & Hardware',
    description: 'نظام سكة وقالب تسوية دقيق من ENJOYWOOD لألواح الخشب والريزن، متين ومناسب لأغلب أجهزة الراوتر (خصم 59%: US$145.99 بدلاً من US$359.99 ≈ 19,974 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-47',
    title: 'مقياس معايرة وضبط منشار الطاولة بمؤشر قرصي وأداة قص رفيع',
    priceDa: 5335,
    priceFormatted: '5,335 DA',
    secondaryPrice: 'US$38.99',
    imageUrl: 'https://imgaz.staticbg.com/images/oaupload/banggood/images/07/21/390de2cc-6d25-4a7d-a933-0118e7d8c5b4.jpg.webp',
    affiliateUrl: 'https://ar.banggood.com/custlink/DKKoF9uqtT',
    origin: 'imported',
    section: 'workshop',
    category: 'tools',
    categoryLabel: 'Tools & Hardware',
    description: 'مقياس معايرة عالي الدقة من سبيكة الألومنيوم بمؤشر قرصي لضبط محاذاة منشار الطاولة مع أداة للقص المتكرر والرفيع (خصم 24%: US$38.99 بدلاً من US$50.99 ≈ 5,335 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-48',
    title: 'سكة توجيه وأمان احترافية ENJOYWOOD لطاولة الراوتر والوصلات',
    priceDa: 17785,
    priceFormatted: '17,785 DA',
    secondaryPrice: 'US$129.99',
    imageUrl: 'https://imgaz.staticbg.com/images/oaupload/banggood/images/4E/7C/6f99766d-b6de-42ae-b324-f721700a6507.jpg.webp',
    affiliateUrl: 'https://ar.banggood.com/custlink/3DvO5S728m',
    origin: 'imported',
    section: 'workshop',
    category: 'tools',
    categoryLabel: 'Tools & Hardware',
    description: 'مزلقة توجيه وأمان دقيقة (Coping Sled) من ENJOYWOOD لطاولة الراوتر، مثالية لوصلات أبواب الخزائن والأدراج بدقة وأمان (خصم 47%: US$129.99 بدلاً من US$243.74 ≈ 17,785 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-50',
    title: 'نظارة ذكية Lenovo بالذكاء الاصطناعي وكاميرا 8K وترجمة فورية',
    priceDa: 1865,
    priceFormatted: '1,865 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/Sdf1df9a67fe84a5c95ab990b2a9cd8b4t.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c2ujS1qZ',
    origin: 'imported',
    section: 'ai',
    category: 'ai',
    categoryLabel: 'منتجات AI',
    description: 'نظارة ذكية Lenovo بتقنية الذكاء الاصطناعي (AI Smart Glasses) مزودة بكاميرا 8K، ترجمة فورية، صوت عالي الدقة Hi-Res، مكالمات ومقاومة للماء، مضافة إلى قسم منتجات AI بسعر 1,865 DA.',
    imageFit: 'contain',
  },
  {
    id: 'prod-51',
    title: 'نظارة ذكية Lenovo AI بكاميرا 3000W (16K Ultra-HD) وصوت محيطي',
    priceDa: 3289.64,
    priceFormatted: '3,289.64 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/S76a1e214c79c4c7da1bd8a9c033e288cF.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c4FRivap',
    origin: 'imported',
    section: 'ai',
    category: 'ai',
    categoryLabel: 'منتجات AI',
    description: 'نظارة ذكية Lenovo بتقنية الذكاء الاصطناعي (AI Smart Glasses) مزودة بكاميرا عالية الدقة 3000W Ultra-HD 16K وتثبيت بصري EIS للصور والفيديو، مع سماعات بصوت محيطي ومكالمات عالية الوضوح، مضافة إلى قسم منتجات AI بسعر 3,289.64 DA.',
    imageFit: 'contain',
  },
  {
    id: 'prod-52',
    title: 'نظارة ذكية Lenovo AI بكاميرتين 12K (2600W) وتحكم باللمس',
    priceDa: 2315,
    priceFormatted: '2,315 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/S56cd40c186004aca8553ae3a6729c1b3c.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c3abNzmp',
    origin: 'imported',
    section: 'ai',
    category: 'ai',
    categoryLabel: 'منتجات AI',
    description: 'نظارة ذكية Lenovo بتقنية الذكاء الاصطناعي (AI Smart Glasses) مزودة بكاميرتين بدقة 12K و2600W، تحكم باللمس، ترجمة فورية ومساعد صوتي، بلوتوث، ومتوافقة مع أندرويد وiOS، مضافة إلى قسم منتجات AI بسعر 2,315 DA.',
    imageFit: 'contain',
  },
  {
    id: 'prod-53',
    title: 'سوار ذكي AI Recording لتسجيل الصوت بالذكاء الاصطناعي وتتبع الصحة',
    priceDa: 4954,
    priceFormatted: '4,954 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/Se89d5210eb6c489f8792cddd865520c5Q.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c2JwzL1f',
    origin: 'imported',
    section: 'ai',
    category: 'ai',
    categoryLabel: 'منتجات AI',
    description: 'سوار ذكي أنيق (AI Recording Smart Wristband) لتسجيل الصوت والاجتماعات بالذكاء الاصطناعي مع مراقبة نبض القلب والأكسجين O2 وتتبع النوم واللياقة والإشعارات، مضاف إلى قسم منتجات AI بسعر مخفض 4,954 DA بدلاً من 7,394.03 DA (توفير 2,440.03 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-54',
    title: 'نظارة ذكية Lenovo AI بكاميرا 16K (3000W) وعدسات شمسية متغيرة ومنفذ ذاكرة',
    priceDa: 1960,
    priceFormatted: '1,960 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/S26a82215e6d04b8a90b9290dcc3f14b8x.png',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c3VjfSs1',
    origin: 'imported',
    section: 'ai',
    category: 'ai',
    categoryLabel: 'منتجات AI',
    description: 'نظارة ذكية Lenovo بتقنية الذكاء الاصطناعي (AI Smart Glasses) بكاميرا 16K Ultra HD 3000W، عدسات متغيرة الإضاءة (شمسية/شفافة)، منفذ بطاقة ذاكرة، تحكم باللمس ومساعد صوتي ومكالمات، مضافة إلى قسم منتجات AI بسعر 1,960 DA.',
    imageFit: 'contain',
  },
  {
    id: 'prod-55',
    title: 'نظارة ذكية GUHUAVMI Google AI بكاميرا Sony 8MP وترجمة فورية لأكثر من 40 لغة',
    priceDa: 13360.53,
    priceFormatted: '13,360.53 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/Ab0caea7e343c491685a67c8f6c1a41283.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c38PNcw9',
    origin: 'imported',
    section: 'ai',
    category: 'ai',
    categoryLabel: 'منتجات AI',
    description: 'نظارة ذكية احترافية GUHUAVMI متكاملة مع مساعد Google والذكاء الاصطناعي، عدسة Sony بدقة 8MP وزاوية عريضة 125° وتصوير فيديو 1080p Full HD، ترجمة فورية لأكثر من 40 لغة، ودعم خرائط Google Maps AR والعدسات المتعددة، مضافة إلى قسم منتجات AI بسعر مخفض 13,360.53 DA بدلاً من 16,609.63 DA (توفير 3,249.10 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-56',
    title: 'محول سيارة ذكي CarRocket 4-in-1 لاسلكي CarPlay وAndroid Auto وعكس الشاشة',
    priceDa: 3526,
    priceFormatted: '3,526 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/S283d3704fa394a96b33cca582e583dc9W.png',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c3FNHzk9',
    origin: 'imported',
    section: 'ai',
    category: 'ai',
    categoryLabel: 'منتجات AI',
    description: 'محول سيارة ذكي لاسلكي CarRocket 4 في 1 يدعم Wireless CarPlay وAndroid Auto وعكس شاشة الهاتف بتقنية Wi-Fi وBluetooth (Plug & Play مع تحديثات أونلاين)، مضاف إلى قسم منتجات AI بسعر مخفض 3,526 DA بدلاً من 7,345.83 DA (توفير 3,819.83 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-57',
    title: 'نظارة ذكية Lenovo AI بكاميرتين 12K (2600W) وترجمة فورية ومكالمات',
    priceDa: 3229,
    priceFormatted: '3,229 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/Sb33ecbc972684397b13838bf3aacdc69J.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c3yw5ElF',
    origin: 'imported',
    section: 'ai',
    category: 'ai',
    categoryLabel: 'منتجات AI',
    description: 'نظارة ذكية Lenovo بتقنية الذكاء الاصطناعي (AI Smart Glasses) مزودة بكاميرتين بدقة 12K و2600W للتصوير الفوتوغرافي والفيديو، ترجمة فورية، مكالمات، وتوافق كامل مع أندرويد وiOS، مضافة إلى قسم منتجات AI بسعر 3,229 DA.',
    imageFit: 'contain',
  },
  {
    id: 'prod-58',
    title: 'نظارة ذكية Lenovo AI بكاميرا 8K Ultra-HD وعدسات متغيرة اللون باللمس',
    priceDa: 2292,
    priceFormatted: '2,292 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/Se2a51f9f092d4a7e827b1fb51eddff656.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c4rAiPzP',
    origin: 'imported',
    section: 'ai',
    category: 'ai',
    categoryLabel: 'منتجات AI',
    description: 'نظارة ذكية Lenovo بتقنية الذكاء الاصطناعي (AI Smart Glasses) بكاميرا 8K Ultra-HD، عدسات متغيرة اللون حسب الإضاءة، تحكم باللمس، مساعد ذكي، ترجمة ومكالمات صوتية، مضافة إلى قسم منتجات AI بسعر 2,292 DA.',
    imageFit: 'contain',
  },
  {
    id: 'prod-59',
    title: 'ساعة ذكية DAORKOW 2 في 1 مع سماعات TWS مدمجة وسوار ستانلس ستيل',
    priceDa: 5809.16,
    priceFormatted: '5,809.16 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/S4421f147cffe413c8716e9d02e826d19P.png',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c3yHQWJB',
    origin: 'imported',
    section: 'ai',
    category: 'ai',
    categoryLabel: 'منتجات AI',
    description: 'ساعة ذكية DAORKOW 2 في 1 (موديل 2026) تحتوي على سماعات أذن لاسلكية TWS مدمجة بصوت HiFi، أكثر من 100 وضع رياضي، ميزة NFC ومراقبة النوم ومكالمات لاسلكية، بسوار ستانلس ستيل مع سوار إضافي هدية، مضافة إلى قسم منتجات AI بسعر مخفض 5,809.16 DA بدلاً من 40,562.75 DA (توفير 34,753.59 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-60',
    title: 'نظارة ذكية Lenovo AI بكاميرا 8K (2400W) وصوت Hi-Fi وعدسات متغيرة اللون',
    priceDa: 1546.67,
    priceFormatted: '1,546.67 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/S19a02a5e07bf4af99471bd328163a044r.png',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c3mvwuXf',
    origin: 'imported',
    section: 'ai',
    category: 'ai',
    categoryLabel: 'منتجات AI',
    description: 'نظارة ذكية Lenovo بتقنية الذكاء الاصطناعي (AI Smart Glasses) بكاميرا 8K دقة 2400W، صوت Hi-Fi، عدسات متغيرة اللون حسب الإضاءة، منفذ بطاقة ذاكرة، تحكم باللمس ومساعد صوتي وترجمة فورية، مضافة إلى قسم منتجات AI بسعر مخفض 1,546.67 DA بدلاً من 2,227.55 DA (توفير 680.88 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-61',
    title: 'ساعة ذكية GUHUAVMI AI للمراقبة الصحية ECG+PPG ببطارية 650mAh',
    priceDa: 7197.77,
    priceFormatted: '7,197.77 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/Sa755113aa81442e7a7682fc1fd2745d5M.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c40a6KfX',
    origin: 'imported',
    section: 'ai',
    category: 'ai',
    categoryLabel: 'منتجات AI',
    description: 'ساعة ذكية صحية متطورة GUHUAVMI بميزة الفحص الذكي السريع (Health Glance لـ 7 مؤشرات)، مستشعر ECG+PPG، تتبع HRV والأكسجين SpO2 والحرارة والنوم، مكالمات بلوتوث وأوضاع رياضية متعددة ببطارية قوية 650mAh، مضافة إلى قسم منتجات AI بسعر مخفض 7,197.77 DA بدلاً من 8,933.33 DA (توفير 1,735.56 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-62',
    title: 'نظارة ركوب الدراجات الذكية AI Cycling Glasses (Sony IMX219 8MP · 1200P · ترجمة فورية)',
    priceDa: 17024,
    priceFormatted: '17,024 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/S3e562b7c04be4468a833103ca5ac1933n.png',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c3tjdVyN',
    origin: 'imported',
    section: 'ai',
    category: 'ai',
    categoryLabel: 'منتجات AI',
    description: 'نظارة ركوب الدراجات الرياضية الذكية بالذكاء الاصطناعي (AI Cycling Smart Glasses) بمستشعر Sony IMX219 بدقة 8MP وفيديو 1200P مع تثبيت ثنائي النواة Dual-core EIS، مزامنة WiFi ومشاركة فورية، ترجمة فورية، مساعد صوتي AI (Voice · ChatGPT) بتصميم خفيف مقاوم للطقس وبطارية طويلة الأمد، مضافة إلى قسم منتجات AI بسعر مخفض 17,024 DA بدلاً من 20,688.94 DA (توفير 3,664.94 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-63',
    title: 'نظارة رياضية ذكية GUHUAVMI AI بكاميرا 32MP وصوت 360° (مقاومة للماء IP65)',
    priceDa: 16662.87,
    priceFormatted: '16,662.87 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/Sbe9bbbc7db5848a3a91550f6aa70610aW.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c3r9y6a9',
    origin: 'imported',
    section: 'ai',
    category: 'ai',
    categoryLabel: 'منتجات AI',
    description: 'نظارة رياضية ذكية GUHUAVMI 2026 بالذكاء الاصطناعي مثالية لركوب الدراجات والتزلج والتسلق: تصوير فائق الدقة 32MP Ultra-HD مع تسجيل فيديو مانع للاهتزاز، صوت محيطي 360°، تفاعل صوتي مع ChatGPT وترجمة فورية، مقاومة للماء IP65 وشحن سريع خلال ساعتين، مضافة إلى قسم منتجات AI بسعر مخفض 16,662.87 DA بدلاً من 21,250.07 DA (توفير 4,587.20 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-64',
    title: 'نظارة ذكية AI بكاميرا 4K Ultra-HD (800W) وذاكرة 32GB وترجمة فورية',
    priceDa: 1028.29,
    priceFormatted: '1,028.29 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/Sc6491e2aa6f54a1e833f1136d1f42992N.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c4Mq77QZ',
    origin: 'imported',
    section: 'ai',
    category: 'ai',
    categoryLabel: 'منتجات AI',
    description: 'نظارة ذكية عصرية بتقنية الذكاء الاصطناعي (Smart Glasses 4K Ultra-HD) مزودة بكاميرا 800W Pixel HD للتصوير والفيديو، ذاكرة مدمجة 32GB، نقل لاسلكي WiFi، ترجمة فورية ومحادثة ذكية بالذكاء الاصطناعي وتعرّف على المحتوى ومكالمات بلوتوث، مضافة إلى قسم منتجات AI بسعر مخفض 1,028.29 DA بدلاً من 1,709.17 DA (توفير 680.88 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-65',
    title: 'ساعة عسكرية ذكية GUHUAVMI GPS بخرائط أوفلاين وبطارية 1200mAh (IPX8)',
    priceDa: 9718,
    priceFormatted: '9,718 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/Sa8d4780670e848a2b8135cb1aa7d46bbJ.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c3S2NWwV',
    origin: 'imported',
    section: 'ai',
    category: 'ai',
    categoryLabel: 'منتجات AI',
    description: 'ساعة عسكرية ذكية متينة GUHUAVMI بنظام GPS ثنائي النطاق وخرائط أوفلاين، بوصلة ومقياس ارتفاع وضغط جوي، كشاف LED مدمج، مقاومة احترافية للماء IPX8 للسباحة، أكثر من 170 وضع رياضي ومكالمات بلوتوث HD ومراقبة صحية على مدار الساعة، ببطارية عملاقة 1200mAh تدوم حتى 100 يوم استعداد، مضافة إلى قسم منتجات AI بسعر مخفض 9,718 DA بدلاً من 138,828.57 DA (توفير 129,110.57 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-66',
    title: 'جهاز تحليل الوجه والبشرة الاحترافي بالذكاء الاصطناعي Mecavie AI Facial Analyzer',
    priceDa: 72368.36,
    priceFormatted: '72,368.36 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/Sa63b8f62dc164f068c4d6856105ee6bdx.png',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c3Z2t9bL',
    origin: 'imported',
    section: 'ai',
    category: 'ai',
    categoryLabel: 'منتجات AI',
    description: 'جهاز احترافي متطور لتحليل الوجه والبشرة بالذكاء الاصطناعي من Mecavie مزود بشاشة لوحية ذكية وقلم فحص مجهري: يكشف عمر البشرة، المسام، البقع، تجانس اللون، الحماية من الشمس وتحليل فروة الرأس بدقة عالية لصالونات التجميل والعيادات، بضمان 3 سنوات وشهادات CE/RoHS، مضاف إلى قسم منتجات AI بسعر مخفض 72,368.36 DA بدلاً من 158,802.7 DA (توفير 86,434.34 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-67',
    title: 'ساعة ومكبر صوت مكتب ذكي TF26 Pro بشاشة لمس HD ومساعد AI صوتي',
    priceDa: 2882,
    priceFormatted: '2,882 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/S312ea154a1594830bf0452146cf51778d.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c3iJWY4D',
    origin: 'imported',
    section: 'ai',
    category: 'ai',
    categoryLabel: 'منتجات AI',
    description: 'منبه ومكبر صوت ذكي للمكتب TF26 Pro بشاشة لمس HD كبيرة وإطار إضاءة RGB ملونة: مساعد صوتي بالذكاء الاصطناعي، بلوتوث 5.4، عرض الطقس، تنبيه كل ساعة، تشغيل الموسيقى ومكالمات لاسلكية مع خلفيات قابلة للتخصيص، مضاف إلى قسم منتجات AI بسعر مخفض 2,882 DA بدلاً من 4,301.49 DA (توفير 1,419.49 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-68',
    title: 'كلب روبوت ذكي Oike AI بأوامر صوتية وحركات استعراضية مع بطاريتين',
    priceDa: 6026.72,
    priceFormatted: '6,026.72 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/S7dba35fc6d3945a584b1185b95307650F.png',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c2z7EcGv',
    origin: 'imported',
    section: 'ai',
    category: 'ai',
    categoryLabel: 'منتجات AI',
    description: 'كلب روبوت ذكي Oike Robot Dog يعمل بالأوامر الصوتية وجهاز التحكم عن بعد: حركات استعراضية، برمجة ذكية، موسيقى ورقص، إضاءة LED رائعة، ويأتي مع بطاريتين قابلتين للشحن (1+1)، مضاف إلى قسم منتجات AI بسعر مخفض 6,026.72 DA بدلاً من 14,271.37 DA (توفير 8,244.65 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-69',
    title: 'قاعدة تبريد عمودية وشاحن مزدوج ليد التحكم PS4 / Pro / Slim مع حامل أقراص',
    priceDa: 5190.22,
    priceFormatted: '5,190.22 DA',
    imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/S8389fe713e784938a9fbbd5208d07debM.jpg',
    affiliateUrl: 'https://s.click.aliexpress.com/e/_c4WYASiN',
    origin: 'imported',
    section: 'gaming-pc',
    category: 'electronics',
    categoryLabel: 'أجهزة ألعاب الفيديو والحواسيب',
    description: 'قاعدة تبريد عمودية متعددة الوظائف لجهاز PS4 وPS4 Slim وPS4 Pro مزودة بمروحة تبريد كبيرة عالية الكفاءة، وشاحن مزدوج لوحدتي تحكم بمؤشر شحن LED (أحمر/أخضر)، ومنافذ USB إضافية مع حماية من قصر الدائرة وتصميم مضاد للانزلاق وحامل جانبي لأقراص الألعاب، مضافة إلى قسم أجهزة ألعاب الفيديو والحواسيب بسعر مخفض 5,190.22 DA بدلاً من 14,679.06 DA (توفير 9,488.84 DA).',
    imageFit: 'contain',
  },
  {
    id: 'prod-70',
    title: 'جهاز ألعاب Sony PlayStation 4 Slim مع يد تحكم DualShock 4',
    priceDa: 26041.44,
    priceFormatted: '26,041.44 DA',
    secondaryPrice: 'US$190.33',
    imageUrl: 'https://f.nooncdn.com/p/pzsku/ZAC25C462E364A71AB1A6Z/45/_/1780466048/1f12e3b0-eaf5-4d25-897b-8b76b9c69580.jpg?width=800',
    affiliateUrl: 'https://s.noon.com/gLHIG6WrPH4',
    origin: 'imported',
    section: 'gaming-pc',
    category: 'electronics',
    categoryLabel: 'أجهزة ألعاب الفيديو والحواسيب',
    description: 'جهاز ألعاب الفيديو Sony PlayStation 4 Slim باللون الأسود مع ذراع تحكم لاسلكي DualShock 4 من متجر نون (Noon)، مضاف إلى قسم أجهزة ألعاب الفيديو والحواسيب بسعر 26,041.44 DA (يعادل US$190.33 / 699.00 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-71',
    title: 'جهاز ألعاب Sony PlayStation 4 Slim مع يدي تحكم DualShock 4 (أسود + تمويه)',
    priceDa: 27792.44,
    priceFormatted: '27,792.44 DA',
    secondaryPrice: 'US$203.13',
    imageUrl: 'https://f.nooncdn.com/p/pzsku/ZA9993E559B41E0690B49Z/45/_/1778747936/1061874c-f75b-4444-aafe-c0bc6ddc8e87.jpg?width=800',
    affiliateUrl: 'https://s.noon.com/iwALVjqRyao',
    origin: 'imported',
    section: 'gaming-pc',
    category: 'electronics',
    categoryLabel: 'أجهزة ألعاب الفيديو والحواسيب',
    description: 'جهاز ألعاب الفيديو Sony PlayStation 4 Slim باللون الأسود مع ذراعي تحكم لاسلكيين DualShock 4 (أسود كلاسيكي + تمويه عسكري أخضر) من متجر نون (Noon)، مضاف إلى قسم أجهزة ألعاب الفيديو والحواسيب بسعر 27,792.44 DA (يعادل US$203.13 / 746.00 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-72',
    title: 'جهاز ألعاب Sony PlayStation 5 Slim (نسخة الأقراص · 1TB) مع يد تحكم DualSense',
    priceDa: 96826.46,
    priceFormatted: '96,826.46 DA',
    secondaryPrice: 'US$707.69',
    imageUrl: 'https://f.nooncdn.com/p/pzsku/ZC16790565664993C16C6Z/45/_/1780467076/64f3c076-a87b-451e-8e59-6ac258f179cf.jpg?width=800',
    affiliateUrl: 'https://s.noon.com/HmrQrPSwhUU',
    origin: 'imported',
    section: 'gaming-pc',
    category: 'electronics',
    categoryLabel: 'أجهزة ألعاب الفيديو والحواسيب',
    description: 'جهاز ألعاب الفيديو Sony PlayStation 5 Slim نسخة الأقراص (1TB · 4K HDR) مع ذراع تحكم لاسلكي DualSense من متجر نون (Noon)، مضاف إلى قسم أجهزة ألعاب الفيديو والحواسيب بسعر 96,826.46 DA (يعادل US$707.69 / 2,599.00 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-73',
    title: 'جهاز ألعاب Sony PlayStation 5 (نسخة ديجيتال) مع يد تحكم DualSense — خصم 37%',
    priceDa: 76373.32,
    priceFormatted: '76,373.32 DA',
    secondaryPrice: 'US$558.20',
    imageUrl: 'https://f.nooncdn.com/p/pzsku/Z517B4C4B0C2096B6C47DZ/45/_/1780467128/4e2585c7-a48b-4019-b0d2-46f6e70e68a3.jpg?width=800',
    affiliateUrl: 'https://s.noon.com/z88txdhb-qE',
    origin: 'imported',
    section: 'gaming-pc',
    category: 'electronics',
    categoryLabel: 'أجهزة ألعاب الفيديو والحواسيب',
    description: 'جهاز ألعاب الفيديو Sony PlayStation 5 نسخة ديجيتال مع قاعدة التثبيت وذراع تحكم لاسلكي DualSense من متجر نون (Noon)، مضاف إلى قسم أجهزة ألعاب الفيديو والحواسيب بسعر مخفض 76,373.32 DA (خصم 37% بدلاً من 122,905.16 DA · توفير 46,531.84 DA / يعادل US$558.20 بدلاً من US$898.30 / 2,050.00 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-74',
    title: 'جهاز ألعاب Sony PlayStation 5 Slim (نسخة الأقراص) مع يد DualSense ولعبة God of War Ragnarök — خصم 10%',
    priceDa: 103942.22,
    priceFormatted: '103,942.22 DA',
    secondaryPrice: 'US$759.70',
    imageUrl: 'https://f.nooncdn.com/p/pzsku/ZBF82577B3C5F60653A19Z/45/_/1781503066/0ea257c7-3cc3-4fb1-b9db-204dfec1248c.jpg?width=800',
    affiliateUrl: 'https://s.noon.com/l6aoAei0r-k',
    origin: 'imported',
    section: 'gaming-pc',
    category: 'electronics',
    categoryLabel: 'أجهزة ألعاب الفيديو والحواسيب',
    description: 'حزمة جهاز ألعاب الفيديو Sony PlayStation 5 Slim نسخة الأقراص مع ذراع تحكم لاسلكي DualSense ولعبة God of War Ragnarök (النسخة العالمية) من متجر نون (Noon)، مضاف إلى قسم أجهزة ألعاب الفيديو والحواسيب بسعر مخفض 103,942.22 DA (خصم 10% بدلاً من 115,489.35 DA · توفير 11,547.13 DA / يعادل US$759.70 بدلاً من US$844.11 / 2,790.00 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-75',
    title: 'جهاز ألعاب Sony PlayStation 5 (نسخة ديجيتال · 825GB) حزمة Fortnite مع يد DualSense',
    priceDa: 91275.43,
    priceFormatted: '91,275.43 DA',
    secondaryPrice: 'US$667.12',
    imageUrl: 'https://f.nooncdn.com/p/pzsku/ZD642BCBFE063531C9CF5Z/45/_/1780466915/7e814dbf-4085-4694-879d-c8d39b46273d.jpg?width=800',
    affiliateUrl: 'https://s.noon.com/LRB3Jlj6t7k',
    origin: 'imported',
    section: 'gaming-pc',
    category: 'electronics',
    categoryLabel: 'أجهزة ألعاب الفيديو والحواسيب',
    description: 'حزمة جهاز ألعاب الفيديو Sony PlayStation 5 نسخة ديجيتال (سعة 825GB · 4K 120Hz HDR) إصدار Fortnite Flowering Chaos مع ذراع تحكم لاسلكي DualSense من متجر نون (Noon)، مضاف إلى قسم أجهزة ألعاب الفيديو والحواسيب بسعر 91,275.43 DA (يعادل US$667.12 / 2,450.00 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-76',
    title: 'جهاز ألعاب Sony PlayStation 5 Slim (نسخة الأقراص · 1TB) حزمة Marvel\'s Spider-Man 2 مع يد DualSense',
    priceDa: 108003.04,
    priceFormatted: '108,003.04 DA',
    secondaryPrice: 'US$789.38',
    imageUrl: 'https://f.nooncdn.com/p/pzsku/Z4C64DA09F9C07982D4D4Z/45/_/1780466843/9699455d-5ace-470e-879d-fdb2eebb6279.jpg?width=800',
    affiliateUrl: 'https://s.noon.com/BuUZKPkfHFQ',
    origin: 'imported',
    section: 'gaming-pc',
    category: 'electronics',
    categoryLabel: 'أجهزة ألعاب الفيديو والحواسيب',
    description: 'حزمة جهاز ألعاب الفيديو Sony PlayStation 5 Slim نسخة الأقراص (1TB · 8K / 4K 120Hz HDR) إصدار Marvel\'s Spider-Man 2 مع ذراع تحكم لاسلكي DualSense من متجر نون (Noon)، مضاف إلى قسم أجهزة ألعاب الفيديو والحواسيب بسعر 108,003.04 DA (يعادل US$789.38 / 2,899.00 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-77',
    title: 'جهاز ألعاب Sony PlayStation 5 (نسخة الأقراص القياسية) مع يد تحكم DualSense — خصم 41%',
    priceDa: 87140.09,
    priceFormatted: '87,140.09 DA',
    secondaryPrice: 'US$636.90',
    imageUrl: 'https://f.nooncdn.com/p/pzsku/Z9E4DE0E418A2F12A9CECZ/45/_/1780466862/a8af53f1-7342-4401-b3eb-39b002687f61.jpg?width=800',
    affiliateUrl: 'https://s.noon.com/GKyMTpUSNRQ',
    origin: 'imported',
    section: 'gaming-pc',
    category: 'electronics',
    categoryLabel: 'أجهزة ألعاب الفيديو والحواسيب',
    description: 'جهاز ألعاب الفيديو Sony PlayStation 5 نسخة الأقراص القياسية (Standard Disc Edition) مع قاعدة التثبيت وذراع تحكم لاسلكي DualSense من متجر نون (Noon)، مضاف إلى قسم أجهزة ألعاب الفيديو والحواسيب بسعر مخفض 87,140.09 DA (خصم 41% بدلاً من 148,983.85 DA · توفير 61,843.76 DA / يعادل US$636.90 بدلاً من US$1,088.90 / 2,339.00 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-78',
    title: 'حزمة Sony PlayStation 5 Slim (نسخة الأقراص) مع عجلة قيادة ودواسات Logitech G29 ويد DualSense',
    priceDa: 141532.79,
    priceFormatted: '141,532.79 DA',
    secondaryPrice: 'US$1,034.45',
    imageUrl: 'https://f.nooncdn.com/p/pzsku/Z3C8E357F310555E56FAFZ/45/_/1783678787/7a011fc8-ec8e-4846-b3ff-b77a3b51810f.jpg?width=800',
    affiliateUrl: 'https://s.noon.com/W1PQZZgu1_o',
    origin: 'imported',
    section: 'gaming-pc',
    category: 'electronics',
    categoryLabel: 'أجهزة ألعاب الفيديو والحواسيب',
    description: 'حزمة محاكاة السباقات المتكاملة: جهاز Sony PlayStation 5 Slim (نسخة الأقراص) مع ذراع تحكم لاسلكي DualSense وعجلة قيادة السباقات Logitech G29 Driving Force مع طقم الدواسات الثلاثي من متجر نون (Noon)، مضاف إلى قسم أجهزة ألعاب الفيديو والحواسيب بسعر 141,532.79 DA (يعادل US$1,034.45 / 3,799.00 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-79',
    title: 'جهاز ألعاب Sony PlayStation 4 Slim (أبيض جليدي) مع يد تحكم DualShock 4',
    priceDa: 26413.99,
    priceFormatted: '26,413.99 DA',
    secondaryPrice: 'US$193.06',
    imageUrl: 'https://f.nooncdn.com/p/pzsku/ZA233338523043F3E4DE4Z/45/_/1780466896/f936e32e-62f2-4938-9425-14d3a0cf60f8.jpg?width=800',
    affiliateUrl: 'https://s.noon.com/6J5hr2ToK9I',
    origin: 'imported',
    section: 'gaming-pc',
    category: 'electronics',
    categoryLabel: 'أجهزة ألعاب الفيديو والحواسيب',
    description: 'جهاز ألعاب الفيديو Sony PlayStation 4 Slim باللون الأبيض الجليدي (Glacier White) مع ذراع تحكم لاسلكي DualShock 4 متطابق من متجر نون (Noon)، مضاف إلى قسم أجهزة ألعاب الفيديو والحواسيب بسعر 26,413.99 DA (يعادل US$193.06 / 709.00 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-80',
    title: 'جهاز ألعاب Sony PlayStation 5 Slim (نسخة ديجيتال · 825GB) حزمة Fortnite — إصدار الشرق الأوسط',
    priceDa: 93138.19,
    priceFormatted: '93,138.19 DA',
    secondaryPrice: 'US$680.74',
    imageUrl: 'https://f.nooncdn.com/p/pzsku/Z7E4C4999865C72A34BD2Z/45/_/1780467243/15c0eb42-f2d1-444f-90c9-38a1f77f28bd.jpg?width=800',
    affiliateUrl: 'https://s.noon.com/EI3DmRedKGI',
    origin: 'imported',
    section: 'gaming-pc',
    category: 'electronics',
    categoryLabel: 'أجهزة ألعاب الفيديو والحواسيب',
    description: 'حزمة جهاز ألعاب الفيديو Sony PlayStation 5 Slim نسخة ديجيتال (سعة 825GB · 4K 120Hz HDR · إصدار الشرق الأوسط) مع محتوى Fortnite Flowering Chaos وذراع تحكم لاسلكي DualSense من متجر نون (Noon)، مضاف إلى قسم أجهزة ألعاب الفيديو والحواسيب بسعر 93,138.19 DA (يعادل US$680.74 / 2,500.00 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-81',
    title: 'حزمة Sony PlayStation 5 Pro مع يدي تحكم DualSense ولعبة Grand Theft Auto VI (GTA 6)',
    priceDa: 230945.45,
    priceFormatted: '230,945.45 DA',
    secondaryPrice: 'US$1,687.95',
    imageUrl: 'https://f.nooncdn.com/p/pzsku/Z6EFE04934AC46D6E7FC2Z/45/_/1794565153/c3412688-c529-441a-8299-fa0c8b8a94d3.jpg?width=800',
    affiliateUrl: 'https://s.noon.com/jRVnnwOTaMA',
    origin: 'imported',
    section: 'gaming-pc',
    category: 'electronics',
    categoryLabel: 'أجهزة ألعاب الفيديو والحواسيب',
    description: 'حزمة جهاز الألعاب الاحترافي Sony PlayStation 5 Pro مع ذراعي تحكم لاسلكيين DualSense ولعبة Grand Theft Auto VI (GTA 6) من متجر نون (Noon)، مضاف إلى قسم أجهزة ألعاب الفيديو والحواسيب بسعر 230,945.45 DA (يعادل US$1,687.95 / 6,199.00 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-82',
    title: 'حزمة Sony PlayStation 5 Slim مع يد تحكم DualSense ولعبة Grand Theft Auto VI (GTA 6)',
    priceDa: 105804.98,
    priceFormatted: '105,804.98 DA',
    secondaryPrice: 'US$773.32',
    imageUrl: 'https://f.nooncdn.com/p/pzsku/Z0AE3D9A42107F41C25C2Z/45/_/1795076988/25f94b40-5e20-44ea-8abb-61b8989be834.jpg?width=800',
    affiliateUrl: 'https://s.noon.com/Mim82muC-3E',
    origin: 'imported',
    section: 'gaming-pc',
    category: 'electronics',
    categoryLabel: 'أجهزة ألعاب الفيديو والحواسيب',
    description: 'حزمة جهاز ألعاب الفيديو Sony PlayStation 5 Slim مع ذراع تحكم لاسلكي DualSense ولعبة Grand Theft Auto VI (GTA 6) من متجر نون (Noon)، مضاف إلى قسم أجهزة ألعاب الفيديو والحواسيب بسعر 105,804.98 DA (يعادل US$773.32 / 2,840.00 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-83',
    title: 'جهاز ألعاب Sony PlayStation 5 Slim (نسخة الأقراص · SSD فائق السرعة)',
    priceDa: 89040.11,
    priceFormatted: '89,040.11 DA',
    secondaryPrice: 'US$650.78',
    imageUrl: 'https://f.nooncdn.com/p/pzsku/ZC509B440BECDC0CBDCF9Z/45/_/1792229016/d41082b7-5384-4b81-bf17-e3264c4f2533.jpg?width=800',
    affiliateUrl: 'https://s.noon.com/lGeREIhILrs',
    origin: 'imported',
    section: 'gaming-pc',
    category: 'electronics',
    categoryLabel: 'أجهزة ألعاب الفيديو والحواسيب',
    description: 'جهاز ألعاب الفيديو Sony PlayStation 5 Slim نسخة الأقراص (Disc Edition) بقرص SSD فائق السرعة وصوت ثلاثي الأبعاد 3D Audio ودعم ردود الفعل اللمسية والمحفزات التكيفية من متجر نون (Noon)، مضاف إلى قسم أجهزة ألعاب الفيديو والحواسيب بسعر 89,040.11 DA (يعادل US$650.78 / 2,390.00 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-84',
    title: 'جهاز ألعاب Sony PlayStation 5 (نسخة الأقراص القياسية) مع يد تحكم DualSense وقاعدة تثبيت',
    priceDa: 74510.55,
    priceFormatted: '74,510.55 DA',
    secondaryPrice: 'US$544.59',
    imageUrl: 'https://f.nooncdn.com/p/pzsku/Z0309AD23AC88C2C46ABBZ/45/_/1788948666/819734a2-7ba0-4722-b2a5-e38077d6f246.jpg?width=800',
    affiliateUrl: 'https://s.noon.com/IGIav-kbgqA',
    origin: 'imported',
    section: 'gaming-pc',
    category: 'electronics',
    categoryLabel: 'أجهزة ألعاب الفيديو والحواسيب',
    description: 'جهاز ألعاب الفيديو Sony PlayStation 5 نسخة الأقراص (Standard Disc Edition) مع قاعدة التثبيت وذراع تحكم لاسلكي DualSense من متجر نون (Noon)، مضاف إلى قسم أجهزة ألعاب الفيديو والحواسيب بسعر 74,510.55 DA (يعادل US$544.59 / 2,000.00 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-85',
    title: 'قارئ أقراص Sony PlayStation 5 Disc Drive الأصلي لأجهزة PS5 Slim الديجيتال — خصم 41%',
    priceDa: 26145.75,
    priceFormatted: '26,145.75 DA',
    secondaryPrice: 'US$191.10',
    imageUrl: 'https://f.nooncdn.com/p/pzsku/Z887C46DA81AD1D50ABA9Z/45/_/1792997361/e7f983c8-646c-45fe-812f-a02c53dc949a.jpg?width=800',
    affiliateUrl: 'https://s.noon.com/_Vq6B4K0JdI',
    origin: 'imported',
    section: 'gaming-pc',
    category: 'electronics',
    categoryLabel: 'أجهزة ألعاب الفيديو والحواسيب',
    description: 'قارئ الأقراص الأصلي Sony PlayStation Disc Drive (Ultra HD Blu-ray) المخصص لأجهزة PS5 Digital Edition (مجموعة موديل Slim و Pro) من متجر نون (Noon)، مضاف إلى قسم أجهزة ألعاب الفيديو والحواسيب بسعر مخفض 26,145.75 DA (خصم 41% بدلاً من 44,315.15 DA · توفير 18,169.40 DA / يعادل US$191.10 بدلاً من US$323.89 / 701.80 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-86',
    title: 'جهاز ألعاب Microsoft Xbox Series S (الأبيض الروبوتي) مع يد تحكم لاسلكية Xbox',
    priceDa: 67804.6,
    priceFormatted: '67,804.60 DA',
    secondaryPrice: 'US$495.58',
    imageUrl: 'https://f.nooncdn.com/p/pzsku/ZC1C6BDF0A83F3EA3B6AFZ/45/_/1779703885/4f81f361-6c1f-4190-9437-259c43093f8d.jpg?width=800',
    affiliateUrl: 'https://s.noon.com/eak52SBBxRs',
    origin: 'imported',
    section: 'gaming-pc',
    category: 'electronics',
    categoryLabel: 'أجهزة ألعاب الفيديو والحواسيب',
    description: 'جهاز ألعاب الفيديو Microsoft Xbox Series S باللون الأبيض (Robot White) نسخة الألعاب الرقمية عالية السرعة مع ذراع تحكم لاسلكي Xbox متطابق من متجر نون (Noon)، مضاف إلى قسم أجهزة ألعاب الفيديو والحواسيب بسعر 67,804.60 DA (يعادل US$495.58 / 1,820.00 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-87',
    title: 'جهاز ألعاب Microsoft Xbox Series S (سعة 512GB · ديجيتال) مع يد تحكم لاسلكية Xbox',
    priceDa: 68922.26,
    priceFormatted: '68,922.26 DA',
    secondaryPrice: 'US$503.74',
    imageUrl: 'https://f.nooncdn.com/p/pzsku/Z78396326EC73454A7270Z/45/_/1779704278/e759621b-3605-4c20-8b08-9cd8e62e3b42.jpg?width=800',
    affiliateUrl: 'https://s.noon.com/s6tgzp3sFYE',
    origin: 'imported',
    section: 'gaming-pc',
    category: 'electronics',
    categoryLabel: 'أجهزة ألعاب الفيديو والحواسيب',
    description: 'جهاز ألعاب الفيديو Microsoft Xbox Series S نسخة الألعاب الرقمية (سعة 512GB SSD · دقة 1440p حتى 120fps) مع ذراع تحكم لاسلكي Xbox من متجر نون الإمارات (Noon UAE)، مضاف إلى قسم أجهزة ألعاب الفيديو والحواسيب بسعر 68,922.26 DA (يعادل US$503.74 / 1,850.00 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-88',
    title: 'جهاز ألعاب Microsoft Xbox Series S مع يدي تحكم لاسلكيتين (أبيض + أسود كربوني)',
    priceDa: 77826.27,
    priceFormatted: '77,826.27 DA',
    secondaryPrice: 'US$568.82',
    imageUrl: 'https://f.nooncdn.com/p/pzsku/Z6292862405EB3C411D9AZ/45/_/1779714177/64a75e84-fd49-4ab2-8bca-5f8e3d9a1758.jpg?width=800',
    affiliateUrl: 'https://s.noon.com/1905a8zLXMA',
    origin: 'imported',
    section: 'gaming-pc',
    category: 'electronics',
    categoryLabel: 'أجهزة ألعاب الفيديو والحواسيب',
    description: 'جهاز ألعاب الفيديو Microsoft Xbox Series S باللون الأبيض (Robot White) نسخة الألعاب الرقمية مع ذراعي تحكم لاسلكيين Xbox أصليين (أبيض روبوتي + أسود كربوني) من متجر نون (Noon)، مضاف إلى قسم أجهزة ألعاب الفيديو والحواسيب بسعر 77,826.27 DA (يعادل US$568.82 / 2,089.00 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-89',
    title: 'جهاز ألعاب Microsoft Xbox Series S مع يدي تحكم لاسلكيتين (أبيض روبوتي)',
    priceDa: 76336.06,
    priceFormatted: '76,336.06 DA',
    secondaryPrice: 'US$557.93',
    imageUrl: 'https://f.nooncdn.com/p/pzsku/ZB4F6F0EFD0269E8310C9Z/45/_/1779708174/59222ff6-d4a3-4b07-9d20-7f698caba68a.jpg?width=800',
    affiliateUrl: 'https://s.noon.com/q49yhuNidnE',
    origin: 'imported',
    section: 'gaming-pc',
    category: 'electronics',
    categoryLabel: 'أجهزة ألعاب الفيديو والحواسيب',
    description: 'جهاز ألعاب الفيديو Microsoft Xbox Series S باللون الأبيض (Robot White) نسخة الألعاب الرقمية مع ذراعي تحكم لاسلكيين Xbox أصليين باللون الأبيض الروبوتي من متجر نون (Noon)، مضاف إلى قسم أجهزة ألعاب الفيديو والحواسيب بسعر 76,336.06 DA (يعادل US$557.93 / 2,049.00 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-90',
    title: 'جهاز ألعاب Microsoft Xbox Series S (إصدار 1TB أسود كربوني) مع يد تحكم لاسلكية',
    priceDa: 122905.15,
    priceFormatted: '122,905.15 DA',
    secondaryPrice: 'US$898.30',
    imageUrl: 'https://f.nooncdn.com/p/pzsku/ZB0AC1B07A5051F42DFC5Z/45/_/1779704760/5e9f178c-ce52-48cc-967a-0763a4829a8c.jpg?width=800',
    affiliateUrl: 'https://s.noon.com/yGSXJj4Vys4',
    origin: 'imported',
    section: 'gaming-pc',
    category: 'electronics',
    categoryLabel: 'أجهزة ألعاب الفيديو والحواسيب',
    description: 'جهاز ألعاب الفيديو Microsoft Xbox Series S (إصدار 1TB SSD · باللون الأسود الكربوني Carbon Black) مع ذراع تحكم لاسلكي Xbox متطابق من متجر نون (Noon)، مضاف إلى قسم أجهزة ألعاب الفيديو والحواسيب بسعر 122,905.15 DA (يعادل US$898.30 / 3,299.00 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-91',
    title: 'جهاز ألعاب Sony PlayStation 5 (نسخة الأقراص) مع يدي تحكم DualSense (أبيض + أزرق سماوي) — خصم 23%',
    priceDa: 82781.22,
    priceFormatted: '82,781.22 DA',
    secondaryPrice: 'US$605.04',
    imageUrl: 'https://f.nooncdn.com/p/pzsku/Z68D64EDB1B1F2A5B5B67Z/45/_/1780467140/a3deec5e-8642-4828-9453-0cf20d092dea.jpg?width=800',
    affiliateUrl: 'https://s.noon.com/Qe1eeCngBDs',
    origin: 'imported',
    section: 'gaming-pc',
    category: 'electronics',
    categoryLabel: 'أجهزة ألعاب الفيديو والحواسيب',
    description: 'جهاز ألعاب الفيديو Sony PlayStation 5 نسخة الأقراص القياسية (Standard Disc Edition) مع قاعدة التثبيت وذراعي تحكم لاسلكيين DualSense (أبيض كلاسيكي + أزرق ستارلايت) من متجر نون (Noon)، مضاف إلى قسم أجهزة ألعاب الفيديو والحواسيب بسعر مخفض 82,781.22 DA (خصم 23% بدلاً من 108,003.04 DA · توفير 25,221.82 DA / يعادل US$605.04 بدلاً من US$789.38 / 2,222.00 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-92',
    title: 'جهاز ألعاب Microsoft Xbox Series X (إصدار 2TB Galaxy Black الخاص) مع يد تحكم لاسلكية',
    priceDa: 152736.63,
    priceFormatted: '152,736.63 DA',
    secondaryPrice: 'US$1,116.41',
    imageUrl: 'https://f.nooncdn.com/p/pzsku/ZCCA29F4A891E25D69129Z/45/_/1773139332/4170ff3b-6bc2-4389-867e-f6fb6acdf346.jpg?width=800',
    affiliateUrl: 'https://s.noon.com/L2VOm0yY5ms',
    origin: 'imported',
    section: 'gaming-pc',
    category: 'electronics',
    categoryLabel: 'أجهزة ألعاب الفيديو والحواسيب',
    description: 'جهاز ألعاب الفيديو Microsoft Xbox Series X (الإصدار الخاص Galaxy Black بسعة 2TB SSD ومحرك أقراص Blu-ray 4K) مع ذراع تحكم لاسلكي Xbox متطابق بنقشة المجرة من متجر نون (Noon)، مضاف إلى قسم أجهزة ألعاب الفيديو والحواسيب بسعر 152,736.63 DA (يعادل US$1,116.41 / 4,100.00 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-93',
    title: 'جهاز ألعاب Microsoft Xbox Series X (سعة 1TB) مع يدي تحكم لاسلكيتين (أسود كربوني)',
    priceDa: 141588.68,
    priceFormatted: '141,588.68 DA',
    secondaryPrice: 'US$1,034.85',
    imageUrl: 'https://f.nooncdn.com/p/pzsku/Z629E1EFFA689ECBF7B84Z/45/_/1779704071/1bdb4247-e0e9-4458-925a-1884886c8d4c.jpg?width=800',
    affiliateUrl: 'https://s.noon.com/jb-dBq5mLss',
    origin: 'imported',
    section: 'gaming-pc',
    category: 'electronics',
    categoryLabel: 'أجهزة ألعاب الفيديو والحواسيب',
    description: 'حزمة جهاز ألعاب الفيديو Microsoft Xbox Series X (سعة 1TB SSD · محرك أقراص 4K Blu-ray · أداء حتى 120fps) مع ذراعي تحكم لاسلكيين Xbox أصليين باللون الأسود الكربوني (Carbon Black) من متجر نون (Noon)، مضاف إلى قسم أجهزة ألعاب الفيديو والحواسيب بسعر 141,588.68 DA (يعادل US$1,034.85 / 3,800.50 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-94',
    title: 'حزمة Microsoft Xbox Series X (1TB) مع يد تحكم لاسلكية ولعبة Call of Duty: Vanguard',
    priceDa: 148983.85,
    priceFormatted: '148,983.85 DA',
    secondaryPrice: 'US$1,088.90',
    imageUrl: 'https://f.nooncdn.com/p/pzsku/Z8681F541AC4B79FE20ACZ/45/_/1779704629/b8e4107b-ad25-491d-a273-fa868cbd61ba.jpg?width=800',
    affiliateUrl: 'https://s.noon.com/WcD8rHX8Qi8',
    origin: 'imported',
    section: 'gaming-pc',
    category: 'electronics',
    categoryLabel: 'أجهزة ألعاب الفيديو والحواسيب',
    description: 'حزمة جهاز ألعاب الفيديو Microsoft Xbox Series X (سعة 1TB SSD · محرك أقراص 4K Blu-ray) مع ذراع تحكم لاسلكي Xbox باللون الأسود الكربوني ولعبة Call of Duty: Vanguard (النسخة المعرّبة) من متجر نون (Noon)، مضاف إلى قسم أجهزة ألعاب الفيديو والحواسيب بسعر 148,983.85 DA (يعادل US$1,088.90 / 3,999.00 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-95',
    title: 'جهاز ألعاب Microsoft Xbox Series X (1TB) مع يدي تحكم (أسود كربوني + Forza Horizon 5 إصدار محدود)',
    priceDa: 130383.46,
    priceFormatted: '130,383.46 DA',
    secondaryPrice: 'US$953.03',
    imageUrl: 'https://f.nooncdn.com/p/pzsku/Z755944D7044B2401A2D0Z/45/_/1779704952/88443a38-7e6b-41ca-bf59-60d7f1540402.jpg?width=800',
    affiliateUrl: 'https://s.noon.com/OA3qx4f4FL8',
    origin: 'imported',
    section: 'gaming-pc',
    category: 'electronics',
    categoryLabel: 'أجهزة ألعاب الفيديو والحواسيب',
    description: 'حزمة جهاز ألعاب الفيديو Microsoft Xbox Series X (سعة 1TB SSD · محرك أقراص 4K Blu-ray) مع ذراعي تحكم لاسلكيين Xbox أصليين (أسود كربوني Carbon Black + الإصدار المحدود Forza Horizon 5 Limited Edition الشفاف الأصفر والملون) من متجر نون (Noon)، مضاف إلى قسم أجهزة ألعاب الفيديو والحواسيب بسعر 130,383.46 DA (يعادل US$953.03 / 3,500.00 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-96',
    title: 'جهاز ألعاب فيديو من نون (Noon) — خصم 15%',
    priceDa: 37117.43,
    priceFormatted: '37,117.43 DA',
    secondaryPrice: 'US$271.29',
    imageUrl: 'https://f.nooncdn.com/p/pzsku/Z83C27FB2CDD5203FEF05Z/45/_/1791447263/63ee1a08-364f-4335-abc1-7c72dca363d9.jpg?width=800',
    affiliateUrl: 'https://s.noon.com/UO2b-iNx7nM',
    origin: 'imported',
    section: 'gaming-pc',
    category: 'electronics',
    categoryLabel: 'أجهزة ألعاب الفيديو والحواسيب',
    description: 'جهاز ألعاب فيديو من متجر نون (Noon)، مضاف إلى قسم أجهزة ألعاب الفيديو والحواسيب بسعر مخفض 37,117.43 DA (خصم 15% بدلاً من 43,667.65 DA · توفير 6,550.22 DA / يعادل US$271.29 بدلاً من US$319.16 / 996.30 AED بدلاً من 1,172.12 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-97',
    title: 'منتج ألعاب من نون (Noon) — خصم 63%',
    priceDa: 2049.04,
    priceFormatted: '2,049.04 DA',
    secondaryPrice: 'US$14.98',
    imageUrl: 'https://f.nooncdn.com/p/pzsku/ZEAAF670682749AA8BF56Z/45/_/1773833275/e7fc9260-57da-4bdc-a29c-e865dc947153.jpg?width=800',
    affiliateUrl: 'https://s.noon.com/Pt1NVFPrhFc',
    origin: 'imported',
    section: 'play-games',
    category: 'electronics',
    categoryLabel: 'ألعاب PS4',
    description: 'منتج مخصص لشريط ألعاب PS4 في قسم الألعاب من متجر نون (Noon) بسعر مخفض 2,049.04 DA (خصم 63% بدلاً من 5,550.96 DA · توفير 3,501.92 DA / يعادل US$14.98 بدلاً من US$40.57 / 55.00 AED بدلاً من 149.00 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-98',
    title: 'منتج ألعاب من نون (Noon) — خصم 58%',
    priceDa: 2961.42,
    priceFormatted: '2,961.42 DA',
    secondaryPrice: 'US$21.64',
    imageUrl: 'https://f.nooncdn.com/p/pzsku/Z3C94C1844F6C0149B64BZ/45/_/1777375881/2ca8074c-5c43-4dc6-9b70-41f4d5f53bd3.jpg?width=800',
    affiliateUrl: 'https://s.noon.com/IX_5Ud1vjZs',
    origin: 'imported',
    section: 'play-games',
    category: 'electronics',
    categoryLabel: 'ألعاب PS4',
    description: 'منتج مخصص لشريط ألعاب PS4 في قسم الألعاب من متجر نون (Noon) بسعر مخفض 2,961.42 DA (خصم 58% بدلاً من 7,190.27 DA · توفير 4,228.85 DA / يعادل US$21.64 بدلاً من US$52.55 / 79.49 AED بدلاً من 193.00 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-99',
    title: 'منتج ألعاب من نون (Noon)',
    priceDa: 10953.05,
    priceFormatted: '10,953.05 DA',
    secondaryPrice: 'US$80.05',
    imageUrl: 'https://f.nooncdn.com/p/pzsku/ZE6109C1425062BA046E3Z/45/_/1794386599/b56b65ad-31cc-46bf-81f9-bb207817924d.jpg?width=800',
    affiliateUrl: 'https://s.noon.com/wpVHjl4g2No',
    origin: 'imported',
    section: 'play-games-ps5',
    category: 'electronics',
    categoryLabel: 'ألعاب PS5',
    description: 'منتج مخصص لشريط ألعاب PS5 في قسم الألعاب من متجر نون (Noon) بسعر 10,953.05 DA (يعادل US$80.05 / 294.00 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-100',
    title: 'منتج ألعاب من نون (Noon) — خصم 8%',
    priceDa: 6866.15,
    priceFormatted: '6,866.15 DA',
    secondaryPrice: 'US$50.18',
    imageUrl: 'https://f.nooncdn.com/p/pzsku/Z61C708F17D632C559D47Z/45/_/1787183118/fe8e8730-761c-48e4-9947-49ee6f3762ff.jpg?width=800',
    affiliateUrl: 'https://s.noon.com/qxPbTM2Wruo',
    origin: 'imported',
    section: 'play-games-ps5',
    category: 'electronics',
    categoryLabel: 'ألعاب PS5',
    description: 'منتج مخصص لشريط ألعاب PS5 في قسم الألعاب من متجر نون (Noon) بسعر مخفض 6,866.15 DA (خصم 8% بدلاً من 7,469.31 DA · توفير 603.16 DA / يعادل US$50.18 بدلاً من US$54.59 / 184.30 AED بدلاً من 200.49 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-101',
    title: 'منتج ألعاب من نون (Noon) — خصم 64%',
    priceDa: 3725.53,
    priceFormatted: '3,725.53 DA',
    secondaryPrice: 'US$27.23',
    imageUrl: '/assets/aistudio/17953700156886937337842040953980_37fb7716.jpg',
    affiliateUrl: 'https://s.noon.com/0tkBr6-5004',
    origin: 'imported',
    section: 'play-games-ps5',
    category: 'electronics',
    categoryLabel: 'ألعاب PS5',
    description: 'منتج مخصص لشريط ألعاب PS5 (God of War Ragnarök) في قسم الألعاب من متجر نون (Noon) بسعر مخفض 3,725.53 DA (خصم 64% بدلاً من 10,394.22 DA · توفير 6,668.69 DA / يعادل US$27.23 بدلاً من US$75.97 / 100.00 AED بدلاً من 279.00 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-102',
    title: 'منتج ألعاب من نون (Noon) — خصم 7%',
    priceDa: 5141.23,
    priceFormatted: '5,141.23 DA',
    secondaryPrice: 'US$37.58',
    imageUrl: '/assets/aistudio/17953704374788162186351183287862_696deeda.jpg',
    affiliateUrl: 'https://s.noon.com/IOE7_gCPurA',
    origin: 'imported',
    section: 'play-games-ps5',
    category: 'electronics',
    categoryLabel: 'ألعاب PS5',
    description: 'منتج مخصص لشريط ألعاب PS5 (Split Fiction) من استوديو Hazelight / EA Originals في قسم الألعاب من متجر نون (Noon) بسعر مخفض 5,141.23 DA (خصم 7% بدلاً من 5,551.04 DA · توفير 409.81 DA / يعادل US$37.58 بدلاً من US$40.57 / 138.00 AED بدلاً من 149.00 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-103',
    title: 'منتج ألعاب من نون (Noon) — خصم 49%',
    priceDa: 5288.39,
    priceFormatted: '5,288.39 DA',
    secondaryPrice: 'US$38.65',
    imageUrl: '/assets/aistudio/17953734556405298085342328337060_2e8fd276.jpg',
    affiliateUrl: 'https://s.noon.com/DKGVwEY3Zso',
    origin: 'imported',
    section: 'play-games-ps5',
    category: 'electronics',
    categoryLabel: 'ألعاب PS5',
    description: "منتج مخصص لشريط ألعاب PS5 (Marvel's Spider-Man 2) من استوديو Insomniac Games في قسم الألعاب من متجر نون (Noon) بسعر مخفض 5,288.39 DA (خصم 49% بدلاً من 10,394.22 DA · توفير 5,105.83 DA / يعادل US$38.65 بدلاً من US$75.97 / 141.95 AED بدلاً من 279.00 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.",
    imageFit: 'contain',
  },
  {
    id: 'prod-104',
    title: 'منتج ألعاب من نون (Noon) — خصم 5%',
    priceDa: 7376.55,
    priceFormatted: '7,376.55 DA',
    secondaryPrice: 'US$53.91',
    imageUrl: '/assets/aistudio/17953743988422621913351267776420_02ae9d92.jpg',
    affiliateUrl: 'https://s.noon.com/i6vc73od5jc',
    origin: 'imported',
    section: 'play-games-ps5',
    category: 'electronics',
    categoryLabel: 'ألعاب PS5',
    description: 'منتج مخصص لشريط ألعاب PS5 (Black Myth: Wukong — يتضمن ترقية Deluxe Edition) من استوديو Game Science في قسم الألعاب من متجر نون (Noon) بسعر مخفض 7,376.55 DA (خصم 5% بدلاً من 7,786.36 DA · توفير 409.81 DA / يعادل US$53.91 بدلاً من US$56.91 / 198.00 AED بدلاً من 209.00 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-105',
    title: 'منتج ألعاب من نون (Noon)',
    priceDa: 3330.25,
    priceFormatted: '3,330.25 DA',
    secondaryPrice: 'US$24.34',
    imageUrl: '/assets/aistudio/1795374721398807696073013698212_f64f0c88.jpg',
    affiliateUrl: 'https://s.noon.com/MFEIavfNEW0',
    origin: 'imported',
    section: 'play-games-ps5',
    category: 'electronics',
    categoryLabel: 'ألعاب PS5',
    description: 'منتج مخصص لشريط ألعاب PS5 (Resident Evil 4) من شركة Capcom في قسم الألعاب من متجر نون (Noon) بسعر 3,330.25 DA (يعادل US$24.34 / 89.39 AED شامل الضريبة) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-106',
    title: 'منتج ألعاب من نون (Noon) — خصم 13%',
    priceDa: 8009.89,
    priceFormatted: '8,009.89 DA',
    secondaryPrice: 'US$58.54',
    imageUrl: '/assets/aistudio/17953749578988854807281263073432_41e6d35f.jpg',
    affiliateUrl: 'https://s.noon.com/MoLf_M5mKYI',
    origin: 'imported',
    section: 'play-games-ps5',
    category: 'electronics',
    categoryLabel: 'ألعاب PS5',
    description: 'منتج مخصص لشريط ألعاب PS5 (شبح يوتيه · Ghost of Yōtei) من استوديو Sucker Punch Productions في قسم الألعاب من متجر نون (Noon) بسعر مخفض 8,009.89 DA (خصم 13% بدلاً من 9,276.57 DA · توفير 1,266.68 DA / يعادل US$58.54 بدلاً من US$67.80 / 215.00 AED بدلاً من 249.00 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-107',
    title: 'منتج ألعاب من نون (Noon) — خصم 33%',
    priceDa: 5923.59,
    priceFormatted: '5,923.59 DA',
    secondaryPrice: 'US$43.29',
    imageUrl: '/assets/aistudio/1795375144763731702835728932806_27b8c6a6.jpg',
    affiliateUrl: 'https://s.noon.com/HVBtMxCnyIE',
    origin: 'imported',
    section: 'play-games-ps5',
    category: 'electronics',
    categoryLabel: 'ألعاب PS5',
    description: 'منتج مخصص لشريط ألعاب PS5 (Elden Ring) من تطوير FromSoftware ونشر Bandai Namco Entertainment في قسم الألعاب من متجر نون (Noon) بسعر مخفض 5,923.59 DA (خصم 33% بدلاً من 8,904.02 DA · توفير 2,980.43 DA / يعادل US$43.29 بدلاً من US$65.08 / 159.00 AED بدلاً من 239.00 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-108',
    title: 'منتج ألعاب من نون (Noon)',
    priceDa: 4731.42,
    priceFormatted: '4,731.42 DA',
    secondaryPrice: 'US$34.58',
    imageUrl: '/assets/aistudio/1795375368964819549821319470829_8a7a4089.jpg',
    affiliateUrl: 'https://s.noon.com/r0LTGScvK6Q',
    origin: 'imported',
    section: 'play-games-ps5',
    category: 'electronics',
    categoryLabel: 'ألعاب PS5',
    description: 'منتج مخصص لشريط ألعاب PS5 (Minecraft + 3500 Tokens) من استوديو Mojang Studios في قسم الألعاب من متجر نون (Noon) بسعر 4,731.42 DA (يعادل US$34.58 / 127.00 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-109',
    title: 'منتج ألعاب من نون (Noon) — خصم 10%',
    priceDa: 4992.21,
    priceFormatted: '4,992.21 DA',
    secondaryPrice: 'US$36.49',
    imageUrl: '/assets/aistudio/17953756228746025563754317076883_dcc9f52a.jpg',
    affiliateUrl: 'https://s.noon.com/qpVmOrnl_vI',
    origin: 'imported',
    section: 'play-games-ps5',
    category: 'electronics',
    categoryLabel: 'ألعاب PS5',
    description: "منتج مخصص لشريط ألعاب PS5 (Ghost of Tsushima Director's Cut · شبح تسوشيما) من استوديو Sucker Punch و PlayStation Studios في قسم الألعاب من متجر نون (Noon) بسعر مخفض 4,992.21 DA (خصم 10% بدلاً من 5,588.30 DA · توفير 596.09 DA / يعادل US$36.49 بدلاً من US$40.84 / 134.00 AED بدلاً من 150.00 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.",
    imageFit: 'contain',
  },
  {
    id: 'prod-110',
    title: 'منتج ألعاب من نون (Noon) — خصم 7%',
    priceDa: 3781.04,
    priceFormatted: '3,781.04 DA',
    secondaryPrice: 'US$27.64',
    imageUrl: '/assets/aistudio/17953765608991033939660439316053_4ac40861.jpg',
    affiliateUrl: 'https://s.noon.com/9y2pV-0dO-8',
    origin: 'imported',
    section: 'play-games-ps5',
    category: 'electronics',
    categoryLabel: 'ألعاب PS5',
    description: 'منتج مخصص لشريط ألعاب PS5 (Horizon Forbidden West · هورايزن: الغرب المحظور) من استوديو Guerrilla و PlayStation Studios في قسم الألعاب من متجر نون (Noon) بسعر مخفض 3,781.04 DA (خصم 7% بدلاً من 4,098.08 DA · توفير 317.04 DA / يعادل US$27.64 بدلاً من US$29.95 / 101.49 AED بدلاً من 110.00 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-111',
    title: 'منتج ألعاب من نون (Noon) — خصم 68%',
    priceDa: 3278.47,
    priceFormatted: '3,278.47 DA',
    secondaryPrice: 'US$23.96',
    imageUrl: '/assets/aistudio/17953766932437588030555491381370_e17ee13f.jpg',
    affiliateUrl: 'https://s.noon.com/AKiA8G569Ac',
    origin: 'imported',
    section: 'play-games-ps5',
    category: 'electronics',
    categoryLabel: 'ألعاب PS5',
    description: 'منتج مخصص لشريط ألعاب PS5 (Call of Duty: Black Ops 7 · كول أوف ديوتي: بلاك أوبس 7) من استوديو Treyarch ونشر Activision في قسم الألعاب من متجر نون (Noon) بسعر مخفض 3,278.47 DA (خصم 68% بدلاً من 10,394.23 DA · توفير 7,115.76 DA / يعادل US$23.96 بدلاً من US$75.97 / 88.00 AED بدلاً من 279.00 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-112',
    title: 'منتج ألعاب من نون (Noon) — خصم 28%',
    priceDa: 7972.63,
    priceFormatted: '7,972.63 DA',
    secondaryPrice: 'US$58.27',
    imageUrl: '/assets/aistudio/17953768510355129439999938730168_cbe921d7.jpg',
    affiliateUrl: 'https://s.noon.com/lzAI_EUOTMg',
    origin: 'imported',
    section: 'play-games-ps5',
    category: 'electronics',
    categoryLabel: 'ألعاب PS5',
    description: 'منتج مخصص لشريط ألعاب PS5 (EA SPORTS FC 27 · فيفا 27) من شركة Electronic Arts في قسم الألعاب من متجر نون (Noon) بسعر مخفض 7,972.63 DA (خصم 28% بدلاً من 11,139.33 DA · توفير 3,166.70 DA / يعادل US$58.27 بدلاً من US$81.42 / 214.00 AED بدلاً من 299.00 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-113',
    title: 'منتج ألعاب من نون (Noon)',
    priceDa: 3315.72,
    priceFormatted: '3,315.72 DA',
    secondaryPrice: 'US$24.23',
    imageUrl: '/assets/aistudio/17953770013928007558823002669305_220bb66a.jpg',
    affiliateUrl: 'https://s.noon.com/GvyWGF3kAHQ',
    origin: 'imported',
    section: 'play-games-ps5',
    category: 'electronics',
    categoryLabel: 'ألعاب PS5',
    description: 'منتج مخصص لشريط ألعاب PS5 (WWE 2K23 · مصارعة المحترفين) من شركة 2K في قسم الألعاب من متجر نون (Noon) بسعر 3,315.72 DA (يعادل US$24.23 / 89.00 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-114',
    title: 'منتج ألعاب من نون (Noon) — خصم 10%',
    priceDa: 8158.91,
    priceFormatted: '8,158.91 DA',
    secondaryPrice: 'US$59.63',
    imageUrl: '/assets/aistudio/17953771999338094231159376584067_ceda79fb.jpg',
    affiliateUrl: 'https://s.noon.com/H1Lm3-Ccupc',
    origin: 'imported',
    section: 'play-games-ps5',
    category: 'electronics',
    categoryLabel: 'ألعاب PS5',
    description: 'منتج مخصص لشريط ألعاب PS5 (Onimusha: Way of the Sword · أونيموشا: طريق السيف) من شركة Capcom في قسم الألعاب من متجر نون (Noon) بسعر مخفض 8,158.91 DA (خصم 10% بدلاً من 9,127.55 DA · توفير 968.64 DA / يعادل US$59.63 بدلاً من US$66.71 / 219.00 AED بدلاً من 245.00 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-115',
    title: 'منتج ألعاب من نون (Noon) — خصم 79%',
    priceDa: 2049.04,
    priceFormatted: '2,049.04 DA',
    secondaryPrice: 'US$14.98',
    imageUrl: '/assets/aistudio/17954768328615124927625512998069_f6889f31.jpg',
    affiliateUrl: 'https://s.noon.com/Ejv8O-t_BPw',
    origin: 'imported',
    section: 'play-games',
    category: 'electronics',
    categoryLabel: 'ألعاب PS4',
    description: 'منتج مخصص لشريط ألعاب PS4 (God of War · غود أوف وور) من استوديو Santa Monica Studio و PlayStation في قسم الألعاب من متجر نون (Noon) بسعر مخفض 2,049.04 DA (خصم 79% بدلاً من 10,021.68 DA · توفير 7,972.64 DA / يعادل US$14.98 بدلاً من US$73.25 / 55.00 AED بدلاً من 269.00 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-116',
    title: 'منتج ألعاب من نون (Noon) — خصم 72%',
    priceDa: 2794.15,
    priceFormatted: '2,794.15 DA',
    secondaryPrice: 'US$20.42',
    imageUrl: '/assets/aistudio/17954770935023635606274981084555_464dc787.jpg',
    affiliateUrl: 'https://s.noon.com/LbyP_prStKs',
    origin: 'imported',
    section: 'play-games',
    category: 'electronics',
    categoryLabel: 'ألعاب PS4',
    description: 'منتج مخصص لشريط ألعاب PS4 (Rise of the Tomb Raider: 20 Year Celebration · رايز أوف ذا تومب رايدر) من استوديو Crystal Dynamics و Square Enix في قسم الألعاب من متجر نون (Noon) بسعر مخفض 2,794.15 DA (خصم 72% بدلاً من 10,021.68 DA · توفير 7,227.53 DA / يعادل US$20.42 بدلاً من US$73.25 / 75.00 AED بدلاً من 269.00 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
  {
    id: 'prod-117',
    title: 'منتج ألعاب من نون (Noon) — خصم 64%',
    priceDa: 3537.39,
    priceFormatted: '3,537.39 DA',
    secondaryPrice: 'US$25.85',
    imageUrl: '/assets/aistudio/17954774733475418118622663708709_30a3e82a.jpg',
    affiliateUrl: 'https://s.noon.com/fv_7V_ZQ_eA',
    origin: 'imported',
    section: 'play-games',
    category: 'electronics',
    categoryLabel: 'ألعاب PS4',
    description: 'منتج مخصص لشريط ألعاب PS4 (The Last of Us Part II · ذا لاست أوف أس الجزء الثاني) من استوديو Naughty Dog و PlayStation في قسم الألعاب من متجر نون (Noon) بسعر مخفض 3,537.39 DA (خصم 64% بدلاً من 10,021.68 DA · توفير 6,484.29 DA / يعادل US$25.85 بدلاً من US$73.25 / 94.95 AED بدلاً من 269.00 AED) ويتحوّل السعر تلقائياً عند تغيير لغة أو عملة المتجر.',
    imageFit: 'contain',
  },
];

export const INITIAL_PRODUCTS: Product[] = RAW_INITIAL_PRODUCTS.map((item) => ({
  ...item,
  imageUrl: resolveLocalAssetUrl(item.imageUrl),
}));

export function formatDaPrice(price: number): string {
  if (!price || price <= 0) return 'بانتظار تحديد السعر';
  return `${new Intl.NumberFormat('en-US').format(Math.round(price))} DA`;
}

export function normalizeImageUrl(url: string): string {
  const trimmed = url.trim();
  if (trimmed.startsWith('//')) {
    return `https:${trimmed}`;
  }
  return trimmed;
}

export function generateStorefrontHtml(products: Product[]): string {
  const validProducts = products.filter((p) => Boolean(p.imageUrl && p.imageUrl.trim()));
  const safeJson = JSON.stringify(validProducts).replace(/</g, '\\u003c');
  const safeLocalDepts = JSON.stringify(LOCAL_DEPARTMENTS).replace(/</g, '\\u003c');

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
  <title>OmniMarket Global — السوق الشامل للمنتجات المحلية والمستوردة</title>
  <meta name="description" content="سوق متكامل يجمع أفضل المنتجات المحلية الجزائرية والمستوردة العالمية في مكان واحد بأسعار واضحة بالدينار الجزائري." />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@600;700;800&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    :root {
      --bg:#f8f8f7; --surface:#ffffff; --muted-bg:#f4f4f2; --border:#e5e5e3;
      --ink:#18181b; --muted:#52525b; --subtle:#71717a;
      --accent:#ff9900; --accent-hover:#f59e0b; --price:#c2410c; --local:#047857;
    }
    * { box-sizing:border-box; }
    html { scroll-behavior:smooth; }
    body { margin:0; background:var(--bg); color:var(--ink); font-family:"IBM Plex Sans Arabic",Arial,sans-serif; line-height:1.6; }
    h1,h2,h3 { font-family:"Cairo",Arial,sans-serif; margin:0; }
    a { color:inherit; text-decoration:none; }
    button,input,select,textarea { font:inherit; }
    .container { max-width:1200px; margin:0 auto; padding:0 16px; }
    .topbar { position:sticky; top:0; z-index:30; height:64px; background:rgba(255,255,255,0.96); backdrop-filter:blur(6px); border-bottom:1px solid var(--border); }
    .topbar-inner { display:flex; align-items:center; justify-content:space-between; gap:20px; height:100%; }
    .brand { font-family:"Cairo",sans-serif; font-size:20px; font-weight:800; white-space:nowrap; }
    .nav { display:flex; align-items:center; gap:20px; font-size:14px; font-weight:500; color:var(--muted); }
    .nav a:hover { color:var(--ink); text-decoration:underline; text-decoration-color:var(--accent); text-underline-offset:8px; }
    @media (max-width:768px) { .nav { display:none; } }
    .fav-btn { display:inline-flex; align-items:center; gap:8px; min-height:40px; border:0; border-radius:8px; background:var(--ink); color:#fff; padding:8px 16px; font-size:13px; font-weight:700; cursor:pointer; white-space:nowrap; }
    .fav-btn span.count { color:var(--accent); }
    .hero { background:var(--surface); border-bottom:1px solid var(--border); padding:44px 0; }
    .hero-meta { display:flex; flex-wrap:wrap; gap:8px; font-size:13px; color:var(--subtle); margin-bottom:12px; }
    .hero h1 { font-size:clamp(26px,4vw,42px); font-weight:800; line-height:1.25; max-width:720px; }
    .hero p { margin:14px 0 0; max-width:650px; color:var(--muted); font-size:16px; }
    .hero-actions { display:flex; flex-wrap:wrap; gap:12px; margin-top:24px; }
    .btn-primary { display:inline-flex; align-items:center; justify-content:center; gap:8px; min-height:42px; border:0; border-radius:8px; background:var(--accent); color:var(--ink); padding:0 20px; font-size:14px; font-weight:700; cursor:pointer; }
    .btn-primary:hover { background:var(--accent-hover); }
    .btn-secondary { display:inline-flex; align-items:center; justify-content:center; gap:8px; min-height:42px; border:1px solid #d4d4d8; border-radius:8px; background:var(--surface); color:var(--ink); padding:0 18px; font-size:14px; font-weight:600; cursor:pointer; }
    .btn-secondary:hover { background:var(--muted-bg); }
    .btn-dark { display:inline-flex; align-items:center; justify-content:center; gap:8px; min-height:40px; border:0; border-radius:8px; background:var(--ink); color:#fff; padding:0 18px; font-size:13px; font-weight:700; cursor:pointer; }
    .dir-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(290px,1fr)); gap:16px; margin-top:24px; }
    .dir-card { background:var(--surface); border:1px solid var(--border); border-radius:12px; padding:18px; }
    .dir-head { display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid #f0f0ee; padding-bottom:10px; margin-bottom:12px; }
    .dir-links { display:grid; grid-template-columns:repeat(auto-fit,minmax(150px,1fr)); gap:8px; }
    .dir-link { display:flex; align-items:center; justify-content:space-between; border:1px solid var(--border); border-radius:8px; padding:9px 12px; font-size:12px; font-weight:600; }
    .dir-link:hover { border-color:var(--accent); background:#fafafa; }
    .toolbar { margin-top:24px; background:var(--surface); border:1px solid var(--border); border-radius:12px; padding:14px; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px; }
    .tabs { display:flex; flex-wrap:wrap; gap:4px; background:var(--muted-bg); padding:4px; border-radius:8px; }
    .tab-btn { border:0; background:transparent; border-radius:6px; padding:7px 14px; font-size:13px; font-weight:600; color:var(--muted); cursor:pointer; }
    .tab-btn.active { background:var(--surface); color:var(--ink); box-shadow:0 1px 2px rgba(0,0,0,0.06); }
    .controls { display:flex; flex-wrap:wrap; gap:8px; align-items:center; }
    .input, .select { height:38px; border:1px solid var(--border); border-radius:8px; background:#fafafa; padding:0 12px; font-size:13px; color:var(--ink); }
    .division { margin-top:30px; padding:26px 0; border-top:1px solid var(--border); }
    .division-banner { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px; background:var(--surface); border:1px solid var(--border); border-radius:12px; padding:16px 20px; margin-bottom:24px; }
    .division-banner.local { border-color:#a7f3d0; }
    .section-block { margin-bottom:34px; }
    .section-head { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px; border-bottom:1px solid var(--border); padding-bottom:10px; margin-bottom:18px; }
    .section-head h3 { font-size:20px; font-weight:800; }
    .section-sub { font-size:13px; color:var(--subtle); margin-top:2px; }
    .product-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(240px,1fr)); gap:20px; }
    .strip-wrap { display:flex; flex-direction:row; gap:18px; overflow-x:auto; padding-bottom:12px; scroll-snap-type:x mandatory; }
    .strip-wrap .card { width:260px; flex-shrink:0; scroll-snap-align:start; }
    .card { display:flex; flex-direction:column; background:var(--surface); border:1px solid var(--border); border-radius:12px; overflow:hidden; transition:transform 0.2s,box-shadow 0.2s; }
    .card:hover { transform:translateY(-2px); box-shadow:0 8px 20px rgba(0,0,0,0.06); }
    .card-media { position:relative; aspect-ratio:4/3; background:var(--muted-bg); overflow:hidden; }
    .card-media img { width:100%; height:100%; display:block; filter:contrast(1.04) saturate(1.05); }
    .fit-contain { object-fit:contain; padding:6px; background:#ffffff; }
    .fit-cover { object-fit:cover; }
    .card-heart { position:absolute; top:10px; left:10px; width:34px; height:34px; border-radius:8px; border:1px solid var(--border); background:rgba(255,255,255,0.92); color:var(--muted); cursor:pointer; display:flex; align-items:center; justify-content:center; font-size:15px; }
    .card-heart.saved { background:var(--ink); border-color:var(--ink); color:var(--accent); }
    .card-body { display:flex; flex-direction:column; flex:1; padding:16px; }
    .card-meta { font-size:12px; color:var(--subtle); }
    .card-meta .is-local { color:var(--local); font-weight:700; }
    .card-title { margin-top:6px; font-size:15px; font-weight:700; min-height:44px; }
    .card-price { margin:8px 0 0; font-size:18px; font-weight:800; color:var(--price); text-align:right; font-variant-numeric:tabular-nums; }
    .card-actions { display:flex; gap:8px; margin-top:auto; padding-top:12px; border-top:1px solid #f0f0ee; }
    .order-btn { flex:1; display:flex; align-items:center; justify-content:center; min-height:38px; border-radius:8px; background:var(--accent); color:var(--ink); font-size:13px; font-weight:700; }
    .view-btn { min-height:38px; border:1px solid var(--border); background:var(--surface); color:var(--ink); border-radius:8px; padding:0 12px; font-size:12px; font-weight:600; cursor:pointer; }
    .empty-slot { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:14px; background:var(--surface); border:1px dashed #d4d4d8; border-radius:12px; padding:22px; }
    .modal-backdrop { position:fixed; inset:0; z-index:50; background:rgba(0,0,0,0.5); display:none; align-items:center; justify-content:center; padding:16px; }
    .modal-backdrop.open { display:flex; }
    .modal { width:100%; max-width:560px; max-height:90vh; overflow-y:auto; background:var(--surface); border-radius:16px; border:1px solid var(--border); padding:22px; }
    .modal-head { display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid var(--border); padding-bottom:12px; margin-bottom:16px; }
    .form-row { margin-bottom:12px; }
    .form-row label { display:block; font-size:12px; font-weight:600; margin-bottom:4px; color:#3f3f46; }
    .form-row input,.form-row select,.form-row textarea { width:100%; border:1px solid #d4d4d8; border-radius:8px; padding:8px 10px; font-size:13px; }
    .drawer-backdrop { position:fixed; inset:0; z-index:50; background:rgba(0,0,0,0.45); display:none; justify-content:flex-end; }
    .drawer-backdrop.open { display:flex; }
    .drawer { width:100%; max-width:400px; height:100%; background:var(--surface); display:flex; flex-direction:column; padding:20px; overflow-y:auto; }
    .footer { border-top:1px solid var(--border); margin-top:40px; padding:26px 0; text-align:center; font-size:13px; color:var(--subtle); background:var(--surface); }
  </style>
</head>
<body>
  <noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-PPT6Z8QP" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
  <header class="topbar">
    <div class="container topbar-inner">
      <a href="#top" dir="ltr" class="brand">OmniMarket Global</a>
      <nav class="nav" id="top-nav">
        <a href="#top">الرئيسية</a>
        <a href="#imported-market">المنتجات المستوردة</a>
        <a href="#local-market" id="nav-local-link" style="display:none;">المنتجات المحلية</a>
        <a href="#departments">الأقسام</a>
      </nav>
      <button type="button" class="fav-btn" id="open-saved-btn">المفضلة <span class="count" id="saved-count">(0)</span></button>
    </div>
  </header>

  <main id="top">
    <section class="hero">
      <div class="container">
        <div class="hero-meta" id="hero-meta"></div>
        <h1>السوق الشامل للمنتجات المحلية والمستوردة في مكان واحد</h1>
        <p>تشكيلة واسعة مقسّمة بوضوح بين المنتجات المستوردة العالمية والمنتجات المحلية الجزائرية مع أسعار شفافة بالدينار الجزائري وروابط طلب مباشرة.</p>
        <div class="hero-actions" id="hero-actions">
          <a href="#imported-market" class="btn-primary">تصفح المنتجات المستوردة</a>
          <a href="#local-market" class="btn-secondary" id="hero-local-btn" style="display:none;">قسم المنتجات المحلية</a>
          <button type="button" class="btn-dark" id="open-add-btn">+ إضافة منتج جديد</button>
        </div>
      </div>
    </section>

    <section id="departments" class="container">
      <div class="dir-grid" id="directory-grid"></div>
      <div class="toolbar">
        <div class="tabs" id="origin-tabs"></div>
        <div class="controls">
          <input type="search" id="search-input" class="input" placeholder="ابحث عن منتج أو سعر..." />
          <select id="category-select" class="select">
            <option value="all">كل التصنيفات</option>
            <option value="apparel">ملابس وأحذية</option>
            <option value="electronics">إلكترونيات وهواتف</option>
            <option value="ai">منتجات AI</option>
            <option value="tools">Tools & Hardware</option>
            <option value="home">منزل ومطبخ</option>
            <option value="crafts">صناعات تقليدية</option>
            <option value="lifestyle">عناية ومختارات يومية</option>
          </select>
          <select id="sort-select" class="select">
            <option value="default">الترتيب الافتراضي</option>
            <option value="price-asc">السعر: الأقل أولاً</option>
            <option value="price-desc">السعر: الأعلى أولاً</option>
          </select>
        </div>
      </div>
    </section>

    <div id="catalog-root"></div>
  </main>

  <footer class="footer">
    <div class="container"><strong dir="ltr">OmniMarket Global</strong> · السوق الشامل للمنتجات المحلية والمستوردة</div>
  </footer>

  <!-- Quick View Modal -->
  <div class="modal-backdrop" id="quick-modal">
    <div class="modal" id="quick-modal-body"></div>
  </div>

  <!-- Add / Edit Product Modal -->
  <div class="modal-backdrop" id="form-modal">
    <div class="modal">
      <div class="modal-head">
        <h3 id="form-modal-title">إضافة منتج جديد</h3>
        <button type="button" class="view-btn" id="close-form-btn">إغلاق</button>
      </div>
      <form id="product-form">
        <input type="hidden" id="f-id" />
        <div class="form-row">
          <label>نوع السوق</label>
          <select id="f-origin">
            <option value="imported">منتج مستورد</option>
            <option value="local">منتج محلي (جزائري)</option>
          </select>
        </div>
        <div class="form-row">
          <label>اسم المنتج</label>
          <input type="text" id="f-title" required placeholder="مثال: منتج محلي أو مستورد" />
        </div>
        <div class="form-row">
          <label>السعر بالدينار (DA)</label>
          <input type="number" id="f-price" min="1" required dir="ltr" placeholder="2500" />
        </div>
        <div class="form-row">
          <label>رابط المنتج (محلي أو أفلييت)</label>
          <input type="url" id="f-url" required dir="ltr" placeholder="https://..." />
        </div>
        <div class="form-row">
          <label>رابط صورة المنتج</label>
          <input type="url" id="f-img" required dir="ltr" placeholder="https://..." />
        </div>
        <div class="form-row">
          <label>القسم داخل المتجر</label>
          <select id="f-section"></select>
        </div>
        <div class="form-row">
          <label>التصنيف</label>
          <select id="f-category">
            <option value="apparel">ملابس وأحذية</option>
            <option value="electronics">إلكترونيات وهواتف</option>
            <option value="home">منزل ومطبخ</option>
            <option value="crafts">صناعات تقليدية</option>
            <option value="lifestyle">عناية ومختارات يومية</option>
          </select>
        </div>
        <div class="form-row">
          <label>وصف مختصر</label>
          <textarea id="f-desc" rows="2"></textarea>
        </div>
        <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:16px;">
          <button type="submit" class="btn-primary">حفظ في المتجر</button>
        </div>
      </form>
    </div>
  </div>

  <!-- Saved Favorites Drawer -->
  <div class="drawer-backdrop" id="saved-drawer">
    <div class="drawer">
      <div class="modal-head">
        <h3>قائمة المفضلة</h3>
        <button type="button" class="view-btn" id="close-saved-btn">إغلاق</button>
      </div>
      <div id="saved-list" style="display:flex;flex-direction:column;gap:12px;flex:1;"></div>
    </div>
  </div>

  <script>
    (function () {
      var INITIAL_PRODUCTS = ${safeJson};
      var LOCAL_DEPTS = ${safeLocalDepts};
      var STORAGE_KEY = 'omnimarket_singlefile_v1';
      var SAVED_KEY = 'omnimarket_singlefile_saved_v1';

      var SECTION_LABELS = {
        'latest': 'Comfort & Style',
        'featured': 'Touch of Style',
        'more': 'T-Shirts Hub',
        'womens-fashion': "Women's Fashion",
        'extra': 'Tech & Gadgets',
        'mobile-phones': 'Mobile Phones & Accessories',
        'workshop': 'Tools & Hardware',
        'gaming-pc': 'Computers & Gaming',
        'ai': 'منتجات AI',
        'play-games': 'ألعاب PS4',
        'play-games-ps5': 'ألعاب PS5',
        'local-fashion': 'أزياء وأحذية محلية',
        'local-home': 'إلكترونيات ومنزل محلي',
        'local-crafts': 'صناعات تقليدية',
        'local-daily': 'مستلزمات يومية محلية'
      };

      function hasValidImage(p) {
        return Boolean(p && p.imageUrl && String(p.imageUrl).trim());
      }

      function loadProducts() {
        try {
          var raw = localStorage.getItem(STORAGE_KEY);
          if (raw) {
            var parsed = JSON.parse(raw);
            if (Array.isArray(parsed) && parsed.length > 0) {
              return parsed.filter(hasValidImage);
            }
          }
        } catch (e) {}
        return INITIAL_PRODUCTS.filter(hasValidImage);
      }

      function loadSaved() {
        try {
          var raw = localStorage.getItem(SAVED_KEY);
          if (raw) {
            var parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) return parsed;
          }
        } catch (e) {}
        return [];
      }

      var products = loadProducts();
      var savedIds = loadSaved();
      var state = { origin: 'all', category: 'all', sort: 'default', search: '' };

      function esc(str) {
        return String(str || '')
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;');
      }

      function formatPrice(num) {
        if (!num || num <= 0) return 'بانتظار تحديد السعر';
        return new Intl.NumberFormat('en-US').format(Math.round(num)) + ' DA';
      }

      function saveProducts() {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(products)); } catch (e) {}
      }

      function saveFavorites() {
        try { localStorage.setItem(SAVED_KEY, JSON.stringify(savedIds)); } catch (e) {}
      }

      function renderCard(p) {
        var isSaved = savedIds.indexOf(p.id) !== -1;
        var originText = p.origin === 'local' ? '<span class="is-local">منتج محلي</span>' : 'مستورد';
        var secText = SECTION_LABELS[p.section] || p.categoryLabel || '';
        var priceText = p.priceDa > 0 ? p.priceFormatted : 'أضف السعر الآن';
        var secPriceHtml = p.secondaryPrice
          ? '<span dir="ltr" style="font-size:12px;font-weight:600;color:#71717a;">(' + esc(p.secondaryPrice) + ')</span>'
          : '';
        var imgHtml = '<img src="' + esc(p.imageUrl) + '" alt="' + esc(p.title) + '" loading="lazy" referrerpolicy="no-referrer" class="' + (p.imageFit === 'cover' ? 'fit-cover' : 'fit-contain') + '" />';

        return '<article class="card">' +
          '<div class="card-media">' +
            '<a href="' + esc(p.affiliateUrl) + '" target="_blank" rel="noopener noreferrer">' + imgHtml + '</a>' +
            '<button type="button" class="card-heart ' + (isSaved ? 'saved' : '') + '" data-save="' + esc(p.id) + '" aria-label="حفظ في المفضلة">&#9829;</button>' +
          '</div>' +
          '<div class="card-body">' +
            '<div class="card-meta">' + originText + ' · ' + esc(secText) + '</div>' +
            '<h3 class="card-title">' + esc(p.title) + '</h3>' +
            '<div style="display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;margin-top:8px;">' +
              '<p class="card-price" style="margin:0;" dir="ltr">' + esc(priceText) + '</p>' +
              secPriceHtml +
            '</div>' +
            '<div class="card-actions">' +
              '<a href="' + esc(p.affiliateUrl) + '" target="_blank" rel="noopener noreferrer" class="order-btn">اطلب الآن</a>' +
              '<button type="button" class="view-btn" data-view="' + esc(p.id) + '">معاينة</button>' +
            '</div>' +
          '</div>' +
        '</article>';
      }

      function render() {
        products = products.filter(hasValidImage);
        var imported = products.filter(function (p) { return p.origin !== 'local'; });
        var local = products.filter(function (p) { return p.origin === 'local'; });

        if (local.length === 0 && state.origin === 'local') {
          state.origin = 'all';
        }

        document.getElementById('saved-count').textContent = '(' + savedIds.length + ')';
        document.getElementById('nav-local-link').style.display = local.length > 0 ? '' : 'none';
        document.getElementById('hero-local-btn').style.display = local.length > 0 ? '' : 'none';
        document.getElementById('hero-meta').innerHTML =
          '<span>سوق شامل ومتكامل</span> · <span>' + imported.length + ' منتج مستورد</span>' +
          (local.length > 0 ? ' · <span>' + local.length + ' منتج محلي</span>' : '') +
          ' · <span>' + products.length + ' إجمالي</span>';

        var tabsHtml = '<button type="button" class="tab-btn ' + (state.origin === 'all' ? 'active' : '') + '" data-origin="all">كل المنتجات (' + products.length + ')</button>' +
          '<button type="button" class="tab-btn ' + (state.origin === 'imported' ? 'active' : '') + '" data-origin="imported">المنتجات المستوردة (' + imported.length + ')</button>';
        if (local.length > 0) {
          tabsHtml += '<button type="button" class="tab-btn ' + (state.origin === 'local' ? 'active' : '') + '" data-origin="local">المنتجات المحلية (' + local.length + ')</button>';
        }
        document.getElementById('origin-tabs').innerHTML = tabsHtml;

        var latest = imported.filter(function (p) { return p.section === 'latest'; });
        var featured = imported.filter(function (p) { return p.section === 'featured'; });
        var more = imported.filter(function (p) { return p.section === 'more'; });
        var extra = imported.filter(function (p) { return p.section === 'extra'; });
        var mobilePhones = imported.filter(function (p) { return p.section === 'mobile-phones'; });
        var workshop = imported.filter(function (p) { return p.section === 'workshop'; });
        var gamingPc = imported.filter(function (p) { return p.section === 'gaming-pc'; });
        var aiProducts = imported.filter(function (p) { return p.section === 'ai'; });

        var importedLinksHtml = '';
        if (latest.length > 0) importedLinksHtml += '<a href="#latest-products" class="dir-link"><span>Comfort & Style</span><span>' + latest.length + '</span></a>';
        if (featured.length > 0) importedLinksHtml += '<a href="#featured-products" class="dir-link"><span>Touch of Style</span><span>' + featured.length + '</span></a>';
        if (more.length > 0) importedLinksHtml += '<a href="#more-products" class="dir-link"><span>T-Shirts Hub</span><span>' + more.length + '</span></a>';
        if (extra.length > 0) importedLinksHtml += '<a href="#extra-products" class="dir-link"><span>Tech & Gadgets</span><span>' + extra.length + '</span></a>';
        if (mobilePhones.length > 0) importedLinksHtml += '<a href="#mobile-phones-products" class="dir-link"><span>Mobile Phones & Accessories</span><span>' + mobilePhones.length + '</span></a>';
        if (gamingPc.length > 0) importedLinksHtml += '<a href="#gaming-pc-consoles" class="dir-link"><span>Computers & Gaming</span><span>' + gamingPc.length + '</span></a>';
        if (aiProducts.length > 0) importedLinksHtml += '<a href="#ai-products" class="dir-link"><span>منتجات AI</span><span>' + aiProducts.length + '</span></a>';
        if (workshop.length > 0) importedLinksHtml += '<a href="#workshop-tools" class="dir-link"><span>Tools & Hardware</span><span>' + workshop.length + '</span></a>';

        var dirHtml = '<div class="dir-card">' +
          '<div class="dir-head"><h3>المنتجات المستوردة</h3><strong>' + imported.length + ' منتج</strong></div>' +
          '<div class="dir-links">' + importedLinksHtml + '</div>' +
        '</div>';

        if (local.length > 0) {
          var localDirLinks = LOCAL_DEPTS.map(function (d) {
            var c = local.filter(function (p) { return p.section === d.section; }).length;
            if (c === 0) return '';
            return '<a href="#' + d.section + '" class="dir-link"><span>' + esc(d.title) + '</span><span>' + c + '</span></a>';
          }).join('');
          dirHtml += '<div class="dir-card">' +
            '<div class="dir-head"><h3>المنتجات المحلية (الجزائر)</h3><strong style="color:var(--local)">' + local.length + ' منتج</strong></div>' +
            '<div class="dir-links">' + localDirLinks + '</div>' +
          '</div>';
        }
        document.getElementById('directory-grid').innerHTML = dirHtml;

        var q = state.search.trim().toLowerCase();
        var filtered = products.filter(function (p) {
          if (state.origin !== 'all' && p.origin !== state.origin) return false;
          if (state.category !== 'all' && p.category !== state.category) return false;
          if (!q) return true;
          return (p.title + ' ' + p.priceFormatted + ' ' + p.categoryLabel).toLowerCase().indexOf(q) !== -1;
        });

        if (state.sort === 'price-asc') {
          filtered.sort(function (a, b) { return a.priceDa - b.priceDa; });
        } else if (state.sort === 'price-desc') {
          filtered.sort(function (a, b) { return b.priceDa - a.priceDa; });
        }

        var isFullView = state.origin === 'all' && state.category === 'all' && state.sort === 'default' && !q;
        var root = document.getElementById('catalog-root');

        if (!isFullView) {
          root.innerHTML = '<section class="container division">' +
            '<div class="section-head"><h3>نتائج البحث والتصفية (' + filtered.length + ')</h3></div>' +
            (filtered.length
              ? '<div class="product-grid">' + filtered.map(renderCard).join('') + '</div>'
              : '<div class="empty-slot"><div><strong>لا توجد منتجات مطابقة حالياً</strong><div class="section-sub">جرّب تغيير كلمات البحث أو إزالة الفلاتر.</div></div></div>') +
          '</section>';
        } else {
          var importedBlocks = '';
          if (latest.length > 0) {
            importedBlocks += '<div id="latest-products" class="section-block"><div class="section-head"><h3>Comfort & Style</h3><span>' + latest.length + ' منتجات</span></div><div class="product-grid">' + latest.map(renderCard).join('') + '</div></div>';
          }
          if (featured.length > 0) {
            importedBlocks += '<div id="featured-products" class="section-block"><div class="section-head"><h3>Touch of Style</h3><span>' + featured.length + ' منتجات</span></div><div class="strip-wrap">' + featured.map(renderCard).join('') + '</div></div>';
          }
          if (more.length > 0) {
            importedBlocks += '<div id="more-products" class="section-block"><div class="section-head"><h3>T-Shirts Hub</h3><span>' + more.length + ' منتجات</span></div><div class="strip-wrap">' + more.map(renderCard).join('') + '</div></div>';
          }
          if (extra.length > 0) {
            importedBlocks += '<div id="extra-products" class="section-block"><div class="section-head"><h3>Tech & Gadgets</h3><span>' + extra.length + ' منتجات</span></div><div class="strip-wrap">' + extra.map(renderCard).join('') + '</div></div>';
          }
          if (mobilePhones.length > 0) {
            importedBlocks += '<div id="mobile-phones-products" class="section-block"><div class="section-head"><h3>Mobile Phones & Accessories</h3><span>' + mobilePhones.length + ' منتجات</span></div><div class="strip-wrap">' + mobilePhones.map(renderCard).join('') + '</div></div>';
          }
          if (gamingPc.length > 0) {
            importedBlocks += '<div id="gaming-pc-consoles" class="section-block"><div class="section-head"><h3>Computers & Gaming</h3><span>' + gamingPc.length + ' منتج</span></div><div class="strip-wrap">' + gamingPc.map(renderCard).join('') + '</div></div>';
          }
          if (aiProducts.length > 0) {
            importedBlocks += '<div id="ai-products" class="section-block"><div class="section-head"><h3>منتجات AI</h3><span>' + aiProducts.length + ' منتج</span></div><div class="strip-wrap">' + aiProducts.map(renderCard).join('') + '</div></div>';
          }
          if (workshop.length > 0) {
            importedBlocks += '<div id="workshop-tools" class="section-block"><div class="section-head"><h3>Tools & Hardware</h3><span>' + workshop.length + ' منتجات</span></div><div class="strip-wrap">' + workshop.map(renderCard).join('') + '</div></div>';
          }

          var htmlOut = '<section id="imported-market" class="division">' +
            '<div class="container">' +
              '<div class="division-banner"><div><h2>المنتجات المستوردة</h2><div class="section-sub">عروض عالمية مختارة بروابط طلب مباشرة</div></div><strong>' + imported.length + ' منتج مستورد</strong></div>' +
              importedBlocks +
            '</div>' +
          '</section>';

          if (local.length > 0) {
            var localBlocks = LOCAL_DEPTS.map(function (d) {
              var items = local.filter(function (p) { return p.section === d.section; });
              if (!items.length) return '';
              return '<div id="' + d.section + '" class="section-block">' +
                '<div class="section-head">' +
                  '<div><h3>' + esc(d.title) + '</h3><div class="section-sub">' + esc(d.subtitle) + '</div></div>' +
                  '<span>' + items.length + ' منتج</span>' +
                '</div>' +
                '<div class="product-grid">' + items.map(renderCard).join('') + '</div>' +
              '</div>';
            }).join('');

            htmlOut += '<section id="local-market" class="division">' +
              '<div class="container">' +
                '<div class="division-banner local"><div><h2>المنتجات المحلية (السوق الجزائري)</h2><div class="section-sub">تشكيلة مختارة من المنتجات المحلية الجزائرية</div></div><strong>' + local.length + ' منتج محلي</strong></div>' +
                localBlocks +
              '</div>' +
            '</section>';
          }

          root.innerHTML = htmlOut;
        }
      }

      function populateSectionOptions(originVal, selectedSec) {
        var sel = document.getElementById('f-section');
        if (originVal === 'local') {
          sel.innerHTML = LOCAL_DEPTS.map(function (d) {
            return '<option value="' + d.section + '">' + esc(d.title) + '</option>';
          }).join('');
        } else {
          sel.innerHTML =
            '<option value="latest">Comfort & Style</option>' +
            '<option value="featured">Touch of Style</option>' +
            '<option value="more">T-Shirts Hub</option>' +
            '<option value="extra">Tech & Gadgets</option>' +
            '<option value="mobile-phones">Mobile Phones & Accessories</option>';
        }
        if (selectedSec) sel.value = selectedSec;
      }

      function openFormModal(originVal, sectionVal, editId) {
        var p = editId ? products.find(function (x) { return x.id === editId; }) : null;
        document.getElementById('form-modal-title').textContent = p ? 'تعديل المنتج' : 'إضافة منتج جديد';
        document.getElementById('f-id').value = p ? p.id : '';
        var o = p ? p.origin : (originVal || 'local');
        document.getElementById('f-origin').value = o;
        populateSectionOptions(o, p ? p.section : sectionVal);
        document.getElementById('f-title').value = p ? p.title : '';
        document.getElementById('f-price').value = p && p.priceDa > 0 ? p.priceDa : '';
        document.getElementById('f-url').value = p ? p.affiliateUrl : '';
        document.getElementById('f-img').value = p ? p.imageUrl : '';
        document.getElementById('f-category').value = p ? p.category : 'lifestyle';
        document.getElementById('f-desc').value = p ? p.description : '';
        document.getElementById('form-modal').classList.add('open');
      }

      function renderSavedDrawer() {
        var list = document.getElementById('saved-list');
        var items = products.filter(function (p) { return savedIds.indexOf(p.id) !== -1; });
        if (!items.length) {
          list.innerHTML = '<p style="color:#71717a;font-size:14px;">قائمة المفضلة فارغة حالياً.</p>';
          return;
        }
        list.innerHTML = items.map(function (p) {
          return '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;border:1px solid #e5e5e3;border-radius:10px;padding:10px;">' +
            '<div><div style="font-weight:700;font-size:14px;">' + esc(p.title) + '</div><div style="color:#c2410c;font-weight:700;font-size:13px;" dir="ltr">' + esc(p.priceFormatted) + '</div></div>' +
            '<div style="display:flex;gap:6px;"><a href="' + esc(p.affiliateUrl) + '" target="_blank" rel="noopener noreferrer" class="btn-primary" style="min-height:34px;padding:0 12px;font-size:12px;">اطلب</a><button type="button" class="view-btn" data-save="' + esc(p.id) + '">حذف</button></div>' +
          '</div>';
        }).join('');
      }

      document.getElementById('origin-tabs').addEventListener('click', function (e) {
        var btn = e.target.closest('[data-origin]');
        if (!btn) return;
        state.origin = btn.getAttribute('data-origin');
        var allTabs = document.querySelectorAll('#origin-tabs .tab-btn');
        for (var i = 0; i < allTabs.length; i++) allTabs[i].classList.remove('active');
        btn.classList.add('active');
        render();
      });

      document.getElementById('search-input').addEventListener('input', function (e) {
        state.search = e.target.value;
        render();
      });
      document.getElementById('category-select').addEventListener('change', function (e) {
        state.category = e.target.value;
        render();
      });
      document.getElementById('sort-select').addEventListener('change', function (e) {
        state.sort = e.target.value;
        render();
      });

      document.getElementById('open-add-btn').addEventListener('click', function () {
        openFormModal('imported', 'extra');
      });
      document.getElementById('close-form-btn').addEventListener('click', function () {
        document.getElementById('form-modal').classList.remove('open');
      });
      document.getElementById('f-origin').addEventListener('change', function (e) {
        populateSectionOptions(e.target.value);
      });

      document.getElementById('product-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var id = document.getElementById('f-id').value;
        var originVal = document.getElementById('f-origin').value;
        var secVal = document.getElementById('f-section').value;
        var priceNum = Number(document.getElementById('f-price').value);
        var imgVal = document.getElementById('f-img').value.trim();
        if (!imgVal) return;
        var obj = {
          id: id || ('custom-' + Date.now()),
          title: document.getElementById('f-title').value.trim(),
          priceDa: priceNum,
          priceFormatted: formatPrice(priceNum),
          imageUrl: imgVal,
          affiliateUrl: document.getElementById('f-url').value.trim(),
          origin: originVal,
          section: secVal,
          category: document.getElementById('f-category').value,
          categoryLabel: SECTION_LABELS[secVal] || 'مختارات متجر',
          description: document.getElementById('f-desc').value.trim() || 'منتج متاح للطلب المباشر في متجر OmniMarket Global.',
          imageFit: secVal === 'latest' || secVal === 'extra' ? 'contain' : 'cover'
        };
        if (id) {
          products = products.map(function (x) { return x.id === id ? obj : x; });
        } else {
          products.unshift(obj);
        }
        saveProducts();
        document.getElementById('form-modal').classList.remove('open');
        render();
      });

      document.addEventListener('click', function (e) {
        var saveBtn = e.target.closest('[data-save]');
        if (saveBtn) {
          var sid = saveBtn.getAttribute('data-save');
          var idx = savedIds.indexOf(sid);
          if (idx === -1) savedIds.push(sid); else savedIds.splice(idx, 1);
          saveFavorites();
          render();
          renderSavedDrawer();
          return;
        }
        var localBtn = e.target.closest('[data-add-local]');
        if (localBtn) {
          openFormModal('local', localBtn.getAttribute('data-add-local'));
          return;
        }
        if (e.target.id === 'empty-add-local-btn') {
          openFormModal('local', 'local-fashion');
          return;
        }
        var viewBtn = e.target.closest('[data-view]');
        if (viewBtn) {
          var p = products.find(function (x) { return x.id === viewBtn.getAttribute('data-view'); });
          if (!p) return;
          document.getElementById('quick-modal-body').innerHTML =
            '<div class="modal-head"><h3>' + esc(p.title) + '</h3><button type="button" class="view-btn" id="close-quick-btn">إغلاق</button></div>' +
            (p.imageUrl ? '<img src="' + esc(p.imageUrl) + '" alt="' + esc(p.title) + '" referrerpolicy="no-referrer" style="width:100%;max-height:260px;object-fit:contain;background:#f4f4f2;border-radius:10px;margin-bottom:14px;" />' : '') +
            '<div style="display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin:6px 0;">' +
              '<p style="color:#c2410c;font-size:20px;font-weight:800;margin:0;" dir="ltr">' + esc(p.priceFormatted) + '</p>' +
              (p.secondaryPrice ? '<span style="color:#71717a;font-size:14px;font-weight:600;" dir="ltr">(' + esc(p.secondaryPrice) + ')</span>' : '') +
            '</div>' +
            '<p style="font-size:14px;color:#52525b;">' + esc(p.description) + '</p>' +
            '<div style="display:flex;gap:10px;margin-top:16px;">' +
              '<a href="' + esc(p.affiliateUrl) + '" target="_blank" rel="noopener noreferrer" class="btn-primary" style="flex:1;">اطلب الآن عبر الرابط المباشر</a>' +
              '<button type="button" class="btn-secondary" id="edit-from-quick-btn">تعديل</button>' +
            '</div>';
          document.getElementById('quick-modal').classList.add('open');
          document.getElementById('close-quick-btn').onclick = function () { document.getElementById('quick-modal').classList.remove('open'); };
          document.getElementById('edit-from-quick-btn').onclick = function () {
            document.getElementById('quick-modal').classList.remove('open');
            openFormModal(p.origin, p.section, p.id);
          };
        }
      });

      document.getElementById('open-saved-btn').addEventListener('click', function () {
        renderSavedDrawer();
        document.getElementById('saved-drawer').classList.add('open');
      });
      document.getElementById('close-saved-btn').addEventListener('click', function () {
        document.getElementById('saved-drawer').classList.remove('open');
      });
      document.getElementById('quick-modal').addEventListener('click', function (e) {
        if (e.target.id === 'quick-modal') this.classList.remove('open');
      });
      document.getElementById('form-modal').addEventListener('click', function (e) {
        if (e.target.id === 'form-modal') this.classList.remove('open');
      });
      document.getElementById('saved-drawer').addEventListener('click', function (e) {
        if (e.target.id === 'saved-drawer') this.classList.remove('open');
      });

      render();
    })();
  </script>
</body>
</html>`;
}
