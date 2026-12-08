export type StoreThemeId =
  | 'obsidian'
  | 'sapphire'
  | 'emerald'
  | 'amethyst'
  | 'ruby'
  | 'ocean'
  | 'rose'
  | 'sunset'
  | 'gold'
  | 'arctic'
  | 'light';

export const STORAGE_STORE_THEME_KEY = 'omnimarket_store_theme_v1';

export const VALID_STORE_THEMES: ReadonlySet<StoreThemeId> = new Set<StoreThemeId>([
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

export const STORE_THEME_METADATA: Record<
  StoreThemeId,
  { nameAr: string; nameEn: string; swatch: string }
> = {
  obsidian: { nameAr: 'الأوبسيديان الكلاسيكي', nameEn: 'Classic Obsidian', swatch: '#FF9900' },
  sapphire: { nameAr: 'الأزرق الياقوتي الملكي', nameEn: 'Royal Sapphire', swatch: '#3B82F6' },
  emerald: { nameAr: 'الأخضر الزمردي الفاخر', nameEn: 'Emerald Velvet', swatch: '#10B981' },
  amethyst: { nameAr: 'البنفسجي الملكي المضيء', nameEn: 'Royal Amethyst', swatch: '#A855F7' },
  ruby: { nameAr: 'الأحمر الياقوتي الدافئ', nameEn: 'Crimson Ruby', swatch: '#F43F5E' },
  ocean: { nameAr: 'التركواز المحيطي الساحر', nameEn: 'Ocean Teal', swatch: '#14B8A6' },
  rose: { nameAr: 'الوردي المخملي الأنيق', nameEn: 'Velvet Rose', swatch: '#EC4899' },
  sunset: { nameAr: 'الغروب الكهرماني المتوهج', nameEn: 'Sunset Amber', swatch: '#F97316' },
  gold: { nameAr: 'الذهبي الإمبراطوري الفاخر', nameEn: 'Imperial Gold', swatch: '#FBBF24' },
  arctic: { nameAr: 'النيلي الثلجي الهادئ', nameEn: 'Arctic Indigo', swatch: '#818CF8' },
  light: { nameAr: 'الوضع النهاري المشرق', nameEn: 'Bright Daylight', swatch: '#F8FAFC' },
};

export function normalizeClientStoreTheme(raw?: unknown): StoreThemeId | undefined {
  if (typeof raw !== 'string') return undefined;
  const clean = raw.trim().toLowerCase() as StoreThemeId;
  return VALID_STORE_THEMES.has(clean) ? clean : undefined;
}
