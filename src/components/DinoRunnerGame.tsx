import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  ArrowDown,
  ArrowUp,
  Award,
  Camera,
  CheckCircle2,
  Crosshair,
  ExternalLink,
  Eye,
  Feather,
  Flame,
  Heart,
  Hourglass,
  Lock,
  Magnet,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Shield,
  Skull,
  Sparkles,
  Trophy,
  Unlock,
  Volume2,
  VolumeX,
  Youtube,
  Zap,
} from 'lucide-react';
import {
  PART2_CREATURE_ROSTER,
  buildPart2BossRoot,
  buildPart2HeroCreature,
  buildPart2ObstacleGroup,
  getPart2BiomeForLevel,
  pickPart2BossMetadata,
  type GamePart,
  type HeroJointHandles,
  type Part2BossArchetype,
  type Part2CreatureConfig,
  type Part2CreatureId,
  type Part2Materials,
  type Part2ObstacleKind,
} from '../utils/partTwoContent';
import {
  formatProductPrimaryPrice,
  getLocalizedProductFields,
  isArabicLang,
  type StoreCurrency,
  type StoreLang,
  type TranslatedProductCopy,
} from '../data/i18n';
import type { Product } from '../data/products';
import {
  applyStudioEnvironment,
  createBoltGeometry,
  createCactusSkinTexture,
  createContactShadowTexture,
  createDinoScaleTexture,
  createDisplacedRockGeometry,
  createHazardStripeTexture,
  createHeartGeometry,
  createLetterCubeTexture,
  createMoltenFireTexture,
  createPlasmaEnergyTexture,
  createRockFissureTexture,
  createSawbladeGeometry,
  createScenicSkyTexture,
  createStarGeometry,
  createStudioRenderer,
  createTrackGridTexture,
  createTrophyCupGroup,
  createWingMembraneGeometry,
  detectSoftwareGl,
  disposeObject3D,
  scheduleNextFrame,
} from '../utils/threeHelpers';

type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER' | 'VICTORY';
type CameraMode = 'angled' | 'side' | 'chase';

type ObstacleKind =
  | 'cactus-single'
  | 'cactus-double'
  | 'cactus-triple'
  | 'tall-spire'
  | 'pterodactyl'
  | 'rolling-boulder'
  | 'hover-drone'
  | 'meteor'
  | 'duck-laser'
  | 'duck-ceiling'
  | 'diamond-osc'
  | 'block-patrol'
  | 'orbit-pair'
  | 'bounce-cube'
  | 'lava-geyser'
  | 'pendulum-axe'
  | 'spike-roller'
  | 'saw-riser'
  | 'plasma-totem'
  | Part2ObstacleKind;

type CollectibleKind =
  | 'gem'
  | 'ring'
  | 'shield'
  | 'magnet'
  | 'turbo'
  | 'double'
  | 'lowg'
  | 'slowmo'
  | 'chest'
  | 'heart'
  | 'letter'
  | 'boss-orb';

type BossArchetype = 'titan' | 'wyvern' | 'arachnid' | 'colossus' | 'emperor';

interface BossState {
  milestone: number;
  tier: number;
  archetype: BossArchetype | Part2BossArchetype;
  nameAr: string;
  nameEn: string;
  hp: number;
  maxHp: number;
  x: number;
  y: number;
  baseY: number;
  phase: number;
  attackTimer: number;
  attackStep: number;
  shieldTimer: number;
  shieldCooldown: number;
  hitFlashTimer: number;
  enraged: boolean;
}

interface BossHudState {
  milestone: number;
  tier: number;
  nameAr: string;
  nameEn: string;
  hp: number;
  maxHp: number;
  shielded: boolean;
  enraged: boolean;
}

interface PlayerShot {
  uid: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  damage: number;
  isSuper: boolean;
  pierceShield?: boolean;
  scale?: number;
}

interface BossAttack {
  uid: number;
  kind: 'fireball' | 'laser-high' | 'boulder' | 'shockwave' | 'spiral-orb';
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  timer: number;
  phase: number;
}

type DinoSkinId = 'emerald' | 'cyber' | 'solar' | 'cosmic';
type CreatureId = 'trex' | 'triceratops' | 'sabertooth' | 'stegosaurus' | 'mammoth' | 'dragon';

interface Obstacle {
  uid: number;
  x: number;
  y: number;
  baseY: number;
  width: number;
  height: number;
  kind: ObstacleKind;
  extraSpeed: number;
  vy: number;
  phase: number;
  passed: boolean;
}

interface GroundPit {
  uid: number;
  x: number;
  width: number;
}

interface SkyPlatform {
  uid: number;
  x: number;
  y: number;
  baseY: number;
  width: number;
  phase: number;
}

interface SpringPad {
  uid: number;
  x: number;
  y: number;
  width: number;
  height: number;
  compressedTimer: number;
}

interface Collectible {
  uid: number;
  x: number;
  y: number;
  radius: number;
  kind: CollectibleKind;
  letterChar?: string;
  phase: number;
  collected: boolean;
}

interface Particle3D {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  size: number;
  colorHex: number;
}

interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

interface BiomeTheme {
  nameAr: string;
  nameEn: string;
  skyTop: string;
  skyBottom: string;
  sunColor: string;
  mountainFar: string;
  groundTop: string;
  groundFill: string;
  pitGlow: string;
  accent: string;
  obstaclePrimary: string;
  obstacleHighlight: string;
}

interface ProductWordMission {
  productId: string;
  wordAr: string[];
  wordEn: string[];
}

interface DinoSkinConfig {
  id: DinoSkinId;
  nameAr: string;
  nameEn: string;
  unlockLevel: number;
  body: string;
  belly: string;
  spike: string;
  visor?: string;
}

const DINO_SKINS: DinoSkinConfig[] = [
  {
    id: 'emerald',
    nameAr: 'الديناصور الكلاسيكي',
    nameEn: 'Emerald Rex',
    unlockLevel: 1,
    body: '#10B981',
    belly: '#A7F3D0',
    spike: '#FBBF24',
  },
  {
    id: 'cyber',
    nameAr: 'سايبر نيون',
    nameEn: 'Cyber Visor',
    unlockLevel: 1,
    body: '#0EA5E9',
    belly: '#BAE6FD',
    spike: '#22D3EE',
    visor: '#F43F5E',
  },
  {
    id: 'solar',
    nameAr: 'الشعلة الذهبية',
    nameEn: 'Solar Blaze',
    unlockLevel: 10,
    body: '#F59E0B',
    belly: '#FEF08A',
    spike: '#EF4444',
    visor: '#FFFFFF',
  },
  {
    id: 'cosmic',
    nameAr: 'المجرة البنفسجية',
    nameEn: 'Cosmic Nova',
    unlockLevel: 25,
    body: '#A855F7',
    belly: '#F3E8FF',
    spike: '#22D3EE',
    visor: '#FDE047',
  },
];

const PRODUCT_WORD_MISSIONS: ProductWordMission[] = [
  { productId: 'prod-50', wordAr: ['ن', 'ظ', 'ا', 'ر', 'ة'], wordEn: ['L', 'E', 'N', 'O', 'V', 'O'] },
  { productId: 'prod-49', wordAr: ['س', 'ا', 'ع', 'ة'], wordEn: ['W', 'A', 'T', 'C', 'H'] },
  { productId: 'prod-24', wordAr: ['ر', 'و', 'ب', 'و', 'ت'], wordEn: ['R', 'O', 'B', 'O', 'T'] },
  { productId: 'prod-26', wordAr: ['ك', 'ي', 'ب', 'و', 'ر', 'د'], wordEn: ['A', 'U', 'L', 'A'] },
  { productId: 'prod-29', wordAr: ['م', 'ا', 'و', 'س'], wordEn: ['M', 'O', 'U', 'S', 'E'] },
  { productId: 'prod-43', wordAr: ['أ', 'ل', 'ع', 'ا', 'ب'], wordEn: ['S', 'W', 'I', 'T', 'C', 'H'] },
  { productId: 'prod-25', wordAr: ['م', 'ن', 'ز', 'ل'], wordEn: ['S', 'M', 'A', 'R', 'T'] },
  { productId: 'prod-44', wordAr: ['م', 'ن', 'ش', 'ا', 'ر'], wordEn: ['S', 'A', 'W'] },
  { productId: 'prod-2', wordAr: ['س', 'ر', 'و', 'ا', 'ل'], wordEn: ['P', 'A', 'N', 'T', 'S'] },
  { productId: 'prod-22', wordAr: ['ت', 'ح', 'ك', 'م'], wordEn: ['X', 'B', 'O', 'X'] },
  { productId: 'prod-30', wordAr: ['م', 'ي', 'ك', 'ا', 'ن', 'ي', 'ك'], wordEn: ['M', 'E', 'R', 'C', 'U', 'R', 'Y'] },
  { productId: 'prod-8', wordAr: ['ه', 'د', 'ي', 'ة'], wordEn: ['G', 'I', 'F', 'T'] },
];

interface CreatureConfig {
  id: CreatureId;
  unlockLevel: number;
  nameAr: string;
  nameEn: string;
  eraAr: string;
  eraEn: string;
  abilityNameAr: string;
  abilityNameEn: string;
  abilityDescAr: string;
  abilityDescEn: string;
  cooldownSec: number;
  accentColor: string;
  baseBody: string;
  baseBelly: string;
  baseSpike: string;
}

const CREATURE_ROSTER: CreatureConfig[] = [
  {
    id: 'trex',
    unlockLevel: 1,
    nameAr: 'التيرانوصور (T-Rex)',
    nameEn: 'Apex T-Rex',
    eraAr: 'العصر الطباشيري',
    eraEn: 'Cretaceous',
    abilityNameAr: 'زئير البلازما',
    abilityNameEn: 'Plasma Roar',
    abilityDescAr: 'يطلق موجة بلازما كاسرة لدرع الزعماء',
    abilityDescEn: 'Fires shield-piercing plasma wave',
    cooldownSec: 10,
    accentColor: '#22D3EE',
    baseBody: '#10B981',
    baseBelly: '#A7F3D0',
    baseSpike: '#FBBF24',
  },
  {
    id: 'triceratops',
    unlockLevel: 200,
    nameAr: 'التريسيراتوبس (200)',
    nameEn: 'Triceratops (200)',
    eraAr: 'عصر الديناصورات',
    eraEn: 'Late Cretaceous',
    abilityNameAr: 'اندفاع القرون',
    abilityNameEn: 'Horned Charge',
    abilityDescAr: 'درع مؤقت 6ث + تحطيم الفخاخ والزعماء',
    abilityDescEn: '6s Shield + unstoppable ramming charge',
    cooldownSec: 11,
    accentColor: '#38BDF8',
    baseBody: '#0284C7',
    baseBelly: '#BAE6FD',
    baseSpike: '#FACC15',
  },
  {
    id: 'sabertooth',
    unlockLevel: 300,
    nameAr: 'النمر السيفي (300)',
    nameEn: 'Saber-Tooth (300)',
    eraAr: 'العصر الجليدي',
    eraEn: 'Ice Age',
    abilityNameAr: 'انقضاض الزمن',
    abilityNameEn: 'Chrono Pounce',
    abilityDescAr: 'يبطئ الزمن 4ث ويطلق مخالب حادة',
    abilityDescEn: '4s Time Slow + twin razor blades',
    cooldownSec: 9,
    accentColor: '#F59E0B',
    baseBody: '#D97706',
    baseBelly: '#FEF3C7',
    baseSpike: '#78350F',
  },
  {
    id: 'stegosaurus',
    unlockLevel: 400,
    nameAr: 'ستيغوصوروس (400)',
    nameEn: 'Stegosaurus (400)',
    eraAr: 'العصر الجوراسي',
    eraEn: 'Jurassic Era',
    abilityNameAr: 'وابل الأشواك',
    abilityNameEn: 'Spike Barrage',
    abilityDescAr: 'يطلق 4 أشواك كريستالية خارقة',
    abilityDescEn: 'Launches 4 piercing crystal spikes',
    cooldownSec: 10,
    accentColor: '#A855F7',
    baseBody: '#65A30D',
    baseBelly: '#ECFCCB',
    baseSpike: '#F97316',
  },
  {
    id: 'mammoth',
    unlockLevel: 500,
    nameAr: 'الماموث الصوفي (500)',
    nameEn: 'Woolly Mammoth (500)',
    eraAr: 'العصور القديمة',
    eraEn: 'Ancient Tundra',
    abilityNameAr: 'زلزال الماموث',
    abilityNameEn: 'Earthshaker',
    abilityDescAr: 'يسحق العوائق ويهز الزعماء + درع',
    abilityDescEn: 'Seismic wave clears traps + Boss stun',
    cooldownSec: 11,
    accentColor: '#FB923C',
    baseBody: '#78350F',
    baseBelly: '#D6D3D1',
    baseSpike: '#FDE68A',
  },
  {
    id: 'dragon',
    unlockLevel: 600,
    nameAr: 'تنين العصور الوسطى (600)',
    nameEn: 'Medieval Dragon (600)',
    eraAr: 'العصور الوسطى',
    eraEn: 'Medieval Legend',
    abilityNameAr: 'عاصفة اللهب',
    abilityNameEn: 'Dragon Inferno',
    abilityDescAr: 'تحليق 4.5ث + 5 كرات لهب مدمرة',
    abilityDescEn: '4.5s Winged Glide + 5 inferno blasts',
    cooldownSec: 12,
    accentColor: '#F43F5E',
    baseBody: '#BE123C',
    baseBelly: '#FDE047',
    baseSpike: '#FACC15',
  },
];

const MAX_LEVEL = 2000;
const PHASE_TWO_START = 1001;
const CANVAS_W = 960;
const CANVAS_H = 380;
const GROUND_Y = 312;
const DINO_X = 96;
const STAND_W = 46;
const STAND_H = 56;
const DUCK_W = 60;
const DUCK_H = 32;

// 2D simulation coordinates -> 3D world coordinates mapping
const WSCALE = 0.025;
const ORIGIN_X_PX = 360;
const toWorldX = (px: number) => (px - ORIGIN_X_PX) * WSCALE;
const toWorldY = (py: number) => (GROUND_Y - py) * WSCALE;

const STORAGE_BEST_SCORE_KEY = 'omnimarket_dino_best_score_v1';
const STORAGE_BEST_LEVEL_KEY = 'omnimarket_dino_best_level_v1';
const STORAGE_UNLOCKED_PRODUCTS_KEY = 'omnimarket_dino_unlocked_products_v1';
const STORAGE_SKIN_KEY = 'omnimarket_dino_skin_v1';
const STORAGE_CREATURE_KEY = 'omnimarket_dino_creature_v1';
const STORAGE_PART2_UNLOCKED_KEY = 'omnimarket_dino_part2_unlocked_v1';
const STORAGE_PART2_BEST_SCORE_KEY = 'omnimarket_dino_part2_best_score_v1';
const STORAGE_PART2_BEST_LEVEL_KEY = 'omnimarket_dino_part2_best_level_v1';
const STORAGE_PART2_CREATURE_KEY = 'omnimarket_dino_part2_creature_v1';
const YOUTUBE_CHANNEL_URL = 'https://www.youtube.com/@omnimarket-shop?sub_confirmation=1';

let nextUid = 1;

function getBiomeForLevel(level: number): BiomeTheme {
  if (level <= 150) {
    return {
      nameAr: 'وادي الغروب الذهبي',
      nameEn: 'Golden Sunset Canyon',
      skyTop: '#241236',
      skyBottom: '#7C2D12',
      sunColor: '#FDE047',
      mountainFar: '#431407',
      groundTop: '#F59E0B',
      groundFill: '#1C0D06',
      pitGlow: '#F97316',
      accent: '#FBBF24',
      obstaclePrimary: '#16A34A',
      obstacleHighlight: '#4ADE80',
    };
  }
  if (level <= 400) {
    return {
      nameAr: 'غابة الزمرد المضيئة',
      nameEn: 'Luminous Emerald Jungle',
      skyTop: '#042F2E',
      skyBottom: '#065F46',
      sunColor: '#6EE7B7',
      mountainFar: '#064E3B',
      groundTop: '#34D399',
      groundFill: '#031914',
      pitGlow: '#10B981',
      accent: '#5EEAD4',
      obstaclePrimary: '#0EA5E9',
      obstacleHighlight: '#7DD3FC',
    };
  }
  if (level <= 700) {
    return {
      nameAr: 'واحة السايبر الكريستالية',
      nameEn: 'Crystal Cyber Oasis',
      skyTop: '#090D24',
      skyBottom: '#164E63',
      sunColor: '#22D3EE',
      mountainFar: '#0F172A',
      groundTop: '#22D3EE',
      groundFill: '#060B17',
      pitGlow: '#06B6D4',
      accent: '#67E8F9',
      obstaclePrimary: '#EC4899',
      obstacleHighlight: '#F9A8D4',
    };
  }
  if (level <= 1000) {
    return {
      nameAr: 'قمة الحمم البركانية',
      nameEn: 'Volcanic Magma Ridge',
      skyTop: '#22060A',
      skyBottom: '#7F1D1D',
      sunColor: '#FB923C',
      mountainFar: '#450A0A',
      groundTop: '#F97316',
      groundFill: '#140404',
      pitGlow: '#EF4444',
      accent: '#FDBA74',
      obstaclePrimary: '#FACC15',
      obstacleHighlight: '#FEF08A',
    };
  }
  if (level <= 1350) {
    return {
      nameAr: 'هاوية الحفر الكهربائية (المرحلة 2)',
      nameEn: 'Electro Abyss Pits (Stage 2)',
      skyTop: '#0B0622',
      skyBottom: '#3B0764',
      sunColor: '#A855F7',
      mountainFar: '#210A38',
      groundTop: '#E879F9',
      groundFill: '#080312',
      pitGlow: '#EC4899',
      accent: '#F0ABFC',
      obstaclePrimary: '#22D3EE',
      obstacleHighlight: '#A5F3FC',
    };
  }
  if (level <= 1700) {
    return {
      nameAr: 'متاهة الأشكال المتحركة',
      nameEn: 'Kinetic Shapes Dimension',
      skyTop: '#041628',
      skyBottom: '#154266',
      sunColor: '#38BDF8',
      mountainFar: '#0C253E',
      groundTop: '#38BDF8',
      groundFill: '#040C16',
      pitGlow: '#F43F5E',
      accent: '#7DD3FC',
      obstaclePrimary: '#FB923C',
      obstacleHighlight: '#FDE047',
    };
  }
  return {
    nameAr: 'قلعة الكأس الإمبراطوري الذهبي',
    nameEn: 'Golden Cup Imperial Citadel',
    skyTop: '#1D0F03',
    skyBottom: '#653A06',
    sunColor: '#FACC15',
    mountainFar: '#3E2204',
    groundTop: '#FACC15',
    groundFill: '#120901',
    pitGlow: '#F59E0B',
    accent: '#FEF08A',
    obstaclePrimary: '#F43F5E',
    obstacleHighlight: '#FDA4AF',
  };
}

function getLevelSpeed(level: number): number {
  const clamped = Math.max(1, Math.min(MAX_LEVEL, level));
  const t = (clamped - 1) / (MAX_LEVEL - 1);
  return 340 + 370 * Math.pow(t, 0.85);
}

function getScoreRequiredForLevel(level: number): number {
  if (level <= 1) return 0;
  return Math.floor((level - 1) * 112 + Math.pow(level - 1, 1.08) * 1.65);
}

function createBossForMilestone(milestone: number, part: GamePart = 'part1'): BossState {
  const tier = Math.max(1, Math.round(milestone / 100));
  if (part === 'part2') {
    const meta = pickPart2BossMetadata(milestone);
    return {
      milestone,
      tier,
      archetype: meta.archetype,
      nameAr: meta.ar,
      nameEn: meta.en,
      hp: meta.maxHp,
      maxHp: meta.maxHp,
      x: CANVAS_W + 90,
      y: GROUND_Y - 135,
      baseY: GROUND_Y - 135,
      phase: 0,
      attackTimer: 1.0,
      attackStep: 0,
      shieldTimer: 0,
      shieldCooldown: tier >= 2 ? Math.max(5.0, 8.8 - tier * 0.2) : 999,
      hitFlashTimer: 0,
      enraged: false,
    };
  }
  const archetypes: { arch: BossArchetype; ar: string; en: string }[] = [
    { arch: 'titan', ar: 'حارس الوادي المدرّع', en: 'Armored Canyon Titan' },
    { arch: 'wyvern', ar: 'تنين الصاعقة المجنّح', en: 'Thunder Sky Wyvern' },
    { arch: 'arachnid', ar: 'عنكبوت الليزر الآلي', en: 'Cyber Laser Arachnid' },
    { arch: 'colossus', ar: 'عملاق الحمم الكريستالي', en: 'Volcanic Crystal Colossus' },
    { arch: 'emperor', ar: 'الإمبراطور حارس الكأس', en: 'Imperial Cup Sovereign' },
  ];
  const pick = milestone >= 2000
    ? { arch: 'emperor' as BossArchetype, ar: 'الإمبراطور الأخير حارس الكأس', en: 'Final Cup Emperor' }
    : archetypes[(tier - 1) % archetypes.length];
  const maxHp = 50 + (tier - 1) * 24;
  return {
    milestone,
    tier,
    archetype: pick.arch,
    nameAr: `${pick.ar} (${milestone})`,
    nameEn: `${pick.en} (Lv.${milestone})`,
    hp: maxHp,
    maxHp,
    x: CANVAS_W + 90,
    y: GROUND_Y - 135,
    baseY: GROUND_Y - 135,
    phase: 0,
    attackTimer: 1.1,
    attackStep: 0,
    shieldTimer: 0,
    shieldCooldown: tier >= 2 ? Math.max(5.5, 9.2 - tier * 0.2) : 999,
    hitFlashTimer: 0,
    enraged: false,
  };
}

function getLevelFromScore(score: number): number {
  let lo = 1;
  let hi = MAX_LEVEL;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (getScoreRequiredForLevel(mid) <= score) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

class SoundSynth {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtor =
        window.AudioContext ||
        (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtor) this.ctx = new AudioCtor();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public playJump(isDouble = false, isSpring = false) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = isSpring ? 'sine' : isDouble ? 'triangle' : 'square';
    osc.frequency.setValueAtTime(isSpring ? 330 : isDouble ? 420 : 280, now);
    osc.frequency.exponentialRampToValueAtTime(
      isSpring ? 1020 : isDouble ? 780 : 540,
      now + (isSpring ? 0.18 : 0.11),
    );
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (isSpring ? 0.2 : 0.13));
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.21);
  }

  public playChime() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.setValueAtTime(1320, now + 0.055);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public playLetter(stepIndex = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const base = 520 + Math.min(stepIndex, 6) * 75;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.45, now + 0.12);
    gain.gain.setValueAtTime(0.095, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public playWordComplete() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.06);
      gain.gain.setValueAtTime(0.095, now + idx * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.25);
    });
  }

  public playPowerUp() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [493, 659, 880].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.045);
      gain.gain.setValueAtTime(0.08, now + idx * 0.045);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.045 + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.045);
      osc.stop(now + idx * 0.045 + 0.15);
    });
  }

  public playLevelUp() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [587, 740, 880, 1175].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.05);
      gain.gain.setValueAtTime(0.075, now + idx * 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.05 + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.05);
      osc.stop(now + idx * 0.05 + 0.19);
    });
  }

  public playHit(shielded = false) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(shielded ? 360 : 190, now);
    osc.frequency.exponentialRampToValueAtTime(shielded ? 120 : 52, now + 0.22);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  public playLaser(isSuper = false) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = isSuper ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(isSuper ? 960 : 720, now);
    osc.frequency.exponentialRampToValueAtTime(isSuper ? 320 : 280, now + 0.09);
    gain.gain.setValueAtTime(isSuper ? 0.09 : 0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  public playBossRoar() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [140, 105, 82].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.65, now + idx * 0.08 + 0.24);
      gain.gain.setValueAtTime(0.1, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.26);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.27);
    });
  }
}

interface DinoRunnerGameProps {
  lang: StoreLang;
  currency?: StoreCurrency;
  liveFxRates?: Record<string, number>;
  translatedCatalog?: Record<string, TranslatedProductCopy>;
  products: Product[];
  onQuickViewProduct: (product: Product) => void;
}

export function DinoRunnerGame({
  lang,
  currency,
  liveFxRates,
  translatedCatalog,
  products,
  onQuickViewProduct,
}: DinoRunnerGameProps) {
  const isEn = !isArabicLang(lang);
  const webglMountRef = useRef<HTMLDivElement | null>(null);
  const fxCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const scoreSpanRef = useRef<HTMLSpanElement | null>(null);
  const levelBarRef = useRef<HTMLDivElement | null>(null);
  const uiCacheRef = useRef({
    level: 1,
    combo: 0,
    lives: 1,
    shield: 0,
    abilityPct: 0,
    magnet: 0,
    turbo: 0,
    double: 0,
    lowG: 0,
    slowMo: 0,
  });
  const soundRef = useRef(new SoundSynth());
  const pointerTrackerRef = useRef<{ active: boolean; startY: number; swipedDuck: boolean }>({
    active: false,
    startY: 0,
    swipedDuck: false,
  });

  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [cameraMode, setCameraMode] = useState<CameraMode>('angled');
  const cameraModeRef = useRef<CameraMode>('angled');
  useEffect(() => {
    cameraModeRef.current = cameraMode;
  }, [cameraMode]);

  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [lives, setLives] = useState(1);
  const [combo, setCombo] = useState(0);
  const [shieldTime, setShieldTime] = useState(0);
  const [abilityCharge, setAbilityCharge] = useState(0);
  const [canFreeRevive, setCanFreeRevive] = useState(false);
  const [magnetTime, setMagnetTime] = useState(0);
  const [turboTime, setTurboTime] = useState(0);
  const [doubleTime, setDoubleTime] = useState(0);
  const [lowGTime, setLowGTime] = useState(0);
  const [slowMoTime, setSlowMoTime] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [lastUnlockedBannerId, setLastUnlockedBannerId] = useState<string | null>(null);
  const [bossHud, setBossHud] = useState<BossHudState | null>(null);

  const [gamePart, setGamePart] = useState<GamePart>('part1');
  const [part2Unlocked, setPart2Unlocked] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_PART2_UNLOCKED_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [part2VerifyState, setPart2VerifyState] = useState<'IDLE' | 'WAITING_CHANNEL' | 'TOO_FAST'>('IDLE');
  const [part2CanManualConfirm, setPart2CanManualConfirm] = useState(false);
  const visitStartedAtRef = useRef<number>(0);
  const leftTabRef = useRef<boolean>(false);

  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      return Number(localStorage.getItem(STORAGE_BEST_SCORE_KEY)) || 0;
    } catch {
      return 0;
    }
  });

  const [bestLevel, setBestLevel] = useState<number>(() => {
    try {
      return Math.max(1, Number(localStorage.getItem(STORAGE_BEST_LEVEL_KEY)) || 1);
    } catch {
      return 1;
    }
  });

  const [part2BestScore, setPart2BestScore] = useState<number>(() => {
    try {
      return Number(localStorage.getItem(STORAGE_PART2_BEST_SCORE_KEY)) || 0;
    } catch {
      return 0;
    }
  });

  const [part2BestLevel, setPart2BestLevel] = useState<number>(() => {
    try {
      return Math.max(1, Number(localStorage.getItem(STORAGE_PART2_BEST_LEVEL_KEY)) || 1);
    } catch {
      return 1;
    }
  });

  const [selectedSkin, setSelectedSkin] = useState<DinoSkinId>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SKIN_KEY) as DinoSkinId | null;
      if (saved && DINO_SKINS.some((sk) => sk.id === saved)) return saved;
    } catch {
      // ignore
    }
    return 'emerald';
  });

  const [selectedCreature, setSelectedCreature] = useState<CreatureId>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CREATURE_KEY) as CreatureId | null;
      if (saved && CREATURE_ROSTER.some((c) => c.id === saved)) return saved;
    } catch {
      // ignore
    }
    return 'trex';
  });

  const [selectedPart2Creature, setSelectedPart2Creature] = useState<Part2CreatureId>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PART2_CREATURE_KEY) as Part2CreatureId | null;
      if (saved && PART2_CREATURE_ROSTER.some((c) => c.id === saved)) return saved;
    } catch {
      // ignore
    }
    return 'raptor';
  });

  const [unlockedProductIds, setUnlockedProductIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_UNLOCKED_PRODUCTS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as string[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  const activeMissions = useMemo(() => {
    const productMap = new Map(products.map((p) => [p.id, p]));
    const filtered = PRODUCT_WORD_MISSIONS.filter((m) => productMap.has(m.productId));
    if (filtered.length > 0) return filtered;
    return products.slice(0, 6).map((p) => ({
      productId: p.id,
      wordAr: ['م', 'ن', 'ت', 'ج'],
      wordEn: ['D', 'E', 'A', 'L'],
    }));
  }, [products]);

  const [missionIdx, setMissionIdx] = useState(0);
  const [collectedMask, setCollectedMask] = useState<boolean[]>(() =>
    activeMissions[0]
      ? (isEn ? activeMissions[0].wordEn : activeMissions[0].wordAr).map(() => false)
      : [],
  );

  const currentMission = activeMissions[missionIdx % activeMissions.length];
  const currentTargetLetters = useMemo(
    () =>
      currentMission
        ? isEn
          ? currentMission.wordEn
          : currentMission.wordAr
        : [],
    [currentMission, isEn],
  );
  const currentTargetProduct = useMemo(
    () => products.find((p) => p.id === currentMission?.productId),
    [products, currentMission],
  );

  useEffect(() => {
    setCollectedMask(currentTargetLetters.map(() => false));
    simRef.current.missionIdx = missionIdx % activeMissions.length;
    simRef.current.targetLetters = currentTargetLetters;
    simRef.current.collectedMask = currentTargetLetters.map(() => false);
    simRef.current.collectibles = simRef.current.collectibles.filter(
      (c) => c.kind !== 'letter',
    );
  }, [missionIdx, currentTargetLetters, activeMissions.length]);

  const unlockedProducts = useMemo(
    () =>
      unlockedProductIds
        .map((id) => products.find((p) => p.id === id))
        .filter((item): item is Product => Boolean(item)),
    [unlockedProductIds, products],
  );

  const activeSkinObj = useMemo(
    () => DINO_SKINS.find((sk) => sk.id === selectedSkin) || DINO_SKINS[0],
    [selectedSkin],
  );

  const activeCreatureObj: CreatureConfig | Part2CreatureConfig = useMemo(() => {
    if (gamePart === 'part2') {
      return PART2_CREATURE_ROSTER.find((c) => c.id === selectedPart2Creature) || PART2_CREATURE_ROSTER[0];
    }
    return CREATURE_ROSTER.find((c) => c.id === selectedCreature) || CREATURE_ROSTER[0];
  }, [gamePart, selectedCreature, selectedPart2Creature]);

  const activeBestScore = gamePart === 'part2' ? part2BestScore : bestScore;
  const activeBestLevel = gamePart === 'part2' ? part2BestLevel : bestLevel;

  const simRef = useRef({
    part: 'part1' as GamePart,
    state: 'TITLE_MENU' as GameState,
    dinoY: GROUND_Y - STAND_H,
    dinoVy: 0,
    isGrounded: true,
    isDucking: false,
    jumpsRemaining: 2,
    jumpBufferTimer: 0,
    coyoteTimer: 0,
    invulnTimer: 0,
    shakeTimer: 0,
    lives: 1,
    shieldTimer: 0,
    abilityCharge: 0,
    shockwaveTimer: 0,
    roarAnimTimer: 0,
    magnetTimer: 0,
    turboTimer: 0,
    doubleTimer: 0,
    lowGTimer: 0,
    slowMoTimer: 0,
    combo: 0,
    comboTimer: 0,
    score: 0,
    level: 1,
    reviveUsed: false,
    speed: getLevelSpeed(1),
    groundOffset: 0,
    spawnTimer: 0.75,
    springTimer: 4.5,
    levelFlashTimer: 0,
    levelFlashText: '',
    animTime: 0,
    cupX: null as number | null,
    obstacles: [] as Obstacle[],
    pits: [] as GroundPit[],
    skyPlatforms: [] as SkyPlatform[],
    springPads: [] as SpringPad[],
    collectibles: [] as Collectible[],
    particles: [] as Particle3D[],
    floatingTexts: [] as FloatingText[],
    missionIdx: 0,
    targetLetters: currentTargetLetters,
    collectedMask: currentTargetLetters.map(() => false),
    nextBossMilestone: 100,
    bossWarmupTimer: 0,
    boss: null as BossState | null,
    bossAutoFireTimer: 0,
    manualFireCooldown: 0,
    bossOrbSpawnTimer: 3.0,
    playerShots: [] as PlayerShot[],
    bossAttacks: [] as BossAttack[],
  });

  const skinRef = useRef(activeSkinObj);
  useEffect(() => {
    skinRef.current = activeSkinObj;
  }, [activeSkinObj]);

  const creatureRef = useRef<CreatureConfig | Part2CreatureConfig>(activeCreatureObj);
  useEffect(() => {
    creatureRef.current = activeCreatureObj;
  }, [activeCreatureObj]);

  const missionsRef = useRef(activeMissions);
  useEffect(() => {
    missionsRef.current = activeMissions;
  }, [activeMissions]);

  const persistProgress = useCallback((finalScore: number, finalLevel: number) => {
    if (simRef.current.part === 'part2') {
      setPart2BestScore((prev) => {
        const next = Math.max(prev, Math.floor(finalScore));
        try {
          localStorage.setItem(STORAGE_PART2_BEST_SCORE_KEY, String(next));
        } catch {
          // ignore
        }
        return next;
      });
      setPart2BestLevel((prev) => {
        const next = Math.max(prev, finalLevel);
        try {
          localStorage.setItem(STORAGE_PART2_BEST_LEVEL_KEY, String(next));
        } catch {
          // ignore
        }
        return next;
      });
      return;
    }

    setBestScore((prev) => {
      const next = Math.max(prev, Math.floor(finalScore));
      try {
        localStorage.setItem(STORAGE_BEST_SCORE_KEY, String(next));
      } catch {
        // ignore
      }
      return next;
    });
    setBestLevel((prev) => {
      const next = Math.max(prev, finalLevel);
      try {
        localStorage.setItem(STORAGE_BEST_LEVEL_KEY, String(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const completePart2Unlock = useCallback(() => {
    setPart2Unlocked(true);
    setPart2VerifyState('IDLE');
    setPart2CanManualConfirm(false);
    try {
      localStorage.setItem(STORAGE_PART2_UNLOCKED_KEY, '1');
    } catch {
      // ignore
    }
    soundRef.current.playWordComplete();
    simRef.current.levelFlashTimer = 3.2;
    simRef.current.levelFlashText = isEn
      ? 'CRIMSON PART 2 UNLOCKED! THANKS FOR FOLLOWING!'
      : 'تم فتح الجزء الثاني الأحمر بنجاح! شكراً لمتابعتك!';
  }, [isEn]);

  const handleYouTubeVisitStart = useCallback(() => {
    visitStartedAtRef.current = Date.now();
    leftTabRef.current = false;
    setPart2VerifyState('WAITING_CHANNEL');
    setPart2CanManualConfirm(false);
  }, []);

  useEffect(() => {
    if (part2VerifyState !== 'WAITING_CHANNEL' || part2Unlocked) return;
    const timer = window.setTimeout(() => {
      setPart2CanManualConfirm(true);
    }, 5000);

    const evaluateReturn = () => {
      const elapsed = Date.now() - visitStartedAtRef.current;
      if (leftTabRef.current && elapsed >= 4000) {
        completePart2Unlock();
      } else if (leftTabRef.current && elapsed >= 400 && elapsed < 4000) {
        setPart2VerifyState('TOO_FAST');
        setPart2CanManualConfirm(false);
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        leftTabRef.current = true;
      } else {
        evaluateReturn();
      }
    };

    const onBlur = () => {
      leftTabRef.current = true;
    };

    const onFocus = () => {
      evaluateReturn();
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('blur', onBlur);
    window.addEventListener('focus', onFocus);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('focus', onFocus);
    };
  }, [completePart2Unlock, part2Unlocked, part2VerifyState]);

  const switchGamePart = useCallback((targetPart: GamePart) => {
    const s = simRef.current;
    if (s.part === targetPart) return;
    s.part = targetPart;
    s.state = 'TITLE_MENU';
    s.score = 0;
    s.level = 1;
    s.lives = 1;
    s.shieldTimer = 0;
    s.abilityCharge = 35;
    s.magnetTimer = 0;
    s.turboTimer = 0;
    s.doubleTimer = 0;
    s.lowGTimer = 0;
    s.slowMoTimer = 0;
    s.combo = 0;
    s.comboTimer = 0;
    s.boss = null;
    s.obstacles = [];
    s.pits = [];
    s.skyPlatforms = [];
    s.springPads = [];
    s.collectibles = [];
    s.playerShots = [];
    s.bossAttacks = [];
    s.cupX = null;
    s.nextBossMilestone = 100;
    s.dinoY = GROUND_Y - STAND_H;
    s.dinoVy = 0;
    s.isGrounded = true;
    s.isDucking = false;
    setGamePart(targetPart);
    setGameState('TITLE_MENU');
    setScore(0);
    setLevel(1);
    setLives(1);
    setCombo(0);
    setShieldTime(0);
    setAbilityCharge(35);
    setBossHud(null);
    setMagnetTime(0);
    setTurboTime(0);
    setDoubleTime(0);
    setLowGTime(0);
    setSlowMoTime(0);
  }, []);

  const unlockProductById = useCallback((productId: string) => {
    setUnlockedProductIds((prev) => {
      const next = [productId, ...prev.filter((id) => id !== productId)];
      try {
        localStorage.setItem(STORAGE_UNLOCKED_PRODUCTS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    setLastUnlockedBannerId(productId);
  }, []);

  const spawnParticles = (px: number, py: number, colorStr: string, count: number, spread = 220) => {
    const s = simRef.current;
    const room = Math.max(0, 28 - s.particles.length);
    const n = Math.min(count, room);
    const hex = parseInt(colorStr.replace('#', ''), 16) || 0x22d3ee;
    const wx = toWorldX(px);
    const wy = Math.max(0.08, toWorldY(py));
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const mag = (1.5 + (Math.random() * spread) / 48);
      s.particles.push({
        x: wx,
        y: wy,
        z: (Math.random() - 0.5) * 0.7,
        vx: Math.cos(a) * mag,
        vy: Math.abs(Math.sin(a)) * mag * 0.8 + 1.8,
        vz: (Math.random() - 0.5) * 3.0,
        life: 0,
        maxLife: 0.34 + Math.random() * 0.28,
        size: 0.06 + Math.random() * 0.08,
        colorHex: hex,
      });
    }
  };

  const addFloatingText = (x: number, y: number, text: string, color: string) => {
    if (simRef.current.floatingTexts.length >= 10) return;
    simRef.current.floatingTexts.push({
      x,
      y,
      vy: -54,
      text,
      color,
      life: 0,
      maxLife: 1.0,
    });
  };

  const startNewRun = useCallback(() => {
    const s = simRef.current;
    if (s.part === 'part2' && !part2Unlocked) return;
    s.state = 'PLAYING';
    s.dinoY = GROUND_Y - STAND_H;
    s.dinoVy = 0;
    s.isGrounded = true;
    s.isDucking = false;
    s.jumpsRemaining = 2;
    s.jumpBufferTimer = 0;
    s.coyoteTimer = 0;
    s.invulnTimer = 0;
    s.shakeTimer = 0;
    s.lives = 1;
    s.shieldTimer = 0;
    s.abilityCharge = 35;
    s.shockwaveTimer = 0;
    s.roarAnimTimer = 0;
    s.reviveUsed = false;
    s.magnetTimer = 0;
    s.turboTimer = 0;
    s.doubleTimer = 0;
    s.lowGTimer = 0;
    s.slowMoTimer = 0;
    s.combo = 0;
    s.comboTimer = 0;
    s.score = 0;
    s.level = 1;
    s.speed = getLevelSpeed(1);
    s.spawnTimer = 0.65;
    s.springTimer = 3.8;
    s.cupX = null;
    s.levelFlashTimer = 0;
    s.levelFlashText = '';
    s.obstacles = [];
    s.pits = [];
    s.skyPlatforms = [];
    s.springPads = [];
    s.collectibles = [];
    s.particles = [];
    s.floatingTexts = [];
    s.boss = null;
    s.playerShots = [];
    s.bossAttacks = [];
    s.bossAutoFireTimer = 0.25;
    s.manualFireCooldown = 0;
    s.bossOrbSpawnTimer = 3.2;
    s.nextBossMilestone = 100;
    s.bossWarmupTimer = 0;

    uiCacheRef.current = {
      level: 1,
      combo: 0,
      lives: 1,
      shield: 0,
      abilityPct: 35,
      magnet: 0,
      turbo: 0,
      double: 0,
      lowG: 0,
      slowMo: 0,
    };
    if (scoreSpanRef.current) {
      scoreSpanRef.current.textContent = '0';
    }
    if (levelBarRef.current) {
      levelBarRef.current.style.width = '0%';
    }

    setScore(0);
    setLevel(1);
    setLives(1);
    setCombo(0);
    setShieldTime(0);
    setAbilityCharge(35);
    setCanFreeRevive(false);
    setBossHud(null);
    setMagnetTime(0);
    setTurboTime(0);
    setDoubleTime(0);
    setLowGTime(0);
    setSlowMoTime(0);
    setGameState('PLAYING');
  }, [part2Unlocked]);

  const handleFreeRevive = () => {
    const s = simRef.current;
    if (s.reviveUsed || s.level < 20) return;
    s.reviveUsed = true;
    s.state = 'PLAYING';
    s.dinoY = GROUND_Y - STAND_H - 12;
    s.dinoVy = -380;
    s.isGrounded = false;
    s.invulnTimer = 2.6;
    s.obstacles = [];
    s.pits = [];
    s.bossAttacks = [];
    setCanFreeRevive(false);
    soundRef.current.playPowerUp();
    spawnParticles(DINO_X + 24, s.dinoY + 28, '#34D399', 20, 220);
    addFloatingText(DINO_X + 35, s.dinoY - 12, isEn ? 'SECOND CHANCE!' : 'فرصة ثانية!', '#34D399');
    setGameState('PLAYING');
  };

  const triggerBossFire = useCallback(() => {
    const s = simRef.current;
    if (s.state !== 'PLAYING' || !s.boss || s.manualFireCooldown > 0) return;
    s.manualFireCooldown = 0.2;
    const dmg = s.doubleTimer > 0 || s.turboTimer > 0 ? 3 : 2;
    const shotY = s.isDucking && s.isGrounded ? s.dinoY + STAND_H - 18 : s.dinoY + 22;
    s.roarAnimTimer = 0.25;
    s.playerShots.push({
      uid: nextUid++,
      x: DINO_X + 48,
      y: shotY,
      vx: 760,
      vy: 0,
      damage: dmg,
      isSuper: false,
    });
    soundRef.current.playLaser(false);
  }, []);

  const triggerCreatureAbility = useCallback(() => {
    const s = simRef.current;
    if (s.state !== 'PLAYING' || s.abilityCharge < 100) return;
    const cr = creatureRef.current;
    s.abilityCharge = 0;
    uiCacheRef.current.abilityPct = 0;
    setAbilityCharge(0);
    s.shockwaveTimer = 0.6;
    s.roarAnimTimer = 0.55;
    s.shakeTimer = 0.28;
    soundRef.current.playWordComplete();

    const originY = s.dinoY + 24;
    spawnParticles(DINO_X + 36, originY, cr.accentColor, 24, 300);

    // Clear nearby ground/air obstacles ahead & deflect incoming boss projectiles
    let smashed = 0;
    s.obstacles.forEach((o) => {
      if (o.x >= DINO_X - 40 && o.x <= DINO_X + 440) {
        o.x = -260;
        smashed += 1;
        spawnParticles(DINO_X + 220, o.y + o.height * 0.5, cr.accentColor, 10, 200);
      }
    });
    s.bossAttacks.forEach((atk) => {
      if (atk.x >= DINO_X - 30 && atk.x <= DINO_X + 480) {
        atk.x = -260;
        smashed += 1;
        spawnParticles(atk.x, atk.y, '#FACC15', 8, 170);
      }
    });
    if (smashed > 0) {
      s.score += smashed * 60;
    }

    if (cr.id === 'trex') {
      // Plasma Roar: 3-way shield-piercing blast
      [-60, 0, 60].forEach((vyOffset, idx) => {
        s.playerShots.push({
          uid: nextUid++,
          x: DINO_X + 54,
          y: originY,
          vx: 860,
          vy: vyOffset,
          damage: idx === 1 ? 8 : 5,
          isSuper: true,
          pierceShield: true,
          scale: idx === 1 ? 1.55 : 1.05,
        });
      });
    } else if (cr.id === 'triceratops') {
      // Horned Charge: 6s Shield + 3.5s Turbo + heavy seismic horn blast
      s.shieldTimer = Math.max(s.shieldTimer, 6.0);
      setShieldTime(Math.ceil(s.shieldTimer));
      s.turboTimer = Math.max(s.turboTimer, 3.5);
      s.playerShots.push({
        uid: nextUid++,
        x: DINO_X + 54,
        y: originY,
        vx: 880,
        vy: 0,
        damage: 14,
        isSuper: true,
        pierceShield: true,
        scale: 1.7,
      });
    } else if (cr.id === 'sabertooth') {
      // Chrono Pounce: 4s SlowMo + LowG + twin crescent slashes
      s.slowMoTimer = Math.max(s.slowMoTimer, 4.0);
      s.lowGTimer = Math.max(s.lowGTimer, 4.0);
      if (s.isGrounded) {
        s.dinoVy = -420;
        s.isGrounded = false;
      }
      [-35, 35].forEach((vyOffset) => {
        s.playerShots.push({
          uid: nextUid++,
          x: DINO_X + 52,
          y: originY,
          vx: 920,
          vy: vyOffset,
          damage: 8,
          isSuper: true,
          pierceShield: true,
          scale: 1.35,
        });
      });
    } else if (cr.id === 'stegosaurus') {
      // Spike Barrage: 4 piercing crystal spikes
      [-110, -35, 35, 110].forEach((vyOffset) => {
        s.playerShots.push({
          uid: nextUid++,
          x: DINO_X + 50,
          y: originY - 6,
          vx: 840,
          vy: vyOffset,
          damage: 5,
          isSuper: true,
          pierceShield: true,
          scale: 1.15,
        });
      });
    } else if (cr.id === 'mammoth') {
      // Earthshaker: 5s Shield + massive earth shockwave + stun boss
      s.shieldTimer = Math.max(s.shieldTimer, 5.0);
      setShieldTime(Math.ceil(s.shieldTimer));
      if (s.boss) {
        s.boss.attackTimer += 1.6;
      }
      s.playerShots.push({
        uid: nextUid++,
        x: DINO_X + 56,
        y: originY,
        vx: 860,
        vy: 0,
        damage: 17,
        isSuper: true,
        pierceShield: true,
        scale: 1.9,
      });
    } else if (cr.id === 'dragon') {
      // Dragon Inferno: 4.5s Winged Glide + 5s Shield + 5 fireballs
      s.shieldTimer = Math.max(s.shieldTimer, 5.0);
      setShieldTime(Math.ceil(s.shieldTimer));
      s.lowGTimer = Math.max(s.lowGTimer, 4.5);
      [-120, -60, 0, 60, 120].forEach((vyOffset, idx) => {
        s.playerShots.push({
          uid: nextUid++,
          x: DINO_X + 56,
          y: originY,
          vx: 900,
          vy: vyOffset,
          damage: idx === 2 ? 7 : 5,
          isSuper: true,
          pierceShield: true,
          scale: idx === 2 ? 1.55 : 1.15,
        });
      });
    } else if (cr.id === 'raptor') {
      // Part 2 Crimson Dash: 2.8s Shield + Turbo + 3 piercing crimson bolts
      s.shieldTimer = Math.max(s.shieldTimer, 2.8);
      setShieldTime(Math.ceil(s.shieldTimer));
      s.turboTimer = Math.max(s.turboTimer, 2.8);
      [-55, 0, 55].forEach((vyOffset, idx) => {
        s.playerShots.push({
          uid: nextUid++,
          x: DINO_X + 54,
          y: originY,
          vx: 900,
          vy: vyOffset,
          damage: idx === 1 ? 9 : 6,
          isSuper: true,
          pierceShield: true,
          scale: idx === 1 ? 1.5 : 1.1,
        });
      });
    } else if (cr.id === 'rhino') {
      // Part 2 Iron Horn Ram: 7s Shield + massive crimson ram blast
      s.shieldTimer = Math.max(s.shieldTimer, 7.0);
      setShieldTime(Math.ceil(s.shieldTimer));
      s.turboTimer = Math.max(s.turboTimer, 3.2);
      s.playerShots.push({
        uid: nextUid++,
        x: DINO_X + 56,
        y: originY,
        vx: 920,
        vy: 0,
        damage: 16,
        isSuper: true,
        pierceShield: true,
        scale: 1.85,
      });
    } else if (cr.id === 'panther') {
      // Part 2 Shadow Blitz: 5s SlowMo + twin scarlet slash bolts
      s.slowMoTimer = Math.max(s.slowMoTimer, 5.0);
      [-32, 32].forEach((vyOffset) => {
        s.playerShots.push({
          uid: nextUid++,
          x: DINO_X + 54,
          y: originY,
          vx: 950,
          vy: vyOffset,
          damage: 10,
          isSuper: true,
          pierceShield: true,
          scale: 1.4,
        });
      });
    } else if (cr.id === 'ankylosaur') {
      // Part 2 Clubquake Blast: Stuns boss 2.2s + 5s Shield + heavy club wave
      s.shieldTimer = Math.max(s.shieldTimer, 5.0);
      setShieldTime(Math.ceil(s.shieldTimer));
      if (s.boss) {
        s.boss.attackTimer += 2.2;
      }
      s.playerShots.push({
        uid: nextUid++,
        x: DINO_X + 58,
        y: originY,
        vx: 880,
        vy: 0,
        damage: 19,
        isSuper: true,
        pierceShield: true,
        scale: 2.0,
      });
    } else if (cr.id === 'phoenix') {
      // Part 2 Phoenix Rebirth: +1 Heart + 5s Glide + 5 inferno feathers
      s.lives = Math.min(3, s.lives + 1);
      setLives(s.lives);
      s.lowGTimer = Math.max(s.lowGTimer, 5.0);
      s.shieldTimer = Math.max(s.shieldTimer, 4.0);
      setShieldTime(Math.ceil(s.shieldTimer));
      [-130, -65, 0, 65, 130].forEach((vyOffset, idx) => {
        s.playerShots.push({
          uid: nextUid++,
          x: DINO_X + 56,
          y: originY,
          vx: 920,
          vy: vyOffset,
          damage: idx === 2 ? 8 : 5,
          isSuper: true,
          pierceShield: true,
          scale: idx === 2 ? 1.5 : 1.15,
        });
      });
    } else {
      // Part 2 Hellfire Volley (cerberus): 5.5s Turbo Smash + 6 hellfire blasts
      s.turboTimer = Math.max(s.turboTimer, 5.5);
      s.shieldTimer = Math.max(s.shieldTimer, 5.5);
      setShieldTime(Math.ceil(s.shieldTimer));
      [-135, -80, -28, 28, 80, 135].forEach((vyOffset, idx) => {
        s.playerShots.push({
          uid: nextUid++,
          x: DINO_X + 58,
          y: originY,
          vx: 940,
          vy: vyOffset,
          damage: idx === 2 || idx === 3 ? 7 : 5,
          isSuper: true,
          pierceShield: true,
          scale: 1.35,
        });
      });
    }

    addFloatingText(
      DINO_X + 45,
      s.dinoY - 22,
      isEn ? `${cr.abilityNameEn.toUpperCase()}!` : `${cr.abilityNameAr}!`,
      cr.accentColor,
    );
  }, [isEn]);

  const triggerJump = useCallback(() => {
    const s = simRef.current;
    if (s.part === 'part2' && !part2Unlocked) return;
    if (s.state === 'TITLE_MENU' || s.state === 'GAME_OVER') {
      startNewRun();
      return;
    }
    if (s.state === 'PAUSED') {
      s.state = 'PLAYING';
      setGameState('PLAYING');
      return;
    }
    if (s.state !== 'PLAYING') return;
    s.jumpBufferTimer = 0.12;
  }, [part2Unlocked, startNewRun]);

  const cutJumpHeight = useCallback(() => {
    const s = simRef.current;
    if (s.state === 'PLAYING' && s.dinoVy < -240) {
      s.dinoVy *= 0.62;
    }
  }, []);

  const setDucking = useCallback((active: boolean) => {
    const s = simRef.current;
    if (s.state !== 'PLAYING') return;
    s.isDucking = active;
    if (active && !s.isGrounded && s.dinoVy < 420) {
      s.dinoVy = 590;
    }
  }, []);

  const togglePause = useCallback(() => {
    const s = simRef.current;
    if (s.state === 'PLAYING') {
      s.state = 'PAUSED';
      setScore(Math.floor(s.score));
      setGameState('PAUSED');
    } else if (s.state === 'PAUSED') {
      s.state = 'PLAYING';
      setGameState('PLAYING');
    }
  }, []);

  const cycleCameraMode = () => {
    setCameraMode((prev) => (prev === 'angled' ? 'chase' : prev === 'chase' ? 'side' : 'angled'));
  };

  const gameWrapperRef = useRef<HTMLDivElement | null>(null);
  const nativeFsActiveRef = useRef(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleMute = () => {
    setIsMuted((prev) => {
      const next = !prev;
      soundRef.current.muted = next;
      return next;
    });
  };

  const toggleFullscreen = useCallback(async () => {
    const el = gameWrapperRef.current as (HTMLDivElement & {
      webkitRequestFullscreen?: () => Promise<void>;
    }) | null;
    const doc = document as Document & {
      webkitFullscreenElement?: Element | null;
      webkitExitFullscreen?: () => Promise<void>;
    };
    const isDesktopTopLevel =
      typeof window !== 'undefined' &&
      window.self === window.top &&
      window.matchMedia('(pointer: fine)').matches &&
      window.innerWidth >= 1024;

    if (!isFullscreen) {
      setIsFullscreen(true);
      if (isDesktopTopLevel) {
        try {
          if (el?.requestFullscreen) {
            await el.requestFullscreen();
            nativeFsActiveRef.current = true;
          } else if (el?.webkitRequestFullscreen) {
            await el.webkitRequestFullscreen();
            nativeFsActiveRef.current = true;
          }
        } catch {
          nativeFsActiveRef.current = false;
        }
      }
    } else {
      setIsFullscreen(false);
      nativeFsActiveRef.current = false;
      try {
        if (document.fullscreenElement && document.exitFullscreen) {
          await document.exitFullscreen();
        } else if (doc.webkitFullscreenElement && doc.webkitExitFullscreen) {
          await doc.webkitExitFullscreen();
        }
      } catch {
        // ignore
      }
    }
  }, [isFullscreen]);

  useEffect(() => {
    const onFsChange = () => {
      const doc = document as Document & { webkitFullscreenElement?: Element | null };
      const fsEl = document.fullscreenElement || doc.webkitFullscreenElement;
      if (nativeFsActiveRef.current && !fsEl) {
        nativeFsActiveRef.current = false;
        setIsFullscreen(false);
      }
      window.dispatchEvent(new Event('resize'));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      document.removeEventListener('webkitfullscreenchange', onFsChange);
    };
  }, []);

  useEffect(() => {
    const triggerResize = () => window.dispatchEvent(new Event('resize'));
    const rafId = window.requestAnimationFrame(triggerResize);
    const t1 = window.setTimeout(triggerResize, 70);
    const t2 = window.setTimeout(triggerResize, 240);

    if (!isFullscreen) {
      return () => {
        window.cancelAnimationFrame(rafId);
        window.clearTimeout(t1);
        window.clearTimeout(t2);
      };
    }

    const prevBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [isFullscreen]);

  const handleSelectSkin = (skin: DinoSkinConfig) => {
    const unlocked = activeBestLevel >= skin.unlockLevel;
    if (!unlocked) return;
    setSelectedSkin(skin.id);
    try {
      localStorage.setItem(STORAGE_SKIN_KEY, skin.id);
    } catch {
      // ignore
    }
  };

  const handleSelectCreature = (creature: CreatureConfig) => {
    const unlocked = bestLevel >= creature.unlockLevel;
    if (!unlocked) return;
    setSelectedCreature(creature.id);
    try {
      localStorage.setItem(STORAGE_CREATURE_KEY, creature.id);
    } catch {
      // ignore
    }
  };

  const handleSelectPart2Creature = (creature: Part2CreatureConfig) => {
    const unlocked = part2BestLevel >= creature.unlockLevel;
    if (!unlocked) return;
    setSelectedPart2Creature(creature.id);
    try {
      localStorage.setItem(STORAGE_PART2_CREATURE_KEY, creature.id);
    } catch {
      // ignore
    }
  };

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    pointerTrackerRef.current = {
      active: true,
      startY: e.clientY,
      swipedDuck: false,
    };
    triggerJump();
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const tracker = pointerTrackerRef.current;
    if (!tracker.active || tracker.swipedDuck) return;
    if (e.clientY - tracker.startY >= 24) {
      tracker.swipedDuck = true;
      setDucking(true);
    }
  };

  const handleStagePointerUp = () => {
    const tracker = pointerTrackerRef.current;
    if (!tracker.active) return;
    if (tracker.swipedDuck) {
      setDucking(false);
    } else {
      cutJumpHeight();
    }
    pointerTrackerRef.current.active = false;
    pointerTrackerRef.current.swipedDuck = false;
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement?.tagName;
      if (activeEl === 'INPUT' || activeEl === 'TEXTAREA' || activeEl === 'SELECT') return;

      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        if (!e.repeat) triggerJump();
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        setDucking(true);
      } else if (e.code === 'KeyE' || e.code === 'KeyQ') {
        if (simRef.current.state === 'PLAYING') {
          e.preventDefault();
          triggerCreatureAbility();
        }
      } else if (e.code === 'KeyP' || e.code === 'Escape') {
        if (simRef.current.state === 'PLAYING' || simRef.current.state === 'PAUSED') {
          e.preventDefault();
          togglePause();
        }
      } else if (e.code === 'KeyF' || e.code === 'KeyX' || e.code === 'Enter') {
        if (simRef.current.state === 'PLAYING' && simRef.current.boss) {
          e.preventDefault();
          triggerBossFire();
        }
      } else if (e.code === 'KeyC') {
        cycleCameraMode();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        setDucking(false);
      } else if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        cutJumpHeight();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [cutJumpHeight, setDucking, togglePause, triggerBossFire, triggerCreatureAbility, triggerJump]);

  // --- THREE.JS 3D SCENE + 60FPS PHYSICS LOOP ---
  useEffect(() => {
    const mount = webglMountRef.current;
    const fxCanvas = fxCanvasRef.current;
    if (!mount || !fxCanvas) return;

    const fxCtx = fxCanvas.getContext('2d');
    const fxDpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const fxViewport = { width: CANVAS_W, height: CANVAS_H };
    fxCanvas.width = CANVAS_W * fxDpr;
    fxCanvas.height = CANVAS_H * fxDpr;

    const isSoftwareGl = detectSoftwareGl();
    const renderer = createStudioRenderer(isSoftwareGl);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    mount.innerHTML = '';
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const initialBiome = getBiomeForLevel(1);
    const skyTexCache = new Map<string, THREE.CanvasTexture>();
    const getBiomeSkyTexture = (b: BiomeTheme) => {
      if (!skyTexCache.has(b.nameEn)) {
        skyTexCache.set(
          b.nameEn,
          createScenicSkyTexture(renderer, b.skyTop, b.skyBottom, b.groundTop, b.sunColor, b.mountainFar),
        );
      }
      return skyTexCache.get(b.nameEn)!;
    };
    scene.background = getBiomeSkyTexture(initialBiome);
    scene.fog = new THREE.Fog(initialBiome.skyBottom, 24, 72);

    const envTexture = applyStudioEnvironment(scene, renderer);

    const camera = new THREE.PerspectiveCamera(46, CANVAS_W / CANVAS_H, 0.1, 160);
    camera.position.set(1.5, 4.3, 14.2);
    camera.lookAt(2.8, 1.8, 0);

    // 3-Point Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight('#7DD3FC', '#1E1B4B', 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#FFF7ED', 2.05);
    keyLight.position.set(6, 14, 9);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 42;
      keyLight.shadow.camera.left = -16;
      keyLight.shadow.camera.right = 18;
      keyLight.shadow.camera.top = 12;
      keyLight.shadow.camera.bottom = -8;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#38BDF8', 1.0);
    rimLight.position.set(-10, 6, -9);
    scene.add(rimLight);

    // --- SHARED CACHED MATERIALS & REALISTIC TEXTURES ---
    const trackTex = createTrackGridTexture(renderer, '#0F172A', '#22D3EE');
    trackTex.repeat.set(6, 1);
    const hazardTex = createHazardStripeTexture(renderer, '#FACC15', '#111827');
    const redHazardTex = createHazardStripeTexture(renderer, '#F43F5E', '#111827');
    const cactusTex = createCactusSkinTexture(renderer);
    const dinoScaleTex = createDinoScaleTexture(renderer);
    const rockTex = createRockFissureTexture(renderer, '#57534E', '#292524');
    const magmaRockTex = createRockFissureTexture(renderer, '#292524', '#F97316');
    const moltenFireTex = createMoltenFireTexture(renderer);
    const plasmaTex = createPlasmaEnergyTexture(renderer);

    const trackDeckMat = new THREE.MeshStandardMaterial({
      map: trackTex,
      roughness: 0.36,
      metalness: 0.32,
    });
    const hazardMat = new THREE.MeshStandardMaterial({
      map: hazardTex,
      roughness: 0.35,
      metalness: 0.4,
    });
    const redHazardMat = new THREE.MeshStandardMaterial({
      map: redHazardTex,
      roughness: 0.3,
      metalness: 0.45,
    });
    const cactusMat = new THREE.MeshStandardMaterial({
      map: cactusTex,
      bumpMap: cactusTex,
      bumpScale: 0.025,
      roughness: 0.58,
      metalness: 0.04,
    });
    const cactusSpineMat = new THREE.MeshStandardMaterial({
      color: '#FEF3C7',
      roughness: 0.42,
      metalness: 0.05,
    });
    const cactusFlowerMat = new THREE.MeshStandardMaterial({
      color: '#F43F5E',
      emissive: '#9F1239',
      emissiveIntensity: 0.25,
      roughness: 0.45,
    });
    const desertSandMat = new THREE.MeshStandardMaterial({
      color: '#B45309',
      roughness: 0.88,
      metalness: 0.02,
    });
    const graniteMat = new THREE.MeshStandardMaterial({
      map: rockTex,
      bumpMap: rockTex,
      bumpScale: 0.04,
      roughness: 0.82,
      metalness: 0.08,
    });
    const magmaRockMat = new THREE.MeshStandardMaterial({
      map: magmaRockTex,
      bumpMap: magmaRockTex,
      bumpScale: 0.04,
      emissive: '#9A3412',
      emissiveIntensity: 0.42,
      roughness: 0.65,
      metalness: 0.18,
    });
    const pteroSkinMat = new THREE.MeshStandardMaterial({
      color: '#9F1239',
      roughness: 0.56,
      metalness: 0.08,
    });
    const pteroWingMat = new THREE.MeshStandardMaterial({
      color: '#BE123C',
      roughness: 0.62,
      metalness: 0.05,
    });
    const pteroBeakMat = new THREE.MeshStandardMaterial({
      color: '#F59E0B',
      roughness: 0.38,
      metalness: 0.12,
    });
    const railMat = new THREE.MeshStandardMaterial({
      color: '#22D3EE',
      emissive: '#0891B2',
      emissiveIntensity: 0.75,
      roughness: 0.22,
      metalness: 0.75,
    });
    const pitLavaMat = new THREE.MeshStandardMaterial({
      color: '#F43F5E',
      emissive: '#E11D48',
      emissiveIntensity: 1.25,
      roughness: 0.25,
    });

    const obsMat = new THREE.MeshStandardMaterial({
      color: '#16A34A',
      roughness: 0.3,
      metalness: 0.28,
    });
    const obsAccentMat = new THREE.MeshStandardMaterial({
      color: '#4ADE80',
      emissive: '#10B981',
      emissiveIntensity: 0.45,
      roughness: 0.2,
      metalness: 0.55,
    });
    const metalDarkMat = new THREE.MeshStandardMaterial({
      color: '#1E293B',
      roughness: 0.42,
      metalness: 0.84,
    });
    const steelBrightMat = new THREE.MeshStandardMaterial({
      color: '#E2E8F0',
      roughness: 0.18,
      metalness: 0.92,
    });
    const laserMat = new THREE.MeshStandardMaterial({
      color: '#FB7185',
      emissive: '#F43F5E',
      emissiveIntensity: 1.45,
      roughness: 0.2,
    });
    const laserCoreMat = new THREE.MeshBasicMaterial({ color: '#FFF1F2' });
    const safeSlideZoneMat = new THREE.MeshBasicMaterial({
      color: '#22D3EE',
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
    });
    const groundWarnShadowMat = new THREE.MeshBasicMaterial({
      color: '#F43F5E',
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: '#FACC15',
      emissive: '#D97706',
      emissiveIntensity: 0.45,
      roughness: 0.18,
      metalness: 0.92,
    });
    const cyanGemMat = new THREE.MeshPhysicalMaterial({
      color: '#22D3EE',
      emissive: '#0891B2',
      emissiveIntensity: 0.55,
      roughness: 0.12,
      metalness: 0.15,
      clearcoat: 1.0,
    });
    const moltenCrustMat = new THREE.MeshStandardMaterial({
      map: moltenFireTex,
      bumpMap: magmaRockTex,
      bumpScale: 0.055,
      emissive: '#EA580C',
      emissiveMap: moltenFireTex,
      emissiveIntensity: 1.05,
      roughness: 0.45,
      metalness: 0.25,
    });
    const fireCoreMat = new THREE.MeshBasicMaterial({
      map: moltenFireTex,
      color: '#FEF08A',
    });
    const fireFlameMat = new THREE.MeshBasicMaterial({
      color: '#FB923C',
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    });
    const plasmaShellMat = new THREE.MeshStandardMaterial({
      map: plasmaTex,
      emissive: '#E11D48',
      emissiveMap: plasmaTex,
      emissiveIntensity: 1.35,
      transparent: true,
      opacity: 0.72,
      roughness: 0.15,
    });
    const plasmaArcMat = new THREE.MeshStandardMaterial({
      map: plasmaTex,
      color: '#38BDF8',
      emissive: '#06B6D4',
      emissiveIntensity: 1.25,
      roughness: 0.12,
      metalness: 0.45,
    });

    const dinoTorsoLathePts = [
      new THREE.Vector2(0.01, -0.44),
      new THREE.Vector2(0.24, -0.36),
      new THREE.Vector2(0.32, -0.14),
      new THREE.Vector2(0.36, 0.08),
      new THREE.Vector2(0.30, 0.30),
      new THREE.Vector2(0.20, 0.44),
      new THREE.Vector2(0.01, 0.48),
    ];
    const dinoTailLathePts = [
      new THREE.Vector2(0.21, 0),
      new THREE.Vector2(0.18, 0.22),
      new THREE.Vector2(0.13, 0.48),
      new THREE.Vector2(0.08, 0.72),
      new THREE.Vector2(0.035, 0.94),
      new THREE.Vector2(0.01, 1.08),
    ];
    const sharedGeos = {
      box1: new THREE.BoxGeometry(1, 1, 1),
      star: createStarGeometry(0.28, 0.13, 0.08),
      heart: createHeartGeometry(0.26),
      bolt: createBoltGeometry(0.28),
      octa: new THREE.OctahedronGeometry(0.28, 0),
      torusRing: new THREE.TorusGeometry(0.27, 0.055, 10, 24),
      torusInner: new THREE.TorusGeometry(0.18, 0.03, 8, 20),
      sphere: new THREE.SphereGeometry(0.26, 16, 14),
      cone4: new THREE.ConeGeometry(0.22, 0.7, 4),
      cyl: new THREE.CylinderGeometry(0.14, 0.14, 1, 12),
      craggyRock: createDisplacedRockGeometry(0.48, 1, 0.2),
      sawBlade: createSawbladeGeometry(0.45, 12, 0.06),
      wingMembrane: createWingMembraneGeometry(0.68, 0.32),
      dinoTorso: new THREE.LatheGeometry(dinoTorsoLathePts, 16),
      dinoTail: new THREE.LatheGeometry(dinoTailLathePts, 12),
    };

    const sharedGeoSet = new Set<THREE.BufferGeometry>(Object.values(sharedGeos));
    const disposeNonShared = (obj: THREE.Object3D) => {
      obj.traverse((child) => {
        const mesh = child as THREE.Mesh;
        if (mesh.geometry && !sharedGeoSet.has(mesh.geometry)) {
          mesh.geometry.dispose();
        }
      });
    };

    const letterMatCache = new Map<string, THREE.MeshStandardMaterial>();
    const letterTexList: THREE.CanvasTexture[] = [];
    const getLetterMaterial = (ch: string) => {
      if (!letterMatCache.has(ch)) {
        const tex = createLetterCubeTexture(ch, renderer);
        letterTexList.push(tex);
        letterMatCache.set(
          ch,
          new THREE.MeshStandardMaterial({
            map: tex,
            roughness: 0.22,
            metalness: 0.35,
            emissive: '#083344',
            emissiveIntensity: 0.35,
          }),
        );
      }
      return letterMatCache.get(ch)!;
    };

    // --- 1. UPGRADED 3D PREHISTORIC & MEDIEVAL BEAST HEROES (T-Rex + Lv 200/300/400/500/600 Unlockables) ---
    const dinoRoot = new THREE.Group();
    dinoRoot.position.set(toWorldX(DINO_X + STAND_W * 0.5), 0, 0);
    scene.add(dinoRoot);

    const initNatural = skinRef.current.id === 'emerald';
    const dinoBodyMat = new THREE.MeshStandardMaterial({
      color: initNatural ? creatureRef.current.baseBody : skinRef.current.body,
      map: dinoScaleTex,
      bumpMap: dinoScaleTex,
      bumpScale: 0.036,
      roughness: 0.52,
      metalness: 0.14,
    });
    const dinoBellyMat = new THREE.MeshStandardMaterial({
      color: initNatural ? creatureRef.current.baseBelly : skinRef.current.belly,
      roughness: 0.68,
      metalness: 0.06,
    });
    const dinoSpikeMat = new THREE.MeshStandardMaterial({
      color: initNatural ? creatureRef.current.baseSpike : skinRef.current.spike,
      emissive: initNatural ? creatureRef.current.baseSpike : skinRef.current.spike,
      emissiveIntensity: 0.3,
      roughness: 0.28,
      metalness: 0.38,
    });
    const dinoVisorMat = new THREE.MeshStandardMaterial({
      color: skinRef.current.visor || creatureRef.current.accentColor,
      emissive: skinRef.current.visor || creatureRef.current.accentColor,
      emissiveIntensity: 0.72,
      roughness: 0.2,
      metalness: 0.65,
    });
    const irisMat = new THREE.MeshStandardMaterial({
      color: '#FBBF24',
      emissive: '#D97706',
      emissiveIntensity: 0.62,
      roughness: 0.15,
    });
    const pupilMat = new THREE.MeshBasicMaterial({ color: '#09090B' });
    const ivoryMat = new THREE.MeshStandardMaterial({
      color: '#FEF3C7',
      roughness: 0.28,
      metalness: 0.1,
    });

    const part2Materials: Part2Materials = {
      dinoBodyMat,
      dinoBellyMat,
      dinoSpikeMat,
      dinoVisorMat,
      irisMat,
      pupilMat,
      ivoryMat,
      metalDarkMat,
      steelBrightMat,
      hazardMat,
      redHazardMat,
      laserMat,
      goldMat,
      cyanGemMat,
      moltenCrustMat,
      fireCoreMat,
      magmaRockMat,
      plasmaShellMat,
      plasmaArcMat,
      safeSlideZoneMat,
    };

    const dinoPosture = new THREE.Group();
    dinoRoot.add(dinoPosture);

    const heroBodyRoot = new THREE.Group();
    dinoPosture.add(heroBodyRoot);

    const buildHeroCreature = (cid: CreatureId | Part2CreatureId): HeroJointHandles => {
      disposeNonShared(heroBodyRoot);
      heroBodyRoot.clear();

      if (simRef.current.part === 'part2') {
        return buildPart2HeroCreature(
          cid as Part2CreatureId,
          heroBodyRoot,
          sharedGeos,
          part2Materials,
          isSoftwareGl,
        );
      }

      const toothGeo = new THREE.ConeGeometry(0.018, 0.068, 4);
      const dorsalGeo = new THREE.ConeGeometry(0.068, 0.2, 4);

      const makeBipedLeg = (zOffset: number, scale = 1) => {
        const pivot = new THREE.Group();
        pivot.position.set(-0.04, 0.44 * scale, zOffset);
        const thigh = new THREE.Mesh(new THREE.SphereGeometry(0.15 * scale, 10, 8), dinoBodyMat);
        thigh.scale.set(1.08, 1.42, 0.88);
        thigh.position.set(-0.02, -0.08 * scale, 0);
        thigh.rotation.z = 0.24;
        thigh.castShadow = !isSoftwareGl;
        const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.068 * scale, 0.052 * scale, 0.25 * scale, 8), dinoBodyMat);
        shin.position.set(-0.04, -0.25 * scale, 0);
        shin.rotation.z = -0.32;
        shin.castShadow = !isSoftwareGl;
        const ankle = new THREE.Mesh(new THREE.CylinderGeometry(0.048 * scale, 0.06 * scale, 0.15 * scale, 8), dinoBodyMat);
        ankle.position.set(0.01, -0.36 * scale, 0);
        ankle.rotation.z = 0.28;
        const footPad = new THREE.Mesh(new THREE.BoxGeometry(0.17 * scale, 0.058 * scale, 0.16 * scale), dinoBodyMat);
        footPad.position.set(0.05, -0.415 * scale, 0);
        pivot.add(thigh, shin, ankle, footPad);
        [-0.048, 0, 0.048].forEach((tz) => {
          const toeClaw = new THREE.Mesh(new THREE.ConeGeometry(0.022 * scale, 0.075 * scale, 4), ivoryMat);
          toeClaw.rotation.z = -Math.PI * 0.5;
          toeClaw.position.set(0.16 * scale, -0.42 * scale, tz);
          pivot.add(toeClaw);
        });
        return pivot;
      };

      const makeQuadLeg = (x: number, y: number, z: number, radius = 0.095, height = 0.36, clawed = false) => {
        const pivot = new THREE.Group();
        pivot.position.set(x, y, z);
        const upper = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.1, radius * 0.9, height * 0.58, 10), dinoBodyMat);
        upper.position.y = -height * 0.28;
        upper.castShadow = !isSoftwareGl;
        const lower = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.85, radius * 0.96, height * 0.48, 10), dinoBodyMat);
        lower.position.y = -height * 0.72;
        const foot = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.05, radius * 1.15, 0.07, 10), dinoBellyMat);
        foot.position.set(0.02, -height + 0.03, 0);
        pivot.add(upper, lower, foot);
        if (clawed) {
          [-0.035, 0, 0.035].forEach((tz) => {
            const cl = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.055, 4), ivoryMat);
            cl.rotation.z = -Math.PI * 0.5;
            cl.position.set(radius + 0.02, -height + 0.03, tz);
            pivot.add(cl);
          });
        }
        return pivot;
      };

      if (cid === 'triceratops') {
        const torso = new THREE.Mesh(sharedGeos.dinoTorso, dinoBodyMat);
        torso.position.set(-0.02, 0.58, 0);
        torso.rotation.z = -1.48;
        torso.scale.set(1.12, 1.14, 1.12);
        torso.castShadow = !isSoftwareGl;
        const belly = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), dinoBellyMat);
        belly.position.set(0.0, 0.46, 0);
        belly.scale.set(1.38, 0.78, 0.94);

        const headGroup = new THREE.Group();
        headGroup.position.set(0.46, 0.72, 0);
        const skull = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), dinoBodyMat);
        skull.scale.set(1.22, 0.92, 0.98);
        const beak = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 6), dinoBellyMat);
        beak.rotation.z = -Math.PI * 0.52;
        beak.position.set(0.32, -0.04, 0);
        const jawPivot = new THREE.Group();
        jawPivot.position.set(0.14, -0.1, 0);
        const lowJaw = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.07, 0.16), dinoBellyMat);
        lowJaw.position.set(0.12, -0.02, 0);
        jawPivot.add(lowJaw);

        // Iconic Sculpted Neck Shield Frill + Rim + Edge Horns
        const frill = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.42, 0.09, 14), dinoBodyMat);
        frill.rotation.z = Math.PI * 0.36;
        frill.position.set(-0.14, 0.18, 0);
        const frillTrim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.036, 8, 22), dinoSpikeMat);
        frillTrim.rotation.y = Math.PI / 2;
        frillTrim.rotation.x = -0.35;
        frillTrim.position.set(-0.14, 0.18, 0);
        headGroup.add(skull, beak, jawPivot, frill, frillTrim);

        for (let f = -3; f <= 3; f++) {
          const ang = f * 0.34;
          const sp = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.12, 4), ivoryMat);
          sp.position.set(-0.16 - Math.cos(ang) * 0.1, 0.24 + Math.cos(ang) * 0.38, Math.sin(ang) * 0.42);
          sp.rotation.z = 0.65;
          headGroup.add(sp);
        }

        // Twin Long Forward Brow Horns + Nasal Horn
        [-0.12, 0.12].forEach((hz) => {
          const browHorn = new THREE.Mesh(new THREE.ConeGeometry(0.046, 0.46, 8), ivoryMat);
          browHorn.rotation.z = -Math.PI * 0.4;
          browHorn.position.set(0.32, 0.18, hz);
          const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), irisMat);
          eye.position.set(0.16, 0.05, hz * 1.75);
          headGroup.add(browHorn, eye);
        });
        const noseHorn = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.2, 6), ivoryMat);
        noseHorn.rotation.z = -0.25;
        noseHorn.position.set(0.34, 0.1, 0);
        headGroup.add(noseHorn);

        const tailPivot = new THREE.Group();
        tailPivot.position.set(-0.42, 0.56, 0);
        const tailMesh = new THREE.Mesh(sharedGeos.dinoTail, dinoBodyMat);
        tailMesh.rotation.z = Math.PI * 0.48;
        tailMesh.scale.setScalar(0.85);
        tailPivot.add(tailMesh);

        const legFL = makeQuadLeg(0.26, 0.4, 0.22, 0.092, 0.38);
        const legFR = makeQuadLeg(0.26, 0.4, -0.22, 0.092, 0.38);
        const legBL = makeQuadLeg(-0.28, 0.4, 0.22, 0.1, 0.38);
        const legBR = makeQuadLeg(-0.28, 0.4, -0.22, 0.1, 0.38);

        heroBodyRoot.add(torso, belly, headGroup, tailPivot, legFL, legFR, legBL, legBR);
        return { legFL, legFR, legBL, legBR, tailPivot, jawPivot };
      }

      if (cid === 'sabertooth') {
        const torso = new THREE.Mesh(sharedGeos.dinoTorso, dinoBodyMat);
        torso.position.set(0, 0.56, 0);
        torso.rotation.z = -1.52;
        torso.scale.set(0.92, 1.18, 0.88);
        torso.castShadow = !isSoftwareGl;
        const belly = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 10), dinoBellyMat);
        belly.position.set(0.04, 0.47, 0);
        belly.scale.set(1.45, 0.7, 0.76);

        // Dark Predator Tiger Stripes along Spine
        [-0.22, -0.05, 0.12, 0.26].forEach((sx) => {
          const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.44), dinoSpikeMat);
          stripe.position.set(sx, 0.72, 0);
          heroBodyRoot.add(stripe);
        });

        const headGroup = new THREE.Group();
        headGroup.position.set(0.48, 0.76, 0);
        const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.23, 14, 12), dinoBodyMat);
        cranium.scale.set(1.12, 0.96, 1.0);
        const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.18, 0.24), dinoBellyMat);
        muzzle.position.set(0.2, -0.04, 0);
        const jawPivot = new THREE.Group();
        jawPivot.position.set(0.06, -0.1, 0);
        jawPivot.rotation.z = -0.14;
        const lowJaw = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.08, 0.2), dinoBellyMat);
        lowJaw.position.set(0.14, -0.02, 0);
        jawPivot.add(lowJaw);

        // Iconic Twin Long Curved Ivory Saber-Fangs + Tufted Feline Ears
        [-0.085, 0.085].forEach((fz) => {
          const fang = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.28, 6), ivoryMat);
          fang.rotation.z = Math.PI + 0.12;
          fang.position.set(0.27, -0.17, fz);
          const ear = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.14, 4), dinoSpikeMat);
          ear.position.set(-0.04, 0.24, fz * 1.45);
          const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), irisMat);
          eye.position.set(0.15, 0.07, fz * 1.9);
          headGroup.add(fang, ear, eye);
        });
        headGroup.add(cranium, muzzle, jawPivot);

        const tailPivot = new THREE.Group();
        tailPivot.position.set(-0.46, 0.58, 0);
        const tailBase = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.56, 8), dinoBodyMat);
        tailBase.rotation.z = 1.25;
        tailBase.position.set(-0.24, 0.08, 0);
        const tailTuft = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), dinoSpikeMat);
        tailTuft.position.set(-0.5, 0.16, 0);
        tailPivot.add(tailBase, tailTuft);

        const legFL = makeQuadLeg(0.28, 0.42, 0.18, 0.076, 0.41, true);
        const legFR = makeQuadLeg(0.28, 0.42, -0.18, 0.076, 0.41, true);
        const legBL = makeQuadLeg(-0.28, 0.42, 0.18, 0.082, 0.41, true);
        const legBR = makeQuadLeg(-0.28, 0.42, -0.18, 0.082, 0.41, true);

        heroBodyRoot.add(torso, belly, headGroup, tailPivot, legFL, legFR, legBL, legBR);
        return { legFL, legFR, legBL, legBR, tailPivot, jawPivot };
      }

      if (cid === 'stegosaurus') {
        const torso = new THREE.Mesh(sharedGeos.dinoTorso, dinoBodyMat);
        torso.position.set(-0.02, 0.62, 0);
        torso.rotation.z = -1.52;
        torso.scale.set(1.16, 1.15, 1.06);
        torso.castShadow = !isSoftwareGl;
        const belly = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), dinoBellyMat);
        belly.position.set(0, 0.48, 0);
        belly.scale.set(1.32, 0.72, 0.9);

        // 8 Staggered Glowing Diamond Dorsal Armor Plates!
        [-0.36, -0.22, -0.08, 0.06, 0.2, 0.34].forEach((px, idx) => {
          const plate = new THREE.Mesh(new THREE.OctahedronGeometry(0.18 - Math.abs(px) * 0.16, 0), dinoSpikeMat);
          plate.scale.set(0.85, 1.45, 0.22);
          plate.position.set(px, 0.96 - Math.abs(px) * 0.22, idx % 2 === 0 ? 0.06 : -0.06);
          plate.rotation.z = -px * 0.4;
          heroBodyRoot.add(plate);
        });

        const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.42, 10), dinoBodyMat);
        neck.position.set(0.46, 0.64, 0);
        neck.rotation.z = -1.1;
        const headGroup = new THREE.Group();
        headGroup.position.set(0.66, 0.68, 0);
        const skull = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), dinoBodyMat);
        skull.scale.set(1.4, 0.82, 0.85);
        const jawPivot = new THREE.Group();
        jawPivot.position.set(0.05, -0.06, 0);
        const lowJaw = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.11), dinoBellyMat);
        lowJaw.position.set(0.08, -0.02, 0);
        jawPivot.add(lowJaw);
        [-0.1, 0.1].forEach((ez) => {
          const eye = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), irisMat);
          eye.position.set(0.06, 0.04, ez);
          headGroup.add(eye);
        });
        headGroup.add(skull, jawPivot);

        // Whippy Tail + 4 Ivory Thagomizer Spikes!
        const tailPivot = new THREE.Group();
        tailPivot.position.set(-0.46, 0.56, 0);
        const tailMesh = new THREE.Mesh(sharedGeos.dinoTail, dinoBodyMat);
        tailMesh.rotation.z = Math.PI * 0.46;
        tailMesh.scale.setScalar(0.92);
        tailPivot.add(tailMesh);
        [-0.64, -0.82].forEach((tx) => {
          [-0.08, 0.08].forEach((tz) => {
            const spike = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.24, 5), ivoryMat);
            spike.position.set(tx, 0.14, tz);
            spike.rotation.x = tz > 0 ? 0.65 : -0.65;
            spike.rotation.z = 0.35;
            tailPivot.add(spike);
          });
        });

        const legFL = makeQuadLeg(0.24, 0.38, 0.22, 0.09, 0.36);
        const legFR = makeQuadLeg(0.24, 0.38, -0.22, 0.09, 0.36);
        const legBL = makeQuadLeg(-0.26, 0.42, 0.22, 0.1, 0.4);
        const legBR = makeQuadLeg(-0.26, 0.42, -0.22, 0.1, 0.4);

        heroBodyRoot.add(torso, belly, neck, headGroup, tailPivot, legFL, legFR, legBL, legBR);
        return { legFL, legFR, legBL, legBR, tailPivot, jawPivot };
      }

      if (cid === 'mammoth') {
        const torso = new THREE.Mesh(new THREE.SphereGeometry(0.46, 16, 12), dinoBodyMat);
        torso.position.set(-0.04, 0.68, 0);
        torso.scale.set(1.26, 1.02, 0.96);
        torso.castShadow = !isSoftwareGl;
        const hump = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), dinoBodyMat);
        hump.position.set(0.2, 0.92, 0);
        hump.scale.set(1.05, 0.96, 0.9);
        const belly = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), dinoBellyMat);
        belly.position.set(-0.02, 0.48, 0);
        belly.scale.set(1.28, 0.72, 0.88);

        const headGroup = new THREE.Group();
        headGroup.position.set(0.48, 0.86, 0);
        const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 12), dinoBodyMat);
        cranium.scale.set(1.05, 1.18, 0.96);
        const crownDome = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), dinoSpikeMat);
        crownDome.position.set(-0.02, 0.22, 0);
        headGroup.add(cranium, crownDome);

        // Wide Mammoth Ears + Huge Sweeping Ivory Tusks
        [-0.25, 0.25].forEach((ez) => {
          const ear = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.22), dinoBodyMat);
          ear.position.set(-0.06, 0.04, ez * 1.12);
          ear.rotation.y = ez > 0 ? -0.3 : 0.3;
          const eye = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), irisMat);
          eye.position.set(0.18, 0.05, ez * 0.78);

          const tuskCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(0.14, -0.1, ez * 0.56),
            new THREE.Vector3(0.38, -0.18, ez * 0.72),
            new THREE.Vector3(0.62, -0.02, ez * 0.65),
            new THREE.Vector3(0.66, 0.26, ez * 0.52),
          ]);
          const tusk = new THREE.Mesh(new THREE.TubeGeometry(tuskCurve, 12, 0.044, 8, false), ivoryMat);
          headGroup.add(ear, eye, tusk);
        });

        // Articulated Swinging Curved Mammoth Trunk
        const trunkPivot = new THREE.Group();
        trunkPivot.position.set(0.22, -0.04, 0);
        const trunkCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(0.16, -0.22, 0),
          new THREE.Vector3(0.22, -0.46, 0),
          new THREE.Vector3(0.34, -0.44, 0),
        ]);
        const trunkMesh = new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 12, 0.065, 8, false), dinoBodyMat);
        trunkPivot.add(trunkMesh);
        headGroup.add(trunkPivot);

        const tailPivot = new THREE.Group();
        tailPivot.position.set(-0.56, 0.62, 0);
        const tailSeg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.28, 6), dinoBodyMat);
        tailSeg.rotation.z = 0.65;
        tailSeg.position.set(-0.1, -0.08, 0);
        tailPivot.add(tailSeg);

        const legFL = makeQuadLeg(0.26, 0.42, 0.24, 0.11, 0.41);
        const legFR = makeQuadLeg(0.26, 0.42, -0.24, 0.11, 0.41);
        const legBL = makeQuadLeg(-0.28, 0.42, 0.24, 0.115, 0.41);
        const legBR = makeQuadLeg(-0.28, 0.42, -0.24, 0.115, 0.41);

        heroBodyRoot.add(torso, hump, belly, headGroup, tailPivot, legFL, legFR, legBL, legBR);
        return { legFL, legFR, legBL, legBR, tailPivot, trunkPivot };
      }

      if (cid === 'dragon') {
        const torso = new THREE.Mesh(sharedGeos.dinoTorso, dinoBodyMat);
        torso.position.set(-0.02, 0.68, 0);
        torso.rotation.z = -1.04;
        torso.scale.set(0.96, 1.06, 0.92);
        torso.castShadow = !isSoftwareGl;
        const moltenCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), dinoVisorMat);
        moltenCore.position.set(0.18, 0.66, 0);
        const belly = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 10), dinoBellyMat);
        belly.position.set(0.06, 0.58, 0);
        belly.rotation.z = -1.04;
        belly.scale.set(0.8, 1.32, 0.72);

        const neckCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.16, 0.78, 0),
          new THREE.Vector3(0.3, 0.94, 0),
          new THREE.Vector3(0.36, 1.14, 0),
        ]);
        const neckMesh = new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 10, 0.15, 10, false), dinoBodyMat);
        const headGroup = new THREE.Group();
        headGroup.position.set(0.4, 1.2, 0);
        const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.23, 12, 10), dinoBodyMat);
        cranium.scale.set(1.24, 0.88, 0.94);
        const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.18, 0.44, 8), dinoBodyMat);
        snout.rotation.z = -Math.PI / 2;
        snout.position.set(0.28, 0.02, 0);
        const jawPivot = new THREE.Group();
        jawPivot.position.set(0.06, -0.09, 0);
        jawPivot.rotation.z = -0.18;
        const lowJaw = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.13, 0.38, 8), dinoBellyMat);
        lowJaw.rotation.z = -Math.PI / 2;
        lowJaw.position.set(0.22, -0.02, 0);
        jawPivot.add(lowJaw);

        [-0.14, 0.14].forEach((hz) => {
          const dragonHorn = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.44, 6), dinoSpikeMat);
          dragonHorn.rotation.z = 0.82;
          dragonHorn.position.set(-0.16, 0.22, hz);
          const eye = new THREE.Mesh(new THREE.SphereGeometry(0.062, 8, 8), irisMat);
          eye.position.set(0.15, 0.07, hz * 1.25);
          headGroup.add(dragonHorn, eye);
        });
        [0.2, 0.32].forEach((tx) => {
          [-0.075, 0.075].forEach((tz) => {
            const up = new THREE.Mesh(toothGeo, ivoryMat);
            up.rotation.z = Math.PI;
            up.position.set(tx, -0.08, tz);
            headGroup.add(up);
          });
        });
        headGroup.add(cranium, snout, jawPivot);

        // Articulated Medieval Dragon Wings (Scalloped Wing Membranes!)
        const wingL = new THREE.Group();
        wingL.position.set(0.04, 0.82, 0.18);
        const sparL = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.95, 6), dinoSpikeMat);
        sparL.rotation.x = Math.PI * 0.45;
        sparL.position.set(-0.1, 0.18, 0.42);
        const memL = new THREE.Mesh(sharedGeos.wingMembrane, dinoVisorMat);
        memL.rotation.y = -Math.PI * 0.5;
        memL.rotation.x = -0.25;
        memL.scale.set(1.25, 1.35, 1);
        memL.position.set(-0.14, 0.14, 0.48);
        wingL.add(sparL, memL);

        const wingR = new THREE.Group();
        wingR.position.set(0.04, 0.82, -0.18);
        const sparR = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.95, 6), dinoSpikeMat);
        sparR.rotation.x = -Math.PI * 0.45;
        sparR.position.set(-0.1, 0.18, -0.42);
        const memR = new THREE.Mesh(sharedGeos.wingMembrane, dinoVisorMat);
        memR.rotation.y = Math.PI * 0.5;
        memR.rotation.x = 0.25;
        memR.scale.set(1.25, 1.35, 1);
        memR.position.set(-0.14, 0.14, -0.48);
        wingR.add(sparR, memR);

        const tailPivot = new THREE.Group();
        tailPivot.position.set(-0.24, 0.56, 0);
        const tailMesh = new THREE.Mesh(sharedGeos.dinoTail, dinoBodyMat);
        tailMesh.rotation.z = Math.PI * 0.45;
        tailPivot.add(tailMesh);
        const spadeTip = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), dinoSpikeMat);
        spadeTip.scale.set(1.5, 0.35, 0.95);
        spadeTip.position.set(-1.08, 0.16, 0);
        tailPivot.add(spadeTip);

        const legFL = makeBipedLeg(0.2);
        const legFR = makeBipedLeg(-0.2);

        heroBodyRoot.add(torso, moltenCore, belly, neckMesh, headGroup, wingL, wingR, tailPivot, legFL, legFR);
        return { legFL, legFR, tailPivot, jawPivot, wingL, wingR };
      }

      // Default: UPGRADED APEX T-REX (Segmented Belly Scutes, Clawed Forearms, Snapping Jaw, Nostrils & Crest)
      const torso = new THREE.Mesh(sharedGeos.dinoTorso, dinoBodyMat);
      torso.position.set(-0.02, 0.66, 0);
      torso.rotation.z = -1.06;
      torso.scale.set(0.98, 1.05, 0.9);
      torso.castShadow = !isSoftwareGl;

      // Segmented Countershaded Belly Scutes
      for (let sIdx = 0; sIdx < 4; sIdx++) {
        const scute = new THREE.Mesh(new THREE.SphereGeometry(0.21 - sIdx * 0.015, 12, 10), dinoBellyMat);
        scute.position.set(0.15 - sIdx * 0.09, 0.68 - sIdx * 0.11, 0);
        scute.scale.set(0.75, 0.72, 0.84);
        heroBodyRoot.add(scute);
      }

      const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), dinoBodyMat);
      pelvis.position.set(-0.14, 0.52, 0);
      pelvis.scale.set(1.16, 0.96, 1.04);

      const neckCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.16, 0.74, 0),
        new THREE.Vector3(0.28, 0.88, 0),
        new THREE.Vector3(0.34, 1.08, 0),
      ]);
      const neckMesh = new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 10, 0.18, 10, false), dinoBodyMat);
      neckMesh.castShadow = !isSoftwareGl;

      const headGroup = new THREE.Group();
      headGroup.position.set(0.38, 1.14, 0);
      const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 12), dinoBodyMat);
      cranium.scale.set(1.2, 0.94, 0.98);
      cranium.castShadow = !isSoftwareGl;

      const upperSnout = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.2, 0.46, 10), dinoBodyMat);
      upperSnout.rotation.z = -Math.PI / 2;
      upperSnout.scale.set(0.78, 1.0, 0.9);
      upperSnout.position.set(0.29, 0.02, 0);
      upperSnout.castShadow = !isSoftwareGl;

      const snoutTip = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 8), dinoBodyMat);
      snoutTip.scale.set(1.12, 0.88, 0.96);
      snoutTip.position.set(0.51, 0.02, 0);

      // Sculpted Nostril Ridges
      [-0.055, 0.055].forEach((nz) => {
        const nostril = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 6), pupilMat);
        nostril.position.set(0.49, 0.075, nz);
        headGroup.add(nostril);
      });

      [-0.175, 0.175].forEach((zs) => {
        const brow = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.07, 0.085), dinoSpikeMat);
        brow.position.set(0.12, 0.145, zs);
        brow.rotation.z = -0.14;
        const eyeBall = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), irisMat);
        eyeBall.position.set(0.14, 0.075, zs * 1.14);
        const slit = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.09, 0.03), pupilMat);
        slit.position.set(0.16, 0.075, zs * 1.38);
        headGroup.add(brow, eyeBall, slit);
      });

      const crestHighlight = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.048, 0.2), dinoVisorMat);
      crestHighlight.position.set(0.06, 0.22, 0);
      crestHighlight.rotation.z = -0.15;
      headGroup.add(cranium, upperSnout, snoutTip, crestHighlight);

      const jawPivot = new THREE.Group();
      jawPivot.position.set(0.05, -0.09, 0);
      jawPivot.rotation.z = -0.17;
      const lowerJaw = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.145, 0.42, 8), dinoBellyMat);
      lowerJaw.rotation.z = -Math.PI / 2;
      lowerJaw.scale.set(0.65, 1.0, 0.86);
      lowerJaw.position.set(0.23, -0.02, 0);
      jawPivot.add(lowerJaw);

      [0.2, 0.3, 0.41].forEach((tx) => {
        [-0.082, 0.082].forEach((tz) => {
          const upTooth = new THREE.Mesh(toothGeo, ivoryMat);
          upTooth.rotation.z = Math.PI;
          upTooth.position.set(tx, -0.085, tz);
          headGroup.add(upTooth);
          const lowTooth = new THREE.Mesh(toothGeo, ivoryMat);
          lowTooth.position.set(tx - 0.04, 0.032, tz * 0.85);
          jawPivot.add(lowTooth);
        });
      });
      headGroup.add(jawPivot);

      [
        [0.25, 1.31, -0.35],
        [0.14, 1.08, -0.45],
        [0.02, 0.92, -0.6],
        [-0.14, 0.79, -0.78],
        [-0.28, 0.67, -0.95],
      ].forEach(([sx, sy, rz]) => {
        const sp = new THREE.Mesh(dorsalGeo, dinoSpikeMat);
        sp.position.set(sx, sy, 0);
        sp.rotation.z = rz;
        heroBodyRoot.add(sp);
      });

      const tailPivot = new THREE.Group();
      tailPivot.position.set(-0.24, 0.54, 0);
      const tailMesh = new THREE.Mesh(sharedGeos.dinoTail, dinoBodyMat);
      tailMesh.rotation.z = Math.PI * 0.45;
      tailMesh.castShadow = !isSoftwareGl;
      tailPivot.add(tailMesh);
      for (let t = 0; t < 4; t++) {
        const tSpike = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.135, 4), dinoSpikeMat);
        tSpike.position.set(-0.2 - t * 0.22, 0.12 + t * 0.02, 0);
        tSpike.rotation.z = 0.25;
        tailPivot.add(tSpike);
      }

      const buildRexArm = (zs: number) => {
        const armGrp = new THREE.Group();
        armGrp.position.set(0.25, 0.65, zs);
        const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.12, 4, 6), dinoBodyMat);
        upperArm.rotation.z = -0.65;
        upperArm.position.set(0.06, -0.05, 0);
        const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.038, 0.11, 4, 6), dinoBodyMat);
        forearm.rotation.z = 0.48;
        forearm.position.set(0.15, -0.09, 0);
        const claw1 = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.072, 4), ivoryMat);
        claw1.rotation.z = -Math.PI * 0.65;
        claw1.position.set(0.23, -0.1, 0.022);
        const claw2 = claw1.clone();
        claw2.position.z = -0.022;
        armGrp.add(upperArm, forearm, claw1, claw2);
        return armGrp;
      };
      const armL = buildRexArm(0.21);
      const armR = buildRexArm(-0.21);

      const legFL = makeBipedLeg(0.2);
      const legFR = makeBipedLeg(-0.2);

      heroBodyRoot.add(torso, pelvis, neckMesh, headGroup, tailPivot, armL, armR, legFL, legFR);
      return { legFL, legFR, armL, armR, tailPivot, jawPivot };
    };

    let heroJoints: HeroJointHandles = buildHeroCreature(creatureRef.current.id);

    // Thruster flame cone under Hero when airborne
    const thrusterMat = new THREE.MeshBasicMaterial({ color: '#22D3EE', transparent: true, opacity: 0.85 });
    const thrusterCone = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.42, 8), thrusterMat);
    thrusterCone.rotation.z = Math.PI;
    thrusterCone.position.set(0, -0.15, 0);
    thrusterCone.visible = false;
    dinoPosture.add(thrusterCone);

    // Shield Aura, Magnet Halo, Low-G Ring & Ability Shockwave Ring around Hero
    const shieldDome = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.98, 1),
      new THREE.MeshBasicMaterial({ color: '#38BDF8', wireframe: true, transparent: true, opacity: 0.45 }),
    );
    shieldDome.position.y = 0.72;
    shieldDome.visible = false;
    dinoRoot.add(shieldDome);

    const magnetHalo = new THREE.Mesh(
      new THREE.TorusGeometry(0.85, 0.04, 8, 28),
      new THREE.MeshBasicMaterial({ color: '#E879F9', transparent: true, opacity: 0.72 }),
    );
    magnetHalo.rotation.x = Math.PI / 2;
    magnetHalo.position.y = 0.7;
    magnetHalo.visible = false;
    dinoRoot.add(magnetHalo);

    const lowGRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.6, 0.04, 8, 24),
      new THREE.MeshBasicMaterial({ color: '#A7F3D0', transparent: true, opacity: 0.7 }),
    );
    lowGRing.rotation.x = Math.PI / 2;
    lowGRing.position.y = 0.08;
    lowGRing.visible = false;
    dinoRoot.add(lowGRing);

    const shockwaveMat = new THREE.MeshBasicMaterial({
      color: creatureRef.current.accentColor,
      transparent: true,
      opacity: 0.85,
    });
    const shockwaveRing = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.09, 10, 32), shockwaveMat);
    shockwaveRing.rotation.x = Math.PI / 2;
    shockwaveRing.position.y = 0.55;
    shockwaveRing.visible = false;
    dinoRoot.add(shockwaveRing);

    // Soft grounded contact shadow plane flush at Y = 0.02
    const contactShadowTex = createContactShadowTexture();
    const contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.5, 1.15),
      new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.55,
      }),
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.set(toWorldX(DINO_X + STAND_W * 0.5), 0.02, 0);
    scene.add(contactShadow);

    // --- 2. SEGMENTED 3D RUNWAY DECK (supports real 3D open abyss pits!) ---
    const DECK_POOL = 6;
    const deckSlabs: THREE.Mesh[] = [];
    for (let i = 0; i < DECK_POOL; i++) {
      const slab = new THREE.Mesh(sharedGeos.box1, trackDeckMat);
      slab.receiveShadow = !isSoftwareGl;
      slab.visible = false;
      scene.add(slab);
      deckSlabs.push(slab);
    }

    // Left & Right continuous Neon Curb Rails
    const nearRail = new THREE.Mesh(new THREE.BoxGeometry(64, 0.16, 0.16), railMat);
    nearRail.position.set(4, 0.08, 1.85);
    scene.add(nearRail);
    const farRail = new THREE.Mesh(new THREE.BoxGeometry(64, 0.16, 0.16), railMat);
    farRail.position.set(4, 0.08, -1.85);
    scene.add(farRail);

    // --- 3. ATMOSPHERIC 3D HORIZON (Twin-Ring Sun, Layered Crystal Mountains, Floating Sky Islands, Clouds, Neon Pylons) ---
    const sunMat = new THREE.MeshBasicMaterial({ color: initialBiome.sunColor });
    const sunMesh = new THREE.Mesh(new THREE.SphereGeometry(2.8, 22, 18), sunMat);
    sunMesh.position.set(14.5, 7.8, -26);
    scene.add(sunMesh);

    const sunRing = new THREE.Mesh(
      new THREE.TorusGeometry(3.6, 0.14, 8, 36),
      new THREE.MeshBasicMaterial({ color: initialBiome.accent, transparent: true, opacity: 0.65 }),
    );
    sunRing.position.copy(sunMesh.position);
    sunRing.rotation.x = 0.28;
    scene.add(sunRing);

    const sunRing2 = new THREE.Mesh(
      new THREE.TorusGeometry(4.3, 0.08, 8, 36),
      new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.35 }),
    );
    sunRing2.position.copy(sunMesh.position);
    sunRing2.rotation.y = 0.45;
    sunRing2.rotation.x = -0.2;
    scene.add(sunRing2);

    const mountainMat = new THREE.MeshStandardMaterial({
      color: initialBiome.mountainFar,
      roughness: 0.78,
      metalness: 0.15,
      flatShading: true,
    });
    const mountainRimMat = new THREE.MeshStandardMaterial({
      color: initialBiome.accent,
      emissive: initialBiome.accent,
      emissiveIntensity: 0.4,
      roughness: 0.25,
      metalness: 0.6,
    });
    const mountainMeshes: { mesh: THREE.Group; speedMul: number }[] = [];
    for (let i = 0; i < 8; i++) {
      const mg = new THREE.Group();
      const h = 3.8 + (i % 3) * 2.1;
      const peak = new THREE.Mesh(new THREE.ConeGeometry(2.8 + (i % 2) * 1.1, h, 5), mountainMat);
      peak.position.y = h * 0.5;
      const crown = new THREE.Mesh(new THREE.ConeGeometry(0.95, h * 0.3, 5), mountainRimMat);
      crown.position.y = h * 0.86;
      mg.add(peak, crown);
      mg.position.set(-15 + i * 6.5, -0.5, -14 - (i % 2) * 4.5);
      mg.rotation.y = Math.PI * 0.2 + i * 0.45;
      scene.add(mg);
      mountainMeshes.push({ mesh: mg, speedMul: 0.16 });
    }

    // Floating 3D Crystal Sky Islands
    const skyIslandMeshes: { grp: THREE.Group; baseY: number; phase: number }[] = [];
    for (let i = 0; i < 4; i++) {
      const ig = new THREE.Group();
      const rock = new THREE.Mesh(new THREE.ConeGeometry(1.1, 1.3, 6), mountainMat);
      rock.rotation.x = Math.PI;
      rock.position.y = -0.65;
      const top = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.05, 0.25, 6), railMat);
      const spire = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), cyanGemMat);
      spire.position.y = 0.55;
      ig.add(rock, top, spire);
      const by = 5.4 + (i % 2) * 1.6;
      ig.position.set(-10 + i * 9.5, by, -9.5 - (i % 2) * 2.2);
      scene.add(ig);
      skyIslandMeshes.push({ grp: ig, baseY: by, phase: i * 1.4 });
    }

    const pylonMat = new THREE.MeshStandardMaterial({
      color: '#1E293B',
      roughness: 0.35,
      metalness: 0.78,
    });
    const pylonGroupPool: THREE.Group[] = [];
    for (let i = 0; i < 10; i++) {
      const pg = new THREE.Group();
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.65, 0.18), pylonMat);
      post.position.y = 0.82;
      const stripeBand = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.25, 0.22), hazardMat);
      stripeBand.position.y = 0.28;
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.28), railMat);
      cap.position.y = 1.68;
      pg.add(post, stripeBand, cap);
      pg.position.set(-12 + i * 4.2, 0, i % 2 === 0 ? -2.45 : 2.45);
      scene.add(pg);
      pylonGroupPool.push(pg);
    }

    const cloudMat = new THREE.MeshStandardMaterial({
      color: '#F8FAFC',
      emissive: '#334155',
      emissiveIntensity: 0.2,
      roughness: 0.75,
      transparent: true,
      opacity: 0.84,
    });
    const cloudGroups: { grp: THREE.Group; speed: number }[] = [];
    for (let i = 0; i < 4; i++) {
      const cg = new THREE.Group();
      const c1 = new THREE.Mesh(sharedGeos.sphere, cloudMat);
      c1.scale.set(2.2, 1.1, 1.3);
      const c2 = new THREE.Mesh(sharedGeos.sphere, cloudMat);
      c2.position.set(0.55, 0.2, 0);
      c2.scale.set(1.5, 1.3, 1.2);
      const c3 = new THREE.Mesh(sharedGeos.sphere, cloudMat);
      c3.position.set(-0.55, 0.1, 0);
      c3.scale.set(1.4, 1.0, 1.1);
      cg.add(c1, c2, c3);
      cg.position.set(-10 + i * 8, 6.2 + (i % 2) * 1.4, -10 - (i % 3) * 2.5);
      scene.add(cg);
      cloudGroups.push({ grp: cg, speed: 0.9 + (i % 3) * 0.35 });
    }

    // Victory Level 2000 3D Cup
    const cupGroup = createTrophyCupGroup(goldMat, metalDarkMat, cyanGemMat);
    cupGroup.scale.setScalar(1.35);
    cupGroup.visible = false;
    scene.add(cupGroup);

    // --- 4. POOLED 3D ENTITY MAPS (Obstacles, Pits, SkyPlatforms, SpringPads, Collectibles, Boss & Shots) ---
    const obsMeshMap = new Map<number, THREE.Group>();
    const pitMeshMap = new Map<number, THREE.Group>();
    const platMeshMap = new Map<number, THREE.Group>();
    const springMeshMap = new Map<number, THREE.Group>();
    const colMeshMap = new Map<number, THREE.Group>();
    const playerShotMap = new Map<number, THREE.Group>();
    const bossAttackMap = new Map<number, THREE.Group>();

    // Dedicated Boss 3D Container
    const bossContainer = new THREE.Group();
    bossContainer.visible = false;
    scene.add(bossContainer);
    let activeBossMilestoneBuilt = -1;
    let bossShieldDome: THREE.Mesh | null = null;
    let bossBodyRoot: THREE.Group | null = null;

    const buildBossGroup = (boss: BossState): THREE.Group => {
      const g = new THREE.Group();
      const bodyColor =
        simRef.current.part === 'part2'
          ? boss.archetype === 'warlord' ? '#DC2626'
            : boss.archetype === 'hydra' ? '#B91C1C'
              : boss.archetype === 'reaper' ? '#991B1B'
                : boss.archetype === 'leviathan' ? '#E11D48'
                  : '#F97316'
          : boss.archetype === 'titan' ? '#DC2626'
            : boss.archetype === 'wyvern' ? '#7C3AED'
              : boss.archetype === 'arachnid' ? '#0284C7'
                : boss.archetype === 'colossus' ? '#EA580C'
                  : '#FACC15';
      const armorMat = new THREE.MeshStandardMaterial({
        color: bodyColor,
        roughness: 0.28,
        metalness: 0.62,
      });
      const eyeMat = new THREE.MeshStandardMaterial({
        color: '#FEF08A',
        emissive: boss.archetype === 'emperor' || simRef.current.part === 'part2' ? '#F43F5E' : '#FACC15',
        emissiveIntensity: 1.4,
        roughness: 0.15,
      });

      const root =
        simRef.current.part === 'part2'
          ? buildPart2BossRoot(boss.archetype as Part2BossArchetype, bodyColor, part2Materials)
          : new THREE.Group();
      root.name = 'bossRoot';

      if (simRef.current.part === 'part2') {
        // Part 2 root geometry built via buildPart2BossRoot
      } else if (boss.archetype === 'wyvern') {
        // Winged Dragon Boss
        const torsoM = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.1, 1.0), armorMat);
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.72, 0.8), armorMat);
        head.position.set(-0.92, 0.32, 0);
        const snout = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.65, 4), metalDarkMat);
        snout.rotation.z = Math.PI / 2;
        snout.position.set(-1.55, 0.22, 0);
        const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.55, 4), goldMat);
        hornL.position.set(-0.75, 0.85, 0.28);
        hornL.rotation.z = -0.35;
        const hornR = hornL.clone();
        hornR.position.z = -0.28;
        const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), eyeMat);
        eyeL.position.set(-1.35, 0.42, 0.28);
        const eyeR = eyeL.clone();
        eyeR.position.z = -0.28;
        const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), cyanGemMat);
        core.position.set(-0.62, 0, 0);
        const wings = new THREE.Group();
        wings.name = 'bossWings';
        const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.1, 2.2), laserMat);
        wingL.position.set(0.1, 0.4, 1.25);
        const wingR = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.1, 2.2), laserMat);
        wingR.position.set(0.1, 0.4, -1.25);
        wings.add(wingL, wingR);
        root.add(torsoM, head, snout, hornL, hornR, eyeL, eyeR, core, wings);
      } else if (boss.archetype === 'arachnid') {
        // Cyber Laser Spider Core
        const dome = new THREE.Mesh(new THREE.SphereGeometry(0.95, 16, 12), metalDarkMat);
        dome.scale.set(1.15, 0.85, 1.15);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.12, 10, 24), armorMat);
        ring.name = 'bossSpin';
        ring.rotation.x = Math.PI / 2;
        const visor = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.36, 0.9), eyeMat);
        visor.position.set(-0.88, 0.08, 0);
        root.add(dome, ring, visor);
        for (let k = 0; k < 6; k++) {
          const ang = (k * Math.PI) / 3;
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.1, 0.22), steelBrightMat);
          leg.position.set(Math.cos(ang) * 0.95, -0.55, Math.sin(ang) * 0.95);
          leg.rotation.z = Math.cos(ang) * 0.45;
          root.add(leg);
        }
      } else if (boss.archetype === 'colossus') {
        // Volcanic Crystal Monolith Golem
        const torsoM = new THREE.Mesh(new THREE.DodecahedronGeometry(1.05, 0), armorMat);
        const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), goldMat);
        core.position.set(-0.72, 0.05, 0);
        const crown = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.85, 5), laserMat);
        crown.position.y = 1.15;
        const orbit = new THREE.Group();
        orbit.name = 'bossSpin';
        for (let k = 0; k < 4; k++) {
          const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), cyanGemMat);
          const a = (k * Math.PI) / 2;
          shard.position.set(Math.cos(a) * 1.4, 0, Math.sin(a) * 1.4);
          orbit.add(shard);
        }
        const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.26), eyeMat);
        eyeL.position.set(-0.92, 0.34, 0.28);
        const eyeR = eyeL.clone();
        eyeR.position.z = -0.28;
        root.add(torsoM, core, crown, orbit, eyeL, eyeR);
      } else if (boss.archetype === 'emperor') {
        // Imperial Cup Sovereign
        const bodyM = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.92, 1.9, 8), metalDarkMat);
        const chest = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.85, 1.25), armorMat);
        chest.position.y = 0.2;
        const crownHalo = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.1, 10, 28), goldMat);
        crownHalo.name = 'bossSpin';
        crownHalo.position.y = 1.25;
        const helm = new THREE.Mesh(new THREE.OctahedronGeometry(0.56, 0), goldMat);
        helm.position.y = 1.05;
        const visor = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.18, 0.72), eyeMat);
        visor.position.set(-0.42, 1.05, 0);
        const scytheL = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.4, 4), laserMat);
        scytheL.rotation.z = Math.PI * 0.45;
        scytheL.position.set(-0.65, 0.35, 0.95);
        const scytheR = scytheL.clone();
        scytheR.position.z = -0.95;
        root.add(bodyM, chest, crownHalo, helm, visor, scytheL, scytheR);
      } else {
        // Armored Canyon Titan (Tier 1 & multiples)
        const hull = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.55, 1.2), armorMat);
        const chest = new THREE.Mesh(new THREE.OctahedronGeometry(0.44, 0), goldMat);
        chest.position.set(-0.65, 0.1, 0);
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.65, 0.9), metalDarkMat);
        head.position.set(-0.22, 1.05, 0);
        const visor = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.78), eyeMat);
        visor.position.set(-0.56, 1.08, 0);
        const cannonL = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.95, 8), steelBrightMat);
        cannonL.rotation.z = Math.PI / 2;
        cannonL.position.set(-0.55, 0.62, 0.76);
        const cannonR = cannonL.clone();
        cannonR.position.z = -0.76;
        const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.55, 4), goldMat);
        hornL.position.set(-0.2, 1.55, 0.32);
        const hornR = hornL.clone();
        hornR.position.z = -0.32;
        root.add(hull, chest, head, visor, cannonL, cannonR, hornL, hornR);
      }

      // Flashy Spinning Arcane Halo + Glowing Chest Weak-Point Core + Enrage Ring
      const bossAura = new THREE.Mesh(
        new THREE.TorusGeometry(1.75, 0.06, 8, 32),
        new THREE.MeshBasicMaterial({ color: bodyColor, transparent: true, opacity: 0.55 }),
      );
      bossAura.name = 'bossAura';
      bossAura.position.z = -0.35;

      const weakCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), cyanGemMat);
      weakCore.name = 'bossWeakCore';
      weakCore.position.set(-0.78, 0.08, 0);

      const rageRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.55, 0.09, 8, 28),
        laserMat,
      );
      rageRing.name = 'bossRageRing';
      rageRing.rotation.x = Math.PI / 2;
      rageRing.position.y = -0.85;
      rageRing.visible = false;

      root.add(bossAura, weakCore, rageRing);

      const shieldMesh = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.88, 1),
        new THREE.MeshBasicMaterial({ color: '#38BDF8', wireframe: true, transparent: true, opacity: 0.52 }),
      );
      shieldMesh.name = 'bossShield';
      shieldMesh.visible = false;
      g.add(root, shieldMesh);
      return g;
    };

    const PARTICLE_POOL = 32;
    const particleGeo = new THREE.IcosahedronGeometry(1, 0);
    const particleInst = new THREE.InstancedMesh(
      particleGeo,
      new THREE.MeshBasicMaterial({ color: '#FFFFFF' }),
      PARTICLE_POOL,
    );
    particleInst.frustumCulled = false;
    scene.add(particleInst);

    const _dummy = new THREE.Object3D();
    const _color = new THREE.Color();

    // Drifting 3D Atmospheric Horizon Motes (Zero GC!)
    const MOTE_COUNT = 24;
    const moteGeo = new THREE.OctahedronGeometry(0.09, 0);
    const moteMat = new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.62 });
    const moteInst = new THREE.InstancedMesh(moteGeo, moteMat, MOTE_COUNT);
    moteInst.frustumCulled = false;
    scene.add(moteInst);
    const moteData = Array.from({ length: MOTE_COUNT }, (_, i) => ({
      x: -14 + (i / MOTE_COUNT) * 32,
      y: 0.7 + ((i * 37) % 100) * 0.055,
      z: -3.2 - (i % 5) * 2.1,
      speed: 0.8 + (i % 4) * 0.35,
      phase: i * 0.9,
      scale: 0.55 + (i % 3) * 0.32,
    }));

    // --- BUILDERS FOR COMPOSITE 3D GAME OBJECTS (High-Contrast Clear Traps!) ---
    const addAirborneFloorTarget = (g: THREE.Group, radius = 0.48) => {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(radius * 0.55, radius, 18),
        groundWarnShadowMat,
      );
      ring.name = 'floorShadow';
      ring.rotation.x = -Math.PI / 2;
      g.add(ring);
    };

    const buildObstacleGroup = (obs: Obstacle): THREE.Group => {
      const wW = obs.width * WSCALE;
      const wH = obs.height * WSCALE;

      if (
        obs.kind === 'blood-monolith' ||
        obs.kind === 'inferno-pendulum' ||
        obs.kind === 'crimson-mortar' ||
        obs.kind === 'blood-vortex'
      ) {
        return buildPart2ObstacleGroup(obs.kind, wW, wH, part2Materials, sharedGeos, isSoftwareGl);
      }

      const g = new THREE.Group();

      if (obs.kind === 'cactus-single' || obs.kind === 'cactus-double' || obs.kind === 'cactus-triple') {
        const count = obs.kind === 'cactus-single' ? 1 : obs.kind === 'cactus-double' ? 2 : 3;
        // Natural desert sandstone mound & rubble stones around roots
        const mound = new THREE.Mesh(new THREE.CylinderGeometry(wW * 0.56, wW * 0.72, 0.12, 12), desertSandMat);
        mound.position.y = 0.06;
        g.add(mound);
        for (let r = 0; r < 3; r++) {
          const rock = new THREE.Mesh(sharedGeos.craggyRock, graniteMat);
          rock.scale.setScalar(0.18 + (r % 2) * 0.06);
          rock.position.set((r - 1) * wW * 0.38, 0.09, r % 2 === 0 ? 0.24 : -0.22);
          g.add(rock);
        }

        const step = wW / count;
        for (let i = 0; i < count; i++) {
          const lx = -wW * 0.5 + step * (i + 0.5);
          const stalkH = i === 1 && count === 3 ? wH : wH - (i % 2) * 0.16;
          const stalkR = i === 1 && count === 3 ? 0.175 : 0.15;

          // Ribbed botanical Saguaro trunk (tapers slightly at root collar & rounds at top)
          const trunkPts = [
            new THREE.Vector2(stalkR * 0.85, 0),
            new THREE.Vector2(stalkR * 1.02, stalkH * 0.18),
            new THREE.Vector2(stalkR * 1.06, stalkH * 0.65),
            new THREE.Vector2(stalkR * 0.96, stalkH * 0.92),
            new THREE.Vector2(0.01, stalkH + 0.08),
          ];
          const trunk = new THREE.Mesh(new THREE.LatheGeometry(trunkPts, 14), cactusMat);
          trunk.position.set(lx, 0.08, 0);
          trunk.castShadow = !isSoftwareGl;
          g.add(trunk);

          // Real curved U-shaped Saguaro branch arms (left &/or right)
          const addArm = (dir: number, armBaseH: number, armReach: number, armTipH: number) => {
            const curve = new THREE.CatmullRomCurve3([
              new THREE.Vector3(lx, armBaseH, 0),
              new THREE.Vector3(lx + dir * armReach * 0.72, armBaseH + 0.02, 0),
              new THREE.Vector3(lx + dir * armReach, armBaseH + 0.14, 0),
              new THREE.Vector3(lx + dir * armReach, armTipH, 0),
            ]);
            const armMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, stalkR * 0.58, 10, false), cactusMat);
            armMesh.castShadow = !isSoftwareGl;
            const armTip = new THREE.Mesh(new THREE.SphereGeometry(stalkR * 0.58, 10, 8), cactusMat);
            armTip.position.set(lx + dir * armReach, armTipH, 0);
            g.add(armMesh, armTip);
          };

          if (i % 2 === 0 || count === 1) {
            addArm(1, stalkH * 0.44 + 0.08, 0.34, stalkH * 0.82 + 0.08);
          }
          if (count === 1 || i === 1 || i % 2 === 1) {
            addArm(-1, stalkH * 0.56 + 0.08, 0.31, stalkH * 0.9 + 0.08);
          }

          // Sharp 3D radial desert spines along the trunk ribs
          for (let sIdx = 0; sIdx < 6; sIdx++) {
            const sy = 0.25 + (sIdx / 5) * (stalkH * 0.72);
            const ang = sIdx * 1.15;
            const thorn = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.1, 4), cactusSpineMat);
            thorn.position.set(lx + Math.cos(ang) * stalkR, sy, Math.sin(ang) * stalkR);
            thorn.rotation.z = -Math.cos(ang) * 1.3;
            thorn.rotation.x = Math.sin(ang) * 1.3;
            g.add(thorn);
          }

          // Blooming Desert Cactus Flower on Crown of main stalk
          if (i === 0 || (count === 3 && i === 1)) {
            const flowerCenter = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), goldMat);
            flowerCenter.position.set(lx, stalkH + 0.14, 0);
            g.add(flowerCenter);
            for (let p = 0; p < 5; p++) {
              const pa = (p * Math.PI * 2) / 5;
              const petal = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.11, 5), cactusFlowerMat);
              petal.position.set(lx + Math.cos(pa) * 0.06, stalkH + 0.16, Math.sin(pa) * 0.06);
              petal.rotation.z = -Math.cos(pa) * 0.85;
              petal.rotation.x = Math.sin(pa) * 0.85;
              g.add(petal);
            }
          }
        }
      } else if (obs.kind === 'tall-spire') {
        // Real Jagged Desert Basalt & Glowing Mineral Spire Cluster
        const rockBase = new THREE.Mesh(new THREE.CylinderGeometry(wW * 0.56, wW * 0.78, 0.2, 8), graniteMat);
        rockBase.position.y = 0.1;
        const mainSpire = new THREE.Mesh(new THREE.ConeGeometry(wW * 0.44, wH, 6), magmaRockMat);
        mainSpire.position.y = wH * 0.5 + 0.08;
        mainSpire.castShadow = !isSoftwareGl;
        const shardL = new THREE.Mesh(new THREE.ConeGeometry(wW * 0.24, wH * 0.58, 5), graniteMat);
        shardL.position.set(-wW * 0.28, wH * 0.3, 0.14);
        shardL.rotation.z = 0.18;
        const shardR = new THREE.Mesh(new THREE.ConeGeometry(wW * 0.22, wH * 0.48, 5), graniteMat);
        shardR.position.set(wW * 0.28, wH * 0.24, -0.14);
        shardR.rotation.z = -0.22;
        const crystalCrown = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), goldMat);
        crystalCrown.position.y = wH + 0.14;
        g.add(rockBase, mainSpire, shardL, shardR, crystalCrown);
      } else if (obs.kind === 'duck-laser') {
        // Real Industrial Thermal Security Laser Gantry Gate
        const footL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.42), metalDarkMat);
        footL.position.set(-wW * 0.35, 0.08, -0.64);
        const footR = footL.clone();
        footR.position.z = 0.64;
        const leftPylon = new THREE.Mesh(new THREE.BoxGeometry(0.24, wH, 0.24), metalDarkMat);
        leftPylon.position.set(-wW * 0.35, wH * 0.5, -0.64);
        const rightPylon = new THREE.Mesh(new THREE.BoxGeometry(0.24, wH, 0.24), metalDarkMat);
        rightPylon.position.set(-wW * 0.35, wH * 0.5, 0.64);
        const emitterL = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.24, 10), steelBrightMat);
        emitterL.rotation.x = Math.PI / 2;
        emitterL.position.set(0, 0.14, -0.58);
        const emitterR = emitterL.clone();
        emitterR.position.z = 0.58;
        const beamBar = new THREE.Mesh(new THREE.BoxGeometry(wW + 0.08, 0.24, 1.46), metalDarkMat);
        beamBar.position.set(0, 0.32, 0);
        const outerBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.24, 12), laserMat);
        outerBeam.rotation.x = Math.PI / 2;
        outerBeam.position.set(0, 0.14, 0);
        const coreBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.24, 8), laserCoreMat);
        coreBeam.rotation.x = Math.PI / 2;
        coreBeam.position.set(0, 0.14, 0);
        const warnPlate = new THREE.Mesh(new THREE.BoxGeometry(wW * 0.9, 0.11, 0.48), hazardMat);
        warnPlate.position.set(0, 0.46, 0);
        const safeFloor = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.3), safeSlideZoneMat);
        safeFloor.name = 'floorShadow';
        safeFloor.rotation.x = -Math.PI / 2;
        g.add(footL, footR, leftPylon, rightPylon, emitterL, emitterR, beamBar, outerBeam, coreBeam, warnPlate, safeFloor);
      } else if (obs.kind === 'duck-ceiling') {
        // Real Forged Hydraulic Iron Spike Crusher Press
        const pistonL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, wH, 10), steelBrightMat);
        pistonL.position.set(-0.22, wH * 0.5 + 0.2, 0);
        const pistonR = pistonL.clone();
        pistonR.position.x = 0.22;
        const collar = new THREE.Mesh(new THREE.BoxGeometry(wW * 0.85, 0.18, 0.72), metalDarkMat);
        collar.position.y = 0.58;
        const smashBlock = new THREE.Mesh(new THREE.BoxGeometry(wW + 0.12, 0.44, 1.4), metalDarkMat);
        smashBlock.position.y = 0.24;
        const stripeTrim = new THREE.Mesh(new THREE.BoxGeometry(wW + 0.16, 0.12, 1.44), hazardMat);
        stripeTrim.position.y = 0.42;
        const safeFloor = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.3), safeSlideZoneMat);
        safeFloor.name = 'floorShadow';
        safeFloor.rotation.x = -Math.PI / 2;
        g.add(pistonL, pistonR, collar, smashBlock, stripeTrim, safeFloor);
        // Sharp forged steel crusher spikes underneath!
        for (let t = -2; t <= 2; t++) {
          [-0.36, 0, 0.36].forEach((sz) => {
            const spike = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.28, 4), steelBrightMat);
            spike.rotation.z = Math.PI;
            spike.position.set(t * 0.25, -0.1, sz);
            g.add(spike);
          });
        }
      } else if (obs.kind === 'pterodactyl') {
        // Sculpted Realistic Flying Pteranodon with Articulated Scalloped Wings
        const body = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), pteroSkinMat);
        body.scale.set(1.65, 0.78, 0.78);
        body.position.set(0.05, wH * 0.5, 0);
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), pteroSkinMat);
        head.position.set(-0.34, wH * 0.5 + 0.08, 0);
        const beak = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.48, 6), pteroBeakMat);
        beak.rotation.z = Math.PI * 0.52;
        beak.position.set(-0.62, wH * 0.5 + 0.06, 0);
        const crest = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.42, 5), pteroWingMat);
        crest.rotation.z = -Math.PI * 0.38;
        crest.position.set(-0.18, wH * 0.5 + 0.24, 0);
        const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), goldMat);
        eyeL.position.set(-0.38, wH * 0.5 + 0.13, 0.12);
        const eyeR = eyeL.clone();
        eyeR.position.z = -0.12;

        const wingPivot = new THREE.Group();
        wingPivot.name = 'wings';
        wingPivot.position.set(0.02, wH * 0.55, 0);
        const wingL = new THREE.Mesh(sharedGeos.wingMembrane, pteroWingMat);
        wingL.rotation.x = Math.PI / 2;
        wingL.rotation.z = Math.PI / 2;
        wingL.position.set(0.12, 0, 0.08);
        const wingR = new THREE.Mesh(sharedGeos.wingMembrane, pteroWingMat);
        wingR.rotation.x = Math.PI / 2;
        wingR.rotation.z = -Math.PI / 2;
        wingR.scale.x = -1;
        wingR.position.set(0.12, 0, -0.08);
        wingPivot.add(wingL, wingR);

        g.add(body, head, beak, crest, eyeL, eyeR, wingPivot);
        addAirborneFloorTarget(g, 0.58);
      } else if (obs.kind === 'hover-drone') {
        const hull = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 10), metalDarkMat);
        hull.scale.set(1.3, 0.65, 1.15);
        hull.position.y = wH * 0.5;
        const band = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.1, 12), steelBrightMat);
        band.position.y = wH * 0.5;
        const scanner = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), laserMat);
        scanner.position.set(-0.34, wH * 0.5, 0);
        const rotors = new THREE.Group();
        rotors.name = 'spin';
        rotors.position.y = wH * 0.5 + 0.18;
        [
          [-0.42, 0.42],
          [0.42, 0.42],
          [-0.42, -0.42],
          [0.42, -0.42],
        ].forEach(([rx, rz]) => {
          const arm = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.05, 0.05), metalDarkMat);
          arm.position.set(rx * 0.5, -0.08, rz * 0.5);
          arm.rotation.y = Math.atan2(rz, rx);
          const prop = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 6, 14), cyanGemMat);
          prop.rotation.x = Math.PI / 2;
          prop.position.set(rx, 0, rz);
          rotors.add(arm, prop);
        });
        g.add(hull, band, scanner, rotors);
        addAirborneFloorTarget(g, 0.52);
      } else if (obs.kind === 'rolling-boulder') {
        // Real Craggy Desert Granite Rolling Boulder
        const boulder = new THREE.Group();
        boulder.name = 'roll';
        boulder.position.y = wH * 0.5;
        const rockCore = new THREE.Mesh(sharedGeos.craggyRock, graniteMat);
        rockCore.scale.setScalar((wW * 0.55) / 0.48);
        rockCore.castShadow = !isSoftwareGl;
        boulder.add(rockCore);
        g.add(boulder);
      } else if (obs.kind === 'meteor') {
        // Charred Molten Space Meteorite with Fiery Wake
        const core = new THREE.Mesh(sharedGeos.craggyRock, magmaRockMat);
        core.position.y = wH * 0.5;
        core.scale.setScalar(0.92);
        const tail = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.15, 8), laserMat);
        tail.position.set(0.4, wH * 0.5 + 0.4, 0);
        tail.rotation.z = Math.PI * 0.25;
        const innerFlame = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.85, 8), goldMat);
        innerFlame.position.set(0.32, wH * 0.5 + 0.32, 0);
        innerFlame.rotation.z = Math.PI * 0.25;
        g.add(core, tail, innerFlame);
        addAirborneFloorTarget(g, 0.62);
      } else if (obs.kind === 'diamond-osc') {
        const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.46, 0), new THREE.MeshPhysicalMaterial({
          color: '#D946EF',
          emissive: '#A21CAF',
          emissiveIntensity: 0.65,
          roughness: 0.12,
          clearcoat: 1.0,
        }));
        crystal.name = 'spin';
        crystal.position.y = wH * 0.5;
        const ring = new THREE.Mesh(sharedGeos.torusRing, goldMat);
        ring.position.y = wH * 0.5;
        ring.scale.setScalar(1.38);
        g.add(crystal, ring);
        addAirborneFloorTarget(g, 0.55);
      } else if (obs.kind === 'block-patrol') {
        // Bolted Iron Spike Battering Ram
        const block = new THREE.Mesh(new THREE.BoxGeometry(wW, wH, 0.98), metalDarkMat);
        block.position.y = wH * 0.5;
        const plate = new THREE.Mesh(new THREE.BoxGeometry(wW + 0.08, wH * 0.25, 1.04), hazardMat);
        plate.position.y = wH * 0.16;
        const gemCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), laserMat);
        gemCore.name = 'spin';
        gemCore.position.set(0, wH * 0.55, 0.48);
        g.add(block, plate, gemCore);
        [-0.32, 0, 0.32].forEach((sy) => {
          const sp = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.24, 4), steelBrightMat);
          sp.rotation.z = Math.PI / 2;
          sp.position.set(-wW * 0.5 - 0.1, wH * 0.5 + sy, 0);
          g.add(sp);
        });
      } else if (obs.kind === 'orbit-pair') {
        // Twin-Blade Spinning Saw Chopper
        const spinner = new THREE.Group();
        spinner.name = 'spin';
        spinner.position.y = wH * 0.5;
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.25, 8), steelBrightMat);
        bar.rotation.z = Math.PI / 2;
        const sawA = new THREE.Mesh(sharedGeos.sawBlade, steelBrightMat);
        sawA.scale.setScalar(0.62);
        sawA.position.x = 0.62;
        const sawB = new THREE.Mesh(sharedGeos.sawBlade, steelBrightMat);
        sawB.scale.setScalar(0.62);
        sawB.position.x = -0.62;
        spinner.add(bar, sawA, sawB);
        g.add(spinner);
        addAirborneFloorTarget(g, 0.65);
      } else if (obs.kind === 'lava-geyser') {
        // Volcanic Magma Vent with Surging Lava Column (Level 12+)
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.58, 0.2, 10), magmaRockMat);
        rim.position.y = 0.1;
        const pool = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.08, 10), fireCoreMat);
        pool.position.y = 0.18;
        const plume = new THREE.Group();
        plume.name = 'pulseY';
        plume.position.y = 0.14;
        const mainJet = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.05, 8), moltenCrustMat);
        mainJet.position.y = 0.52;
        const innerJet = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.9, 8), fireCoreMat);
        innerJet.position.y = 0.45;
        const emberOrbit = new THREE.Mesh(sharedGeos.torusInner, goldMat);
        emberOrbit.rotation.x = Math.PI / 2;
        emberOrbit.position.y = 0.65;
        emberOrbit.name = 'spin';
        plume.add(mainJet, innerJet, emberOrbit);
        g.add(rim, pool, plume);
      } else if (obs.kind === 'pendulum-axe') {
        // Swinging Overhead Guillotine Pendulum (Duck/Slide Underneath! Level 25+)
        const topBeam = new THREE.Mesh(new THREE.BoxGeometry(wW + 0.18, 0.22, 1.35), metalDarkMat);
        topBeam.position.y = 2.35;
        const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.24, 0.52), hazardMat);
        bracket.position.y = 2.22;
        const axleCap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.56, 10), goldMat);
        axleCap.rotation.x = Math.PI / 2;
        axleCap.position.y = 2.22;
        const swingPivot = new THREE.Group();
        swingPivot.name = 'swingPivot';
        swingPivot.position.y = 2.22;
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.82, 8), steelBrightMat);
        shaft.position.y = -0.91;
        const axeHead = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 0.12, 12, 1, false, -0.75, 1.5), steelBrightMat);
        axeHead.rotation.x = Math.PI / 2;
        axeHead.rotation.z = Math.PI;
        axeHead.position.y = -1.7;
        const bladeEdge = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.045, 6, 16, 1.45), laserMat);
        bladeEdge.rotation.z = -Math.PI * 0.5 - 0.725;
        bladeEdge.position.y = -1.7;
        swingPivot.add(shaft, axeHead, bladeEdge);
        const safeFloor = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.3), safeSlideZoneMat);
        safeFloor.name = 'floorShadow';
        safeFloor.rotation.x = -Math.PI / 2;
        g.add(topBeam, bracket, axleCap, swingPivot, safeFloor);
      } else if (obs.kind === 'spike-roller') {
        // Armored Spinning Iron Spike Crusher Drum (Level 50+)
        const roller = new THREE.Group();
        roller.name = 'roll';
        roller.position.y = wH * 0.5;
        const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.92, 14), hazardMat);
        drum.rotation.x = Math.PI / 2;
        drum.castShadow = !isSoftwareGl;
        const capF = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.98, 12), steelBrightMat);
        capF.rotation.x = Math.PI / 2;
        const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.06, 10), laserMat);
        axle.rotation.x = Math.PI / 2;
        roller.add(drum, capF, axle);
        for (let k = 0; k < 8; k++) {
          const ang = (k * Math.PI * 2) / 8;
          const sp = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.26, 4), steelBrightMat);
          sp.position.set(Math.cos(ang) * 0.38, Math.sin(ang) * 0.38, (k % 2 === 0 ? 0.22 : -0.22));
          sp.rotation.z = ang - Math.PI / 2;
          roller.add(sp);
        }
        g.add(roller);
      } else if (obs.kind === 'saw-riser') {
        // Pop-Up Laser Sawblade Embedded Trap (Level 120+)
        const slotBase = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.16, 0.65), metalDarkMat);
        slotBase.position.y = 0.08;
        const warnRail = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.08, 0.72), hazardMat);
        warnRail.position.y = 0.14;
        const emitterGlow = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.06, 0.14), laserMat);
        emitterGlow.position.y = 0.19;
        const sawMount = new THREE.Group();
        sawMount.name = 'sawRaise';
        sawMount.position.y = 0.42;
        const blade = new THREE.Mesh(sharedGeos.sawBlade, steelBrightMat);
        blade.scale.setScalar(0.92);
        blade.name = 'roll';
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.12, 10), goldMat);
        hub.rotation.x = Math.PI / 2;
        sawMount.add(blade, hub);
        g.add(slotBase, warnRail, emitterGlow, sawMount);
      } else if (obs.kind === 'plasma-totem') {
        // Levitating Dual-Ring High-Level Plasma Totem (Level 300+)
        const centerY = wH * 0.5;
        const crystal = new THREE.Mesh(sharedGeos.octa, plasmaArcMat);
        crystal.scale.setScalar(1.38);
        crystal.position.y = centerY;
        crystal.name = 'spin';
        const core = new THREE.Mesh(sharedGeos.sphere, fireCoreMat);
        core.scale.setScalar(0.75);
        core.position.y = centerY;
        const ringGold = new THREE.Mesh(sharedGeos.torusRing, goldMat);
        ringGold.scale.setScalar(1.65);
        ringGold.position.y = centerY;
        ringGold.name = 'spinZ';
        const ringPlasma = new THREE.Mesh(sharedGeos.torusRing, plasmaShellMat);
        ringPlasma.scale.setScalar(1.35);
        ringPlasma.rotation.x = Math.PI / 2;
        ringPlasma.position.y = centerY;
        ringPlasma.name = 'spin';
        const capTop = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.34, 6), metalDarkMat);
        capTop.position.y = centerY + 0.58;
        const capBot = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.34, 6), metalDarkMat);
        capBot.rotation.z = Math.PI;
        capBot.position.y = centerY - 0.58;
        g.add(crystal, core, ringGold, ringPlasma, capTop, capBot);
        addAirborneFloorTarget(g, 0.62);
      } else {
        // bounce-cube -> Spring-Loaded Forged Anvil Stomp Hammer
        const anvil = new THREE.Mesh(new THREE.BoxGeometry(wW, wH * 0.72, 0.95), metalDarkMat);
        anvil.position.y = wH * 0.64;
        const cap = new THREE.Mesh(new THREE.BoxGeometry(wW + 0.12, 0.18, 1.04), steelBrightMat);
        cap.position.y = wH * 0.92;
        const springCoil = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, wH * 0.36, 10), goldMat);
        springCoil.position.y = wH * 0.18;
        g.add(anvil, cap, springCoil);
        addAirborneFloorTarget(g, 0.5);
      }
      return g;
    };

    const buildCollectibleGroup = (col: Collectible): THREE.Group => {
      const g = new THREE.Group();
      if (col.kind === 'letter' && col.letterChar) {
        const cube = new THREE.Mesh(
          new THREE.BoxGeometry(0.68, 0.68, 0.68),
          getLetterMaterial(col.letterChar),
        );
        const halo = new THREE.Mesh(sharedGeos.torusInner, cyanGemMat);
        halo.scale.setScalar(1.9);
        halo.rotation.x = Math.PI / 2;
        g.add(cube, halo);
      } else if (col.kind === 'boss-orb') {
        const core = new THREE.Mesh(sharedGeos.octa, goldMat);
        core.scale.setScalar(1.4);
        const r1 = new THREE.Mesh(sharedGeos.torusRing, cyanGemMat);
        r1.scale.setScalar(1.45);
        const r2 = new THREE.Mesh(sharedGeos.torusRing, laserMat);
        r2.rotation.x = Math.PI / 2;
        r2.scale.setScalar(1.45);
        g.add(core, r1, r2);
      } else if (col.kind === 'gem') {
        const crystal = new THREE.Mesh(sharedGeos.octa, cyanGemMat);
        crystal.scale.set(0.95, 1.35, 0.95);
        g.add(crystal);
      } else if (col.kind === 'ring') {
        const outer = new THREE.Mesh(sharedGeos.torusRing, goldMat);
        const inner = new THREE.Mesh(sharedGeos.torusInner, cyanGemMat);
        g.add(outer, inner);
      } else if (col.kind === 'chest') {
        const chestBase = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.36, 0.46), new THREE.MeshStandardMaterial({
          color: '#B45309',
          roughness: 0.45,
          metalness: 0.2,
        }));
        chestBase.position.y = -0.06;
        const chestLid = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.66, 10, 1, false, 0, Math.PI), goldMat);
        chestLid.rotation.z = Math.PI / 2;
        chestLid.position.y = 0.12;
        const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 0.5), cyanGemMat);
        clasp.position.y = 0.06;
        g.add(chestBase, chestLid, clasp);
      } else if (col.kind === 'heart') {
        const heart = new THREE.Mesh(sharedGeos.heart, laserMat);
        g.add(heart);
      } else if (col.kind === 'shield') {
        const rim = new THREE.Mesh(sharedGeos.torusRing, cyanGemMat);
        const core = new THREE.Mesh(sharedGeos.octa, steelBrightMat);
        core.scale.setScalar(0.65);
        g.add(rim, core);
      } else if (col.kind === 'turbo') {
        const bolt = new THREE.Mesh(sharedGeos.bolt, goldMat);
        const ring = new THREE.Mesh(sharedGeos.torusRing, laserMat);
        g.add(bolt, ring);
      } else if (col.kind === 'double') {
        const star = new THREE.Mesh(sharedGeos.star, new THREE.MeshStandardMaterial({
          color: '#34D399',
          emissive: '#059669',
          emissiveIntensity: 0.55,
          roughness: 0.2,
        }));
        g.add(star);
      } else {
        // magnet / lowg / slowmo
        const orbColor =
          col.kind === 'magnet' ? '#E879F9' : col.kind === 'lowg' ? '#5EEAD4' : '#60A5FA';
        const orb = new THREE.Mesh(
          sharedGeos.sphere,
          new THREE.MeshStandardMaterial({
            color: orbColor,
            emissive: orbColor,
            emissiveIntensity: 0.45,
            roughness: 0.2,
            metalness: 0.5,
          }),
        );
        const halo = new THREE.Mesh(sharedGeos.torusRing, steelBrightMat);
        halo.rotation.x = Math.PI * 0.35;
        g.add(orb, halo);
      }
      return g;
    };

    const syncMountSize = () => {
      const rect = mount.getBoundingClientRect();
      if (rect.width > 10 && rect.height > 10) {
        renderer.setSize(rect.width, rect.height, false);
        const aspect = rect.width / rect.height;
        camera.aspect = aspect;
        const baseFovRad = THREE.MathUtils.degToRad(46);
        const refAspect = 1.65;
        if (aspect < refAspect) {
          const wideFovRad =
            2 * Math.atan(Math.tan(baseFovRad / 2) * (refAspect / Math.max(0.55, aspect)));
          camera.fov = Math.min(76, THREE.MathUtils.radToDeg(wideFovRad));
        } else {
          camera.fov = 46;
        }
        camera.updateProjectionMatrix();

        fxViewport.width = rect.width;
        fxViewport.height = rect.height;
        const targetW = Math.round(rect.width * fxDpr);
        const targetH = Math.round(rect.height * fxDpr);
        if (fxCanvas.width !== targetW || fxCanvas.height !== targetH) {
          fxCanvas.width = targetW;
          fxCanvas.height = targetH;
        }
        renderer.render(scene, camera);
      }
    };
    syncMountSize();
    const resizeObs = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncMountSize) : null;
    if (resizeObs) resizeObs.observe(mount);
    window.addEventListener('resize', syncMountSize);
    window.addEventListener('orientationchange', syncMountSize);

    let rafId = 0;
    let timerId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let uiSyncAccum = 0;
    let cachedBiomeName = '';
    let cachedGamePart: GamePart = simRef.current.part;
    let cachedSkinId: DinoSkinId = skinRef.current.id;
    let cachedCreatureId: CreatureId | Part2CreatureId = creatureRef.current.id;

    // Pre-warm shaders on GPU devices
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const pickNextNeededLetter = (): string | null => {
      const s = simRef.current;
      if (!s.targetLetters || s.targetLetters.length === 0) return null;
      const missingIndices: number[] = [];
      s.collectedMask.forEach((done, idx) => {
        if (!done) missingIndices.push(idx);
      });
      if (missingIndices.length === 0) return null;
      const idx =
        Math.random() < 0.72
          ? missingIndices[0]
          : missingIndices[Math.floor(Math.random() * missingIndices.length)];
      return s.targetLetters[idx];
    };

    const isXOverPit = (xPos: number, padding = 12): boolean => {
      return simRef.current.pits.some(
        (pit) => xPos >= pit.x + padding && xPos <= pit.x + pit.width - padding,
      );
    };

    const spawnObstacleWave = (lvl: number, speed: number) => {
      const s = simRef.current;
      const spawnX = CANVAS_W + 50;
      const isPart2 = s.part === 'part2';
      const inPhaseTwo = lvl >= PHASE_TWO_START;
      const allowPit = isPart2 ? lvl >= 2 : inPhaseTwo;
      const pitChance = isPart2 ? Math.min(0.24, 0.14 + lvl * 0.0001) : 0.2;

      if (allowPit && Math.random() < pitChance) {
        const pitWidth = isPart2
          ? Math.min(118, 68 + Math.min(48, lvl * 0.04))
          : Math.min(116, 74 + ((lvl - PHASE_TWO_START) / 1000) * 42);
        s.pits.push({ uid: nextUid++, x: spawnX, width: pitWidth });

        if (Math.random() < 0.74) {
          s.skyPlatforms.push({
            uid: nextUid++,
            x: spawnX + pitWidth * 0.08,
            y: GROUND_Y - 98,
            baseY: GROUND_Y - 98,
            width: Math.max(88, pitWidth * 0.88),
            phase: Math.random() * Math.PI * 2,
          });
        }

        const pitLetter = pickNextNeededLetter();
        if (pitLetter && Math.random() < 0.65) {
          s.collectibles.push({
            uid: nextUid++,
            x: spawnX + pitWidth * 0.5,
            y: GROUND_Y - 144,
            radius: 17,
            kind: 'letter',
            letterChar: pitLetter,
            phase: 0,
            collected: false,
          });
        } else {
          s.collectibles.push({
            uid: nextUid++,
            x: spawnX + pitWidth * 0.5,
            y: GROUND_Y - 128,
            radius: 16,
            kind: 'ring',
            phase: 0,
            collected: false,
          });
        }

        const minPitRecoveryTime = Math.max(0.68, 0.92 - lvl * 0.00012);
        s.spawnTimer = pitWidth / speed + minPitRecoveryTime;
        return;
      }

      const roll = Math.random();
      let kind: ObstacleKind = isPart2 ? 'blood-monolith' : 'cactus-single';

      if (isPart2) {
        if (lvl <= 4) {
          kind = roll < 0.48 ? 'blood-monolith' : roll < 0.78 ? 'inferno-pendulum' : 'lava-geyser';
        } else if (lvl < 25) {
          if (roll < 0.22) kind = 'blood-monolith';
          else if (roll < 0.42) kind = 'inferno-pendulum';
          else if (roll < 0.60) kind = 'lava-geyser';
          else if (roll < 0.76) kind = 'crimson-mortar';
          else if (roll < 0.88) kind = 'duck-laser';
          else kind = 'meteor';
        } else if (lvl < 120) {
          if (roll < 0.16) kind = 'blood-monolith';
          else if (roll < 0.32) kind = 'inferno-pendulum';
          else if (roll < 0.48) kind = 'crimson-mortar';
          else if (roll < 0.62) kind = 'blood-vortex';
          else if (roll < 0.74) kind = 'lava-geyser';
          else if (roll < 0.84) kind = 'saw-riser';
          else if (roll < 0.92) kind = 'rolling-boulder';
          else kind = 'meteor';
        } else {
          if (roll < 0.14) kind = 'blood-monolith';
          else if (roll < 0.28) kind = 'inferno-pendulum';
          else if (roll < 0.42) kind = 'crimson-mortar';
          else if (roll < 0.56) kind = 'blood-vortex';
          else if (roll < 0.68) kind = 'plasma-totem';
          else if (roll < 0.78) kind = 'saw-riser';
          else if (roll < 0.86) kind = 'lava-geyser';
          else if (roll < 0.93) kind = 'duck-laser';
          else kind = 'meteor';
        }
      } else if (lvl === 1) {
        kind = roll < 0.58 ? 'cactus-single' : roll < 0.88 ? 'cactus-double' : 'duck-laser';
      } else if (lvl <= 5) {
        if (roll < 0.28) kind = 'cactus-single';
        else if (roll < 0.52) kind = 'cactus-double';
        else if (roll < 0.68) kind = 'cactus-triple';
        else if (roll < 0.82) kind = 'duck-laser';
        else if (roll < 0.92) kind = 'duck-ceiling';
        else kind = 'pterodactyl';
      } else if (lvl < 25) {
        if (roll < 0.13) kind = 'cactus-single';
        else if (roll < 0.24) kind = 'cactus-double';
        else if (roll < 0.34) kind = 'cactus-triple';
        else if (roll < 0.45) kind = 'tall-spire';
        else if (roll < 0.56) kind = 'duck-laser';
        else if (roll < 0.66) kind = 'duck-ceiling';
        else if (roll < 0.76) kind = 'pterodactyl';
        else if (roll < 0.84) kind = 'hover-drone';
        else if (lvl >= 12 && roll < 0.92) kind = 'lava-geyser';
        else if (roll < 0.96) kind = 'rolling-boulder';
        else kind = 'meteor';
      } else if (lvl < 120) {
        if (roll < 0.1) kind = 'cactus-double';
        else if (roll < 0.19) kind = 'cactus-triple';
        else if (roll < 0.28) kind = 'tall-spire';
        else if (roll < 0.37) kind = 'duck-laser';
        else if (roll < 0.46) kind = 'duck-ceiling';
        else if (roll < 0.56) kind = 'pendulum-axe';
        else if (roll < 0.66) kind = 'lava-geyser';
        else if (lvl >= 50 && roll < 0.77) kind = 'spike-roller';
        else if (roll < 0.85) kind = 'pterodactyl';
        else if (roll < 0.92) kind = 'hover-drone';
        else if (roll < 0.96) kind = 'rolling-boulder';
        else kind = 'meteor';
      } else if (lvl < PHASE_TWO_START) {
        if (roll < 0.08) kind = 'tall-spire';
        else if (roll < 0.16) kind = 'duck-laser';
        else if (roll < 0.24) kind = 'duck-ceiling';
        else if (roll < 0.34) kind = 'pendulum-axe';
        else if (roll < 0.44) kind = 'lava-geyser';
        else if (roll < 0.55) kind = 'spike-roller';
        else if (roll < 0.66) kind = 'saw-riser';
        else if (lvl >= 300 && roll < 0.77) kind = 'plasma-totem';
        else if (roll < 0.84) kind = 'pterodactyl';
        else if (roll < 0.91) kind = 'hover-drone';
        else if (roll < 0.96) kind = 'rolling-boulder';
        else kind = 'meteor';
      } else {
        if (roll < 0.1) kind = 'diamond-osc';
        else if (roll < 0.2) kind = 'block-patrol';
        else if (roll < 0.3) kind = 'orbit-pair';
        else if (roll < 0.4) kind = 'bounce-cube';
        else if (roll < 0.5) kind = 'saw-riser';
        else if (roll < 0.6) kind = 'plasma-totem';
        else if (roll < 0.69) kind = 'pendulum-axe';
        else if (roll < 0.78) kind = 'spike-roller';
        else if (roll < 0.86) kind = 'lava-geyser';
        else if (roll < 0.92) kind = 'duck-laser';
        else if (roll < 0.96) kind = 'rolling-boulder';
        else kind = 'meteor';
      }

      let width = 30;
      let height = 46;
      let y = GROUND_Y - height;
      let extraSpeed = 0;
      let vy = 0;

      if (kind === 'blood-monolith') {
        width = 36; height = 66; y = GROUND_Y - height;
      } else if (kind === 'inferno-pendulum') {
        width = 60; height = 175; y = GROUND_Y - 38 - height;
      } else if (kind === 'crimson-mortar') {
        width = 46; height = 46; y = GROUND_Y - height;
        extraSpeed = 72 + Math.min(130, lvl * 0.08);
      } else if (kind === 'blood-vortex') {
        width = 48; height = 52; y = GROUND_Y - 82;
        extraSpeed = 38 + Math.min(80, lvl * 0.04);
      } else if (kind === 'cactus-single') {
        width = 28; height = 46; y = GROUND_Y - height;
      } else if (kind === 'cactus-double') {
        width = 50; height = 48; y = GROUND_Y - height;
      } else if (kind === 'cactus-triple') {
        width = 70; height = 52; y = GROUND_Y - height;
      } else if (kind === 'tall-spire') {
        width = 34; height = 68; y = GROUND_Y - height;
      } else if (kind === 'duck-laser') {
        width = 52; height = 195; y = GROUND_Y - 38 - height;
      } else if (kind === 'duck-ceiling') {
        width = 64; height = 175; y = GROUND_Y - 39 - height;
      } else if (kind === 'pendulum-axe') {
        width = 58; height = 175; y = GROUND_Y - 38 - height;
      } else if (kind === 'lava-geyser') {
        width = 36; height = 54; y = GROUND_Y - height;
      } else if (kind === 'spike-roller') {
        width = 44; height = 44; y = GROUND_Y - height;
        extraSpeed = 65 + Math.min(120, lvl * 0.08);
      } else if (kind === 'saw-riser') {
        width = 46; height = 48; y = GROUND_Y - height;
      } else if (kind === 'plasma-totem') {
        width = 48; height = 56; y = GROUND_Y - 82;
        extraSpeed = 35 + Math.min(80, lvl * 0.04);
      } else if (kind === 'pterodactyl') {
        width = 54; height = 34;
        const lane = Math.random();
        if (lane < 0.36) y = GROUND_Y - 40;
        else if (lane < 0.78) y = GROUND_Y - 72;
        else y = GROUND_Y - 106;
        extraSpeed = 35 + Math.min(90, lvl * 0.08);
      } else if (kind === 'hover-drone') {
        width = 44; height = 30;
        y = Math.random() < 0.5 ? GROUND_Y - 68 : GROUND_Y - 42;
        extraSpeed = 20 + Math.min(70, lvl * 0.06);
      } else if (kind === 'rolling-boulder') {
        width = 40; height = 40; y = GROUND_Y - height;
        extraSpeed = 75 + Math.min(120, lvl * 0.08);
      } else if (kind === 'meteor') {
        width = 34; height = 34; y = 32;
        extraSpeed = 65 + Math.min(90, lvl * 0.06);
        vy = 215 + Math.min(110, lvl * 0.08);
      } else if (kind === 'diamond-osc') {
        width = 40; height = 40; y = GROUND_Y - 72; extraSpeed = 40;
      } else if (kind === 'block-patrol') {
        width = 44; height = 44; y = GROUND_Y - 44; extraSpeed = 0;
      } else if (kind === 'orbit-pair') {
        width = 58; height = 58; y = GROUND_Y - 78; extraSpeed = 25;
      } else if (kind === 'bounce-cube') {
        width = 38; height = 38; y = GROUND_Y - 38; extraSpeed = 30;
      }

      s.obstacles.push({
        uid: nextUid++,
        x: spawnX,
        y,
        baseY: y,
        width,
        height,
        kind,
        extraSpeed,
        vy,
        phase: Math.random() * Math.PI * 2,
        passed: false,
      });

      const isDuckTrap =
        kind === 'duck-laser' ||
        kind === 'duck-ceiling' ||
        kind === 'pendulum-axe' ||
        kind === 'inferno-pendulum';
      const cRoll = Math.random();
      const neededLetter = pickNextNeededLetter();

      if (isDuckTrap) {
        if (neededLetter && Math.random() < 0.58) {
          s.collectibles.push({
            uid: nextUid++, x: spawnX + width * 0.5, y: GROUND_Y - 19, radius: 15,
            kind: 'letter', letterChar: neededLetter, phase: Math.random() * Math.PI * 2, collected: false,
          });
        } else {
          s.collectibles.push({
            uid: nextUid++, x: spawnX + width * 0.5, y: GROUND_Y - 18, radius: 12,
            kind: 'gem', phase: Math.random() * Math.PI * 2, collected: false,
          });
        }
      } else if (neededLetter && cRoll < 0.48) {
        const jumpArcY =
          kind === 'tall-spire' || kind === 'bounce-cube' || kind === 'diamond-osc'
            ? Math.max(78, y - 54)
            : kind === 'pterodactyl' || kind === 'hover-drone'
              ? Math.max(88, y - 46)
              : GROUND_Y - 120 - Math.random() * 24;
        s.collectibles.push({
          uid: nextUid++, x: spawnX + width * 0.5, y: jumpArcY, radius: 17,
          kind: 'letter', letterChar: neededLetter, phase: Math.random() * Math.PI * 2, collected: false,
        });
      } else if (cRoll < (inPhaseTwo ? 0.58 : 0.54) && lvl >= 2 && s.shieldTimer <= 0) {
        s.collectibles.push({
          uid: nextUid++, x: spawnX + width + 95, y: GROUND_Y - 104, radius: 13,
          kind: 'shield', phase: 0, collected: false,
        });
      } else if (cRoll < (inPhaseTwo ? 0.65 : 0.59) && s.lives < 3 && lvl >= 2) {
        s.collectibles.push({
          uid: nextUid++, x: spawnX + width + 92, y: GROUND_Y - 106, radius: 13,
          kind: 'heart', phase: 0.4, collected: false,
        });
      } else if (cRoll < 0.69 && lvl >= 3) {
        s.collectibles.push({
          uid: nextUid++, x: spawnX + width + 95, y: GROUND_Y - 22, radius: 15,
          kind: 'chest', phase: 0.2, collected: false,
        });
      } else if (cRoll < 0.70 && s.magnetTimer <= 0) {
        s.collectibles.push({
          uid: nextUid++, x: spawnX + width + 90, y: GROUND_Y - 114, radius: 13,
          kind: 'magnet', phase: 0.7, collected: false,
        });
      } else if (cRoll < 0.75 && s.turboTimer <= 0 && lvl >= 2) {
        s.collectibles.push({
          uid: nextUid++, x: spawnX + width + 90, y: GROUND_Y - 122, radius: 13,
          kind: 'turbo', phase: 1.4, collected: false,
        });
      } else if (cRoll < 0.80 && s.doubleTimer <= 0) {
        s.collectibles.push({
          uid: nextUid++, x: spawnX + width + 90, y: GROUND_Y - 108, radius: 13,
          kind: 'double', phase: 2.1, collected: false,
        });
      } else if (cRoll < 0.84 && s.lowGTimer <= 0 && lvl >= 6) {
        s.collectibles.push({
          uid: nextUid++, x: spawnX + width + 90, y: GROUND_Y - 118, radius: 13,
          kind: 'lowg', phase: 2.8, collected: false,
        });
      } else if (cRoll < 0.88 && s.slowMoTimer <= 0 && lvl >= 8) {
        s.collectibles.push({
          uid: nextUid++, x: spawnX + width + 90, y: GROUND_Y - 112, radius: 13,
          kind: 'slowmo', phase: 3.4, collected: false,
        });
      } else if (cRoll < 0.94) {
        const arcY = kind === 'pterodactyl' && y < GROUND_Y - 60 ? GROUND_Y - 24 : y - 46;
        s.collectibles.push({
          uid: nextUid++, x: spawnX + width * 0.5, y: Math.max(70, arcY), radius: 14,
          kind: cRoll < 0.905 ? 'gem' : 'ring', phase: Math.random() * Math.PI * 2, collected: false,
        });
      }

      const minTimeGap = Math.max(0.64, 0.94 - Math.min(0.28, lvl * 0.00018));
      const maxTimeGap = minTimeGap + 0.44;
      s.spawnTimer = minTimeGap + Math.random() * (maxTimeGap - minTimeGap);
    };

    const spawnBossForMilestone = (milestone: number) => {
      const s = simRef.current;
      const newBoss = createBossForMilestone(milestone, s.part);
      s.boss = newBoss;
      s.obstacles = [];
      s.pits = [];
      s.playerShots = [];
      s.bossAttacks = [];
      s.bossAutoFireTimer = 0.25;
      s.bossOrbSpawnTimer = 2.2;
      s.levelFlashTimer = 3.2;
      s.levelFlashText = isEn
        ? `BOSS FIGHT LV.${milestone}: ${newBoss.nameEn}!`
        : `تحذير! زعيم المستوى ${milestone}: ${newBoss.nameAr}!`;
      s.shakeTimer = 0.3;
      soundRef.current.playBossRoar();
      spawnParticles(CANVAS_W - 140, GROUND_Y - 120, '#F43F5E', 24, 300);
      setBossHud({
        milestone: newBoss.milestone,
        tier: newBoss.tier,
        nameAr: newBoss.nameAr,
        nameEn: newBoss.nameEn,
        hp: newBoss.hp,
        maxHp: newBoss.maxHp,
        shielded: newBoss.shieldTimer > 0,
        enraged: newBoss.enraged,
      });
    };

    const tick = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const s = simRef.current;
      s.animTime += dt;

      // --- UPDATE SIMULATION ---
      if (s.state === 'PLAYING') {
        if (s.shakeTimer > 0) s.shakeTimer = Math.max(0, s.shakeTimer - dt);
        if (s.shieldTimer > 0) s.shieldTimer = Math.max(0, s.shieldTimer - dt);
        if (s.shockwaveTimer > 0) s.shockwaveTimer = Math.max(0, s.shockwaveTimer - dt);
        if (s.roarAnimTimer > 0) s.roarAnimTimer = Math.max(0, s.roarAnimTimer - dt);
        if (s.magnetTimer > 0) s.magnetTimer = Math.max(0, s.magnetTimer - dt);
        if (s.turboTimer > 0) s.turboTimer = Math.max(0, s.turboTimer - dt);
        if (s.doubleTimer > 0) s.doubleTimer = Math.max(0, s.doubleTimer - dt);
        if (s.lowGTimer > 0) s.lowGTimer = Math.max(0, s.lowGTimer - dt);
        if (s.slowMoTimer > 0) s.slowMoTimer = Math.max(0, s.slowMoTimer - dt);
        if (s.manualFireCooldown > 0) s.manualFireCooldown = Math.max(0, s.manualFireCooldown - dt);
        if (s.abilityCharge < 100) {
          s.abilityCharge = Math.min(100, s.abilityCharge + (100 / creatureRef.current.cooldownSec) * dt);
        }
        if (s.comboTimer > 0) {
          s.comboTimer = Math.max(0, s.comboTimer - dt);
          if (s.comboTimer === 0) s.combo = 0;
        }

        if (s.bossWarmupTimer > 0 && !s.boss) {
          s.bossWarmupTimer = Math.max(0, s.bossWarmupTimer - dt);
          if (s.bossWarmupTimer === 0) {
            spawnBossForMilestone(s.nextBossMilestone);
          }
        }

        const scoreMult = s.doubleTimer > 0 ? 2 : 1;
        const slowFactor = s.slowMoTimer > 0 ? 0.62 : 1;

        const prevLevel = s.level;
        const milestoneCeiling =
          s.nextBossMilestone < MAX_LEVEL
            ? getScoreRequiredForLevel(s.nextBossMilestone + 1) - 2
            : getScoreRequiredForLevel(MAX_LEVEL) + 500;
        if (s.boss) {
          // Hold level progression while fighting a Boss — must defeat Boss to continue!
          s.score = Math.min(s.score + dt * 18 * scoreMult, milestoneCeiling);
        } else {
          s.score += dt * (46 + s.level * 0.42) * scoreMult;
          if (s.nextBossMilestone <= MAX_LEVEL) {
            const nextLevel = getLevelFromScore(s.score);
            if (nextLevel >= s.nextBossMilestone && s.bossWarmupTimer <= 0) {
              s.level = s.nextBossMilestone;
              spawnBossForMilestone(s.nextBossMilestone);
            } else if (nextLevel > prevLevel) {
              s.level = nextLevel;
              const rosterToCheck = s.part === 'part2' ? PART2_CREATURE_ROSTER : CREATURE_ROSTER;
              const unlockedCreature = rosterToCheck.find(
                (c) => c.unlockLevel > 1 && prevLevel < c.unlockLevel && nextLevel >= c.unlockLevel,
              );
              if (unlockedCreature) {
                persistProgress(s.score, nextLevel);
                s.levelFlashTimer = 3.4;
                s.levelFlashText = isEn
                  ? `NEW BEAST UNLOCKED: ${unlockedCreature.nameEn}!`
                  : `كائن جديد مفتوح: ${unlockedCreature.nameAr}!`;
                soundRef.current.playWordComplete();
                spawnParticles(DINO_X + 24, s.dinoY + 20, unlockedCreature.accentColor, 26, 320);
              } else if (prevLevel < 1000 && nextLevel >= 1000) {
                s.shieldTimer = Math.max(s.shieldTimer, 12.0);
                setShieldTime(Math.ceil(s.shieldTimer));
                s.lives = Math.min(3, s.lives + 1);
                setLives(s.lives);
                s.levelFlashTimer = 3.0;
                s.levelFlashText = isEn
                  ? 'LEVEL 1,000 CHECKPOINT: +1 HEART & 12s SHIELD!'
                  : 'نقطة عبور 1,000: +قلب ودرع حماية 12ث!';
                soundRef.current.playWordComplete();
                spawnParticles(DINO_X + 24, s.dinoY + 20, '#34D399', 24, 300);
              } else if (prevLevel < PHASE_TWO_START && nextLevel >= PHASE_TWO_START) {
                s.levelFlashTimer = 3.2;
                s.levelFlashText = isEn
                  ? 'STAGE 2: PITS & 3D MOVING SHAPES -> CUP AT 2000!'
                  : 'المرحلة 2: حفر وأشكال 3D متحركة نحو الكأس (2000)!';
                soundRef.current.playWordComplete();
                spawnParticles(DINO_X + 24, s.dinoY + 20, '#E879F9', 24, 320);
              } else if (
                (prevLevel < 12 && nextLevel >= 12) ||
                (prevLevel < 25 && nextLevel >= 25) ||
                (prevLevel < 50 && nextLevel >= 50) ||
                (prevLevel < 120 && nextLevel >= 120)
              ) {
                const trapLabel =
                  nextLevel >= 120
                    ? (isEn ? 'NEW TRAP: POP-UP LASER SAW!' : 'فخ جديد: المنشار القاطع الصاعد!')
                    : nextLevel >= 50
                      ? (isEn ? 'NEW TRAP: ARMORED SPIKE ROLLER!' : 'فخ جديد: أسطوانة الأشواك الدوارة!')
                      : nextLevel >= 25
                        ? (isEn ? 'NEW TRAP: PENDULUM GUILLOTINE!' : 'فخ جديد: فأس البندول الفولاذي!')
                        : (isEn ? 'NEW TRAP: VOLCANIC LAVA GEYSER!' : 'فخ جديد: نافورة الحمم البركانية!');
                s.levelFlashTimer = 2.8;
                s.levelFlashText = trapLabel;
                soundRef.current.playLevelUp();
                spawnParticles(DINO_X + 24, s.dinoY + 20, '#F97316', 20, 280);
              } else {
                s.levelFlashTimer = 2.0;
                s.levelFlashText = isEn ? `LEVEL ${nextLevel}!` : `المستوى ${nextLevel}!`;
                soundRef.current.playLevelUp();
                spawnParticles(DINO_X + 24, s.dinoY + 20, '#FDE047', 16, 260);
              }

              if (nextLevel >= MAX_LEVEL - 1 && s.cupX === null) {
                s.cupX = CANVAS_W - 70;
              }
            }
          } else {
            const nextLevel = getLevelFromScore(s.score);
            if (nextLevel >= MAX_LEVEL) {
              s.state = 'VICTORY';
              setGameState('VICTORY');
              setScore(Math.floor(s.score));
              setLevel(MAX_LEVEL);
              soundRef.current.playWordComplete();
              persistProgress(s.score, MAX_LEVEL);
            }
          }
        }

        const speedFactor = s.turboTimer > 0 ? 1.32 : 1;
        s.speed = getLevelSpeed(s.level) * speedFactor * slowFactor;
        s.groundOffset = (s.groundOffset + s.speed * dt) % 48;

        if (s.levelFlashTimer > 0) s.levelFlashTimer = Math.max(0, s.levelFlashTimer - dt);
        if (s.invulnTimer > 0) s.invulnTimer = Math.max(0, s.invulnTimer - dt);
        if (s.jumpBufferTimer > 0) s.jumpBufferTimer = Math.max(0, s.jumpBufferTimer - dt);
        if (s.isGrounded) {
          s.coyoteTimer = 0.095;
          s.jumpsRemaining = 2;
        } else {
          s.coyoteTimer = Math.max(0, s.coyoteTimer - dt);
        }

        if (s.jumpBufferTimer > 0) {
          const jumpVel = s.lowGTimer > 0 ? -740 : -685;
          if (s.coyoteTimer > 0) {
            s.dinoVy = jumpVel;
            s.isGrounded = false;
            s.isDucking = false;
            s.coyoteTimer = 0;
            s.jumpsRemaining = 1;
            s.jumpBufferTimer = 0;
            soundRef.current.playJump(false);
            spawnParticles(DINO_X + 20, GROUND_Y, '#FDBA74', 7, 110);
          } else if (s.jumpsRemaining > 0) {
            s.dinoVy = jumpVel * 0.91;
            s.jumpsRemaining = 0;
            s.isDucking = false;
            s.jumpBufferTimer = 0;
            soundRef.current.playJump(true);
            spawnParticles(DINO_X + 22, s.dinoY + STAND_H, '#38BDF8', 11, 160);
          }
        }

        if (s.isDucking && s.isGrounded && Math.random() < 0.3) {
          spawnParticles(DINO_X + 8, GROUND_Y - 2, '#FDE047', 1, 90);
        }

        s.pits.forEach((pit) => { pit.x -= s.speed * dt; });
        s.pits = s.pits.filter((p) => p.x + p.width > -60);

        s.skyPlatforms.forEach((plat) => {
          plat.x -= s.speed * dt;
          plat.y = plat.baseY + Math.sin(s.animTime * 2.5 + plat.phase) * 8;
        });
        s.skyPlatforms = s.skyPlatforms.filter((pl) => pl.x + pl.width > -60);

        const prevFeetY = s.dinoY + STAND_H;
        const gravity = s.lowGTimer > 0 ? 1280 : 1920;
        s.dinoVy += gravity * dt;
        s.dinoY += s.dinoVy * dt;

        let landedOnSurface = false;
        const dinoCenterX = DINO_X + STAND_W * 0.5;
        if (s.dinoVy >= 0) {
          for (const plat of s.skyPlatforms) {
            const withinX = dinoCenterX >= plat.x - 10 && dinoCenterX <= plat.x + plat.width + 10;
            if (withinX && prevFeetY <= plat.y + 12 && s.dinoY + STAND_H >= plat.y) {
              s.dinoY = plat.y - STAND_H;
              s.dinoVy = 0;
              s.isGrounded = true;
              landedOnSurface = true;
              break;
            }
          }
        }

        if (!landedOnSurface) {
          const overPit = isXOverPit(dinoCenterX, 11);
          const maxY = GROUND_Y - STAND_H;
          if (!overPit && s.dinoY >= maxY && prevFeetY <= GROUND_Y + 14) {
            s.dinoY = maxY;
            s.dinoVy = 0;
            s.isGrounded = true;
          } else {
            s.isGrounded = false;
            if (s.dinoY > GROUND_Y + 26) {
              if (s.shieldTimer > 0 || s.turboTimer > 0 || s.lives > 1) {
                s.dinoY = GROUND_Y - STAND_H - 18;
                s.dinoVy = -810;
                if (s.shieldTimer > 0) {
                  s.shieldTimer = 0;
                  setShieldTime(0);
                } else if (s.lives > 1) {
                  s.lives -= 1;
                  setLives(s.lives);
                }
                s.invulnTimer = 1.4;
                s.shakeTimer = 0.2;
                soundRef.current.playHit(true);
                spawnParticles(dinoCenterX, GROUND_Y, '#38BDF8', 20, 260);
                addFloatingText(dinoCenterX, GROUND_Y - 30, isEn ? 'SAVED!' : 'إنقاذ!', '#38BDF8');
              } else if (s.dinoY > CANVAS_H + 10) {
                s.state = 'GAME_OVER';
                s.shakeTimer = 0.35;
                soundRef.current.playHit(false);
                setScore(Math.floor(s.score));
                setLevel(s.level);
                setCanFreeRevive(!s.reviveUsed && s.level >= 20);
                setCombo(0);
                setGameState('GAME_OVER');
                persistProgress(s.score, s.level);
              }
            }
          }
        }

        if (!s.boss) {
          s.spawnTimer -= dt;
          if (s.spawnTimer <= 0 && s.state === 'PLAYING') {
            spawnObstacleWave(s.level, s.speed);
          }

          s.springTimer -= dt;
          if (s.springTimer <= 0 && s.state === 'PLAYING') {
            s.springTimer = 7.2 + Math.random() * 5.2;
            const padX = CANVAS_W + 190;
            if (!isXOverPit(padX + 18, -20)) {
              s.springPads.push({
                uid: nextUid++,
                x: padX,
                y: GROUND_Y - 14,
                width: 38,
                height: 14,
                compressedTimer: 0,
              });
              const highLetter = pickNextNeededLetter();
              if (highLetter) {
                s.collectibles.push({
                  uid: nextUid++, x: padX + 145, y: 95, radius: 17,
                  kind: 'letter', letterChar: highLetter, phase: 0, collected: false,
                });
              }
              for (let i = 0; i < 2; i++) {
                s.collectibles.push({
                  uid: nextUid++, x: padX + 100 + i * 75, y: i === 0 ? 128 : 102, radius: 13,
                  kind: i === 1 ? 'ring' : 'gem', phase: i * 0.8, collected: false,
                });
              }
            }
          }
        }

        const dw = s.isDucking && s.isGrounded ? DUCK_W : STAND_W;
        const dh = s.isDucking && s.isGrounded ? DUCK_H : STAND_H;
        const dx = DINO_X;
        const dy = s.isDucking && s.isGrounded ? s.dinoY + (STAND_H - DUCK_H) : s.dinoY;
        const hitX = dx + 9;
        const hitY = dy + 7;
        const hitW = dw - 18;
        const hitH = dh - 14;
        const hitCenterX = dx + dw * 0.5;
        const hitCenterY = dy + dh * 0.5;

        if (s.cupX !== null) {
          s.cupX -= s.speed * 0.4 * dt;
        }

        s.springPads.forEach((pad) => {
          pad.x -= s.speed * dt;
          if (pad.compressedTimer > 0) pad.compressedTimer = Math.max(0, pad.compressedTimer - dt);
          const overlapPad =
            hitX + hitW > pad.x &&
            hitX < pad.x + pad.width &&
            dy + dh >= pad.y - 4 &&
            dy + dh <= GROUND_Y + 6 &&
            s.dinoVy >= -40;
          if (overlapPad && pad.compressedTimer === 0) {
            pad.compressedTimer = 0.45;
            s.dinoVy = -895;
            s.isGrounded = false;
            s.isDucking = false;
            s.jumpsRemaining = 1;
            soundRef.current.playJump(false, true);
            spawnParticles(pad.x + pad.width / 2, pad.y, '#34D399', 14, 200);
            addFloatingText(dx + 20, dy - 10, isEn ? 'BOING!' : 'قفزة فائقة!', '#34D399');
          }
        });
        s.springPads = s.springPads.filter((p) => p.x + p.width > -40);

        s.collectibles.forEach((col) => {
          col.x -= s.speed * dt;
          col.phase += dt * 4;

          if (s.magnetTimer > 0 && !col.collected && (col.kind === 'gem' || col.kind === 'ring' || col.kind === 'letter')) {
            const ddx = hitCenterX - col.x;
            const ddy = hitCenterY - col.y;
            const dist = Math.hypot(ddx, ddy);
            if (dist < 275 && dist > 1) {
              const pull = 560 * dt;
              col.x += (ddx / dist) * pull;
              col.y += (ddy / dist) * pull;
            }
          }

          if (!col.collected) {
            const cx = col.x;
            const cy = col.y + Math.sin(col.phase) * 4;
            const closestX = Math.max(hitX, Math.min(cx, hitX + hitW));
            const closestY = Math.max(hitY, Math.min(cy, hitY + hitH));
            const distSq = (cx - closestX) ** 2 + (cy - closestY) ** 2;
            if (distSq <= (col.radius + 5) ** 2) {
              col.collected = true;
              s.combo += 1;
              s.comboTimer = 3.4;

              if (col.kind === 'gem') {
                const pts = (75 + Math.min(s.combo, 8) * 10) * scoreMult;
                s.score += pts;
                s.abilityCharge = Math.min(100, s.abilityCharge + 4);
                soundRef.current.playChime();
                spawnParticles(cx, cy, '#38BDF8', 8, 150);
                addFloatingText(cx, cy - 10, `+${pts}`, '#67E8F9');
              } else if (col.kind === 'ring') {
                const pts = 140 * scoreMult;
                s.score += pts;
                s.abilityCharge = Math.min(100, s.abilityCharge + 7);
                if (!s.isGrounded && s.dinoVy > -260) {
                  s.dinoVy = -320;
                  s.jumpsRemaining = Math.max(s.jumpsRemaining, 1);
                }
                soundRef.current.playPowerUp();
                spawnParticles(cx, cy, '#FDE047', 12, 180);
                addFloatingText(cx, cy - 12, isEn ? `BOOST +${pts}` : `طاقة +${pts}`, '#FDE047');
              } else if (col.kind === 'chest') {
                const pts = 240 * scoreMult;
                s.score += pts;
                soundRef.current.playWordComplete();
                spawnParticles(cx, cy, '#FACC15', 18, 220);
                if (s.shieldTimer <= 0) {
                  s.shieldTimer = 10.0;
                  setShieldTime(10);
                  addFloatingText(cx, cy - 14, isEn ? `CHEST +10s SHIELD!` : `كنز + درع 10ث!`, '#FACC15');
                } else if (s.lives < 3) {
                  s.lives += 1;
                  setLives(s.lives);
                  addFloatingText(cx, cy - 14, isEn ? `CHEST +1 HEART!` : `كنز + قلب إضافي!`, '#FB7185');
                } else {
                  s.score += 180 * scoreMult;
                  addFloatingText(cx, cy - 14, isEn ? `SUPER CHEST +${pts + 180}!` : `كنز عظيم!`, '#FDE047');
                }
              } else if (col.kind === 'heart') {
                s.lives = Math.min(3, s.lives + 1);
                setLives(s.lives);
                soundRef.current.playPowerUp();
                spawnParticles(cx, cy, '#F43F5E', 14, 180);
                addFloatingText(cx, cy - 12, isEn ? '+1 HEART!' : 'قلب إضافي!', '#FB7185');
              } else if (col.kind === 'shield') {
                s.shieldTimer = 10.0;
                setShieldTime(10);
                soundRef.current.playPowerUp();
                spawnParticles(cx, cy, '#38BDF8', 14, 170);
                addFloatingText(cx, cy - 12, isEn ? 'SHIELD 10s!' : 'درع حماية 10ث!', '#38BDF8');
              } else if (col.kind === 'magnet') {
                s.magnetTimer = 8.5;
                soundRef.current.playPowerUp();
                spawnParticles(cx, cy, '#E879F9', 14, 180);
                addFloatingText(cx, cy - 12, isEn ? 'MAGNET!' : 'مغناطيس!', '#E879F9');
              } else if (col.kind === 'turbo') {
                s.turboTimer = 4.6;
                soundRef.current.playPowerUp();
                spawnParticles(cx, cy, '#F97316', 16, 200);
                addFloatingText(cx, cy - 12, isEn ? 'TURBO DASH!' : 'انطلاقة خارقة!', '#FDBA74');
              } else if (col.kind === 'double') {
                s.doubleTimer = 10.0;
                soundRef.current.playPowerUp();
                spawnParticles(cx, cy, '#34D399', 14, 180);
                addFloatingText(cx, cy - 12, '2x SCORE!', '#6EE7B7');
              } else if (col.kind === 'lowg') {
                s.lowGTimer = 6.5;
                soundRef.current.playPowerUp();
                spawnParticles(cx, cy, '#A7F3D0', 14, 180);
                addFloatingText(cx, cy - 12, isEn ? 'LOW GRAVITY!' : 'قفز فضائي!', '#A7F3D0');
              } else if (col.kind === 'slowmo') {
                s.slowMoTimer = 5.0;
                soundRef.current.playPowerUp();
                spawnParticles(cx, cy, '#7DD3FC', 14, 180);
                addFloatingText(cx, cy - 12, isEn ? 'TIME SLOW!' : 'إبطاء الزمن!', '#7DD3FC');
              } else if (col.kind === 'boss-orb') {
                soundRef.current.playLaser(true);
                spawnParticles(cx, cy, '#FACC15', 16, 210);
                if (s.boss) {
                  const targetY = s.boss.y + 42;
                  const flightTime = Math.max(0.25, (s.boss.x - DINO_X - 40) / 860);
                  s.playerShots.push({
                    uid: nextUid++,
                    x: DINO_X + 50,
                    y: hitCenterY,
                    vx: 860,
                    vy: (targetY - hitCenterY) / flightTime,
                    damage: 10,
                    isSuper: true,
                  });
                  addFloatingText(cx, cy - 12, isEn ? 'SUPER BLAST!' : 'ضربة خارقة!', '#FACC15');
                } else {
                  s.score += 180 * scoreMult;
                  addFloatingText(cx, cy - 12, `+${180 * scoreMult}`, '#FACC15');
                }
              } else if (col.kind === 'letter' && col.letterChar) {
                const matchIdx = s.collectedMask.findIndex(
                  (filled, idx) => !filled && s.targetLetters[idx] === col.letterChar,
                );
                const pts = 75 * scoreMult;
                s.score += pts;
                spawnParticles(cx, cy, '#22D3EE', 14, 190);
                addFloatingText(cx, cy - 12, `${col.letterChar} +${pts}`, '#67E8F9');

                if (matchIdx !== -1) {
                  const updatedMask = [...s.collectedMask];
                  updatedMask[matchIdx] = true;
                  s.collectedMask = updatedMask;
                  setCollectedMask(updatedMask);
                  soundRef.current.playLetter(updatedMask.filter(Boolean).length);

                  if (updatedMask.every(Boolean)) {
                    const completedMission =
                      missionsRef.current[s.missionIdx % missionsRef.current.length];
                    if (completedMission) unlockProductById(completedMission.productId);
                    s.score += 400 * scoreMult;
                    if (s.shieldTimer < 10.0) {
                      s.shieldTimer = 10.0;
                      setShieldTime(10);
                    }
                    s.levelFlashTimer = 2.4;
                    s.levelFlashText = isEn ? 'PRODUCT UNLOCKED!' : 'تم فتح المنتج بالأسفل!';
                    soundRef.current.playWordComplete();
                    spawnParticles(DINO_X + 35, s.dinoY + 15, '#FACC15', 22, 260);
                    addFloatingText(
                      DINO_X + 35,
                      s.dinoY - 24,
                      isEn ? '+400 UNLOCK!' : 'اكتمل المنتج +400!',
                      '#FDE047',
                    );
                    const nextIdx = (s.missionIdx + 1) % missionsRef.current.length;
                    s.missionIdx = nextIdx;
                    setMissionIdx(nextIdx);
                  }
                } else {
                  soundRef.current.playLetter(0);
                }
              }
            }
          }
        });
        s.collectibles = s.collectibles.filter((c) => !c.collected && c.x > -40);

        for (const obs of s.obstacles) {
          let patrolBoost = 0;
          if (obs.kind === 'block-patrol') {
            patrolBoost = Math.sin(s.animTime * 3.8 + obs.phase) * 95;
          }
          obs.x -= (s.speed + obs.extraSpeed + patrolBoost) * dt;

          if (obs.kind === 'hover-drone') {
            obs.y = obs.baseY + Math.sin(s.animTime * 3.6 + obs.phase) * 16;
          } else if (obs.kind === 'meteor') {
            obs.y = Math.min(GROUND_Y - obs.height, obs.y + obs.vy * dt);
          } else if (obs.kind === 'diamond-osc') {
            obs.y = obs.baseY + Math.sin(s.animTime * 3.6 + obs.phase) * 38;
          } else if (obs.kind === 'orbit-pair') {
            obs.y = obs.baseY + Math.cos(s.animTime * 2.8 + obs.phase) * 22;
          } else if (obs.kind === 'bounce-cube') {
            const bounce = Math.abs(Math.sin(s.animTime * 3.2 + obs.phase)) * 72;
            obs.y = GROUND_Y - obs.height - bounce;
          } else if (obs.kind === 'lava-geyser') {
            const surge = 0.45 + Math.max(0, Math.sin(s.animTime * 4.2 + obs.phase)) * 0.72;
            obs.height = Math.round(56 * surge);
            obs.y = GROUND_Y - obs.height;
          } else if (obs.kind === 'saw-riser') {
            const rise = 26 + Math.abs(Math.sin(s.animTime * 3.3 + obs.phase)) * 34;
            obs.height = Math.round(rise);
            obs.y = GROUND_Y - obs.height;
          } else if (obs.kind === 'plasma-totem' || obs.kind === 'blood-vortex') {
            obs.y = obs.baseY + Math.sin(s.animTime * 4.5 + obs.phase) * 28;
          }

          if (!obs.passed && obs.x + obs.width < dx) {
            obs.passed = true;
            if ((obs.kind === 'duck-laser' || obs.kind === 'duck-ceiling' || obs.kind === 'pendulum-axe' || obs.kind === 'inferno-pendulum') && s.isDucking) {
              const bonusPts = 55 * scoreMult;
              s.score += bonusPts;
              soundRef.current.playChime();
              addFloatingText(dx + 30, dy - 16, isEn ? `SLIDE +${bonusPts}!` : `انبطاح ذكي +${bonusPts}!`, '#67E8F9');
            } else {
              s.score += 14 * scoreMult;
            }
          }

          if (s.invulnTimer <= 0 && s.state === 'PLAYING') {
            const ox = obs.x + 6;
            const oy = obs.y + 6;
            const ow = obs.width - 12;
            const oh = obs.height - 10;
            const overlap =
              hitX < ox + ow &&
              hitX + hitW > ox &&
              hitY < oy + oh &&
              hitY + hitH > oy;

            if (overlap) {
              if (s.turboTimer > 0) {
                obs.x = -200;
                s.score += 45 * scoreMult;
                s.shakeTimer = 0.14;
                soundRef.current.playHit(true);
                spawnParticles(dx + dw * 0.5, dy + dh * 0.5, '#FACC15', 16, 240);
                addFloatingText(dx + 30, dy - 12, `SMASH +${45 * scoreMult}`, '#FDBA74');
              } else if (s.shieldTimer > 0) {
                s.shieldTimer = 0;
                s.invulnTimer = 1.25;
                s.shakeTimer = 0.22;
                setShieldTime(0);
                obs.x = -200;
                soundRef.current.playHit(true);
                spawnParticles(dx + dw * 0.5, dy + dh * 0.5, '#38BDF8', 18, 250);
              } else if (s.lives > 1) {
                s.lives -= 1;
                setLives(s.lives);
                s.invulnTimer = 1.4;
                s.shakeTimer = 0.24;
                obs.x = -200;
                soundRef.current.playHit(true);
                spawnParticles(dx + dw * 0.5, dy + dh * 0.5, '#F43F5E', 18, 250);
                addFloatingText(dx + 30, dy - 12, isEn ? 'HEART SAVED!' : 'أنقذك القلب!', '#FDA4AF');
              } else {
                s.state = 'GAME_OVER';
                s.shakeTimer = 0.35;
                soundRef.current.playHit(false);
                spawnParticles(dx + dw * 0.5, dy + dh * 0.5, '#EF4444', 20, 260);
                setScore(Math.floor(s.score));
                setLevel(s.level);
                setCanFreeRevive(!s.reviveUsed && s.level >= 20);
                setCombo(0);
                setGameState('GAME_OVER');
                persistProgress(s.score, s.level);
                break;
              }
            }
          }
        }
        s.obstacles = s.obstacles.filter((o) => o.x + o.width > -80);

        // --- BOSS DUEL SIMULATION & ESCALATING ABILITIES ---
        if (s.boss && s.state === 'PLAYING') {
          const b = s.boss;
          const anchorX = CANVAS_W - 145;
          b.phase += dt * (2.2 + b.tier * 0.14);
          if (b.x > anchorX + 2) {
            b.x = Math.max(anchorX, b.x - 240 * dt);
          } else {
            b.x = anchorX - Math.abs(Math.sin(b.phase * 0.65)) * (b.enraged ? 34 : 12);
          }
          b.y = b.baseY + Math.sin(b.phase) * (24 + Math.min(28, b.tier * 2));
          if (b.hitFlashTimer > 0) b.hitFlashTimer = Math.max(0, b.hitFlashTimer - dt);

          if (!b.enraged && b.hp <= b.maxHp * 0.45) {
            b.enraged = true;
            soundRef.current.playBossRoar();
            s.shakeTimer = 0.25;
            s.abilityCharge = Math.min(100, s.abilityCharge + 20);
            s.collectibles.push({
              uid: nextUid++,
              x: CANVAS_W + 40,
              y: GROUND_Y - 102,
              radius: 17,
              kind: 'boss-orb',
              phase: 0,
              collected: false,
            });
            spawnParticles(b.x, b.y + 42, '#F43F5E', 18, 250);
            addFloatingText(b.x, b.y - 28, isEn ? 'PHASE 2: BOSS ENRAGED!' : 'المرحلة 2: غضب الوحش!', '#F43F5E');
          }

          if (b.shieldTimer > 0) {
            b.shieldTimer = Math.max(0, b.shieldTimer - dt);
          } else if (b.tier >= 2) {
            b.shieldCooldown -= dt;
            if (b.shieldCooldown <= 0) {
              b.shieldTimer = 2.6 + Math.min(1.6, b.tier * 0.12);
              b.shieldCooldown = Math.max(5.5, 9.2 - b.tier * 0.2);
              soundRef.current.playPowerUp();
              addFloatingText(b.x, b.y - 26, isEn ? 'BOSS SHIELD!' : 'درع الوحش!', '#38BDF8');
            }
          }

          // Spawn Super Boss-Orb collectibles for player to blast Boss
          s.bossOrbSpawnTimer -= dt;
          if (s.bossOrbSpawnTimer <= 0) {
            s.bossOrbSpawnTimer = 2.2 + Math.random() * 1.3;
            const highOrb = Math.random() < 0.65;
            s.collectibles.push({
              uid: nextUid++,
              x: CANVAS_W + 40,
              y: highOrb ? GROUND_Y - 106 : GROUND_Y - 24,
              radius: 17,
              kind: 'boss-orb',
              phase: 0,
              collected: false,
            });
            if (s.lives < 2 && Math.random() < 0.28) {
              s.collectibles.push({
                uid: nextUid++,
                x: CANVAS_W + 130,
                y: GROUND_Y - 96,
                radius: 13,
                kind: 'heart',
                phase: 0.4,
                collected: false,
              });
            }
          }

          // Auto-fire Dino Cyber Plasma Cannon toward Boss
          s.bossAutoFireTimer -= dt;
          if (s.bossAutoFireTimer <= 0 && b.x <= CANVAS_W - 80) {
            s.bossAutoFireTimer = s.turboTimer > 0 ? 0.34 : 0.56;
            const aimY = b.y + 42;
            const shotStartY = s.isDucking && s.isGrounded ? s.dinoY + STAND_H - 18 : s.dinoY + 20;
            const flightTime = Math.max(0.25, (b.x - DINO_X - 48) / 760);
            s.playerShots.push({
              uid: nextUid++,
              x: DINO_X + 48,
              y: shotStartY,
              vx: 760,
              vy: (aimY - shotStartY) / flightTime,
              damage: s.doubleTimer > 0 ? 2 : 1,
              isSuper: false,
            });
            soundRef.current.playLaser(false);
          }

          // Escalating & Flashy Boss Attack Patterns
          const attackInterval = Math.max(0.62, 1.72 - b.tier * 0.065) * (b.enraged ? 0.72 : 1);
          b.attackTimer -= dt;
          if (b.attackTimer <= 0 && b.x <= CANVAS_W - 110) {
            b.attackTimer = attackInterval;
            b.attackStep += 1;
            const speedBoost = 405 + b.tier * 24 + (b.enraged ? 65 : 0);
            const patternMod = b.tier >= 3 ? 5 : b.tier >= 2 ? 4 : 3;
            const pick = b.attackStep % patternMod;

            if (pick === 0) {
              // Molten Magma Fireball (twin spread at tier 2+ or enraged)
              s.bossAttacks.push({
                uid: nextUid++,
                kind: 'fireball',
                x: b.x - 42,
                y: GROUND_Y - 34,
                vx: -speedBoost,
                vy: 0,
                width: 30,
                height: 30,
                timer: 0,
                phase: 0,
              });
              if (b.tier >= 2 || b.enraged) {
                s.bossAttacks.push({
                  uid: nextUid++,
                  kind: 'fireball',
                  x: b.x - 16,
                  y: GROUND_Y - 122,
                  vx: -(speedBoost * 0.96),
                  vy: 44,
                  width: 28,
                  height: 28,
                  timer: 0,
                  phase: 1.5,
                });
              }
            } else if (pick === 1) {
              // High Horizontal Laser Sweep (Duck/Slide safely underneath!)
              s.bossAttacks.push({
                uid: nextUid++,
                kind: 'laser-high',
                x: b.x - 56,
                y: GROUND_Y - 64,
                vx: -(speedBoost * 1.14),
                vy: 0,
                width: 68,
                height: 28,
                timer: 0,
                phase: 0,
              });
              if (b.enraged) {
                s.bossAttacks.push({
                  uid: nextUid++,
                  kind: 'fireball',
                  x: b.x - 20,
                  y: GROUND_Y - 34,
                  vx: -(speedBoost * 0.88),
                  vy: 0,
                  width: 28,
                  height: 28,
                  timer: 0,
                  phase: 0.7,
                });
              }
            } else if (pick === 2) {
              // Sweeping Molten Seismic Ground Crest (Jump over!)
              s.bossAttacks.push({
                uid: nextUid++,
                kind: 'shockwave',
                x: b.x - 46,
                y: GROUND_Y - 26,
                vx: -(speedBoost * 1.2),
                vy: 0,
                width: 44,
                height: 24,
                timer: 0,
                phase: 0,
              });
              if (b.enraged && b.tier >= 2) {
                s.bossAttacks.push({
                  uid: nextUid++,
                  kind: 'spiral-orb',
                  x: b.x - 24,
                  y: GROUND_Y - 108,
                  vx: -(speedBoost * 0.92),
                  vy: 0,
                  width: 32,
                  height: 32,
                  timer: 0,
                  phase: 1.2,
                });
              }
            } else if (pick === 3) {
              // Sine-Weaving Arcane Spiral Plasma Orb
              s.bossAttacks.push({
                uid: nextUid++,
                kind: 'spiral-orb',
                x: b.x - 40,
                y: GROUND_Y - 82,
                vx: -(speedBoost * 0.95),
                vy: 0,
                width: 32,
                height: 32,
                timer: 0,
                phase: Math.random() * Math.PI * 2,
              });
              if (b.enraged) {
                s.bossAttacks.push({
                  uid: nextUid++,
                  kind: 'spiral-orb',
                  x: b.x - 16,
                  y: GROUND_Y - 122,
                  vx: -(speedBoost * 0.95),
                  vy: 0,
                  width: 30,
                  height: 30,
                  timer: 0,
                  phase: Math.random() * Math.PI * 2 + Math.PI,
                });
              }
            } else {
              // Heavy Bouncing Jagged Volcanic Boss Boulder (Tier 3+)
              s.bossAttacks.push({
                uid: nextUid++,
                kind: 'boulder',
                x: b.x - 45,
                y: GROUND_Y - 46,
                vx: -(speedBoost * 1.08),
                vy: -250,
                width: 44,
                height: 44,
                timer: 0,
                phase: 0,
              });
            }
          }
        }

        // Update Player Shots against Boss
        if (s.playerShots.length > 0) {
          const remainingShots: PlayerShot[] = [];
          for (const shot of s.playerShots) {
            shot.x += shot.vx * dt;
            shot.y += shot.vy * dt;
            let hit = false;
            if (s.boss && shot.x >= s.boss.x - 48 && shot.x <= s.boss.x + 68 && shot.y >= s.boss.y - 30 && shot.y <= s.boss.y + 125) {
              hit = true;
              const b = s.boss;
              if (b.shieldTimer > 0 && !shot.isSuper && !shot.pierceShield) {
                spawnParticles(shot.x, shot.y, '#38BDF8', 6, 140);
                addFloatingText(b.x - 30, b.y, isEn ? 'SHIELDED! USE [E]' : 'محمي! استخدم القدرة', '#38BDF8');
              } else {
                if (b.shieldTimer > 0 && (shot.isSuper || shot.pierceShield)) {
                  b.shieldTimer = 0;
                  b.attackTimer += 0.9;
                  spawnParticles(b.x, b.y + 42, '#38BDF8', 22, 280);
                  addFloatingText(b.x - 26, b.y - 24, isEn ? 'SHIELD SHATTERED!' : 'تحطم درع الزعيم!', '#38BDF8');
                }
                b.hp = Math.max(0, b.hp - shot.damage);
                b.hitFlashTimer = 0.16;
                spawnParticles(shot.x, shot.y, shot.isSuper ? '#FACC15' : '#22D3EE', shot.isSuper ? 16 : 7, 190);
                if (shot.isSuper) {
                  s.shakeTimer = 0.2;
                  addFloatingText(b.x - 20, b.y - 10, `-${shot.damage} CRIT!`, '#FACC15');
                }
                if (b.hp <= 0) {
                  const defeatedMilestone = b.milestone;
                  const defeatedTier = b.tier;
                  const bonusPts = 450 * defeatedTier * scoreMult;
                  s.score += bonusPts;
                  s.shieldTimer = Math.max(s.shieldTimer, 12.0);
                  setShieldTime(Math.ceil(s.shieldTimer));
                  s.abilityCharge = Math.min(100, s.abilityCharge + 50);
                  s.lives = Math.min(3, s.lives + 1);
                  setLives(s.lives);
                  s.boss = null;
                  s.bossAttacks = [];
                  s.playerShots = [];
                  soundRef.current.playWordComplete();
                  s.shakeTimer = 0.36;
                  spawnParticles(b.x, b.y + 40, '#FACC15', 28, 340);
                  addFloatingText(DINO_X + 60, s.dinoY - 26, isEn ? `BOSS KO! +${bonusPts}` : `هزمت الزعيم +${bonusPts}!`, '#FACC15');

                  if (defeatedMilestone >= MAX_LEVEL) {
                    s.nextBossMilestone = MAX_LEVEL + 100;
                    s.state = 'VICTORY';
                    setGameState('VICTORY');
                    setScore(Math.floor(s.score));
                    setLevel(MAX_LEVEL);
                    setBossHud(null);
                    persistProgress(s.score, MAX_LEVEL);
                  } else {
                    s.nextBossMilestone = Math.min(MAX_LEVEL, defeatedMilestone + 100);
                    s.levelFlashTimer = 3.2;
                    s.levelFlashText = isEn
                      ? `BOSS DEFEATED! +HEART & 12s SHIELD -> NEXT LV.${s.nextBossMilestone}`
                      : `انتصرت على الزعيم! +قلب ودرع 12ث · الزعيم القادم: ${s.nextBossMilestone}`;
                  }
                  break;
                }
              }
            }
            if (!hit && shot.x < CANVAS_W + 60 && shot.y > -60 && shot.y < CANVAS_H + 60) {
              remainingShots.push(shot);
            }
          }
          if (s.boss) {
            s.playerShots = remainingShots;
          }
        }

        // Update Boss Attacks & Collisions
        if (s.bossAttacks.length > 0 && s.state === 'PLAYING') {
          const nextAttacks: BossAttack[] = [];
          for (const atk of s.bossAttacks) {
            atk.x += atk.vx * dt;
            if (atk.kind === 'boulder') {
              atk.vy += 980 * dt;
              atk.y += atk.vy * dt;
              if (atk.y >= GROUND_Y - atk.height) {
                atk.y = GROUND_Y - atk.height;
                atk.vy = -270;
                spawnParticles(atk.x, GROUND_Y - 8, '#FB923C', 5, 130);
              }
            } else if (atk.kind === 'spiral-orb') {
              atk.y += Math.cos(s.animTime * 8 + atk.phase) * 185 * dt;
            } else {
              atk.y += atk.vy * dt;
            }
            if ((atk.kind === 'fireball' || atk.kind === 'shockwave') && Math.random() < 0.28) {
              spawnParticles(atk.x + 8, atk.y + atk.height * 0.5, atk.kind === 'shockwave' ? '#F43F5E' : '#F97316', 1, 75);
            }

            if (s.invulnTimer <= 0 && s.state === 'PLAYING') {
              const ax = atk.x - atk.width * 0.5 + 4;
              const ay = atk.y + 4;
              const aw = atk.width - 8;
              const ah = atk.height - 8;
              const hitAtk =
                hitX < ax + aw &&
                hitX + hitW > ax &&
                hitY < ay + ah &&
                hitY + hitH > ay;
              if (hitAtk) {
                if (s.turboTimer > 0) {
                  s.score += 50 * scoreMult;
                  soundRef.current.playHit(true);
                  spawnParticles(atk.x, atk.y, '#FACC15', 12, 200);
                  addFloatingText(atk.x, atk.y - 12, isEn ? 'DEFLECT!' : 'صد خارق!', '#FDE047');
                  continue;
                } else if (s.shieldTimer > 0) {
                  s.shieldTimer = 0;
                  setShieldTime(0);
                  s.invulnTimer = 1.25;
                  s.shakeTimer = 0.22;
                  soundRef.current.playHit(true);
                  spawnParticles(dx + dw * 0.5, dy + dh * 0.5, '#38BDF8', 18, 250);
                  continue;
                } else if (s.lives > 1) {
                  s.lives -= 1;
                  setLives(s.lives);
                  s.invulnTimer = 1.4;
                  s.shakeTimer = 0.24;
                  soundRef.current.playHit(true);
                  spawnParticles(dx + dw * 0.5, dy + dh * 0.5, '#F43F5E', 18, 250);
                  addFloatingText(dx + 30, dy - 12, isEn ? 'HEART SAVED!' : 'أنقذك القلب!', '#FDA4AF');
                  continue;
                } else {
                  s.state = 'GAME_OVER';
                  s.shakeTimer = 0.35;
                  soundRef.current.playHit(false);
                  spawnParticles(dx + dw * 0.5, dy + dh * 0.5, '#EF4444', 20, 260);
                  setScore(Math.floor(s.score));
                  setLevel(s.level);
                  setCanFreeRevive(!s.reviveUsed && s.level >= 20);
                  setCombo(0);
                  setGameState('GAME_OVER');
                  persistProgress(s.score, s.level);
                  break;
                }
              }
            }

            if (atk.x > -80 && atk.y < CANVAS_H + 50) {
              nextAttacks.push(atk);
            }
          }
          s.bossAttacks = nextAttacks;
        }

        uiSyncAccum += dt;
        if (uiSyncAccum >= 0.08) {
          uiSyncAccum = 0;
          const flooredScore = Math.floor(s.score);
          if (scoreSpanRef.current) {
            scoreSpanRef.current.textContent = flooredScore.toLocaleString();
          }
          if (levelBarRef.current) {
            if (s.level >= MAX_LEVEL) {
              levelBarRef.current.style.width = '100%';
            } else {
              const curStart = getScoreRequiredForLevel(s.level);
              const nextStart = getScoreRequiredForLevel(s.level + 1);
              const pct = Math.min(
                100,
                Math.max(0, ((s.score - curStart) / Math.max(1, nextStart - curStart)) * 100),
              );
              levelBarRef.current.style.width = `${pct.toFixed(1)}%`;
            }
          }

          const cache = uiCacheRef.current;
          const nextShield = s.shieldTimer > 0 ? Math.ceil(s.shieldTimer) : 0;
          const nextAbility = Math.floor(s.abilityCharge);
          const nextMagnet = s.magnetTimer > 0 ? Math.ceil(s.magnetTimer) : 0;
          const nextTurbo = s.turboTimer > 0 ? Math.ceil(s.turboTimer) : 0;
          const nextDouble = s.doubleTimer > 0 ? Math.ceil(s.doubleTimer) : 0;
          const nextLowG = s.lowGTimer > 0 ? Math.ceil(s.lowGTimer) : 0;
          const nextSlowMo = s.slowMoTimer > 0 ? Math.ceil(s.slowMoTimer) : 0;

          if (cache.level !== s.level) { cache.level = s.level; setLevel(s.level); }
          if (cache.combo !== s.combo) { cache.combo = s.combo; setCombo(s.combo); }
          if (cache.lives !== s.lives) { cache.lives = s.lives; setLives(s.lives); }
          if (cache.shield !== nextShield) { cache.shield = nextShield; setShieldTime(nextShield); }
          if (cache.abilityPct !== nextAbility) { cache.abilityPct = nextAbility; setAbilityCharge(nextAbility); }
          if (cache.magnet !== nextMagnet) { cache.magnet = nextMagnet; setMagnetTime(nextMagnet); }
          if (cache.turbo !== nextTurbo) { cache.turbo = nextTurbo; setTurboTime(nextTurbo); }
          if (cache.double !== nextDouble) { cache.double = nextDouble; setDoubleTime(nextDouble); }
          if (cache.lowG !== nextLowG) { cache.lowG = nextLowG; setLowGTime(nextLowG); }
          if (cache.slowMo !== nextSlowMo) { cache.slowMo = nextSlowMo; setSlowMoTime(nextSlowMo); }

          const b = s.boss;
          if (b) {
            setBossHud((prev) => {
              const shielded = b.shieldTimer > 0;
              if (
                prev &&
                prev.milestone === b.milestone &&
                prev.hp === b.hp &&
                prev.shielded === shielded &&
                prev.enraged === b.enraged
              ) {
                return prev;
              }
              return {
                milestone: b.milestone,
                tier: b.tier,
                nameAr: b.nameAr,
                nameEn: b.nameEn,
                hp: b.hp,
                maxHp: b.maxHp,
                shielded,
                enraged: b.enraged,
              };
            });
          } else {
            setBossHud((prev) => (prev === null ? null : null));
          }
        }
      } else {
        if (s.shakeTimer > 0) s.shakeTimer = Math.max(0, s.shakeTimer - dt);
        if (s.levelFlashTimer > 0) s.levelFlashTimer = Math.max(0, s.levelFlashTimer - dt);
      }

      if (s.particles.length > 0) {
        s.particles.forEach((p) => {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.z += p.vz * dt;
          p.vy -= 14 * dt;
          p.life += dt;
        });
        s.particles = s.particles.filter((p) => p.life < p.maxLife);
      }

      if (s.floatingTexts.length > 0) {
        s.floatingTexts.forEach((ft) => {
          ft.y += ft.vy * dt;
          ft.life += dt;
        });
        s.floatingTexts = s.floatingTexts.filter((ft) => ft.life < ft.maxLife);
      }

      // --- SYNC 3D SCENE ---
      const inPart2 = s.part === 'part2';
      const biome = inPart2 ? getPart2BiomeForLevel(s.level) : getBiomeForLevel(s.level);
      const partChanged = cachedGamePart !== s.part;
      if (partChanged) {
        cachedGamePart = s.part;
        cachedBiomeName = '';
        activeBossMilestoneBuilt = -1;
        disposeObject3D(bossContainer);
        bossContainer.clear();
        bossBodyRoot = null;
        bossShieldDome = null;
      }

      if (cachedBiomeName !== biome.nameEn) {
        cachedBiomeName = biome.nameEn;
        scene.background = getBiomeSkyTexture(biome);
        (scene.fog as THREE.Fog).color.set(biome.skyBottom);
        sunMat.color.set(biome.sunColor);
        mountainMat.color.set(biome.mountainFar);
        mountainRimMat.color.set(biome.accent);
        mountainRimMat.emissive.set(biome.accent);
        railMat.color.set(biome.groundTop);
        railMat.emissive.set(biome.groundTop);
        pitLavaMat.color.set(biome.pitGlow);
        pitLavaMat.emissive.set(biome.pitGlow);
        obsMat.color.set(biome.obstaclePrimary);
        obsAccentMat.color.set(biome.obstacleHighlight);
        trackDeckMat.color.set(inPart2 ? '#6B1222' : '#FFFFFF');
        hemiLight.color.set(inPart2 ? '#FDA4AF' : '#7DD3FC');
        rimLight.color.set(inPart2 ? '#EF4444' : '#38BDF8');
      }

      if (partChanged || cachedCreatureId !== creatureRef.current.id) {
        cachedCreatureId = creatureRef.current.id;
        heroJoints = buildHeroCreature(cachedCreatureId);
        // Re-apply palette immediately on swap
        const useNatural = skinRef.current.id === 'emerald';
        dinoBodyMat.color.set(useNatural ? creatureRef.current.baseBody : skinRef.current.body);
        dinoBellyMat.color.set(useNatural ? creatureRef.current.baseBelly : skinRef.current.belly);
        dinoSpikeMat.color.set(useNatural ? creatureRef.current.baseSpike : skinRef.current.spike);
        dinoSpikeMat.emissive.set(useNatural ? creatureRef.current.baseSpike : skinRef.current.spike);
        dinoVisorMat.color.set(skinRef.current.visor || creatureRef.current.accentColor);
        dinoVisorMat.emissive.set(skinRef.current.visor || creatureRef.current.accentColor);
        shockwaveMat.color.set(creatureRef.current.accentColor);
      } else if (cachedSkinId !== skinRef.current.id) {
        cachedSkinId = skinRef.current.id;
        const useNatural = skinRef.current.id === 'emerald';
        dinoBodyMat.color.set(useNatural ? creatureRef.current.baseBody : skinRef.current.body);
        dinoBellyMat.color.set(useNatural ? creatureRef.current.baseBelly : skinRef.current.belly);
        dinoSpikeMat.color.set(useNatural ? creatureRef.current.baseSpike : skinRef.current.spike);
        dinoSpikeMat.emissive.set(useNatural ? creatureRef.current.baseSpike : skinRef.current.spike);
        dinoVisorMat.color.set(skinRef.current.visor || creatureRef.current.accentColor);
        dinoVisorMat.emissive.set(skinRef.current.visor || creatureRef.current.accentColor);
      }

      // Smooth damped 3D Camera Angles (adapts cleanly for Boss Duels & portrait/narrow mobile fullscreen!)
      const mode = cameraModeRef.current;
      const curAspect = Math.max(0.45, camera.aspect || 1.6);
      const narrowT = THREE.MathUtils.clamp((1.65 - curAspect) / 1.05, 0, 1);
      const bossPullX = s.boss && mode !== 'chase' ? 0.85 : 0;
      const bossPullZ = s.boss && mode !== 'chase' ? 0.75 : 0;

      let targetCamX: number;
      let targetCamY: number;
      let targetCamZ: number;
      let lookX: number;
      let lookY: number;

      if (mode === 'chase') {
        targetCamX = THREE.MathUtils.lerp(-11.4, -13.0, narrowT);
        targetCamY = THREE.MathUtils.lerp(3.4, 3.8, narrowT);
        targetCamZ = THREE.MathUtils.lerp(3.2, 4.2, narrowT);
        lookX = 6.5;
        lookY = 1.5;
      } else {
        const baseLookX = THREE.MathUtils.lerp(2.2, -0.35, narrowT);
        const baseCamX =
          mode === 'side'
            ? THREE.MathUtils.lerp(1.2, -0.45, narrowT)
            : THREE.MathUtils.lerp(0.4, -1.55, narrowT);
        const baseCamZ = (mode === 'side' ? 15.6 : 13.8) + bossPullZ;
        const fovRad = THREE.MathUtils.degToRad(camera.fov || 46);
        const requiredHalfH = Math.max(8.4, baseLookX + 8.1);
        const minZForDino = requiredHalfH / (Math.tan(fovRad * 0.5) * curAspect);

        targetCamX = baseCamX + bossPullX * (1 - narrowT * 0.65);
        targetCamY = mode === 'side' ? 3.0 : THREE.MathUtils.lerp(4.25, 4.75, narrowT);
        targetCamZ = Math.max(baseCamZ, minZForDino);
        lookX = baseLookX;
        lookY = 1.7;
      }

      const shakeMag = s.shakeTimer > 0 ? s.shakeTimer * 0.45 : 0;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 10, dt) + (Math.random() - 0.5) * shakeMag;
      camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 10, dt) + (Math.random() - 0.5) * shakeMag;
      camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamZ, 10, dt);
      camera.lookAt(lookX, lookY, 0);

      if (s.state === 'PLAYING' && s.isGrounded && Math.random() < (s.turboTimer > 0 ? 0.48 : 0.16)) {
        spawnParticles(DINO_X + 12, GROUND_Y - 4, s.turboTimer > 0 ? '#FACC15' : biome.groundTop, 1, 65);
      }

      // Animate Dino / Creature Hero Joints
      const dinoWorldY = toWorldY(s.dinoY + STAND_H);
      dinoRoot.position.y = dinoWorldY;
      dinoRoot.visible = !(s.invulnTimer > 0 && Math.floor(s.invulnTimer * 18) % 2 === 0);

      const duckingPose = s.isDucking && s.isGrounded;
      dinoPosture.rotation.z = THREE.MathUtils.damp(dinoPosture.rotation.z, duckingPose ? -0.58 : s.turboTimer > 0 ? -0.18 : 0, 16, dt);
      dinoPosture.scale.y = THREE.MathUtils.damp(dinoPosture.scale.y, duckingPose ? 0.62 : 1, 18, dt);

      const stride = s.isGrounded && s.state === 'PLAYING' ? Math.sin(s.animTime * (14 + s.speed * 0.015)) * 0.72 : 0.25;
      heroJoints.legFL.rotation.z = stride;
      heroJoints.legFR.rotation.z = -stride;
      if (heroJoints.legBL) heroJoints.legBL.rotation.z = -stride;
      if (heroJoints.legBR) heroJoints.legBR.rotation.z = stride;
      if (heroJoints.armL) heroJoints.armL.rotation.z = -stride * 0.45;
      if (heroJoints.armR) heroJoints.armR.rotation.z = stride * 0.45;
      heroJoints.tailPivot.rotation.y = Math.sin(s.animTime * 8) * 0.24;
      if (heroJoints.jawPivot) {
        heroJoints.jawPivot.rotation.z = s.roarAnimTimer > 0 ? -0.45 : -0.16 + Math.sin(s.animTime * 4.5) * 0.04;
      }
      if (heroJoints.wingL && heroJoints.wingR) {
        const flapSpeed = s.isGrounded ? 9 : 16;
        const flap = Math.sin(s.animTime * flapSpeed) * 0.52;
        heroJoints.wingL.rotation.x = flap;
        heroJoints.wingR.rotation.x = -flap;
      }
      if (heroJoints.trunkPivot) {
        heroJoints.trunkPivot.rotation.z = s.roarAnimTimer > 0 ? 0.55 : Math.sin(s.animTime * 6) * 0.22;
      }

      thrusterCone.visible = !s.isGrounded && s.dinoVy < 160;
      if (thrusterCone.visible) {
        thrusterCone.scale.y = 0.8 + Math.sin(s.animTime * 28) * 0.28;
      }

      // Temporary Shield Visual (blinks during final 2.5 seconds!)
      const shieldActive = s.shieldTimer > 0;
      shieldDome.visible = shieldActive && (s.shieldTimer > 2.5 || Math.floor(s.animTime * 14) % 2 === 0);
      if (shieldActive) shieldDome.rotation.y += dt * 1.6;

      // Ability Shockwave Expanding Ring
      if (s.shockwaveTimer > 0) {
        shockwaveRing.visible = true;
        const tWave = 1 - s.shockwaveTimer / 0.6;
        shockwaveRing.scale.setScalar(0.6 + tWave * 5.8);
        shockwaveMat.opacity = Math.max(0, 0.9 * (1 - tWave));
      } else {
        shockwaveRing.visible = false;
      }

      magnetHalo.visible = s.magnetTimer > 0;
      if (s.magnetTimer > 0) magnetHalo.rotation.z += dt * 4;
      lowGRing.visible = s.lowGTimer > 0;

      // Ground contact shadow fades smoothly with jump altitude & hides over pits
      const dinoOverPit = isXOverPit(DINO_X + STAND_W * 0.5, 6);
      contactShadow.visible = !dinoOverPit && dinoWorldY >= -0.2;
      if (contactShadow.visible) {
        const sScale = Math.max(0.35, 1 - dinoWorldY * 0.14);
        contactShadow.scale.setScalar(sScale);
        (contactShadow.material as THREE.MeshBasicMaterial).opacity = 0.52 * sScale;
      }

      // Scroll texture & parallax environment
      if (s.state === 'PLAYING') {
        trackTex.offset.x += s.speed * dt * 0.0042;
      }
      const envMove = s.state === 'PLAYING' ? s.speed * WSCALE * dt : 0.6 * dt;
      pylonGroupPool.forEach((pg) => {
        pg.position.x -= envMove;
        if (pg.position.x < -16) pg.position.x += 42;
      });
      mountainMeshes.forEach((mObj) => {
        mObj.mesh.position.x -= envMove * mObj.speedMul;
        if (mObj.mesh.position.x < -20) mObj.mesh.position.x += 49.6;
      });
      cloudGroups.forEach((cObj) => {
        cObj.grp.position.x -= (envMove * 0.22 + cObj.speed * dt * 0.4);
        if (cObj.grp.position.x < -18) cObj.grp.position.x += 36;
      });
      sunRing.rotation.z += dt * 0.35;
      sunRing2.rotation.z -= dt * 0.25;
      skyIslandMeshes.forEach((isl) => {
        isl.grp.position.y = isl.baseY + Math.sin(s.animTime * 1.4 + isl.phase) * 0.35;
        isl.grp.position.x -= envMove * 0.22;
        if (isl.grp.position.x < -18) isl.grp.position.x += 38;
      });
      _color.set(biome.accent);
      for (let i = 0; i < MOTE_COUNT; i++) {
        const m = moteData[i];
        m.x -= (envMove * 0.45 + m.speed * dt);
        if (m.x < -15) m.x += 32;
        const bobY = m.y + Math.sin(s.animTime * 2.2 + m.phase) * 0.25;
        _dummy.position.set(m.x, bobY, m.z);
        _dummy.rotation.set(s.animTime * 1.5 + m.phase, s.animTime * 1.2, 0);
        _dummy.scale.setScalar(m.scale);
        _dummy.updateMatrix();
        moteInst.setMatrixAt(i, _dummy.matrix);
        moteInst.setColorAt(i, _color);
      }
      moteInst.instanceMatrix.needsUpdate = true;
      if (moteInst.instanceColor) moteInst.instanceColor.needsUpdate = true;

      // Segment 3D Track Slabs around Pits (true 3D chasms!)
      const trackStartPx = -260;
      const trackEndPx = CANVAS_W + 320;
      const sortedPits = [...s.pits].sort((a, b) => a.x - b.x);
      let cursorPx = trackStartPx;
      let slabIdx = 0;
      for (const pit of sortedPits) {
        const segEnd = Math.min(trackEndPx, pit.x);
        if (segEnd - cursorPx > 2 && slabIdx < DECK_POOL) {
          const w = (segEnd - cursorPx) * WSCALE;
          const cx = toWorldX((cursorPx + segEnd) * 0.5);
          const slab = deckSlabs[slabIdx++];
          slab.visible = true;
          slab.scale.set(w, 0.7, 3.5);
          slab.position.set(cx, -0.35, 0);
        }
        cursorPx = Math.max(cursorPx, pit.x + pit.width);
      }
      if (trackEndPx - cursorPx > 2 && slabIdx < DECK_POOL) {
        const w = (trackEndPx - cursorPx) * WSCALE;
        const cx = toWorldX((cursorPx + trackEndPx) * 0.5);
        const slab = deckSlabs[slabIdx++];
        slab.visible = true;
        slab.scale.set(w, 0.7, 3.5);
        slab.position.set(cx, -0.35, 0);
      }
      for (let i = slabIdx; i < DECK_POOL; i++) {
        deckSlabs[i].visible = false;
      }

      // Sync Pits magma glow beams
      const activePitIds = new Set<number>();
      s.pits.forEach((pit) => {
        activePitIds.add(pit.uid);
        let pm = pitMeshMap.get(pit.uid);
        if (!pm) {
          pm = new THREE.Group();
          const pitW = pit.width * WSCALE;
          const lava = new THREE.Mesh(new THREE.BoxGeometry(pitW, 0.25, 3.2), pitLavaMat);
          lava.position.y = -0.85;
          const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.88, 3.45), hazardMat);
          wallL.position.set(-pitW * 0.5, -0.44, 0);
          const wallR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.88, 3.45), hazardMat);
          wallR.position.set(pitW * 0.5, -0.44, 0);
          pm.add(lava, wallL, wallR);
          scene.add(pm);
          pitMeshMap.set(pit.uid, pm);
        }
        pm.position.set(toWorldX(pit.x + pit.width * 0.5), 0, 0);
      });
      for (const [uid, pm] of pitMeshMap) {
        if (!activePitIds.has(uid)) {
          scene.remove(pm);
          disposeObject3D(pm);
          pitMeshMap.delete(uid);
        }
      }

      // Sync Sky Platforms
      const activePlatIds = new Set<number>();
      s.skyPlatforms.forEach((pl) => {
        activePlatIds.add(pl.uid);
        let pm = platMeshMap.get(pl.uid);
        if (!pm) {
          pm = new THREE.Group();
          const pw = pl.width * WSCALE;
          const deck = new THREE.Mesh(new THREE.BoxGeometry(pw, 0.24, 1.5), metalDarkMat);
          const trim = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.06, 0.08, 1.56), railMat);
          trim.position.y = 0.08;
          const jetL = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.25, 6), cyanGemMat);
          jetL.rotation.z = Math.PI;
          jetL.position.set(-pw * 0.32, -0.22, 0);
          const jetR = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.25, 6), cyanGemMat);
          jetR.rotation.z = Math.PI;
          jetR.position.set(pw * 0.32, -0.22, 0);
          pm.add(deck, trim, jetL, jetR);
          scene.add(pm);
          platMeshMap.set(pl.uid, pm);
        }
        pm.position.set(toWorldX(pl.x + pl.width * 0.5), toWorldY(pl.y + 6), 0);
      });
      for (const [uid, pm] of platMeshMap) {
        if (!activePlatIds.has(uid)) {
          scene.remove(pm);
          disposeObject3D(pm);
          platMeshMap.delete(uid);
        }
      }

      // Sync Spring Pads
      const activeSpringIds = new Set<number>();
      s.springPads.forEach((pad) => {
        activeSpringIds.add(pad.uid);
        let sm = springMeshMap.get(pad.uid);
        if (!sm) {
          sm = new THREE.Group();
          const base = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 0.8), metalDarkMat);
          base.position.y = 0.04;
          const coil = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.16, 10), steelBrightMat);
          coil.position.y = 0.14;
          const topPad = new THREE.Mesh(
            new THREE.BoxGeometry(0.95, 0.12, 0.9),
            new THREE.MeshStandardMaterial({ color: '#10B981', emissive: '#059669', emissiveIntensity: 0.4, roughness: 0.25 }),
          );
          topPad.name = 'cap';
          topPad.position.y = 0.26;
          sm.add(base, coil, topPad);
          scene.add(sm);
          springMeshMap.set(pad.uid, sm);
        }
        sm.position.set(toWorldX(pad.x + pad.width * 0.5), 0, 0);
        const cap = sm.getObjectByName('cap');
        if (cap) cap.position.y = pad.compressedTimer > 0 ? 0.16 : 0.28;
      });
      for (const [uid, sm] of springMeshMap) {
        if (!activeSpringIds.has(uid)) {
          scene.remove(sm);
          disposeObject3D(sm);
          springMeshMap.delete(uid);
        }
      }

      // Sync Obstacles
      const activeObsIds = new Set<number>();
      s.obstacles.forEach((obs) => {
        activeObsIds.add(obs.uid);
        let om = obsMeshMap.get(obs.uid);
        if (!om) {
          om = buildObstacleGroup(obs);
          scene.add(om);
          obsMeshMap.set(obs.uid, om);
        }
        om.position.set(
          toWorldX(obs.x + obs.width * 0.5),
          toWorldY(obs.y + obs.height),
          0,
        );
        const spin = om.getObjectByName('spin');
        if (spin) spin.rotation.y += dt * 4.5;
        const spinZ = om.getObjectByName('spinZ');
        if (spinZ) spinZ.rotation.z += dt * 5.2;
        const roll = om.getObjectByName('roll');
        if (roll) roll.rotation.z += dt * (obs.kind === 'saw-riser' ? 14 : 8.5);
        const swingPivot = om.getObjectByName('swingPivot');
        if (swingPivot) swingPivot.rotation.z = Math.sin(s.animTime * 4.5 + obs.phase) * 0.52;
        const pulseY = om.getObjectByName('pulseY');
        if (pulseY) {
          const targetScale = Math.max(0.45, (obs.height / 56) * 1.15);
          pulseY.scale.set(1, targetScale, 1);
        }
        const sawRaise = om.getObjectByName('sawRaise');
        if (sawRaise) {
          sawRaise.position.y = Math.max(0.28, obs.height * WSCALE - 0.34);
        }
        const wings = om.getObjectByName('wings');
        if (wings) wings.rotation.x = Math.sin(s.animTime * 14 + obs.phase) * 0.55;
        const floorShadow = om.getObjectByName('floorShadow');
        if (floorShadow) {
          floorShadow.position.y = -om.position.y + 0.03;
        }
      });
      for (const [uid, om] of obsMeshMap) {
        if (!activeObsIds.has(uid)) {
          scene.remove(om);
          disposeNonShared(om);
          obsMeshMap.delete(uid);
        }
      }

      // Sync Collectibles
      const activeColIds = new Set<number>();
      s.collectibles.forEach((col) => {
        if (col.collected) return;
        activeColIds.add(col.uid);
        let cm = colMeshMap.get(col.uid);
        if (!cm) {
          cm = buildCollectibleGroup(col);
          scene.add(cm);
          colMeshMap.set(col.uid, cm);
        }
        const bobY = col.y + Math.sin(col.phase) * 4;
        cm.position.set(toWorldX(col.x), toWorldY(bobY), 0);
        cm.rotation.y += dt * 2.8;
      });
      for (const [uid, cm] of colMeshMap) {
        if (!activeColIds.has(uid)) {
          scene.remove(cm);
          colMeshMap.delete(uid);
        }
      }

      // Sync 3D Boss Monster
      if (s.boss) {
        const b = s.boss;
        if (activeBossMilestoneBuilt !== b.milestone) {
          disposeObject3D(bossContainer);
          bossContainer.clear();
          const built = buildBossGroup(b);
          bossBodyRoot = built.getObjectByName('bossRoot') as THREE.Group | null;
          bossShieldDome = built.getObjectByName('bossShield') as THREE.Mesh | null;
          bossContainer.add(built);
          activeBossMilestoneBuilt = b.milestone;
        }
        bossContainer.visible = true;
        bossContainer.position.set(
          toWorldX(b.x) + (b.hitFlashTimer > 0 ? 0.14 : 0),
          toWorldY(b.y + 42),
          0,
        );
        if (bossBodyRoot) {
          const hitPulse = b.hitFlashTimer > 0 ? 1.07 : b.enraged ? 1.0 + Math.sin(s.animTime * 16) * 0.035 : 1.0;
          bossBodyRoot.scale.setScalar(hitPulse);
          const spinPart = bossBodyRoot.getObjectByName('bossSpin');
          if (spinPart) spinPart.rotation.y += dt * (b.enraged ? 4.5 : 2.6);
          const wingPart = bossBodyRoot.getObjectByName('bossWings');
          if (wingPart) wingPart.rotation.x = Math.sin(s.animTime * 10) * 0.35;
          const auraPart = bossBodyRoot.getObjectByName('bossAura');
          if (auraPart) auraPart.rotation.z += dt * (b.enraged ? 3.5 : 1.8);
          const weakPart = bossBodyRoot.getObjectByName('bossWeakCore');
          if (weakPart) {
            weakPart.rotation.y += dt * 4;
            weakPart.scale.setScalar(0.92 + Math.sin(s.animTime * 10) * 0.16);
          }
          const ragePart = bossBodyRoot.getObjectByName('bossRageRing');
          if (ragePart) {
            ragePart.visible = b.enraged;
            if (b.enraged) {
              ragePart.rotation.z += dt * 5;
              ragePart.scale.setScalar(1.0 + Math.sin(s.animTime * 12) * 0.12);
            }
          }
        }
        if (bossShieldDome) {
          bossShieldDome.visible = b.shieldTimer > 0;
          if (bossShieldDome.visible) {
            bossShieldDome.rotation.y += dt * 2.2;
          }
        }
      } else {
        bossContainer.visible = false;
      }

      // Sync Player Plasma Shots (Aerodynamic Plasma Spear + Halo)
      const activeShotIds = new Set<number>();
      s.playerShots.forEach((shot) => {
        activeShotIds.add(shot.uid);
        let sm = playerShotMap.get(shot.uid);
        if (!sm) {
          sm = new THREE.Group();
          const bodyMat = shot.isSuper ? goldMat : plasmaArcMat;
          const core = new THREE.Mesh(
            new THREE.CylinderGeometry(shot.isSuper ? 0.11 : 0.065, shot.isSuper ? 0.11 : 0.065, shot.isSuper ? 0.72 : 0.46, 8),
            bodyMat,
          );
          core.rotation.z = Math.PI / 2;
          const tip = new THREE.Mesh(
            new THREE.ConeGeometry(shot.isSuper ? 0.14 : 0.085, shot.isSuper ? 0.3 : 0.2, 8),
            laserCoreMat,
          );
          tip.rotation.z = -Math.PI / 2;
          tip.position.x = shot.isSuper ? 0.46 : 0.3;
          sm.add(core, tip);
          if (shot.isSuper) {
            const halo = new THREE.Mesh(sharedGeos.torusInner, goldMat);
            halo.rotation.y = Math.PI / 2;
            halo.position.x = -0.15;
            halo.name = 'spin';
            sm.add(halo);
          }
          if (shot.scale) sm.scale.setScalar(shot.scale);
          scene.add(sm);
          playerShotMap.set(shot.uid, sm);
        }
        sm.position.set(toWorldX(shot.x), toWorldY(shot.y), 0);
        sm.rotation.z = Math.atan2(-shot.vy, shot.vx);
        const haloSp = sm.getObjectByName('spin');
        if (haloSp) haloSp.rotation.x += dt * 10;
      });
      for (const [uid, sm] of playerShotMap) {
        if (!activeShotIds.has(uid)) {
          scene.remove(sm);
          disposeNonShared(sm);
          playerShotMap.delete(uid);
        }
      }

      // Sync Boss 3D Attacks (Realistic Multi-Part PBR Textured Projectiles)
      const activeAttackIds = new Set<number>();
      s.bossAttacks.forEach((atk) => {
        activeAttackIds.add(atk.uid);
        let am = bossAttackMap.get(atk.uid);
        if (!am) {
          am = new THREE.Group();
          if (atk.kind === 'fireball') {
            const rockCore = new THREE.Mesh(sharedGeos.craggyRock, moltenCrustMat);
            rockCore.scale.setScalar(0.68);
            rockCore.name = 'spin';
            const solarHeart = new THREE.Mesh(sharedGeos.sphere, fireCoreMat);
            solarHeart.scale.setScalar(1.08);
            const flameGroup = new THREE.Group();
            flameGroup.name = 'flameGroup';
            for (let f = 0; f < 3; f++) {
              const tongue = new THREE.Mesh(new THREE.ConeGeometry(0.18 - f * 0.03, 0.72 + f * 0.16, 7), fireFlameMat);
              tongue.rotation.z = -Math.PI / 2;
              tongue.position.set(0.32 + f * 0.1, (f - 1) * 0.09, (f % 2 === 0 ? 1 : -1) * 0.07);
              flameGroup.add(tongue);
            }
            const emberRing = new THREE.Mesh(sharedGeos.torusRing, goldMat);
            emberRing.scale.setScalar(1.18);
            emberRing.rotation.y = Math.PI / 2;
            emberRing.name = 'spin2';
            am.add(rockCore, solarHeart, flameGroup, emberRing);
          } else if (atk.kind === 'laser-high') {
            const emitter = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.34, 8), metalDarkMat);
            emitter.rotation.z = Math.PI / 2;
            emitter.position.x = 0.85;
            const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.85, 10), laserCoreMat);
            inner.rotation.z = Math.PI / 2;
            const sheath = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 1.8, 12), plasmaShellMat);
            sheath.rotation.z = Math.PI / 2;
            const ring1 = new THREE.Mesh(sharedGeos.torusInner, goldMat);
            ring1.rotation.y = Math.PI / 2;
            ring1.position.x = -0.5;
            ring1.name = 'spin';
            const ring2 = new THREE.Mesh(sharedGeos.torusInner, goldMat);
            ring2.rotation.y = Math.PI / 2;
            ring2.position.x = 0.4;
            ring2.name = 'spin2';
            am.add(emitter, inner, sheath, ring1, ring2);
          } else if (atk.kind === 'shockwave') {
            const crest = new THREE.Mesh(sharedGeos.craggyRock, moltenCrustMat);
            crest.scale.set(0.95, 0.56, 0.9);
            crest.position.y = 0.06;
            const crestRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.08, 8, 22), fireFlameMat);
            crestRing.rotation.x = Math.PI / 2;
            crestRing.position.y = -0.1;
            crestRing.name = 'spin';
            am.add(crest, crestRing);
          } else if (atk.kind === 'spiral-orb') {
            const crystal = new THREE.Mesh(sharedGeos.octa, plasmaArcMat);
            crystal.scale.setScalar(1.22);
            crystal.name = 'spin';
            const ringA = new THREE.Mesh(sharedGeos.torusRing, goldMat);
            ringA.scale.setScalar(1.32);
            ringA.name = 'spin2';
            const ringB = new THREE.Mesh(sharedGeos.torusInner, cyanGemMat);
            ringB.scale.setScalar(1.45);
            ringB.rotation.x = Math.PI / 2;
            ringB.name = 'spin';
            am.add(crystal, ringA, ringB);
          } else {
            const boulderRock = new THREE.Mesh(sharedGeos.craggyRock, graniteMat);
            boulderRock.scale.setScalar(0.95);
            boulderRock.name = 'spin';
            const magmaVeins = new THREE.Mesh(sharedGeos.craggyRock, moltenCrustMat);
            magmaVeins.scale.setScalar(0.84);
            magmaVeins.rotation.y = 0.7;
            am.add(boulderRock, magmaVeins);
          }
          scene.add(am);
          bossAttackMap.set(atk.uid, am);
        }
        am.position.set(toWorldX(atk.x), toWorldY(atk.y + atk.height * 0.5), 0);
        const sp = am.getObjectByName('spin');
        if (sp) {
          sp.rotation.z += dt * 7;
          sp.rotation.x += dt * 3.5;
        }
        const sp2 = am.getObjectByName('spin2');
        if (sp2) {
          sp2.rotation.y += dt * 9;
          sp2.rotation.x -= dt * 5;
        }
        const fg = am.getObjectByName('flameGroup');
        if (fg) {
          const flicker = 0.88 + Math.sin(s.animTime * 28 + atk.uid) * 0.22;
          fg.scale.set(flicker, 1 + Math.cos(s.animTime * 22) * 0.12, flicker);
        }
      });
      for (const [uid, am] of bossAttackMap) {
        if (!activeAttackIds.has(uid)) {
          scene.remove(am);
          disposeNonShared(am);
          bossAttackMap.delete(uid);
        }
      }

      // Cup at Level 1999-2000
      if (s.cupX !== null) {
        cupGroup.visible = true;
        cupGroup.position.set(toWorldX(s.cupX), 0, 0);
        cupGroup.rotation.y += dt * 1.6;
      } else {
        cupGroup.visible = false;
      }

      // Update Instanced 3D Particles (Zero GC!)
      particleInst.count = Math.min(PARTICLE_POOL, s.particles.length);
      for (let i = 0; i < particleInst.count; i++) {
        const p = s.particles[i];
        const fade = Math.max(0.05, 1 - p.life / p.maxLife);
        _dummy.position.set(p.x, p.y, p.z);
        _dummy.scale.setScalar(p.size * fade);
        _dummy.rotation.set(p.life * 4, p.life * 3, 0);
        _dummy.updateMatrix();
        particleInst.setMatrixAt(i, _dummy.matrix);
        _color.setHex(p.colorHex);
        particleInst.setColorAt(i, _color);
      }
      particleInst.instanceMatrix.needsUpdate = true;
      if (particleInst.instanceColor) particleInst.instanceColor.needsUpdate = true;

      renderer.render(scene, camera);

      // Draw crisp lightweight overlay text popups + level banner on transparent fxCanvas
      if (fxCtx) {
        const vw = fxViewport.width;
        const vh = fxViewport.height;
        const scaleX = vw / CANVAS_W;
        const scaleY = vh / CANVAS_H;
        fxCtx.save();
        fxCtx.scale(fxDpr, fxDpr);
        fxCtx.clearRect(0, 0, vw, vh);

        s.floatingTexts.forEach((ft) => {
          const alpha = Math.max(0, 1 - ft.life / ft.maxLife);
          const px = ft.x * scaleX;
          const py = ft.y * scaleY;
          fxCtx.save();
          fxCtx.globalAlpha = alpha;
          fxCtx.font = 'bold 16px Cairo, sans-serif';
          fxCtx.textAlign = 'center';
          fxCtx.fillStyle = '#090D1A';
          fxCtx.fillText(ft.text, px + 1, py + 1);
          fxCtx.fillStyle = ft.color;
          fxCtx.fillText(ft.text, px, py);
          fxCtx.restore();
        });

        if (s.levelFlashTimer > 0 && s.levelFlashText) {
          const bannerW = Math.min(440, vw * 0.9);
          fxCtx.save();
          fxCtx.globalAlpha = Math.min(1, s.levelFlashTimer);
          fxCtx.fillStyle = 'rgba(15, 23, 42, 0.88)';
          fxCtx.strokeStyle = biome.accent;
          fxCtx.lineWidth = 2;
          fxCtx.beginPath();
          fxCtx.roundRect(vw / 2 - bannerW / 2, 12, bannerW, 40, 12);
          fxCtx.fill();
          fxCtx.stroke();
          fxCtx.fillStyle = '#FFFFFF';
          fxCtx.font = vw < 460 ? 'bold 13px Cairo, sans-serif' : 'bold 15px Cairo, sans-serif';
          fxCtx.textAlign = 'center';
          fxCtx.textBaseline = 'middle';
          fxCtx.fillText(s.levelFlashText, vw / 2, 32);
          fxCtx.restore();
        }
        fxCtx.restore();
      }

      scheduleNextFrame(
        renderer,
        isSoftwareGl,
        tick,
        (id) => { timerId = id; },
        (id) => { rafId = id; },
      );
    };

    scheduleNextFrame(
      renderer,
      isSoftwareGl,
      tick,
      (id) => { timerId = id; },
      (id) => { rafId = id; },
    );

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      window.removeEventListener('resize', syncMountSize);
      window.removeEventListener('orientationchange', syncMountSize);
      resizeObs?.disconnect();

      trackTex.dispose();
      hazardTex.dispose();
      redHazardTex.dispose();
      cactusTex.dispose();
      dinoScaleTex.dispose();
      rockTex.dispose();
      magmaRockTex.dispose();
      moltenFireTex.dispose();
      plasmaTex.dispose();
      skyTexCache.forEach((tex) => tex.dispose());
      skyTexCache.clear();
      playerShotMap.forEach((sm) => disposeNonShared(sm));
      playerShotMap.clear();
      bossAttackMap.forEach((am) => disposeNonShared(am));
      bossAttackMap.clear();
      contactShadowTex.dispose();
      letterTexList.forEach((t) => t.dispose());
      letterMatCache.forEach((m) => m.dispose());
      moltenCrustMat.dispose();
      fireCoreMat.dispose();
      fireFlameMat.dispose();
      plasmaShellMat.dispose();
      plasmaArcMat.dispose();
      moteGeo.dispose();
      moteMat.dispose();
      ivoryMat.dispose();
      Object.values(sharedGeos).forEach((g) => g.dispose());
      disposeObject3D(scene);
      envTexture.dispose();
      renderer.dispose();
      mount.innerHTML = '';
    };
  }, [isEn, persistProgress, unlockProductById]);

  const currentBiome =
    gamePart === 'part2' ? getPart2BiomeForLevel(level) : getBiomeForLevel(level);
  const currentLvlStart = getScoreRequiredForLevel(level);
  const nextLvlScore = level >= MAX_LEVEL ? currentLvlStart + 1 : getScoreRequiredForLevel(level + 1);
  const levelProgressPct =
    level >= MAX_LEVEL
      ? 100
      : Math.min(
          100,
          Math.max(0, ((score - currentLvlStart) / Math.max(1, nextLvlScore - currentLvlStart)) * 100),
        );
  const cupProgressPct = Math.min(100, Math.round((level / MAX_LEVEL) * 100));

  const nextMissingIdx = collectedMask.findIndex((done) => !done);
  const localizedTargetName = currentTargetProduct
    ? getLocalizedProductFields(currentTargetProduct, lang).title
    : '';

  const cameraLabel =
    cameraMode === 'angled'
      ? isEn ? '3D Angled' : 'زاوية 3D'
      : cameraMode === 'chase'
        ? isEn ? '3D Chase' : 'منظور خلف البطل'
        : isEn ? '3D Side' : 'منظور جانبي';

  const isPart2Ui = gamePart === 'part2';

  return (
    <div className="space-y-4 sm:space-y-6">
      <div
        className={`rounded-[20px] sm:rounded-[24px] bg-gradient-to-r p-[2px] transition-colors ${
          isPart2Ui
            ? 'from-[#DC2626] via-[#991B1B] to-[#F97316] shadow-[0_24px_64px_-18px_rgba(220,38,38,0.45)]'
            : 'from-[#8B5CF6] via-[#EC4899] to-[#38BDF8] shadow-[0_24px_64px_-18px_rgba(168,85,247,0.38)]'
        }`}
      >
        <div
          ref={gameWrapperRef}
          className={
            isFullscreen
              ? `fixed inset-0 z-[9999] flex h-[100dvh] w-full flex-col justify-between overflow-y-auto overflow-x-hidden overscroll-none pt-[max(0.45rem,env(safe-area-inset-top))] pb-[max(0.45rem,env(safe-area-inset-bottom))] pl-[max(0.5rem,env(safe-area-inset-left))] pr-[max(0.5rem,env(safe-area-inset-right))] sm:p-4 text-white ${
                  isPart2Ui ? 'bg-[#120306]' : 'bg-[#070B16]'
                }`
              : `relative overflow-hidden rounded-[18px] sm:rounded-[22px] p-2.5 sm:p-6 text-white ${
                  isPart2Ui ? 'bg-[#140508]' : 'bg-[#0B0D18]'
                }`
          }
        >
          {/* Part 1 / Part 2 Switcher Tabs */}
          <div
            className={`${
              isFullscreen && gameState === 'PLAYING' ? 'hidden' : 'flex'
            } mb-2 flex-wrap items-center justify-between gap-1.5 sm:gap-2 rounded-xl border border-white/10 bg-black/30 p-1.5`}
          >
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => switchGamePart('part1')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap ${
                  !isPart2Ui
                    ? 'bg-gradient-to-r from-[#0EA5E9] to-[#8B5CF6] text-white shadow-[0_0_16px_rgba(56,189,248,0.4)]'
                    : 'bg-white/5 text-[#CBD5E1] hover:bg-white/10'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isEn ? 'Part 1: Classic 3D' : 'الجزء الأول: العالم الكلاسيكي 3D'}</span>
              </button>

              <button
                type="button"
                onClick={() => switchGamePart('part2')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap ${
                  isPart2Ui
                    ? 'bg-gradient-to-r from-[#DC2626] via-[#E11D48] to-[#F97316] text-white shadow-[0_0_20px_rgba(220,38,38,0.5)]'
                    : 'border border-[#EF4444]/40 bg-[#450A0A]/50 text-[#FECACA] hover:bg-[#7F1D1D]/70'
                }`}
              >
                {part2Unlocked ? (
                  <Unlock className="h-3.5 w-3.5 text-[#FEF08A]" aria-hidden="true" />
                ) : (
                  <Lock className="h-3.5 w-3.5 text-[#FCA5A5]" aria-hidden="true" />
                )}
                <span>
                  {isEn
                    ? 'Part 2: Crimson Red Edition'
                    : 'الجزء الثاني: الجحيم القرمزي (الأحمر)'}
                </span>
                {!part2Unlocked && (
                  <span className="rounded bg-black/40 px-1.5 py-0.5 text-[10px] font-bold text-[#FDE047]">
                    {isEn ? 'Locked' : 'مغلق'}
                  </span>
                )}
              </button>
            </div>

            <div className="hidden sm:block text-[11px] font-semibold text-[#CBD5E1] px-2">
              {isPart2Ui
                ? isEn
                  ? '6 New Beasts · 5 Crimson Bosses · 4 New Traps'
                  : '6 كائنات جديدة · 5 زعماء قرمزيين · 4 فخاخ حصرية'
                : isEn
                  ? 'Original 3D World · Best Lv.' + bestLevel
                  : `العالم الأصلي 3D · أعلى وصول: ${bestLevel}`}
            </div>
          </div>

          {/* Top Game HUD */}
          <div
            className={`${
              isFullscreen ? 'mb-1 pb-1 sm:mb-2 sm:pb-2' : 'mb-2.5 sm:mb-3 pb-2.5 sm:pb-3.5'
            } flex flex-wrap items-center justify-between gap-1.5 sm:gap-3 border-b border-white/10`}
          >
            <div className="flex flex-wrap items-center gap-2 sm:gap-5">
              <div>
                <div className={`${isFullscreen ? 'hidden sm:flex' : 'flex'} flex-wrap items-center gap-1.5 text-[10px] sm:text-[11px] font-medium text-[#A5B4FC]`}>
                  <span>{isEn ? currentBiome.nameEn : currentBiome.nameAr}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-[#FACC15] font-bold">
                    <Trophy className="h-3 w-3" aria-hidden="true" />
                    <span>{cupProgressPct}% {isEn ? 'to Cup' : 'نحو الكأس'}</span>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-[#FDA4AF] font-bold tabular-nums">
                    <Skull className="h-3 w-3" aria-hidden="true" />
                    <span>
                      {isEn
                        ? `Boss Lv.${bossHud ? bossHud.milestone : Math.min(2000, (Math.floor(level / 100) + 1) * 100)}`
                        : `الزعيم: ${bossHud ? bossHud.milestone : Math.min(2000, (Math.floor(level / 100) + 1) * 100)}`}
                    </span>
                  </span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className={`font-display ${isFullscreen ? 'text-sm sm:text-2xl' : 'text-base sm:text-2xl'} font-extrabold text-white tabular-nums`}>
                    {isEn ? `Level ${level} / 2,000` : `المستوى ${level} / 2,000`}
                  </span>
                </div>
                <div className="mt-1 h-1.5 w-28 sm:w-44 overflow-hidden rounded-full bg-white/15">
                  <div
                    ref={levelBarRef}
                    className={`h-full rounded-full bg-gradient-to-r ${
                      isPart2Ui
                        ? 'from-[#EF4444] via-[#F97316] to-[#FACC15]'
                        : 'from-[#22D3EE] via-[#E879F9] to-[#FACC15]'
                    }`}
                    style={{ width: `${levelProgressPct}%` }}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:gap-3.5 text-[11px] sm:text-sm font-semibold tabular-nums">
                <div>
                  <span className="text-[#94A3B8]">{isEn ? 'Score:' : 'النقاط:'} </span>
                  <span ref={scoreSpanRef} className="text-[#FDE047] font-extrabold">{score.toLocaleString()}</span>
                </div>
                <span aria-hidden="true" className="text-white/20">·</span>
                <div>
                  <span className="text-[#94A3B8]">{isEn ? 'Best:' : 'أعلى:'} </span>
                  <span className="text-[#67E8F9] font-bold">{activeBestScore.toLocaleString()}</span>
                </div>
                <span aria-hidden="true" className="text-white/20">·</span>
                <div className="inline-flex items-center gap-0.5 sm:gap-1 text-[#FB7185]" title={isEn ? 'Lives' : 'القلوب'}>
                  {Array.from({ length: lives }).map((_, i) => (
                    <Heart key={i} className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-current" aria-hidden="true" />
                  ))}
                </div>
                {combo >= 2 && (
                  <>
                    <span aria-hidden="true" className="text-white/20">·</span>
                    <div className="inline-flex items-center gap-1 text-[#FB923C] font-extrabold">
                      <Flame className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                      <span>{combo}×</span>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={cycleCameraMode}
                title={isEn ? 'Switch 3D Camera Angle (C)' : 'تبديل زاوية الكاميرا ثلاثية الأبعاد'}
                className="inline-flex h-9 sm:h-10 items-center gap-1.5 rounded-lg border border-[#A855F7]/45 bg-[#A855F7]/15 px-2.5 sm:px-3 text-xs font-bold text-[#E9D5FF] transition-colors hover:bg-[#A855F7]/30 whitespace-nowrap"
              >
                <Camera className="h-4 w-4 text-[#E879F9]" aria-hidden="true" />
                <span>{cameraLabel}</span>
              </button>

              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? (isEn ? 'Exit Fullscreen' : 'إلغاء ملء الشاشة') : (isEn ? 'Fullscreen' : 'ملء الشاشة')}
                className={`inline-flex h-9 sm:h-10 items-center gap-1.5 rounded-lg border px-2.5 sm:px-3 text-xs font-bold transition-colors ${
                  isFullscreen
                    ? 'border-[#22D3EE] bg-[#22D3EE]/20 text-[#67E8F9]'
                    : 'border-white/15 bg-white/5 text-white hover:bg-white/15'
                }`}
              >
                {isFullscreen ? (
                  <Minimize2 className="h-4 w-4 text-[#67E8F9]" aria-hidden="true" />
                ) : (
                  <Maximize2 className="h-4 w-4 text-[#22D3EE]" aria-hidden="true" />
                )}
                <span className={isFullscreen ? 'inline' : 'hidden sm:inline'}>
                  {isFullscreen ? (isEn ? 'Exit' : 'تصغير') : (isEn ? 'Fullscreen' : 'ملء الشاشة')}
                </span>
              </button>

              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? (isEn ? 'Unmute sound' : 'تشغيل الصوت') : (isEn ? 'Mute sound' : 'كتم الصوت')}
                className="inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white transition-colors hover:bg-white/15"
              >
                {isMuted ? (
                  <VolumeX className="h-4 w-4 text-[#FDA4AF]" aria-hidden="true" />
                ) : (
                  <Volume2 className="h-4 w-4 text-[#67E8F9]" aria-hidden="true" />
                )}
              </button>

              {(gameState === 'PLAYING' || gameState === 'PAUSED') && (
                <button
                  type="button"
                  onClick={togglePause}
                  className="inline-flex h-9 sm:min-h-[40px] items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2.5 sm:px-3.5 py-1.5 text-xs sm:text-sm font-bold text-white transition-colors hover:bg-white/15 whitespace-nowrap"
                >
                  {gameState === 'PAUSED' ? (
                    <>
                      <Play className="h-4 w-4 text-[#34D399]" aria-hidden="true" />
                      <span>{isEn ? 'Resume' : 'متابعة'}</span>
                    </>
                  ) : (
                    <>
                      <Pause className="h-4 w-4 text-[#FBBF24]" aria-hidden="true" />
                      <span className="hidden sm:inline">{isEn ? 'Pause' : 'إيقاف'}</span>
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                disabled={isPart2Ui && !part2Unlocked}
                onClick={() => startNewRun()}
                className={`inline-flex h-9 sm:min-h-[40px] items-center gap-1.5 rounded-lg px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
                  isPart2Ui && !part2Unlocked
                    ? 'bg-white/10 text-white/40 cursor-not-allowed'
                    : 'bg-[#FF9900] text-[#18181B] hover:bg-[#F59E0B]'
                }`}
              >
                <RotateCcw className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                <span>{isEn ? 'Restart' : 'إعادة البدء'}</span>
              </button>
            </div>
          </div>

          {/* Product Word Mission Bar + Active Power-Ups */}
          <div
            className={`${
              isFullscreen ? 'mb-1.5 px-2 py-1 sm:mb-2.5 sm:px-3.5 sm:py-2' : 'mb-2.5 sm:mb-3.5 px-2.5 py-2 sm:px-3.5 sm:py-2.5'
            } flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 rounded-xl border border-[#22D3EE]/25 bg-[#0F172A]`}
          >
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span className={`${isFullscreen ? 'hidden sm:inline' : 'inline'} text-[11px] sm:text-xs font-bold text-[#67E8F9]`}>
                {isEn ? 'Collect Letters:' : 'اجمع الحروف:'}
              </span>

              <div className="flex flex-wrap items-center gap-1 sm:gap-1.5" dir={isEn ? 'ltr' : 'rtl'}>
                {currentTargetLetters.map((char, idx) => {
                  const collected = collectedMask[idx];
                  const isNext = idx === nextMissingIdx;
                  return (
                    <span
                      key={`${missionIdx}-${idx}`}
                      className={`inline-flex h-7 min-w-[26px] sm:h-8 sm:min-w-[32px] items-center justify-center rounded-lg border px-1 font-display text-xs sm:text-sm font-extrabold transition-all ${
                        collected
                          ? 'border-[#FACC15] bg-[#FACC15] text-[#18181B] shadow-[0_0_12px_rgba(250,204,21,0.55)] scale-105'
                          : isNext
                            ? 'border-[#22D3EE] bg-[#164E63] text-[#67E8F9] ring-1 ring-[#22D3EE]'
                            : 'border-white/15 bg-white/5 text-white/50'
                      }`}
                    >
                      {char}
                    </span>
                  );
                })}
              </div>

              {localizedTargetName && (
                <span className="hidden sm:inline max-w-[200px] truncate text-xs text-[#CBD5E1]">
                  ({localizedTargetName})
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {shieldTime > 0 && (
                <span
                  className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] sm:text-xs font-bold tabular-nums ${
                    shieldTime <= 3
                      ? 'border-[#FB7185]/60 bg-[#E11D48]/30 text-[#FECDD3] animate-pulse'
                      : 'border-[#38BDF8]/40 bg-[#0284C7]/25 text-[#7DD3FC]'
                  }`}
                >
                  <Shield className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                  <span>{isEn ? `Shield ${shieldTime}s` : `درع ${shieldTime}ث`}</span>
                </span>
              )}
              {magnetTime > 0 && (
                <span className="inline-flex items-center gap-1 rounded-md border border-[#E879F9]/40 bg-[#9333EA]/25 px-2 py-0.5 text-[11px] sm:text-xs font-bold text-[#F5D0FE] tabular-nums">
                  <Magnet className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                  <span>{magnetTime}s</span>
                </span>
              )}
              {turboTime > 0 && (
                <span className="inline-flex items-center gap-1 rounded-md border border-[#F97316]/40 bg-[#EA580C]/25 px-2 py-0.5 text-[11px] sm:text-xs font-bold text-[#FED7AA] tabular-nums">
                  <Zap className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                  <span>{turboTime}s</span>
                </span>
              )}
              {doubleTime > 0 && (
                <span className="inline-flex items-center gap-1 rounded-md border border-[#34D399]/40 bg-[#059669]/25 px-2 py-0.5 text-[11px] sm:text-xs font-bold text-[#A7F3D0] tabular-nums">
                  <span>2×</span>
                  <span>{doubleTime}s</span>
                </span>
              )}
              {lowGTime > 0 && (
                <span className="inline-flex items-center gap-1 rounded-md border border-[#99F6E4]/40 bg-[#0D9488]/25 px-2 py-0.5 text-[11px] sm:text-xs font-bold text-[#99F6E4] tabular-nums">
                  <Feather className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                  <span>{lowGTime}s</span>
                </span>
              )}
              {slowMoTime > 0 && (
                <span className="inline-flex items-center gap-1 rounded-md border border-[#93C5FD]/40 bg-[#1D4ED8]/25 px-2 py-0.5 text-[11px] sm:text-xs font-bold text-[#BFDBFE] tabular-nums">
                  <Hourglass className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                  <span>{slowMoTime}s</span>
                </span>
              )}

              <button
                type="button"
                onClick={() => setMissionIdx((prev) => (prev + 1) % activeMissions.length)}
                className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2 py-1 text-[11px] sm:text-xs font-semibold text-[#CBD5E1] transition-colors hover:bg-white/15 hover:text-white whitespace-nowrap"
              >
                <RefreshCw className="h-3 w-3" aria-hidden="true" />
                <span>{isEn ? 'Switch' : 'تبديل'}</span>
              </button>
            </div>
          </div>

          {/* 3D WebGL Stage Container (Full Mobile Support + Edge-to-Edge Fullscreen) */}
          <div
            onPointerDown={handleStagePointerDown}
            onPointerMove={handleStagePointerMove}
            onPointerUp={handleStagePointerUp}
            onPointerCancel={handleStagePointerUp}
            onPointerLeave={handleStagePointerUp}
            onContextMenu={(e) => e.preventDefault()}
            className={`relative overflow-hidden rounded-xl border border-white/15 bg-[#090B14] cursor-pointer touch-none select-none ${
              isFullscreen
                ? 'flex-1 min-h-[210px] sm:min-h-[260px] w-full'
                : 'w-full min-h-[340px] sm:min-h-[260px] h-[44vh] max-h-[440px] sm:h-auto sm:max-h-none sm:aspect-[960/380]'
            }`}
          >
            {/* Isolated Three.js WebGL Mount (Always fills 100% of stage) */}
            <div
              ref={webglMountRef}
              className="absolute inset-0 h-full w-full"
            />

            {/* Crisp Floating Text & Level Banner Overlay Canvas */}
            <canvas
              ref={fxCanvasRef}
              className="pointer-events-none absolute inset-0 h-full w-full"
            />

            {/* Active 3D Boss Health Bar Overlay */}
            {bossHud && gameState === 'PLAYING' && (
              <div
                className={`pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 z-10 w-[min(92%,470px)] rounded-xl border bg-[#090B16]/90 px-3 py-2 backdrop-blur-sm transition-colors ${
                  bossHud.enraged
                    ? 'border-[#FB7185] shadow-[0_0_28px_rgba(244,63,94,0.52)]'
                    : 'border-[#F43F5E]/60 shadow-[0_0_24px_rgba(244,63,94,0.35)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs font-extrabold">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Skull className="h-4 w-4 text-[#FB7185] shrink-0" aria-hidden="true" />
                    <span className="truncate text-white">
                      {isEn ? bossHud.nameEn : bossHud.nameAr}
                    </span>
                    <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-[#E2E8F0]">
                      {bossHud.enraged
                        ? (isEn ? 'PHASE 2' : 'طور 2')
                        : (isEn ? 'PHASE 1' : 'طور 1')}
                    </span>
                    {bossHud.shielded && (
                      <span className="rounded bg-[#0284C7]/45 border border-[#38BDF8]/60 px-1.5 py-0.5 text-[10px] text-[#7DD3FC]">
                        {isEn ? 'SHIELD! [E]/ORB' : 'درع! القدرة/الكرة'}
                      </span>
                    )}
                    {bossHud.enraged && (
                      <span className="rounded bg-[#E11D48]/45 border border-[#FB7185]/60 px-1.5 py-0.5 text-[10px] text-[#FDA4AF]">
                        {isEn ? 'RAGE' : 'غضب!'}
                      </span>
                    )}
                  </div>
                  <span className="text-[#FDE047] tabular-nums shrink-0">
                    {bossHud.hp} / {bossHud.maxHp}
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-white/15">
                  <div
                    className={`h-full rounded-full transition-all duration-150 ${
                      bossHud.shielded
                        ? 'bg-gradient-to-r from-[#38BDF8] to-[#22D3EE]'
                        : bossHud.enraged
                          ? 'bg-gradient-to-r from-[#DC2626] via-[#F43F5E] to-[#FB923C]'
                          : 'bg-gradient-to-r from-[#F43F5E] via-[#F97316] to-[#FACC15]'
                    }`}
                    style={{ width: `${Math.max(0, Math.min(100, (bossHud.hp / Math.max(1, bossHud.maxHp)) * 100))}%` }}
                  />
                </div>
              </div>
            )}

            {/* Overlay 0: YouTube Follow Gate for Locked Part 2 */}
            {isPart2Ui && !part2Unlocked && (
              <div
                onPointerDown={(e) => e.stopPropagation()}
                className="absolute inset-0 overflow-y-auto z-30 flex flex-col items-center justify-center bg-[#180408]/95 p-4 sm:p-6 text-center cursor-default"
              >
                <div className="inline-flex items-center gap-2 rounded-full border border-[#EF4444]/60 bg-[#7F1D1D]/50 px-3.5 py-1 text-xs font-extrabold text-[#FECACA]">
                  <Lock className="h-3.5 w-3.5 text-[#FACC15]" aria-hidden="true" />
                  <span>{isEn ? 'PART 2 CRIMSON EDITION LOCKED' : 'الجزء الثاني الأحمر مغلق'}</span>
                </div>

                <h3 className="mt-3 font-display text-2xl sm:text-4xl font-extrabold text-white">
                  {isEn ? 'Follow Me to Unlock Part 2' : 'تابعني لفتح الجزء الثاني'}
                </h3>

                <p className="mt-1.5 max-w-lg text-xs sm:text-sm text-[#FCA5A5]">
                  {isEn
                    ? 'Enter our YouTube channel @omnimarket-shop, hit Subscribe, then return here to automatically unlock the full Crimson Red Part 2 world (6 new beasts, 5 bosses & 4 red traps)!'
                    : 'ادخل إلى قناتي على يوتيوب واشترك بها، وعند عودتك ستتعرف الخوارزمية تلقائياً وتفتح لك الجزء الثاني الأحمر بالكامل مع 6 حيوانات جديدة و5 زعماء و4 فخاخ قرمزية!'}
                </p>

                <a
                  href={YOUTUBE_CHANNEL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleYouTubeVisitStart}
                  className="mt-4 inline-flex min-h-[48px] items-center gap-2.5 rounded-xl bg-gradient-to-r from-[#DC2626] via-[#EF4444] to-[#E11D48] px-6 py-3 text-sm sm:text-base font-extrabold text-white shadow-[0_0_28px_rgba(239,68,68,0.6)] transition-transform hover:scale-105"
                >
                  <Youtube className="h-5 w-5" aria-hidden="true" />
                  <span>
                    {isEn
                      ? 'Follow on YouTube (@omnimarket-shop)'
                      : 'تابعني لفتح الجزء الثاني (youtube.com/@omnimarket-shop)'}
                  </span>
                  <ExternalLink className="h-4 w-4 opacity-80" aria-hidden="true" />
                </a>

                {part2VerifyState === 'WAITING_CHANNEL' && (
                  <div className="mt-4 max-w-md rounded-xl border border-[#FACC15]/50 bg-[#450A0A]/80 px-4 py-2.5 text-xs sm:text-sm text-[#FEF08A]">
                    <p className="font-bold">
                      {isEn
                        ? 'Channel opened! Subscribe on YouTube and switch back here — Part 2 will unlock automatically.'
                        : 'تم فتح القناة! اشترك الآن في يوتيوب ثم عُد إلى هذه الصفحة وسيتم فتح الجزء الثاني تلقائياً...'}
                    </p>
                    {part2CanManualConfirm && (
                      <button
                        type="button"
                        onClick={completePart2Unlock}
                        className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-[#10B981] px-4 py-1.5 text-xs font-extrabold text-[#052E16] hover:bg-[#34D399]"
                      >
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {isEn ? 'I Subscribed — Unlock Part 2 Now' : 'اشتركت في القناة — افتح الجزء الثاني الآن'}
                        </span>
                      </button>
                    )}
                  </div>
                )}

                {part2VerifyState === 'TOO_FAST' && (
                  <div className="mt-4 max-w-md rounded-xl border border-[#FB7185]/60 bg-[#4C0519]/90 px-4 py-2.5 text-xs sm:text-sm font-bold text-[#FECDD3]">
                    {isEn
                      ? 'You returned too quickly! Please open the YouTube channel above, click Subscribe, and return after a few seconds.'
                      : 'عدت سريعاً جداً قبل إتمام المتابعة! يرجى الدخول إلى رابط القناة بالأعلى والضغط على اشتراك ثم العودة بعد ثوانٍ لفتح الجزء الثاني.'}
                  </div>
                )}
              </div>
            )}

            {/* Overlay 1: Title Menu */}
            {gameState === 'TITLE_MENU' && (part2Unlocked || !isPart2Ui) && (
              <div
                onPointerDown={(e) => e.stopPropagation()}
                className={`absolute inset-0 overflow-y-auto z-20 flex flex-col items-center justify-start sm:justify-center p-3.5 sm:p-6 text-center cursor-default ${
                  isPart2Ui ? 'bg-[#190408]/92' : 'bg-[#070B16]/90'
                }`}
              >
                <div
                  className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                    isPart2Ui ? 'text-[#FCA5A5]' : 'text-[#67E8F9]'
                  }`}
                >
                  <Trophy className="h-4 w-4 text-[#FACC15]" aria-hidden="true" />
                  <span>
                    {isPart2Ui
                      ? isEn
                        ? `Part 2 Crimson 3D · 2,000 Red Levels · Best: Level ${part2BestLevel}`
                        : `الجزء الثاني الأحمر 3D · 2,000 مستوى جديد · أعلى وصول: ${part2BestLevel}`
                      : isEn
                        ? `3D Edition · 2,000 Levels & Golden Cup · Best: Level ${bestLevel}`
                        : `الإصدار ثلاثي الأبعاد 3D · 2,000 مستوى وكأس البطولة · أعلى وصول: ${bestLevel}`}
                  </span>
                </div>

                <h3
                  className={`mt-1 font-display text-xl sm:text-4xl font-extrabold bg-clip-text text-transparent ${
                    isPart2Ui
                      ? 'bg-gradient-to-r from-[#FECACA] via-[#EF4444] to-[#FACC15]'
                      : 'bg-gradient-to-r from-[#F0F9FF] via-[#FDE047] to-[#FB7185]'
                  }`}
                >
                  {isPart2Ui
                    ? isEn ? 'Part 2: Crimson Inferno 3D' : 'الجزء الثاني: الجحيم القرمزي الأحمر 3D'
                    : isEn ? 'Dino Rush 3D: The Cup Chase' : 'سباق الديناصور 3D إلى كأس الـ 2,000'}
                </h3>

                <p className="mt-1 max-w-xl text-[11px] sm:text-sm text-[#CBD5E1]">
                  {isPart2Ui
                    ? isEn
                      ? 'New Red Biomes, early lava chasms, 6 exclusive Crimson beasts with unique powers, and 5 fierce Crimson Bosses!'
                      : 'عالم أحمر بالكامل مع فخاخ وحفر حمم جديدة، 6 كائنات قرمزية بقدرات حصرية و5 زعماء أشد شراسة!'
                    : isEn
                      ? 'Switch 3D camera angles anytime! Tap screen to jump over obstacles or swipe down to slide under 3D laser gates and win the Cup at Level 2,000.'
                      : 'استمتع بسباق ثلاثي الأبعاد كامل مع إمكانية تغيير زاوية الكاميرا! اضغط الشاشة للقفز واسحب للأسفل للانبطاح تحت بوابات الليزر ثلاثية الأبعاد!'}
                </p>

                {/* Creature Selector */}
                <div className="mt-2.5 w-full max-w-2xl">
                  <div className="mb-1.5 flex items-center justify-center gap-2 text-[11px] font-bold text-[#94A3B8]">
                    <span>
                      {isPart2Ui
                        ? isEn ? 'Choose Crimson Beast & Power:' : 'اختر الوحش القرمزي وقدرته:'
                        : isEn ? 'Choose Beast & Special Ability:' : 'اختر الكائن الأسطوري وقدرته:'}
                    </span>
                    <span className={isPart2Ui ? 'text-[#FCA5A5]' : 'text-[#67E8F9]'}>
                      {isEn ? activeCreatureObj.abilityNameEn : activeCreatureObj.abilityNameAr}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {(isPart2Ui ? PART2_CREATURE_ROSTER : CREATURE_ROSTER).map((cr) => {
                      const unlocked = activeBestLevel >= cr.unlockLevel;
                      const isSel = isPart2Ui
                        ? selectedPart2Creature === cr.id
                        : selectedCreature === cr.id;
                      return (
                        <button
                          key={cr.id}
                          type="button"
                          disabled={!unlocked}
                          onClick={() =>
                            isPart2Ui
                              ? handleSelectPart2Creature(cr as Part2CreatureConfig)
                              : handleSelectCreature(cr as CreatureConfig)
                          }
                          className={`flex flex-col items-start rounded-lg border px-2.5 py-1.5 text-start transition-all ${
                            isSel
                              ? isPart2Ui
                                ? 'border-[#EF4444] bg-[#7F1D1D]/70 text-white shadow-[0_0_14px_rgba(239,68,68,0.45)]'
                                : 'border-[#22D3EE] bg-[#164E63]/70 text-white shadow-[0_0_14px_rgba(34,211,238,0.35)]'
                              : unlocked
                                ? 'border-white/15 bg-white/5 text-white hover:bg-white/15'
                                : 'border-white/5 bg-white/[0.03] text-white/40 cursor-not-allowed'
                          }`}
                        >
                          <div className="flex w-full items-center justify-between gap-1 text-[11px] font-extrabold">
                            <span className="inline-flex items-center gap-1.5 truncate">
                              <span
                                className="h-2.5 w-2.5 rounded-full shrink-0"
                                style={{ backgroundColor: cr.accentColor }}
                              />
                              <span className="truncate">{isEn ? cr.nameEn : cr.nameAr}</span>
                            </span>
                            {!unlocked && (
                              <span className="shrink-0 rounded bg-white/10 px-1 text-[9px] font-bold">
                                Lv.{cr.unlockLevel}
                              </span>
                            )}
                          </div>
                          <span className="mt-0.5 line-clamp-1 text-[9px] text-[#CBD5E1]/80">
                            {isEn ? cr.abilityDescEn : cr.abilityDescAr}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Dino Color Skin Picker */}
                <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
                  <span className="text-[11px] text-[#94A3B8] me-1">
                    {isEn ? 'Color Style:' : 'لون البطل:'}
                  </span>
                  {DINO_SKINS.map((sk) => {
                    const unlocked = activeBestLevel >= sk.unlockLevel;
                    return (
                      <button
                        key={sk.id}
                        type="button"
                        disabled={!unlocked}
                        onClick={() => handleSelectSkin(sk)}
                        className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] sm:text-xs font-bold transition-colors ${
                          selectedSkin === sk.id
                            ? isPart2Ui
                              ? 'bg-[#EF4444] text-white'
                              : 'bg-[#22D3EE] text-[#090D1A]'
                            : unlocked
                              ? 'bg-white/10 text-white hover:bg-white/20'
                              : 'bg-white/5 text-white/35 cursor-not-allowed'
                        }`}
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: sk.id === 'emerald' ? activeCreatureObj.baseBody : sk.body }}
                        />
                        <span>{isEn ? sk.nameEn : sk.nameAr}</span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => startNewRun()}
                  className={`mt-3.5 inline-flex min-h-[42px] items-center gap-2 rounded-lg px-6 py-2 text-sm sm:text-base font-extrabold transition-transform hover:scale-105 whitespace-nowrap ${
                    isPart2Ui
                      ? 'bg-gradient-to-r from-[#DC2626] to-[#F97316] text-white shadow-[0_0_24px_rgba(239,68,68,0.45)]'
                      : 'bg-[#FF9900] text-[#18181B] shadow-[0_0_24px_rgba(255,153,0,0.4)] hover:bg-[#F59E0B]'
                  }`}
                >
                  <Play className="h-5 w-5" aria-hidden="true" />
                  <span>
                    {isPart2Ui
                      ? isEn ? 'Play Crimson Part 2' : 'ابدأ الجزء الثاني الأحمر'
                      : isEn ? 'Play in 3D' : 'ابدأ اللعب ثلاثي الأبعاد'}
                  </span>
                </button>
              </div>
            )}

            {/* Overlay 2: Paused */}
            {gameState === 'PAUSED' && (
              <div
                onPointerDown={(e) => e.stopPropagation()}
                className="z-20 absolute inset-0 flex flex-col items-center justify-center bg-[#070B16]/88 p-4 text-center cursor-default"
              >
                <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                  {isEn ? 'Game Paused' : 'اللعبة متوقفة مؤقتاً'}
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-[#CBD5E1]">
                  {isEn
                    ? `Level ${level} · Score ${score.toLocaleString()}`
                    : `المستوى ${level} · النقاط ${score.toLocaleString()}`}
                </p>
                <button
                  type="button"
                  onClick={togglePause}
                  className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#34D399] px-6 py-2.5 text-sm font-extrabold text-[#052E16] hover:bg-[#6EE7B7] whitespace-nowrap"
                >
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>{isEn ? 'Resume' : 'متابعة اللعب'}</span>
                </button>
              </div>
            )}

            {/* Overlay 3: Game Over */}
            {gameState === 'GAME_OVER' && (
              <div
                onPointerDown={(e) => e.stopPropagation()}
                className="absolute inset-0 overflow-y-auto z-20 flex flex-col items-center justify-center bg-[#14070B]/92 p-4 sm:p-6 text-center cursor-default"
              >
                <div className="text-xs font-bold text-[#FDA4AF]">
                  {isEn ? 'Obstacle Hit!' : 'انتهت الجولة!'}
                </div>
                <h3 className="mt-1 font-display text-xl sm:text-3xl font-extrabold text-white">
                  {isEn
                    ? `Reached Level ${level} / 2,000`
                    : `وصلت إلى المستوى ${level} من 2,000`}
                </h3>
                <div className="mt-2.5 flex flex-wrap items-center justify-center gap-3 sm:gap-4 text-xs sm:text-sm font-bold tabular-nums">
                  <span className="text-[#FDE047]">
                    {isEn ? `Score: ${score.toLocaleString()}` : `النقاط: ${score.toLocaleString()}`}
                  </span>
                  <span aria-hidden="true" className="text-white/25">·</span>
                  <span className="text-[#67E8F9]">
                    {isEn ? `Best: ${activeBestScore.toLocaleString()}` : `أفضل نتيجة: ${activeBestScore.toLocaleString()}`}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
                  {canFreeRevive && (
                    <button
                      type="button"
                      onClick={handleFreeRevive}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#10B981] px-4 sm:px-5 py-2 text-xs sm:text-sm font-extrabold text-[#052E16] shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-transform hover:scale-105 hover:bg-[#34D399] whitespace-nowrap"
                    >
                      <Heart className="h-4 w-4 fill-current" aria-hidden="true" />
                      <span>{isEn ? 'Free Second Chance' : 'فرصة ثانية مجانية'}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => startNewRun()}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#FF9900] px-5 sm:px-6 py-2 text-xs sm:text-sm font-extrabold text-[#18181B] shadow-[0_0_24px_rgba(255,153,0,0.4)] transition-transform hover:scale-105 hover:bg-[#F59E0B] whitespace-nowrap"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>{isEn ? 'Play Again' : 'العب مرة أخرى'}</span>
                  </button>
                </div>
              </div>
            )}

            {/* Overlay 4: Victory */}
            {gameState === 'VICTORY' && (
              <div
                onPointerDown={(e) => e.stopPropagation()}
                className="absolute inset-0 overflow-y-auto z-20 flex flex-col items-center justify-center bg-[#191204]/94 p-4 sm:p-6 text-center cursor-default"
              >
                <Award className="h-12 w-12 sm:h-14 sm:w-14 text-[#FACC15]" aria-hidden="true" />
                <h3 className="mt-2 font-display text-xl sm:text-4xl font-extrabold text-[#FDE047]">
                  {isEn
                    ? 'LEVEL 2,000 GOLDEN CUP CLAIMED!'
                    : 'مبارك! حصلت على كأس البطولة في المستوى 2,000!'}
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-[#FEF3C7]">
                  {isEn
                    ? `Final Score: ${score.toLocaleString()} · Unlocked Products: ${unlockedProducts.length}`
                    : `النتيجة النهائية: ${score.toLocaleString()} · المنتجات المكتشفة: ${unlockedProducts.length}`}
                </p>
                <button
                  type="button"
                  onClick={() => startNewRun()}
                  className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#FACC15] px-7 py-2.5 text-sm font-extrabold text-[#18181B] hover:bg-[#FDE047] whitespace-nowrap"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>{isEn ? 'Play Again from Level 1' : 'ابدأ تحدياً جديداً'}</span>
                </button>
              </div>
            )}
          </div>

          {/* Tactile Controls Bar */}
          <div className={`${isFullscreen ? 'mt-2 sm:mt-3' : 'mt-3 sm:mt-4'} flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2 sm:gap-3`}>
            <div className={`grid ${bossHud ? 'grid-cols-2 sm:flex' : 'grid-cols-3 sm:flex'} items-center gap-2 sm:gap-2.5`}>
              <button
                type="button"
                onContextMenu={(e) => e.preventDefault()}
                onPointerDown={(e) => {
                  e.preventDefault();
                  triggerJump();
                }}
                onPointerUp={cutJumpHeight}
                onPointerCancel={cutJumpHeight}
                className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border border-[#22D3EE]/50 bg-[#0F172A] px-2.5 sm:px-4 py-2.5 text-xs sm:text-sm font-extrabold text-[#67E8F9] active:scale-95 hover:bg-[#1E293B] select-none touch-none whitespace-nowrap"
              >
                <ArrowUp className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{isEn ? 'Jump' : 'اقفز'}</span>
              </button>

              <button
                type="button"
                onContextMenu={(e) => e.preventDefault()}
                onPointerDown={(e) => {
                  e.preventDefault();
                  setDucking(true);
                }}
                onPointerUp={() => setDucking(false)}
                onPointerLeave={() => setDucking(false)}
                onPointerCancel={() => setDucking(false)}
                className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border border-[#FB7185]/45 bg-[#190913] px-2.5 sm:px-4 py-2.5 text-xs sm:text-sm font-extrabold text-[#FECDD3] active:scale-95 hover:bg-[#2E1020] select-none touch-none whitespace-nowrap"
              >
                <ArrowDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{isEn ? 'Duck' : 'انبطح'}</span>
              </button>

              <button
                type="button"
                onContextMenu={(e) => e.preventDefault()}
                disabled={abilityCharge < 100 || gameState !== 'PLAYING'}
                onPointerDown={(e) => {
                  e.preventDefault();
                  triggerCreatureAbility();
                }}
                className={`relative overflow-hidden inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border px-2.5 sm:px-4 py-2.5 text-xs sm:text-sm font-extrabold select-none touch-none whitespace-nowrap transition-all ${
                  abilityCharge >= 100 && gameState === 'PLAYING'
                    ? 'border-[#FACC15] bg-gradient-to-r from-[#06B6D4] via-[#8B5CF6] to-[#EC4899] text-white shadow-[0_0_22px_rgba(236,72,153,0.55)] active:scale-95 hover:brightness-110'
                    : 'border-white/15 bg-white/5 text-white/70 cursor-not-allowed'
                }`}
              >
                <span
                  className="pointer-events-none absolute inset-y-0 start-0 bg-white/15 transition-all duration-150"
                  style={{ width: `${Math.min(100, abilityCharge)}%` }}
                />
                <Sparkles className="relative z-10 h-4 w-4 shrink-0 text-[#FDE047]" aria-hidden="true" />
                <span className="relative z-10">
                  {abilityCharge >= 100
                    ? `${isEn ? activeCreatureObj.abilityNameEn : activeCreatureObj.abilityNameAr} (E)`
                    : `${isEn ? activeCreatureObj.abilityNameEn : activeCreatureObj.abilityNameAr} ${abilityCharge}%`}
                </span>
              </button>

              {bossHud && (
                <button
                  type="button"
                  onContextMenu={(e) => e.preventDefault()}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    triggerBossFire();
                  }}
                  className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border border-[#FACC15]/70 bg-gradient-to-r from-[#EA580C] to-[#F59E0B] px-2.5 sm:px-4 py-2.5 text-xs sm:text-sm font-extrabold text-[#18181B] shadow-[0_0_20px_rgba(250,204,21,0.4)] active:scale-95 hover:brightness-110 select-none touch-none whitespace-nowrap"
                >
                  <Crosshair className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{isEn ? 'Blast Boss (F)' : 'أطلق (F)'}</span>
                </button>
              )}
            </div>

            <div className={`${isFullscreen ? 'hidden sm:flex' : 'flex'} flex-wrap items-center justify-between sm:justify-end gap-2 text-[11px] sm:text-xs text-[#94A3B8]`}>
              <span>
                {bossHud
                  ? isEn
                    ? 'Use Fire (F), Gold Orbs & Ability (E) to shatter Boss shields!'
                    : 'أطلق (F) واستخدم القدرة (E) والكرات الذهبية لكسر درع الزعيم!'
                  : isEn
                    ? 'Tap to Jump · Swipe down to Duck · Ability (E) charges over time'
                    : 'اضغط للقفز · اسحب للانبطاح · القدرة (E) تشحن بالوقت وتفتح كائنات 200-600'}
              </span>
              <span aria-hidden="true" className="hidden sm:inline">·</span>
              <span className="text-[#67E8F9] font-semibold tabular-nums">
                {isEn ? `Best Level: ${activeBestLevel}` : `أعلى وصول: المستوى ${activeBestLevel}`}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Mini Unlocked Store Products Shelf Directly Below the Game */}
      <div className="rounded-2xl border border-[#22D3EE]/30 bg-[#0F1322] p-4 sm:p-5">
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#FACC15]" aria-hidden="true" />
            <h3 className="font-display text-base sm:text-lg font-extrabold text-white">
              {isEn
                ? `Unlocked Products From Collected Letters (${unlockedProducts.length})`
                : `المنتجات المكتشفة بجمع الأحرف (${unlockedProducts.length})`}
            </h3>
          </div>
          {unlockedProducts.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setUnlockedProductIds([]);
                setLastUnlockedBannerId(null);
                try {
                  localStorage.removeItem(STORAGE_UNLOCKED_PRODUCTS_KEY);
                } catch {
                  // ignore
                }
              }}
              className="text-xs font-medium text-[#94A3B8] hover:text-white transition-colors"
            >
              {isEn ? 'Clear Collection' : 'مسح القائمة'}
            </button>
          )}
        </div>

        {unlockedProducts.length === 0 ? (
          <p className="py-3 text-center text-xs sm:text-sm text-[#94A3B8]">
            {isEn
              ? 'Jump during the 3D run to catch spinning letter cubes — completed store products will appear right here as mini cards!'
              : 'اقفز أثناء الجري ثلاثي الأبعاد لالتقاط مكعبات الأحرف، وعند إكمال الكلمة سيظهر لك المنتج هنا بحجم صغير مع سعره ورابط طلبه!'}
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {unlockedProducts.map((product) => {
              const localized = getLocalizedProductFields(product, lang, translatedCatalog);
              const isJustUnlocked = lastUnlockedBannerId === product.id;
              return (
                <article
                  key={product.id}
                  className={`flex items-center gap-3 rounded-xl border bg-[#161B2E] p-2.5 transition-all ${
                    isJustUnlocked
                      ? 'border-[#FACC15] shadow-[0_0_20px_rgba(250,204,21,0.3)]'
                      : 'border-white/10 hover:border-[#22D3EE]/50'
                  }`}
                >
                  <img
                    src={product.imageUrl}
                    alt={localized.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-14 w-14 shrink-0 rounded-lg bg-white object-contain p-1"
                  />

                  <div className="min-w-0 flex-1">
                    <h4 className="truncate text-xs font-bold text-white" title={localized.title}>
                      {localized.title}
                    </h4>
                    <p className="mt-0.5 text-xs font-extrabold text-[#FACC15] tabular-nums" dir="ltr">
                      {formatProductPrimaryPrice(product, lang, currency, liveFxRates)}
                    </p>
                    <div className="mt-1.5 flex items-center gap-1.5">
                      <a
                        href={product.affiliateUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded bg-[#FF9900] px-2 py-1 text-[11px] font-bold text-[#18181B] hover:bg-[#F59E0B] whitespace-nowrap"
                      >
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        <span>{isEn ? 'Order' : 'اطلب'}</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => onQuickViewProduct(product)}
                        className="inline-flex items-center gap-1 rounded border border-white/15 bg-white/5 px-2 py-1 text-[11px] font-semibold text-white hover:bg-white/15 whitespace-nowrap"
                      >
                        <Eye className="h-3 w-3" aria-hidden="true" />
                        <span>{isEn ? 'View' : 'عرض'}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
