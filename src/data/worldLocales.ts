export interface WorldLanguageOption {
  code: string;
  nativeName: string;
  nameEn: string;
  nameAr: string;
  dir: 'rtl' | 'ltr';
  flag: string;
  defaultCurrency: string;
  speechLocale: string;
}

export interface WorldCurrencyOption {
  code: string;
  nameEn: string;
  nameAr: string;
  symbol: string;
  ratePerUsd: number;
  decimals: number;
}

export const HISTORICAL_DA_PER_USD = 136.82;
export const DA_PER_USD = 139.06;
export const AED_PER_USD = 3.6725;

export const WORLD_LANGUAGES: WorldLanguageOption[] = [
  { code: 'ar', nativeName: 'العربية', nameEn: 'Arabic', nameAr: 'العربية', dir: 'rtl', flag: '🇩🇿', defaultCurrency: 'DZD', speechLocale: 'ar-SA' },
  { code: 'en', nativeName: 'English', nameEn: 'English', nameAr: 'الإنجليزية', dir: 'ltr', flag: '🇺🇸', defaultCurrency: 'USD', speechLocale: 'en-US' },
  { code: 'fr', nativeName: 'Français', nameEn: 'French', nameAr: 'الفرنسية', dir: 'ltr', flag: '🇫🇷', defaultCurrency: 'EUR', speechLocale: 'fr-FR' },
  { code: 'es', nativeName: 'Español', nameEn: 'Spanish', nameAr: 'الإسبانية', dir: 'ltr', flag: '🇪🇸', defaultCurrency: 'EUR', speechLocale: 'es-ES' },
  { code: 'de', nativeName: 'Deutsch', nameEn: 'German', nameAr: 'الألمانية', dir: 'ltr', flag: '🇩🇪', defaultCurrency: 'EUR', speechLocale: 'de-DE' },
  { code: 'it', nativeName: 'Italiano', nameEn: 'Italian', nameAr: 'الإيطالية', dir: 'ltr', flag: '🇮🇹', defaultCurrency: 'EUR', speechLocale: 'it-IT' },
  { code: 'pt', nativeName: 'Português', nameEn: 'Portuguese', nameAr: 'البرتغالية', dir: 'ltr', flag: '🇵🇹', defaultCurrency: 'EUR', speechLocale: 'pt-PT' },
  { code: 'tr', nativeName: 'Türkçe', nameEn: 'Turkish', nameAr: 'التركية', dir: 'ltr', flag: '🇹🇷', defaultCurrency: 'TRY', speechLocale: 'tr-TR' },
  { code: 'ru', nativeName: 'Русский', nameEn: 'Russian', nameAr: 'الروسية', dir: 'ltr', flag: '🇷🇺', defaultCurrency: 'RUB', speechLocale: 'ru-RU' },
  { code: 'zh', nativeName: '中文 (简体)', nameEn: 'Chinese (Simplified)', nameAr: 'الصينية المبسطة', dir: 'ltr', flag: '🇨🇳', defaultCurrency: 'CNY', speechLocale: 'zh-CN' },
  { code: 'zh-TW', nativeName: '中文 (繁體)', nameEn: 'Chinese (Traditional)', nameAr: 'الصينية التقليدية', dir: 'ltr', flag: '🇹🇼', defaultCurrency: 'TWD', speechLocale: 'zh-TW' },
  { code: 'ja', nativeName: '日本語', nameEn: 'Japanese', nameAr: 'اليابانية', dir: 'ltr', flag: '🇯🇵', defaultCurrency: 'JPY', speechLocale: 'ja-JP' },
  { code: 'ko', nativeName: '한국어', nameEn: 'Korean', nameAr: 'الكورية', dir: 'ltr', flag: '🇰🇷', defaultCurrency: 'KRW', speechLocale: 'ko-KR' },
  { code: 'hi', nativeName: 'हिन्दी', nameEn: 'Hindi', nameAr: 'الهندية', dir: 'ltr', flag: '🇮🇳', defaultCurrency: 'INR', speechLocale: 'hi-IN' },
  { code: 'ur', nativeName: 'اردو', nameEn: 'Urdu', nameAr: 'الأردية', dir: 'rtl', flag: '🇵🇰', defaultCurrency: 'PKR', speechLocale: 'ur-PK' },
  { code: 'fa', nativeName: 'فارسی', nameEn: 'Persian', nameAr: 'الفارسية', dir: 'rtl', flag: '🇮🇷', defaultCurrency: 'IRR', speechLocale: 'fa-IR' },
  { code: 'bn', nativeName: 'বাংলা', nameEn: 'Bengali', nameAr: 'البنغالية', dir: 'ltr', flag: '🇧🇩', defaultCurrency: 'BDT', speechLocale: 'bn-BD' },
  { code: 'id', nativeName: 'Bahasa Indonesia', nameEn: 'Indonesian', nameAr: 'الإندونيسية', dir: 'ltr', flag: '🇮🇩', defaultCurrency: 'IDR', speechLocale: 'id-ID' },
  { code: 'ms', nativeName: 'Bahasa Melayu', nameEn: 'Malay', nameAr: 'الماليزية', dir: 'ltr', flag: '🇲🇾', defaultCurrency: 'MYR', speechLocale: 'ms-MY' },
  { code: 'nl', nativeName: 'Nederlands', nameEn: 'Dutch', nameAr: 'الهولندية', dir: 'ltr', flag: '🇳🇱', defaultCurrency: 'EUR', speechLocale: 'nl-NL' },
  { code: 'pl', nativeName: 'Polski', nameEn: 'Polish', nameAr: 'البولندية', dir: 'ltr', flag: '🇵🇱', defaultCurrency: 'PLN', speechLocale: 'pl-PL' },
  { code: 'uk', nativeName: 'Українська', nameEn: 'Ukrainian', nameAr: 'الأوكرانية', dir: 'ltr', flag: '🇺🇦', defaultCurrency: 'UAH', speechLocale: 'uk-UA' },
  { code: 'sv', nativeName: 'Svenska', nameEn: 'Swedish', nameAr: 'السويدية', dir: 'ltr', flag: '🇸🇪', defaultCurrency: 'SEK', speechLocale: 'sv-SE' },
  { code: 'no', nativeName: 'Norsk', nameEn: 'Norwegian', nameAr: 'النرويجية', dir: 'ltr', flag: '🇳🇴', defaultCurrency: 'NOK', speechLocale: 'nb-NO' },
  { code: 'da', nativeName: 'Dansk', nameEn: 'Danish', nameAr: 'الدنماركية', dir: 'ltr', flag: '🇩🇰', defaultCurrency: 'DKK', speechLocale: 'da-DK' },
  { code: 'fi', nativeName: 'Suomi', nameEn: 'Finnish', nameAr: 'الفنلندية', dir: 'ltr', flag: '🇫🇮', defaultCurrency: 'EUR', speechLocale: 'fi-FI' },
  { code: 'el', nativeName: 'Ελληνικά', nameEn: 'Greek', nameAr: 'اليونانية', dir: 'ltr', flag: '🇬🇷', defaultCurrency: 'EUR', speechLocale: 'el-GR' },
  { code: 'cs', nativeName: 'Čeština', nameEn: 'Czech', nameAr: 'التشيكية', dir: 'ltr', flag: '🇨🇿', defaultCurrency: 'CZK', speechLocale: 'cs-CZ' },
  { code: 'ro', nativeName: 'Română', nameEn: 'Romanian', nameAr: 'الرومانية', dir: 'ltr', flag: '🇷🇴', defaultCurrency: 'RON', speechLocale: 'ro-RO' },
  { code: 'hu', nativeName: 'Magyar', nameEn: 'Hungarian', nameAr: 'المجرية', dir: 'ltr', flag: '🇭🇺', defaultCurrency: 'HUF', speechLocale: 'hu-HU' },
  { code: 'th', nativeName: 'ไทย', nameEn: 'Thai', nameAr: 'التايلاندية', dir: 'ltr', flag: '🇹🇭', defaultCurrency: 'THB', speechLocale: 'th-TH' },
  { code: 'vi', nativeName: 'Tiếng Việt', nameEn: 'Vietnamese', nameAr: 'الفيتنامية', dir: 'ltr', flag: '🇻🇳', defaultCurrency: 'VND', speechLocale: 'vi-VN' },
  { code: 'fil', nativeName: 'Filipino', nameEn: 'Filipino', nameAr: 'الفلبينية', dir: 'ltr', flag: '🇵🇭', defaultCurrency: 'PHP', speechLocale: 'fil-PH' },
  { code: 'sw', nativeName: 'Kiswahili', nameEn: 'Swahili', nameAr: 'السواحلية', dir: 'ltr', flag: '🇰🇪', defaultCurrency: 'KES', speechLocale: 'sw-KE' },
  { code: 'am', nativeName: 'አማርኛ', nameEn: 'Amharic', nameAr: 'الأمهرية', dir: 'ltr', flag: '🇪🇹', defaultCurrency: 'ETB', speechLocale: 'am-ET' },
  { code: 'bg', nativeName: 'Български', nameEn: 'Bulgarian', nameAr: 'البلغارية', dir: 'ltr', flag: '🇧🇬', defaultCurrency: 'BGN', speechLocale: 'bg-BG' },
  { code: 'sr', nativeName: 'Српски', nameEn: 'Serbian', nameAr: 'الصربية', dir: 'ltr', flag: '🇷🇸', defaultCurrency: 'RSD', speechLocale: 'sr-RS' },
  { code: 'hr', nativeName: 'Hrvatski', nameEn: 'Croatian', nameAr: 'الكرواتية', dir: 'ltr', flag: '🇭🇷', defaultCurrency: 'EUR', speechLocale: 'hr-HR' },
  { code: 'sk', nativeName: 'Slovenčina', nameEn: 'Slovak', nameAr: 'السلوفاكية', dir: 'ltr', flag: '🇸🇰', defaultCurrency: 'EUR', speechLocale: 'sk-SK' },
  { code: 'az', nativeName: 'Azərbaycanca', nameEn: 'Azerbaijani', nameAr: 'الأذربيجانية', dir: 'ltr', flag: '🇦🇿', defaultCurrency: 'AZN', speechLocale: 'az-AZ' },
  { code: 'kk', nativeName: 'Қазақша', nameEn: 'Kazakh', nameAr: 'الكازاخية', dir: 'ltr', flag: '🇰🇿', defaultCurrency: 'KZT', speechLocale: 'kk-KZ' },
  { code: 'uz', nativeName: 'Oʻzbekcha', nameEn: 'Uzbek', nameAr: 'الأوزبكية', dir: 'ltr', flag: '🇺🇿', defaultCurrency: 'UZS', speechLocale: 'uz-UZ' },
  { code: 'ka', nativeName: 'ქართული', nameEn: 'Georgian', nameAr: 'الجورجية', dir: 'ltr', flag: '🇬🇪', defaultCurrency: 'GEL', speechLocale: 'ka-GE' },
  { code: 'he', nativeName: 'עברית', nameEn: 'Hebrew', nameAr: 'العبرية', dir: 'rtl', flag: '🇮🇱', defaultCurrency: 'ILS', speechLocale: 'he-IL' },
];

export const BASE_WORLD_CURRENCIES: WorldCurrencyOption[] = [
  // Primary Store & Arab World Currencies
  { code: 'DZD', nameEn: 'Algerian Dinar', nameAr: 'الدينار الجزائري', symbol: 'DA', ratePerUsd: 139.06, decimals: 2 },
  { code: 'USD', nameEn: 'US Dollar', nameAr: 'الدولار الأمريكي', symbol: '$', ratePerUsd: 1, decimals: 2 },
  { code: 'EUR', nameEn: 'Euro', nameAr: 'اليورو', symbol: '€', ratePerUsd: 0.9269, decimals: 2 },
  { code: 'GBP', nameEn: 'British Pound', nameAr: 'الجنيه الإسترليني', symbol: '£', ratePerUsd: 0.774, decimals: 2 },
  { code: 'AED', nameEn: 'UAE Dirham', nameAr: 'الدرهم الإماراتي', symbol: 'AED', ratePerUsd: 3.6725, decimals: 2 },
  { code: 'SAR', nameEn: 'Saudi Riyal', nameAr: 'الريال السعودي', symbol: 'SAR', ratePerUsd: 3.75, decimals: 2 },
  { code: 'QAR', nameEn: 'Qatari Riyal', nameAr: 'الريال القطري', symbol: 'QAR', ratePerUsd: 3.64, decimals: 2 },
  { code: 'KWD', nameEn: 'Kuwaiti Dinar', nameAr: 'الدينار الكويتي', symbol: 'KWD', ratePerUsd: 0.307, decimals: 3 },
  { code: 'BHD', nameEn: 'Bahraini Dinar', nameAr: 'الدينار البحريني', symbol: 'BHD', ratePerUsd: 0.376, decimals: 3 },
  { code: 'OMR', nameEn: 'Omani Rial', nameAr: 'الريال العماني', symbol: 'OMR', ratePerUsd: 0.385, decimals: 3 },
  { code: 'JOD', nameEn: 'Jordanian Dinar', nameAr: 'الدينار الأردني', symbol: 'JOD', ratePerUsd: 0.709, decimals: 3 },
  { code: 'EGP', nameEn: 'Egyptian Pound', nameAr: 'الجنيه المصري', symbol: 'EGP', ratePerUsd: 54.09, decimals: 2 },
  { code: 'MAD', nameEn: 'Moroccan Dirham', nameAr: 'الدرهم المغربي', symbol: 'MAD', ratePerUsd: 10.19, decimals: 2 },
  { code: 'TND', nameEn: 'Tunisian Dinar', nameAr: 'الدينار التونسي', symbol: 'TND', ratePerUsd: 3.103, decimals: 3 },
  { code: 'LYD', nameEn: 'Libyan Dinar', nameAr: 'الدينار الليبي', symbol: 'LYD', ratePerUsd: 4.82, decimals: 3 },
  { code: 'IQD', nameEn: 'Iraqi Dinar', nameAr: 'الدينار العراقي', symbol: 'IQD', ratePerUsd: 1310, decimals: 0 },
  { code: 'LBP', nameEn: 'Lebanese Pound', nameAr: 'الليرة اللبنانية', symbol: 'LBP', ratePerUsd: 89500, decimals: 0 },
  { code: 'SYP', nameEn: 'Syrian Pound', nameAr: 'الليرة السورية', symbol: 'SYP', ratePerUsd: 13000, decimals: 0 },
  { code: 'YER', nameEn: 'Yemeni Rial', nameAr: 'الريال اليمني', symbol: 'YER', ratePerUsd: 250, decimals: 0 },
  { code: 'SDG', nameEn: 'Sudanese Pound', nameAr: 'الجنيه السوداني', symbol: 'SDG', ratePerUsd: 601, decimals: 2 },
  { code: 'MRU', nameEn: 'Mauritanian Ouguiya', nameAr: 'الأوقية الموريتانية', symbol: 'MRU', ratePerUsd: 39.7, decimals: 2 },
  { code: 'DJF', nameEn: 'Djiboutian Franc', nameAr: 'الفرنك الجيبوتي', symbol: 'DJF', ratePerUsd: 177.7, decimals: 0 },
  { code: 'SOS', nameEn: 'Somali Shilling', nameAr: 'الشلن الصومالي', symbol: 'SOS', ratePerUsd: 571, decimals: 0 },
  { code: 'KMF', nameEn: 'Comorian Franc', nameAr: 'الفرنك القمري', symbol: 'KMF', ratePerUsd: 454, decimals: 0 },
  // Europe & CIS
  { code: 'CHF', nameEn: 'Swiss Franc', nameAr: 'الفرنك السويسري', symbol: 'CHF', ratePerUsd: 0.88, decimals: 2 },
  { code: 'TRY', nameEn: 'Turkish Lira', nameAr: 'الليرة التركية', symbol: '₺', ratePerUsd: 51.24, decimals: 2 },
  { code: 'RUB', nameEn: 'Russian Ruble', nameAr: 'الروبل الروسي', symbol: '₽', ratePerUsd: 97.5, decimals: 2 },
  { code: 'UAH', nameEn: 'Ukrainian Hryvnia', nameAr: 'الهريفنيا الأوكرانية', symbol: '₴', ratePerUsd: 41.3, decimals: 2 },
  { code: 'BYN', nameEn: 'Belarusian Ruble', nameAr: 'الروبل البيلاروسي', symbol: 'BYN', ratePerUsd: 3.28, decimals: 2 },
  { code: 'PLN', nameEn: 'Polish Zloty', nameAr: 'الزلوتي البولندي', symbol: 'zł', ratePerUsd: 3.98, decimals: 2 },
  { code: 'CZK', nameEn: 'Czech Koruna', nameAr: 'الكورونا التشيكية', symbol: 'Kč', ratePerUsd: 23.4, decimals: 2 },
  { code: 'HUF', nameEn: 'Hungarian Forint', nameAr: 'الفورنت المجري', symbol: 'Ft', ratePerUsd: 376, decimals: 0 },
  { code: 'RON', nameEn: 'Romanian Leu', nameAr: 'الليو الروماني', symbol: 'RON', ratePerUsd: 4.58, decimals: 2 },
  { code: 'BGN', nameEn: 'Bulgarian Lev', nameAr: 'الليف البلغاري', symbol: 'BGN', ratePerUsd: 1.80, decimals: 2 },
  { code: 'RSD', nameEn: 'Serbian Dinar', nameAr: 'الدينار الصربي', symbol: 'RSD', ratePerUsd: 107.8, decimals: 2 },
  { code: 'BAM', nameEn: 'Bosnia-Herzegovina Mark', nameAr: 'المارك البوسني', symbol: 'BAM', ratePerUsd: 1.80, decimals: 2 },
  { code: 'MKD', nameEn: 'Macedonian Denar', nameAr: 'الدينار المقدوني', symbol: 'MKD', ratePerUsd: 56.7, decimals: 2 },
  { code: 'ALL', nameEn: 'Albanian Lek', nameAr: 'الليك الألباني', symbol: 'ALL', ratePerUsd: 90.5, decimals: 2 },
  { code: 'MDL', nameEn: 'Moldovan Leu', nameAr: 'الليو المولدوفي', symbol: 'MDL', ratePerUsd: 17.9, decimals: 2 },
  { code: 'SEK', nameEn: 'Swedish Krona', nameAr: 'الكرونا السويدية', symbol: 'SEK', ratePerUsd: 10.65, decimals: 2 },
  { code: 'NOK', nameEn: 'Norwegian Krone', nameAr: 'الكرونة النرويجية', symbol: 'NOK', ratePerUsd: 10.95, decimals: 2 },
  { code: 'DKK', nameEn: 'Danish Krone', nameAr: 'الكرونة الدنماركية', symbol: 'DKK', ratePerUsd: 6.86, decimals: 2 },
  { code: 'ISK', nameEn: 'Icelandic Krona', nameAr: 'الكرونة الآيسلندية', symbol: 'ISK', ratePerUsd: 137.5, decimals: 0 },
  { code: 'AZN', nameEn: 'Azerbaijani Manat', nameAr: 'المانات الأذربيجاني', symbol: '₼', ratePerUsd: 1.70, decimals: 2 },
  { code: 'GEL', nameEn: 'Georgian Lari', nameAr: 'اللاري الجورجي', symbol: '₾', ratePerUsd: 2.72, decimals: 2 },
  { code: 'AMD', nameEn: 'Armenian Dram', nameAr: 'الدرام الأرميني', symbol: '֏', ratePerUsd: 387, decimals: 0 },
  { code: 'KZT', nameEn: 'Kazakhstani Tenge', nameAr: 'التنغي الكازاخي', symbol: '₸', ratePerUsd: 492, decimals: 0 },
  { code: 'UZS', nameEn: 'Uzbekistani Som', nameAr: 'السوم الأوزبكي', symbol: 'UZS', ratePerUsd: 12800, decimals: 0 },
  { code: 'KGS', nameEn: 'Kyrgyzstani Som', nameAr: 'السوم القيرغيزي', symbol: 'KGS', ratePerUsd: 86.2, decimals: 2 },
  { code: 'TJS', nameEn: 'Tajikistani Somoni', nameAr: 'السوموني الطاجيكي', symbol: 'TJS', ratePerUsd: 10.65, decimals: 2 },
  { code: 'TMT', nameEn: 'Turkmenistani Manat', nameAr: 'المانات التركمانستاني', symbol: 'TMT', ratePerUsd: 3.50, decimals: 2 },
  // Asia & Middle East
  { code: 'CNY', nameEn: 'Chinese Yuan', nameAr: 'اليوان الصيني', symbol: '¥', ratePerUsd: 7.15, decimals: 2 },
  { code: 'JPY', nameEn: 'Japanese Yen', nameAr: 'الين الياباني', symbol: '¥', ratePerUsd: 153.5, decimals: 0 },
  { code: 'KRW', nameEn: 'South Korean Won', nameAr: 'الوون الكوري الجنوبي', symbol: '₩', ratePerUsd: 1385, decimals: 0 },
  { code: 'HKD', nameEn: 'Hong Kong Dollar', nameAr: 'دولار هونغ كونغ', symbol: 'HK$', ratePerUsd: 7.77, decimals: 2 },
  { code: 'TWD', nameEn: 'New Taiwan Dollar', nameAr: 'الدولار التايواني', symbol: 'NT$', ratePerUsd: 32.1, decimals: 0 },
  { code: 'MOP', nameEn: 'Macanese Pataca', nameAr: 'باتاكا ماكاو', symbol: 'MOP', ratePerUsd: 8.01, decimals: 2 },
  { code: 'SGD', nameEn: 'Singapore Dollar', nameAr: 'الدولار السنغافوري', symbol: 'S$', ratePerUsd: 1.32, decimals: 2 },
  { code: 'MYR', nameEn: 'Malaysian Ringgit', nameAr: 'الرينغيت الماليزي', symbol: 'RM', ratePerUsd: 4.38, decimals: 2 },
  { code: 'IDR', nameEn: 'Indonesian Rupiah', nameAr: 'الروبية الإندونيسية', symbol: 'Rp', ratePerUsd: 15700, decimals: 0 },
  { code: 'THB', nameEn: 'Thai Baht', nameAr: 'البات التايلاندي', symbol: '฿', ratePerUsd: 33.8, decimals: 2 },
  { code: 'VND', nameEn: 'Vietnamese Dong', nameAr: 'الدونغ الفيتنامي', symbol: '₫', ratePerUsd: 25300, decimals: 0 },
  { code: 'PHP', nameEn: 'Philippine Peso', nameAr: 'البيزو الفلبيني', symbol: '₱', ratePerUsd: 58.2, decimals: 2 },
  { code: 'INR', nameEn: 'Indian Rupee', nameAr: 'الروبية الهندية', symbol: '₹', ratePerUsd: 84.3, decimals: 2 },
  { code: 'PKR', nameEn: 'Pakistani Rupee', nameAr: 'الروبية الباكستانية', symbol: '₨', ratePerUsd: 277.8, decimals: 0 },
  { code: 'BDT', nameEn: 'Bangladeshi Taka', nameAr: 'التاكا البنغلاديشية', symbol: '৳', ratePerUsd: 119.5, decimals: 0 },
  { code: 'LKR', nameEn: 'Sri Lankan Rupee', nameAr: 'الروبية السريلانكية', symbol: 'LKR', ratePerUsd: 293, decimals: 0 },
  { code: 'NPR', nameEn: 'Nepalese Rupee', nameAr: 'الروبية النيبالية', symbol: 'NPR', ratePerUsd: 134.8, decimals: 0 },
  { code: 'BTN', nameEn: 'Bhutanese Ngultrum', nameAr: 'نغولترم بوتان', symbol: 'BTN', ratePerUsd: 84.3, decimals: 2 },
  { code: 'MVR', nameEn: 'Maldivian Rufiyaa', nameAr: 'روفيا المالديف', symbol: 'MVR', ratePerUsd: 15.4, decimals: 2 },
  { code: 'IRR', nameEn: 'Iranian Rial', nameAr: 'الريال الإيراني', symbol: 'IRR', ratePerUsd: 42000, decimals: 0 },
  { code: 'AFN', nameEn: 'Afghan Afghani', nameAr: 'الأفغاني', symbol: '؋', ratePerUsd: 68.5, decimals: 0 },
  { code: 'MNT', nameEn: 'Mongolian Tugrik', nameAr: 'توغروغ منغوليا', symbol: '₮', ratePerUsd: 3400, decimals: 0 },
  { code: 'MMK', nameEn: 'Myanmar Kyat', nameAr: 'كيات ميانمار', symbol: 'MMK', ratePerUsd: 2100, decimals: 0 },
  { code: 'KHR', nameEn: 'Cambodian Riel', nameAr: 'رييل كمبوديا', symbol: 'KHR', ratePerUsd: 4065, decimals: 0 },
  { code: 'LAK', nameEn: 'Lao Kip', nameAr: 'كيب لاوس', symbol: '₭', ratePerUsd: 21900, decimals: 0 },
  { code: 'BND', nameEn: 'Brunei Dollar', nameAr: 'دولار بروناي', symbol: 'BND', ratePerUsd: 1.32, decimals: 2 },
  { code: 'ILS', nameEn: 'Israeli New Shekel', nameAr: 'الشيكل', symbol: '₪', ratePerUsd: 3.72, decimals: 2 },
  // Americas & Caribbean
  { code: 'CAD', nameEn: 'Canadian Dollar', nameAr: 'الدولار الكندي', symbol: 'CA$', ratePerUsd: 1.39, decimals: 2 },
  { code: 'MXN', nameEn: 'Mexican Peso', nameAr: 'البيزو المكسيكي', symbol: 'MX$', ratePerUsd: 20.1, decimals: 2 },
  { code: 'BRL', nameEn: 'Brazilian Real', nameAr: 'الريال البرازيلي', symbol: 'R$', ratePerUsd: 5.78, decimals: 2 },
  { code: 'ARS', nameEn: 'Argentine Peso', nameAr: 'البيزو الأرجنتيني', symbol: 'ARS', ratePerUsd: 995, decimals: 0 },
  { code: 'CLP', nameEn: 'Chilean Peso', nameAr: 'البيزو التشيلي', symbol: 'CLP', ratePerUsd: 960, decimals: 0 },
  { code: 'COP', nameEn: 'Colombian Peso', nameAr: 'البيزو الكولومبي', symbol: 'COP', ratePerUsd: 4380, decimals: 0 },
  { code: 'PEN', nameEn: 'Peruvian Sol', nameAr: 'السول البيروفي', symbol: 'S/', ratePerUsd: 3.77, decimals: 2 },
  { code: 'UYU', nameEn: 'Uruguayan Peso', nameAr: 'بيزو أوروغواي', symbol: 'UYU', ratePerUsd: 41.8, decimals: 2 },
  { code: 'BOB', nameEn: 'Bolivian Boliviano', nameAr: 'بوليفيانو', symbol: 'BOB', ratePerUsd: 6.91, decimals: 2 },
  { code: 'PYG', nameEn: 'Paraguayan Guarani', nameAr: 'غواراني باراغواي', symbol: '₲', ratePerUsd: 7800, decimals: 0 },
  { code: 'VES', nameEn: 'Venezuelan Bolivar', nameAr: 'البوليفار الفنزويلي', symbol: 'VES', ratePerUsd: 43.5, decimals: 2 },
  { code: 'GTQ', nameEn: 'Guatemalan Quetzal', nameAr: 'كيتزال غواتيمالا', symbol: 'GTQ', ratePerUsd: 7.72, decimals: 2 },
  { code: 'HNL', nameEn: 'Honduran Lempira', nameAr: 'ليمبيرا هندوراس', symbol: 'HNL', ratePerUsd: 25.1, decimals: 2 },
  { code: 'NIO', nameEn: 'Nicaraguan Cordoba', nameAr: 'كوردوبا نيكاراغوا', symbol: 'NIO', ratePerUsd: 36.8, decimals: 2 },
  { code: 'CRC', nameEn: 'Costa Rican Colon', nameAr: 'كولون كوستاريكا', symbol: '₡', ratePerUsd: 512, decimals: 0 },
  { code: 'PAB', nameEn: 'Panamanian Balboa', nameAr: 'بالبوا بنما', symbol: 'PAB', ratePerUsd: 1, decimals: 2 },
  { code: 'DOP', nameEn: 'Dominican Peso', nameAr: 'البيزو الدومينيكاني', symbol: 'DOP', ratePerUsd: 60.2, decimals: 2 },
  { code: 'JMD', nameEn: 'Jamaican Dollar', nameAr: 'الدولار الجامايكي', symbol: 'JMD', ratePerUsd: 158, decimals: 0 },
  { code: 'TTD', nameEn: 'Trinidad & Tobago Dollar', nameAr: 'دولار ترينيداد وتوباغو', symbol: 'TTD', ratePerUsd: 6.78, decimals: 2 },
  { code: 'HTG', nameEn: 'Haitian Gourde', nameAr: 'غورد هايتي', symbol: 'HTG', ratePerUsd: 131.5, decimals: 2 },
  { code: 'BBD', nameEn: 'Barbadian Dollar', nameAr: 'دولار بربادوس', symbol: 'BBD', ratePerUsd: 2.0, decimals: 2 },
  { code: 'BSD', nameEn: 'Bahamian Dollar', nameAr: 'دولار البهاما', symbol: 'BSD', ratePerUsd: 1.0, decimals: 2 },
  { code: 'BZD', nameEn: 'Belize Dollar', nameAr: 'دولار بليز', symbol: 'BZD', ratePerUsd: 2.01, decimals: 2 },
  { code: 'GYD', nameEn: 'Guyanese Dollar', nameAr: 'دولار غيانا', symbol: 'GYD', ratePerUsd: 209, decimals: 0 },
  { code: 'SRD', nameEn: 'Surinamese Dollar', nameAr: 'دولار سورينام', symbol: 'SRD', ratePerUsd: 34.8, decimals: 2 },
  { code: 'CUP', nameEn: 'Cuban Peso', nameAr: 'البيزو الكوبي', symbol: 'CUP', ratePerUsd: 24.0, decimals: 2 },
  { code: 'ANG', nameEn: 'Netherlands Antillean Guilder', nameAr: 'غيلدر أنتيلي', symbol: 'ANG', ratePerUsd: 1.79, decimals: 2 },
  { code: 'AWG', nameEn: 'Aruban Florin', nameAr: 'فلورين أروبا', symbol: 'AWG', ratePerUsd: 1.79, decimals: 2 },
  { code: 'XCD', nameEn: 'East Caribbean Dollar', nameAr: 'دولار شرق الكاريبي', symbol: 'EC$', ratePerUsd: 2.70, decimals: 2 },
  { code: 'KYD', nameEn: 'Cayman Islands Dollar', nameAr: 'دولار جزر كايمان', symbol: 'KYD', ratePerUsd: 0.83, decimals: 2 },
  { code: 'BMD', nameEn: 'Bermudian Dollar', nameAr: 'دولار برمودا', symbol: 'BMD', ratePerUsd: 1.0, decimals: 2 },
  // Africa
  { code: 'ZAR', nameEn: 'South African Rand', nameAr: 'الراند الجنوب أفريقي', symbol: 'ZAR', ratePerUsd: 17.8, decimals: 2 },
  { code: 'NGN', nameEn: 'Nigerian Naira', nameAr: 'النيرة النيجيرية', symbol: '₦', ratePerUsd: 1650, decimals: 0 },
  { code: 'KES', nameEn: 'Kenyan Shilling', nameAr: 'الشلن الكيني', symbol: 'KES', ratePerUsd: 129, decimals: 0 },
  { code: 'GHS', nameEn: 'Ghanaian Cedi', nameAr: 'السيدي الغاني', symbol: '₵', ratePerUsd: 16.2, decimals: 2 },
  { code: 'ETB', nameEn: 'Ethiopian Birr', nameAr: 'البير الإثيوبي', symbol: 'ETB', ratePerUsd: 121, decimals: 2 },
  { code: 'TZS', nameEn: 'Tanzanian Shilling', nameAr: 'الشلن التنزاني', symbol: 'TZS', ratePerUsd: 2680, decimals: 0 },
  { code: 'UGX', nameEn: 'Ugandan Shilling', nameAr: 'الشلن الأوغندي', symbol: 'UGX', ratePerUsd: 3670, decimals: 0 },
  { code: 'RWF', nameEn: 'Rwandan Franc', nameAr: 'الفرنك الرواندي', symbol: 'RWF', ratePerUsd: 1365, decimals: 0 },
  { code: 'XOF', nameEn: 'West African CFA Franc', nameAr: 'فرنك غرب أفريقيا', symbol: 'CFA', ratePerUsd: 604, decimals: 0 },
  { code: 'XAF', nameEn: 'Central African CFA Franc', nameAr: 'فرنك وسط أفريقيا', symbol: 'FCFA', ratePerUsd: 604, decimals: 0 },
  { code: 'MZN', nameEn: 'Mozambican Metical', nameAr: 'ميتيكال موزمبيق', symbol: 'MZN', ratePerUsd: 63.9, decimals: 2 },
  { code: 'AOA', nameEn: 'Angolan Kwanza', nameAr: 'كوانزا أنغولا', symbol: 'AOA', ratePerUsd: 912, decimals: 0 },
  { code: 'ZMW', nameEn: 'Zambian Kwacha', nameAr: 'كواشا زامبيا', symbol: 'ZMW', ratePerUsd: 26.8, decimals: 2 },
  { code: 'BWP', nameEn: 'Botswana Pula', nameAr: 'بولا بوتسوانا', symbol: 'BWP', ratePerUsd: 13.4, decimals: 2 },
  { code: 'NAD', nameEn: 'Namibian Dollar', nameAr: 'دولار ناميبيا', symbol: 'NAD', ratePerUsd: 17.8, decimals: 2 },
  { code: 'MUR', nameEn: 'Mauritian Rupee', nameAr: 'روبية موريشيوس', symbol: 'MUR', ratePerUsd: 46.2, decimals: 2 },
  { code: 'SCR', nameEn: 'Seychellois Rupee', nameAr: 'روبية سيشل', symbol: 'SCR', ratePerUsd: 13.8, decimals: 2 },
  { code: 'MGA', nameEn: 'Malagasy Ariary', nameAr: 'أرياري مدغشقر', symbol: 'MGA', ratePerUsd: 4630, decimals: 0 },
  { code: 'CDF', nameEn: 'Congolese Franc', nameAr: 'الفرنك الكونغولي', symbol: 'CDF', ratePerUsd: 2850, decimals: 0 },
  { code: 'BIF', nameEn: 'Burundian Franc', nameAr: 'فرنك بوروندي', symbol: 'BIF', ratePerUsd: 2890, decimals: 0 },
  { code: 'MWK', nameEn: 'Malawian Kwacha', nameAr: 'كواشا مالاوي', symbol: 'MWK', ratePerUsd: 1735, decimals: 0 },
  { code: 'LSL', nameEn: 'Lesotho Loti', nameAr: 'لوتي ليسوتو', symbol: 'LSL', ratePerUsd: 17.8, decimals: 2 },
  { code: 'SZL', nameEn: 'Swazi Lilangeni', nameAr: 'ليلانغيني إسواتيني', symbol: 'SZL', ratePerUsd: 17.8, decimals: 2 },
  { code: 'CVE', nameEn: 'Cape Verdean Escudo', nameAr: 'إسكودو الرأس الأخضر', symbol: 'CVE', ratePerUsd: 101.5, decimals: 2 },
  { code: 'STN', nameEn: 'Sao Tome Dobra', nameAr: 'دوبرا ساو تومي', symbol: 'STN', ratePerUsd: 22.5, decimals: 2 },
  { code: 'SLL', nameEn: 'Sierra Leonean Leone', nameAr: 'ليون سيراليون', symbol: 'SLE', ratePerUsd: 22.5, decimals: 2 },
  { code: 'GMD', nameEn: 'Gambian Dalasi', nameAr: 'دالاسي غامبيا', symbol: 'GMD', ratePerUsd: 70.5, decimals: 2 },
  { code: 'GNF', nameEn: 'Guinean Franc', nameAr: 'الفرنك الغيني', symbol: 'GNF', ratePerUsd: 8600, decimals: 0 },
  { code: 'LRD', nameEn: 'Liberian Dollar', nameAr: 'الدولار الليبيري', symbol: 'LRD', ratePerUsd: 192, decimals: 0 },
  { code: 'ERN', nameEn: 'Eritrean Nakfa', nameAr: 'ناكفا إريتريا', symbol: 'ERN', ratePerUsd: 15, decimals: 2 },
  { code: 'SSP', nameEn: 'South Sudanese Pound', nameAr: 'جنيه جنوب السودان', symbol: 'SSP', ratePerUsd: 3300, decimals: 0 },
  // Oceania
  { code: 'AUD', nameEn: 'Australian Dollar', nameAr: 'الدولار الأسترالي', symbol: 'A$', ratePerUsd: 1.52, decimals: 2 },
  { code: 'NZD', nameEn: 'New Zealand Dollar', nameAr: 'الدولار النيوزيلندي', symbol: 'NZ$', ratePerUsd: 1.67, decimals: 2 },
  { code: 'FJD', nameEn: 'Fijian Dollar', nameAr: 'دولار فيجي', symbol: 'FJD', ratePerUsd: 2.24, decimals: 2 },
  { code: 'PGK', nameEn: 'Papua New Guinean Kina', nameAr: 'كينا بابوا غينيا', symbol: 'PGK', ratePerUsd: 3.98, decimals: 2 },
  { code: 'WST', nameEn: 'Samoan Tala', nameAr: 'تالا ساموا', symbol: 'WST', ratePerUsd: 2.74, decimals: 2 },
  { code: 'TOP', nameEn: 'Tongan Paanga', nameAr: 'بانغا تونغا', symbol: 'TOP', ratePerUsd: 2.34, decimals: 2 },
  { code: 'VUV', nameEn: 'Vanuatu Vatu', nameAr: 'فاتو فانواتو', symbol: 'VUV', ratePerUsd: 119, decimals: 0 },
  { code: 'SBD', nameEn: 'Solomon Islands Dollar', nameAr: 'دولار جزر سليمان', symbol: 'SBD', ratePerUsd: 8.42, decimals: 2 },
  { code: 'XPF', nameEn: 'CFP Franc', nameAr: 'فرنك المحيط الهادئ', symbol: 'XPF', ratePerUsd: 110, decimals: 0 },
];

// Dynamically append any additional ISO 4217 currency codes supported by Intl runtime
export const WORLD_CURRENCIES: WorldCurrencyOption[] = (() => {
  const known = new Map<string, WorldCurrencyOption>();
  for (const c of BASE_WORLD_CURRENCIES) {
    known.set(c.code, c);
  }
  try {
    const intlSupported = (
      Intl as unknown as { supportedValuesOf?: (key: string) => string[] }
    ).supportedValuesOf?.('currency');
    if (Array.isArray(intlSupported)) {
      const displayEn = new Intl.DisplayNames(['en'], { type: 'currency' });
      const displayAr = new Intl.DisplayNames(['ar'], { type: 'currency' });
      for (const rawCode of intlSupported) {
        const code = String(rawCode).toUpperCase();
        if (!known.has(code) && /^[A-Z]{3}$/.test(code)) {
          known.set(code, {
            code,
            nameEn: displayEn.of(code) || code,
            nameAr: displayAr.of(code) || code,
            symbol: code,
            ratePerUsd: 1,
            decimals: 2,
          });
        }
      }
    }
  } catch {
    // Ignore unsupported Intl.supportedValuesOf
  }
  return Array.from(known.values());
})();

export const LANGUAGE_MAP = new Map<string, WorldLanguageOption>(
  WORLD_LANGUAGES.map((l) => [l.code, l]),
);

export const CURRENCY_MAP = new Map<string, WorldCurrencyOption>(
  WORLD_CURRENCIES.map((c) => [c.code, c]),
);

const LIVE_FX_STORAGE_KEY = 'omnimarket_fx_rates_v2';
const FX_TTL_MS = 15 * 60 * 1000;

let runtimeFxRates: Record<string, number> = {};
try {
  const raw = typeof window !== 'undefined' ? localStorage.getItem(LIVE_FX_STORAGE_KEY) : null;
  if (raw) {
    const parsed = JSON.parse(raw) as { ts?: number; rates?: Record<string, number> };
    if (parsed?.rates && typeof parsed.ts === 'number' && Date.now() - parsed.ts < FX_TTL_MS) {
      runtimeFxRates = parsed.rates;
    }
  }
} catch {
  // Ignore cache errors
}

export function getRuntimeFxRates(): Record<string, number> {
  return runtimeFxRates;
}

export async function refreshLiveExchangeRates(signal?: AbortSignal): Promise<Record<string, number>> {
  const applyNormalizedRates = (rawRates: Record<string, number>) => {
    const nextRates: Record<string, number> = {};
    for (const [k, v] of Object.entries(rawRates)) {
      if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
        nextRates[k.toUpperCase()] = v;
      }
    }
    nextRates.USD = 1;
    if (!nextRates.DZD) nextRates.DZD = DA_PER_USD;
    if (!nextRates.AED) nextRates.AED = AED_PER_USD;
    runtimeFxRates = nextRates;
    try {
      localStorage.setItem(
        LIVE_FX_STORAGE_KEY,
        JSON.stringify({ ts: Date.now(), rates: nextRates }),
      );
    } catch {
      // Ignore storage write errors
    }
    return nextRates;
  };

  try {
    const localRes = await fetch('/api/fx-rates', { signal });
    if (localRes.ok) {
      const data = (await localRes.json()) as { result?: string; rates?: Record<string, number> };
      if (data?.result === 'success' && data.rates && Object.keys(data.rates).length > 5) {
        return applyNormalizedRates(data.rates);
      }
    }
  } catch {
    // Fall back to public FX endpoint
  }

  try {
    const res = await fetch('https://open.er-api.com/v6/latest/USD', { signal });
    if (res.ok) {
      const data = (await res.json()) as { result?: string; rates?: Record<string, number> };
      if (data?.result === 'success' && data.rates && typeof data.rates === 'object') {
        return applyNormalizedRates(data.rates);
      }
    }
  } catch {
    // Try secondary public FX endpoint
  }

  try {
    const secRes = await fetch('https://latest.currency-api.pages.dev/v1/currencies/usd.json', { signal });
    if (secRes.ok) {
      const data = (await secRes.json()) as { usd?: Record<string, number> };
      if (data?.usd && typeof data.usd === 'object') {
        return applyNormalizedRates(data.usd);
      }
    }
  } catch {
    // Offline or blocked - keep built-in verified bank rates
  }
  return runtimeFxRates;
}

export function getCurrencyOption(code: string): WorldCurrencyOption {
  const upper = String(code || 'USD').toUpperCase();
  const base = CURRENCY_MAP.get(upper);
  const liveRate = runtimeFxRates[upper];
  if (base) {
    return typeof liveRate === 'number' && Number.isFinite(liveRate) && liveRate > 0
      ? { ...base, ratePerUsd: liveRate }
      : base;
  }
  return {
    code: upper,
    nameEn: upper,
    nameAr: upper,
    symbol: upper,
    ratePerUsd: liveRate || 1,
    decimals: 2,
  };
}

export function getCurrencyRatePerUsd(
  code: string,
  overrideRates?: Record<string, number>,
): number {
  const upper = String(code || 'USD').toUpperCase();
  if (upper === 'USD') return 1;
  const fromOverride = overrideRates?.[upper];
  if (typeof fromOverride === 'number' && Number.isFinite(fromOverride) && fromOverride > 0) {
    return fromOverride;
  }
  const fromRuntime = runtimeFxRates[upper];
  if (typeof fromRuntime === 'number' && Number.isFinite(fromRuntime) && fromRuntime > 0) {
    return fromRuntime;
  }
  return CURRENCY_MAP.get(upper)?.ratePerUsd ?? 1;
}

export function getLanguageOption(code: string): WorldLanguageOption {
  const clean = String(code || 'ar').trim();
  return (
    LANGUAGE_MAP.get(clean) ||
    LANGUAGE_MAP.get(clean.split('-')[0].toLowerCase()) ||
    WORLD_LANGUAGES[0]
  );
}

export function isRtlLang(lang: string): boolean {
  return getLanguageOption(lang).dir === 'rtl';
}

export function isArabicLang(lang: string): boolean {
  return String(lang || '').toLowerCase() === 'ar';
}

export function formatAmountInCurrency(
  amount: number,
  currencyCode: string,
): string {
  const upper = String(currencyCode || 'USD').toUpperCase();
  const safeAmount = Number.isFinite(amount) && amount > 0 ? amount : 0;

  if (upper === 'DZD') {
    if (safeAmount <= 0) return '0.00 DA';
    return `${new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(safeAmount)} DA`;
  }

  if (upper === 'USD') {
    return `$${new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(safeAmount)}`;
  }

  const meta = getCurrencyOption(upper);
  const formattedNumber = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: meta.decimals,
    maximumFractionDigits: meta.decimals,
  }).format(safeAmount);

  if (['EUR', 'GBP', 'TRY', 'INR', 'JPY', 'CNY', 'KRW', 'RUB', 'UAH', 'THB', 'VND', 'PHP', 'PLN', 'ILS', 'BRL', 'CAD', 'AUD', 'NZD', 'HKD', 'SGD'].includes(upper)) {
    try {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: upper,
        currencyDisplay: 'narrowSymbol',
        minimumFractionDigits: meta.decimals,
        maximumFractionDigits: meta.decimals,
      }).format(safeAmount);
    } catch {
      return `${meta.symbol}${formattedNumber}`;
    }
  }

  return `${formattedNumber} ${upper}`;
}

export function formatUsdInCurrency(
  usdAmount: number,
  currencyCode: string,
  overrideRates?: Record<string, number>,
): string {
  const upper = String(currencyCode || 'USD').toUpperCase();
  const safeUsd = Number.isFinite(usdAmount) && usdAmount > 0 ? usdAmount : 0;
  const rate = getCurrencyRatePerUsd(upper, overrideRates);
  return formatAmountInCurrency(safeUsd * rate, upper);
}

export const COUNTRY_TO_LANG: Record<string, string> = {
  DZ: 'ar', MA: 'ar', TN: 'ar', LY: 'ar', EG: 'ar', SA: 'ar', AE: 'ar', QA: 'ar',
  KW: 'ar', BH: 'ar', OM: 'ar', JO: 'ar', LB: 'ar', IQ: 'ar', SY: 'ar', YE: 'ar',
  SD: 'ar', MR: 'ar', PS: 'ar', SO: 'ar', DJ: 'ar', KM: 'ar',
  US: 'en', GB: 'en', CA: 'en', AU: 'en', NZ: 'en', IE: 'en', SG: 'en', ZA: 'en', NG: 'en', GH: 'en',
  FR: 'fr', BE: 'fr', MC: 'fr', SN: 'fr', CI: 'fr', ML: 'fr', CM: 'fr', LU: 'fr',
  ES: 'es', MX: 'es', AR: 'es', CO: 'es', CL: 'es', PE: 'es', VE: 'es', EC: 'es',
  UY: 'es', BO: 'es', PY: 'es', GT: 'es', HN: 'es', NI: 'es', CR: 'es', PA: 'es', DO: 'es', CU: 'es',
  DE: 'de', AT: 'de', CH: 'de',
  IT: 'it', PT: 'pt', BR: 'pt', AO: 'pt', MZ: 'pt',
  TR: 'tr', RU: 'ru', BY: 'ru', UA: 'uk',
  CN: 'zh', TW: 'zh-TW', HK: 'zh-TW', MO: 'zh-TW',
  JP: 'ja', KR: 'ko', IN: 'hi', PK: 'ur', IR: 'fa', BD: 'bn',
  ID: 'id', MY: 'ms', NL: 'nl', PL: 'pl', SE: 'sv', NO: 'no', DK: 'da',
  FI: 'fi', GR: 'el', CY: 'el', CZ: 'cs', RO: 'ro', MD: 'ro', HU: 'hu', TH: 'th', VN: 'vi',
  PH: 'fil', KE: 'sw', TZ: 'sw', UG: 'sw', ET: 'am', BG: 'bg', RS: 'sr', HR: 'hr',
  SK: 'sk', AZ: 'az', KZ: 'kk', UZ: 'uz', GE: 'ka', IL: 'he',
};

export const COUNTRY_TO_CURRENCY: Record<string, string> = {
  DZ: 'DZD', AE: 'AED', SA: 'SAR', QA: 'QAR', KW: 'KWD', BH: 'BHD', OM: 'OMR',
  JO: 'JOD', EG: 'EGP', MA: 'MAD', TN: 'TND', LY: 'LYD', IQ: 'IQD', LB: 'LBP',
  SY: 'SYP', YE: 'YER', SD: 'SDG', MR: 'MRU', PS: 'JOD', SO: 'SOS', DJ: 'DJF', KM: 'KMF',
  US: 'USD', GB: 'GBP', CA: 'CAD', AU: 'AUD', NZ: 'NZD', CH: 'CHF', TR: 'TRY',
  RU: 'RUB', BY: 'BYN', UA: 'UAH', CN: 'CNY', TW: 'TWD', HK: 'HKD', MO: 'MOP',
  JP: 'JPY', KR: 'KRW', IN: 'INR', PK: 'PKR', IR: 'IRR', AF: 'AFN', BD: 'BDT',
  LK: 'LKR', NP: 'NPR', MV: 'MVR', MN: 'MNT', MM: 'MMK', KH: 'KHR', LA: 'LAK',
  ID: 'IDR', MY: 'MYR', SG: 'SGD', BN: 'BND', PL: 'PLN', SE: 'SEK', NO: 'NOK',
  DK: 'DKK', IS: 'ISK', CZ: 'CZK', RO: 'RON', MD: 'MDL', HU: 'HUF', BG: 'BGN',
  RS: 'RSD', BA: 'BAM', MK: 'MKD', AL: 'ALL', AZ: 'AZN', GE: 'GEL', AM: 'AMD',
  KZ: 'KZT', UZ: 'UZS', KG: 'KGS', TJ: 'TJS', TM: 'TMT', TH: 'THB', VN: 'VND',
  PH: 'PHP', IL: 'ILS', KE: 'KES', TZ: 'TZS', UG: 'UGX', RW: 'RWF', NG: 'NGN',
  ZA: 'ZAR', GH: 'GHS', ET: 'ETB', MZ: 'MZN', AO: 'AOA', ZM: 'ZMW', BW: 'BWP',
  NA: 'NAD', MU: 'MUR', SC: 'SCR', MG: 'MGA', CD: 'CDF', BI: 'BIF', MW: 'MWK',
  SN: 'XOF', CI: 'XOF', ML: 'XOF', BF: 'XOF', NE: 'XOF', TG: 'XOF', BJ: 'XOF',
  CM: 'XAF', GA: 'XAF', CG: 'XAF', TD: 'XAF', CF: 'XAF', GQ: 'XAF',
  BR: 'BRL', MX: 'MXN', AR: 'ARS', CL: 'CLP', CO: 'COP', PE: 'PEN', UY: 'UYU',
  BO: 'BOB', PY: 'PYG', VE: 'VES', GT: 'GTQ', HN: 'HNL', NI: 'NIO', CR: 'CRC',
  PA: 'PAB', DO: 'DOP', JM: 'JMD', TT: 'TTD', HT: 'HTG', BB: 'BBD', BS: 'BSD',
  EC: 'USD', PR: 'USD', SV: 'USD',
  FR: 'EUR', DE: 'EUR', ES: 'EUR', IT: 'EUR', PT: 'EUR', NL: 'EUR', BE: 'EUR',
  AT: 'EUR', IE: 'EUR', FI: 'EUR', GR: 'EUR', SK: 'EUR', HR: 'EUR', SI: 'EUR',
  EE: 'EUR', LV: 'EUR', LT: 'EUR', LU: 'EUR', MT: 'EUR', CY: 'EUR', MC: 'EUR',
};

export const TIMEZONE_TO_COUNTRY: Record<string, string> = {
  // Arab World & Middle East
  'Africa/Cairo': 'EG',
  'Asia/Baghdad': 'IQ',
  'Asia/Riyadh': 'SA',
  'Asia/Dubai': 'AE',
  'Africa/Algiers': 'DZ',
  'Africa/Casablanca': 'MA',
  'Africa/El_Aaiun': 'MA',
  'Africa/Tunis': 'TN',
  'Africa/Tripoli': 'LY',
  'Asia/Kuwait': 'KW',
  'Asia/Qatar': 'QA',
  'Asia/Bahrain': 'BH',
  'Asia/Muscat': 'OM',
  'Asia/Amman': 'JO',
  'Asia/Beirut': 'LB',
  'Asia/Damascus': 'SY',
  'Asia/Aden': 'YE',
  'Asia/Gaza': 'PS',
  'Asia/Hebron': 'PS',
  'Africa/Khartoum': 'SD',
  'Africa/Nouakchott': 'MR',
  'Africa/Mogadishu': 'SO',
  'Africa/Djibouti': 'DJ',
  'Indian/Comoro': 'KM',
  // Europe & Turkey
  'Europe/Istanbul': 'TR',
  'Asia/Istanbul': 'TR',
  'Europe/London': 'GB',
  'Europe/Paris': 'FR',
  'Europe/Berlin': 'DE',
  'Europe/Busingen': 'DE',
  'Europe/Madrid': 'ES',
  'Atlantic/Canary': 'ES',
  'Europe/Rome': 'IT',
  'Europe/Lisbon': 'PT',
  'Atlantic/Azores': 'PT',
  'Europe/Amsterdam': 'NL',
  'Europe/Brussels': 'BE',
  'Europe/Zurich': 'CH',
  'Europe/Vienna': 'AT',
  'Europe/Dublin': 'IE',
  'Europe/Warsaw': 'PL',
  'Europe/Prague': 'CZ',
  'Europe/Budapest': 'HU',
  'Europe/Bucharest': 'RO',
  'Europe/Sofia': 'BG',
  'Europe/Athens': 'GR',
  'Europe/Stockholm': 'SE',
  'Europe/Oslo': 'NO',
  'Europe/Copenhagen': 'DK',
  'Europe/Helsinki': 'FI',
  'Europe/Kiev': 'UA',
  'Europe/Kyiv': 'UA',
  'Europe/Moscow': 'RU',
  'Europe/Samara': 'RU',
  'Asia/Yekaterinburg': 'RU',
  'Asia/Novosibirsk': 'RU',
  'Asia/Vladivostok': 'RU',
  'Europe/Minsk': 'BY',
  'Europe/Belgrade': 'RS',
  'Europe/Zagreb': 'HR',
  'Europe/Bratislava': 'SK',
  'Europe/Ljubljana': 'SI',
  'Asia/Baku': 'AZ',
  'Asia/Tbilisi': 'GE',
  'Asia/Yerevan': 'AM',
  'Asia/Almaty': 'KZ',
  'Asia/Tashkent': 'UZ',
  // Asia & Oceania
  'Asia/Tehran': 'IR',
  'Asia/Jerusalem': 'IL',
  'Asia/Tel_Aviv': 'IL',
  'Asia/Karachi': 'PK',
  'Asia/Kolkata': 'IN',
  'Asia/Calcutta': 'IN',
  'Asia/Dhaka': 'BD',
  'Asia/Colombo': 'LK',
  'Asia/Kathmandu': 'NP',
  'Asia/Bangkok': 'TH',
  'Asia/Ho_Chi_Minh': 'VN',
  'Asia/Saigon': 'VN',
  'Asia/Jakarta': 'ID',
  'Asia/Makassar': 'ID',
  'Asia/Jayapura': 'ID',
  'Asia/Kuala_Lumpur': 'MY',
  'Asia/Singapore': 'SG',
  'Asia/Manila': 'PH',
  'Asia/Shanghai': 'CN',
  'Asia/Chongqing': 'CN',
  'Asia/Hong_Kong': 'HK',
  'Asia/Taipei': 'TW',
  'Asia/Tokyo': 'JP',
  'Asia/Seoul': 'KR',
  'Australia/Sydney': 'AU',
  'Australia/Melbourne': 'AU',
  'Australia/Brisbane': 'AU',
  'Australia/Perth': 'AU',
  'Australia/Adelaide': 'AU',
  'Pacific/Auckland': 'NZ',
  // Americas & Africa
  'America/New_York': 'US',
  'America/Chicago': 'US',
  'America/Denver': 'US',
  'America/Los_Angeles': 'US',
  'America/Phoenix': 'US',
  'America/Anchorage': 'US',
  'Pacific/Honolulu': 'US',
  'America/Detroit': 'US',
  'America/Toronto': 'CA',
  'America/Vancouver': 'CA',
  'America/Montreal': 'CA',
  'America/Edmonton': 'CA',
  'America/Winnipeg': 'CA',
  'America/Halifax': 'CA',
  'America/Mexico_City': 'MX',
  'America/Monterrey': 'MX',
  'America/Tijuana': 'MX',
  'America/Sao_Paulo': 'BR',
  'America/Rio_Branco': 'BR',
  'America/Argentina/Buenos_Aires': 'AR',
  'America/Buenos_Aires': 'AR',
  'America/Santiago': 'CL',
  'America/Bogota': 'CO',
  'America/Lima': 'PE',
  'America/Caracas': 'VE',
  'Africa/Johannesburg': 'ZA',
  'Africa/Lagos': 'NG',
  'Africa/Nairobi': 'KE',
  'Africa/Accra': 'GH',
  'Africa/Addis_Ababa': 'ET',
  'Africa/Dakar': 'SN',
  'Africa/Abidjan': 'CI',
  'Africa/Kinshasa': 'CD',
  'Africa/Luanda': 'AO',
};

export type RegionZone =
  | 'arab-egypt'
  | 'arab-levant-iq'
  | 'arab-gulf'
  | 'arab-maghreb'
  | 'europe'
  | 'americas'
  | 'asia'
  | 'africa'
  | 'oceania';

export type MainStoreSectionId =
  | 'latest'
  | 'featured'
  | 'more'
  | 'womens-fashion'
  | 'extra'
  | 'mobile-phones'
  | 'gaming-pc'
  | 'ai'
  | 'workshop';

export function countryCodeToFlag(countryCode: string): string {
  const upper = String(countryCode || '').trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(upper)) return '🌐';
  const base = 0x1f1e6 - 65;
  return String.fromCodePoint(
    base + upper.charCodeAt(0),
    base + upper.charCodeAt(1),
  );
}

const REGION_NAME_AR_OVERRIDES: Record<string, string> = {
  EG: 'مصر',
  IQ: 'العراق',
  SA: 'السعودية',
  AE: 'الإمارات',
  DZ: 'الجزائر',
  MA: 'المغرب',
  TN: 'تونس',
  LY: 'ليبيا',
  KW: 'الكويت',
  QA: 'قطر',
  BH: 'البحرين',
  OM: 'عُمان',
  JO: 'الأردن',
  LB: 'لبنان',
  SY: 'سوريا',
  YE: 'اليمن',
  PS: 'فلسطين',
  SD: 'السودان',
  US: 'أمريكا',
  GB: 'بريطانيا',
  FR: 'فرنسا',
  DE: 'ألمانيا',
  TR: 'تركيا',
};

export function getCountryDisplayName(countryCode: string, uiLang: string): string {
  const upper = String(countryCode || '').trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(upper)) return isArabicLang(uiLang) ? 'عالمي' : 'Global';
  if (isArabicLang(uiLang) && REGION_NAME_AR_OVERRIDES[upper]) {
    return REGION_NAME_AR_OVERRIDES[upper];
  }
  try {
    const dn = new Intl.DisplayNames([isArabicLang(uiLang) ? 'ar' : uiLang || 'en'], {
      type: 'region',
    });
    return dn.of(upper) || upper;
  } catch {
    return upper;
  }
}

export function getRegionZone(countryCode: string): RegionZone {
  const upper = String(countryCode || '').trim().toUpperCase();
  if (upper === 'EG' || upper === 'SD') return 'arab-egypt';
  if (['IQ', 'JO', 'LB', 'SY', 'PS'].includes(upper)) return 'arab-levant-iq';
  if (['SA', 'AE', 'KW', 'QA', 'BH', 'OM', 'YE'].includes(upper)) return 'arab-gulf';
  if (['DZ', 'MA', 'TN', 'LY', 'MR'].includes(upper)) return 'arab-maghreb';
  if (['US', 'CA', 'MX', 'BR', 'AR', 'CL', 'CO', 'PE', 'VE', 'EC', 'UY', 'BO', 'PY', 'DO', 'GT', 'CR', 'PA'].includes(upper)) {
    return 'americas';
  }
  if (['AU', 'NZ', 'FJ', 'PG', 'WS', 'TO', 'VU', 'SB'].includes(upper)) return 'oceania';
  if (['NG', 'KE', 'ZA', 'GH', 'ET', 'TZ', 'UG', 'RW', 'SN', 'CI', 'CM', 'AO', 'ZM', 'BW', 'SO', 'DJ', 'KM'].includes(upper)) {
    return 'africa';
  }
  if (['JP', 'KR', 'CN', 'TW', 'HK', 'IN', 'PK', 'BD', 'ID', 'MY', 'SG', 'TH', 'VN', 'PH', 'IR', 'IL', 'KZ', 'UZ', 'AZ'].includes(upper)) {
    return 'asia';
  }
  return 'europe';
}

export function getPreferredSectionOrderForRegion(countryCode: string): MainStoreSectionId[] {
  const zone = getRegionZone(countryCode);
  if (zone === 'arab-gulf' || zone === 'arab-egypt' || zone === 'arab-levant-iq') {
    return ['latest', 'gaming-pc', 'featured', 'womens-fashion', 'extra', 'mobile-phones', 'more', 'ai', 'workshop'];
  }
  if (zone === 'americas' || zone === 'europe' || zone === 'asia' || zone === 'oceania') {
    return ['ai', 'latest', 'womens-fashion', 'featured', 'extra', 'mobile-phones', 'gaming-pc', 'more', 'workshop'];
  }
  return ['latest', 'womens-fashion', 'featured', 'more', 'extra', 'mobile-phones', 'gaming-pc', 'ai', 'workshop'];
}

export function formatExchangeRateSummary(
  currencyCode: string,
  overrideRates?: Record<string, number>,
): string {
  const upper = String(currencyCode || 'USD').toUpperCase();
  if (upper === 'USD') return '1 USD = 1.00 USD';
  const rate = getCurrencyRatePerUsd(upper, overrideRates);
  const meta = getCurrencyOption(upper);
  const decimals = rate >= 1000 ? 0 : meta.decimals;
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(rate);
  return `1 USD ≈ ${formatted} ${upper}`;
}

export type UiTextKey =
  | 'nav_home'
  | 'nav_imported'
  | 'nav_stores'
  | 'nav_local'
  | 'nav_perfumes_noon'
  | 'nav_temu'
  | 'nav_games'
  | 'nav_departments'
  | 'nav_contact'
  | 'nav_privacy'
  | 'nav_blog'
  | 'nav_saved'
  | 'hero_badge'
  | 'hero_title'
  | 'hero_subtitle'
  | 'hero_cta'
  | 'hero_cta_imported'
  | 'hero_cta_local'
  | 'order_now'
  | 'btn_order_now'
  | 'order_on_noon'
  | 'quick_view'
  | 'btn_view'
  | 'compare'
  | 'add_compare'
  | 'added_compare'
  | 'save'
  | 'saved'
  | 'share_link'
  | 'copied'
  | 'close'
  | 'price'
  | 'section'
  | 'category'
  | 'origin_imported'
  | 'origin_local'
  | 'best_price'
  | 'back_to_main'
  | 'show_all'
  | 'compact_strip'
  | 'all'
  | 'reset_filters'
  | 'search_placeholder'
  | 'lang_picker_title'
  | 'currency_picker_title'
  | 'search_language'
  | 'search_currency'
  | 'auto_currency_hint'
  | 'auto_region_btn'
  | 'region_presets_title'
  | 'sec_latest'
  | 'sec_featured'
  | 'sec_more'
  | 'sec_womens_fashion'
  | 'sec_extra'
  | 'sec_mobile_phones'
  | 'sec_workshop'
  | 'sec_gaming_pc'
  | 'sec_ai'
  | 'sec_local_fashion'
  | 'sec_local_home'
  | 'sec_local_crafts'
  | 'sec_local_daily';

export const UI_TRANSLATIONS: Record<string, Partial<Record<UiTextKey, string>>> = {
  ar: {
    nav_home: 'الرئيسية',
    nav_imported: 'المنتجات المستوردة',
    nav_stores: 'تصنيف المتاجر',
    nav_local: 'المنتجات المحلية',
    nav_perfumes_noon: 'عطور وعروض نون',
    nav_temu: 'منتجات Temu',
    nav_games: 'قسم الألعاب',
    nav_departments: 'الأقسام',
    nav_contact: 'اتصل بنا',
    nav_privacy: 'سياسة الخصوصية',
    nav_blog: 'المدونة',
    nav_saved: 'المفضلة',
    hero_badge: 'سوق شامل ومتكامل',
    hero_title: 'السوق الشامل للمنتجات المحلية والمستوردة في مكان واحد',
    hero_cta_imported: 'تصفح المنتجات المستوردة',
    hero_cta_local: 'قسم المنتجات المحلية',
    order_now: 'اطلب الآن',
    order_on_noon: 'اطلب من نون',
    quick_view: 'معاينة',
    compare: 'مقارنة',
    add_compare: 'إضافة للمقارنة',
    added_compare: 'مضاف لقائمة المقارنة',
    save: 'حفظ',
    saved: 'بالمفضلة',
    share_link: 'مشاركة الرابط',
    copied: 'تم النسخ!',
    close: 'إغلاق',
    price: 'السعر',
    section: 'القسم',
    category: 'الفئة',
    origin_imported: 'مستورد',
    origin_local: 'منتج محلي',
    best_price: 'أفضل سعر',
    back_to_main: 'العودة إلى المتجر الرئيسي',
    show_all: 'عرض الكل',
    compact_strip: 'شريط أفقي',
    all: 'الكل',
    reset_filters: 'إعادة ضبط الفلاتر',
    lang_picker_title: 'جميع لغات العالم',
    currency_picker_title: 'جميع عملات العالم',
    search_language: 'ابحث عن أي لغة...',
    search_currency: 'ابحث عن أي عملة (DZD, USD, EUR, SAR...)',
    auto_currency_hint: 'تتغير اللغة والعملة وسعر الصرف وتخطيط المتجر تلقائياً حسب بلدك، ويمكنك التبديل يدوياً في أي وقت.',
    auto_region_btn: 'تلقائي حسب بلدك',
    region_presets_title: 'اختيار سريع حسب البلد والمنطقة',
    sec_latest: 'Comfort & Style',
    sec_featured: 'Touch of Style',
    sec_more: 'T-Shirts Hub',
    sec_womens_fashion: "Women's Fashion",
    sec_extra: 'Tech & Gadgets',
    sec_mobile_phones: 'Mobile Phones & Accessories',
    sec_workshop: 'Tools & Hardware',
    sec_gaming_pc: 'Computers & Gaming',
    sec_ai: 'منتجات AI',
    sec_local_fashion: 'أزياء وأحذية محلية',
    sec_local_home: 'إلكترونيات ومنزل محلي',
    sec_local_crafts: 'صناعات تقليدية',
    sec_local_daily: 'مستلزمات يومية محلية',
  },
  en: {
    nav_home: 'Home',
    nav_imported: 'Imported',
    nav_stores: 'Store Brands',
    nav_local: 'Local',
    nav_perfumes_noon: 'Perfumes & Noon',
    nav_temu: 'Temu Products',
    nav_games: 'Games Section',
    nav_departments: 'Departments',
    nav_contact: 'Contact Us',
    nav_privacy: 'Privacy Policy',
    nav_blog: 'Blog',
    nav_saved: 'Saved',
    hero_badge: 'All-in-One Global Store',
    hero_title: 'Your All-in-One Marketplace for Global & Local Picks',
    hero_cta_imported: 'Browse Imported Products',
    hero_cta_local: 'Local Products Section',
    order_now: 'Order Now',
    order_on_noon: 'Order on Noon',
    quick_view: 'View',
    compare: 'Compare',
    add_compare: 'Add to Compare',
    added_compare: 'Added to Comparison Tray',
    save: 'Save',
    saved: 'Saved',
    share_link: 'Share Link',
    copied: 'Copied!',
    close: 'Close',
    price: 'Price',
    section: 'Section',
    category: 'Category',
    origin_imported: 'Imported',
    origin_local: 'Local Product',
    best_price: 'Best Price',
    back_to_main: 'Back to Main Store',
    show_all: 'Show All',
    compact_strip: 'Compact Strip',
    all: 'All',
    reset_filters: 'Reset Filters',
    lang_picker_title: 'All World Languages',
    currency_picker_title: 'All World Currencies',
    search_language: 'Search any language...',
    search_currency: 'Search any currency (USD, EUR, DZD, SAR...)',
    auto_currency_hint: 'Language, currency, exchange rate & layout adapt automatically to your country — or customize anytime.',
    auto_region_btn: 'Auto by Location',
    region_presets_title: 'Quick Country & Region Switch',
    sec_latest: 'Comfort & Style',
    sec_featured: 'Touch of Style',
    sec_more: 'T-Shirts Hub',
    sec_womens_fashion: "Women's Fashion",
    sec_extra: 'Tech & Gadgets',
    sec_mobile_phones: 'Mobile Phones & Accessories',
    sec_workshop: 'Tools & Hardware',
    sec_gaming_pc: 'Computers & Gaming',
    sec_ai: 'AI Products',
    sec_local_fashion: 'Local Fashion & Footwear',
    sec_local_home: 'Local Electronics & Home',
    sec_local_crafts: 'Traditional Crafts',
    sec_local_daily: 'Local Daily Essentials',
  },
  fr: {
    nav_home: 'Accueil',
    nav_imported: 'Importés',
    nav_stores: 'Boutiques',
    nav_local: 'Local',
    nav_perfumes_noon: 'Parfums & Noon',
    nav_games: 'Jeux',
    nav_departments: 'Rayons',
    nav_contact: 'Contact',
    nav_privacy: 'Confidentialité',
    nav_saved: 'Favoris',
    hero_badge: 'Boutique Mondiale Tout-en-Un',
    hero_title: 'Votre marché tout-en-un pour produits mondiaux et locaux',
    hero_cta_imported: 'Voir les produits importés',
    hero_cta_local: 'Produits locaux',
    order_now: 'Commander',
    order_on_noon: 'Commander sur Noon',
    quick_view: 'Aperçu',
    compare: 'Comparer',
    add_compare: 'Ajouter au comparateur',
    added_compare: 'Dans le comparateur',
    save: 'Enregistrer',
    saved: 'Enregistré',
    share_link: 'Partager',
    copied: 'Copié !',
    close: 'Fermer',
    price: 'Prix',
    section: 'Section',
    category: 'Catégorie',
    origin_imported: 'Importé',
    origin_local: 'Produit Local',
    best_price: 'Meilleur Prix',
    back_to_main: 'Retour à la boutique',
    show_all: 'Tout afficher',
    compact_strip: 'Vue compacte',
    all: 'Tout',
    reset_filters: 'Réinitialiser',
    lang_picker_title: 'Toutes les langues du monde',
    currency_picker_title: 'Toutes les devises du monde',
    search_language: 'Rechercher une langue...',
    search_currency: 'Rechercher une devise...',
    sec_latest: 'Comfort & Style',
    sec_featured: 'Touch of Style',
    sec_more: 'T-Shirts Hub',
    sec_extra: 'Tech & Gadgets',
    sec_mobile_phones: 'Mobile Phones & Accessories',
    sec_workshop: 'Tools & Hardware',
    sec_gaming_pc: 'Computers & Gaming',
    sec_ai: 'Produits IA',
  },
  es: {
    nav_home: 'Inicio',
    nav_imported: 'Importados',
    nav_stores: 'Tiendas',
    nav_local: 'Local',
    nav_perfumes_noon: 'Perfumes y Noon',
    nav_games: 'Juegos',
    nav_departments: 'Departamentos',
    nav_contact: 'Contacto',
    nav_privacy: 'Privacidad',
    nav_saved: 'Guardados',
    hero_badge: 'Tienda Global Todo en Uno',
    hero_title: 'Tu mercado todo en uno para productos globales y locales',
    hero_cta_imported: 'Explorar importados',
    hero_cta_local: 'Sección local',
    order_now: 'Pedir ahora',
    order_on_noon: 'Pedir en Noon',
    quick_view: 'Ver',
    compare: 'Comparar',
    add_compare: 'Añadir a comparar',
    added_compare: 'En comparación',
    save: 'Guardar',
    saved: 'Guardado',
    share_link: 'Compartir',
    copied: '¡Copiado!',
    close: 'Cerrar',
    price: 'Precio',
    section: 'Sección',
    category: 'Categoría',
    origin_imported: 'Importado',
    origin_local: 'Producto Local',
    best_price: 'Mejor Precio',
    back_to_main: 'Volver a la tienda',
    show_all: 'Ver todo',
    compact_strip: 'Tira compacta',
    all: 'Todo',
    reset_filters: 'Restablecer',
    lang_picker_title: 'Todos los idiomas del mundo',
    currency_picker_title: 'Todas las monedas del mundo',
    sec_latest: 'Comfort & Style',
    sec_featured: 'Touch of Style',
    sec_more: 'T-Shirts Hub',
    sec_extra: 'Tech & Gadgets',
    sec_mobile_phones: 'Mobile Phones & Accessories',
    sec_workshop: 'Tools & Hardware',
    sec_gaming_pc: 'Computers & Gaming',
    sec_ai: 'Productos de IA',
  },
  de: {
    nav_home: 'Startseite',
    nav_imported: 'Importiert',
    nav_stores: 'Markenshops',
    nav_local: 'Lokal',
    nav_perfumes_noon: 'Parfüms & Noon',
    nav_games: 'Spiele',
    nav_departments: 'Kategorien',
    nav_contact: 'Kontakt',
    nav_privacy: 'Datenschutz',
    nav_saved: 'Favoriten',
    hero_badge: 'Globaler All-in-One-Marktplatz',
    hero_title: 'Ihr Marktplatz für globale und lokale Top-Produkte',
    hero_cta_imported: 'Importierte Produkte',
    hero_cta_local: 'Lokale Produkte',
    order_now: 'Jetzt bestellen',
    order_on_noon: 'Bei Noon bestellen',
    quick_view: 'Ansehen',
    compare: 'Vergleichen',
    save: 'Merken',
    saved: 'Gemerkt',
    close: 'Schließen',
    price: 'Preis',
    section: 'Bereich',
    category: 'Kategorie',
    origin_imported: 'Importiert',
    origin_local: 'Lokales Produkt',
    best_price: 'Bester Preis',
    back_to_main: 'Zurück zum Hauptshop',
    all: 'Alle',
    sec_gaming_pc: 'Computers & Gaming',
    sec_ai: 'KI-Produkte',
    sec_workshop: 'Tools & Hardware',
  },
  it: {
    nav_home: 'Home',
    nav_imported: 'Importati',
    nav_stores: 'Negozi Brand',
    nav_local: 'Locale',
    nav_perfumes_noon: 'Profumi & Noon',
    nav_games: 'Giochi',
    nav_departments: 'Reparti',
    nav_contact: 'Contatti',
    nav_saved: 'Salvati',
    hero_badge: 'Negozio Globale Tutto in Uno',
    hero_title: 'Il tuo marketplace per prodotti globali e locali',
    order_now: 'Ordina ora',
    order_on_noon: 'Ordina su Noon',
    quick_view: 'Vedi',
    save: 'Salva',
    saved: 'Salvato',
    close: 'Chiudi',
    price: 'Prezzo',
    sec_gaming_pc: 'Computers & Gaming',
    sec_ai: 'Prodotti IA',
  },
  pt: {
    nav_home: 'Início',
    nav_imported: 'Importados',
    nav_stores: 'Lojas',
    nav_local: 'Local',
    nav_perfumes_noon: 'Perfumes & Noon',
    nav_games: 'Jogos',
    nav_departments: 'Departamentos',
    nav_contact: 'Contato',
    nav_saved: 'Salvos',
    hero_badge: 'Loja Global Tudo em Um',
    hero_title: 'Seu mercado completo de produtos globais e locais',
    order_now: 'Pedir agora',
    order_on_noon: 'Pedir no Noon',
    quick_view: 'Ver',
    save: 'Salvar',
    saved: 'Salvo',
    close: 'Fechar',
    price: 'Preço',
    sec_gaming_pc: 'Computers & Gaming',
    sec_ai: 'Produtos de IA',
  },
  tr: {
    nav_home: 'Ana Sayfa',
    nav_imported: 'İthal',
    nav_stores: 'Mağazalar',
    nav_local: 'Yerel',
    nav_perfumes_noon: 'Parfüm & Noon',
    nav_games: 'Oyunlar',
    nav_departments: 'Bölümler',
    nav_contact: 'İletişim',
    nav_saved: 'Favoriler',
    hero_badge: 'Hepsi Bir Arada Küresel Mağaza',
    hero_title: 'Küresel ve yerel ürünler için tek adres',
    order_now: 'Şimdi Sipariş Ver',
    order_on_noon: 'Noon’dan Sipariş Ver',
    quick_view: 'İncele',
    save: 'Kaydet',
    saved: 'Kaydedildi',
    close: 'Kapat',
    price: 'Fiyat',
    sec_gaming_pc: 'Computers & Gaming',
    sec_ai: 'Yapay Zeka Ürünleri',
  },
  ru: {
    nav_home: 'Главная',
    nav_imported: 'Импорт',
    nav_stores: 'Магазины',
    nav_local: 'Локальные',
    nav_perfumes_noon: 'Парфюм и Noon',
    nav_games: 'Игры',
    nav_departments: 'Разделы',
    nav_contact: 'Контакты',
    nav_saved: 'Избранное',
    hero_badge: 'Глобальный маркетплейс',
    hero_title: 'Ваш единый магазин мировых и локальных товаров',
    order_now: 'Заказать',
    order_on_noon: 'Заказать на Noon',
    quick_view: 'Обзор',
    save: 'Сохранить',
    saved: 'Сохранено',
    close: 'Закрыть',
    price: 'Цена',
    sec_gaming_pc: 'Computers & Gaming',
    sec_ai: 'ИИ-продукты',
  },
  zh: {
    nav_home: '首页',
    nav_imported: '进口商品',
    nav_stores: '合作品牌',
    nav_local: '本地优选',
    nav_perfumes_noon: '香水与 Noon',
    nav_games: '游戏专区',
    nav_departments: '商品分类',
    nav_contact: '联系我们',
    nav_saved: '收藏夹',
    hero_badge: '一站式全球购物商城',
    hero_title: '汇集全球好物与本地精选的一站式商城',
    order_now: '立即订购',
    order_on_noon: '在 Noon 订购',
    quick_view: '查看详情',
    save: '收藏',
    saved: '已收藏',
    close: '关闭',
    price: '价格',
    sec_gaming_pc: 'Computers & Gaming',
    sec_ai: 'AI 智能产品',
  },
  ja: {
    nav_home: 'ホーム',
    nav_imported: '輸入商品',
    nav_stores: 'ストア別',
    nav_local: 'ローカル',
    nav_perfumes_noon: '香水 & Noon',
    nav_games: 'ゲーム',
    nav_departments: 'カテゴリー',
    nav_contact: 'お問い合わせ',
    nav_saved: 'お気に入り',
    hero_badge: 'オールインワン総合ストア',
    hero_title: '世界の厳選アイテムとローカル商品をひとつに',
    order_now: '今すぐ注文',
    order_on_noon: 'Noonで注文',
    quick_view: '詳細を見る',
    save: '保存',
    saved: '保存済み',
    close: '閉じる',
    price: '価格',
    sec_gaming_pc: 'Computers & Gaming',
    sec_ai: 'AI 製品',
  },
  ko: {
    nav_home: '홈',
    nav_imported: '수입 상품',
    nav_stores: '브랜드관',
    nav_local: '로컬 상품',
    nav_perfumes_noon: '향수 & Noon',
    nav_games: '게임',
    nav_departments: '카테고리',
    nav_contact: '문의하기',
    nav_saved: '찜한 상품',
    hero_badge: '올인원 글로벌 마켓',
    hero_title: '글로벌 상품과 로컬 인기 상품을 한곳에서',
    order_now: '지금 주문하기',
    order_on_noon: 'Noon에서 주문',
    quick_view: '미리보기',
    save: '저장',
    saved: '저장됨',
    close: '닫기',
    price: '가격',
    sec_gaming_pc: 'Computers & Gaming',
    sec_ai: 'AI 제품',
  },
  hi: {
    nav_home: 'होम',
    nav_imported: 'इंपोर्टेड',
    nav_stores: 'स्टोर ब्रांड्स',
    nav_local: 'लोकल',
    nav_perfumes_noon: 'परफ्यूम और Noon',
    nav_games: 'गेम्स',
    nav_departments: 'विभाग',
    nav_contact: 'संपर्क करें',
    nav_saved: 'सेव किए गए',
    order_now: 'अभी ऑर्डर करें',
    quick_view: 'देखें',
    close: 'बंद करें',
    price: 'कीमत',
    sec_gaming_pc: 'Computers & Gaming',
  },
  ur: {
    nav_home: 'ہوم',
    nav_imported: 'درآمد شدہ',
    nav_stores: 'اسٹور برانڈز',
    nav_local: 'مقامی',
    nav_perfumes_noon: 'خوشبو اور نون',
    nav_games: 'گیمز',
    nav_departments: 'شعبہ جات',
    nav_contact: 'رابطہ کریں',
    nav_saved: 'پسندیدہ',
    order_now: 'ابھی آرڈر کریں',
    quick_view: 'معائنہ',
    close: 'بند کریں',
    price: 'قیمت',
    sec_gaming_pc: 'Computers & Gaming',
  },
  fa: {
    nav_home: 'خانه',
    nav_imported: 'وارداتی',
    nav_stores: 'فروشگاه‌ها',
    nav_local: 'محلی',
    nav_perfumes_noon: 'عطر و نون',
    nav_games: 'بازی‌ها',
    nav_departments: 'بخش‌ها',
    nav_contact: 'تماس با ما',
    nav_saved: 'علاقه‌مندی‌ها',
    order_now: 'سفارش دهید',
    quick_view: 'مشاهده',
    close: 'بستن',
    price: 'قیمت',
    sec_gaming_pc: 'Computers & Gaming',
  },
  id: {
    nav_home: 'Beranda',
    nav_imported: 'Impor',
    nav_stores: 'Toko Merek',
    nav_perfumes_noon: 'Parfum & Noon',
    nav_games: 'Game',
    nav_departments: 'Kategori',
    nav_contact: 'Hubungi Kami',
    nav_saved: 'Tersimpan',
    order_now: 'Pesan Sekarang',
    quick_view: 'Lihat',
    close: 'Tutup',
    price: 'Harga',
    sec_gaming_pc: 'Computers & Gaming',
  },
  nl: {
    nav_home: 'Home',
    nav_imported: 'Geïmporteerd',
    nav_stores: 'Merken',
    nav_perfumes_noon: 'Parfums & Noon',
    nav_games: 'Spellen',
    nav_departments: 'Afdelingen',
    nav_contact: 'Contact',
    nav_saved: 'Opgeslagen',
    order_now: 'Nu bestellen',
    quick_view: 'Bekijken',
    close: 'Sluiten',
    price: 'Prijs',
  },
  pl: {
    nav_home: 'Start',
    nav_imported: 'Importowane',
    nav_stores: 'Sklepy',
    nav_perfumes_noon: 'Perfumy & Noon',
    nav_games: 'Gry',
    nav_departments: 'Kategorie',
    nav_contact: 'Kontakt',
    nav_saved: 'Zapisane',
    order_now: 'Zamów teraz',
    quick_view: 'Podgląd',
    close: 'Zamknij',
    price: 'Cena',
  },
};

const UI_KEY_ALIASES: Partial<Record<UiTextKey, UiTextKey>> = {
  btn_order_now: 'order_now',
  btn_view: 'quick_view',
  hero_cta: 'hero_cta_imported',
};

export function tUi(lang: string, key: UiTextKey): string {
  const canonicalKey = UI_KEY_ALIASES[key] || key;
  const clean = String(lang || 'ar').trim();
  const base = clean.split('-')[0];
  const exactPack = UI_TRANSLATIONS[clean];
  if (exactPack?.[canonicalKey]) return exactPack[canonicalKey]!;
  const basePack = UI_TRANSLATIONS[base];
  if (basePack?.[canonicalKey]) return basePack[canonicalKey]!;
  if (clean === 'ar') {
    return UI_TRANSLATIONS.ar[canonicalKey] || UI_TRANSLATIONS.en[canonicalKey] || canonicalKey;
  }
  return UI_TRANSLATIONS.en[canonicalKey] || UI_TRANSLATIONS.ar[canonicalKey] || canonicalKey;
}
