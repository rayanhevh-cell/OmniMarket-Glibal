import * as THREE from 'three';

export type GamePart = 'part1' | 'part2';

export type Part2CreatureId =
  | 'raptor'
  | 'rhino'
  | 'panther'
  | 'ankylosaur'
  | 'phoenix'
  | 'cerberus';

export type Part2BossArchetype =
  | 'warlord'
  | 'hydra'
  | 'reaper'
  | 'leviathan'
  | 'overlord';

export type Part2ObstacleKind =
  | 'blood-monolith'
  | 'inferno-pendulum'
  | 'crimson-mortar'
  | 'blood-vortex';

export interface Part2CreatureConfig {
  id: Part2CreatureId;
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

export interface Part2BiomeTheme {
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

export interface HeroJointHandles {
  legFL: THREE.Group;
  legFR: THREE.Group;
  legBL?: THREE.Group;
  legBR?: THREE.Group;
  armL?: THREE.Group;
  armR?: THREE.Group;
  tailPivot: THREE.Group;
  jawPivot?: THREE.Group;
  wingL?: THREE.Group;
  wingR?: THREE.Group;
  trunkPivot?: THREE.Group;
}

export interface Part2Materials {
  dinoBodyMat: THREE.MeshStandardMaterial;
  dinoBellyMat: THREE.MeshStandardMaterial;
  dinoSpikeMat: THREE.MeshStandardMaterial;
  dinoVisorMat: THREE.MeshStandardMaterial;
  irisMat: THREE.MeshStandardMaterial;
  pupilMat: THREE.MeshBasicMaterial;
  ivoryMat: THREE.MeshStandardMaterial;
  metalDarkMat: THREE.MeshStandardMaterial;
  steelBrightMat: THREE.MeshStandardMaterial;
  hazardMat: THREE.MeshStandardMaterial;
  redHazardMat: THREE.MeshStandardMaterial;
  laserMat: THREE.MeshStandardMaterial;
  goldMat: THREE.MeshStandardMaterial;
  cyanGemMat: THREE.MeshPhysicalMaterial;
  moltenCrustMat: THREE.MeshStandardMaterial;
  fireCoreMat: THREE.MeshBasicMaterial;
  magmaRockMat: THREE.MeshStandardMaterial;
  plasmaShellMat: THREE.MeshStandardMaterial;
  plasmaArcMat: THREE.MeshStandardMaterial;
  safeSlideZoneMat: THREE.MeshBasicMaterial;
}

export interface Part2SharedGeos {
  dinoTorso: THREE.BufferGeometry;
  dinoTail: THREE.BufferGeometry;
  wingMembrane: THREE.BufferGeometry;
  craggyRock: THREE.BufferGeometry;
  octa: THREE.BufferGeometry;
  torusRing: THREE.BufferGeometry;
  torusInner: THREE.BufferGeometry;
  sphere: THREE.BufferGeometry;
  sawBlade: THREE.BufferGeometry;
}

export const PART2_CREATURE_ROSTER: Part2CreatureConfig[] = [
  {
    id: 'raptor',
    unlockLevel: 1,
    nameAr: 'رابتور الشفق القرمزي',
    nameEn: 'Crimson Shadow Raptor',
    eraAr: 'الجزء الثاني · البداية',
    eraEn: 'Part 2 · Starter',
    abilityNameAr: 'اندفاع الدم',
    abilityNameEn: 'Crimson Dash',
    abilityDescAr: 'درع وتوربو 2.8ث + 3 شرارات خارقة',
    abilityDescEn: '2.8s Shield + Turbo + 3 piercing bolts',
    cooldownSec: 9,
    accentColor: '#EF4444',
    baseBody: '#B91C1C',
    baseBelly: '#FCA5A5',
    baseSpike: '#F97316',
  },
  {
    id: 'rhino',
    unlockLevel: 150,
    nameAr: 'وحيد القرن الفولاذي (150)',
    nameEn: 'Iron War Rhino (150)',
    eraAr: 'مقاتل الدروع',
    eraEn: 'Armored Juggernaut',
    abilityNameAr: 'صدمة القرن',
    abilityNameEn: 'Iron Horn Ram',
    abilityDescAr: 'درع 7ث + قذيفة قرمزية مدمرة للزعماء',
    abilityDescEn: '7s Shield + devastating crimson ram blast',
    cooldownSec: 11,
    accentColor: '#FB7185',
    baseBody: '#7F1D1D',
    baseBelly: '#E2E8F0',
    baseSpike: '#F43F5E',
  },
  {
    id: 'panther',
    unlockLevel: 300,
    nameAr: 'الفهد القرمزي السريع (300)',
    nameEn: 'Scarlet Cyber Panther (300)',
    eraAr: 'صياد الليل الأحمر',
    eraEn: 'Night Hunter',
    abilityNameAr: 'وميض الظل',
    abilityNameEn: 'Shadow Blitz',
    abilityDescAr: 'إبطاء الزمن 5ث + مخالب ليزرية مزدوجة',
    abilityDescEn: '5s Time Slow + twin crimson slashes',
    cooldownSec: 9,
    accentColor: '#F43F5E',
    baseBody: '#450A0A',
    baseBelly: '#F87171',
    baseSpike: '#FACC15',
  },
  {
    id: 'ankylosaur',
    unlockLevel: 450,
    nameAr: 'الأنكيلوصور المدرع (450)',
    nameEn: 'Molten Ankylosaur (450)',
    eraAr: 'قلعة الحمم',
    eraEn: 'Magma Bastion',
    abilityNameAr: 'مطرقة الزلزال',
    abilityNameEn: 'Clubquake Blast',
    abilityDescAr: 'شلل الزعيم 2.2ث + درع 5ث + قذيفة ثقيلة',
    abilityDescEn: 'Stuns Boss 2.2s + 5s Shield + heavy club shot',
    cooldownSec: 11,
    accentColor: '#FB923C',
    baseBody: '#991B1B',
    baseBelly: '#FED7AA',
    baseSpike: '#F59E0B',
  },
  {
    id: 'phoenix',
    unlockLevel: 600,
    nameAr: 'العنقاء القرمزية (600)',
    nameEn: 'Crimson War Phoenix (600)',
    eraAr: 'طائر اللهب الأبدي',
    eraEn: 'Eternal Flame',
    abilityNameAr: 'بعث العنقاء',
    abilityNameEn: 'Phoenix Rebirth',
    abilityDescAr: 'استعادة قلب + طيران 5ث + 5 ريشات نارية',
    abilityDescEn: '+1 Heart + 5s Glide + 5 inferno feathers',
    cooldownSec: 12,
    accentColor: '#FDE047',
    baseBody: '#DC2626',
    baseBelly: '#FEF08A',
    baseSpike: '#F97316',
  },
  {
    id: 'cerberus',
    unlockLevel: 800,
    nameAr: 'سيربيروس الجحيمي (800)',
    nameEn: 'Infernal Cerberus (800)',
    eraAr: 'حارس البوابة الحمراء',
    eraEn: 'Infernal Guardian',
    abilityNameAr: 'جحيم الرؤوس',
    abilityNameEn: 'Hellfire Volley',
    abilityDescAr: 'توربو خارق 5.5ث + 6 قذائف جحيمية',
    abilityDescEn: '5.5s Turbo Smash + 6 hellfire blasts',
    cooldownSec: 11,
    accentColor: '#EF4444',
    baseBody: '#2D070C',
    baseBelly: '#EF4444',
    baseSpike: '#FACC15',
  },
];

export function getPart2BiomeForLevel(level: number): Part2BiomeTheme {
  if (level <= 180) {
    return {
      nameAr: 'وادي الشفق القرمزي (الجزء 2)',
      nameEn: 'Crimson Twilight Canyon (Part 2)',
      skyTop: '#2B0409',
      skyBottom: '#7F1D1D',
      sunColor: '#F87171',
      mountainFar: '#450A0A',
      groundTop: '#EF4444',
      groundFill: '#160306',
      pitGlow: '#F97316',
      accent: '#FCA5A5',
      obstaclePrimary: '#DC2626',
      obstacleHighlight: '#FB7185',
    };
  }
  if (level <= 450) {
    return {
      nameAr: 'غابة الجمر المشتعلة (الجزء 2)',
      nameEn: 'Burning Ember Jungle (Part 2)',
      skyTop: '#1C0307',
      skyBottom: '#991B1B',
      sunColor: '#FB7185',
      mountainFar: '#3F0712',
      groundTop: '#F43F5E',
      groundFill: '#120205',
      pitGlow: '#FB923C',
      accent: '#FDBA74',
      obstaclePrimary: '#E11D48',
      obstacleHighlight: '#FDA4AF',
    };
  }
  if (level <= 750) {
    return {
      nameAr: 'مصنع الحديد المنصهر (الجزء 2)',
      nameEn: 'Molten Iron Foundry (Part 2)',
      skyTop: '#2A0804',
      skyBottom: '#9A3412',
      sunColor: '#FB923C',
      mountainFar: '#431407',
      groundTop: '#F97316',
      groundFill: '#140502',
      pitGlow: '#EF4444',
      accent: '#FDE047',
      obstaclePrimary: '#EF4444',
      obstacleHighlight: '#FED7AA',
    };
  }
  if (level <= 1050) {
    return {
      nameAr: 'مملكة البلورات الدموية (الجزء 2)',
      nameEn: 'Blood Crystal Kingdom (Part 2)',
      skyTop: '#1F0314',
      skyBottom: '#881337',
      sunColor: '#F43F5E',
      mountainFar: '#4C0519',
      groundTop: '#FB7185',
      groundFill: '#12020B',
      pitGlow: '#E11D48',
      accent: '#FECDD3',
      obstaclePrimary: '#F43F5E',
      obstacleHighlight: '#FACC15',
    };
  }
  if (level <= 1500) {
    return {
      nameAr: 'هاوية البراكين السحيقة (الجزء 2)',
      nameEn: 'Abyssal Inferno Chasm (Part 2)',
      skyTop: '#120205',
      skyBottom: '#7F1D1D',
      sunColor: '#FCA5A5',
      mountainFar: '#2B050B',
      groundTop: '#DC2626',
      groundFill: '#0B0103',
      pitGlow: '#FACC15',
      accent: '#F87171',
      obstaclePrimary: '#F97316',
      obstacleHighlight: '#FDE047',
    };
  }
  return {
    nameAr: 'عرش الإمبراطور القرمزي (الجزء 2)',
    nameEn: 'Crimson Sovereign Citadel (Part 2)',
    skyTop: '#230205',
    skyBottom: '#B91C1C',
    sunColor: '#FDE047',
    mountainFar: '#5C060E',
    groundTop: '#F43F5E',
    groundFill: '#140103',
    pitGlow: '#FB923C',
    accent: '#FEF08A',
    obstaclePrimary: '#EF4444',
    obstacleHighlight: '#FDE047',
  };
}

export function pickPart2BossMetadata(milestone: number): {
  archetype: Part2BossArchetype;
  ar: string;
  en: string;
  maxHp: number;
} {
  const tier = Math.max(1, Math.round(milestone / 100));
  const archetypes: { arch: Part2BossArchetype; ar: string; en: string }[] = [
    { arch: 'warlord', ar: 'أمير الحرب القرمزي', en: 'Crimson Warlord Mech' },
    { arch: 'hydra', ar: 'أفعى الهيدرا الحمراء', en: 'Scarlet Three-Head Hydra' },
    { arch: 'reaper', ar: 'حاصد المناجل القرمزي', en: 'Obsidian Scythe Reaper' },
    { arch: 'leviathan', ar: 'عملاق الياقوت الدموي', en: 'Blood-Crystal Leviathan' },
    { arch: 'overlord', ar: 'الإمبراطور القرمزي الأعظم', en: 'Crimson Overlord Sovereign' },
  ];
  const pick =
    milestone >= 2000
      ? {
          arch: 'overlord' as Part2BossArchetype,
          ar: 'سيد الجحيم القرمزي الأخير',
          en: 'Final Crimson Overlord',
        }
      : archetypes[(tier - 1) % archetypes.length];
  return {
    archetype: pick.arch,
    ar: `${pick.ar} (${milestone})`,
    en: `${pick.en} (Lv.${milestone})`,
    maxHp: 60 + (tier - 1) * 28,
  };
}

export function buildPart2HeroCreature(
  cid: Part2CreatureId,
  heroBodyRoot: THREE.Group,
  sharedGeos: Part2SharedGeos,
  mats: Part2Materials,
  isSoftwareGl: boolean,
): HeroJointHandles {
  const {
    dinoBodyMat,
    dinoBellyMat,
    dinoSpikeMat,
    dinoVisorMat,
    irisMat,
    pupilMat,
    ivoryMat,
    steelBrightMat,
    laserMat,
  } = mats;

  const toothGeo = new THREE.ConeGeometry(0.018, 0.068, 4);

  const makeBipedLeg = (zOffset: number, scale = 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(-0.04, 0.44 * scale, zOffset);
    const thigh = new THREE.Mesh(
      new THREE.SphereGeometry(0.145 * scale, 10, 8),
      dinoBodyMat,
    );
    thigh.scale.set(1.08, 1.4, 0.88);
    thigh.position.set(-0.02, -0.08 * scale, 0);
    thigh.rotation.z = 0.24;
    thigh.castShadow = !isSoftwareGl;
    const shin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.064 * scale, 0.05 * scale, 0.25 * scale, 8),
      dinoBodyMat,
    );
    shin.position.set(-0.04, -0.25 * scale, 0);
    shin.rotation.z = -0.32;
    const footPad = new THREE.Mesh(
      new THREE.BoxGeometry(0.17 * scale, 0.056 * scale, 0.15 * scale),
      dinoBodyMat,
    );
    footPad.position.set(0.05, -0.415 * scale, 0);
    pivot.add(thigh, shin, footPad);
    [-0.045, 0, 0.045].forEach((tz) => {
      const toeClaw = new THREE.Mesh(
        new THREE.ConeGeometry(0.022 * scale, 0.08 * scale, 4),
        ivoryMat,
      );
      toeClaw.rotation.z = -Math.PI * 0.5;
      toeClaw.position.set(0.16 * scale, -0.42 * scale, tz);
      pivot.add(toeClaw);
    });
    return pivot;
  };

  const makeQuadLeg = (
    x: number,
    y: number,
    z: number,
    radius = 0.095,
    height = 0.38,
    clawed = false,
  ) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, z);
    const upper = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 1.12, radius * 0.9, height * 0.58, 10),
      dinoBodyMat,
    );
    upper.position.y = -height * 0.28;
    upper.castShadow = !isSoftwareGl;
    const lower = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.86, radius * 0.98, height * 0.48, 10),
      dinoBodyMat,
    );
    lower.position.y = -height * 0.72;
    const foot = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 1.05, radius * 1.15, 0.07, 10),
      dinoBellyMat,
    );
    foot.position.set(0.02, -height + 0.03, 0);
    pivot.add(upper, lower, foot);
    if (clawed) {
      [-0.032, 0, 0.032].forEach((tz) => {
        const cl = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.055, 4), ivoryMat);
        cl.rotation.z = -Math.PI * 0.5;
        cl.position.set(radius + 0.02, -height + 0.03, tz);
        pivot.add(cl);
      });
    }
    return pivot;
  };

  if (cid === 'rhino') {
    // Iron War Rhino (Part 2 Lv.150)
    const torso = new THREE.Mesh(sharedGeos.dinoTorso, dinoBodyMat);
    torso.position.set(-0.02, 0.58, 0);
    torso.rotation.z = -1.5;
    torso.scale.set(1.2, 1.16, 1.18);
    torso.castShadow = !isSoftwareGl;
    const armorBack = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.14, 0.62),
      steelBrightMat,
    );
    armorBack.position.set(-0.02, 0.88, 0);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.33, 12, 10), dinoBellyMat);
    belly.position.set(0, 0.45, 0);
    belly.scale.set(1.36, 0.76, 0.94);

    const headGroup = new THREE.Group();
    headGroup.position.set(0.5, 0.66, 0);
    const skull = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.38), dinoBodyMat);
    const armorMask = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.42), steelBrightMat);
    armorMask.position.set(0.06, 0.05, 0);
    const mainHorn = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.44, 8), ivoryMat);
    mainHorn.rotation.z = -0.35;
    mainHorn.position.set(0.34, 0.16, 0);
    const secondHorn = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.24, 6), ivoryMat);
    secondHorn.rotation.z = -0.22;
    secondHorn.position.set(0.18, 0.22, 0);
    const jawPivot = new THREE.Group();
    jawPivot.position.set(0.1, -0.1, 0);
    const lowJaw = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.22), dinoBellyMat);
    lowJaw.position.set(0.12, -0.02, 0);
    jawPivot.add(lowJaw);
    [-0.19, 0.19].forEach((ez) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), irisMat);
      eye.position.set(0.14, 0.06, ez);
      headGroup.add(eye);
    });
    headGroup.add(skull, armorMask, mainHorn, secondHorn, jawPivot);

    const tailPivot = new THREE.Group();
    tailPivot.position.set(-0.48, 0.58, 0);
    const tailMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.32, 6), dinoBodyMat);
    tailMesh.rotation.z = 0.8;
    tailMesh.position.set(-0.12, -0.06, 0);
    tailPivot.add(tailMesh);

    const legFL = makeQuadLeg(0.28, 0.4, 0.24, 0.11, 0.39);
    const legFR = makeQuadLeg(0.28, 0.4, -0.24, 0.11, 0.39);
    const legBL = makeQuadLeg(-0.28, 0.4, 0.24, 0.115, 0.39);
    const legBR = makeQuadLeg(-0.28, 0.4, -0.24, 0.115, 0.39);

    heroBodyRoot.add(torso, armorBack, belly, headGroup, tailPivot, legFL, legFR, legBL, legBR);
    return { legFL, legFR, legBL, legBR, tailPivot, jawPivot };
  }

  if (cid === 'panther') {
    // Scarlet Cyber Panther (Part 2 Lv.300)
    const torso = new THREE.Mesh(sharedGeos.dinoTorso, dinoBodyMat);
    torso.position.set(0, 0.56, 0);
    torso.rotation.z = -1.52;
    torso.scale.set(0.88, 1.24, 0.82);
    torso.castShadow = !isSoftwareGl;
    const cyberSpine = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.06, 0.16), dinoVisorMat);
    cyberSpine.position.set(0, 0.74, 0);

    const headGroup = new THREE.Group();
    headGroup.position.set(0.5, 0.74, 0);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), dinoBodyMat);
    skull.scale.set(1.2, 0.88, 0.92);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.07, 0.32), dinoVisorMat);
    visor.position.set(0.14, 0.06, 0);
    const jawPivot = new THREE.Group();
    jawPivot.position.set(0.08, -0.08, 0);
    const lowJaw = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.18), dinoBellyMat);
    lowJaw.position.set(0.12, -0.02, 0);
    jawPivot.add(lowJaw);
    [-0.1, 0.1].forEach((ez) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.14, 4), dinoSpikeMat);
      ear.position.set(-0.04, 0.2, ez * 1.2);
      headGroup.add(ear);
    });
    headGroup.add(skull, visor, jawPivot);

    const tailPivot = new THREE.Group();
    tailPivot.position.set(-0.48, 0.58, 0);
    const tailWire = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.055, 0.66, 8), dinoBodyMat);
    tailWire.rotation.z = 1.28;
    tailWire.position.set(-0.28, 0.1, 0);
    const bladeTip = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), dinoVisorMat);
    bladeTip.scale.set(1.7, 0.35, 0.9);
    bladeTip.position.set(-0.62, 0.2, 0);
    tailPivot.add(tailWire, bladeTip);

    const legFL = makeQuadLeg(0.3, 0.42, 0.16, 0.07, 0.41, true);
    const legFR = makeQuadLeg(0.3, 0.42, -0.16, 0.07, 0.41, true);
    const legBL = makeQuadLeg(-0.3, 0.42, 0.16, 0.076, 0.41, true);
    const legBR = makeQuadLeg(-0.3, 0.42, -0.16, 0.076, 0.41, true);

    heroBodyRoot.add(torso, cyberSpine, headGroup, tailPivot, legFL, legFR, legBL, legBR);
    return { legFL, legFR, legBL, legBR, tailPivot, jawPivot };
  }

  if (cid === 'ankylosaur') {
    // Molten Ankylosaur Tank with Heavy Club Tail (Part 2 Lv.450)
    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10), dinoBodyMat);
    shell.position.set(-0.04, 0.58, 0);
    shell.scale.set(1.38, 0.72, 1.12);
    shell.castShadow = !isSoftwareGl;
    const belly = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.18, 0.68), dinoBellyMat);
    belly.position.set(-0.04, 0.36, 0);

    // Armored dorsal spikes across carapace
    [-0.3, -0.1, 0.1, 0.28].forEach((sx) => {
      [-0.24, 0, 0.24].forEach((sz) => {
        const sp = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.18, 4), dinoSpikeMat);
        sp.position.set(sx, 0.85 - Math.abs(sz) * 0.25, sz);
        heroBodyRoot.add(sp);
      });
    });

    const headGroup = new THREE.Group();
    headGroup.position.set(0.56, 0.52, 0);
    const skull = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.34), dinoBodyMat);
    const jawPivot = new THREE.Group();
    jawPivot.position.set(0.06, -0.08, 0);
    const lowJaw = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.06, 0.22), dinoBellyMat);
    lowJaw.position.set(0.1, -0.02, 0);
    jawPivot.add(lowJaw);
    [-0.17, 0.17].forEach((hz) => {
      const sideHorn = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.16, 4), ivoryMat);
      sideHorn.rotation.z = 0.6;
      sideHorn.rotation.x = hz > 0 ? 0.5 : -0.5;
      sideHorn.position.set(-0.1, 0.08, hz);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), irisMat);
      eye.position.set(0.12, 0.04, hz * 0.95);
      headGroup.add(sideHorn, eye);
    });
    headGroup.add(skull, jawPivot);

    // Iconic Heavy Spiked Club Tail!
    const tailPivot = new THREE.Group();
    tailPivot.position.set(-0.56, 0.48, 0);
    const tailShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.65, 8), dinoBodyMat);
    tailShaft.rotation.z = Math.PI * 0.48;
    tailShaft.position.set(-0.32, 0, 0);
    const club = new THREE.Mesh(new THREE.DodecahedronGeometry(0.2, 0), dinoSpikeMat);
    club.position.set(-0.68, 0.02, 0);
    tailPivot.add(tailShaft, club);

    const legFL = makeQuadLeg(0.28, 0.36, 0.28, 0.095, 0.35);
    const legFR = makeQuadLeg(0.28, 0.36, -0.28, 0.095, 0.35);
    const legBL = makeQuadLeg(-0.3, 0.36, 0.28, 0.1, 0.35);
    const legBR = makeQuadLeg(-0.3, 0.36, -0.28, 0.1, 0.35);

    heroBodyRoot.add(shell, belly, headGroup, tailPivot, legFL, legFR, legBL, legBR);
    return { legFL, legFR, legBL, legBR, tailPivot, jawPivot };
  }

  if (cid === 'phoenix') {
    // Crimson War Phoenix (Part 2 Lv.600)
    const torso = new THREE.Mesh(sharedGeos.dinoTorso, dinoBodyMat);
    torso.position.set(0, 0.72, 0);
    torso.rotation.z = -0.82;
    torso.scale.set(0.85, 0.96, 0.85);
    torso.castShadow = !isSoftwareGl;
    const chestFlame = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), dinoBellyMat);
    chestFlame.position.set(0.14, 0.72, 0);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.38, 8), dinoBodyMat);
    neck.position.set(0.24, 1.04, 0);
    neck.rotation.z = -0.25;
    const headGroup = new THREE.Group();
    headGroup.position.set(0.32, 1.24, 0);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), dinoBodyMat);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.26, 6), dinoSpikeMat);
    beak.rotation.z = -Math.PI * 0.52;
    beak.position.set(0.22, -0.02, 0);
    const crown1 = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.32, 5), dinoVisorMat);
    crown1.rotation.z = 0.7;
    crown1.position.set(-0.14, 0.18, 0);
    const crown2 = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.24, 5), dinoSpikeMat);
    crown2.rotation.z = 0.95;
    crown2.position.set(-0.18, 0.1, 0);
    [-0.12, 0.12].forEach((ez) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), irisMat);
      eye.position.set(0.1, 0.04, ez);
      headGroup.add(eye);
    });
    headGroup.add(head, beak, crown1, crown2);

    const wingL = new THREE.Group();
    wingL.position.set(0.02, 0.86, 0.16);
    const memL = new THREE.Mesh(sharedGeos.wingMembrane, dinoVisorMat);
    memL.rotation.y = -Math.PI * 0.5;
    memL.scale.set(1.35, 1.35, 1);
    memL.position.set(-0.12, 0.12, 0.52);
    const tipL = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.45, 5), dinoSpikeMat);
    tipL.rotation.x = Math.PI * 0.5;
    tipL.position.set(-0.14, 0.18, 0.85);
    wingL.add(memL, tipL);

    const wingR = new THREE.Group();
    wingR.position.set(0.02, 0.86, -0.16);
    const memR = new THREE.Mesh(sharedGeos.wingMembrane, dinoVisorMat);
    memR.rotation.y = Math.PI * 0.5;
    memR.scale.set(1.35, 1.35, 1);
    memR.position.set(-0.12, 0.12, -0.52);
    const tipR = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.45, 5), dinoSpikeMat);
    tipR.rotation.x = -Math.PI * 0.5;
    tipR.position.set(-0.14, 0.18, -0.85);
    wingR.add(memR, tipR);

    const tailPivot = new THREE.Group();
    tailPivot.position.set(-0.24, 0.58, 0);
    [-0.14, 0, 0.14].forEach((tz, idx) => {
      const feather = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.92 - Math.abs(idx - 1) * 0.18, 5), idx === 1 ? dinoSpikeMat : dinoVisorMat);
      feather.rotation.z = Math.PI * 0.45;
      feather.position.set(-0.46, 0.08 + Math.abs(idx - 1) * 0.06, tz);
      tailPivot.add(feather);
    });

    const legFL = makeBipedLeg(0.16, 0.95);
    const legFR = makeBipedLeg(-0.16, 0.95);

    heroBodyRoot.add(torso, chestFlame, neck, headGroup, wingL, wingR, tailPivot, legFL, legFR);
    return { legFL, legFR, wingL, wingR, tailPivot };
  }

  if (cid === 'cerberus') {
    // Infernal Three-Headed Cerberus (Part 2 Lv.800)
    const torso = new THREE.Mesh(sharedGeos.dinoTorso, dinoBodyMat);
    torso.position.set(0, 0.58, 0);
    torso.rotation.z = -1.52;
    torso.scale.set(1.06, 1.24, 1.02);
    torso.castShadow = !isSoftwareGl;
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.065, 8, 16), dinoSpikeMat);
    collar.rotation.y = Math.PI / 2;
    collar.position.set(0.36, 0.68, 0);

    const headGroup = new THREE.Group();
    headGroup.position.set(0.52, 0.78, 0);
    const jawPivot = new THREE.Group();
    jawPivot.position.set(0.08, -0.06, 0);
    [-0.18, 0, 0.18].forEach((hz, idx) => {
      const h = new THREE.Mesh(new THREE.SphereGeometry(idx === 1 ? 0.17 : 0.14, 10, 8), dinoBodyMat);
      h.position.set(idx === 1 ? 0.06 : -0.02, idx === 1 ? 0.06 : -0.02, hz);
      const snout = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.12), dinoBellyMat);
      snout.position.set(idx === 1 ? 0.22 : 0.14, idx === 1 ? 0.04 : -0.04, hz);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.038, 6, 6), laserMat);
      eye.position.set(idx === 1 ? 0.18 : 0.1, idx === 1 ? 0.1 : 0.02, hz + (hz >= 0 ? 0.06 : -0.06));
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.14, 4), dinoSpikeMat);
      ear.position.set(0, idx === 1 ? 0.22 : 0.12, hz);
      headGroup.add(h, snout, eye, ear);
    });
    headGroup.add(jawPivot);

    const tailPivot = new THREE.Group();
    tailPivot.position.set(-0.5, 0.6, 0);
    const tailSpike = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.7, 6), dinoSpikeMat);
    tailSpike.rotation.z = Math.PI * 0.42;
    tailSpike.position.set(-0.32, 0.14, 0);
    tailPivot.add(tailSpike);

    const legFL = makeQuadLeg(0.3, 0.42, 0.22, 0.088, 0.41, true);
    const legFR = makeQuadLeg(0.3, 0.42, -0.22, 0.088, 0.41, true);
    const legBL = makeQuadLeg(-0.3, 0.42, 0.22, 0.092, 0.41, true);
    const legBR = makeQuadLeg(-0.3, 0.42, -0.22, 0.092, 0.41, true);

    heroBodyRoot.add(torso, collar, headGroup, tailPivot, legFL, legFR, legBL, legBR);
    return { legFL, legFR, legBL, legBR, tailPivot, jawPivot };
  }

  // Default Part 2 Starter: Crimson Shadow Raptor
  const torso = new THREE.Mesh(sharedGeos.dinoTorso, dinoBodyMat);
  torso.position.set(-0.02, 0.66, 0);
  torso.rotation.z = -1.16;
  torso.scale.set(0.86, 1.05, 0.8);
  torso.castShadow = !isSoftwareGl;
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), dinoBellyMat);
  belly.position.set(0.06, 0.56, 0);
  belly.scale.set(0.82, 1.24, 0.72);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 0.42, 8), dinoBodyMat);
  neck.position.set(0.28, 0.94, 0);
  neck.rotation.z = -0.38;

  const headGroup = new THREE.Group();
  headGroup.position.set(0.42, 1.14, 0);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 10), dinoBodyMat);
  skull.scale.set(1.25, 0.86, 0.88);
  const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.15, 0.42, 8), dinoBodyMat);
  snout.rotation.z = -Math.PI / 2;
  snout.position.set(0.28, 0.01, 0);
  const featherCrest1 = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.34, 4), dinoSpikeMat);
  featherCrest1.rotation.z = 0.95;
  featherCrest1.position.set(-0.16, 0.18, 0);
  const featherCrest2 = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.26, 4), dinoVisorMat);
  featherCrest2.rotation.z = 1.15;
  featherCrest2.position.set(-0.22, 0.1, 0);

  const jawPivot = new THREE.Group();
  jawPivot.position.set(0.06, -0.08, 0);
  jawPivot.rotation.z = -0.16;
  const lowJaw = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.065, 0.16), dinoBellyMat);
  lowJaw.position.set(0.22, -0.02, 0);
  jawPivot.add(lowJaw);
  [0.2, 0.3].forEach((tx) => {
    [-0.065, 0.065].forEach((tz) => {
      const tooth = new THREE.Mesh(toothGeo, ivoryMat);
      tooth.rotation.z = Math.PI;
      tooth.position.set(tx, -0.06, tz);
      headGroup.add(tooth);
    });
  });
  [-0.14, 0.14].forEach((ez) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), irisMat);
    eye.position.set(0.14, 0.06, ez);
    const pupil = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.07, 0.025), pupilMat);
    pupil.position.set(0.16, 0.06, ez * 1.25);
    headGroup.add(eye, pupil);
  });
  headGroup.add(skull, snout, featherCrest1, featherCrest2, jawPivot);

  const tailPivot = new THREE.Group();
  tailPivot.position.set(-0.26, 0.56, 0);
  const tailMesh = new THREE.Mesh(sharedGeos.dinoTail, dinoBodyMat);
  tailMesh.rotation.z = Math.PI * 0.46;
  tailPivot.add(tailMesh);
  const tailFan = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), dinoSpikeMat);
  tailFan.scale.set(1.6, 0.3, 0.9);
  tailFan.position.set(-1.05, 0.16, 0);
  tailPivot.add(tailFan);

  const armL = new THREE.Group();
  armL.position.set(0.24, 0.66, 0.18);
  const forearmL = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.03, 0.24, 6), dinoBodyMat);
  forearmL.rotation.z = -0.5;
  forearmL.position.set(0.08, -0.08, 0);
  const clawL = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.12, 4), ivoryMat);
  clawL.rotation.z = -Math.PI * 0.6;
  clawL.position.set(0.18, -0.14, 0);
  armL.add(forearmL, clawL);
  const armR = armL.clone();
  armR.position.z = -0.18;

  const legFL = makeBipedLeg(0.18);
  const legFR = makeBipedLeg(-0.18);

  heroBodyRoot.add(torso, belly, neck, headGroup, tailPivot, armL, armR, legFL, legFR);
  return { legFL, legFR, armL, armR, tailPivot, jawPivot };
}

export function buildPart2BossRoot(
  archetype: Part2BossArchetype,
  bodyColor: string,
  mats: Part2Materials,
): THREE.Group {
  const { metalDarkMat, steelBrightMat, goldMat, laserMat, moltenCrustMat, fireCoreMat } = mats;
  const armorMat = new THREE.MeshStandardMaterial({
    color: bodyColor,
    roughness: 0.24,
    metalness: 0.68,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: '#FEF08A',
    emissive: '#EF4444',
    emissiveIntensity: 1.5,
    roughness: 0.15,
  });

  const root = new THREE.Group();
  root.name = 'bossRoot';

  if (archetype === 'hydra') {
    // Scarlet Three-Headed Dragon Hydra
    const body = new THREE.Mesh(new THREE.DodecahedronGeometry(1.0, 0), armorMat);
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), fireCoreMat);
    core.position.set(-0.68, 0, 0);
    root.add(body, core);
    [-0.65, 0, 0.65].forEach((hz, idx) => {
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 1.0, 8), armorMat);
      neck.rotation.z = Math.PI * 0.35;
      neck.position.set(-0.72, 0.35 + (idx === 1 ? 0.35 : 0), hz);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.44, 0.46), metalDarkMat);
      head.position.set(-1.18, 0.65 + (idx === 1 ? 0.35 : 0), hz);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), eyeMat);
      eye.position.set(-1.46, 0.72 + (idx === 1 ? 0.35 : 0), hz);
      root.add(neck, head, eye);
    });
  } else if (archetype === 'reaper') {
    // Obsidian Twin-Scythe Crimson Reaper
    const cloak = new THREE.Mesh(new THREE.ConeGeometry(0.95, 2.0, 8), metalDarkMat);
    const skullHelm = new THREE.Mesh(new THREE.OctahedronGeometry(0.56, 0), armorMat);
    skullHelm.position.y = 0.82;
    const eyeBar = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.18, 0.66), eyeMat);
    eyeBar.position.set(-0.4, 0.82, 0);
    const spinScythes = new THREE.Group();
    spinScythes.name = 'bossSpin';
    [-1.1, 1.1].forEach((sz) => {
      const blade = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.1, 6, 14, Math.PI), laserMat);
      blade.position.set(-0.3, 0, sz);
      spinScythes.add(blade);
    });
    root.add(cloak, skullHelm, eyeBar, spinScythes);
  } else if (archetype === 'leviathan') {
    // Blood-Crystal Fortress Golem
    const coreRock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.12, 0), moltenCrustMat);
    const rubyCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.56, 0), laserMat);
    rubyCore.position.set(-0.76, 0, 0);
    const orbit = new THREE.Group();
    orbit.name = 'bossSpin';
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3;
      const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), armorMat);
      shard.position.set(Math.cos(a) * 1.48, (k % 2 === 0 ? 0.25 : -0.25), Math.sin(a) * 1.48);
      orbit.add(shard);
    }
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.72), eyeMat);
    visor.position.set(-0.92, 0.35, 0);
    root.add(coreRock, rubyCore, orbit, visor);
  } else if (archetype === 'overlord') {
    // Crimson Overlord Sovereign
    const armorBody = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.98, 1.95, 8), armorMat);
    const pauldrons = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.65, 1.75), metalDarkMat);
    pauldrons.position.y = 0.55;
    const crownRing = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.11, 10, 24), goldMat);
    crownRing.name = 'bossSpin';
    crownRing.position.y = 1.25;
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.2, 0.76), eyeMat);
    visor.position.set(-0.48, 0.95, 0);
    const wingGrp = new THREE.Group();
    wingGrp.name = 'bossWings';
    [-1.15, 1.15].forEach((wz) => {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.12, 1.95), laserMat);
      wing.position.set(0.2, 0.45, wz);
      wingGrp.add(wing);
    });
    root.add(armorBody, pauldrons, crownRing, visor, wingGrp);
  } else {
    // Crimson Warlord Mech (Tier 1 & multiples)
    const hull = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.58, 1.24), armorMat);
    const reactor = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), fireCoreMat);
    reactor.position.set(-0.68, 0.08, 0);
    const helm = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.66, 0.88), metalDarkMat);
    helm.position.set(-0.2, 1.05, 0);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.18, 0.76), eyeMat);
    visor.position.set(-0.56, 1.08, 0);
    const barrelL = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 1.05, 8), steelBrightMat);
    barrelL.rotation.z = Math.PI / 2;
    barrelL.position.set(-0.6, 0.52, 0.82);
    const barrelR = barrelL.clone();
    barrelR.position.z = -0.82;
    [-0.32, 0.32].forEach((hz) => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.58, 4), goldMat);
      horn.position.set(-0.2, 1.55, hz);
      root.add(horn);
    });
    root.add(hull, reactor, helm, visor, barrelL, barrelR);
  }

  return root;
}

export function buildPart2ObstacleGroup(
  kind: Part2ObstacleKind,
  wW: number,
  wH: number,
  mats: Part2Materials,
  sharedGeos: Part2SharedGeos,
  isSoftwareGl: boolean,
): THREE.Group {
  const g = new THREE.Group();
  const {
    metalDarkMat,
    steelBrightMat,
    redHazardMat,
    laserMat,
    goldMat,
    moltenCrustMat,
    fireCoreMat,
    magmaRockMat,
    plasmaShellMat,
    plasmaArcMat,
    safeSlideZoneMat,
  } = mats;

  if (kind === 'blood-monolith') {
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(wW * 0.56, wW * 0.78, 0.22, 8),
      magmaRockMat,
    );
    base.position.y = 0.11;
    const obelisk = new THREE.Mesh(
      new THREE.BoxGeometry(wW * 0.75, wH, 0.68),
      metalDarkMat,
    );
    obelisk.position.y = wH * 0.5 + 0.1;
    obelisk.castShadow = !isSoftwareGl;
    const rubyCore = new THREE.Mesh(sharedGeos.octa, laserMat);
    rubyCore.position.set(0, wH * 0.72, 0.36);
    rubyCore.name = 'spin';
    const spikeTop = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.45, 4), redHazardMat);
    spikeTop.position.y = wH + 0.28;
    g.add(base, obelisk, rubyCore, spikeTop);
  } else if (kind === 'inferno-pendulum') {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(wW + 0.16, 0.22, 1.38), metalDarkMat);
    beam.position.y = 2.35;
    const collar = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.24, 0.54), redHazardMat);
    collar.position.y = 2.22;
    const pivot = new THREE.Group();
    pivot.name = 'swingPivot';
    pivot.position.y = 2.22;
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 1.84, 8), steelBrightMat);
    arm.position.y = -0.92;
    const twinCrescent = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.08, 6, 16, Math.PI), moltenCrustMat);
    twinCrescent.rotation.z = Math.PI;
    twinCrescent.position.y = -1.68;
    const edgeGlow = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.12, 0.16), laserMat);
    edgeGlow.position.y = -1.72;
    pivot.add(arm, twinCrescent, edgeGlow);
    const safeFloor = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.3), safeSlideZoneMat);
    safeFloor.name = 'floorShadow';
    safeFloor.rotation.x = -Math.PI / 2;
    g.add(beam, collar, pivot, safeFloor);
  } else if (kind === 'crimson-mortar') {
    const roller = new THREE.Group();
    roller.name = 'roll';
    roller.position.y = wH * 0.5;
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.94, 14), redHazardMat);
    drum.rotation.x = Math.PI / 2;
    drum.castShadow = !isSoftwareGl;
    const magmaCore = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 1.04, 10), fireCoreMat);
    magmaCore.rotation.x = Math.PI / 2;
    roller.add(drum, magmaCore);
    for (let k = 0; k < 8; k++) {
      const ang = (k * Math.PI * 2) / 8;
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.28, 4), laserMat);
      blade.position.set(Math.cos(ang) * 0.42, Math.sin(ang) * 0.42, (k % 2 === 0 ? 0.2 : -0.2));
      blade.rotation.z = ang - Math.PI / 2;
      roller.add(blade);
    }
    g.add(roller);
  } else {
    // blood-vortex
    const cy = wH * 0.5;
    const heart = new THREE.Mesh(sharedGeos.octa, laserMat);
    heart.scale.setScalar(1.45);
    heart.position.y = cy;
    heart.name = 'spin';
    const outer = new THREE.Mesh(sharedGeos.torusRing, plasmaShellMat);
    outer.scale.setScalar(1.72);
    outer.position.y = cy;
    outer.name = 'spinZ';
    const inner = new THREE.Mesh(sharedGeos.torusInner, goldMat);
    inner.scale.setScalar(1.45);
    inner.rotation.x = Math.PI / 2;
    inner.position.y = cy;
    inner.name = 'spin';
    const emberRing = new THREE.Mesh(sharedGeos.torusRing, plasmaArcMat);
    emberRing.scale.setScalar(1.1);
    emberRing.position.y = cy;
    g.add(heart, outer, inner, emberRing);
  }

  return g;
}
