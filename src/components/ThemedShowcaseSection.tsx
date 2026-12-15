import { useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Sparkles, X, Zap } from 'lucide-react';
import {
  isArabicLang,
  isRtlLang,
  type StoreCurrency,
  type StoreLang,
  type TranslatedProductCopy,
} from '../data/i18n';
import type { Product } from '../data/products';
import { ProductCard } from './ProductCard';

export type ShowcaseThemeId =
  | 'latest'
  | 'featured'
  | 'more'
  | 'womens-fashion'
  | 'extra'
  | 'mobile-phones'
  | 'workshop'
  | 'gaming-pc';

interface ThemedShowcaseSectionProps {
  id: string;
  theme: ShowcaseThemeId;
  lang: StoreLang;
  currency?: StoreCurrency;
  liveFxRates?: Record<string, number>;
  translatedCatalog?: Record<string, TranslatedProductCopy>;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  badgeAr: string;
  badgeEn: string;
  products: Product[];
  savedIds: string[];
  onToggleSave: (id: string) => void;
  onQuickView: (product: Product) => void;
  compareIds?: string[];
  onToggleCompare?: (id: string) => void;
  layout?: 'strip' | 'grid-or-strip';
  isTopSection?: boolean;
}

interface ThemeVisualConfig {
  frameClass: string;
  gridClass: string;
  outerShadow: string;
  chassisBg: string;
  headerBorder: string;
  topLeftGlow: string;
  bottomRightGlow: string;
  scanBeam: string;
  bracketTop: string;
  bracketBottom: string;
  orbitRing: string;
  iconGlow: string;
  titleGradient: string;
  badgeClasses: string;
  countClasses: string;
  navBtnClasses: string;
  cardAura: string;
}

const THEME_CONFIGS: Record<ShowcaseThemeId, ThemeVisualConfig> = {
  latest: {
    frameClass: 'theme-frame-latest',
    gridClass: 'theme-grid-latest',
    outerShadow: 'shadow-[0_24px_64px_-18px_rgba(249,115,22,0.34)]',
    chassisBg: 'bg-gradient-to-br from-[#160B06] via-[#231209] to-[#110805]',
    headerBorder: 'border-[#FB923C]/20',
    topLeftGlow: 'bg-[#F97316]/18',
    bottomRightGlow: 'bg-[#EF4444]/16',
    scanBeam: 'via-[#FB923C]/12',
    bracketTop: 'border-[#FB923C]/75',
    bracketBottom: 'border-[#FBBF24]/75',
    orbitRing: 'border-[#FB923C]/55 shadow-[0_0_24px_rgba(249,115,22,0.28)]',
    iconGlow: 'from-[#F97316]/25 via-[#EF4444]/15 to-[#FBBF24]/25',
    titleGradient: 'from-[#FFF7ED] via-[#FDBA74] to-[#FDE047]',
    badgeClasses:
      'border-[#FB923C]/45 bg-[#F97316]/15 text-[#FDBA74] shadow-[0_0_14px_rgba(249,115,22,0.22)]',
    countClasses: 'border-[#431407] bg-[#1F0F08]/90 text-[#FDBA74]',
    navBtnClasses:
      'border-[#FB923C]/35 bg-[#1F0F08]/90 text-[#FDBA74] hover:border-[#FB923C] hover:bg-[#431407]/70 hover:text-white',
    cardAura:
      'from-[#FB923C]/60 via-[#EF4444]/40 to-[#FBBF24]/30 shadow-[0_12px_32px_-12px_rgba(249,115,22,0.38)] hover:shadow-[0_18px_42px_-10px_rgba(249,115,22,0.65)]',
  },
  featured: {
    frameClass: 'theme-frame-featured',
    gridClass: 'theme-grid-featured',
    outerShadow: 'shadow-[0_24px_64px_-18px_rgba(245,158,11,0.32)]',
    chassisBg: 'bg-gradient-to-br from-[#130E05] via-[#1E1607] to-[#0F0B04]',
    headerBorder: 'border-[#FBBF24]/22',
    topLeftGlow: 'bg-[#FBBF24]/16',
    bottomRightGlow: 'bg-[#D97706]/18',
    scanBeam: 'via-[#FDE047]/12',
    bracketTop: 'border-[#FBBF24]/75',
    bracketBottom: 'border-[#F59E0B]/75',
    orbitRing: 'border-[#FBBF24]/55 shadow-[0_0_24px_rgba(251,191,36,0.26)]',
    iconGlow: 'from-[#FBBF24]/25 via-[#F59E0B]/15 to-[#FDE047]/25',
    titleGradient: 'from-[#FEFCE8] via-[#FDE047] to-[#F59E0B]',
    badgeClasses:
      'border-[#FBBF24]/45 bg-[#F59E0B]/15 text-[#FDE68A] shadow-[0_0_14px_rgba(251,191,36,0.22)]',
    countClasses: 'border-[#451A03] bg-[#1C1406]/90 text-[#FDE68A]',
    navBtnClasses:
      'border-[#FBBF24]/35 bg-[#1C1406]/90 text-[#FDE68A] hover:border-[#FBBF24] hover:bg-[#451A03]/70 hover:text-white',
    cardAura:
      'from-[#FBBF24]/60 via-[#D97706]/40 to-[#FDE047]/30 shadow-[0_12px_32px_-12px_rgba(245,158,11,0.36)] hover:shadow-[0_18px_42px_-10px_rgba(251,191,36,0.62)]',
  },
  more: {
    frameClass: 'theme-frame-more',
    gridClass: 'theme-grid-more',
    outerShadow: 'shadow-[0_24px_64px_-18px_rgba(16,185,129,0.32)]',
    chassisBg: 'bg-gradient-to-br from-[#051410] via-[#08211A] to-[#04110D]',
    headerBorder: 'border-[#34D399]/22',
    topLeftGlow: 'bg-[#10B981]/18',
    bottomRightGlow: 'bg-[#14B8A6]/18',
    scanBeam: 'via-[#34D399]/12',
    bracketTop: 'border-[#34D399]/75',
    bracketBottom: 'border-[#2DD4BF]/75',
    orbitRing: 'border-[#34D399]/55 shadow-[0_0_24px_rgba(16,185,129,0.25)]',
    iconGlow: 'from-[#10B981]/25 via-[#14B8A6]/15 to-[#34D399]/25',
    titleGradient: 'from-[#ECFDF5] via-[#6EE7B7] to-[#5EEAD4]',
    badgeClasses:
      'border-[#34D399]/45 bg-[#10B981]/15 text-[#A7F3D0] shadow-[0_0_14px_rgba(16,185,129,0.22)]',
    countClasses: 'border-[#064E3B] bg-[#061A14]/90 text-[#A7F3D0]',
    navBtnClasses:
      'border-[#34D399]/35 bg-[#061A14]/90 text-[#A7F3D0] hover:border-[#34D399] hover:bg-[#064E3B]/70 hover:text-white',
    cardAura:
      'from-[#34D399]/55 via-[#14B8A6]/40 to-[#10B981]/25 shadow-[0_12px_32px_-12px_rgba(16,185,129,0.36)] hover:shadow-[0_18px_42px_-10px_rgba(52,211,153,0.62)]',
  },
  'womens-fashion': {
    frameClass: 'theme-frame-womens-fashion',
    gridClass: 'theme-grid-womens-fashion',
    outerShadow: 'shadow-[0_24px_64px_-18px_rgba(236,72,153,0.36)]',
    chassisBg: 'bg-gradient-to-br from-[#180713] via-[#260B1E] to-[#12050F]',
    headerBorder: 'border-[#F472B6]/24',
    topLeftGlow: 'bg-[#EC4899]/18',
    bottomRightGlow: 'bg-[#FB7185]/16',
    scanBeam: 'via-[#F472B6]/12',
    bracketTop: 'border-[#F472B6]/75',
    bracketBottom: 'border-[#FBBF24]/75',
    orbitRing: 'border-[#F472B6]/55 shadow-[0_0_24px_rgba(236,72,153,0.28)]',
    iconGlow: 'from-[#EC4899]/25 via-[#FB7185]/15 to-[#FBBF24]/25',
    titleGradient: 'from-[#FDF2F8] via-[#F9A8D4] to-[#FDE68A]',
    badgeClasses:
      'border-[#F472B6]/45 bg-[#EC4899]/15 text-[#FBCFE8] shadow-[0_0_14px_rgba(236,72,153,0.25)]',
    countClasses: 'border-[#500724] bg-[#1F0918]/90 text-[#FBCFE8]',
    navBtnClasses:
      'border-[#F472B6]/35 bg-[#1F0918]/90 text-[#FBCFE8] hover:border-[#F472B6] hover:bg-[#500724]/70 hover:text-white',
    cardAura:
      'from-[#F472B6]/60 via-[#FB7185]/40 to-[#FBBF24]/30 shadow-[0_12px_32px_-12px_rgba(236,72,153,0.38)] hover:shadow-[0_18px_42px_-10px_rgba(244,114,182,0.65)]',
  },
  extra: {
    frameClass: 'theme-frame-extra',
    gridClass: 'theme-grid-extra',
    outerShadow: 'shadow-[0_24px_64px_-18px_rgba(168,85,247,0.38)]',
    chassisBg: 'bg-gradient-to-br from-[#0F071C] via-[#190D2E] to-[#0B0516]',
    headerBorder: 'border-[#C084FC]/22',
    topLeftGlow: 'bg-[#A855F7]/20',
    bottomRightGlow: 'bg-[#EC4899]/18',
    scanBeam: 'via-[#E879F9]/12',
    bracketTop: 'border-[#C084FC]/75',
    bracketBottom: 'border-[#F472B6]/75',
    orbitRing: 'border-[#C084FC]/55 shadow-[0_0_24px_rgba(168,85,247,0.28)]',
    iconGlow: 'from-[#A855F7]/25 via-[#EC4899]/15 to-[#38BDF8]/25',
    titleGradient: 'from-[#FAF5FF] via-[#E879F9] to-[#7DD3FC]',
    badgeClasses:
      'border-[#C084FC]/45 bg-[#A855F7]/15 text-[#E9D5FF] shadow-[0_0_14px_rgba(168,85,247,0.25)]',
    countClasses: 'border-[#3B0764] bg-[#140926]/90 text-[#E9D5FF]',
    navBtnClasses:
      'border-[#C084FC]/35 bg-[#140926]/90 text-[#E9D5FF] hover:border-[#E879F9] hover:bg-[#3B0764]/70 hover:text-white',
    cardAura:
      'from-[#C084FC]/60 via-[#EC4899]/40 to-[#38BDF8]/30 shadow-[0_12px_32px_-12px_rgba(168,85,247,0.4)] hover:shadow-[0_18px_42px_-10px_rgba(232,121,249,0.65)]',
  },
  'mobile-phones': {
    frameClass: 'theme-frame-mobile-phones',
    gridClass: 'theme-grid-mobile-phones',
    outerShadow: 'shadow-[0_24px_64px_-18px_rgba(37,99,235,0.4)]',
    chassisBg: 'bg-gradient-to-br from-[#060B18] via-[#0B152C] to-[#050812]',
    headerBorder: 'border-[#38BDF8]/24',
    topLeftGlow: 'bg-[#2563EB]/20',
    bottomRightGlow: 'bg-[#E11D48]/18',
    scanBeam: 'via-[#22D3EE]/12',
    bracketTop: 'border-[#38BDF8]/78',
    bracketBottom: 'border-[#FB7185]/75',
    orbitRing: 'border-[#38BDF8]/55 shadow-[0_0_24px_rgba(37,99,235,0.3)]',
    iconGlow: 'from-[#2563EB]/28 via-[#06B6D4]/20 to-[#E11D48]/25',
    titleGradient: 'from-[#F0F9FF] via-[#67E8F9] to-[#FDA4AF]',
    badgeClasses:
      'border-[#38BDF8]/45 bg-[#2563EB]/16 text-[#BAE6FD] shadow-[0_0_14px_rgba(37,99,235,0.26)]',
    countClasses: 'border-[#1E3A8A] bg-[#091326]/90 text-[#BAE6FD]',
    navBtnClasses:
      'border-[#38BDF8]/35 bg-[#091326]/90 text-[#BAE6FD] hover:border-[#22D3EE] hover:bg-[#1E3A8A]/70 hover:text-white',
    cardAura:
      'from-[#38BDF8]/65 via-[#2563EB]/45 to-[#FB7185]/35 shadow-[0_12px_32px_-12px_rgba(37,99,235,0.42)] hover:shadow-[0_18px_42px_-10px_rgba(34,211,238,0.68)]',
  },
  workshop: {
    frameClass: 'theme-frame-workshop',
    gridClass: 'theme-grid-workshop',
    outerShadow: 'shadow-[0_24px_64px_-18px_rgba(234,88,12,0.34)]',
    chassisBg: 'bg-gradient-to-br from-[#121317] via-[#1C1D22] to-[#0E0F12]',
    headerBorder: 'border-[#FB923C]/22',
    topLeftGlow: 'bg-[#EA580C]/18',
    bottomRightGlow: 'bg-[#FACC15]/14',
    scanBeam: 'via-[#FB923C]/12',
    bracketTop: 'border-[#FB923C]/75',
    bracketBottom: 'border-[#FACC15]/75',
    orbitRing: 'border-[#FB923C]/50 shadow-[0_0_24px_rgba(234,88,12,0.25)]',
    iconGlow: 'from-[#EA580C]/25 via-[#FACC15]/15 to-[#94A3B8]/25',
    titleGradient: 'from-[#FFFBEB] via-[#FDBA74] to-[#FACC15]',
    badgeClasses:
      'border-[#FB923C]/45 bg-[#EA580C]/15 text-[#FED7AA] shadow-[0_0_14px_rgba(234,88,12,0.24)]',
    countClasses: 'border-[#3F3F46] bg-[#18181B]/90 text-[#FED7AA]',
    navBtnClasses:
      'border-[#FB923C]/35 bg-[#18181B]/90 text-[#FED7AA] hover:border-[#FB923C] hover:bg-[#431407]/60 hover:text-white',
    cardAura:
      'from-[#FB923C]/55 via-[#FACC15]/35 to-[#94A3B8]/30 shadow-[0_12px_32px_-12px_rgba(234,88,12,0.36)] hover:shadow-[0_18px_42px_-10px_rgba(251,146,60,0.6)]',
  },
  'gaming-pc': {
    frameClass: 'theme-frame-gaming',
    gridClass: 'theme-grid-gaming',
    outerShadow: 'shadow-[0_24px_64px_-18px_rgba(14,165,233,0.4)]',
    chassisBg: 'bg-gradient-to-br from-[#060E1C] via-[#0B172C] to-[#050A14]',
    headerBorder: 'border-[#38BDF8]/25',
    topLeftGlow: 'bg-[#0EA5E9]/20',
    bottomRightGlow: 'bg-[#3B82F6]/20',
    scanBeam: 'via-[#38BDF8]/14',
    bracketTop: 'border-[#38BDF8]/80',
    bracketBottom: 'border-[#60A5FA]/80',
    orbitRing: 'border-[#38BDF8]/55 shadow-[0_0_24px_rgba(14,165,233,0.3)]',
    iconGlow: 'from-[#0EA5E9]/30 via-[#3B82F6]/20 to-[#EF4444]/20',
    titleGradient: 'from-[#F0F9FF] via-[#7DD3FC] to-[#60A5FA]',
    badgeClasses:
      'border-[#38BDF8]/45 bg-[#0EA5E9]/15 text-[#BAE6FD] shadow-[0_0_14px_rgba(14,165,233,0.28)]',
    countClasses: 'border-[#0C4A6E] bg-[#081A2C]/90 text-[#BAE6FD]',
    navBtnClasses:
      'border-[#38BDF8]/35 bg-[#081A2C]/90 text-[#BAE6FD] hover:border-[#38BDF8] hover:bg-[#0C4A6E]/70 hover:text-white',
    cardAura:
      'from-[#38BDF8]/65 via-[#3B82F6]/45 to-[#06B6D4]/30 shadow-[0_12px_32px_-12px_rgba(14,165,233,0.42)] hover:shadow-[0_18px_42px_-10px_rgba(56,189,248,0.68)]',
  },
};

function ThemeMascotSvg({ theme }: { theme: ShowcaseThemeId }) {
  switch (theme) {
    case 'latest':
      return (
        <svg
          viewBox="0 0 96 96"
          className="ai-robot-float relative h-12 w-12 sm:h-[84px] sm:w-[84px] drop-shadow-[0_10px_18px_rgba(249,115,22,0.42)]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="rocketBody" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFF7ED" />
              <stop offset="55%" stopColor="#FED7AA" />
              <stop offset="100%" stopColor="#FB923C" />
            </linearGradient>
            <linearGradient id="rocketFlame" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="55%" stopColor="#F97316" />
              <stop offset="100%" stopColor="#EF4444" />
            </linearGradient>
          </defs>
          {/* Animated Exhaust Flame */}
          <path
            d="M41 67 C43 79, 48 87, 48 87 C48 87, 53 79, 55 67 Z"
            fill="url(#rocketFlame)"
            className="ai-rocket-thrust"
          />
          <circle cx="48" cy="70" r="3.5" fill="#FEF9C3" className="ai-antenna-pulse" />
          {/* Side Fins */}
          <path d="M34 52 L22 65 L35 64 Z" fill="#EF4444" />
          <path d="M62 52 L74 65 L61 64 Z" fill="#EF4444" />
          {/* Rocket Hull */}
          <path
            d="M48 12 C60 22, 65 40, 61 65 L35 65 C31 40, 36 22, 48 12 Z"
            fill="url(#rocketBody)"
            stroke="#FFEDD5"
            strokeWidth="1.5"
          />
          {/* Nose Cone Accent */}
          <path d="M48 12 C54 18, 57 24, 59 30 L37 30 C39 24, 42 18, 48 12 Z" fill="#F97316" />
          {/* Porthole Window */}
          <circle cx="48" cy="43" r="9.5" fill="#1E293B" stroke="#FBBF24" strokeWidth="2.4" />
          <circle cx="48" cy="43" r="5" fill="#38BDF8" />
          <circle cx="46" cy="41" r="1.8" fill="#E0F2FE" />
          {/* Orbiting Sparkle Stars */}
          <circle cx="23" cy="28" r="2.6" fill="#FDE047" className="ai-twinkle" />
          <circle cx="74" cy="30" r="2.2" fill="#FB923C" className="ai-twinkle" />
        </svg>
      );

    case 'featured':
      return (
        <svg
          viewBox="0 0 96 96"
          className="ai-robot-float relative h-12 w-12 sm:h-[84px] sm:w-[84px] drop-shadow-[0_10px_18px_rgba(251,191,36,0.45)]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="goldCrown" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="50%" stopColor="#FBBF24" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
            <linearGradient id="diamondGem" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ECFEFF" />
              <stop offset="50%" stopColor="#67E8F9" />
              <stop offset="100%" stopColor="#3B82F6" />
            </linearGradient>
          </defs>
          {/* Floating Diamond Crown */}
          <path
            d="M19 60 L15 33 L34 45 L48 24 L62 45 L81 33 L77 60 Z"
            fill="url(#goldCrown)"
            stroke="#FEF3C7"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <rect x="19" y="62" width="58" height="9" rx="4.5" fill="url(#goldCrown)" stroke="#FEF3C7" strokeWidth="1.2" />
          {/* Crown Jewels */}
          <circle cx="15" cy="30" r="3.5" fill="#FEF08A" className="ai-twinkle" />
          <circle cx="48" cy="20" r="4.2" fill="#67E8F9" className="ai-antenna-pulse" />
          <circle cx="81" cy="30" r="3.5" fill="#FEF08A" className="ai-twinkle" />
          {/* Center Faceted Gem */}
          <polygon points="48,38 56,48 48,57 40,48" fill="url(#diamondGem)" stroke="#ECFEFF" strokeWidth="1.2" />
          {/* Twinkle Stars */}
          <path d="M24 19 L25.5 23 L29.5 24.5 L25.5 26 L24 30 L22.5 26 L18.5 24.5 L22.5 23 Z" fill="#FDE047" className="ai-twinkle" />
          <path d="M72 17 L73.5 21 L77.5 22.5 L73.5 24 L72 28 L70.5 24 L66.5 22.5 L70.5 21 Z" fill="#FEF08A" className="ai-twinkle" />
        </svg>
      );

    case 'more':
      return (
        <svg
          viewBox="0 0 96 96"
          className="ai-robot-float relative h-12 w-12 sm:h-[84px] sm:w-[84px] drop-shadow-[0_10px_18px_rgba(16,185,129,0.42)]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="emeraldBag" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#6EE7B7" />
              <stop offset="55%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#047857" />
            </linearGradient>
          </defs>
          {/* Bag Handle */}
          <path
            d="M36 34 C36 21, 60 21, 60 34"
            fill="none"
            stroke="#A7F3D0"
            strokeWidth="4"
            strokeLinecap="round"
          />
          {/* Bag Body */}
          <path
            d="M23 34 L73 34 L77 73 C77 76, 74 79, 71 79 L25 79 C22 79, 19 76, 19 73 Z"
            fill="url(#emeraldBag)"
            stroke="#A7F3D0"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Glossy Ribbon & Emblem */}
          <path d="M23 44 L73 44" stroke="#ECFDF5" strokeOpacity="0.4" strokeWidth="2" />
          <polygon points="48,49 55,58 48,67 41,58" fill="#ECFDF5" className="ai-antenna-pulse" />
          {/* Orbiting Sparkles */}
          <path d="M74 20 L75.5 24 L79.5 25.5 L75.5 27 L74 31 L72.5 27 L68.5 25.5 L72.5 24 Z" fill="#5EEAD4" className="ai-twinkle" />
          <circle cx="22" cy="24" r="3" fill="#6EE7B7" className="ai-twinkle" />
        </svg>
      );

    case 'womens-fashion':
      return (
        <svg
          viewBox="0 0 96 96"
          className="ai-robot-float relative h-12 w-12 sm:h-[84px] sm:w-[84px] drop-shadow-[0_10px_18px_rgba(236,72,153,0.45)]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="coutureBag" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F9A8D4" />
              <stop offset="55%" stopColor="#EC4899" />
              <stop offset="100%" stopColor="#9D174D" />
            </linearGradient>
            <linearGradient id="roseGoldTrim" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FEF3C7" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
          </defs>
          {/* Structured Handbag Handle */}
          <path
            d="M35 37 C35 21, 61 21, 61 37"
            fill="none"
            stroke="url(#roseGoldTrim)"
            strokeWidth="3.8"
            strokeLinecap="round"
          />
          {/* Chic Tote Body */}
          <path
            d="M21 37 L75 37 L71 75 C70.5 78, 68 80, 65 80 L31 80 C28 80, 25.5 78, 25 75 Z"
            fill="url(#coutureBag)"
            stroke="#FBCFE8"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Flap Trim & Clasp */}
          <path d="M22 47 Q48 56 74 47" fill="none" stroke="url(#roseGoldTrim)" strokeWidth="2.2" />
          <polygon points="48,51 54,58 48,65 42,58" fill="#FEF3C7" className="ai-antenna-pulse" />
          {/* Boutique Sparkles */}
          <path d="M74 20 L75.5 24 L79.5 25.5 L75.5 27 L74 31 L72.5 27 L68.5 25.5 L72.5 24 Z" fill="#FDE68A" className="ai-twinkle" />
          <circle cx="22" cy="25" r="2.8" fill="#F9A8D4" className="ai-twinkle" />
        </svg>
      );

    case 'extra':
      return (
        <svg
          viewBox="0 0 96 96"
          className="ai-robot-float relative h-12 w-12 sm:h-[84px] sm:w-[84px] drop-shadow-[0_10px_18px_rgba(168,85,247,0.45)]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="arcadePad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#312E81" />
              <stop offset="100%" stopColor="#1E1B4B" />
            </linearGradient>
            <linearGradient id="arcadeNeon" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="50%" stopColor="#C084FC" />
              <stop offset="100%" stopColor="#EC4899" />
            </linearGradient>
          </defs>
          {/* Wireless Signal Waves */}
          <path d="M36 22 Q48 13 60 22" fill="none" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" className="ai-twinkle" />
          <path d="M41 27 Q48 21 55 27" fill="none" stroke="#E879F9" strokeWidth="2.5" strokeLinecap="round" className="ai-antenna-pulse" />
          {/* Controller Shell */}
          <path
            d="M24 34 L72 34 C81 34, 86 44, 83 59 C81 67, 74 71, 68 67 L60 58 L36 58 L28 67 C22 71, 15 67, 13 59 C10 44, 15 34, 24 34 Z"
            fill="url(#arcadePad)"
            stroke="url(#arcadeNeon)"
            strokeWidth="2.2"
          />
          {/* Glowing D-Pad */}
          <rect x="26" y="42" width="12" height="4" rx="1.5" fill="#38BDF8" />
          <rect x="30" y="38" width="4" height="12" rx="1.5" fill="#38BDF8" />
          {/* Glowing Action Buttons */}
          <circle cx="64" cy="40" r="2.8" fill="#EC4899" className="ai-antenna-pulse" />
          <circle cx="70" cy="45" r="2.8" fill="#38BDF8" className="ai-twinkle" />
          <circle cx="64" cy="50" r="2.8" fill="#A855F7" className="ai-twinkle" />
          <circle cx="58" cy="45" r="2.8" fill="#34D399" className="ai-antenna-pulse" />
        </svg>
      );

    case 'mobile-phones':
      return (
        <svg
          viewBox="0 0 96 96"
          className="ai-robot-float relative h-12 w-12 sm:h-[84px] sm:w-[84px] drop-shadow-[0_10px_18px_rgba(37,99,235,0.48)]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="phoneChassis" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#090D16" />
            </linearGradient>
            <linearGradient id="phoneScreen" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#2563EB" />
              <stop offset="50%" stopColor="#06B6D4" />
              <stop offset="100%" stopColor="#E11D48" />
            </linearGradient>
          </defs>
          {/* Signal waves */}
          <path d="M62 18 Q74 14 78 26" fill="none" stroke="#22D3EE" strokeWidth="2.4" strokeLinecap="round" className="ai-twinkle" />
          <path d="M58 24 Q67 22 70 30" fill="none" stroke="#FB7185" strokeWidth="2.2" strokeLinecap="round" className="ai-antenna-pulse" />
          {/* Smartphone Front Body */}
          <rect
            x="23"
            y="14"
            width="38"
            height="68"
            rx="6"
            fill="url(#phoneChassis)"
            stroke="#38BDF8"
            strokeWidth="2.2"
          />
          <rect x="26.5" y="18.5" width="31" height="58" rx="3.5" fill="url(#phoneScreen)" opacity="0.92" />
          <circle cx="42" cy="22" r="1.6" fill="#090D16" />
          {/* Camera Sensor Ring Accent */}
          <circle cx="62" cy="56" r="15" fill="#0F172A" stroke="#67E8F9" strokeWidth="2.2" />
          <circle cx="62" cy="56" r="9" fill="#020617" stroke="#38BDF8" strokeWidth="1.6" />
          <circle cx="62" cy="56" r="4" fill="#22D3EE" className="ai-antenna-pulse" />
          <circle cx="58.5" cy="52.5" r="1.6" fill="#F8FAFC" opacity="0.85" />
        </svg>
      );

    case 'workshop':
      return (
        <svg
          viewBox="0 0 96 96"
          className="relative h-12 w-12 sm:h-[84px] sm:w-[84px] drop-shadow-[0_10px_18px_rgba(234,88,12,0.4)]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="steelGear" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F8FAFC" />
              <stop offset="50%" stopColor="#CBD5E1" />
              <stop offset="100%" stopColor="#64748B" />
            </linearGradient>
            <linearGradient id="amberGear" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FDE047" />
              <stop offset="55%" stopColor="#F97316" />
              <stop offset="100%" stopColor="#C2410C" />
            </linearGradient>
          </defs>
          {/* Large Clockwise Gear */}
          <g className="ai-gear-spin">
            <path
              d="M38 14 L44 14 L46 21 A17 17 0 0 1 51 23 L57 18 L61 22 L56 28 A17 17 0 0 1 58 33 L65 35 L65 41 L58 43 A17 17 0 0 1 56 48 L61 54 L57 58 L51 53 A17 17 0 0 1 46 55 L44 62 L38 62 L36 55 A17 17 0 0 1 31 53 L25 58 L21 54 L26 48 A17 17 0 0 1 24 43 L17 41 L17 35 L24 33 A17 17 0 0 1 26 28 L21 22 L25 18 L31 23 A17 17 0 0 1 36 21 Z"
              fill="url(#amberGear)"
              stroke="#FFEDD5"
              strokeWidth="1.2"
            />
            <circle cx="41" cy="38" r="8" fill="#18181B" stroke="#FDE047" strokeWidth="2" />
          </g>
          {/* Smaller Counter-Clockwise Interlocking Gear */}
          <g className="ai-gear-spin-reverse">
            <path
              d="M65 50 L69 50 L70 54 A10 10 0 0 1 73 55 L77 52 L80 55 L77 59 A10 10 0 0 1 78 62 L82 63 L82 67 L78 68 A10 10 0 0 1 77 71 L80 75 L77 78 L73 75 A10 10 0 0 1 70 76 L69 80 L65 80 L64 76 A10 10 0 0 1 61 75 L57 78 L54 75 L57 71 A10 10 0 0 1 56 68 L52 67 L52 63 L56 62 A10 10 0 0 1 57 59 L54 55 L57 52 L61 55 A10 10 0 0 1 64 54 Z"
              fill="url(#steelGear)"
              stroke="#F1F5F9"
              strokeWidth="1.1"
            />
            <circle cx="67" cy="65" r="4.5" fill="#18181B" stroke="#FB923C" strokeWidth="1.6" />
          </g>
        </svg>
      );

    case 'gaming-pc':
      return (
        <svg
          viewBox="0 0 96 96"
          className="ai-robot-float relative h-12 w-12 sm:h-[84px] sm:w-[84px] drop-shadow-[0_10px_18px_rgba(14,165,233,0.45)]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="pcMonitor" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
            <linearGradient id="consoleNeon" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="50%" stopColor="#3B82F6" />
              <stop offset="100%" stopColor="#22D3EE" />
            </linearGradient>
          </defs>
          {/* Desktop / Gaming Monitor */}
          <rect
            x="16"
            y="18"
            width="50"
            height="34"
            rx="4"
            fill="url(#pcMonitor)"
            stroke="url(#consoleNeon)"
            strokeWidth="2.2"
          />
          <rect x="21" y="23" width="40" height="24" rx="2" fill="#071324" />
          {/* Screen Spectrum */}
          <path d="M26 39 L34 31 L42 36 L52 27 L56 32" fill="none" stroke="#38BDF8" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="52" cy="27" r="2.2" fill="#EF4444" className="ai-antenna-pulse" />
          {/* Monitor Stand */}
          <rect x="37" y="52" width="8" height="6" fill="#475569" />
          <rect x="29" y="57" width="24" height="3.5" rx="1.5" fill="#94A3B8" />
          {/* Vertical Gaming Console */}
          <rect
            x="64"
            y="24"
            width="16"
            height="46"
            rx="3.5"
            fill="#0F172A"
            stroke="#38BDF8"
            strokeWidth="2"
          />
          <line x1="72" y1="29" x2="72" y2="54" stroke="#3B82F6" strokeWidth="2.5" strokeLinecap="round" className="ai-antenna-pulse" />
          <circle cx="72" cy="62" r="2.2" fill="#22D3EE" />
          {/* Mini Controller Foreground */}
          <path
            d="M17 65 L49 65 C55 65, 58 71, 56 79 C55 83, 50 85, 46 82 L41 77 L25 77 L20 82 C16 85, 11 83, 10 79 C8 71, 11 65, 17 65 Z"
            fill="#1E293B"
            stroke="#60A5FA"
            strokeWidth="1.8"
          />
          <circle cx="43" cy="70" r="1.8" fill="#38BDF8" />
          <circle cx="47" cy="73" r="1.8" fill="#EF4444" />
          <rect x="18" y="70" width="7" height="2.4" rx="1" fill="#38BDF8" />
          <rect x="20.3" y="67.7" width="2.4" height="7" rx="1" fill="#38BDF8" />
        </svg>
      );
  }
}

type GamingPlatformFilter = 'all' | 'ps4' | 'ps5' | 'xbox';

function matchesGamingPlatform(product: Product, platform: Exclude<GamingPlatformFilter, 'all'>): boolean {
  const haystack = `${product.title} ${product.description}`.toLowerCase();
  if (platform === 'ps4') {
    return /ps4|playstation\s*4|dualshock\s*4|بلايستيشن\s*4|بلاي\s*ستيشن\s*4/.test(haystack);
  }
  if (platform === 'ps5') {
    return /ps5|playstation\s*5|dualsense|بلايستيشن\s*5|بلاي\s*ستيشن\s*5/.test(haystack);
  }
  return /xbox|إكس بوكس|اكس بوكس|اكسبوكس|series\s*[xs]/.test(haystack);
}

export function ThemedShowcaseSection({
  id,
  theme,
  lang,
  currency,
  liveFxRates,
  translatedCatalog,
  titleAr,
  titleEn,
  subtitleAr,
  subtitleEn,
  badgeAr,
  badgeEn,
  products,
  savedIds,
  onToggleSave,
  onQuickView,
  compareIds = [],
  onToggleCompare,
  layout = 'strip',
  isTopSection = false,
}: ThemedShowcaseSectionProps) {
  const stripRef = useRef<HTMLDivElement | null>(null);
  const [platformFilter, setPlatformFilter] = useState<GamingPlatformFilter>('all');
  const [flashDealsOpen, setFlashDealsOpen] = useState(false);
  const isEn = !isArabicLang(lang);
  const isRtl = isRtlLang(lang);
  const visual = THEME_CONFIGS[theme];

  const platformCounts = useMemo(() => {
    if (theme !== 'gaming-pc') return { ps4: 0, ps5: 0, xbox: 0 };
    return {
      ps4: products.filter((p) => matchesGamingPlatform(p, 'ps4')).length,
      ps5: products.filter((p) => matchesGamingPlatform(p, 'ps5')).length,
      xbox: products.filter((p) => matchesGamingPlatform(p, 'xbox')).length,
    };
  }, [products, theme]);

  const flashDealProducts = useMemo(() => {
    if (theme !== 'gaming-pc') return [];
    return products.filter((p) => p.isFlashDeal);
  }, [products, theme]);

  const displayedProducts = useMemo(() => {
    if (theme !== 'gaming-pc' || platformFilter === 'all') return products;
    return products.filter((p) => matchesGamingPlatform(p, platformFilter));
  }, [products, theme, platformFilter]);

  if (products.length === 0) return null;

  const handleTogglePlatform = (platform: Exclude<GamingPlatformFilter, 'all'>) => {
    setPlatformFilter((prev) => (prev === platform ? 'all' : platform));
    stripRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
  };

  const scrollStrip = (direction: 'prev' | 'next') => {
    if (!stripRef.current) return;
    const distance = 310;
    const signedOffset =
      direction === 'next' ? (isRtl ? -distance : distance) : isRtl ? distance : -distance;
    stripRef.current.scrollBy({ left: signedOffset, behavior: 'smooth' });
  };

  const visibleCount = displayedProducts.length;
  const countLabel = isEn
    ? `${visibleCount} item${visibleCount === 1 ? '' : 's'}`
    : `${visibleCount} ${visibleCount === 1 ? 'منتج' : visibleCount <= 10 ? 'منتجات' : 'منتجاً'}`;

  const containerClasses =
    layout === 'grid-or-strip'
      ? 'relative z-10 flex flex-row gap-3 overflow-x-auto px-1 pt-1.5 pb-3 snap-x snap-mandatory custom-scrollbar lg:grid lg:grid-cols-4 lg:gap-5 lg:overflow-visible lg:px-0 lg:pt-1 lg:pb-1'
      : 'relative z-10 flex flex-row gap-3 sm:gap-5 overflow-x-auto px-1 pt-1.5 pb-3 snap-x snap-mandatory custom-scrollbar';

  const navVisibilityClass = layout === 'grid-or-strip' ? 'flex lg:hidden' : 'flex';

  return (
    <section
      id={id}
      className="mx-auto max-w-[1200px] px-3 py-4 sm:px-6 sm:py-6 lg:px-8 scroll-mt-20"
    >
      <div className={`${visual.frameClass} rounded-[20px] sm:rounded-[24px] p-[2px] ${visual.outerShadow}`}>
        <div
          className={`relative overflow-hidden rounded-[18px] sm:rounded-[22px] ${visual.chassisBg} px-3.5 py-4 sm:px-8 sm:py-8`}
        >
          {/* Animated Thematic Micro-Grid & Sweeping Light Beam */}
          <div aria-hidden="true" className={`${visual.gridClass} pointer-events-none absolute inset-0 opacity-85`} />
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute -top-24 left-1/4 h-64 w-64 rounded-full ${visual.topLeftGlow} blur-3xl`}
          />
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute -bottom-24 right-1/4 h-64 w-64 rounded-full ${visual.bottomRightGlow} blur-3xl`}
          />
          <div
            aria-hidden="true"
            className={`ai-cyber-scan pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent ${visual.scanBeam} to-transparent`}
          />

          {/* Metallic Corner Brackets */}
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute top-3 left-3 h-5 w-5 rounded-tl-md border-t-2 border-l-2 ${visual.bracketTop}`}
          />
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute top-3 right-3 h-5 w-5 rounded-tr-md border-t-2 border-r-2 ${visual.bracketTop}`}
          />
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute bottom-3 left-3 h-5 w-5 rounded-bl-md border-b-2 border-l-2 ${visual.bracketBottom}`}
          />
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute bottom-3 right-3 h-5 w-5 rounded-br-md border-b-2 border-r-2 ${visual.bracketBottom}`}
          />

          {/* Section Animated Mascot Header */}
          <div
            className={`relative z-10 mb-4 sm:mb-6 flex flex-wrap items-center justify-between gap-3 sm:gap-4 border-b ${visual.headerBorder} pb-4 sm:pb-5`}
          >
            <div className="flex items-center gap-3 sm:gap-5 min-w-0">
              <div className="relative flex h-14 w-14 sm:h-24 sm:w-24 shrink-0 items-center justify-center">
                <div
                  aria-hidden="true"
                  className={`ai-orbit-spin absolute inset-0 rounded-full border border-dashed ${visual.orbitRing}`}
                />
                <div
                  aria-hidden="true"
                  className={`absolute inset-2 rounded-full bg-gradient-to-br ${visual.iconGlow} blur-md`}
                />
                <ThemeMascotSvg theme={theme} />
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5">
                  <h3
                    className={`font-display text-lg sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r ${visual.titleGradient} bg-clip-text text-transparent`}
                  >
                    {isEn ? titleEn : titleAr}
                  </h3>
                  <span
                    className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] sm:text-[11px] font-bold ${visual.badgeClasses}`}
                  >
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    <span>{isEn ? badgeEn : badgeAr}</span>
                  </span>
                </div>
                <p className="mt-1 text-[11px] sm:text-sm text-[#CBD5E1]">
                  {isEn ? subtitleEn : subtitleAr}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <span
                className={`tabular-nums rounded-lg border px-2.5 py-1 sm:px-3 sm:py-1.5 text-[11px] sm:text-sm font-bold whitespace-nowrap ${visual.countClasses}`}
              >
                {countLabel}
              </span>

              {displayedProducts.length > 1 && (
                <div className={`${navVisibilityClass} items-center gap-1.5`}>
                  <button
                    type="button"
                    onClick={() => scrollStrip('prev')}
                    aria-label={
                      isEn ? `Scroll ${titleEn} backward` : `التمرير لليمين في شريط ${titleAr}`
                    }
                    className={`inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg border transition-all ${visual.navBtnClasses}`}
                  >
                    {isRtl ? (
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollStrip('next')}
                    aria-label={
                      isEn ? `Scroll ${titleEn} forward` : `التمرير لليسار في شريط ${titleAr}`
                    }
                    className={`inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg border transition-all ${visual.navBtnClasses}`}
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
          </div>

          {theme === 'gaming-pc' && (
            <div className="relative z-10 mb-3 sm:mb-4 space-y-3">
              <div
                role="group"
                aria-label={isEn ? 'Filter consoles by platform' : 'تصفية أجهزة الألعاب حسب المنصة'}
                className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto sm:flex-wrap pb-1 sm:pb-0 custom-scrollbar"
              >
                {flashDealProducts.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setFlashDealsOpen((prev) => !prev)}
                    aria-expanded={flashDealsOpen}
                    aria-controls="gaming-flash-deals-panel"
                    className={`group relative flex h-[76px] w-[86px] sm:h-[84px] sm:w-[96px] shrink-0 flex-col items-center justify-center gap-1 rounded-xl border p-1.5 text-center transition-all cursor-pointer ${
                      flashDealsOpen
                        ? 'border-[#F59E0B] bg-gradient-to-br from-[#F59E0B]/30 via-[#EA580C]/20 to-[#0B172A] shadow-[0_0_20px_rgba(245,158,11,0.45)]'
                        : 'border-[#F59E0B]/45 bg-gradient-to-br from-[#1C1408] via-[#0B192C] to-[#081526] hover:border-[#FBBF24] hover:shadow-[0_0_16px_rgba(245,158,11,0.28)]'
                    }`}
                  >
                    <span className="tabular-nums absolute top-1.5 end-1.5 rounded bg-[#F59E0B] px-1.5 py-0.5 text-[10px] font-black leading-none text-[#0B1120]">
                      {flashDealProducts.length}
                    </span>
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#F59E0B]/20 text-[#FBBF24] ring-1 ring-[#F59E0B]/40 group-hover:scale-105 transition-transform">
                      <Zap className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    </span>
                    <span className="text-[11px] font-extrabold leading-tight text-white">
                      {isEn ? 'Flash Deals' : 'عروض فلاش'}
                    </span>
                  </button>
                )}

                {(
                  [
                    {
                      id: 'ps4' as const,
                      label: 'PS4',
                      count: platformCounts.ps4,
                      activeClass:
                        'border-[#60A5FA] bg-[#1D4ED8]/35 text-white shadow-[0_0_16px_rgba(59,130,246,0.45)]',
                    },
                    {
                      id: 'ps5' as const,
                      label: 'PS5',
                      count: platformCounts.ps5,
                      activeClass:
                        'border-[#38BDF8] bg-[#0284C7]/35 text-white shadow-[0_0_16px_rgba(56,189,248,0.5)]',
                    },
                    {
                      id: 'xbox' as const,
                      label: 'Xbox',
                      count: platformCounts.xbox,
                      activeClass:
                        'border-[#34D399] bg-[#059669]/35 text-[#ECFDF5] shadow-[0_0_16px_rgba(16,185,129,0.45)]',
                    },
                  ]
                ).map((tab) => {
                  const isSelected = platformFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleTogglePlatform(tab.id)}
                      aria-pressed={isSelected}
                      className={`inline-flex shrink-0 items-center gap-2 rounded-lg border px-3 py-1.5 text-xs sm:text-sm font-extrabold tracking-wide transition-all cursor-pointer ${
                        isSelected
                          ? tab.activeClass
                          : 'border-[#38BDF8]/30 bg-[#081A2C]/90 text-[#BAE6FD] hover:border-[#38BDF8] hover:bg-[#0C4A6E]/60 hover:text-white'
                      }`}
                    >
                      <span dir="ltr">{tab.label}</span>
                      <span
                        className={`tabular-nums rounded px-1.5 py-0.5 text-[11px] font-bold ${
                          isSelected ? 'bg-black/30 text-white' : 'bg-[#0C4A6E]/60 text-[#7DD3FC]'
                        }`}
                      >
                        {tab.count}
                      </span>
                      {isSelected && <X className="h-3.5 w-3.5 opacity-85" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>

              {flashDealsOpen && flashDealProducts.length > 0 && (
                <div
                  id="gaming-flash-deals-panel"
                  className="rounded-2xl border border-[#F59E0B]/45 bg-gradient-to-br from-[#191206]/95 via-[#0B172A]/95 to-[#071120]/95 p-3.5 sm:p-5 shadow-[0_16px_40px_-18px_rgba(245,158,11,0.38)]"
                >
                  <div className="mb-3.5 flex items-center justify-between gap-2 border-b border-[#F59E0B]/25 pb-2.5">
                    <div className="flex items-center gap-2">
                      <Zap className="h-4 w-4 text-[#FBBF24] fill-current" aria-hidden="true" />
                      <h4 className="text-sm sm:text-base font-extrabold text-white">
                        {isEn ? 'Gaming Flash Deals' : 'عروض فلاش أجهزة الألعاب'}
                      </h4>
                      <span className="tabular-nums rounded-md border border-[#F59E0B]/40 bg-[#F59E0B]/15 px-2 py-0.5 text-[11px] font-bold text-[#FDE68A]">
                        {flashDealProducts.length}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFlashDealsOpen(false)}
                      aria-label={isEn ? 'Close Flash Deals' : 'إغلاق عروض فلاش'}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-[#CBD5E1] transition-colors hover:border-[#F59E0B]/50 hover:text-white cursor-pointer"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
                    {flashDealProducts.map((product) => (
                      <div
                        key={`gaming-flash-${product.id}`}
                        className="flex rounded-2xl p-[1.5px] bg-gradient-to-b from-[#F59E0B]/70 via-[#38BDF8]/35 to-white/10 [&>article]:w-full [&>article]:border-transparent [&>article]:rounded-[14px]"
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
              )}
            </div>
          )}

          {/* Highlighted Products Showcase Bay */}
          <div ref={stripRef} className={containerClasses}>
            {displayedProducts.map((product, idx) => (
              <div
                key={product.id}
                className={`relative ${
                  layout === 'grid-or-strip'
                    ? 'w-[222px] sm:w-[264px] shrink-0 snap-start lg:w-auto lg:shrink'
                    : 'w-[222px] sm:w-[280px] shrink-0 snap-start'
                } flex rounded-2xl p-[1.5px] bg-gradient-to-b ${visual.cardAura} transition-all duration-300 [&>article]:w-full [&>article]:border-transparent [&>article]:rounded-[14px]`}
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
                  priorityImage={isTopSection && idx < 4}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
