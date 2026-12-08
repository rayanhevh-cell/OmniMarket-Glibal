export type PortalPart = 'classic' | 'red';

export type PlatType = 'solid' | 'moving' | 'crumble' | 'bounce' | 'ice' | 'trapdoor';

export interface StagePlat {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  type: PlatType;
  moveDx?: number;
  moveDy?: number;
  moveSpeed?: number;
}

export interface StageSpike {
  x: number;
  y: number;
  w: number;
  h: number;
  ceiling?: boolean;
}

export interface StageLava {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface StageBot {
  id: string;
  x1: number;
  x2: number;
  y: number;
  speed: number;
}

export interface StageWingDemon {
  id: string;
  x1: number;
  x2: number;
  baseY: number;
  ampY: number;
  speed: number;
}

export interface StageFirePillar {
  x: number;
  yBottom: number;
  height: number;
  cycle: number;
  onTime: number;
  offset: number;
}

export interface StageSaw {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  r: number;
  speed: number;
}

export interface StageLaser {
  x: number;
  y1: number;
  y2: number;
  cycle: number;
  onTime: number;
  offset: number;
}

export interface StagePendulum {
  ax: number;
  ay: number;
  len: number;
  r: number;
  maxAngle: number;
  speed: number;
  offset?: number;
}

export interface StageWind {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface StageTeleporter {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  color: string;
}

export interface StageSkyDrop {
  xMin: number;
  xMax: number;
  interval: number;
  kind: 'anvil' | 'meteor';
  speed: number;
}

export interface StageChaseSaw {
  id: string;
  triggerX: number;
  spawnX: number;
  spawnY: number;
  speed: number;
  duration: number;
  r: number;
}

export interface StageTurret {
  x: number;
  y: number;
  dir: 1 | -1;
  interval: number;
  speed: number;
}

export interface StageItem {
  id: string;
  x: number;
  y: number;
  kind: 'jumpGem' | 'star' | 'key' | 'shield' | 'heart' | 'freeze' | 'dashOrb' | 'rageOrb';
}

export interface StageCheckpoint {
  x: number;
  y: number;
}

export interface StageTheme {
  bgTop: string;
  bgBottom: string;
  gridColor: string;
  platFill: string;
  platBorder: string;
  accent: string;
}

export interface StageConfig {
  id: number;
  isHard?: boolean;
  nameAr: string;
  nameEn: string;
  hintAr: string;
  hintEn: string;
  worldWidth: number;
  worldHeight: number;
  theme: StageTheme;
  spawn: { x: number; y: number };
  portal: { x: number; y: number };
  platforms: StagePlat[];
  spikes: StageSpike[];
  lava: StageLava[];
  bots: StageBot[];
  wingDemons?: StageWingDemon[];
  firePillars?: StageFirePillar[];
  saws: StageSaw[];
  lasers: StageLaser[];
  pendulums: StagePendulum[];
  winds: StageWind[];
  teleporters: StageTeleporter[];
  skyDrops?: StageSkyDrop[];
  chaseSaws?: StageChaseSaw[];
  turrets?: StageTurret[];
  items: StageItem[];
  checkpoints: StageCheckpoint[];
}

export const RED_THEMES: Record<'crimsonTwilight' | 'bloodCitadel' | 'magmaReactor' | 'scarletAbyss', StageTheme> = {
  crimsonTwilight: {
    bgTop: '#1A0307',
    bgBottom: '#4B0914',
    gridColor: 'rgba(239, 68, 68, 0.1)',
    platFill: '#24070D',
    platBorder: '#EF4444',
    accent: '#F97316',
  },
  bloodCitadel: {
    bgTop: '#220409',
    bgBottom: '#5E0B1A',
    gridColor: 'rgba(248, 113, 113, 0.12)',
    platFill: '#2C0811',
    platBorder: '#FB7185',
    accent: '#FACC15',
  },
  magmaReactor: {
    bgTop: '#200602',
    bgBottom: '#631807',
    gridColor: 'rgba(249, 115, 22, 0.12)',
    platFill: '#290B04',
    platBorder: '#F97316',
    accent: '#FB923C',
  },
  scarletAbyss: {
    bgTop: '#14020B',
    bgBottom: '#4A0524',
    gridColor: 'rgba(244, 63, 94, 0.12)',
    platFill: '#1F0614',
    platBorder: '#F43F5E',
    accent: '#FBBF24',
  },
};

const RED_NORMAL_METAS = [
  { ar: 'بوابة الشفق القرمزي', en: 'Crimson Dusk Gate', hintAr: 'جرّب طلقات اللهب [F] واسحق الشياطين المجنحة!', hintEn: 'Try Flame Shots [F] and stomp Winged Demons!' },
  { ar: 'أبراج الجمر المشتعلة', en: 'Ember Spire Outpost', hintAr: 'انتبه لأعمدة اللهب الصاعدة من البلاط!', hintEn: 'Watch the erupting magma fire pillars!' },
  { ar: 'جسر المخالب الحمراء', en: 'Scarlet Talon Bridge', hintAr: 'اجمع كرة الغضب لسحق كل وحش يقف أمامك!', hintEn: 'Grab the Rage Orb to smash monsters on contact!' },
  { ar: 'حقل المراجل المتفجرة', en: 'Boiling Cauldron Field', hintAr: 'استخدم المنصات المطاطية لتجاوز حفر الحمم!', hintEn: 'Use bounce pads to vault across molten pits!' },
  { ar: 'قلعة الغرغول المجنح', en: 'Winged Gargoyle Keep', hintAr: 'اقفز فوق الوحوش الطائرة أو أطلق عليها اللهب [F]!', hintEn: 'Stomp flying demons or blast them with [F]!' },
  { ar: 'ممر الحديد المنصهر', en: 'Molten Iron Passage', hintAr: 'احصل على الدرع قبل المرور بين الأعمدة النارية!', hintEn: 'Pick up the Shield before crossing the fire jets!' },
  { ar: 'قبو الدم الياقوتي', en: 'Ruby Blood Vault', hintAr: 'افتح البوابة بالمفتاح القرمزي في المنصة العليا!', hintEn: 'Unlock the gate with the Crimson Key above!' },
  { ar: 'ساحة الأرواح المشتعلة', en: 'Burning Wraith Arena', hintAr: 'حرس الشياطين يدورون بسرعة — راقب حركتهم!', hintEn: 'Armored Demon Guards patrol fast — time your strike!' },
  { ar: 'معبر البراكين الصاعدة', en: 'Rising Volcano Crossing', hintAr: 'تيار الهواء القرمزي يرفعك عالياً فوق الحمم!', hintEn: 'Crimson updraft lifts you high over the lava!' },
  { ar: 'متاهة السيوف الحمراء', en: 'Scarlet Blade Maze', hintAr: 'عبر المنصات الجليدية المتزلجة مع التوقيت الدقيق!', hintEn: 'Cross icy crimson decks with sharp timing!' },
  { ar: 'بركان الفجر الدموي', en: 'Blood Dawn Volcano', hintAr: 'استخدم حلقة الانتقال القرمزية للوصول للمفتاح!', hintEn: 'Take the crimson warp ring to grab the Key!' },
  { ar: 'محطة النيران المزدوجة', en: 'Twin Inferno Station', hintAr: 'اجمع المفتاحين بينما تطاردك الشياطين الطائرة!', hintEn: 'Collect both keys while dodging Winged Demons!' },
  { ar: 'وكر اللهيب السماوي', en: 'Skyfire Roost', hintAr: 'الألواح المتهالكة تسقط بسرعة — لا تتوقف!', hintEn: 'Crumbling ember slabs collapse fast — keep moving!' },
  { ar: 'محور الصواعق الحمراء', en: 'Crimson Lightning Axis', hintAr: 'جمّد الزمن لتعبر الليزر وأعمدة النار بسلام!', hintEn: 'Freeze time to pass lasers and fire pillars safely!' },
  { ar: 'سلاسل المطرقة القرمزية', en: 'Crimson Mace Chains', hintAr: 'انتبه للمطارق المعلقة والشياطين المدرعة!', hintEn: 'Dodging swinging maces and Armored Demons!' },
  { ar: 'بوابة المحارب الأحمر', en: 'Red Knight Bastion', hintAr: 'أطلق النار [F] وافتح الطريق نحو البوابة المزدوجة!', hintEn: 'Fire flame bolts [F] to clear your path to the portal!' },
  { ar: 'قمة الجحيم اللامع', en: 'Radiant Inferno Peak', hintAr: 'منصات متحركة فوق بحيرة من الحمم المستعرة!', hintEn: 'Moving lifts floating over a blazing magma lake!' },
  { ar: 'حلبة الزئير الناري', en: 'Fiery Roar Coliseum', hintAr: 'كرة الغضب تمنحك مناعة وسرعة لسحق الوحوش!', hintEn: 'Rage Orb grants blazing invulnerability and speed!' },
  { ar: 'جحيم المفاتيح الثلاثة', en: 'Three-Key Hellgate', hintAr: 'مفاتيح مخفية في الأعالي وفي أسفل الممر!', hintEn: 'Keys hidden both high in the sky and deep below!' },
  { ar: 'بوابة الإمبراطور القرمزي', en: 'Crimson Emperor Gate', hintAr: 'المرحلة الختامية للحزمة الأولى — أظهر مهارتك!', hintEn: 'First crimson pack finale — prove your mastery!' },
];

const RED_HARD_METAS = [
  { ar: 'كابوس الجحيم 21: الفخاخ المنفتحة', en: 'Inferno 21: Collapsing Traps', hintAr: 'الأرضيات الحمراء تنفتح تحك فوراً — اقفز بلا تردد!', hintEn: 'Red trapdoors snap open instantly — leap fast!' },
  { ar: 'كابوس الجحيم 22: مطر النيازك القرمزي', en: 'Inferno 22: Crimson Meteor Rain', hintAr: 'راقب خطوط التحذير من السماء وتفادَ الشياطين!', hintEn: 'Watch sky warnings while battling demons!' },
  { ar: 'كابوس الجحيم 23: منشار الأعماق المطارد', en: 'Inferno 23: Abyss Stalker Saw', hintAr: 'منشار يخرج من الحمم ليطاردك — اندفع للأمام!', hintEn: 'A saw erupts from magma to chase you — dash forward!' },
  { ar: 'كابوس الجحيم 24: حصن المدافع النارية', en: 'Inferno 24: Blaze Turret Keep', hintAr: 'مدافع بلازما + أعمدة نار متزامنة!', hintEn: 'Plasma turrets + synchronized fire pillars!' },
  { ar: 'كابوس الجحيم 25: وادي الشياطين الطائرة', en: 'Inferno 25: Demon Sky Gorge', hintAr: 'أسراب من الغرغول المجنح تملأ السماء!', hintEn: 'Swarms of Winged Demons guard the sky!' },
  { ar: 'كابوس الجحيم 26: نفق الحمم المتصاعدة', en: 'Inferno 26: Magma Geyser Tunnel', hintAr: 'اندفاعات نارية سريعة تحتاج تجميد الزمن!', hintEn: 'Rapid fire geysers — grab Freeze Crystal!' },
  { ar: 'كابوس الجحيم 27: متاهة الشفرات الدموية', en: 'Inferno 27: Bloodblade Labyrinth', hintAr: 'مناشير دوارة + أرضيات فخوخ متتالية!', hintEn: 'Spinning saws combined with consecutive trapdoors!' },
  { ar: 'كابوس الجحيم 28: قصف السندان الأحمر', en: 'Inferno 28: Scarlet Anvil Barrage', hintAr: 'سندانات ملتهبة تسقط من الأعلى!', hintEn: 'Blazing iron anvils rain from above!' },
  { ar: 'كابوس الجحيم 29: بوابة الانتقال الملتهبة', en: 'Inferno 29: Blazing Warp Gate', hintAr: 'انتقل بالحلقة الفضائية وتفادَ الفخاخ فور الهبوط!', hintEn: 'Warp across the chasm and evade traps on landing!' },
  { ar: 'كابوس الجحيم 30: حصن الغضب الدامي', en: 'Inferno 30: Blood Fury Citadel', hintAr: 'استعمل كرة الغضب لاختراق صفوف الحراس!', hintEn: 'Use the Rage Orb to tear through the demon line!' },
  { ar: 'كابوس الجحيم 31: عاصفة الشرر القرمزية', en: 'Inferno 31: Crimson Spark Storm', hintAr: 'رياح صاعدة تقودك عبر الليزر والنيازك!', hintEn: 'Updraft winds carry you between lasers and meteors!' },
  { ar: 'كابوس الجحيم 32: المطاردة الثلاثية', en: 'Inferno 32: Triple Saw Pursuit', hintAr: 'لا تنظر للخلف — المنشار المطارد قادم!', hintEn: 'Never look back — the stalker saw is coming!' },
  { ar: 'كابوس الجحيم 33: جسر العدم الأحمر', en: 'Inferno 33: Red Void Causeway', hintAr: 'منصات جليدية وفخوخ في قلب الهاوية!', hintEn: 'Ice decks and trapdoors over the scarlet void!' },
  { ar: 'كابوس الجحيم 34: مفاعل التدمير القرمزي', en: 'Inferno 34: Crimson Core Reactor', hintAr: 'مدافع سريعة و3 مفاتيح قرمزية للحرية!', hintEn: 'Fast turrets and 3 Crimson Keys to unlock freedom!' },
  { ar: 'كابوس الجحيم 35: سماء الشياطين المشتعلة', en: 'Inferno 35: Burning Demon Skies', hintAr: 'استخدم طلقات اللهب [F] بكثافة في السماء!', hintEn: 'Blast Flame Shots [F] through the aerial horde!' },
  { ar: 'كابوس الجحيم 36: رقصة السيوف واللهب', en: 'Inferno 36: Dance of Blades & Fire', hintAr: 'توقيت دقيق بين المطارق وأعمدة اللهب!', hintEn: 'Razor timing between maces and fire pillars!' },
  { ar: 'كابوس الجحيم 37: صعود الأعماق الحارقة', en: 'Inferno 37: Scorching Ascent', hintAr: 'أرضيات تتساقط ومناشير تحيط بالممر!', hintEn: 'Crumbling steps surrounded by whirling saws!' },
  { ar: 'كابوس الجحيم 38: حصار الظل الأحمر', en: 'Inferno 38: Red Shadow Siege', hintAr: 'مدافع، نيازك، وحرس الشياطين معاً!', hintEn: 'Turrets, meteors, and armored demons together!' },
  { ar: 'كابوس الجحيم 39: ما قبل العرش الأخير', en: 'Inferno 39: Before the Final Throne', hintAr: 'اجمع كل المفاتيح وتغلب على جيش الشياطين!', hintEn: 'Gather all keys and overcome the demon legion!' },
  { ar: 'كابوس الجحيم 40: عرش البوابة الحمراء الأعظم', en: 'Inferno 40: Grand Crimson Portal Throne', hintAr: 'التحدي القرمزي الأعظم — البوابة الأخيرة بانتظارك!', hintEn: 'The ultimate Crimson Challenge — final portal awaits!' },
];

export function buildRedPortalStages(): StageConfig[] {
  const groundY = 396;
  const stages: StageConfig[] = [];

  const themeKeys: ('crimsonTwilight' | 'bloodCitadel' | 'magmaReactor' | 'scarletAbyss')[] = [
    'crimsonTwilight',
    'bloodCitadel',
    'magmaReactor',
    'scarletAbyss',
  ];

  // Stages 1 - 20: Crimson Normal Pack
  RED_NORMAL_METAS.forEach((meta, idx) => {
    const id = idx + 1;
    const theme = RED_THEMES[themeKeys[idx % themeKeys.length]];
    const worldW = 1920 + (idx % 4) * 180;
    const midX = Math.floor(worldW * 0.45);
    const lateX = Math.floor(worldW * 0.72);
    const keyCount = id >= 12 ? (id >= 18 ? 3 : 2) : id >= 4 ? 1 : 0;

    const bridgeX = Math.floor((885 + (midX - 20)) * 0.5) - 45;
    const bridgeLateX = Math.floor((midX + 430 + (lateX - 60)) * 0.5) - 45;

    const platforms: StagePlat[] = [
      { id: `rg${id}-0`, x: 0, y: groundY, w: 320, h: 46, type: 'solid' },
      { id: `rg${id}-1`, x: 385, y: groundY - 46, w: 120, h: 20, type: idx % 3 === 1 ? 'crumble' : 'solid' },
      { id: `rg${id}-2`, x: 575, y: groundY - 92, w: 135, h: 20, type: idx % 4 === 2 ? 'ice' : 'solid' },
      { id: `rg${id}-3`, x: 765, y: groundY - 45, w: 115, h: 20, type: idx % 2 === 0 ? 'bounce' : 'moving', moveDx: idx % 2 === 0 ? 0 : 75, moveDy: 0, moveSpeed: 2.0 },
      ...(midX - 910 > 110 ? [{ id: `rg${id}-br1`, x: bridgeX, y: groundY - 78, w: 95, h: 20, type: 'solid' as PlatType }] : []),
      { id: `rg${id}-4`, x: midX - 20, y: groundY - 82, w: 230, h: 26, type: 'solid' },
      { id: `rg${id}-5`, x: midX + 270, y: groundY - 145, w: 155, h: 20, type: idx % 3 === 0 ? 'moving' : 'crumble', moveDx: idx % 3 === 0 ? 95 : 0, moveDy: 0, moveSpeed: 2.1 },
      ...(lateX - (midX + 490) > 105 ? [{ id: `rg${id}-br2`, x: bridgeLateX, y: groundY - 110, w: 95, h: 20, type: 'solid' as PlatType }] : []),
      { id: `rg${id}-6`, x: lateX - 60, y: groundY - 80, w: 185, h: 24, type: idx % 5 === 0 ? 'ice' : 'solid' },
      { id: `rg${id}-7`, x: lateX + 180, y: groundY - 140, w: 135, h: 20, type: 'solid' },
      { id: `rg${id}-end`, x: worldW - 220, y: groundY - 108, w: 220, h: 150, type: 'solid' },
    ];

    if (id >= 9) {
      platforms.push({
        id: `rg${id}-hi`,
        x: midX + 60,
        y: groundY - 218,
        w: 145,
        h: 18,
        type: 'solid',
      });
    }

    const lava: StageLava[] = [
      { x: 320, y: groundY + 18, w: Math.max(220, midX - 340), h: 28 },
      { x: midX + 210, y: groundY + 18, w: Math.max(180, worldW - 210 - (midX + 210)), h: 28 },
    ];

    const spikes: StageSpike[] = [
      { x: midX + 75, y: groundY - 98, w: 40, h: 16 },
    ];
    if (id >= 6) {
      spikes.push({ x: lateX + 25, y: groundY - 96, w: 38, h: 16 });
    }

    const bots: StageBot[] = [
      { id: `rb${id}-1`, x1: midX + 2, x2: midX + 185, y: groundY - 82, speed: 78 + idx * 3 },
    ];
    if (id >= 8) {
      bots.push({ id: `rb${id}-2`, x1: lateX - 45, x2: lateX + 100, y: groundY - 80, speed: 88 + idx * 2 });
    }

    const wingDemons: StageWingDemon[] = [
      { id: `rwd${id}-1`, x1: 420, x2: 740, baseY: groundY - 172, ampY: 28, speed: 1.9 + (idx % 4) * 0.25 },
    ];
    if (id >= 4) {
      wingDemons.push({
        id: `rwd${id}-2`,
        x1: midX + 210,
        x2: lateX + 90,
        baseY: groundY - 210,
        ampY: 36,
        speed: 2.1 + (idx % 3) * 0.3,
      });
    }
    if (id >= 14) {
      wingDemons.push({
        id: `rwd${id}-3`,
        x1: lateX + 60,
        x2: worldW - 240,
        baseY: groundY - 195,
        ampY: 32,
        speed: 2.4,
      });
    }

    const firePillars: StageFirePillar[] = [
      { x: 230, yBottom: groundY, height: 112, cycle: 2.5, onTime: 1.15, offset: 0.3 },
    ];
    if (id >= 2) {
      firePillars.push({ x: midX + 155, yBottom: groundY - 82, height: 118, cycle: 2.3, onTime: 1.1, offset: 1.0 });
    }
    if (id >= 10) {
      firePillars.push({ x: lateX + 245, yBottom: groundY - 140, height: 110, cycle: 2.2, onTime: 1.05, offset: 0.6 });
    }

    const saws: StageSaw[] =
      id >= 5
        ? [{ x1: 650, y1: groundY - 185, x2: 650, y2: groundY - 115, r: 19, speed: 2.1 + (idx % 3) * 0.3 }]
        : [];

    const lasers: StageLaser[] =
      id >= 7
        ? [{ x: lateX + 145, y1: 110, y2: groundY - 75, cycle: 2.7, onTime: 1.25, offset: 0.5 }]
        : [];

    const pendulums: StagePendulum[] =
      id >= 15
        ? [{ ax: midX + 350, ay: 65, len: 215, r: 21, maxAngle: 0.72, speed: 2.2, offset: 0.3 }]
        : [];

    const winds: StageWind[] =
      id === 9 || id === 17
        ? [{ x: midX + 215, y: 120, w: 92, h: 260 }]
        : [];

    const teleporters: StageTeleporter[] =
      id === 11 || id === 19
        ? [{ x: 465, y: groundY - 58, targetX: midX + 30, targetY: groundY - 126, color: '#F97316' }]
        : [];

    const items: StageItem[] = [
      { id: `ri${id}-s1`, x: 450, y: groundY - 96, kind: 'star' },
      { id: `ri${id}-s2`, x: midX + 115, y: groundY - 150, kind: 'star' },
      { id: `ri${id}-s3`, x: lateX + 250, y: groundY - 190, kind: 'star' },
      { id: `ri${id}-rage`, x: 145, y: groundY - 40, kind: 'rageOrb' },
      { id: `ri${id}-sh`, x: midX + 15, y: groundY - 122, kind: idx % 2 === 0 ? 'shield' : 'freeze' },
    ];
    if (keyCount >= 1) {
      items.push({ id: `ri${id}-k1`, x: midX + 345, y: groundY - 188, kind: 'key' });
    }
    if (keyCount >= 2) {
      items.push({ id: `ri${id}-k2`, x: lateX + 30, y: groundY - 132, kind: 'key' });
    }
    if (keyCount >= 3) {
      items.push({ id: `ri${id}-k3`, x: midX + 130, y: groundY - 256, kind: 'key' });
    }
    if (id >= 10) {
      items.push({ id: `ri${id}-ht`, x: lateX - 20, y: groundY - 124, kind: 'heart' });
    }

    stages.push({
      id,
      isHard: false,
      nameAr: meta.ar,
      nameEn: meta.en,
      hintAr: meta.hintAr,
      hintEn: meta.hintEn,
      worldWidth: worldW,
      worldHeight: 440,
      theme,
      spawn: { x: 54, y: groundY - 42 },
      portal: { x: worldW - 86, y: groundY - 154 },
      platforms,
      spikes,
      lava,
      bots,
      wingDemons,
      firePillars,
      saws,
      lasers,
      pendulums,
      winds,
      teleporters,
      items,
      checkpoints: [{ x: midX + 20, y: groundY - 82 }],
    });
  });

  // Stages 21 - 40: Infernal Nightmare Red Pack
  RED_HARD_METAS.forEach((meta, idx) => {
    const id = 21 + idx;
    const theme = RED_THEMES[idx % 2 === 0 ? 'scarletAbyss' : 'magmaReactor'];
    const worldW = 2240 + (idx % 4) * 190;
    const midX = Math.floor(worldW * 0.44);
    const lateX = Math.floor(worldW * 0.72);
    const keyCount = id >= 34 ? 3 : id >= 25 ? 2 : 1;

    const hBridgeX = Math.floor((825 + (midX - 25)) * 0.5) - 45;
    const hBridgeEndX = Math.floor((lateX + 300 + (worldW - 210)) * 0.5) - 45;

    const platforms: StagePlat[] = [
      { id: `rh${id}-0`, x: 0, y: groundY, w: 280, h: 46, type: 'solid' },
      { id: `rh${id}-1`, x: 345, y: groundY - 46, w: 112, h: 20, type: idx % 2 === 0 ? 'trapdoor' : 'crumble' },
      { id: `rh${id}-2`, x: 525, y: groundY - 94, w: 120, h: 20, type: 'solid' },
      { id: `rh${id}-3`, x: 715, y: groundY - 52, w: 110, h: 20, type: idx % 3 === 1 ? 'trapdoor' : 'bounce' },
      ...(midX - 850 > 95 ? [{ id: `rh${id}-br1`, x: hBridgeX, y: groundY - 76, w: 96, h: 20, type: 'solid' as PlatType }] : []),
      { id: `rh${id}-4`, x: midX - 25, y: groundY - 84, w: 235, h: 26, type: 'solid' },
      { id: `rh${id}-5`, x: midX + 265, y: groundY - 146, w: 125, h: 20, type: 'moving', moveDx: 105, moveDy: 0, moveSpeed: 2.35 },
      { id: `rh${id}-6`, x: midX + 460, y: groundY - 98, w: 110, h: 20, type: idx % 2 === 1 ? 'trapdoor' : 'ice' },
      { id: `rh${id}-7`, x: lateX - 45, y: groundY - 48, w: 175, h: 24, type: 'solid' },
      { id: `rh${id}-8`, x: lateX + 180, y: groundY - 122, w: 120, h: 20, type: 'crumble' },
      ...(worldW - 210 - (lateX + 300) > 120 ? [{ id: `rh${id}-br2`, x: hBridgeEndX, y: groundY - 114, w: 96, h: 20, type: 'solid' as PlatType }] : []),
      { id: `rh${id}-hi`, x: midX + 55, y: groundY - 224, w: 145, h: 18, type: 'solid' },
      { id: `rh${id}-end`, x: worldW - 210, y: groundY - 108, w: 210, h: 150, type: 'solid' },
    ];

    const lava: StageLava[] = [
      { x: 280, y: groundY + 18, w: Math.max(240, midX - 305), h: 28 },
      { x: midX + 210, y: groundY + 18, w: Math.max(240, worldW - 210 - (midX + 210)), h: 28 },
    ];

    const spikes: StageSpike[] = [
      { x: midX + 75, y: groundY - 100, w: 38, h: 16 },
      { x: lateX + 15, y: groundY - 64, w: 40, h: 16 },
    ];

    const bots: StageBot[] = [
      { id: `rhb${id}-1`, x1: midX + 6, x2: midX + 185, y: groundY - 84, speed: 112 + idx * 3 },
      { id: `rhb${id}-2`, x1: lateX - 30, x2: lateX + 100, y: groundY - 48, speed: 120 + idx * 2 },
    ];

    const wingDemons: StageWingDemon[] = [
      { id: `rhwd${id}-1`, x1: 350, x2: 720, baseY: groundY - 178, ampY: 36, speed: 2.35 + (idx % 3) * 0.25 },
      { id: `rhwd${id}-2`, x1: midX + 190, x2: lateX + 100, baseY: groundY - 215, ampY: 42, speed: 2.5 },
      { id: `rhwd${id}-3`, x1: lateX + 60, x2: worldW - 230, baseY: groundY - 186, ampY: 34, speed: 2.65 },
    ];

    const firePillars: StageFirePillar[] = [
      { x: 205, yBottom: groundY, height: 126, cycle: 2.1, onTime: 1.05, offset: 0.1 },
      { x: midX + 155, yBottom: groundY - 84, height: 128, cycle: 2.0, onTime: 1.0, offset: 0.8 },
      { x: lateX + 95, yBottom: groundY - 48, height: 124, cycle: 2.2, onTime: 1.05, offset: 0.4 },
    ];

    const skyDrops: StageSkyDrop[] =
      idx % 2 === 1 || id >= 32
        ? [
            {
              xMin: 350,
              xMax: worldW - 280,
              interval: Math.max(1.2, 2.05 - idx * 0.03),
              kind: idx % 3 === 0 ? 'anvil' : 'meteor',
              speed: 350 + idx * 8,
            },
          ]
        : [];

    const chaseSaws: StageChaseSaw[] =
      id % 3 === 0 || id >= 36
        ? [
            {
              id: `rhcs${id}`,
              triggerX: midX + 20,
              spawnX: midX - 25,
              spawnY: 420,
              speed: 145 + idx * 2,
              duration: 4.5,
              r: 20,
            },
          ]
        : [];

    const turrets: StageTurret[] =
      id >= 24
        ? [
            {
              x: lateX + 95,
              y: groundY - 76,
              dir: -1,
              interval: Math.max(1.35, 2.2 - idx * 0.03),
              speed: 255 + idx * 5,
            },
          ]
        : [];

    const lasers: StageLaser[] = [
      { x: 585, y1: 115, y2: groundY - 94, cycle: 2.5, onTime: 1.15, offset: 0.3 },
      { x: lateX + 155, y1: 95, y2: groundY - 60, cycle: 2.3, onTime: 1.1, offset: 1.0 },
    ];

    const pendulums: StagePendulum[] =
      idx % 2 === 0
        ? [{ ax: midX + 340, ay: 62, len: 220, r: 22, maxAngle: 0.78, speed: 2.45, offset: 0.4 }]
        : [];

    const items: StageItem[] = [
      { id: `rhi${id}-rage`, x: 135, y: groundY - 40, kind: 'rageOrb' },
      { id: `rhi${id}-sh`, x: midX + 15, y: groundY - 122, kind: 'shield' },
      { id: `rhi${id}-fr`, x: midX + 150, y: groundY - 122, kind: 'freeze' },
      { id: `rhi${id}-do`, x: lateX - 15, y: groundY - 88, kind: 'dashOrb' },
      { id: `rhi${id}-s1`, x: 585, y: groundY - 140, kind: 'star' },
      { id: `rhi${id}-s2`, x: midX + 125, y: groundY - 260, kind: 'star' },
      { id: `rhi${id}-s3`, x: lateX + 235, y: groundY - 168, kind: 'star' },
      { id: `rhi${id}-k1`, x: midX + 325, y: groundY - 192, kind: 'key' },
    ];
    if (keyCount >= 2) {
      items.push({ id: `rhi${id}-k2`, x: lateX + 55, y: groundY - 115, kind: 'key' });
    }
    if (keyCount >= 3) {
      items.push({ id: `rhi${id}-k3`, x: midX + 100, y: groundY - 260, kind: 'key' });
    }
    if (id >= 28) {
      items.push({ id: `rhi${id}-ht`, x: midX + 505, y: groundY - 138, kind: 'heart' });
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
      theme,
      spawn: { x: 54, y: groundY - 42 },
      portal: { x: worldW - 86, y: groundY - 154 },
      platforms,
      spikes,
      lava,
      bots,
      wingDemons,
      firePillars,
      saws: [{ x1: 660, y1: groundY - 165, x2: 660, y2: groundY - 60, r: 20, speed: 2.65 }],
      lasers,
      pendulums,
      winds: id === 31 || id === 37 ? [{ x: midX + 210, y: 105, w: 92, h: 270 }] : [],
      teleporters:
        id === 29 || id === 39
          ? [{ x: 465, y: groundY - 58, targetX: midX + 35, targetY: groundY - 130, color: '#FB7185' }]
          : [],
      skyDrops,
      chaseSaws,
      turrets,
      items,
      checkpoints: [
        { x: midX + 18, y: groundY - 84 },
        { x: lateX + 15, y: groundY - 48 },
      ],
    });
  });

  return stages;
}
