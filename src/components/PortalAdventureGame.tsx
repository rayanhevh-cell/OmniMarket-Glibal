import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Award,
  Camera,
  CheckCircle2,
  DoorOpen,
  ExternalLink,
  Flame,
  Grid,
  Heart,
  KeyRound,
  Lock,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Shield,
  Snowflake,
  Sparkles,
  Star,
  Unlock,
  Volume2,
  VolumeX,
  Youtube,
  Zap,
} from 'lucide-react';
import { isArabicLang, type StoreLang } from '../data/i18n';
import {
  buildRedPortalStages,
  type PlatType,
  type PortalPart,
  type StageBot,
  type StageCheckpoint,
  type StageChaseSaw,
  type StageConfig,
  type StageFirePillar,
  type StageItem,
  type StageLaser,
  type StageLava,
  type StagePendulum,
  type StagePlat,
  type StageSaw,
  type StageSkyDrop,
  type StageSpike,
  type StageTeleporter,
  type StageTheme,
  type StageTurret,
  type StageWind,
  type StageWingDemon,
} from '../utils/portalRedContent';
import {
  applyStudioEnvironment,
  createBoltGeometry,
  createContactShadowTexture,
  createDisplacedRockGeometry,
  createHazardStripeTexture,
  createHeartGeometry,
  createPlatformDeckTexture,
  createRockFissureTexture,
  createSawbladeGeometry,
  createScenicSkyTexture,
  createStarGeometry,
  createStudioRenderer,
  detectSoftwareGl,
  disposeObject3D,
  scheduleNextFrame,
} from '../utils/threeHelpers';

type PortalGameState = 'STAGE_SELECT' | 'PLAYING' | 'PAUSED' | 'STAGE_CLEAR' | 'GAME_OVER' | 'ALL_CLEAR';

const THEMES: Record<'neon' | 'laser' | 'warp' | 'omega' | 'nightmare' | 'void', StageTheme> = {
  neon: {
    bgTop: '#070B19',
    bgBottom: '#10243E',
    gridColor: 'rgba(34, 211, 238, 0.08)',
    platFill: '#0F172A',
    platBorder: '#22D3EE',
    accent: '#22D3EE',
  },
  laser: {
    bgTop: '#160718',
    bgBottom: '#3B0F38',
    gridColor: 'rgba(244, 63, 94, 0.08)',
    platFill: '#1E112A',
    platBorder: '#F43F5E',
    accent: '#FB7185',
  },
  warp: {
    bgTop: '#0B0622',
    bgBottom: '#2A145E',
    gridColor: 'rgba(168, 85, 247, 0.09)',
    platFill: '#170E36',
    platBorder: '#A855F7',
    accent: '#C084FC',
  },
  omega: {
    bgTop: '#170E03',
    bgBottom: '#4A2B06',
    gridColor: 'rgba(250, 204, 21, 0.09)',
    platFill: '#1C1407',
    platBorder: '#FACC15',
    accent: '#FDE047',
  },
  nightmare: {
    bgTop: '#190307',
    bgBottom: '#450A14',
    gridColor: 'rgba(244, 63, 94, 0.11)',
    platFill: '#1D080D',
    platBorder: '#FB7185',
    accent: '#F43F5E',
  },
  void: {
    bgTop: '#050311',
    bgBottom: '#1E0B38',
    gridColor: 'rgba(56, 189, 248, 0.1)',
    platFill: '#0E0922',
    platBorder: '#E879F9',
    accent: '#38BDF8',
  },
};

function buildStages(): StageConfig[] {
  const groundY = 396;
  const stages: StageConfig[] = [
    // STAGE 1: First Portal
    {
      id: 1,
      nameAr: '1. البوابة الأولى',
      nameEn: '1. First Portal',
      hintAr: 'تحرك لليمين واقفز للوصول إلى بوابة الانتقال المضيئة!',
      hintEn: 'Move right and jump onto ledges to reach the glowing Portal!',
      worldWidth: 1320,
      worldHeight: 440,
      theme: THEMES.neon,
      spawn: { x: 64, y: groundY - 42 },
      portal: { x: 1210, y: groundY - 64 },
      platforms: [
        { id: 'p1', x: 0, y: groundY, w: 420, h: 44, type: 'solid' },
        { id: 'p2', x: 490, y: groundY - 40, w: 180, h: 24, type: 'solid' },
        { id: 'p3', x: 740, y: groundY - 88, w: 190, h: 24, type: 'solid' },
        { id: 'p4', x: 990, y: groundY, w: 330, h: 44, type: 'solid' },
      ],
      spikes: [],
      lava: [{ x: 420, y: groundY + 14, w: 570, h: 32 }],
      bots: [],
      saws: [],
      lasers: [],
      pendulums: [],
      winds: [],
      teleporters: [],
      items: [
        { id: 'i1', x: 260, y: groundY - 36, kind: 'jumpGem' },
        { id: 'i2', x: 580, y: groundY - 80, kind: 'star' },
        { id: 'i3', x: 835, y: groundY - 128, kind: 'star' },
        { id: 'i4', x: 1080, y: groundY - 44, kind: 'star' },
      ],
      checkpoints: [],
    },
    // STAGE 2: Twin Spikes
    {
      id: 2,
      nameAr: '2. الأشواك المزدوجة',
      nameEn: '2. Twin Spikes',
      hintAr: 'استخدم القفز المزدوج أو الاندفاع (Dash) لتجاوز الأشواك!',
      hintEn: 'Use Double Jump or Dash to clear spike traps cleanly!',
      worldWidth: 1460,
      worldHeight: 440,
      theme: THEMES.neon,
      spawn: { x: 60, y: groundY - 42 },
      portal: { x: 1350, y: groundY - 64 },
      platforms: [
        { id: 'p1', x: 0, y: groundY, w: 560, h: 44, type: 'solid' },
        { id: 'p2', x: 630, y: groundY - 60, w: 220, h: 24, type: 'solid' },
        { id: 'p3', x: 690, y: groundY - 155, w: 120, h: 20, type: 'bounce' },
        { id: 'p4', x: 930, y: groundY, w: 530, h: 44, type: 'solid' },
      ],
      spikes: [
        { x: 260, y: groundY - 16, w: 64, h: 16 },
        { x: 710, y: groundY - 76, w: 48, h: 16 },
        { x: 1090, y: groundY - 16, w: 80, h: 16 },
      ],
      lava: [
        { x: 560, y: groundY + 14, w: 370, h: 32 },
      ],
      bots: [],
      saws: [],
      lasers: [],
      pendulums: [],
      winds: [],
      teleporters: [],
      items: [
        { id: 'i1', x: 292, y: groundY - 76, kind: 'star' },
        { id: 'i2', x: 750, y: groundY - 210, kind: 'star' },
        { id: 'i3', x: 1130, y: groundY - 82, kind: 'star' },
        { id: 'i4', x: 990, y: groundY - 38, kind: 'jumpGem' },
      ],
      checkpoints: [],
    },
    // STAGE 3: Sentry Patrol
    {
      id: 3,
      nameAr: '3. الحراس الآليون',
      nameEn: '3. Sentry Patrol',
      hintAr: 'اقفز فوق رأس الروبوت الحارس لسحقه والحصول على قفزة مرتفعة!',
      hintEn: 'Jump directly onto a Sentry Bot head to smash it and bounce!',
      worldWidth: 1520,
      worldHeight: 440,
      theme: THEMES.neon,
      spawn: { x: 60, y: groundY - 42 },
      portal: { x: 1410, y: groundY - 144 },
      platforms: [
        { id: 'p1', x: 0, y: groundY, w: 640, h: 44, type: 'solid' },
        { id: 'p2', x: 710, y: groundY - 56, w: 320, h: 24, type: 'solid' },
        { id: 'p3', x: 1100, y: groundY - 80, w: 420, h: 44, type: 'solid' },
        { id: 'p4', x: 420, y: groundY - 115, w: 140, h: 20, type: 'solid' },
      ],
      spikes: [{ x: 1170, y: groundY - 96, w: 48, h: 16 }],
      lava: [{ x: 640, y: groundY + 14, w: 460, h: 32 }],
      bots: [
        { id: 'b1', x1: 240, x2: 560, y: groundY, speed: 95 },
        { id: 'b2', x1: 730, x2: 990, y: groundY - 56, speed: 115 },
        { id: 'b3', x1: 1240, x2: 1360, y: groundY - 80, speed: 95 },
      ],
      saws: [],
      lasers: [],
      pendulums: [],
      winds: [],
      teleporters: [],
      items: [
        { id: 'i1', x: 490, y: groundY - 155, kind: 'star' },
        { id: 'i2', x: 870, y: groundY - 102, kind: 'star' },
        { id: 'i3', x: 1310, y: groundY - 150, kind: 'star' },
        { id: 'i4', x: 190, y: groundY - 36, kind: 'shield' },
      ],
      checkpoints: [{ x: 740, y: groundY - 56 }],
    },
    // STAGE 4: Moving Bridges
    {
      id: 4,
      nameAr: '4. الجسور المتحركة',
      nameEn: '4. Moving Bridges',
      hintAr: 'اركب المنصات الطائرة بحذر للعبور فوق بحيرة الحمم!',
      hintEn: 'Ride the floating platforms across the glowing magma channel!',
      worldWidth: 1620,
      worldHeight: 440,
      theme: THEMES.neon,
      spawn: { x: 60, y: groundY - 42 },
      portal: { x: 1510, y: groundY - 64 },
      platforms: [
        { id: 'p1', x: 0, y: groundY, w: 280, h: 44, type: 'solid' },
        { id: 'm1', x: 350, y: groundY - 24, w: 120, h: 20, type: 'moving', moveDx: 150, moveSpeed: 1.8 },
        { id: 'p2', x: 670, y: groundY - 36, w: 210, h: 24, type: 'solid' },
        { id: 'm2', x: 960, y: groundY - 70, w: 120, h: 20, type: 'moving', moveDy: 55, moveSpeed: 2.1 },
        { id: 'm3', x: 1150, y: groundY - 45, w: 120, h: 20, type: 'moving', moveDx: 110, moveSpeed: 2.2 },
        { id: 'p3', x: 1410, y: groundY, w: 210, h: 44, type: 'solid' },
      ],
      spikes: [{ x: 750, y: groundY - 52, w: 48, h: 16 }],
      lava: [{ x: 280, y: groundY + 14, w: 1130, h: 32 }],
      bots: [],
      saws: [],
      lasers: [],
      pendulums: [],
      winds: [],
      teleporters: [],
      items: [
        { id: 'i1', x: 460, y: groundY - 82, kind: 'star' },
        { id: 'i2', x: 1020, y: groundY - 170, kind: 'star' },
        { id: 'i3', x: 1250, y: groundY - 102, kind: 'star' },
        { id: 'i4', x: 700, y: groundY - 74, kind: 'jumpGem' },
      ],
      checkpoints: [{ x: 830, y: groundY - 36 }],
    },
    // STAGE 5: Key Collector
    {
      id: 5,
      nameAr: '5. صياد مفاتيح البوابة',
      nameEn: '5. Portal Key Hunter',
      hintAr: 'اجمع المفتاحين الذهبيين لفتح بوابة المرحلة المغلقة!',
      hintEn: 'Collect both Golden Keys to unlock the sealed Portal!',
      worldWidth: 1640,
      worldHeight: 440,
      theme: THEMES.neon,
      spawn: { x: 60, y: groundY - 42 },
      portal: { x: 1530, y: groundY - 64 },
      platforms: [
        { id: 'p1', x: 0, y: groundY, w: 460, h: 44, type: 'solid' },
        { id: 'p2', x: 310, y: groundY - 115, w: 160, h: 20, type: 'solid' },
        { id: 'p3', x: 540, y: groundY - 68, w: 180, h: 22, type: 'bounce' },
        { id: 'p4', x: 790, y: groundY - 160, w: 220, h: 22, type: 'solid' },
        { id: 'p5', x: 820, y: groundY, w: 820, h: 44, type: 'solid' },
      ],
      spikes: [
        { x: 980, y: groundY - 16, w: 64, h: 16 },
        { x: 1240, y: groundY - 16, w: 64, h: 16 },
      ],
      lava: [{ x: 460, y: groundY + 14, w: 360, h: 32 }],
      bots: [
        { id: 'b1', x1: 210, x2: 430, y: groundY, speed: 100 },
        { id: 'b2', x1: 1060, x2: 1220, y: groundY, speed: 115 },
      ],
      saws: [],
      lasers: [],
      pendulums: [],
      winds: [],
      teleporters: [],
      items: [
        { id: 'k1', x: 385, y: groundY - 158, kind: 'key' },
        { id: 'k2', x: 900, y: groundY - 204, kind: 'key' },
        { id: 'i1', x: 630, y: groundY - 190, kind: 'star' },
        { id: 'i2', x: 1010, y: groundY - 82, kind: 'star' },
        { id: 'i3', x: 1380, y: groundY - 46, kind: 'star' },
      ],
      checkpoints: [{ x: 850, y: groundY }],
    },
    // STAGE 6: Laser Timing
    {
      id: 6,
      nameAr: '6. بوابات الليزر الموقوتة',
      nameEn: '6. Laser Timing Gates',
      hintAr: 'راقب إشارة التحذير الحمراء واعبر قبل انطلاق الليزر!',
      hintEn: 'Watch the warning beam and dash through while lasers cycle off!',
      worldWidth: 1680,
      worldHeight: 440,
      theme: THEMES.laser,
      spawn: { x: 60, y: groundY - 42 },
      portal: { x: 1570, y: groundY - 64 },
      platforms: [
        { id: 'p1', x: 0, y: groundY, w: 1680, h: 44, type: 'solid' },
        { id: 'p2', x: 420, y: groundY - 105, w: 160, h: 20, type: 'solid' },
        { id: 'p3', x: 860, y: groundY - 115, w: 190, h: 20, type: 'solid' },
        { id: 'p4', x: 1240, y: groundY - 105, w: 140, h: 20, type: 'solid' },
      ],
      spikes: [
        { x: 630, y: groundY - 16, w: 64, h: 16 },
        { x: 1090, y: groundY - 16, w: 64, h: 16 },
      ],
      lava: [],
      bots: [{ id: 'b1', x1: 710, x2: 1050, y: groundY, speed: 120 }],
      saws: [],
      lasers: [
        { x: 340, y1: 110, y2: groundY, cycle: 2.6, onTime: 1.3, offset: 0 },
        { x: 790, y1: 110, y2: groundY, cycle: 2.6, onTime: 1.3, offset: 1.1 },
        { x: 1190, y1: 110, y2: groundY, cycle: 2.4, onTime: 1.2, offset: 0.4 },
        { x: 1440, y1: 110, y2: groundY, cycle: 2.4, onTime: 1.2, offset: 1.5 },
      ],
      pendulums: [],
      winds: [],
      teleporters: [],
      items: [
        { id: 'i0', x: 200, y: groundY - 40, kind: 'shield' },
        { id: 'i1', x: 500, y: groundY - 148, kind: 'star' },
        { id: 'i2', x: 955, y: groundY - 158, kind: 'star' },
        { id: 'i3', x: 1310, y: groundY - 148, kind: 'star' },
      ],
      checkpoints: [{ x: 890, y: groundY - 115 }],
    },
    // STAGE 7: Spinning Saws
    {
      id: 7,
      nameAr: '7. نفق المناشير الدوارة',
      nameEn: '7. Spinning Saw Corridor',
      hintAr: 'تجنب المناشير الدوارة عبر القفز المزدوج والمنصات النطاطة!',
      hintEn: 'Evade patrolling neon saw blades with springs and well-timed leaps!',
      worldWidth: 1740,
      worldHeight: 440,
      theme: THEMES.laser,
      spawn: { x: 60, y: groundY - 42 },
      portal: { x: 1620, y: groundY - 164 },
      platforms: [
        { id: 'p1', x: 0, y: groundY, w: 540, h: 44, type: 'solid' },
        { id: 'p2', x: 620, y: groundY - 45, w: 380, h: 24, type: 'solid' },
        { id: 'p3', x: 1080, y: groundY, w: 300, h: 44, type: 'bounce' },
        { id: 'p4', x: 1420, y: groundY - 100, w: 320, h: 44, type: 'solid' },
      ],
      spikes: [],
      lava: [
        { x: 540, y: groundY + 14, w: 540, h: 32 },
        { x: 1380, y: groundY + 14, w: 60, h: 32 },
      ],
      bots: [],
      saws: [
        { x1: 240, y1: groundY - 26, x2: 460, y2: groundY - 26, r: 22, speed: 2.3 },
        { x1: 720, y1: groundY - 68, x2: 720, y2: groundY - 190, r: 22, speed: 2.8 },
        { x1: 910, y1: groundY - 190, x2: 910, y2: groundY - 68, r: 22, speed: 2.8 },
        { x1: 1210, y1: groundY - 140, x2: 1340, y2: groundY - 140, r: 24, speed: 2.6 },
      ],
      lasers: [],
      pendulums: [],
      winds: [],
      teleporters: [],
      items: [
        { id: 'i1', x: 350, y: groundY - 96, kind: 'star' },
        { id: 'i2', x: 815, y: groundY - 115, kind: 'star' },
        { id: 'i3', x: 1230, y: groundY - 220, kind: 'star' },
        { id: 'k1', x: 1470, y: groundY - 150, kind: 'key' },
      ],
      checkpoints: [{ x: 660, y: groundY - 45 }],
    },
    // STAGE 8: Wind Updrafts
    {
      id: 8,
      nameAr: '8. تيارات الهواء الصاعدة',
      nameEn: '8. Sky Wind Updrafts',
      hintAr: 'ادخل داخل الأعمدة الهوائية الزرقاء لتطير فوق الحفر والنار!',
      hintEn: 'Step into glowing cyan wind columns to soar effortlessly over lava!',
      worldWidth: 1760,
      worldHeight: 440,
      theme: THEMES.laser,
      spawn: { x: 60, y: groundY - 42 },
      portal: { x: 1640, y: groundY - 184 },
      platforms: [
        { id: 'p1', x: 0, y: groundY, w: 300, h: 44, type: 'solid' },
        { id: 'p2', x: 560, y: groundY - 120, w: 220, h: 24, type: 'solid' },
        { id: 'p3', x: 1020, y: groundY - 60, w: 210, h: 24, type: 'solid' },
        { id: 'p4', x: 1480, y: groundY - 120, w: 280, h: 44, type: 'solid' },
      ],
      spikes: [{ x: 650, y: groundY - 136, w: 48, h: 16 }],
      lava: [{ x: 300, y: groundY + 14, w: 1180, h: 32 }],
      bots: [],
      saws: [{ x1: 1120, y1: groundY - 90, x2: 1120, y2: groundY - 210, r: 20, speed: 2.5 }],
      lasers: [],
      pendulums: [],
      winds: [
        { x: 330, y: 120, w: 150, h: 285 },
        { x: 820, y: 110, w: 150, h: 295 },
        { x: 1265, y: 100, w: 165, h: 305 },
      ],
      teleporters: [],
      items: [
        { id: 'i1', x: 405, y: 190, kind: 'star' },
        { id: 'i2', x: 895, y: 165, kind: 'star' },
        { id: 'i3', x: 1345, y: 155, kind: 'star' },
        { id: 'i4', x: 1540, y: groundY - 165, kind: 'heart' },
      ],
      checkpoints: [{ x: 590, y: groundY - 120 }],
    },
    // STAGE 9: Crumbling Bridges
    {
      id: 9,
      nameAr: '9. الجسور المتهالكة',
      nameEn: '9. Crumbling Bridges',
      hintAr: 'الجسور البرتقالية تنهار بعد لمسها — اقفز بسرعة ولا تتوقف!',
      hintEn: 'Amber bridges shatter shortly after you step on them — keep moving!',
      worldWidth: 1800,
      worldHeight: 440,
      theme: THEMES.laser,
      spawn: { x: 60, y: groundY - 42 },
      portal: { x: 1680, y: groundY - 64 },
      platforms: [
        { id: 'p1', x: 0, y: groundY, w: 280, h: 44, type: 'solid' },
        { id: 'c1', x: 340, y: groundY - 24, w: 110, h: 20, type: 'crumble' },
        { id: 'c2', x: 510, y: groundY - 48, w: 110, h: 20, type: 'crumble' },
        { id: 'c3', x: 680, y: groundY - 72, w: 110, h: 20, type: 'crumble' },
        { id: 'p2', x: 860, y: groundY - 64, w: 220, h: 24, type: 'solid' },
        { id: 'c4', x: 1140, y: groundY - 48, w: 110, h: 20, type: 'crumble' },
        { id: 'c5', x: 1310, y: groundY - 24, w: 110, h: 20, type: 'crumble' },
        { id: 'p3', x: 1490, y: groundY, w: 310, h: 44, type: 'solid' },
      ],
      spikes: [],
      lava: [{ x: 280, y: groundY + 14, w: 1210, h: 32 }],
      bots: [{ id: 'b1', x1: 880, x2: 1050, y: groundY - 64, speed: 100 }],
      saws: [],
      lasers: [{ x: 1545, y1: 120, y2: groundY, cycle: 2.3, onTime: 1.15, offset: 0 }],
      pendulums: [],
      winds: [],
      teleporters: [],
      items: [
        { id: 'i1', x: 565, y: groundY - 96, kind: 'star' },
        { id: 'k1', x: 735, y: groundY - 122, kind: 'key' },
        { id: 'i2', x: 1195, y: groundY - 96, kind: 'star' },
        { id: 'i3', x: 1365, y: groundY - 76, kind: 'star' },
      ],
      checkpoints: [{ x: 940, y: groundY - 64 }],
    },
    // STAGE 10: Citadel Core
    {
      id: 10,
      nameAr: '10. قلب الحصن الأحمر',
      nameEn: '10. Crimson Citadel Core',
      hintAr: 'امزج بين القفز والاندفاع لجمع المفتاحين وفتح بوابة العالم الثاني!',
      hintEn: 'Combine Dash & Double Jump to grab both keys and clear World 2!',
      worldWidth: 1860,
      worldHeight: 440,
      theme: THEMES.laser,
      spawn: { x: 60, y: groundY - 42 },
      portal: { x: 1740, y: groundY - 64 },
      platforms: [
        { id: 'p1', x: 0, y: groundY, w: 420, h: 44, type: 'solid' },
        { id: 'm1', x: 480, y: groundY - 48, w: 120, h: 20, type: 'moving', moveDx: 120, moveSpeed: 2.1 },
        { id: 'p2', x: 760, y: groundY - 84, w: 280, h: 24, type: 'solid' },
        { id: 'c1', x: 1100, y: groundY - 56, w: 120, h: 20, type: 'crumble' },
        { id: 'p3', x: 1280, y: groundY, w: 580, h: 44, type: 'solid' },
        { id: 'p4', x: 1410, y: groundY - 130, w: 160, h: 20, type: 'solid' },
      ],
      spikes: [{ x: 1450, y: groundY - 16, w: 80, h: 16 }],
      lava: [{ x: 420, y: groundY + 14, w: 860, h: 32 }],
      bots: [
        { id: 'b1', x1: 790, x2: 1010, y: groundY - 84, speed: 120 },
      ],
      saws: [{ x1: 1330, y1: groundY - 42, x2: 1330, y2: groundY - 160, r: 21, speed: 2.6 }],
      lasers: [{ x: 310, y1: 110, y2: groundY, cycle: 2.4, onTime: 1.15, offset: 0 }],
      pendulums: [],
      winds: [],
      teleporters: [],
      items: [
        { id: 'k1', x: 900, y: groundY - 136, kind: 'key' },
        { id: 'k2', x: 1490, y: groundY - 175, kind: 'key' },
        { id: 'i1', x: 580, y: groundY - 110, kind: 'star' },
        { id: 'i2', x: 1160, y: groundY - 106, kind: 'star' },
        { id: 'i3', x: 1630, y: groundY - 52, kind: 'star' },
      ],
      checkpoints: [{ x: 800, y: groundY - 84 }, { x: 1310, y: groundY }],
    },
    // STAGE 11: Warp Pads
    {
      id: 11,
      nameAr: '11. منصات الانتقال الفضائي',
      nameEn: '11. Quantum Warp Pads',
      hintAr: 'قف على مربعات الانتقال البنفسجية لتتنقل فوراً بين الأبراج!',
      hintEn: 'Step onto glowing Teleporter Pads to warp instantly across barriers!',
      worldWidth: 1840,
      worldHeight: 440,
      theme: THEMES.warp,
      spawn: { x: 60, y: groundY - 42 },
      portal: { x: 1720, y: groundY - 64 },
      platforms: [
        { id: 'p1', x: 0, y: groundY, w: 460, h: 44, type: 'solid' },
        { id: 'wall1', x: 460, y: 110, w: 32, h: 300, type: 'solid' },
        { id: 'p2', x: 540, y: 170, w: 360, h: 24, type: 'solid' },
        { id: 'p3', x: 980, y: groundY, w: 340, h: 44, type: 'solid' },
        { id: 'wall2', x: 1320, y: 120, w: 32, h: 290, type: 'solid' },
        { id: 'p4', x: 1380, y: groundY, w: 460, h: 44, type: 'solid' },
      ],
      spikes: [{ x: 700, y: 154, w: 56, h: 16 }],
      lava: [{ x: 492, y: groundY + 14, w: 488, h: 32 }],
      bots: [{ id: 'b1', x1: 1030, x2: 1260, y: groundY, speed: 125 }],
      saws: [],
      lasers: [],
      pendulums: [],
      winds: [],
      teleporters: [
        { x: 380, y: groundY - 12, targetX: 590, targetY: 115, color: '#22D3EE' },
        { x: 1240, y: groundY - 12, targetX: 1430, targetY: groundY - 60, color: '#E879F9' },
      ],
      items: [
        { id: 'i1', x: 240, y: groundY - 44, kind: 'star' },
        { id: 'k1', x: 840, y: 125, kind: 'key' },
        { id: 'i2', x: 1130, y: groundY - 75, kind: 'star' },
        { id: 'i3', x: 1560, y: groundY - 50, kind: 'star' },
      ],
      checkpoints: [{ x: 1010, y: groundY }],
    },
    // STAGE 12: Pendulum Cavern
    {
      id: 12,
      nameAr: '12. كهف المطارق المتأرجحة',
      nameEn: '12. Pendulum Cavern',
      hintAr: 'توقّع تأرجح الكرات الشوكية العملاقة واعبر أسفلها بذكاء!',
      hintEn: 'Time your runs underneath the swinging spiked pendulums!',
      worldWidth: 1860,
      worldHeight: 440,
      theme: THEMES.warp,
      spawn: { x: 60, y: groundY - 42 },
      portal: { x: 1740, y: groundY - 64 },
      platforms: [
        { id: 'p1', x: 0, y: groundY, w: 1860, h: 44, type: 'solid' },
        { id: 'p2', x: 780, y: groundY - 110, w: 180, h: 20, type: 'solid' },
      ],
      spikes: [
        { x: 520, y: groundY - 16, w: 48, h: 16 },
        { x: 1200, y: groundY - 16, w: 64, h: 16 },
      ],
      lava: [],
      bots: [],
      saws: [],
      lasers: [],
      pendulums: [
        { ax: 360, ay: 60, len: 240, r: 24, maxAngle: 0.78, speed: 2.3, offset: 0 },
        { ax: 690, ay: 60, len: 240, r: 24, maxAngle: 0.78, speed: 2.4, offset: 1.5 },
        { ax: 1050, ay: 60, len: 240, r: 24, maxAngle: 0.82, speed: 2.5, offset: 0.7 },
        { ax: 1460, ay: 60, len: 240, r: 26, maxAngle: 0.84, speed: 2.7, offset: 2.1 },
      ],
      winds: [],
      teleporters: [],
      items: [
        { id: 'i0', x: 190, y: groundY - 40, kind: 'shield' },
        { id: 'i1', x: 360, y: groundY - 110, kind: 'star' },
        { id: 'i2', x: 870, y: groundY - 155, kind: 'star' },
        { id: 'i3', x: 1460, y: groundY - 115, kind: 'star' },
      ],
      checkpoints: [{ x: 830, y: groundY - 110 }],
    },
    // STAGE 13: Cyber Ice Track
    {
      id: 13,
      nameAr: '13. مسار الجليد المنزلق',
      nameEn: '13. Cyber Ice Track',
      hintAr: 'الجليد السماوي زلق جداً! استعد للقفز المبكر فوق الفجوات!',
      hintEn: 'Cyan ice platforms are super slippery — time your jumps early!',
      worldWidth: 1880,
      worldHeight: 440,
      theme: THEMES.warp,
      spawn: { x: 60, y: groundY - 42 },
      portal: { x: 1760, y: groundY - 64 },
      platforms: [
        { id: 'p1', x: 0, y: groundY, w: 300, h: 44, type: 'solid' },
        { id: 'ice1', x: 360, y: groundY - 22, w: 240, h: 22, type: 'ice' },
        { id: 'ice2', x: 680, y: groundY - 56, w: 250, h: 22, type: 'ice' },
        { id: 'p2', x: 1000, y: groundY - 30, w: 180, h: 22, type: 'bounce' },
        { id: 'ice3', x: 1240, y: groundY - 96, w: 280, h: 22, type: 'ice' },
        { id: 'p3', x: 1600, y: groundY, w: 280, h: 44, type: 'solid' },
      ],
      spikes: [{ x: 780, y: groundY - 72, w: 48, h: 16 }],
      lava: [{ x: 300, y: groundY + 14, w: 1300, h: 32 }],
      bots: [{ id: 'b1', x1: 1270, x2: 1490, y: groundY - 96, speed: 125 }],
      saws: [{ x1: 480, y1: groundY - 62, x2: 480, y2: groundY - 170, r: 20, speed: 2.6 }],
      lasers: [],
      pendulums: [],
      winds: [],
      teleporters: [],
      items: [
        { id: 'i1', x: 480, y: groundY - 110, kind: 'star' },
        { id: 'i2', x: 1090, y: groundY - 175, kind: 'star' },
        { id: 'i3', x: 1380, y: groundY - 155, kind: 'star' },
        { id: 'k1', x: 1550, y: groundY - 140, kind: 'key' },
      ],
      checkpoints: [{ x: 1040, y: groundY - 30 }],
    },
    // STAGE 14: Skyward Tower
    {
      id: 14,
      nameAr: '14. برج السماء العمودي',
      nameEn: '14. Skyward Spire',
      hintAr: 'اصعد نحو القمة عبر تيارات الهواء واجمع المفاتيح لفتح البوابة!',
      hintEn: 'Ascend skyward through wind currents and gather the Spire Keys!',
      worldWidth: 1640,
      worldHeight: 440,
      theme: THEMES.warp,
      spawn: { x: 60, y: groundY - 42 },
      portal: { x: 1510, y: 106 },
      platforms: [
        { id: 'p1', x: 0, y: groundY, w: 500, h: 44, type: 'solid' },
        { id: 'p2', x: 320, y: 270, w: 220, h: 20, type: 'solid' },
        { id: 'p3', x: 620, y: 190, w: 250, h: 20, type: 'moving', moveDx: 90, moveSpeed: 1.9 },
        { id: 'p4', x: 1000, y: 260, w: 220, h: 20, type: 'bounce' },
        { id: 'p5', x: 1320, y: 170, w: 320, h: 24, type: 'solid' },
      ],
      spikes: [{ x: 1380, y: 154, w: 48, h: 16 }],
      lava: [{ x: 500, y: groundY + 14, w: 1140, h: 32 }],
      bots: [{ id: 'b1', x1: 340, x2: 510, y: 270, speed: 95 }],
      saws: [{ x1: 930, y1: 110, x2: 930, y2: 245, r: 22, speed: 2.5 }],
      lasers: [],
      pendulums: [],
      winds: [
        { x: 120, y: 180, w: 130, h: 215 },
        { x: 1190, y: 95, w: 115, h: 265 },
      ],
      teleporters: [],
      items: [
        { id: 'k1', x: 185, y: 220, kind: 'key' },
        { id: 'k2', x: 745, y: 138, kind: 'key' },
        { id: 'i1', x: 430, y: 215, kind: 'star' },
        { id: 'i2', x: 1110, y: 135, kind: 'star' },
        { id: 'i3', x: 1450, y: 105, kind: 'star' },
      ],
      checkpoints: [{ x: 645, y: 190 }],
    },
    // STAGE 15: Magma Gauntlet
    {
      id: 15,
      nameAr: '15. تحدي النجوم والليزر',
      nameEn: '15. Plasma Gauntlet',
      hintAr: 'اجتز الجسور المنهارة والليزر والمطارق للوصول إلى العالم الأخير!',
      hintEn: 'Master crumble bridges, lasers, and pendulums to reach the Final World!',
      worldWidth: 1980,
      worldHeight: 440,
      theme: THEMES.warp,
      spawn: { x: 60, y: groundY - 42 },
      portal: { x: 1860, y: groundY - 64 },
      platforms: [
        { id: 'p1', x: 0, y: groundY, w: 320, h: 44, type: 'solid' },
        { id: 'c1', x: 390, y: groundY - 30, w: 115, h: 20, type: 'crumble' },
        { id: 'c2', x: 570, y: groundY - 60, w: 115, h: 20, type: 'crumble' },
        { id: 'p2', x: 760, y: groundY - 40, w: 280, h: 24, type: 'solid' },
        { id: 'm1', x: 1110, y: groundY - 65, w: 130, h: 20, type: 'moving', moveDx: 130, moveSpeed: 2.2 },
        { id: 'p3', x: 1410, y: groundY, w: 570, h: 44, type: 'solid' },
      ],
      spikes: [{ x: 1540, y: groundY - 16, w: 64, h: 16 }],
      lava: [{ x: 320, y: groundY + 14, w: 1090, h: 32 }],
      bots: [{ id: 'b1', x1: 790, x2: 1000, y: groundY - 40, speed: 120 }],
      saws: [],
      lasers: [{ x: 1680, y1: 110, y2: groundY, cycle: 2.2, onTime: 1.1, offset: 0.4 }],
      pendulums: [{ ax: 890, ay: 60, len: 210, r: 22, maxAngle: 0.72, speed: 2.5, offset: 0 }],
      winds: [],
      teleporters: [],
      items: [
        { id: 'i0', x: 200, y: groundY - 40, kind: 'shield' },
        { id: 'i1', x: 625, y: groundY - 115, kind: 'star' },
        { id: 'k1', x: 900, y: groundY - 115, kind: 'key' },
        { id: 'i2', x: 1220, y: groundY - 125, kind: 'star' },
        { id: 'i3', x: 1750, y: groundY - 56, kind: 'star' },
      ],
      checkpoints: [{ x: 780, y: groundY - 40 }, { x: 1440, y: groundY }],
    },
    // STAGE 16: Twin Warp Towers
    {
      id: 16,
      nameAr: '16. برجا الانتقال الذهبيان',
      nameEn: '16. Golden Warp Towers',
      hintAr: 'استخدم بوابات الانتقال الداخلية لجمع المفاتيح الثلاثة!',
      hintEn: 'Use linked Warp Pads across the towers to collect all 3 Keys!',
      worldWidth: 2040,
      worldHeight: 440,
      theme: THEMES.omega,
      spawn: { x: 60, y: groundY - 42 },
      portal: { x: 1920, y: groundY - 64 },
      platforms: [
        { id: 'p1', x: 0, y: groundY, w: 460, h: 44, type: 'solid' },
        { id: 'p2', x: 540, y: 190, w: 360, h: 22, type: 'solid' },
        { id: 'p3', x: 560, y: groundY, w: 420, h: 44, type: 'solid' },
        { id: 'p4', x: 1080, y: groundY - 60, w: 320, h: 24, type: 'ice' },
        { id: 'p5', x: 1500, y: groundY, w: 540, h: 44, type: 'solid' },
      ],
      spikes: [{ x: 1670, y: groundY - 16, w: 64, h: 16 }],
      lava: [
        { x: 460, y: groundY + 14, w: 100, h: 32 },
        { x: 980, y: groundY + 14, w: 520, h: 32 },
      ],
      bots: [
        { id: 'b1', x1: 600, x2: 920, y: groundY, speed: 130 },
        { id: 'b2', x1: 1120, x2: 1360, y: groundY - 60, speed: 120 },
      ],
      saws: [{ x1: 720, y1: 155, x2: 860, y2: 155, r: 20, speed: 2.7 }],
      lasers: [],
      pendulums: [],
      winds: [],
      teleporters: [
        { x: 380, y: groundY - 12, targetX: 590, targetY: 130, color: '#FACC15' },
        { x: 920, y: groundY - 12, targetX: 1110, targetY: groundY - 120, color: '#22D3EE' },
      ],
      items: [
        { id: 'k1', x: 720, y: 125, kind: 'key' },
        { id: 'k2', x: 760, y: groundY - 46, kind: 'key' },
        { id: 'k3', x: 1240, y: groundY - 115, kind: 'key' },
        { id: 'i1', x: 240, y: groundY - 46, kind: 'star' },
        { id: 'i2', x: 1240, y: groundY - 160, kind: 'star' },
        { id: 'i3', x: 1700, y: groundY - 76, kind: 'star' },
      ],
      checkpoints: [{ x: 1095, y: groundY - 60 }, { x: 1540, y: groundY }],
    },
    // STAGE 17: Saw Storm
    {
      id: 17,
      nameAr: '17. عاصفة المناشير الذهبية',
      nameEn: '17. Golden Saw Storm',
      hintAr: 'حافظ على سرعتك بين المناشير المتحركة وأعمدة الرياح!',
      hintEn: 'Weave swiftly between flying saws and glowing wind streams!',
      worldWidth: 2060,
      worldHeight: 440,
      theme: THEMES.omega,
      spawn: { x: 60, y: groundY - 42 },
      portal: { x: 1940, y: groundY - 144 },
      platforms: [
        { id: 'p1', x: 0, y: groundY, w: 340, h: 44, type: 'solid' },
        { id: 'p2', x: 600, y: groundY - 68, w: 280, h: 24, type: 'solid' },
        { id: 'c1', x: 960, y: groundY - 78, w: 120, h: 20, type: 'crumble' },
        { id: 'p3', x: 1160, y: groundY - 40, w: 260, h: 24, type: 'bounce' },
        { id: 'p4', x: 1520, y: groundY - 80, w: 540, h: 44, type: 'solid' },
      ],
      spikes: [{ x: 1680, y: groundY - 96, w: 64, h: 16 }],
      lava: [{ x: 340, y: groundY + 14, w: 1180, h: 32 }],
      bots: [{ id: 'b1', x1: 630, x2: 850, y: groundY - 68, speed: 130 }],
      saws: [
        { x1: 420, y1: 180, x2: 540, y2: 260, r: 22, speed: 2.8 },
        { x1: 1020, y1: 130, x2: 1020, y2: 260, r: 22, speed: 3.1 },
        { x1: 1460, y1: 160, x2: 1620, y2: 160, r: 22, speed: 2.9 },
      ],
      lasers: [{ x: 1820, y1: 100, y2: groundY - 80, cycle: 2.1, onTime: 1.0, offset: 0 }],
      pendulums: [],
      winds: [{ x: 365, y: 120, w: 180, h: 280 }],
      teleporters: [],
      items: [
        { id: 'i0', x: 180, y: groundY - 40, kind: 'heart' },
        { id: 'i1', x: 455, y: 155, kind: 'star' },
        { id: 'i2', x: 1020, y: 205, kind: 'star' },
        { id: 'i3', x: 1712, y: groundY - 156, kind: 'star' },
      ],
      checkpoints: [{ x: 630, y: groundY - 68 }, { x: 1545, y: groundY - 80 }],
    },
    // STAGE 18: Cryo Laser Run
    {
      id: 18,
      nameAr: '18. ممر الجليد والليزر',
      nameEn: '18. Cryo Laser Speedway',
      hintAr: 'انزلق عبر الجليد واستخدم الاندفاع لعبور بوابات الليزر!',
      hintEn: 'Glide across cryo ice tracks and Dash past rhythmic laser gates!',
      worldWidth: 2100,
      worldHeight: 440,
      theme: THEMES.omega,
      spawn: { x: 60, y: groundY - 42 },
      portal: { x: 1980, y: groundY - 64 },
      platforms: [
        { id: 'p1', x: 0, y: groundY, w: 320, h: 44, type: 'solid' },
        { id: 'ice1', x: 380, y: groundY - 24, w: 340, h: 22, type: 'ice' },
        { id: 'm1', x: 800, y: groundY - 56, w: 130, h: 20, type: 'moving', moveDx: 120, moveSpeed: 2.4 },
        { id: 'ice2', x: 1120, y: groundY - 24, w: 360, h: 22, type: 'ice' },
        { id: 'p2', x: 1560, y: groundY, w: 540, h: 44, type: 'solid' },
      ],
      spikes: [{ x: 530, y: groundY - 40, w: 48, h: 16 }],
      lava: [
        { x: 320, y: groundY + 14, w: 800, h: 32 },
        { x: 1480, y: groundY + 14, w: 80, h: 32 },
      ],
      bots: [{ id: 'b1', x1: 1610, x2: 1880, y: groundY, speed: 140 }],
      saws: [],
      lasers: [
        { x: 450, y1: 110, y2: groundY - 24, cycle: 2.2, onTime: 1.0, offset: 0 },
        { x: 1260, y1: 110, y2: groundY - 24, cycle: 2.2, onTime: 1.0, offset: 0.9 },
        { x: 1750, y1: 110, y2: groundY, cycle: 2.1, onTime: 1.0, offset: 0.3 },
      ],
      pendulums: [{ ax: 1360, ay: 60, len: 220, r: 22, maxAngle: 0.78, speed: 2.5, offset: 0 }],
      winds: [],
      teleporters: [],
      items: [
        { id: 'i0', x: 220, y: groundY - 40, kind: 'shield' },
        { id: 'i1', x: 640, y: groundY - 82, kind: 'star' },
        { id: 'k1', x: 900, y: groundY - 125, kind: 'key' },
        { id: 'i2', x: 1300, y: groundY - 96, kind: 'star' },
        { id: 'i3', x: 1840, y: groundY - 64, kind: 'star' },
      ],
      checkpoints: [{ x: 1140, y: groundY - 24 }, { x: 1585, y: groundY }],
    },
    // STAGE 19: Starlight Keep
    {
      id: 19,
      nameAr: '19. قلعة النجوم المعلقة',
      nameEn: '19. Starlight Citadel',
      hintAr: 'المرحلة ما قبل الأخيرة! اجمع المفاتيح الثلاثة وواجه كل العوائق!',
      hintEn: 'Penultimate challenge! Collect all 3 Keys across moving & crumbling paths!',
      worldWidth: 2220,
      worldHeight: 440,
      theme: THEMES.omega,
      spawn: { x: 60, y: groundY - 42 },
      portal: { x: 2100, y: groundY - 64 },
      platforms: [
        { id: 'p1', x: 0, y: groundY, w: 360, h: 44, type: 'solid' },
        { id: 'c1', x: 430, y: groundY - 40, w: 110, h: 20, type: 'crumble' },
        { id: 'p2', x: 610, y: groundY - 76, w: 260, h: 24, type: 'solid' },
        { id: 'm1', x: 940, y: groundY - 76, w: 130, h: 20, type: 'moving', moveDy: 56, moveSpeed: 2.4 },
        { id: 'p3', x: 1140, y: groundY - 36, w: 280, h: 24, type: 'ice' },
        { id: 'c2', x: 1490, y: groundY - 64, w: 110, h: 20, type: 'crumble' },
        { id: 'p4', x: 1680, y: groundY, w: 540, h: 44, type: 'solid' },
      ],
      spikes: [{ x: 1840, y: groundY - 16, w: 64, h: 16 }],
      lava: [{ x: 360, y: groundY + 14, w: 1320, h: 32 }],
      bots: [
        { id: 'b1', x1: 640, x2: 830, y: groundY - 76, speed: 130 },
        { id: 'b2', x1: 1170, x2: 1390, y: groundY - 36, speed: 135 },
      ],
      saws: [{ x1: 1005, y1: 130, x2: 1005, y2: 245, r: 21, speed: 2.9 }],
      lasers: [{ x: 1990, y1: 100, y2: groundY, cycle: 2.1, onTime: 1.0, offset: 0 }],
      pendulums: [{ ax: 1750, ay: 60, len: 240, r: 24, maxAngle: 0.82, speed: 2.7, offset: 0 }],
      winds: [],
      teleporters: [],
      items: [
        { id: 'k1', x: 485, y: groundY - 96, kind: 'key' },
        { id: 'k2', x: 1005, y: 190, kind: 'key' },
        { id: 'k3', x: 1545, y: groundY - 120, kind: 'key' },
        { id: 'i1', x: 740, y: groundY - 135, kind: 'star' },
        { id: 'i2', x: 1280, y: groundY - 95, kind: 'star' },
        { id: 'i3', x: 1872, y: groundY - 82, kind: 'star' },
      ],
      checkpoints: [{ x: 630, y: groundY - 76 }, { x: 1700, y: groundY }],
    },
    // STAGE 20: Grand Omega Portal Finale
    {
      id: 20,
      nameAr: '20. البوابة الأسطورية الكبرى',
      nameEn: '20. Grand Omega Portal Finale',
      hintAr: 'المرحلة الأخيرة! اجمع المفاتيح الثلاثة وافتح البوابة الأسطورية للفوز بالبطولة!',
      hintEn: 'FINAL STAGE! Collect 3 Keys across every obstacle to unlock the Grand Portal!',
      worldWidth: 2400,
      worldHeight: 440,
      theme: THEMES.omega,
      spawn: { x: 60, y: groundY - 42 },
      portal: { x: 2270, y: groundY - 64 },
      platforms: [
        { id: 'p1', x: 0, y: groundY, w: 340, h: 44, type: 'solid' },
        { id: 'm1', x: 400, y: groundY - 38, w: 120, h: 20, type: 'moving', moveDx: 130, moveSpeed: 2.3 },
        { id: 'p2', x: 680, y: groundY - 70, w: 280, h: 24, type: 'solid' },
        { id: 'c1', x: 1030, y: groundY - 95, w: 115, h: 20, type: 'crumble' },
        { id: 'p3', x: 1220, y: groundY - 60, w: 280, h: 24, type: 'bounce' },
        { id: 'ice1', x: 1580, y: groundY - 110, w: 260, h: 22, type: 'ice' },
        { id: 'p4', x: 1920, y: groundY, w: 480, h: 44, type: 'solid' },
      ],
      spikes: [
        { x: 2040, y: groundY - 16, w: 64, h: 16 },
      ],
      lava: [{ x: 340, y: groundY + 14, w: 1580, h: 32 }],
      bots: [
        { id: 'b1', x1: 710, x2: 920, y: groundY - 70, speed: 135 },
        { id: 'b2', x1: 1610, x2: 1810, y: groundY - 110, speed: 130 },
      ],
      saws: [{ x1: 1360, y1: 120, x2: 1360, y2: 240, r: 22, speed: 2.9 }],
      lasers: [
        { x: 280, y1: 100, y2: groundY, cycle: 2.2, onTime: 1.0, offset: 0 },
        { x: 2170, y1: 100, y2: groundY, cycle: 2.1, onTime: 1.0, offset: 0.7 },
      ],
      pendulums: [
        { ax: 820, ay: 55, len: 210, r: 23, maxAngle: 0.8, speed: 2.6, offset: 0 },
        { ax: 1980, ay: 60, len: 240, r: 24, maxAngle: 0.8, speed: 2.8, offset: 1.1 },
      ],
      winds: [{ x: 1475, y: 110, w: 90, h: 270 }],
      teleporters: [],
      items: [
        { id: 'i0', x: 170, y: groundY - 40, kind: 'shield' },
        { id: 'h1', x: 740, y: groundY - 110, kind: 'heart' },
        { id: 'k1', x: 520, y: groundY - 106, kind: 'key' },
        { id: 'k2', x: 1085, y: groundY - 150, kind: 'key' },
        { id: 'k3', x: 1710, y: groundY - 170, kind: 'key' },
        { id: 'i1', x: 820, y: groundY - 150, kind: 'star' },
        { id: 'i2', x: 1360, y: 155, kind: 'star' },
        { id: 'i3', x: 2072, y: groundY - 82, kind: 'star' },
      ],
      checkpoints: [{ x: 700, y: groundY - 70 }, { x: 1940, y: groundY }],
    },
  ];

  // --- 20 HARD NIGHTMARE STAGES (21 - 40) ---
  const hardMeta: Array<{
    ar: string;
    en: string;
    hintAr: string;
    hintEn: string;
  }> = [
    { ar: '21. الأرض المخادعة', en: '21. Trapdoor Floor', hintAr: 'احذر! بعض البلاطات تنفتح فجأة وتُسقطك نحو الهلاك — اقفز سريعاً!', hintEn: 'Beware! Hidden trapdoor floors snap open suddenly over magma pits!' },
    { ar: '22. عاصفة السماء الحديدية', en: '22. Sky Anvil Storm', hintAr: 'سقوط كتل ونيازك من السماء! راقب إشارة التحذير الحمراء وتفادَها!', hintEn: 'Deadly objects rain from the sky! Watch red target markers and dodge!' },
    { ar: '23. المنشار المطارد', en: '23. Underground Stalker', hintAr: 'منشار عملاق يخرج من تحت الأرض ويطاردك! اركض واقفز ولا تتردد!', hintEn: 'A massive saw erupts from underground to chase you — keep moving!' },
    { ar: '24. شقوق الحمم والنيازك', en: '24. Meteor Trapdoors', hintAr: 'أرض تنفتح فجأة مع سقوط نيازك من الأعلى وبلورة تجميد الزمن!', hintEn: 'Sudden trapdoors combined with falling meteors — grab the Freeze Crystal!' },
    { ar: '25. مطاردة الجليد السريع', en: '25. Cryo Chaser', hintAr: 'مسار جليدي زلق مع منشار يتبعك من تحت الأرض وكرات اندفاع جوي!', hintEn: 'Outrun an erupting saw across slippery ice using Air Dash Orbs!' },
    { ar: '26. مدافع البلازما', en: '26. Plasma Turrets', hintAr: 'مدافع تطلق قذائف نارية موجهة أفقياً مع أشعة ليزر وأرض منشقة!', hintEn: 'Dodge turret energy bolts while crossing trapdoor magma pits!' },
    { ar: '27. فخاخ الأرض المزدوجة', en: '27. Double Trap Abyss', hintAr: 'سلسلة منصات تنفتح تباعاً — استعمل الاندفاع المتكرر فوق الهوة!', hintEn: 'Chained sudden trapdoors — chain Air Dash Orbs over the chasm!' },
    { ar: '28. وابل السماء المشتعل', en: '28. Skyfire Gauntlet', hintAr: 'أمطار من النيازك الثقيلة مع جسور متحركة ومفاتيح البوابة!', hintEn: 'Heavy sky bombardment across moving bridges while hunting portal keys!' },
    { ar: '29. توأم المناشير الجوفية', en: '29. Twin Saw Ambush', hintAr: 'منشاران يخرجان من باطن الأرض في أوقات متلاحقة — جمّدهم بالبلورة!', hintEn: 'Two underground saws ambush sequentially — use the Ice Crystal wisely!' },
    { ar: '30. بوابة الكابوس الأولى', en: '30. Nightmare Core I', hintAr: 'مرحلة منتصف التحدي الصعب: اجمع المفتاحين وسط الفخاخ والمطاردة!', hintEn: 'Hard Mode Milestone: Collect 2 Keys past trapdoors, drops & stalkers!' },
    { ar: '31. ليزر السماء المتساقط', en: '31. Laser Skyfall', hintAr: 'توقيت دقيق بين بوابات الليزر وسقوط السندان الفولاذي من السماء!', hintEn: 'Thread timed lasers between crashing steel anvils from above!' },
    { ar: '32. المطارق والأرض المفتوحة', en: '32. Pendulum Pitfalls', hintAr: 'مطارق شوكية تتأرجح فوق أرضيات تنفتح فجأة إذا تباطأت!', hintEn: 'Swinging maces above deceptive floors that snap open beneath you!' },
    { ar: '33. انتقال العاصفة', en: '33. Storm Teleporters', hintAr: 'بوابات نقل سريعة تنقلك مباشرة إلى منطقة المدافع والمناشير!', hintEn: 'Warp directly into turret crossfire and an erupting underground saw!' },
    { ar: '34. انهيار الجسور الممطر', en: '34. Shatter Skybridge', hintAr: 'جسور متهالكة تحت وابل النيازك الساقطة — لا تقف في مكانك أبداً!', hintEn: 'Crumbling bridges under meteor showers — never stand still!' },
    { ar: '35. صيد المفاتيح المستحيل', en: '35. Relentless Key Hunt', hintAr: 'ثلاثة مفاتيح تحرسها مناشير مطاردة من تحت الأرض وتيارات هوائية!', hintEn: 'Three Keys guarded by patrolling bots, wind canyons & chaser saws!' },
    { ar: '36. هروب التجميد الحرج', en: '36. Chrono Escape', hintAr: 'تجنب المطاردة الشرسة عبر التقاط بلورات التجميد في اللحظة الحاسمة!', hintEn: 'Chain Freeze Crystals to halt the deadly chase saws and reach safety!' },
    { ar: '37. متاهة الرياح القاتلة', en: '37. Tempest Maze', hintAr: 'أعمدة رياح قوية وأشواك عالية وسقوط كتل من السماء في آن واحد!', hintEn: 'Soar up wind shafts while dodging falling anvils and laser turrets!' },
    { ar: '38. قلعة الفخاخ الشوكية', en: '38. Iron Spike Citadel', hintAr: 'منشاران دواران + منشار مطارد + أرض تنفتح فجأة في كل برج!', hintEn: 'Spinning saws, hunter saws, and collapsing trapfloors in every tower!' },
    { ar: '39. الاختبار قبل الأخير', en: '39. Void Edge Gauntlet', hintAr: 'ممر طويل يجمع كل العوائق القاتلة ونقطتي حفظ قبل النهاية!', hintEn: 'Long void gauntlet combining every lethal trap with 2 Checkpoints!' },
    { ar: '40. بوابة المجد الأسطورية', en: '40. Grand Nightmare Portal', hintAr: 'المرحلة الـ40 الأخيرة! الأرض تنفتح، السماء تمطر، والمناشير تطاردك نحو التاج!', hintEn: 'STAGE 40 FINALE! Conquer trapdoors, sky drops & stalkers to win the Crown!' },
  ];

  hardMeta.forEach((meta, idx) => {
    const id = 21 + idx;
    const isVoid = id >= 31;
    const step = (idx % 4) * 16;
    const midX = 960 + step;
    const lateX = 1600 + step;
    const finX = 1915 + step;
    const worldW = finX + 410;
    const hasTwoKeys = id % 3 === 0 || id >= 35;
    const keyCount = id === 35 || id === 40 ? 3 : hasTwoKeys ? 2 : 1;

    const platforms: StagePlat[] = [
      { id: `h${id}-s`, x: 0, y: groundY, w: 230, h: 44, type: 'solid' },
      // Sudden Trapdoor floor segment right after starting ledge!
      { id: `h${id}-t1`, x: 230, y: groundY, w: 120, h: 24, type: 'trapdoor' },
      { id: `h${id}-p1`, x: 350, y: groundY, w: 240, h: 44, type: idx % 4 === 0 ? 'ice' : 'solid' },
      { id: `h${id}-m1`, x: 660, y: groundY - 58, w: 115, h: 20, type: 'moving', moveDx: midX - 660 - 155, moveSpeed: 2.1 + (idx % 4) * 0.25 },
      { id: `h${id}-mid`, x: midX, y: groundY - 76, w: 250, h: 24, type: idx % 2 === 0 ? 'solid' : 'ice' },
      { id: `h${id}-c1`, x: midX + 315, y: groundY - 52, w: 115, h: 20, type: 'crumble' },
      // Second sudden trapdoor stretch before bounce pad ascent
      { id: `h${id}-t2`, x: lateX - 130, y: groundY, w: 130, h: 24, type: 'trapdoor' },
      { id: `h${id}-p2`, x: lateX, y: groundY, w: 230, h: 44, type: 'bounce' },
      { id: `h${id}-fin`, x: finX, y: groundY - 82, w: 410, h: 44, type: 'solid' },
      { id: `h${id}-hi`, x: midX + 40, y: groundY - 190, w: 170, h: 20, type: 'solid' },
    ];

    const lava: StageLava[] = [
      { x: 225, y: groundY + 18, w: worldW - 225, h: 32 },
    ];

    const spikes: StageSpike[] = [
      { x: midX + 100, y: groundY - 92, w: 48, h: 16 },
      { x: finX + 150, y: groundY - 98, w: 64, h: 16 },
    ];

    const skyDrops: StageSkyDrop[] = [];
    if (id === 22 || id === 24 || id >= 27) {
      skyDrops.push({
        xMin: 270,
        xMax: midX + 200,
        interval: Math.max(1.3, 2.15 - idx * 0.03),
        kind: idx % 2 === 0 ? 'meteor' : 'anvil',
        speed: 480 + idx * 8,
      });
      skyDrops.push({
        xMin: lateX - 90,
        xMax: worldW - 130,
        interval: Math.max(1.35, 2.2 - idx * 0.03),
        kind: idx % 2 === 1 ? 'meteor' : 'anvil',
        speed: 500 + idx * 8,
      });
    }

    const chaseSaws: StageChaseSaw[] = [];
    if (id === 23 || id === 25 || id === 29 || id >= 30) {
      chaseSaws.push({
        id: `cs1-${id}`,
        triggerX: 365,
        spawnX: 390,
        spawnY: groundY + 26,
        speed: 132 + Math.min(48, idx * 2.5),
        duration: 6.5,
        r: 20,
      });
      if (id === 29 || id >= 35) {
        chaseSaws.push({
          id: `cs2-${id}`,
          triggerX: lateX + 35,
          spawnX: lateX + 55,
          spawnY: groundY + 26,
          speed: 145 + Math.min(45, idx * 2.2),
          duration: 6.5,
          r: 21,
        });
      }
    }

    const turrets: StageTurret[] = [];
    if (id === 26 || id >= 33) {
      turrets.push({
        x: worldW - 85,
        y: groundY - 124,
        dir: -1,
        interval: Math.max(1.5, 2.25 - idx * 0.025),
        speed: 300 + idx * 4,
      });
    }

    const lasers: StageLaser[] =
      id >= 30
        ? [
            {
              x: finX + 95,
              y1: 90,
              y2: groundY - 82,
              cycle: 2.15,
              onTime: 1.0,
              offset: (idx * 0.3) % 1.5,
            },
          ]
        : [];

    const pendulums: StagePendulum[] =
      id === 32 || id >= 36
        ? [
            {
              ax: lateX + 110,
              ay: 56,
              len: 230,
              r: 22,
              maxAngle: 0.78,
              speed: 2.4 + (idx % 3) * 0.25,
              offset: 0.4,
            },
          ]
        : [];

    const items: StageItem[] = [
      { id: `h${id}-sh`, x: 160, y: groundY - 40, kind: 'shield' },
      { id: `h${id}-fr`, x: midX + 35, y: groundY - 125, kind: 'freeze' },
      { id: `h${id}-do`, x: lateX - 65, y: groundY - 88, kind: 'dashOrb' },
      { id: `h${id}-s1`, x: 750, y: groundY - 140, kind: 'star' },
      { id: `h${id}-s2`, x: midX + 125, y: groundY - 235, kind: 'star' },
      { id: `h${id}-s3`, x: finX + 182, y: groundY - 160, kind: 'star' },
      { id: `h${id}-k1`, x: midX + 195, y: groundY - 125, kind: 'key' },
    ];
    if (keyCount >= 2) {
      items.push({ id: `h${id}-k2`, x: lateX + 115, y: groundY - 155, kind: 'key' });
    }
    if (keyCount >= 3) {
      items.push({ id: `h${id}-k3`, x: midX + 125, y: groundY - 270, kind: 'key' });
    }
    if (id >= 30) {
      items.push({ id: `h${id}-ht`, x: midX + 370, y: groundY - 115, kind: 'heart' });
    }

    stages.push({
      id,
      isHard: true,
      nameAr: meta.ar,
      nameEn: meta.en,
      hintAr: meta.hintAr,
      hintEn: meta.hintEn,
      worldWidth: worldW,
      worldHeight: 440,
      theme: isVoid ? THEMES.void : THEMES.nightmare,
      spawn: { x: 56, y: groundY - 42 },
      portal: { x: worldW - 86, y: groundY - 146 },
      platforms,
      spikes,
      lava,
      bots: [{ id: `hb${id}`, x1: midX + 18, x2: midX + 215, y: groundY - 76, speed: 125 + idx * 2 }],
      saws: [{ x1: 630, y1: groundY - 155, x2: 630, y2: groundY - 45, r: 20, speed: 2.7 }],
      lasers,
      pendulums,
      winds: id === 37 ? [{ x: midX + 275, y: 95, w: 95, h: 270 }] : [],
      teleporters:
        id === 33
          ? [{ x: 480, y: groundY - 12, targetX: midX + 40, targetY: groundY - 130, color: '#38BDF8' }]
          : [],
      skyDrops,
      chaseSaws,
      turrets,
      items,
      checkpoints: [
        { x: midX + 22, y: groundY - 76 },
        { x: lateX + 24, y: groundY },
      ],
    });
  });

  return stages;
}

const PORTAL_STAGES = buildStages();
const RED_PORTAL_STAGES = buildRedPortalStages();
const CANVAS_W = 960;
const CANVAS_H = 440;
const PLAYER_W = 28;
const PLAYER_H = 38;
const STORAGE_PORTAL_PROGRESS_KEY = 'omnimarket_portal_progress_v1';
const STORAGE_PORTAL_RED_PROGRESS_KEY = 'omnimarket_portal_red_progress_v1';
const STORAGE_PORTAL_RED_UNLOCKED_KEY = 'omnimarket_portal_red_unlocked_v1';
const STORAGE_DINO_PART2_UNLOCKED_KEY = 'omnimarket_dino_part2_unlocked_v1';
const PORTAL_YOUTUBE_URL = 'https://www.youtube.com/@omnimarket-shop?sub_confirmation=1';

interface PortalProgress {
  unlockedUpTo: number;
  hardUnlockedUpTo?: number;
  starsByStage: Record<number, number>;
}

function loadPortalProgress(storageKey: string): PortalProgress {
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) {
      const parsed = JSON.parse(raw) as PortalProgress;
      if (parsed && typeof parsed.unlockedUpTo === 'number') {
        return {
          ...parsed,
          hardUnlockedUpTo: Math.max(21, parsed.hardUnlockedUpTo || 21),
        };
      }
    }
  } catch {
    // ignore
  }
  return { unlockedUpTo: 1, hardUnlockedUpTo: 21, starsByStage: {} };
}

class PortalAudio {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensure(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const Ctor =
        window.AudioContext ||
        (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (Ctor) this.ctx = new Ctor();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public tone(freq1: number, freq2: number, dur = 0.12, type: OscillatorType = 'triangle', vol = 0.08) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq1, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq2), now + dur);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur + 0.02);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.03);
  }

  public fanfare() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + idx * 0.07);
      gain.gain.setValueAtTime(0.085, now + idx * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.07);
      osc.stop(now + idx * 0.07 + 0.26);
    });
  }
}

interface PortalAdventureGameProps {
  lang: StoreLang;
}

export function PortalAdventureGame({ lang }: PortalAdventureGameProps) {
  const isEn = !isArabicLang(lang);
  const webglMountRef = useRef<HTMLDivElement | null>(null);
  const fxCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef(new PortalAudio());
  const [cameraMode, setCameraMode] = useState<'angled' | 'side'>('angled');
  const cameraModeRef = useRef<'angled' | 'side'>('angled');
  useEffect(() => {
    cameraModeRef.current = cameraMode;
  }, [cameraMode]);

  const [portalPart, setPortalPart] = useState<PortalPart>('classic');
  const [redUnlocked, setRedUnlocked] = useState<boolean>(() => {
    try {
      return (
        localStorage.getItem(STORAGE_PORTAL_RED_UNLOCKED_KEY) === '1' ||
        localStorage.getItem(STORAGE_DINO_PART2_UNLOCKED_KEY) === '1'
      );
    } catch {
      return false;
    }
  });
  const redUnlockedRef = useRef(redUnlocked);
  useEffect(() => {
    redUnlockedRef.current = redUnlocked;
  }, [redUnlocked]);

  const [redVerifyState, setRedVerifyState] = useState<'IDLE' | 'WAITING_CHANNEL' | 'TOO_FAST'>('IDLE');
  const [redCanManualConfirm, setRedCanManualConfirm] = useState(false);
  const visitStartedAtRef = useRef<number>(0);
  const leftTabRef = useRef<boolean>(false);

  const [progress, setProgress] = useState<PortalProgress>(() => loadPortalProgress(STORAGE_PORTAL_PROGRESS_KEY));
  const [redProgress, setRedProgress] = useState<PortalProgress>(() => loadPortalProgress(STORAGE_PORTAL_RED_PROGRESS_KEY));

  const [stagePackTab, setStagePackTab] = useState<'normal' | 'hard'>('normal');
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [gameState, setGameState] = useState<PortalGameState>('STAGE_SELECT');
  const [lives, setLives] = useState(3);
  const [shieldTimeLeft, setShieldTimeLeft] = useState(0);
  const [freezeTimeLeft, setFreezeTimeLeft] = useState(0);
  const [rageTimeLeft, setRageTimeLeft] = useState(0);
  const [keysGot, setKeysGot] = useState(0);
  const [keysTotal, setKeysTotal] = useState(0);
  const [starsGot, setStarsGot] = useState(0);
  const [dashReady, setDashReady] = useState(true);
  const [shootReady, setShootReady] = useState(true);
  const [isMuted, setIsMuted] = useState(false);

  const inputRef = useRef({
    left: false,
    right: false,
    jumpQueued: false,
    dashQueued: false,
    shootQueued: false,
  });

  const simRef = useRef({
    part: 'classic' as PortalPart,
    state: 'STAGE_SELECT' as PortalGameState,
    stage: PORTAL_STAGES[0],
    px: 64,
    py: 350,
    vx: 0,
    vy: 0,
    facing: 1 as 1 | -1,
    grounded: false,
    jumpsLeft: 2,
    coyoteTimer: 0,
    dashTimer: 0,
    dashCooldown: 0,
    shootCooldown: 0,
    invulnTimer: 0,
    freezeTimer: 0,
    rageTimer: 0,
    warpCooldown: 0,
    lives: 3,
    shieldTimer: 0,
    respawnX: 64,
    respawnY: 350,
    camX: 0,
    animTime: 0,
    hazardTime: 0,
    shakeTimer: 0,
    collectedIds: new Set<string>(),
    defeatedBotIds: new Set<string>(),
    defeatedWingIds: new Set<string>(),
    crumbleState: new Map<string, { triggeredAt: number | null }>(),
    trapdoorState: new Map<string, { triggeredAt: number | null; openedAt: number | null }>(),
    platPositions: new Map<string, { x: number; y: number; dx: number; dy: number }>(),
    activatedCheckpoints: new Set<number>(),
    skyDropCooldowns: [] as number[],
    activeSkyDrops: [] as { x: number; y: number; vy: number; kind: 'anvil' | 'meteor'; phase: 'warn' | 'fall'; warnTimer: number }[],
    activeChaseSaws: [] as { id: string; triggerX: number; x: number; y: number; spawnX: number; spawnY: number; speed: number; duration: number; lifeLeft: number; r: number; state: 'hidden' | 'erupting' | 'chasing' | 'gone'; eruptTimer: number }[],
    turretCooldowns: [] as number[],
    projectiles: [] as { x: number; y: number; vx: number; vy: number; r: number; life: number }[],
    playerBolts: [] as { x: number; y: number; vx: number; life: number }[],
    particles: [] as { x: number; y: number; vx: number; vy: number; life: number; maxLife: number; color: string; size: number }[],
    afterimages: [] as { x: number; y: number; life: number; maxLife: number }[],
    floatingTexts: [] as { x: number; y: number; text: string; color: string; life: number; maxLife: number }[],
    starsEarned: 0,
    keysCollected: 0,
    keysRequired: 0,
  });

  const completeRedUnlock = useCallback(() => {
    setRedUnlocked(true);
    redUnlockedRef.current = true;
    setRedVerifyState('IDLE');
    setRedCanManualConfirm(false);
    try {
      localStorage.setItem(STORAGE_PORTAL_RED_UNLOCKED_KEY, '1');
      localStorage.setItem(STORAGE_DINO_PART2_UNLOCKED_KEY, '1');
    } catch {
      // ignore
    }
    audioRef.current.fanfare();
  }, []);

  const handleYouTubeVisitStart = useCallback(() => {
    visitStartedAtRef.current = Date.now();
    leftTabRef.current = false;
    setRedVerifyState('WAITING_CHANNEL');
    setRedCanManualConfirm(false);
  }, []);

  useEffect(() => {
    if (redVerifyState !== 'WAITING_CHANNEL' || redUnlocked) return;
    const timer = window.setTimeout(() => {
      setRedCanManualConfirm(true);
    }, 5000);

    const evaluateReturn = () => {
      const elapsed = Date.now() - visitStartedAtRef.current;
      if (leftTabRef.current && elapsed >= 4000) {
        completeRedUnlock();
      } else if (leftTabRef.current && elapsed >= 400 && elapsed < 4000) {
        setRedVerifyState('TOO_FAST');
        setRedCanManualConfirm(false);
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
  }, [completeRedUnlock, redUnlocked, redVerifyState]);

  const spawnBurst = (x: number, y: number, color: string, count: number, spread = 200) => {
    const s = simRef.current;
    const room = Math.max(0, 26 - s.particles.length);
    const n = Math.min(count, room);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * spread;
      s.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 40,
        life: 0,
        maxLife: 0.32 + Math.random() * 0.28,
        color,
        size: 2.2 + Math.random() * 2.8,
      });
    }
  };

  const addFloat = (x: number, y: number, text: string, color: string) => {
    const arr = simRef.current.floatingTexts;
    if (arr.length >= 10) arr.shift();
    arr.push({ x, y, text, color, life: 0, maxLife: 0.95 });
  };

  const switchPortalPart = useCallback((targetPart: PortalPart) => {
    const s = simRef.current;
    if (s.part === targetPart) return;
    s.part = targetPart;
    const list = targetPart === 'red' ? RED_PORTAL_STAGES : PORTAL_STAGES;
    s.stage = list[0];
    s.state = 'STAGE_SELECT';
    s.px = list[0].spawn.x;
    s.py = list[0].spawn.y;
    s.camX = 0;
    s.rageTimer = 0;
    s.shieldTimer = 0;
    s.freezeTimer = 0;
    s.playerBolts = [];
    s.projectiles = [];
    s.activeSkyDrops = [];
    setPortalPart(targetPart);
    setStagePackTab('normal');
    setActiveStageIdx(0);
    setGameState('STAGE_SELECT');
    setRageTimeLeft(0);
    setShieldTimeLeft(0);
    setFreezeTimeLeft(0);
  }, []);

  const startStage = useCallback((stageNumber: number) => {
    const s = simRef.current;
    if (s.part === 'red' && !redUnlockedRef.current) return;
    const activeList = s.part === 'red' ? RED_PORTAL_STAGES : PORTAL_STAGES;
    const idx = Math.max(0, Math.min(activeList.length - 1, stageNumber - 1));
    const st = activeList[idx];

    s.stage = st;
    s.state = 'PLAYING';
    s.px = st.spawn.x;
    s.py = st.spawn.y;
    s.vx = 0;
    s.vy = 0;
    s.facing = 1;
    s.grounded = false;
    s.jumpsLeft = 2;
    s.coyoteTimer = 0;
    s.dashTimer = 0;
    s.dashCooldown = 0;
    s.shootCooldown = 0;
    s.invulnTimer = 0.6;
    s.freezeTimer = 0;
    s.rageTimer = 0;
    s.warpCooldown = 0;
    s.lives = 3;
    s.shieldTimer = 0;
    s.respawnX = st.spawn.x;
    s.respawnY = st.spawn.y;
    s.camX = 0;
    s.hazardTime = 0;
    s.shakeTimer = 0;
    s.collectedIds = new Set();
    s.defeatedBotIds = new Set();
    s.defeatedWingIds = new Set();
    s.crumbleState = new Map();
    s.trapdoorState = new Map();
    s.platPositions = new Map();
    s.activatedCheckpoints = new Set();
    s.skyDropCooldowns = (st.skyDrops || []).map(() => 0.9);
    s.activeSkyDrops = [];
    s.activeChaseSaws = (st.chaseSaws || []).map((cs) => ({
      id: cs.id,
      triggerX: cs.triggerX,
      x: cs.spawnX,
      y: cs.spawnY,
      spawnX: cs.spawnX,
      spawnY: cs.spawnY,
      speed: cs.speed,
      duration: cs.duration,
      lifeLeft: cs.duration,
      r: cs.r,
      state: 'hidden',
      eruptTimer: 0.35,
    }));
    s.turretCooldowns = (st.turrets || []).map(() => 0.8);
    s.projectiles = [];
    s.playerBolts = [];
    s.particles = [];
    s.afterimages = [];
    s.floatingTexts = [];
    s.starsEarned = 0;
    s.keysCollected = 0;
    s.keysRequired = st.items.filter((i) => i.kind === 'key').length;

    st.platforms.forEach((pl) => {
      s.platPositions.set(pl.id, { x: pl.x, y: pl.y, dx: 0, dy: 0 });
      if (pl.type === 'crumble') {
        s.crumbleState.set(pl.id, { triggeredAt: null });
      } else if (pl.type === 'trapdoor') {
        s.trapdoorState.set(pl.id, { triggeredAt: null, openedAt: null });
      }
    });

    setActiveStageIdx(idx);
    setLives(3);
    setShieldTimeLeft(0);
    setFreezeTimeLeft(0);
    setRageTimeLeft(0);
    setKeysGot(0);
    setKeysTotal(s.keysRequired);
    setStarsGot(0);
    setDashReady(true);
    setShootReady(true);
    setGameState('PLAYING');
  }, []);

  const togglePause = useCallback(() => {
    const s = simRef.current;
    if (s.state === 'PLAYING') {
      s.state = 'PAUSED';
      setGameState('PAUSED');
    } else if (s.state === 'PAUSED') {
      s.state = 'PLAYING';
      setGameState('PLAYING');
    }
  }, []);

  const gameWrapperRef = useRef<HTMLDivElement | null>(null);
  const nativeFsActiveRef = useRef(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleMute = () => {
    setIsMuted((prev) => {
      const next = !prev;
      audioRef.current.muted = next;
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

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        inputRef.current.left = true;
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        inputRef.current.right = true;
      } else if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') {
        if (simRef.current.state === 'PLAYING') e.preventDefault();
        if (!e.repeat) inputRef.current.jumpQueued = true;
      } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyE') {
        if (!e.repeat) inputRef.current.dashQueued = true;
      } else if (e.code === 'KeyF' || e.code === 'KeyX') {
        if (!e.repeat) inputRef.current.shootQueued = true;
      } else if (e.code === 'KeyP' || e.code === 'Escape') {
        if (simRef.current.state === 'PLAYING' || simRef.current.state === 'PAUSED') {
          e.preventDefault();
          togglePause();
        }
      } else if (e.code === 'KeyC') {
        setCameraMode((prev) => (prev === 'angled' ? 'side' : 'angled'));
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        inputRef.current.left = false;
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        inputRef.current.right = false;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [togglePause]);

  // Three.js 3D Stage Engine + 60fps Physics Loop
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
    scene.background = new THREE.Color('#0B1120');
    scene.fog = new THREE.Fog('#0B1120', 26, 76);
    const envTexture = applyStudioEnvironment(scene, renderer);

    const skyTexCache = new Map<string, THREE.CanvasTexture>();
    const hazardTex = createHazardStripeTexture(renderer, '#FACC15', '#18181B');
    const trapHazardTex = createHazardStripeTexture(renderer, '#F43F5E', '#18181B');
    const platformDeckTex = createPlatformDeckTexture(renderer, '#1E293B', '#38BDF8');
    const magmaRockTex = createRockFissureTexture(renderer, '#292524', '#F97316');

    const camera = new THREE.PerspectiveCamera(45, CANVAS_W / CANVAS_H, 0.1, 160);
    const PSCALE = 0.032;
    const toWX = (px: number) => px * PSCALE;
    const toWY = (py: number) => (CANVAS_H - py) * PSCALE;

    const hemiLight = new THREE.HemisphereLight('#7DD3FC', '#1E1B4B', 0.98);
    scene.add(hemiLight);
    const keyLight = new THREE.DirectionalLight('#FFF7ED', 2.0);
    keyLight.position.set(14, 24, 16);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight('#22D3EE', 1.0);
    rimLight.position.set(-10, 8, -12);
    scene.add(rimLight);

    // Shared Cached Geometries & Materials
    const sharedGeos = {
      star: createStarGeometry(0.32, 0.14, 0.09),
      heart: createHeartGeometry(0.28),
      bolt: createBoltGeometry(0.28),
      diamond: new THREE.OctahedronGeometry(0.26, 0),
      torus: new THREE.TorusGeometry(0.32, 0.055, 10, 24),
      sphere: new THREE.SphereGeometry(0.26, 14, 12),
      spikeCone: new THREE.ConeGeometry(0.16, 0.52, 4),
      cyl: new THREE.CylinderGeometry(0.08, 0.08, 1, 10),
      sawBlade: createSawbladeGeometry(0.6, 12, 0.1),
      craggyRock: createDisplacedRockGeometry(0.46, 1, 0.22),
    };

    const metalDarkMat = new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.42, metalness: 0.85 });
    const steelMat = new THREE.MeshStandardMaterial({ color: '#E2E8F0', roughness: 0.18, metalness: 0.92 });
    const goldMat = new THREE.MeshStandardMaterial({ color: '#FACC15', emissive: '#D97706', emissiveIntensity: 0.45, roughness: 0.18, metalness: 0.9 });
    const cyanMat = new THREE.MeshPhysicalMaterial({ color: '#22D3EE', emissive: '#0891B2', emissiveIntensity: 0.55, roughness: 0.14, clearcoat: 1.0 });
    const roseMat = new THREE.MeshStandardMaterial({ color: '#F43F5E', emissive: '#E11D48', emissiveIntensity: 0.65, roughness: 0.22, metalness: 0.55 });
    const laserCoreMat = new THREE.MeshBasicMaterial({ color: '#FFF1F2' });
    const orangeMat = new THREE.MeshStandardMaterial({ color: '#FB923C', emissive: '#EA580C', emissiveIntensity: 0.5, roughness: 0.25, metalness: 0.6 });
    const warnLineMat = new THREE.MeshBasicMaterial({ color: '#FB7185', transparent: true, opacity: 0.72 });
    const windMat = new THREE.MeshBasicMaterial({ color: '#22D3EE', transparent: true, opacity: 0.16 });
    const lavaMat = new THREE.MeshStandardMaterial({ color: '#EF4444', emissive: '#F97316', emissiveIntensity: 1.1, roughness: 0.25 });
    const hazardMat = new THREE.MeshStandardMaterial({ map: hazardTex, roughness: 0.35, metalness: 0.4 });
    const trapHazardMat = new THREE.MeshStandardMaterial({ map: trapHazardTex, emissive: '#881337', emissiveIntensity: 0.35, roughness: 0.35, metalness: 0.45 });
    const magmaRockMat = new THREE.MeshStandardMaterial({ map: magmaRockTex, emissive: '#EA580C', emissiveMap: magmaRockTex, emissiveIntensity: 0.85, roughness: 0.65, metalness: 0.15 });
    const crimsonMetalMat = new THREE.MeshStandardMaterial({ color: '#991B1B', emissive: '#7F1D1D', emissiveIntensity: 0.3, roughness: 0.35, metalness: 0.72 });
    const crimsonGlowMat = new THREE.MeshStandardMaterial({ color: '#EF4444', emissive: '#DC2626', emissiveIntensity: 0.9, roughness: 0.2, metalness: 0.4 });
    const fireCoreMat = new THREE.MeshBasicMaterial({ color: '#FDE047' });
    const fireOuterMat = new THREE.MeshStandardMaterial({ color: '#F97316', emissive: '#EA580C', emissiveIntensity: 1.0, transparent: true, opacity: 0.85, roughness: 0.2 });

    // --- 3D CYBER HERO GROUP (11+ PARTS + CRIMSON WAR-KNIGHT UPGRADE) ---
    const heroGroup = new THREE.Group();
    scene.add(heroGroup);

    const heroArmorMat = new THREE.MeshStandardMaterial({ color: '#10B981', roughness: 0.3, metalness: 0.4 });
    const heroHelmMat = new THREE.MeshStandardMaterial({ color: '#34D399', roughness: 0.22, metalness: 0.45 });
    const heroBootMat = new THREE.MeshStandardMaterial({ color: '#047857', roughness: 0.55, metalness: 0.3 });
    const visorMat = new THREE.MeshStandardMaterial({ color: '#22D3EE', emissive: '#06B6D4', emissiveIntensity: 0.9, roughness: 0.15, metalness: 0.85 });
    const capeMat = new THREE.MeshStandardMaterial({ color: '#06B6D4', roughness: 0.65, metalness: 0.15 });

    const heroBodyPivot = new THREE.Group();
    heroGroup.add(heroBodyPivot);

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.56, 0.44), heroArmorMat);
    torso.position.y = 0.58;
    heroBodyPivot.add(torso);

    const chestTrim = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.1, 0.48), steelMat);
    chestTrim.position.y = 0.68;
    heroBodyPivot.add(chestTrim);

    const helm = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.42, 0.46), heroHelmMat);
    helm.position.y = 1.04;
    heroBodyPivot.add(helm);

    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.48), visorMat);
    visor.position.set(0.14, 1.04, 0);
    heroBodyPivot.add(visor);

    // Extra 3D Crimson War-Knight Crest & Pauldrons (shown exclusively in Red Edition!)
    const redHeroGroup = new THREE.Group();
    const hornGeo = new THREE.ConeGeometry(0.085, 0.34, 6);
    const hornL = new THREE.Mesh(hornGeo, goldMat);
    hornL.position.set(0.02, 1.36, 0.17);
    hornL.rotation.x = 0.28;
    hornL.rotation.z = -0.18;
    const hornR = new THREE.Mesh(hornGeo, goldMat);
    hornR.position.set(0.02, 1.36, -0.17);
    hornR.rotation.x = -0.28;
    hornR.rotation.z = -0.18;
    const helmCrest = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.12), orangeMat);
    helmCrest.position.set(-0.04, 1.3, 0);
    const pauldronGeo = new THREE.BoxGeometry(0.32, 0.22, 0.22);
    const pauldronL = new THREE.Mesh(pauldronGeo, crimsonMetalMat);
    pauldronL.position.set(0, 0.84, 0.3);
    const pauldronR = new THREE.Mesh(pauldronGeo, crimsonMetalMat);
    pauldronR.position.set(0, 0.84, -0.3);
    const chestGem = new THREE.Mesh(sharedGeos.diamond, goldMat);
    chestGem.scale.setScalar(0.55);
    chestGem.position.set(0.3, 0.62, 0);
    redHeroGroup.add(hornL, hornR, helmCrest, pauldronL, pauldronR, chestGem);
    redHeroGroup.visible = false;
    heroBodyPivot.add(redHeroGroup);

    const capePivot = new THREE.Group();
    capePivot.position.set(-0.26, 0.82, 0);
    const capeMesh = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.54, 0.38), capeMat);
    capeMesh.position.set(-0.08, -0.22, 0);
    capePivot.add(capeMesh);
    heroBodyPivot.add(capePivot);

    const legGeo = new THREE.BoxGeometry(0.18, 0.3, 0.18);
    const leftLeg = new THREE.Mesh(legGeo, heroBootMat);
    leftLeg.position.set(-0.12, 0.15, 0.12);
    const rightLeg = new THREE.Mesh(legGeo, heroBootMat);
    rightLeg.position.set(0.12, 0.15, -0.12);
    heroBodyPivot.add(leftLeg, rightLeg);

    const thrusterMat = new THREE.MeshBasicMaterial({ color: '#22D3EE', transparent: true, opacity: 0.85 });
    const thrusterCone = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.36, 8), thrusterMat);
    thrusterCone.rotation.z = Math.PI;
    thrusterCone.position.set(0, -0.12, 0);
    thrusterCone.visible = false;
    heroBodyPivot.add(thrusterCone);

    const shieldDome = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.78, 1),
      new THREE.MeshBasicMaterial({ color: '#38BDF8', wireframe: true, transparent: true, opacity: 0.42 }),
    );
    shieldDome.position.y = 0.62;
    shieldDome.visible = false;
    heroGroup.add(shieldDome);

    const rageAuraDome = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.92, 1),
      new THREE.MeshBasicMaterial({ color: '#F97316', wireframe: true, transparent: true, opacity: 0.55 }),
    );
    rageAuraDome.position.y = 0.62;
    rageAuraDome.visible = false;
    heroGroup.add(rageAuraDome);

    const contactShadowTex = createContactShadowTexture();
    const heroShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.1, 0.9),
      new THREE.MeshBasicMaterial({ map: contactShadowTex, transparent: true, depthWrite: false, opacity: 0.48 }),
    );
    heroShadow.rotation.x = -Math.PI / 2;
    heroGroup.add(heroShadow);

    // Stage Group Holder (rebuilt cleanly whenever Part + Stage ID changes!)
    const stageRoot = new THREE.Group();
    scene.add(stageRoot);

    let builtStageKey = '';
    const platMeshes = new Map<string, THREE.Group>();
    const itemMeshes = new Map<string, THREE.Group>();
    const botMeshes = new Map<string, THREE.Group>();
    const wingDemonMeshes = new Map<string, THREE.Group>();
    const firePillarMeshes: { column: THREE.Group; warnRing: THREE.Mesh; fullH: number }[] = [];
    const sawMeshes: THREE.Group[] = [];
    const laserMeshes: THREE.Group[] = [];
    const pendulumMeshes: THREE.Group[] = [];
    const checkpointMeshes: THREE.Mesh[] = [];
    let portalGroup: THREE.Group | null = null;
    let portalCoreMesh: THREE.Mesh | null = null;
    let portalRingOuter: THREE.Mesh | null = null;

    // Dynamic entity pools (SkyDrops, ChaseSaws, Projectiles, PlayerFlameBolts)
    const skyDropPool: THREE.Group[] = [];
    const chaseSawPool: THREE.Group[] = [];
    const projPool: THREE.Mesh[] = [];
    const boltPool: THREE.Mesh[] = [];
    const PARTICLE_POOL = 26;
    const particleInst = new THREE.InstancedMesh(
      new THREE.IcosahedronGeometry(1, 0),
      new THREE.MeshBasicMaterial({ color: '#FFFFFF' }),
      PARTICLE_POOL,
    );
    particleInst.frustumCulled = false;
    scene.add(particleInst);
    const _dummy = new THREE.Object3D();
    const _col = new THREE.Color();

    // Backdrop Neon Pillars behind Stage
    const bgPillarsGroup = new THREE.Group();
    scene.add(bgPillarsGroup);

    const buildStage3D = (st: StageConfig, part: PortalPart) => {
      const isRedMode = part === 'red';
      disposeObject3D(stageRoot);
      stageRoot.clear();
      disposeObject3D(bgPillarsGroup);
      bgPillarsGroup.clear();
      platMeshes.clear();
      itemMeshes.clear();
      botMeshes.clear();
      wingDemonMeshes.clear();
      firePillarMeshes.length = 0;
      sawMeshes.length = 0;
      laserMeshes.length = 0;
      pendulumMeshes.length = 0;
      checkpointMeshes.length = 0;

      // Apply mode-specific Hero shape & lighting
      redHeroGroup.visible = isRedMode;
      heroArmorMat.color.set(isRedMode ? '#DC2626' : '#10B981');
      heroHelmMat.color.set(isRedMode ? '#EF4444' : '#34D399');
      heroBootMat.color.set(isRedMode ? '#7F1D1D' : '#047857');
      visorMat.color.set(isRedMode ? '#FACC15' : '#22D3EE');
      visorMat.emissive.set(isRedMode ? '#F59E0B' : '#06B6D4');
      capeMat.color.set(isRedMode ? '#F97316' : '#06B6D4');
      thrusterMat.color.set(isRedMode ? '#F97316' : '#22D3EE');
      rimLight.color.set(isRedMode ? '#EF4444' : '#22D3EE');
      hemiLight.color.set(isRedMode ? '#FCA5A5' : '#7DD3FC');

      const theme = st.theme;
      const skyKey = `${theme.bgTop}-${theme.bgBottom}-${theme.platBorder}`;
      let skyTex = skyTexCache.get(skyKey);
      if (!skyTex) {
        skyTex = createScenicSkyTexture(renderer, theme.bgTop, theme.bgBottom, theme.platFill, theme.platBorder, theme.bgTop);
        skyTexCache.set(skyKey, skyTex);
      }
      scene.background = skyTex;
      (scene.fog as THREE.Fog).color.set(theme.bgBottom);

      const solidMat = new THREE.MeshStandardMaterial({ map: platformDeckTex, color: theme.platFill, roughness: 0.4, metalness: 0.35 });
      const borderMat = new THREE.MeshStandardMaterial({ color: theme.platBorder, emissive: theme.platBorder, emissiveIntensity: 0.45, roughness: 0.22, metalness: 0.65 });
      const bounceMat = new THREE.MeshStandardMaterial({ color: isRedMode ? '#F97316' : '#10B981', emissive: isRedMode ? '#C2410C' : '#059669', emissiveIntensity: 0.55, roughness: 0.24 });
      const crumbleMat = new THREE.MeshStandardMaterial({ color: '#B45309', emissive: '#78350F', emissiveIntensity: 0.2, roughness: 0.65, metalness: 0.15 });
      const iceMat = new THREE.MeshPhysicalMaterial({ color: isRedMode ? '#FB7185' : '#38BDF8', emissive: isRedMode ? '#9F1239' : '#0284C7', emissiveIntensity: 0.28, roughness: 0.1, metalness: 0.1, clearcoat: 1.0 });

      // Parallax background 3D cyber spires + floating crystal arches along -Z
      for (let x = 2; x < toWX(st.worldWidth) + 10; x += 4.2) {
        const h = 4.6 + ((x * 7) % 6);
        const zDepth = -7.5 - ((x * 3) % 5);
        const pil = new THREE.Mesh(new THREE.BoxGeometry(0.95, h, 0.95), isRedMode ? crimsonMetalMat : metalDarkMat);
        pil.position.set(x, h * 0.4 - 2.2, zDepth);
        const crown = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.24, 1.1), borderMat);
        crown.position.set(x, h * 0.9 - 2.2, zDepth);
        const beacon = new THREE.Mesh(sharedGeos.diamond, borderMat);
        beacon.position.set(x, h * 0.9 - 1.55, zDepth);
        bgPillarsGroup.add(pil, crown, beacon);
      }

      // Platforms
      st.platforms.forEach((pl) => {
        const pg = new THREE.Group();
        const pw = pl.w * PSCALE;
        const ph = pl.h * PSCALE;
        const deckMat =
          pl.type === 'bounce' ? bounceMat
            : pl.type === 'crumble' ? crumbleMat
              : pl.type === 'trapdoor' ? trapHazardMat
                : pl.type === 'ice' ? iceMat
                  : solidMat;
        const deck = new THREE.Mesh(new THREE.BoxGeometry(pw, ph, 1.9), deckMat);
        const trim = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.06, 0.1, 1.98), pl.type === 'bounce' ? bounceMat : pl.type === 'trapdoor' ? roseMat : borderMat);
        trim.position.y = ph * 0.5 - 0.02;
        pg.add(deck, trim);
        if (pl.type === 'trapdoor') {
          const seam = new THREE.Mesh(new THREE.BoxGeometry(0.1, ph + 0.08, 2.02), goldMat);
          pg.add(seam);
        }
        pg.position.set(toWX(pl.x + pl.w * 0.5), toWY(pl.y + pl.h * 0.5), 0);
        stageRoot.add(pg);
        platMeshes.set(pl.id, pg);
      });

      // Lava
      st.lava.forEach((lv) => {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(lv.w * PSCALE, lv.h * PSCALE, 2.25), lavaMat);
        mesh.position.set(toWX(lv.x + lv.w * 0.5), toWY(lv.y + lv.h * 0.5), 0);
        stageRoot.add(mesh);
      });

      // Wind zones
      st.winds.forEach((w) => {
        const wm = new THREE.Mesh(new THREE.BoxGeometry(w.w * PSCALE, w.h * PSCALE, 1.5), windMat);
        wm.position.set(toWX(w.x + w.w * 0.5), toWY(w.y + w.h * 0.5), 0);
        stageRoot.add(wm);
      });

      // Spikes (forged iron hazard bed + socketed brushed-steel razor spikes)
      st.spikes.forEach((sp) => {
        const count = Math.max(2, Math.floor(sp.w / 14));
        const step = sp.w / count;
        const baseY = toWY(sp.y + sp.h);
        const plinth = new THREE.Mesh(new THREE.BoxGeometry(sp.w * PSCALE, 0.1, 0.96), metalDarkMat);
        plinth.position.set(toWX(sp.x + sp.w * 0.5), baseY + 0.05, 0);
        const trim = new THREE.Mesh(new THREE.BoxGeometry(sp.w * PSCALE + 0.04, 0.045, 1.02), hazardMat);
        trim.position.set(toWX(sp.x + sp.w * 0.5), baseY + 0.095, 0);
        stageRoot.add(plinth, trim);
        const socketGeo = new THREE.CylinderGeometry(0.11, 0.13, 0.06, 8);
        for (let i = 0; i < count; i++) {
          const sx = toWX(sp.x + (i + 0.5) * step);
          const sW = (step * PSCALE) / 0.34;
          const sH = Math.max(0.75, (sp.h * PSCALE) / 0.52);
          const socket = new THREE.Mesh(socketGeo, metalDarkMat);
          socket.scale.set(sW, 1, sW);
          socket.position.set(sx, baseY + 0.12, 0);
          const spike = new THREE.Mesh(sharedGeos.spikeCone, steelMat);
          spike.scale.set(sW, sH, sW);
          spike.rotation.y = Math.PI * 0.25;
          spike.position.set(sx, baseY + 0.12 + 0.25 * sH, 0);
          const tip = new THREE.Mesh(sharedGeos.spikeCone, roseMat);
          tip.scale.set(sW * 0.42, sH * 0.26, sW * 0.42);
          tip.rotation.y = Math.PI * 0.25;
          tip.position.set(sx, baseY + 0.12 + 0.42 * sH, 0);
          stageRoot.add(socket, spike, tip);
        }
      });

      // Checkpoints
      st.checkpoints.forEach((cp) => {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.35, 8), steelMat);
        pole.position.set(toWX(cp.x), toWY(cp.y - 21), 0);
        const flag = new THREE.Mesh(
          new THREE.BoxGeometry(0.55, 0.35, 0.08),
          new THREE.MeshStandardMaterial({ color: '#64748B', emissive: '#000000', roughness: 0.4 }),
        );
        flag.position.set(toWX(cp.x) + 0.3, toWY(cp.y - 34), 0);
        stageRoot.add(pole, flag);
        checkpointMeshes.push(flag);
      });

      // Teleporters
      st.teleporters.forEach((tp) => {
        const ring = new THREE.Mesh(
          sharedGeos.torus,
          new THREE.MeshStandardMaterial({ color: tp.color, emissive: tp.color, emissiveIntensity: 0.65, roughness: 0.2 }),
        );
        ring.rotation.x = Math.PI / 2;
        ring.scale.setScalar(1.3);
        ring.position.set(toWX(tp.x), toWY(tp.y), 0);
        stageRoot.add(ring);
      });

      // Ornate Goal Portal (Upgraded Crimson Demon Gate Shrine in Red Mode!)
      portalGroup = new THREE.Group();
      portalRingOuter = new THREE.Mesh(
        new THREE.TorusGeometry(0.85, 0.11, 12, 32),
        new THREE.MeshStandardMaterial({
          color: isRedMode ? '#EF4444' : '#FACC15',
          emissive: isRedMode ? '#DC2626' : '#D97706',
          emissiveIntensity: 0.55,
          roughness: 0.2,
          metalness: 0.85,
        }),
      );
      const innerRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.62, 0.06, 10, 28),
        isRedMode ? orangeMat : cyanMat,
      );
      portalCoreMesh = new THREE.Mesh(sharedGeos.diamond, isRedMode ? crimsonGlowMat : goldMat);
      portalCoreMesh.scale.setScalar(1.55);
      const pedestal = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.22, 1.2), isRedMode ? crimsonMetalMat : metalDarkMat);
      pedestal.position.y = -0.95;
      portalGroup.add(portalRingOuter, innerRing, portalCoreMesh, pedestal);
      if (isRedMode) {
        const archPillarL = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.5, 5), crimsonMetalMat);
        archPillarL.position.set(-0.92, -0.2, 0);
        const archPillarR = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.5, 5), crimsonMetalMat);
        archPillarR.position.set(0.92, -0.2, 0);
        const crownFlame = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), goldMat);
        crownFlame.position.set(0, 1.05, 0);
        portalGroup.add(archPillarL, archPillarR, crownFlame);
      }
      portalGroup.position.set(toWX(st.portal.x), toWY(st.portal.y), 0);
      stageRoot.add(portalGroup);

      // Collectibles
      st.items.forEach((it) => {
        const ig = new THREE.Group();
        if (it.kind === 'star') {
          ig.add(new THREE.Mesh(sharedGeos.star, goldMat));
        } else if (it.kind === 'key') {
          const kMat = isRedMode ? orangeMat : cyanMat;
          const kRing = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.045, 8, 18), kMat);
          kRing.position.x = -0.16;
          const kShaft = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.08), kMat);
          kShaft.position.x = 0.14;
          const kTooth = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.08), goldMat);
          kTooth.position.set(0.26, -0.08, 0);
          ig.add(kRing, kShaft, kTooth);
        } else if (it.kind === 'heart') {
          ig.add(new THREE.Mesh(sharedGeos.heart, roseMat));
        } else if (it.kind === 'jumpGem') {
          const r = new THREE.Mesh(sharedGeos.torus, goldMat);
          const d = new THREE.Mesh(sharedGeos.diamond, cyanMat);
          ig.add(r, d);
        } else if (it.kind === 'dashOrb') {
          const r = new THREE.Mesh(sharedGeos.torus, goldMat);
          const b = new THREE.Mesh(sharedGeos.bolt, cyanMat);
          ig.add(r, b);
        } else if (it.kind === 'rageOrb') {
          const rCore = new THREE.Mesh(sharedGeos.sphere, crimsonGlowMat);
          const rHalo = new THREE.Mesh(sharedGeos.torus, orangeMat);
          const rHalo2 = new THREE.Mesh(sharedGeos.torus, goldMat);
          rHalo2.rotation.x = Math.PI / 2;
          ig.add(rCore, rHalo, rHalo2);
        } else if (it.kind === 'freeze') {
          const f = new THREE.Mesh(sharedGeos.diamond, cyanMat);
          const r = new THREE.Mesh(sharedGeos.torus, steelMat);
          ig.add(f, r);
        } else {
          // shield
          const sCore = new THREE.Mesh(sharedGeos.diamond, cyanMat);
          const sRing = new THREE.Mesh(sharedGeos.torus, steelMat);
          ig.add(sCore, sRing);
        }
        ig.position.set(toWX(it.x), toWY(it.y), 0);
        stageRoot.add(ig);
        itemMeshes.set(it.id, ig);
      });

      // Sentry Bots (Upgraded Horned Crimson Demon Bots in Red Mode!)
      st.bots.forEach((bot) => {
        const bg = new THREE.Group();
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(0.84, 0.72, 0.68),
          isRedMode ? crimsonMetalMat : metalDarkMat,
        );
        body.position.y = 0.36;
        const visor = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 0.72), isRedMode ? goldMat : roseMat);
        visor.position.y = 0.45;
        if (isRedMode) {
          const bHornL = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.34, 5), orangeMat);
          bHornL.position.set(-0.24, 0.86, 0.18);
          bHornL.rotation.z = 0.25;
          const bHornR = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.34, 5), orangeMat);
          bHornR.position.set(-0.24, 0.86, -0.18);
          bHornR.rotation.z = 0.25;
          bg.add(body, visor, bHornL, bHornR);
        } else {
          const ant = new THREE.Mesh(sharedGeos.cyl, orangeMat);
          ant.scale.y = 0.25;
          ant.position.y = 0.82;
          bg.add(body, visor, ant);
        }
        bg.position.set(toWX(bot.x1), toWY(bot.y), 0);
        stageRoot.add(bg);
        botMeshes.set(bot.id, bg);
      });

      // NEW RED MONSTERS: Winged Crimson Gargoyle Demons
      (st.wingDemons || []).forEach((wd) => {
        const wg = new THREE.Group();
        const body = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), crimsonGlowMat);
        const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), fireCoreMat);
        eyeL.position.set(0.24, 0.08, 0.14);
        const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), fireCoreMat);
        eyeR.position.set(0.24, 0.08, -0.14);
        const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.28, 5), goldMat);
        hornL.position.set(0.02, 0.38, 0.16);
        hornL.rotation.x = 0.35;
        const hornR = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.28, 5), goldMat);
        hornR.position.set(0.02, 0.38, -0.16);
        hornR.rotation.x = -0.35;

        const wingGeo = new THREE.BoxGeometry(0.12, 0.06, 0.72);
        const wingL = new THREE.Mesh(wingGeo, crimsonMetalMat);
        wingL.name = 'wingL';
        wingL.position.set(-0.04, 0.12, 0.44);
        const wingR = new THREE.Mesh(wingGeo, crimsonMetalMat);
        wingR.name = 'wingR';
        wingR.position.set(-0.04, 0.12, -0.44);

        const tail = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.45, 6), orangeMat);
        tail.rotation.z = Math.PI / 2;
        tail.position.set(-0.46, -0.06, 0);

        wg.add(body, eyeL, eyeR, hornL, hornR, wingL, wingR, tail);
        wg.position.set(toWX(wd.x1), toWY(wd.baseY), 0);
        stageRoot.add(wg);
        wingDemonMeshes.set(wd.id, wg);
      });

      // NEW RED HAZARDS: Erupting Magma Fire Pillars
      (st.firePillars || []).forEach((fp) => {
        const fpg = new THREE.Group();
        const fullH = Math.max(1.2, fp.height * PSCALE);
        const grate = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.16, 0.96), crimsonMetalMat);
        grate.position.set(toWX(fp.x), toWY(fp.yBottom) + 0.06, 0);

        const warnRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.055, 8, 20), goldMat);
        warnRing.rotation.x = Math.PI / 2;
        warnRing.position.set(toWX(fp.x), toWY(fp.yBottom) + 0.16, 0);

        const column = new THREE.Group();
        column.position.set(toWX(fp.x), toWY(fp.yBottom) + 0.14, 0);
        const outerCol = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.4, fullH, 10), fireOuterMat);
        outerCol.position.y = fullH * 0.5;
        const innerCol = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, fullH * 0.92, 8), fireCoreMat);
        innerCol.position.y = fullH * 0.46;
        column.add(outerCol, innerCol);

        fpg.add(grate, warnRing, column);
        stageRoot.add(fpg);
        firePillarMeshes.push({ column, warnRing, fullH });
      });

      // Saws (beveled 12-tooth steel circular sawblade + bolted track rail)
      st.saws.forEach((saw) => {
        const rDx = toWX(saw.x2 - saw.x1);
        const rDy = toWY(saw.y2) - toWY(saw.y1);
        const railLen = Math.hypot(rDx, rDy);
        if (railLen > 0.2) {
          const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, railLen, 8), metalDarkMat);
          rail.position.set(toWX((saw.x1 + saw.x2) * 0.5), toWY((saw.y1 + saw.y2) * 0.5), -0.18);
          rail.rotation.z = Math.atan2(rDy, rDx) - Math.PI / 2;
          const cap1 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.24), steelMat);
          cap1.position.set(toWX(saw.x1), toWY(saw.y1), -0.18);
          const cap2 = cap1.clone();
          cap2.position.set(toWX(saw.x2), toWY(saw.y2), -0.18);
          stageRoot.add(rail, cap1, cap2);
        }
        const sg = new THREE.Group();
        const bladeScale = (saw.r * PSCALE) / 0.6;
        const blade = new THREE.Mesh(sharedGeos.sawBlade, steelMat);
        blade.scale.setScalar(bladeScale);
        const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.28 * bladeScale, 0.28 * bladeScale, 0.16, 16), metalDarkMat);
        flange.rotation.x = Math.PI / 2;
        const warnRing = new THREE.Mesh(new THREE.TorusGeometry(0.26 * bladeScale, 0.032 * bladeScale, 8, 20), roseMat);
        const centerBolt = new THREE.Mesh(new THREE.CylinderGeometry(0.1 * bladeScale, 0.1 * bladeScale, 0.24, 6), goldMat);
        centerBolt.rotation.x = Math.PI / 2;
        sg.add(blade, flange, warnRing, centerBolt);
        sg.position.set(toWX(saw.x1), toWY(saw.y1), 0);
        stageRoot.add(sg);
        sawMeshes.push(sg);
      });

      // Lasers (twin emitter caps + white plasma inner core + red outer aura)
      st.lasers.forEach((ls) => {
        const lg = new THREE.Group();
        const len = Math.max(0.4, (ls.y2 - ls.y1) * PSCALE);
        const capTop = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.3, 0.58), hazardMat);
        capTop.position.set(toWX(ls.x), toWY(ls.y1), 0);
        const capBot = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.26, 0.58), hazardMat);
        capBot.position.set(toWX(ls.x), toWY(ls.y2), 0);
        const beamGroup = new THREE.Group();
        beamGroup.name = 'beam';
        beamGroup.position.set(toWX(ls.x), toWY((ls.y1 + ls.y2) * 0.5), 0);
        const outerBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, len, 10), roseMat);
        const coreBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, len, 8), laserCoreMat);
        beamGroup.add(outerBeam, coreBeam);
        lg.add(capTop, capBot, beamGroup);
        stageRoot.add(lg);
        laserMeshes.push(lg);
      });

      // Pendulums (forged-iron chained spiked wrecking mace)
      st.pendulums.forEach((pnd) => {
        const pg = new THREE.Group();
        const lenW = pnd.len * PSCALE;
        const rW = pnd.r * PSCALE;
        const anchorHub = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.34, 12), metalDarkMat);
        anchorHub.rotation.x = Math.PI / 2;
        const anchorPin = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.4, 8), goldMat);
        anchorPin.rotation.x = Math.PI / 2;
        pg.add(anchorHub, anchorPin);

        const linkCount = Math.max(4, Math.floor(lenW / 0.24));
        const linkGeo = new THREE.TorusGeometry(0.09, 0.032, 6, 12);
        for (let i = 0; i < linkCount; i++) {
          const lk = new THREE.Mesh(linkGeo, i % 2 === 0 ? steelMat : metalDarkMat);
          lk.position.y = -((i + 0.5) / linkCount) * lenW;
          lk.rotation.y = i % 2 === 0 ? 0 : Math.PI / 2;
          pg.add(lk);
        }

        const maceHead = new THREE.Group();
        maceHead.position.y = -lenW;
        const ball = new THREE.Mesh(new THREE.SphereGeometry(rW * 0.86, 18, 14), metalDarkMat);
        const belt = new THREE.Mesh(new THREE.TorusGeometry(rW * 0.87, rW * 0.1, 8, 22), roseMat);
        const belt2 = belt.clone();
        belt2.rotation.y = Math.PI / 2;
        maceHead.add(ball, belt, belt2);
        for (let k = 0; k < 8; k++) {
          const sp = new THREE.Mesh(sharedGeos.spikeCone, steelMat);
          const ang = (k * Math.PI) / 4;
          sp.scale.set(rW * 1.15, rW * 1.0, rW * 1.15);
          sp.position.set(Math.cos(ang) * rW * 0.96, Math.sin(ang) * rW * 0.96, 0);
          sp.rotation.z = ang - Math.PI / 2;
          maceHead.add(sp);
        }
        pg.add(maceHead);
        pg.position.set(toWX(pnd.ax), toWY(pnd.ay), 0);
        stageRoot.add(pg);
        pendulumMeshes.push(pg);
      });

      // Turrets (armored gun housing + hazard base + cooling-ring steel barrel)
      (st.turrets || []).forEach((tur) => {
        const tg = new THREE.Group();
        const basePad = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.16, 0.86), hazardMat);
        basePad.position.y = -0.34;
        const box = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.64, 0.7), metalDarkMat);
        const eyeSlot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.74), roseMat);
        eyeSlot.position.set(tur.dir * 0.18, 0.12, 0);
        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.64, 12), steelMat);
        barrel.rotation.z = Math.PI / 2;
        barrel.position.set(tur.dir * 0.52, -0.02, 0);
        const muzzleRing = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.04, 8, 16), roseMat);
        muzzleRing.rotation.y = Math.PI / 2;
        muzzleRing.position.set(tur.dir * 0.84, -0.02, 0);
        tg.add(basePad, box, eyeSlot, barrel, muzzleRing);
        tg.position.set(toWX(tur.x), toWY(tur.y), 0);
        stageRoot.add(tg);
      });

      builtStageKey = `${part}-${st.id}`;
    };

    const syncMountSize = () => {
      const rect = mount.getBoundingClientRect();
      if (rect.width > 10 && rect.height > 10) {
        renderer.setSize(rect.width, rect.height, false);
        const aspect = rect.width / rect.height;
        camera.aspect = aspect;
        const baseFovRad = THREE.MathUtils.degToRad(45);
        const refAspect = 1.65;
        if (aspect < refAspect) {
          const wideFovRad =
            2 * Math.atan(Math.tan(baseFovRad / 2) * (refAspect / Math.max(0.55, aspect)));
          camera.fov = Math.min(76, THREE.MathUtils.radToDeg(wideFovRad));
        } else {
          camera.fov = 45;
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
    let lastIdleRender = 0;
    let syncTimer = 0;
    let prevDashReady = true;
    let prevShootReady = true;
    let prevFreezeLeft = 0;
    let prevShieldLeft = 0;
    let prevRageLeft = 0;

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const hurtPlayer = () => {
      const s = simRef.current;
      if (s.invulnTimer > 0) return;

      if (s.shieldTimer > 0) {
        s.shieldTimer = 0;
        setShieldTimeLeft(0);
        prevShieldLeft = 0;
        s.invulnTimer = 1.4;
        s.vy = -340;
        s.shakeTimer = 0.2;
        audioRef.current.tone(360, 110, 0.2, 'sawtooth', 0.1);
        spawnBurst(s.px + PLAYER_W / 2, s.py + PLAYER_H / 2, '#38BDF8', 22, 240);
        addFloat(s.px + 14, s.py - 12, isEn ? 'SHIELD SAVED!' : 'انكسر الدرع!', '#38BDF8');
        return;
      }

      s.lives -= 1;
      setLives(s.lives);
      s.shakeTimer = 0.28;
      audioRef.current.tone(200, 60, 0.22, 'sawtooth', 0.12);
      spawnBurst(s.px + PLAYER_W / 2, s.py + PLAYER_H / 2, '#F43F5E', 24, 240);

      if (s.lives <= 0) {
        s.state = 'GAME_OVER';
        setGameState('GAME_OVER');
      } else {
        s.px = s.respawnX;
        s.py = s.respawnY - 12;
        s.vx = 0;
        s.vy = -220;
        s.invulnTimer = 1.65;
        s.projectiles = [];
        s.activeSkyDrops = [];
        s.trapdoorState.forEach((v) => {
          v.triggeredAt = null;
          v.openedAt = null;
        });
        s.crumbleState.forEach((v) => {
          v.triggeredAt = null;
        });
        s.activeChaseSaws.forEach((cs) => {
          if (cs.triggerX > s.respawnX - 80 && cs.state !== 'gone') {
            cs.state = 'hidden';
            cs.x = cs.spawnX;
            cs.y = cs.spawnY;
            cs.lifeLeft = cs.duration;
            cs.eruptTimer = 0.36;
          }
        });
        addFloat(s.px + 14, s.py - 14, isEn ? 'RESPAWN!' : 'عودة!', '#FB7185');
      }
    };

    const tick = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.04, (now - lastTime) / 1000);
      lastTime = now;
      const s = simRef.current;
      const st = s.stage;

      if (
        s.state !== 'PLAYING' &&
        s.particles.length === 0 &&
        s.floatingTexts.length === 0 &&
        s.shakeTimer <= 0 &&
        now - lastIdleRender < 75
      ) {
        scheduleNextFrame(
          renderer,
          isSoftwareGl,
          tick,
          (id) => { timerId = id; },
          (id) => { rafId = id; },
        );
        return;
      }
      lastIdleRender = now;
      s.animTime += dt;

      if (s.state === 'PLAYING') {
        if (s.invulnTimer > 0) s.invulnTimer = Math.max(0, s.invulnTimer - dt);
        if (s.dashCooldown > 0) s.dashCooldown = Math.max(0, s.dashCooldown - dt);
        if (s.shootCooldown > 0) s.shootCooldown = Math.max(0, s.shootCooldown - dt);
        if (s.freezeTimer > 0) s.freezeTimer = Math.max(0, s.freezeTimer - dt);
        if (s.rageTimer > 0) s.rageTimer = Math.max(0, s.rageTimer - dt);
        if (s.shieldTimer > 0) s.shieldTimer = Math.max(0, s.shieldTimer - dt);
        if (s.warpCooldown > 0) s.warpCooldown = Math.max(0, s.warpCooldown - dt);
        if (s.shakeTimer > 0) s.shakeTimer = Math.max(0, s.shakeTimer - dt);

        const isFrozen = s.freezeTimer > 0;
        if (!isFrozen) {
          s.hazardTime += dt;
        }

        const isPlatPassable = (pl: StagePlat) => {
          if (pl.type === 'crumble') {
            const cs = s.crumbleState.get(pl.id);
            return Boolean(cs && cs.triggeredAt !== null && s.animTime - cs.triggeredAt > 0.65);
          }
          if (pl.type === 'trapdoor') {
            const td = s.trapdoorState.get(pl.id);
            return Boolean(td && td.openedAt !== null);
          }
          return false;
        };

        // Update moving platforms, crumble & trapdoor timers
        for (const pl of st.platforms) {
          const prev = s.platPositions.get(pl.id) || { x: pl.x, y: pl.y, dx: 0, dy: 0 };
          let nx = pl.x;
          let ny = pl.y;
          if (pl.type === 'moving') {
            const osc = (Math.sin(s.animTime * (pl.moveSpeed || 2)) + 1) * 0.5;
            nx = pl.x + (pl.moveDx || 0) * osc;
            ny = pl.y + (pl.moveDy || 0) * osc;
          }
          s.platPositions.set(pl.id, { x: nx, y: ny, dx: nx - prev.x, dy: ny - prev.y });

          if (pl.type === 'crumble') {
            const cs = s.crumbleState.get(pl.id);
            if (cs && cs.triggeredAt !== null) {
              const elapsed = s.animTime - cs.triggeredAt;
              if (elapsed > 3.1) {
                cs.triggeredAt = null;
              }
            }
          } else if (pl.type === 'trapdoor') {
            const td = s.trapdoorState.get(pl.id);
            if (td) {
              if (td.openedAt !== null) {
                if (s.animTime - td.openedAt > 2.6) {
                  td.openedAt = null;
                  td.triggeredAt = null;
                }
              } else if (td.triggeredAt !== null && s.animTime - td.triggeredAt >= 0.15) {
                td.openedAt = s.animTime;
                audioRef.current.tone(190, 85, 0.12, 'sawtooth', 0.08);
                spawnBurst(nx + pl.w / 2, ny + 8, '#F97316', 14, 160);
                addFloat(nx + pl.w / 2, ny - 14, isEn ? 'TRAP OPEN!' : 'انفتحت الأرض!', '#FB7185');
              }
            }
          }
        }

        // Handle Dash trigger
        if (inputRef.current.dashQueued) {
          inputRef.current.dashQueued = false;
          if (s.dashCooldown <= 0 && s.dashTimer <= 0) {
            s.dashTimer = 0.17;
            s.dashCooldown = 0.95;
            s.vx = s.facing * 720;
            s.vy = 0;
            audioRef.current.tone(360, 820, 0.12, 'sine', 0.08);
            spawnBurst(s.px + PLAYER_W / 2, s.py + PLAYER_H / 2, s.part === 'red' ? '#F97316' : '#22D3EE', 12, 180);
          }
        }

        // Handle Crimson Flame Shot (Red Mode Attack!)
        if (inputRef.current.shootQueued) {
          inputRef.current.shootQueued = false;
          if (s.part === 'red' && s.shootCooldown <= 0) {
            s.shootCooldown = 0.34;
            s.playerBolts.push({
              x: s.px + PLAYER_W / 2 + s.facing * 18,
              y: s.py + PLAYER_H * 0.45,
              vx: s.facing * 570,
              life: 1.05,
            });
            audioRef.current.tone(620, 260, 0.09, 'sawtooth', 0.07);
            spawnBurst(s.px + PLAYER_W / 2 + s.facing * 14, s.py + PLAYER_H * 0.45, '#F97316', 8, 120);
          }
        }

        // Standing surface check for friction
        let onIce = false;
        let standingPlatDeltaX = 0;
        let standingPlatDeltaY = 0;
        for (const pl of st.platforms) {
          const pos = s.platPositions.get(pl.id);
          if (!pos) continue;
          if (isPlatPassable(pl)) continue;
          const onTop =
            s.px + PLAYER_W > pos.x + 2 &&
            s.px < pos.x + pl.w - 2 &&
            Math.abs(s.py + PLAYER_H - pos.y) <= 4 &&
            s.vy >= 0;
          if (onTop) {
            if (pl.type === 'ice') onIce = true;
            standingPlatDeltaX = pos.dx;
            standingPlatDeltaY = pos.dy;
            break;
          }
        }

        if (s.dashTimer > 0) {
          s.dashTimer = Math.max(0, s.dashTimer - dt);
          s.vy = 0;
          s.afterimages.push({ x: s.px, y: s.py, life: 0, maxLife: 0.2 });
        } else {
          const targetDir = (inputRef.current.right ? 1 : 0) - (inputRef.current.left ? 1 : 0);
          if (targetDir !== 0) s.facing = targetDir as 1 | -1;
          const maxSpd = s.rageTimer > 0 ? 355 : 295;
          const accel = onIce ? 720 : 2100;
          const friction = onIce ? 260 : 1850;
          if (targetDir !== 0) {
            s.vx += targetDir * accel * dt;
            s.vx = Math.max(-maxSpd, Math.min(maxSpd, s.vx));
          } else {
            if (Math.abs(s.vx) <= friction * dt) s.vx = 0;
            else s.vx -= Math.sign(s.vx) * friction * dt;
          }

          // Wind Updraft Zones
          let inWind = false;
          for (const w of st.winds) {
            if (
              s.px + PLAYER_W > w.x &&
              s.px < w.x + w.w &&
              s.py + PLAYER_H > w.y &&
              s.py < w.y + w.h
            ) {
              inWind = true;
              break;
            }
          }
          if (inWind) {
            s.vy -= 2150 * dt;
            s.vy = Math.max(-410, s.vy);
            if (Math.random() < 0.35) {
              s.particles.push({
                x: s.px + Math.random() * PLAYER_W,
                y: s.py + PLAYER_H,
                vx: (Math.random() - 0.5) * 40,
                vy: -140,
                life: 0,
                maxLife: 0.35,
                color: '#67E8F9',
                size: 2.5,
              });
            }
          } else {
            s.vy += 1550 * dt;
            s.vy = Math.min(820, s.vy);
          }
        }

        // Jump execution
        if (s.grounded) {
          s.coyoteTimer = 0.095;
          s.jumpsLeft = 2;
        } else {
          s.coyoteTimer = Math.max(0, s.coyoteTimer - dt);
        }

        if (inputRef.current.jumpQueued) {
          inputRef.current.jumpQueued = false;
          if (s.coyoteTimer > 0) {
            s.vy = -595;
            s.grounded = false;
            s.coyoteTimer = 0;
            s.jumpsLeft = 1;
            audioRef.current.tone(280, 560, 0.11, 'square', 0.07);
            spawnBurst(s.px + PLAYER_W / 2, s.py + PLAYER_H, '#67E8F9', 6, 100);
          } else if (s.jumpsLeft > 0) {
            s.vy = -545;
            s.jumpsLeft = 0;
            audioRef.current.tone(410, 790, 0.11, 'triangle', 0.08);
            spawnBurst(s.px + PLAYER_W / 2, s.py + PLAYER_H, '#FDE047', 10, 150);
          }
        }

        // Move X & resolve solid wall collisions
        s.px += s.vx * dt + standingPlatDeltaX;
        s.px = Math.max(0, Math.min(st.worldWidth - PLAYER_W, s.px));

        for (const pl of st.platforms) {
          const pos = s.platPositions.get(pl.id);
          if (!pos) continue;
          if (isPlatPassable(pl)) continue;

          if (
            s.px + PLAYER_W > pos.x &&
            s.px < pos.x + pl.w &&
            s.py + PLAYER_H > pos.y + 4 &&
            s.py < pos.y + pl.h - 4
          ) {
            if (s.vx > 0) s.px = pos.x - PLAYER_W;
            else if (s.vx < 0) s.px = pos.x + pl.w;
            s.vx = 0;
          }
        }

        // Move Y & resolve top/bottom platform collisions
        s.py += s.vy * dt + standingPlatDeltaY;
        s.grounded = false;

        for (const pl of st.platforms) {
          const pos = s.platPositions.get(pl.id);
          if (!pos) continue;
          if (isPlatPassable(pl)) continue;

          if (
            s.px + PLAYER_W > pos.x + 2 &&
            s.px < pos.x + pl.w - 2 &&
            s.py + PLAYER_H > pos.y &&
            s.py < pos.y + pl.h
          ) {
            if (s.vy >= 0) {
              s.py = pos.y - PLAYER_H;
              if (pl.type === 'bounce') {
                s.vy = -785;
                s.grounded = false;
                s.jumpsLeft = 1;
                audioRef.current.tone(330, 1020, 0.16, 'sine', 0.08);
                spawnBurst(s.px + PLAYER_W / 2, pos.y, '#34D399', 14, 180);
              } else {
                s.vy = 0;
                s.grounded = true;
                if (pl.type === 'crumble') {
                  const cs = s.crumbleState.get(pl.id);
                  if (cs && cs.triggeredAt === null) {
                    cs.triggeredAt = s.animTime;
                  }
                } else if (pl.type === 'trapdoor') {
                  const td = s.trapdoorState.get(pl.id);
                  if (td && td.triggeredAt === null && td.openedAt === null) {
                    td.triggeredAt = s.animTime;
                  }
                }
              }
            } else if (s.vy < 0) {
              s.py = pos.y + pl.h;
              s.vy = 0;
            }
          }
        }

        // Fall into bottom void
        if (s.py > CANVAS_H + 35) {
          hurtPlayer();
        }

        // Checkpoints
        st.checkpoints.forEach((cp, idx) => {
          if (!s.activatedCheckpoints.has(idx)) {
            if (
              Math.abs(s.px + PLAYER_W / 2 - cp.x) < 26 &&
              Math.abs(s.py + PLAYER_H - cp.y) < 42
            ) {
              s.activatedCheckpoints.add(idx);
              s.respawnX = cp.x - PLAYER_W / 2;
              s.respawnY = cp.y - PLAYER_H - 4;
              audioRef.current.fanfare();
              spawnBurst(cp.x, cp.y - 24, '#34D399', 20, 200);
              addFloat(cp.x, cp.y - 42, isEn ? 'CHECKPOINT!' : 'نقطة حفظ!', '#34D399');
            }
          }
        });

        // Teleporter Pads
        if (s.warpCooldown <= 0) {
          for (const tp of st.teleporters) {
            if (
              s.px + PLAYER_W > tp.x - 16 &&
              s.px < tp.x + 16 &&
              s.py + PLAYER_H >= tp.y - 8 &&
              s.py <= tp.y + 18
            ) {
              s.warpCooldown = 1.0;
              s.px = tp.targetX;
              s.py = tp.targetY;
              s.vy = -120;
              audioRef.current.tone(420, 1180, 0.2, 'sine', 0.09);
              spawnBurst(tp.x, tp.y, tp.color, 18, 220);
              spawnBurst(tp.targetX + PLAYER_W / 2, tp.targetY + PLAYER_H / 2, tp.color, 22, 240);
              addFloat(tp.targetX + 14, tp.targetY - 14, isEn ? 'WARP!' : 'انتقال!', tp.color);
              break;
            }
          }
        }

        // Items Collection
        for (const it of st.items) {
          if (s.collectedIds.has(it.id)) continue;
          const dist = Math.hypot(s.px + PLAYER_W / 2 - it.x, s.py + PLAYER_H / 2 - it.y);
          if (dist < 26) {
            s.collectedIds.add(it.id);
            if (it.kind === 'jumpGem') {
              s.jumpsLeft = 2;
              s.dashCooldown = 0;
              s.vy = Math.min(s.vy, -320);
              setDashReady(true);
              audioRef.current.tone(660, 1240, 0.11, 'sine', 0.075);
              spawnBurst(it.x, it.y, '#22D3EE', 12, 160);
              addFloat(it.x, it.y - 12, isEn ? 'ENERGY JUMP!' : 'طاقة قفز!', '#67E8F9');
            } else if (it.kind === 'star') {
              s.starsEarned += 1;
              setStarsGot(s.starsEarned);
              audioRef.current.fanfare();
              spawnBurst(it.x, it.y, '#FDE047', 18, 200);
              addFloat(it.x, it.y - 14, '★', '#FDE047');
            } else if (it.kind === 'key') {
              s.keysCollected += 1;
              setKeysGot(s.keysCollected);
              audioRef.current.fanfare();
              spawnBurst(it.x, it.y, '#22D3EE', 22, 220);
              addFloat(it.x, it.y - 14, isEn ? 'KEY!' : 'مفتاح!', '#67E8F9');
            } else if (it.kind === 'shield') {
              s.shieldTimer = 10.0;
              setShieldTimeLeft(10);
              audioRef.current.tone(520, 920, 0.15, 'triangle', 0.08);
              spawnBurst(it.x, it.y, '#38BDF8', 18, 190);
              addFloat(it.x, it.y - 14, isEn ? 'SHIELD 10s!' : 'درع مؤقت 10ث!', '#38BDF8');
            } else if (it.kind === 'heart') {
              s.lives = Math.min(3, s.lives + 1);
              setLives(s.lives);
              audioRef.current.tone(540, 880, 0.14, 'sine', 0.08);
              spawnBurst(it.x, it.y, '#FB7185', 18, 190);
              addFloat(it.x, it.y - 14, '+♥', '#FB7185');
            } else if (it.kind === 'freeze') {
              s.freezeTimer = 3.8;
              setFreezeTimeLeft(4);
              audioRef.current.tone(760, 1280, 0.18, 'sine', 0.08);
              spawnBurst(it.x, it.y, '#67E8F9', 22, 220);
              addFloat(it.x, it.y - 14, isEn ? 'TIME FREEZE!' : 'تجميد الزمن!', '#67E8F9');
            } else if (it.kind === 'dashOrb') {
              s.dashCooldown = 0;
              s.vy = -460;
              s.jumpsLeft = 1;
              setDashReady(true);
              audioRef.current.tone(540, 1080, 0.14, 'triangle', 0.08);
              spawnBurst(it.x, it.y, '#FDE047', 18, 200);
              addFloat(it.x, it.y - 14, isEn ? 'AIR DASH!' : 'اندفاع جوي!', '#FDE047');
            } else if (it.kind === 'rageOrb') {
              s.rageTimer = 5.5;
              setRageTimeLeft(6);
              audioRef.current.tone(240, 960, 0.22, 'sawtooth', 0.09);
              spawnBurst(it.x, it.y, '#EF4444', 24, 240);
              addFloat(it.x, it.y - 14, isEn ? 'CRIMSON RAGE!' : 'غضب قرمزي!', '#F97316');
            }
          }
        }

        // Hazards: Spikes
        for (const sp of st.spikes) {
          if (
            s.px + PLAYER_W - 5 > sp.x + 3 &&
            s.px + 5 < sp.x + sp.w - 3 &&
            s.py + PLAYER_H - 2 > sp.y + 3 &&
            s.py + 4 < sp.y + sp.h
          ) {
            hurtPlayer();
            break;
          }
        }

        // Hazards: Lava
        if (s.state === 'PLAYING') {
          for (const lv of st.lava) {
            if (
              s.px + PLAYER_W - 5 > lv.x &&
              s.px + 5 < lv.x + lv.w &&
              s.py + PLAYER_H > lv.y + 4 &&
              s.py < lv.y + lv.h
            ) {
              hurtPlayer();
              break;
            }
          }
        }

        // Player Flame Bolts vs Monsters
        if (s.state === 'PLAYING' && s.playerBolts.length > 0) {
          for (const b of s.playerBolts) {
            b.x += b.vx * dt;
            b.life -= dt;
            for (const bot of st.bots) {
              if (s.defeatedBotIds.has(bot.id)) continue;
              const span = Math.max(10, bot.x2 - bot.x1);
              const period = (span * 2) / bot.speed;
              const mod = s.hazardTime % period;
              const bx = mod < period * 0.5 ? bot.x1 + mod * bot.speed : bot.x2 - (mod - period * 0.5) * bot.speed;
              if (Math.abs(b.x - (bx + 14)) < 22 && Math.abs(b.y - (bot.y - 13)) < 22) {
                b.life = 0;
                s.defeatedBotIds.add(bot.id);
                audioRef.current.tone(260, 720, 0.12, 'square', 0.08);
                spawnBurst(bx + 14, bot.y - 13, '#F97316', 20, 220);
                addFloat(bx + 14, bot.y - 26, isEn ? 'BLASTED!' : 'حرق!', '#FDBA74');
                break;
              }
            }
            if (b.life > 0 && st.wingDemons) {
              for (const wd of st.wingDemons) {
                if (s.defeatedWingIds.has(wd.id)) continue;
                const t = (Math.sin(s.hazardTime * wd.speed) + 1) * 0.5;
                const wx = wd.x1 + (wd.x2 - wd.x1) * t;
                const wy = wd.baseY + Math.sin(s.hazardTime * wd.speed * 1.8) * wd.ampY;
                if (Math.hypot(b.x - wx, b.y - wy) < 24) {
                  b.life = 0;
                  s.defeatedWingIds.add(wd.id);
                  audioRef.current.tone(320, 840, 0.14, 'triangle', 0.08);
                  spawnBurst(wx, wy, '#EF4444', 22, 230);
                  addFloat(wx, wy - 18, isEn ? 'SLAYED!' : 'قُضي عليه!', '#FCA5A5');
                  break;
                }
              }
            }
          }
          s.playerBolts = s.playerBolts.filter((b) => b.life > 0 && b.x > -40 && b.x < st.worldWidth + 40);
        }

        // Hazards: Patrolling Sentry Bots (Stompable or Smash in Rage Mode!)
        if (s.state === 'PLAYING') {
          for (const bot of st.bots) {
            if (s.defeatedBotIds.has(bot.id)) continue;
            const span = Math.max(10, bot.x2 - bot.x1);
            const period = (span * 2) / bot.speed;
            const mod = s.hazardTime % period;
            const bx = mod < period * 0.5
              ? bot.x1 + mod * bot.speed
              : bot.x2 - (mod - period * 0.5) * bot.speed;
            const bw = 28;
            const bh = 26;
            const by = bot.y - bh;

            if (
              s.px + PLAYER_W - 4 > bx + 2 &&
              s.px + 4 < bx + bw - 2 &&
              s.py + PLAYER_H > by &&
              s.py < by + bh
            ) {
              if (s.rageTimer > 0 || (s.vy > 0 && s.py + PLAYER_H - s.vy * dt <= by + 13)) {
                s.defeatedBotIds.add(bot.id);
                if (s.rageTimer <= 0) {
                  s.vy = -510;
                  s.jumpsLeft = 1;
                }
                audioRef.current.tone(310, 740, 0.14, 'square', 0.08);
                spawnBurst(bx + bw / 2, by + bh / 2, '#FB923C', 22, 230);
                addFloat(bx + 14, by - 12, isEn ? 'SMASH!' : 'سحق!', '#FDBA74');
              } else {
                hurtPlayer();
                break;
              }
            }
          }
        }

        // Hazards: Winged Crimson Gargoyle Monsters (Stomp, Flame Blast, or Rage Smash!)
        if (s.state === 'PLAYING' && st.wingDemons && st.wingDemons.length > 0) {
          for (const wd of st.wingDemons) {
            if (s.defeatedWingIds.has(wd.id)) continue;
            const t = (Math.sin(s.hazardTime * wd.speed) + 1) * 0.5;
            const wx = wd.x1 + (wd.x2 - wd.x1) * t;
            const wy = wd.baseY + Math.sin(s.hazardTime * wd.speed * 1.8) * wd.ampY;
            const dist = Math.hypot(s.px + PLAYER_W / 2 - wx, s.py + PLAYER_H / 2 - wy);
            if (dist < 24) {
              if (s.rageTimer > 0 || (s.vy > 0 && s.py + PLAYER_H - s.vy * dt <= wy + 6)) {
                s.defeatedWingIds.add(wd.id);
                if (s.rageTimer <= 0) {
                  s.vy = -530;
                  s.jumpsLeft = 1;
                }
                audioRef.current.tone(360, 880, 0.14, 'triangle', 0.09);
                spawnBurst(wx, wy, '#EF4444', 24, 240);
                addFloat(wx, wy - 16, isEn ? 'DEMON CRUSHED!' : 'سحق الشيطان!', '#FACC15');
              } else {
                hurtPlayer();
                break;
              }
            }
          }
        }

        // Hazards: Erupting Fire Pillars
        if (s.state === 'PLAYING' && st.firePillars && st.firePillars.length > 0) {
          for (const fp of st.firePillars) {
            const phase = (s.hazardTime + fp.offset) % fp.cycle;
            const active = phase < fp.onTime;
            if (active) {
              if (
                s.px + PLAYER_W - 4 > fp.x - 13 &&
                s.px + 4 < fp.x + 13 &&
                s.py + PLAYER_H > fp.yBottom - fp.height + 6 &&
                s.py < fp.yBottom
              ) {
                hurtPlayer();
                break;
              }
            }
          }
        }

        // Hazards: Spinning Saws
        if (s.state === 'PLAYING') {
          for (const saw of st.saws) {
            const t = (Math.sin(s.hazardTime * saw.speed) + 1) * 0.5;
            const sx = saw.x1 + (saw.x2 - saw.x1) * t;
            const sy = saw.y1 + (saw.y2 - saw.y1) * t;
            const dist = Math.hypot(s.px + PLAYER_W / 2 - sx, s.py + PLAYER_H / 2 - sy);
            if (dist < saw.r + 10) {
              hurtPlayer();
              break;
            }
          }
        }

        // Hazards: Timed Lasers
        if (s.state === 'PLAYING') {
          for (const ls of st.lasers) {
            const phase = (s.hazardTime + ls.offset) % ls.cycle;
            const isOn = phase < ls.onTime;
            if (isOn) {
              if (
                s.px + PLAYER_W - 5 > ls.x - 5 &&
                s.px + 5 < ls.x + 5 &&
                s.py + PLAYER_H > ls.y1 &&
                s.py < ls.y2
              ) {
                hurtPlayer();
                break;
              }
            }
          }
        }

        // Hazards: Pendulum Maces
        if (s.state === 'PLAYING') {
          for (const pnd of st.pendulums) {
            const ang = Math.sin(s.hazardTime * pnd.speed + (pnd.offset || 0)) * pnd.maxAngle;
            const bx = pnd.ax + Math.sin(ang) * pnd.len;
            const by = pnd.ay + Math.cos(ang) * pnd.len;
            const dist = Math.hypot(s.px + PLAYER_W / 2 - bx, s.py + PLAYER_H / 2 - by);
            if (dist < pnd.r + 10) {
              hurtPlayer();
              break;
            }
          }
        }

        // Hazards: Falling Sky Anvils & Meteors
        if (s.state === 'PLAYING' && st.skyDrops && st.skyDrops.length > 0) {
          if (!isFrozen) {
            st.skyDrops.forEach((drop, dIdx) => {
              if (s.px + 420 >= drop.xMin && s.px - 260 <= drop.xMax) {
                s.skyDropCooldowns[dIdx] -= dt;
                if (s.skyDropCooldowns[dIdx] <= 0) {
                  s.skyDropCooldowns[dIdx] = drop.interval;
                  const targetX = Math.max(
                    drop.xMin,
                    Math.min(drop.xMax, s.px + (Math.random() - 0.35) * 140),
                  );
                  s.activeSkyDrops.push({
                    x: targetX,
                    y: -26,
                    vy: drop.speed,
                    kind: drop.kind,
                    phase: 'warn',
                    warnTimer: 0.56,
                  });
                }
              }
            });
          }

          for (const ad of s.activeSkyDrops) {
            if (!isFrozen) {
              if (ad.phase === 'warn') {
                ad.warnTimer -= dt;
                if (ad.warnTimer <= 0) ad.phase = 'fall';
              } else {
                ad.y += ad.vy * dt;
              }
            }
            if (ad.phase === 'fall') {
              if (
                Math.abs(s.px + PLAYER_W / 2 - ad.x) < 18 &&
                Math.abs(s.py + PLAYER_H / 2 - ad.y) < 20
              ) {
                ad.y = CANVAS_H + 120;
                spawnBurst(ad.x, s.py, '#F97316', 16, 180);
                hurtPlayer();
                break;
              }
              if (ad.y >= 394) {
                spawnBurst(ad.x, 394, ad.kind === 'meteor' ? '#F97316' : '#94A3B8', 12, 160);
                ad.y = CANVAS_H + 120;
              }
            }
          }
          s.activeSkyDrops = s.activeSkyDrops.filter((ad) => ad.y <= CANVAS_H + 40);
        }

        // Hazards: Underground Chasing Saws
        if (s.state === 'PLAYING' && s.activeChaseSaws.length > 0) {
          for (const cs of s.activeChaseSaws) {
            if (cs.state === 'gone') continue;
            if (!isFrozen) {
              if (cs.state === 'hidden' && s.px >= cs.triggerX) {
                cs.state = 'erupting';
                cs.eruptTimer = 0.36;
                audioRef.current.tone(150, 340, 0.18, 'sawtooth', 0.1);
                spawnBurst(cs.spawnX, 392, '#F43F5E', 18, 200);
                addFloat(cs.spawnX, 354, isEn ? 'SAW ERUPTION!' : 'منشار مطارد!', '#FB7185');
              } else if (cs.state === 'erupting') {
                cs.eruptTimer -= dt;
                cs.y -= 155 * dt;
                if (cs.eruptTimer <= 0) cs.state = 'chasing';
              } else if (cs.state === 'chasing') {
                cs.lifeLeft -= dt;
                const dx = s.px + PLAYER_W / 2 - cs.x;
                const dy = s.py + PLAYER_H / 2 - cs.y;
                const d = Math.hypot(dx, dy) || 1;
                cs.x += (dx / d) * cs.speed * dt;
                cs.y += (dy / d) * cs.speed * dt;
                if (cs.lifeLeft <= 0) {
                  cs.state = 'gone';
                  spawnBurst(cs.x, cs.y, '#E11D48', 18, 200);
                }
              }
            }
            if (cs.state === 'erupting' || cs.state === 'chasing') {
              const dist = Math.hypot(s.px + PLAYER_W / 2 - cs.x, s.py + PLAYER_H / 2 - cs.y);
              if (dist < cs.r + 9) {
                hurtPlayer();
                break;
              }
            }
          }
        }

        // Hazards: Plasma Turrets & Projectiles
        if (s.state === 'PLAYING' && ((st.turrets && st.turrets.length > 0) || s.projectiles.length > 0)) {
          if (!isFrozen && st.turrets) {
            st.turrets.forEach((tur, tIdx) => {
              if (Math.abs(s.px - tur.x) < 820) {
                s.turretCooldowns[tIdx] -= dt;
                if (s.turretCooldowns[tIdx] <= 0) {
                  s.turretCooldowns[tIdx] = tur.interval;
                  s.projectiles.push({
                    x: tur.x + tur.dir * 16,
                    y: tur.y,
                    vx: tur.dir * tur.speed,
                    vy: 0,
                    r: 7,
                    life: 3.4,
                  });
                  audioRef.current.tone(480, 220, 0.08, 'square', 0.05);
                }
              }
            });
          }

          for (const pr of s.projectiles) {
            if (!isFrozen) {
              pr.x += pr.vx * dt;
              pr.y += pr.vy * dt;
              pr.life -= dt;
            }
            const dist = Math.hypot(s.px + PLAYER_W / 2 - pr.x, s.py + PLAYER_H / 2 - pr.y);
            if (dist < pr.r + 10) {
              pr.life = 0;
              spawnBurst(pr.x, pr.y, '#FB7185', 10, 140);
              hurtPlayer();
              break;
            }
          }
          s.projectiles = s.projectiles.filter(
            (pr) => pr.life > 0 && pr.x > -40 && pr.x < st.worldWidth + 40,
          );
        }

        // Check Reaching the Dimensional Portal!
        if (s.state === 'PLAYING') {
          const pDx = Math.abs(s.px + PLAYER_W / 2 - st.portal.x);
          const pDy = Math.abs(s.py + PLAYER_H / 2 - st.portal.y);
          if (pDx < 32 && pDy < 54) {
            if (s.keysCollected >= s.keysRequired) {
              audioRef.current.fanfare();
              spawnBurst(st.portal.x, st.portal.y, '#FACC15', 36, 300);

              const activeList = s.part === 'red' ? RED_PORTAL_STAGES : PORTAL_STAGES;
              const nextStageNum = st.id + 1;
              const isFinal = st.id >= activeList.length;
              s.state = isFinal ? 'ALL_CLEAR' : 'STAGE_CLEAR';
              setGameState(s.state);

              const targetStorageKey = s.part === 'red' ? STORAGE_PORTAL_RED_PROGRESS_KEY : STORAGE_PORTAL_PROGRESS_KEY;
              const updateFn = s.part === 'red' ? setRedProgress : setProgress;
              updateFn((prev) => {
                const updated: PortalProgress = {
                  unlockedUpTo: !st.isHard
                    ? Math.max(prev.unlockedUpTo, Math.min(20, nextStageNum))
                    : prev.unlockedUpTo,
                  hardUnlockedUpTo: st.isHard
                    ? Math.max(prev.hardUnlockedUpTo || 21, Math.min(activeList.length, nextStageNum))
                    : Math.max(21, prev.hardUnlockedUpTo || 21),
                  starsByStage: {
                    ...prev.starsByStage,
                    [st.id]: Math.max(prev.starsByStage[st.id] || 0, s.starsEarned),
                  },
                };
                try {
                  localStorage.setItem(targetStorageKey, JSON.stringify(updated));
                } catch {
                  // ignore
                }
                return updated;
              });
            } else {
              addFloat(
                st.portal.x,
                st.portal.y - 44,
                isEn
                  ? `NEED ${s.keysRequired - s.keysCollected} KEY(S)!`
                  : `ينقصك ${s.keysRequired - s.keysCollected} مفتاح!`,
                '#FB7185',
              );
            }
          }
        }

        // Camera smooth follow
        const desiredCam = Math.max(0, Math.min(st.worldWidth - CANVAS_W, s.px - CANVAS_W * 0.36));
        s.camX += (desiredCam - s.camX) * Math.min(1, dt * 8);

        // Update VFX
        if (s.afterimages.length > 0) {
          s.afterimages.forEach((a) => { a.life += dt; });
          s.afterimages = s.afterimages.filter((a) => a.life < a.maxLife);
        }
        if (s.particles.length > 0) {
          s.particles.forEach((p) => {
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vy += 380 * dt;
            p.life += dt;
          });
          s.particles = s.particles.filter((p) => p.life < p.maxLife);
        }
        if (s.floatingTexts.length > 0) {
          s.floatingTexts.forEach((ft) => {
            ft.y -= 42 * dt;
            ft.life += dt;
          });
          s.floatingTexts = s.floatingTexts.filter((ft) => ft.life < ft.maxLife);
        }

        syncTimer += dt;
        if (syncTimer >= 0.08) {
          syncTimer = 0;
          const nextDashReady = s.dashCooldown <= 0;
          const nextShootReady = s.shootCooldown <= 0;
          const nextFreezeLeft = s.freezeTimer > 0 ? Math.ceil(s.freezeTimer) : 0;
          const nextShieldLeft = s.shieldTimer > 0 ? Math.ceil(s.shieldTimer) : 0;
          const nextRageLeft = s.rageTimer > 0 ? Math.ceil(s.rageTimer) : 0;
          if (nextDashReady !== prevDashReady) {
            prevDashReady = nextDashReady;
            setDashReady(nextDashReady);
          }
          if (nextShootReady !== prevShootReady) {
            prevShootReady = nextShootReady;
            setShootReady(nextShootReady);
          }
          if (nextFreezeLeft !== prevFreezeLeft) {
            prevFreezeLeft = nextFreezeLeft;
            setFreezeTimeLeft(nextFreezeLeft);
          }
          if (nextShieldLeft !== prevShieldLeft) {
            prevShieldLeft = nextShieldLeft;
            setShieldTimeLeft(nextShieldLeft);
          }
          if (nextRageLeft !== prevRageLeft) {
            prevRageLeft = nextRageLeft;
            setRageTimeLeft(nextRageLeft);
          }
        }
      }

      // --- SYNC 3D STAGE SCENE ---
      const stageKey = `${s.part}-${st.id}`;
      if (builtStageKey !== stageKey) {
        buildStage3D(st, s.part);
      }

      // Smooth damped 3D Camera (tracks hero cleanly on narrow/portrait phones too!)
      const curAspect = Math.max(0.45, camera.aspect || 1.6);
      const narrowT = THREE.MathUtils.clamp((1.8 - curAspect) / 1.1, 0, 1);
      const wideCenterWX = toWX(s.camX + CANVAS_W * 0.5);
      const heroFocusWX = toWX(Math.max(120, Math.min(st.worldWidth - 120, s.px + PLAYER_W * 0.5)));
      const viewCenterWX = THREE.MathUtils.lerp(wideCenterWX, heroFocusWX, narrowT);
      const isAngled = cameraModeRef.current === 'angled';
      const camTargetX = viewCenterWX + (isAngled ? -0.6 * (1 - narrowT * 0.5) : 0);
      const camTargetY = isAngled ? THREE.MathUtils.lerp(8.8, 9.2, narrowT) : 7.04;
      const baseCamZ = isAngled ? 16.5 : 17.8;
      const fovRad = THREE.MathUtils.degToRad(camera.fov || 45);
      const minZForSpan = 8.0 / (Math.tan(fovRad * 0.5) * curAspect);
      const camTargetZ = Math.max(baseCamZ, minZForSpan);
      const shakeAmt = s.shakeTimer > 0 ? s.shakeTimer * 0.45 : 0;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, camTargetX, 10, dt) + (Math.random() - 0.5) * shakeAmt;
      camera.position.y = THREE.MathUtils.damp(camera.position.y, camTargetY, 10, dt) + (Math.random() - 0.5) * shakeAmt;
      camera.position.z = THREE.MathUtils.damp(camera.position.z, camTargetZ, 10, dt);
      camera.lookAt(viewCenterWX, 6.6, 0);

      // Update Moving / Crumble / Trapdoor Platforms
      st.platforms.forEach((pl) => {
        const pg = platMeshes.get(pl.id);
        if (!pg) return;
        const pos = s.platPositions.get(pl.id) || { x: pl.x, y: pl.y };
        const cs = pl.type === 'crumble' ? s.crumbleState.get(pl.id) : null;
        if (cs && cs.triggeredAt !== null && s.animTime - cs.triggeredAt > 0.65) {
          pg.visible = false;
          return;
        }
        const td = pl.type === 'trapdoor' ? s.trapdoorState.get(pl.id) : null;
        if (td && td.openedAt !== null) {
          pg.visible = false;
          return;
        }
        pg.visible = true;
        let shakePx = 0;
        if (cs && cs.triggeredAt !== null) shakePx = Math.sin(s.animTime * 55) * 3;
        else if (td && td.triggeredAt !== null) shakePx = Math.sin(s.animTime * 70) * 4;
        pg.position.set(toWX(pos.x + shakePx + pl.w * 0.5), toWY(pos.y + pl.h * 0.5), 0);
      });

      // Update Checkpoints
      st.checkpoints.forEach((_, idx) => {
        const flag = checkpointMeshes[idx];
        if (!flag) return;
        const active = s.activatedCheckpoints.has(idx);
        const mat = flag.material as THREE.MeshStandardMaterial;
        mat.color.set(active ? '#34D399' : '#64748B');
        mat.emissive.set(active ? '#10B981' : '#000000');
      });

      // Animate Portal
      if (portalGroup && portalCoreMesh && portalRingOuter) {
        const portalUnlocked = s.keysCollected >= s.keysRequired;
        portalCoreMesh.rotation.y += dt * (portalUnlocked ? 3.2 : 0.4);
        portalCoreMesh.rotation.z += dt * (portalUnlocked ? 1.8 : 0.2);
        portalRingOuter.rotation.z += dt * (portalUnlocked ? 1.4 : 0);
        (portalRingOuter.material as THREE.MeshStandardMaterial).color.set(portalUnlocked ? '#FACC15' : '#64748B');
      }

      // Animate Collectibles
      st.items.forEach((it) => {
        const ig = itemMeshes.get(it.id);
        if (!ig) return;
        const visible = !s.collectedIds.has(it.id);
        ig.visible = visible;
        if (visible) {
          const bob = Math.sin(s.animTime * 4 + it.x) * 0.12;
          ig.position.set(toWX(it.x), toWY(it.y) + bob, 0);
          ig.rotation.y += dt * 2.8;
        }
      });

      // Animate Bots
      st.bots.forEach((bot) => {
        const bg = botMeshes.get(bot.id);
        if (!bg) return;
        const alive = !s.defeatedBotIds.has(bot.id);
        bg.visible = alive;
        if (alive) {
          const span = Math.max(10, bot.x2 - bot.x1);
          const period = (span * 2) / bot.speed;
          const mod = s.hazardTime % period;
          const bx = mod < period * 0.5 ? bot.x1 + mod * bot.speed : bot.x2 - (mod - period * 0.5) * bot.speed;
          bg.position.set(toWX(bx + 14), toWY(bot.y), 0);
        }
      });

      // Animate Saws
      st.saws.forEach((saw, idx) => {
        const sg = sawMeshes[idx];
        if (!sg) return;
        const t = (Math.sin(s.hazardTime * saw.speed) + 1) * 0.5;
        const sx = saw.x1 + (saw.x2 - saw.x1) * t;
        const sy = saw.y1 + (saw.y2 - saw.y1) * t;
        sg.position.set(toWX(sx), toWY(sy), 0);
        sg.rotation.z -= dt * 9;
      });

      // Animate Lasers
      st.lasers.forEach((ls, idx) => {
        const lg = laserMeshes[idx];
        if (!lg) return;
        const beam = lg.getObjectByName('beam');
        if (!beam) return;
        const phase = (s.hazardTime + ls.offset) % ls.cycle;
        beam.visible = phase < ls.onTime;
      });

      // Animate Pendulums
      st.pendulums.forEach((pnd, idx) => {
        const pg = pendulumMeshes[idx];
        if (!pg) return;
        const ang = Math.sin(s.hazardTime * pnd.speed + (pnd.offset || 0)) * pnd.maxAngle;
        pg.rotation.z = ang;
      });

      // Dynamic SkyDrops Pool (Realistic Horned Forged Anvil & Molten Magma Meteorite)
      while (skyDropPool.length < s.activeSkyDrops.length) {
        const g = new THREE.Group();
        const body = new THREE.Group();
        body.name = 'body';

        // Sculpted Blacksmith Iron Anvil
        const anvilGroup = new THREE.Group();
        anvilGroup.name = 'anvil';
        const anvilFoot = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.16, 0.72), metalDarkMat);
        anvilFoot.position.y = -0.24;
        const anvilWaist = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.24, 0.48), metalDarkMat);
        anvilWaist.position.y = -0.06;
        const anvilFace = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.22, 0.64), steelMat);
        anvilFace.position.y = 0.16;
        const anvilHorn = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.48, 8), steelMat);
        anvilHorn.rotation.z = Math.PI / 2;
        anvilHorn.position.set(-0.62, 0.17, 0);
        const anvilBand = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.07, 0.52), hazardMat);
        anvilBand.position.y = -0.06;
        anvilGroup.add(anvilFoot, anvilWaist, anvilFace, anvilHorn, anvilBand);

        // Molten Magma Meteorite
        const meteorGroup = new THREE.Group();
        meteorGroup.name = 'meteor';
        const meteorRock = new THREE.Mesh(sharedGeos.craggyRock, magmaRockMat);
        meteorRock.scale.setScalar(1.08);
        const flameTail = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.35, 10), orangeMat);
        flameTail.position.y = 0.78;
        const flameCore = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.95, 8), goldMat);
        flameCore.position.y = 0.62;
        meteorGroup.add(meteorRock, flameTail, flameCore);

        body.add(anvilGroup, meteorGroup);

        const warn = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 11.5, 6), warnLineMat);
        warn.name = 'warn';
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.07, 8, 20), roseMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = -4.2;
        warn.add(ring);
        g.add(body, warn);
        scene.add(g);
        skyDropPool.push(g);
      }
      skyDropPool.forEach((g, idx) => {
        const ad = s.activeSkyDrops[idx];
        if (!ad) { g.visible = false; return; }
        g.visible = true;
        const body = g.getObjectByName('body') as THREE.Group;
        const warn = g.getObjectByName('warn') as THREE.Mesh;
        if (ad.phase === 'warn') {
          body.visible = false;
          warn.visible = true;
          g.position.set(toWX(ad.x), toWY(210), 0);
        } else {
          warn.visible = false;
          body.visible = true;
          const anvil = body.getObjectByName('anvil');
          const meteor = body.getObjectByName('meteor');
          const isMeteor = ad.kind === 'meteor';
          if (anvil) anvil.visible = !isMeteor;
          if (meteor) {
            meteor.visible = isMeteor;
            if (isMeteor) {
              meteor.rotation.y += dt * 4.5;
            }
          }
          g.position.set(toWX(ad.x), toWY(ad.y), 0);
        }
      });

      // Dynamic Chase Saws Pool (Serrated Steel Circular Sawblade + Crimson Hub)
      while (chaseSawPool.length < s.activeChaseSaws.length) {
        const g = new THREE.Group();
        const blade = new THREE.Mesh(sharedGeos.sawBlade, steelMat);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.16, 14), roseMat);
        hub.rotation.x = Math.PI / 2;
        const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.22, 6), goldMat);
        bolt.rotation.x = Math.PI / 2;
        g.add(blade, hub, bolt);
        scene.add(g);
        chaseSawPool.push(g);
      }
      chaseSawPool.forEach((g, idx) => {
        const cs = s.activeChaseSaws[idx];
        if (!cs || cs.state === 'gone' || cs.state === 'hidden') {
          g.visible = false;
          return;
        }
        g.visible = true;
        g.scale.setScalar((cs.r * PSCALE) / 0.6);
        g.position.set(toWX(cs.x), toWY(cs.y), 0);
        g.rotation.z -= dt * 14;
      });

      // Animate Winged Demons
      if (st.wingDemons) {
        st.wingDemons.forEach((wd) => {
          const wg = wingDemonMeshes.get(wd.id);
          if (!wg) return;
          const alive = !s.defeatedWingIds.has(wd.id);
          wg.visible = alive;
          if (alive) {
            const t = (Math.sin(s.hazardTime * wd.speed) + 1) * 0.5;
            const wx = wd.x1 + (wd.x2 - wd.x1) * t;
            const wy = wd.baseY + Math.sin(s.hazardTime * wd.speed * 1.8) * wd.ampY;
            const dir = Math.cos(s.hazardTime * wd.speed) >= 0 ? 0 : Math.PI;
            wg.position.set(toWX(wx), toWY(wy), 0);
            wg.rotation.y = dir;
            const wingL = wg.getObjectByName('wingL');
            const wingR = wg.getObjectByName('wingR');
            const flap = Math.sin(s.animTime * 16) * 0.65;
            if (wingL) wingL.rotation.x = flap;
            if (wingR) wingR.rotation.x = -flap;
          }
        });
      }

      // Animate Fire Pillars
      if (st.firePillars) {
        st.firePillars.forEach((fp, idx) => {
          const entry = firePillarMeshes[idx];
          if (!entry) return;
          const phase = (s.hazardTime + fp.offset) % fp.cycle;
          const active = phase < fp.onTime;
          const warn = !active && phase > fp.cycle - 0.55;
          entry.warnRing.visible = warn || active;
          entry.warnRing.scale.setScalar(active ? 1.15 : 0.85 + Math.sin(s.animTime * 22) * 0.25);
          entry.column.visible = active;
          if (active) {
            const pulse = 0.92 + Math.sin(s.animTime * 30) * 0.1;
            entry.column.scale.set(pulse, 1.0, pulse);
          }
        });
      }

      // Player Flame Bolts Pool
      while (boltPool.length < s.playerBolts.length) {
        const m = new THREE.Mesh(sharedGeos.sphere, orangeMat);
        scene.add(m);
        boltPool.push(m);
      }
      boltPool.forEach((m, idx) => {
        const b = s.playerBolts[idx];
        if (!b) { m.visible = false; return; }
        m.visible = true;
        m.scale.setScalar(0.85);
        m.position.set(toWX(b.x), toWY(b.y), 0);
      });

      // Projectiles Pool
      while (projPool.length < s.projectiles.length) {
        const m = new THREE.Mesh(sharedGeos.sphere, roseMat);
        scene.add(m);
        projPool.push(m);
      }
      projPool.forEach((m, idx) => {
        const pr = s.projectiles[idx];
        if (!pr) { m.visible = false; return; }
        m.visible = true;
        m.scale.setScalar((pr.r * PSCALE) / 0.26);
        m.position.set(toWX(pr.x), toWY(pr.y), 0);
      });

      // Hero Animation
      heroGroup.position.set(toWX(s.px + PLAYER_W * 0.5), toWY(s.py + PLAYER_H), 0);
      heroGroup.visible = !(s.invulnTimer > 0 && Math.floor(s.invulnTimer * 16) % 2 === 0);
      heroBodyPivot.rotation.y = THREE.MathUtils.damp(heroBodyPivot.rotation.y, s.facing === 1 ? 0 : Math.PI, 16, dt);
      const stride = Math.abs(s.vx) > 20 && s.grounded ? Math.sin(s.animTime * 18) * 0.55 : 0;
      leftLeg.rotation.z = stride;
      rightLeg.rotation.z = -stride;
      capePivot.rotation.z = Math.sin(s.animTime * 14) * 0.18 + (Math.abs(s.vx) > 40 ? 0.32 : 0.08);
      thrusterCone.visible = !s.grounded && s.vy < -60;
      shieldDome.visible = s.shieldTimer > 0 && (s.shieldTimer > 2.5 || Math.floor(s.animTime * 12) % 2 === 0);
      if (s.shieldTimer > 0) shieldDome.rotation.y += dt * 1.6;
      rageAuraDome.visible = s.rageTimer > 0 && (s.rageTimer > 1.8 || Math.floor(s.animTime * 14) % 2 === 0);
      if (s.rageTimer > 0) rageAuraDome.rotation.y -= dt * 2.8;

      // Particles InstancedMesh
      particleInst.count = Math.min(PARTICLE_POOL, s.particles.length);
      for (let i = 0; i < particleInst.count; i++) {
        const p = s.particles[i];
        const fade = Math.max(0.08, 1 - p.life / p.maxLife);
        _dummy.position.set(toWX(p.x), toWY(p.y), ((i % 5) - 2) * 0.12);
        _dummy.scale.setScalar(p.size * PSCALE * fade * 1.4);
        _dummy.updateMatrix();
        particleInst.setMatrixAt(i, _dummy.matrix);
        _col.set(p.color);
        particleInst.setColorAt(i, _col);
      }
      particleInst.instanceMatrix.needsUpdate = true;
      if (particleInst.instanceColor) particleInst.instanceColor.needsUpdate = true;

      renderer.render(scene, camera);

      // Draw Crisp Floating Text & Portal Lock Label on Transparent fxCanvas
      if (fxCtx) {
        const vw = fxViewport.width;
        const vh = fxViewport.height;
        const scaleX = vw / CANVAS_W;
        const scaleY = vh / CANVAS_H;
        fxCtx.save();
        fxCtx.scale(fxDpr, fxDpr);
        fxCtx.clearRect(0, 0, vw, vh);

        if (s.keysRequired > s.keysCollected) {
          const lx = st.portal.x - s.camX;
          const ly = st.portal.y - 44;
          if (lx > -40 && lx < CANVAS_W + 40) {
            fxCtx.fillStyle = '#FB7185';
            fxCtx.font = 'bold 13px Cairo, sans-serif';
            fxCtx.textAlign = 'center';
            fxCtx.fillText(`${s.keysCollected}/${s.keysRequired}`, lx * scaleX, ly * scaleY);
          }
        }

        s.floatingTexts.forEach((ft) => {
          const px = (ft.x - s.camX) * scaleX;
          const py = ft.y * scaleY;
          fxCtx.save();
          fxCtx.globalAlpha = Math.max(0, 1 - ft.life / ft.maxLife);
          fxCtx.font = 'bold 15px Cairo, sans-serif';
          fxCtx.textAlign = 'center';
          fxCtx.fillStyle = '#090D1A';
          fxCtx.fillText(ft.text, px + 1, py + 1);
          fxCtx.fillStyle = ft.color;
          fxCtx.fillText(ft.text, px, py);
          fxCtx.restore();
        });

        if (s.freezeTimer > 0) {
          fxCtx.strokeStyle = 'rgba(103, 232, 249, 0.55)';
          fxCtx.lineWidth = 5;
          fxCtx.strokeRect(2.5, 2.5, vw - 5, vh - 5);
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
      contactShadowTex.dispose();
      hazardTex.dispose();
      trapHazardTex.dispose();
      platformDeckTex.dispose();
      magmaRockTex.dispose();
      skyTexCache.forEach((t) => t.dispose());
      Object.values(sharedGeos).forEach((g) => g.dispose());
      disposeObject3D(scene);
      envTexture.dispose();
      renderer.dispose();
      mount.innerHTML = '';
    };
  }, [isEn]);

  const isRedUi = portalPart === 'red';
  const activeStageList = isRedUi ? RED_PORTAL_STAGES : PORTAL_STAGES;
  const activeProgress = isRedUi ? redProgress : progress;
  const currentStage = activeStageList[activeStageIdx] || activeStageList[0];
  const totalStarsEarned = useMemo(
    () => Object.values(activeProgress.starsByStage).reduce((acc, v) => acc + v, 0),
    [activeProgress.starsByStage],
  );

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Classic vs Crimson Red Edition Switcher Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-white/10 bg-[#0B1020] p-2.5 sm:p-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => switchPortalPart('classic')}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-extrabold transition-all ${
              !isRedUi
                ? 'border-[#22D3EE] bg-[#22D3EE] text-[#090D1A] shadow-[0_0_20px_rgba(34,211,238,0.35)]'
                : 'border-white/15 bg-white/5 text-[#CBD5E1] hover:bg-white/10'
            }`}
          >
            <DoorOpen className="h-4 w-4" aria-hidden="true" />
            <span>{isEn ? 'Classic Portal (40 Stages)' : 'المغامرة الكلاسيكية (40 مرحلة)'}</span>
          </button>

          <button
            type="button"
            onClick={() => switchPortalPart('red')}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-extrabold transition-all ${
              isRedUi
                ? 'border-[#EF4444] bg-gradient-to-r from-[#DC2626] via-[#EF4444] to-[#F97316] text-white shadow-[0_0_24px_rgba(239,68,68,0.45)]'
                : 'border-[#EF4444]/40 bg-[#450A0A]/45 text-[#FCA5A5] hover:bg-[#7F1D1D]/55'
            }`}
          >
            {redUnlocked ? (
              <Unlock className="h-4 w-4 text-[#FDE047]" aria-hidden="true" />
            ) : (
              <Lock className="h-4 w-4 text-[#FDE047]" aria-hidden="true" />
            )}
            <span>
              {isEn
                ? 'Crimson Red Edition (40 New Stages)'
                : 'مغامرة البوابات الحمراء 🔥 (40 مرحلة جديدة)'}
            </span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-[#94A3B8]">
          {isRedUi ? (
            <span className="text-[#FCA5A5]">
              {redUnlocked
                ? isEn
                  ? 'Crimson Mode Unlocked · Shoot Flame Bolts [F]'
                  : 'القسم الأحمر مفتوح · أطلق كرات اللهب [F]'
                : isEn
                  ? 'Follow @omnimarket-shop to unlock'
                  : 'تابع القناة لفتح القسم الأحمر'}
            </span>
          ) : (
            <span>{isEn ? '40 Classic Portal Challenges' : '40 تحدياً في عالم البوابات'}</span>
          )}
        </div>
      </div>

      <div
        className={`rounded-[20px] sm:rounded-[24px] p-[2px] ${
          isRedUi
            ? 'bg-gradient-to-r from-[#DC2626] via-[#991B1B] to-[#F97316] shadow-[0_24px_64px_-18px_rgba(239,68,68,0.45)]'
            : 'bg-gradient-to-r from-[#FACC15] via-[#22D3EE] to-[#A855F7] shadow-[0_24px_64px_-18px_rgba(34,211,238,0.35)]'
        }`}
      >
        <div
          ref={gameWrapperRef}
          className={
            isFullscreen
              ? `fixed inset-0 z-[9999] flex h-[100dvh] w-full flex-col justify-between overflow-y-auto overflow-x-hidden overscroll-none pt-[max(0.45rem,env(safe-area-inset-top))] pb-[max(0.45rem,env(safe-area-inset-bottom))] pl-[max(0.5rem,env(safe-area-inset-left))] pr-[max(0.5rem,env(safe-area-inset-right))] sm:p-4 text-white ${
                  isRedUi ? 'bg-[#140508]' : 'bg-[#070B16]'
                }`
              : `relative overflow-hidden rounded-[18px] sm:rounded-[22px] p-2.5 sm:p-6 text-white ${
                  isRedUi ? 'bg-[#140508]' : 'bg-[#090D1A]'
                }`
          }
        >
          {/* HUD Bar */}
          <div
            className={`${
              isFullscreen ? 'mb-1 pb-1 sm:mb-2 sm:pb-2' : 'mb-2.5 sm:mb-3.5 pb-2.5 sm:pb-3.5'
            } flex flex-wrap items-center justify-between gap-1.5 sm:gap-3 border-b border-white/10`}
          >
            <div className="flex flex-wrap items-center gap-2 sm:gap-5">
              <div>
                <div
                  className={`${isFullscreen ? 'hidden sm:flex' : 'flex'} items-center gap-1.5 text-[10px] sm:text-xs font-bold ${
                    isRedUi ? 'text-[#FCA5A5]' : 'text-[#67E8F9]'
                  }`}
                >
                  <DoorOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    {isEn
                      ? `Normal ${activeProgress.unlockedUpTo}/20 · Hard ${(activeProgress.hardUnlockedUpTo || 21) - 20}/20`
                      : `عادي ${activeProgress.unlockedUpTo}/20 · صعب ${(activeProgress.hardUnlockedUpTo || 21) - 20}/20`}
                  </span>
                </div>
                <h2 className={`mt-0.5 font-display ${isFullscreen ? 'text-sm sm:text-2xl' : 'text-base sm:text-2xl'} font-extrabold text-white`}>
                  {isEn ? currentStage.nameEn : currentStage.nameAr}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs sm:text-sm font-bold tabular-nums">
                <div className="inline-flex items-center gap-0.5 sm:gap-1 text-[#FB7185]">
                  {Array.from({ length: Math.max(0, lives) }).map((_, i) => (
                    <Heart key={i} className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-current" aria-hidden="true" />
                  ))}
                </div>
                {keysTotal > 0 && (
                  <>
                    <span aria-hidden="true" className="text-white/20">·</span>
                    <div className={`inline-flex items-center gap-1 ${isRedUi ? 'text-[#FB923C]' : 'text-[#22D3EE]'}`}>
                      <KeyRound className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                      <span>{keysGot}/{keysTotal}</span>
                    </div>
                  </>
                )}
                <span aria-hidden="true" className="text-white/20">·</span>
                <div className="inline-flex items-center gap-1 text-[#FACC15]">
                  <Star className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-current" aria-hidden="true" />
                  <span>{starsGot}/3</span>
                </div>
                {rageTimeLeft > 0 && (
                  <span className="inline-flex items-center gap-1 rounded bg-[#DC2626]/45 px-1.5 py-0.5 text-xs text-[#FDBA74] tabular-nums">
                    <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{rageTimeLeft}s</span>
                  </span>
                )}
                {shieldTimeLeft > 0 && (
                  <span className="inline-flex items-center gap-1 rounded bg-[#0284C7]/30 px-1.5 py-0.5 text-xs text-[#7DD3FC] tabular-nums">
                    <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{shieldTimeLeft}s</span>
                  </span>
                )}
                {freezeTimeLeft > 0 && (
                  <span className="inline-flex items-center gap-1 rounded bg-[#0891B2]/35 px-1.5 py-0.5 text-xs text-[#67E8F9] tabular-nums">
                    <Snowflake className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{freezeTimeLeft}s</span>
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setCameraMode((prev) => (prev === 'angled' ? 'side' : 'angled'))}
                className="inline-flex h-9 sm:h-10 items-center gap-1.5 rounded-lg border border-[#A855F7]/45 bg-[#A855F7]/15 px-2.5 sm:px-3 text-xs font-bold text-[#E9D5FF] hover:bg-[#A855F7]/30 whitespace-nowrap"
              >
                <Camera className="h-4 w-4 text-[#E879F9]" aria-hidden="true" />
                <span>{cameraMode === 'angled' ? (isEn ? '3D Angled' : 'زاوية 3D') : (isEn ? '3D Side' : 'منظور جانبي')}</span>
              </button>

              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? (isEn ? 'Exit Fullscreen' : 'إلغاء ملء الشاشة') : (isEn ? 'Fullscreen' : 'ملء الشاشة')}
                title={isFullscreen ? (isEn ? 'Exit Fullscreen' : 'إلغاء ملء الشاشة') : (isEn ? 'Fullscreen' : 'ملء الشاشة')}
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
                aria-label={isMuted ? 'Unmute' : 'Mute'}
                className="inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white hover:bg-white/15"
              >
                {isMuted ? <VolumeX className="h-4 w-4 text-[#FDA4AF]" /> : <Volume2 className="h-4 w-4 text-[#67E8F9]" />}
              </button>

              <button
                type="button"
                disabled={isRedUi && !redUnlocked}
                onClick={() => {
                  simRef.current.state = 'STAGE_SELECT';
                  setGameState('STAGE_SELECT');
                }}
                className="inline-flex h-9 sm:min-h-[40px] items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2.5 sm:px-3.5 py-1.5 text-xs sm:text-sm font-bold text-white hover:bg-white/15 disabled:opacity-40 whitespace-nowrap"
              >
                <Grid className={`h-4 w-4 ${isRedUi ? 'text-[#FB7185]' : 'text-[#22D3EE]'}`} aria-hidden="true" />
                <span>{isEn ? '40 Stages' : 'الـ 40 مرحلة'}</span>
              </button>

              {(gameState === 'PLAYING' || gameState === 'PAUSED') && (
                <button
                  type="button"
                  onClick={togglePause}
                  className="inline-flex h-9 sm:min-h-[40px] items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2.5 sm:px-3 py-1.5 text-xs font-bold text-white hover:bg-white/15"
                >
                  {gameState === 'PAUSED' ? <Play className="h-4 w-4 text-[#34D399]" /> : <Pause className="h-4 w-4 text-[#FACC15]" />}
                </button>
              )}

              <button
                type="button"
                disabled={isRedUi && !redUnlocked}
                onClick={() => startStage(currentStage.id)}
                className={`inline-flex h-9 sm:min-h-[40px] items-center gap-1.5 rounded-lg px-3 sm:px-3.5 py-1.5 text-xs sm:text-sm font-bold disabled:opacity-40 whitespace-nowrap ${
                  isRedUi
                    ? 'bg-[#EF4444] text-white hover:bg-[#DC2626]'
                    : 'bg-[#FF9900] text-[#18181B] hover:bg-[#F59E0B]'
                }`}
              >
                <RotateCcw className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                <span>{isEn ? 'Restart' : 'إعادة'}</span>
              </button>
            </div>
          </div>

          <p
            className={`${
              isFullscreen ? 'hidden sm:block mb-1.5 text-xs' : 'mb-2 sm:mb-3 text-[11px] sm:text-sm'
            } ${isRedUi ? 'text-[#FECACA]' : 'text-[#94A3B8]'}`}
          >
            {isEn ? currentStage.hintEn : currentStage.hintAr}
          </p>

          {/* 3D Platformer Stage (Full Mobile Support + Edge-to-Edge Fullscreen) */}
          <div
            onContextMenu={(e) => e.preventDefault()}
            className={`relative overflow-hidden rounded-xl border border-white/15 select-none ${
              isRedUi ? 'bg-[#120408]' : 'bg-[#060913]'
            } ${
              isFullscreen
                ? 'flex-1 min-h-[210px] sm:min-h-[260px] w-full'
                : 'w-full min-h-[340px] sm:min-h-[260px] h-[44vh] max-h-[440px] sm:h-auto sm:max-h-none sm:aspect-[960/440]'
            }`}
          >
            <div
              ref={webglMountRef}
              className="absolute inset-0 h-full w-full"
            />
            <canvas
              ref={fxCanvasRef}
              className="pointer-events-none absolute inset-0 h-full w-full"
            />

            {/* YouTube Follow-to-Unlock Gate for Crimson Red Portal Edition */}
            {isRedUi && !redUnlocked && (
              <div
                onPointerDown={(e) => e.stopPropagation()}
                className="absolute inset-0 overflow-y-auto z-30 flex flex-col items-center justify-center bg-[#180408]/96 p-4 sm:p-6 text-center cursor-default"
              >
                <div className="inline-flex items-center gap-2 rounded-full border border-[#EF4444]/60 bg-[#7F1D1D]/50 px-3.5 py-1 text-xs font-extrabold text-[#FECACA]">
                  <Lock className="h-3.5 w-3.5 text-[#FACC15]" aria-hidden="true" />
                  <span>{isEn ? 'CRIMSON PORTAL EDITION LOCKED' : 'مغامرة البوابات الحمراء مغلقة'}</span>
                </div>

                <h3 className="mt-3 font-display text-2xl sm:text-4xl font-extrabold text-white">
                  {isEn ? 'Follow Me to Unlock Red Portals' : 'تابعني لفتح القسم الأحمر'}
                </h3>

                <p className="mt-1.5 max-w-lg text-xs sm:text-sm text-[#FCA5A5]">
                  {isEn
                    ? 'Open my YouTube channel @omnimarket-shop, press Subscribe, and return here to unlock all 40 new Red Portal stages, Winged Demon monsters, Fire Pillars, Crimson War-Knight armor & Flame Shots!'
                    : 'ادخل إلى قناتي على يوتيوب واشترك بها، وعند عودتك ستفتح لك مغامرة البوابات الحمراء بالكامل مع 40 مرحلة جديدة، شكل بطل وبوابة جديدة، وحوش مجنحة، أعمدة نار، وطلقات اللهب!'}
                </p>

                <a
                  href={PORTAL_YOUTUBE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleYouTubeVisitStart}
                  className="mt-4 inline-flex min-h-[48px] items-center gap-2.5 rounded-xl bg-gradient-to-r from-[#DC2626] via-[#EF4444] to-[#E11D48] px-6 py-3 text-sm sm:text-base font-extrabold text-white shadow-[0_0_28px_rgba(239,68,68,0.6)] transition-transform hover:scale-105"
                >
                  <Youtube className="h-5 w-5" aria-hidden="true" />
                  <span>
                    {isEn
                      ? 'Follow on YouTube (@omnimarket-shop)'
                      : 'تابعني لفتح البوابات الحمراء (youtube.com/@omnimarket-shop)'}
                  </span>
                  <ExternalLink className="h-4 w-4 opacity-80" aria-hidden="true" />
                </a>

                {redVerifyState === 'WAITING_CHANNEL' && (
                  <div className="mt-4 max-w-md rounded-xl border border-[#FACC15]/50 bg-[#450A0A]/80 px-4 py-2.5 text-xs sm:text-sm text-[#FEF08A]">
                    <p className="font-bold">
                      {isEn
                        ? 'Channel opened! Subscribe on YouTube and switch back here — Red Portals will unlock automatically.'
                        : 'تم فتح القناة! اشترك الآن في يوتيوب ثم عُد إلى هذه الصفحة وسيتم فتح البوابات الحمراء تلقائياً...'}
                    </p>
                    {redCanManualConfirm && (
                      <button
                        type="button"
                        onClick={completeRedUnlock}
                        className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-[#10B981] px-4 py-1.5 text-xs font-extrabold text-[#052E16] hover:bg-[#34D399]"
                      >
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {isEn ? 'I Subscribed — Unlock Red Portals Now' : 'اشتركت في القناة — افتح القسم الأحمر الآن'}
                        </span>
                      </button>
                    )}
                  </div>
                )}

                {redVerifyState === 'TOO_FAST' && (
                  <div className="mt-4 max-w-md rounded-xl border border-[#FB7185]/60 bg-[#4C0519]/90 px-4 py-2.5 text-xs sm:text-sm font-bold text-[#FECDD3]">
                    {isEn
                      ? 'You returned too quickly! Please open the YouTube channel above, click Subscribe, and return after a few seconds.'
                      : 'عدت سريعاً جداً قبل إتمام المتابعة! يرجى الدخول إلى رابط القناة بالأعلى والضغط على اشتراك ثم العودة بعد ثوانٍ لفتح القسم الأحمر.'}
                  </div>
                )}
              </div>
            )}

            {/* 40-Stage Selection Overlay (Classic OR Unlocked Crimson Red Edition) */}
            {gameState === 'STAGE_SELECT' && (!isRedUi || redUnlocked) && (
              <div
                className={`absolute inset-0 overflow-y-auto flex flex-col justify-between p-3 sm:p-5 ${
                  isRedUi ? 'bg-[#170408]/96' : 'bg-[#070B16]/96'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                  <div>
                    <h3 className="font-display text-base sm:text-xl font-extrabold text-white">
                      {isRedUi
                        ? stagePackTab === 'normal'
                          ? isEn
                            ? 'Crimson Normal Pack (Stages 1 - 20)'
                            : 'المراحل الحمراء العادية (1 - 20)'
                          : isEn
                            ? 'Infernal Nightmare Pack (Stages 21 - 40)'
                            : 'مراحل كابوس الجحيم الحمراء (21 - 40)'
                        : stagePackTab === 'normal'
                          ? isEn
                            ? 'Normal Portal Pack (Stages 1 - 20)'
                            : 'المراحل العادية (1 - 20)'
                          : isEn
                            ? 'Hard Nightmare Pack (Stages 21 - 40)'
                            : 'المراحل الصعبة الجديدة (21 - 40)'}
                    </h3>
                    <p className={`text-[11px] sm:text-xs ${isRedUi ? 'text-[#FCA5A5]' : 'text-[#94A3B8]'}`}>
                      {isRedUi
                        ? stagePackTab === 'normal'
                          ? isEn
                            ? 'Stomp Winged Demons, blast Flame Shots [F], grab Rage Orbs & dodge Fire Pillars!'
                            : 'اهزم الشياطين المجنحة، أطلق كرات اللهب [F]، التقط كرة الغضب وتفادَ أعمدة النار!'
                          : isEn
                            ? 'Inferno gauntlet: Winged Demons, Fire Pillars, Red Trapdoors, Stalker Saws & Meteors!'
                            : 'جحيم أحمر: شياطين طائرة، أعمدة نار، أرضيات فخاخ، مناشير مطاردة، ونيازك!'
                        : stagePackTab === 'normal'
                          ? isEn
                            ? 'Move freely, beat patrolling bots, lasers, saws & pendulums, and enter the Portal!'
                            : 'تحرك بحرية، وتجاوز الروبوتات والليزر والمناشير والمطارق للوصول إلى البوابة!'
                          : isEn
                            ? 'Includes sudden trapdoors, falling sky hazards, underground stalker saws & plasma turrets!'
                            : 'تحذير: أرضيات تنفتح فجأة، نيازك تسقط من السماء، مناشير تطاردك من تحت الأرض، ومدافع!'}
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#FACC15]/30 bg-[#FACC15]/10 px-3 py-1.5 text-xs font-bold text-[#FDE047] tabular-nums">
                    <Star className="h-4 w-4 fill-current" aria-hidden="true" />
                    <span>{totalStarsEarned} / 120</span>
                  </div>
                </div>

                {/* Pack Switcher */}
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setStagePackTab('normal')}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-extrabold transition-colors ${
                      stagePackTab === 'normal'
                        ? isRedUi
                          ? 'border-[#EF4444] bg-[#EF4444] text-white'
                          : 'border-[#22D3EE] bg-[#22D3EE] text-[#090D1A]'
                        : 'border-white/15 bg-white/5 text-[#CBD5E1] hover:bg-white/10'
                    }`}
                  >
                    {isRedUi
                      ? isEn
                        ? 'Crimson Normal (1 - 20)'
                        : 'الحمراء العادية (1 - 20)'
                      : isEn
                        ? 'Normal Stages (1 - 20)'
                        : 'المراحل العادية (1 - 20)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setStagePackTab('hard')}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-extrabold transition-colors ${
                      stagePackTab === 'hard'
                        ? 'border-[#F43F5E] bg-[#F43F5E] text-white'
                        : 'border-[#F43F5E]/40 bg-[#4C0519]/40 text-[#FDA4AF] hover:bg-[#881337]/50'
                    }`}
                  >
                    <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {isRedUi
                        ? isEn
                          ? 'Inferno Hard (21 - 40)'
                          : 'الجحيم الصعبة (21 - 40)'
                        : isEn
                          ? 'Hard Stages (21 - 40)'
                          : 'المراحل الصعبة (21 - 40)'}
                    </span>
                  </button>
                </div>

                <div className="grid grid-cols-4 gap-2 sm:grid-cols-5 sm:gap-2.5">
                  {activeStageList
                    .filter((st) => (stagePackTab === 'hard' ? Boolean(st.isHard) : !st.isHard))
                    .map((st) => {
                      const unlocked = st.isHard
                        ? st.id <= (activeProgress.hardUnlockedUpTo || 21)
                        : st.id <= activeProgress.unlockedUpTo;
                      const stars = activeProgress.starsByStage[st.id] || 0;
                      const cleared = Boolean(activeProgress.starsByStage[st.id] !== undefined);
                      return (
                        <button
                          key={st.id}
                          type="button"
                          disabled={!unlocked}
                          onClick={() => startStage(st.id)}
                          className={`flex flex-col items-center justify-center rounded-xl border p-2 sm:p-2.5 text-center transition-all ${
                            unlocked
                              ? cleared
                                ? isRedUi
                                  ? 'border-[#F97316]/70 bg-[#451A03]/55 text-white hover:scale-[1.03] hover:border-[#FACC15]'
                                  : 'border-[#34D399]/60 bg-[#064E3B]/45 text-white hover:scale-[1.03] hover:border-[#34D399]'
                                : isRedUi
                                  ? st.isHard
                                    ? 'border-[#EF4444]/65 bg-[#3B0611] text-white hover:scale-[1.03] hover:bg-[#5E0A1D]'
                                    : 'border-[#FB7185]/60 bg-[#2C0710] text-white hover:scale-[1.03] hover:bg-[#4A0D1C]'
                                  : st.isHard
                                    ? 'border-[#F43F5E]/60 bg-[#2D0716] text-white hover:scale-[1.03] hover:bg-[#4C0519]'
                                    : 'border-[#22D3EE]/60 bg-[#0F172A] text-white hover:scale-[1.03] hover:bg-[#164E63]/55'
                              : 'border-white/10 bg-white/5 text-white/35 cursor-not-allowed'
                          }`}
                        >
                          <div className="flex items-center gap-1 font-display text-sm sm:text-base font-extrabold tabular-nums">
                            {!unlocked && <Lock className="h-3 w-3" aria-hidden="true" />}
                            {cleared && (
                              <CheckCircle2
                                className={`h-3.5 w-3.5 ${isRedUi ? 'text-[#FACC15]' : 'text-[#34D399]'}`}
                                aria-hidden="true"
                              />
                            )}
                            <span>{st.id}</span>
                          </div>
                          <div className="mt-1 flex items-center gap-0.5 text-[10px]">
                            {[1, 2, 3].map((n) => (
                              <Star
                                key={n}
                                className={`h-3 w-3 ${
                                  n <= stars ? 'fill-[#FACC15] text-[#FACC15]' : 'text-white/20'
                                }`}
                                aria-hidden="true"
                              />
                            ))}
                          </div>
                        </button>
                      );
                    })}
                </div>
              </div>
            )}

            {/* Paused Overlay */}
            {gameState === 'PAUSED' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#070B16]/90 p-4 text-center">
                <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                  {isEn ? 'Paused' : 'اللعبة متوقفة'}
                </h3>
                <button
                  type="button"
                  onClick={togglePause}
                  className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#34D399] px-6 py-2.5 text-sm font-extrabold text-[#052E16]"
                >
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>{isEn ? 'Resume' : 'متابعة'}</span>
                </button>
              </div>
            )}

            {/* Stage Clear Overlay */}
            {gameState === 'STAGE_CLEAR' && (
              <div
                className={`absolute inset-0 overflow-y-auto flex flex-col items-center justify-center p-4 sm:p-5 text-center ${
                  isRedUi ? 'bg-[#1D050A]/95' : 'bg-[#041C16]/94'
                }`}
              >
                <Sparkles
                  className={`h-10 w-10 sm:h-12 sm:w-12 ${isRedUi ? 'text-[#F97316]' : 'text-[#34D399]'}`}
                  aria-hidden="true"
                />
                <h3 className="mt-2 font-display text-xl sm:text-3xl font-extrabold text-white">
                  {isEn ? `Stage ${currentStage.id} Cleared!` : `أحسنت! اجتزت المرحلة ${currentStage.id}`}
                </h3>
                <div className="mt-2 flex items-center gap-2">
                  {[1, 2, 3].map((n) => (
                    <Star
                      key={n}
                      className={`h-6 w-6 sm:h-7 sm:w-7 ${n <= starsGot ? 'fill-[#FACC15] text-[#FACC15]' : 'text-white/20'}`}
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => startStage(currentStage.id + 1)}
                    className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-5 sm:px-6 py-2.5 text-xs sm:text-sm font-extrabold ${
                      isRedUi
                        ? 'bg-[#EF4444] text-white hover:bg-[#DC2626]'
                        : 'bg-[#34D399] text-[#052E16] hover:bg-[#6EE7B7]'
                    }`}
                  >
                    <Play className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {currentStage.id === 20
                        ? isEn
                          ? 'Enter Hard Stage 21'
                          : 'دخول المرحلة الصعبة 21'
                        : isEn
                          ? `Next: Stage ${currentStage.id + 1}`
                          : `المرحلة التالية (${currentStage.id + 1})`}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => startStage(currentStage.id)}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-white/20"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>{isEn ? 'Replay' : 'إعادة'}</span>
                  </button>
                </div>
              </div>
            )}

            {/* Game Over Overlay */}
            {gameState === 'GAME_OVER' && (
              <div
                className="absolute inset-0 overflow-y-auto flex flex-col items-center justify-center bg-[#18060B]/94 p-4 sm:p-5 text-center"
              >
                <Flame className="h-10 w-10 sm:h-11 sm:w-11 text-[#FB7185]" aria-hidden="true" />
                <h3 className="mt-2 font-display text-xl sm:text-3xl font-extrabold text-white">
                  {isEn ? 'Out of Hearts!' : 'نفدت القلوب!'}
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-[#FECDD3]">
                  {isRedUi
                    ? isEn
                      ? 'Use Flame Shots [F], Rage Orbs & Double Jump to crush demons!'
                      : 'استخدم طلقات اللهب [F] وكرة الغضب والقفز المزدوج لسحق الشياطين!'
                    : isEn
                      ? 'Try again — use Dash & Double Jump!'
                      : 'حاول مجدداً واستخدم القفز المزدوج والاندفاع السريع!'}
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => startStage(currentStage.id)}
                    className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-5 sm:px-6 py-2.5 text-xs sm:text-sm font-extrabold ${
                      isRedUi
                        ? 'bg-[#EF4444] text-white hover:bg-[#DC2626]'
                        : 'bg-[#FF9900] text-[#18181B] hover:bg-[#F59E0B]'
                    }`}
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>{isEn ? 'Retry Stage' : 'إعادة المرحلة'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      simRef.current.state = 'STAGE_SELECT';
                      setGameState('STAGE_SELECT');
                    }}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-white/20"
                  >
                    <Grid className="h-4 w-4" aria-hidden="true" />
                    <span>{isEn ? 'Stage Map' : 'المراحل'}</span>
                  </button>
                </div>
              </div>
            )}

            {/* All 40 Stages Victory Overlay */}
            {gameState === 'ALL_CLEAR' && (
              <div
                className="absolute inset-0 overflow-y-auto flex flex-col items-center justify-center bg-[#1B1304]/95 p-4 sm:p-5 text-center"
              >
                <Award className="h-12 w-12 sm:h-14 sm:w-14 text-[#FACC15]" aria-hidden="true" />
                <h3 className="mt-2 font-display text-xl sm:text-4xl font-extrabold text-[#FDE047]">
                  {isRedUi
                    ? isEn
                      ? 'ALL 40 CRIMSON RED PORTALS CONQUERED!'
                      : 'مبارك! أنهيت جميع مراحل البوابات الحمراء الـ 40!'
                    : isEn
                      ? 'ALL 40 PORTAL STAGES CONQUERED!'
                      : 'مبارك! أنهيت جميع مراحل البوابات الـ 40!'}
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-[#FEF3C7]">
                  {isEn
                    ? `Total Stars Earned: ${totalStarsEarned} / 120 · All 40 Portals Mastered!`
                    : `مجموع النجوم: ${totalStarsEarned} من 120 · أتقنت جميع البوابات الـ 40!`}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    simRef.current.state = 'STAGE_SELECT';
                    setGameState('STAGE_SELECT');
                  }}
                  className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#FACC15] px-7 py-2.5 text-sm font-extrabold text-[#18181B] hover:bg-[#FDE047]"
                >
                  <Grid className="h-4 w-4" aria-hidden="true" />
                  <span>{isEn ? 'Stage Map (40 Stages)' : 'خريطة المراحل الـ 40'}</span>
                </button>
              </div>
            )}
          </div>

          {/* Responsive Arcade Controller Bar (Single Row Mobile + Desktop Touch Friendly) */}
          <div className={`${isFullscreen ? 'mt-2 sm:mt-3' : 'mt-3 sm:mt-4'} flex items-center justify-between gap-1.5 sm:gap-3`} dir="ltr">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onContextMenu={(e) => e.preventDefault()}
                onPointerDown={(e) => {
                  e.preventDefault();
                  inputRef.current.left = true;
                }}
                onPointerUp={() => { inputRef.current.left = false; }}
                onPointerLeave={() => { inputRef.current.left = false; }}
                onPointerCancel={() => { inputRef.current.left = false; }}
                aria-label={isEn ? 'Move Left' : 'تحرك لليسار'}
                className={`inline-flex h-12 w-12 sm:w-16 items-center justify-center rounded-xl border select-none touch-none active:scale-95 ${
                  isRedUi
                    ? 'border-[#EF4444]/50 bg-[#26070E] text-[#FCA5A5] active:bg-[#7F1D1D]'
                    : 'border-[#22D3EE]/50 bg-[#0F172A] text-[#67E8F9] active:bg-[#164E63]'
                }`}
              >
                <ArrowLeft className="h-6 w-6" aria-hidden="true" />
              </button>

              <button
                type="button"
                onContextMenu={(e) => e.preventDefault()}
                onPointerDown={(e) => {
                  e.preventDefault();
                  inputRef.current.right = true;
                }}
                onPointerUp={() => { inputRef.current.right = false; }}
                onPointerLeave={() => { inputRef.current.right = false; }}
                onPointerCancel={() => { inputRef.current.right = false; }}
                aria-label={isEn ? 'Move Right' : 'تحرك لليمين'}
                className={`inline-flex h-12 w-12 sm:w-16 items-center justify-center rounded-xl border select-none touch-none active:scale-95 ${
                  isRedUi
                    ? 'border-[#EF4444]/50 bg-[#26070E] text-[#FCA5A5] active:bg-[#7F1D1D]'
                    : 'border-[#22D3EE]/50 bg-[#0F172A] text-[#67E8F9] active:bg-[#164E63]'
                }`}
              >
                <ArrowRight className="h-6 w-6" aria-hidden="true" />
              </button>
            </div>

            <div className="hidden md:flex items-center gap-2 text-xs text-[#94A3B8]">
              <span>
                {isRedUi
                  ? isEn
                    ? 'Keys: Arrows Move · Space Jump · Shift Dash · F Flame Blast'
                    : 'التحكم: الأسهم للحركة · مسافة للقفز · Shift للاندفاع · F طلقة اللهب'
                  : isEn
                    ? 'Keys: A/D or Arrows to Move · Space/W to Jump · Shift/E to Dash'
                    : 'لوحة المفاتيح: الأسهم للتحرك · مسافة للقفز · Shift للاندفاع'}
              </span>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              {isRedUi && (
                <button
                  type="button"
                  onContextMenu={(e) => e.preventDefault()}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    inputRef.current.shootQueued = true;
                  }}
                  className={`inline-flex h-12 items-center gap-1 rounded-xl border px-2.5 sm:px-4 text-xs sm:text-sm font-extrabold active:scale-95 select-none touch-none whitespace-nowrap ${
                    shootReady
                      ? 'border-[#F97316]/70 bg-[#431407] text-[#FDBA74]'
                      : 'border-white/15 bg-white/5 text-white/40'
                  }`}
                >
                  <Flame className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{isEn ? 'Fire' : 'نار'}</span>
                </button>
              )}

              <button
                type="button"
                onContextMenu={(e) => e.preventDefault()}
                onPointerDown={(e) => {
                  e.preventDefault();
                  inputRef.current.dashQueued = true;
                }}
                className={`inline-flex h-12 items-center gap-1 rounded-xl border px-2.5 sm:px-4 text-xs sm:text-sm font-extrabold active:scale-95 select-none touch-none whitespace-nowrap ${
                  dashReady
                    ? 'border-[#FACC15]/60 bg-[#2E1E05] text-[#FDE047]'
                    : 'border-white/15 bg-white/5 text-white/40'
                }`}
              >
                <Zap className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{isEn ? 'Dash' : 'اندفاع'}</span>
              </button>

              <button
                type="button"
                onContextMenu={(e) => e.preventDefault()}
                onPointerDown={(e) => {
                  e.preventDefault();
                  inputRef.current.jumpQueued = true;
                }}
                className="inline-flex h-12 items-center gap-1 rounded-xl border border-[#34D399]/60 bg-[#063E2E] px-3 sm:px-5 text-xs sm:text-sm font-extrabold text-[#6EE7B7] active:scale-95 active:bg-[#065F46] select-none touch-none whitespace-nowrap"
              >
                <ArrowUp className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>{isEn ? 'Jump' : 'اقفز'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
