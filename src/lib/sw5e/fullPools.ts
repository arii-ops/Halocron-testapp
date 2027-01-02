import {
  SW5E_ARMOR,
  SW5E_BACKGROUNDS,
  SW5E_POWERS,
  SW5E_SPECIES,
  SW5E_WEAPONS,
  type Sw5eArmorDetail,
  type Sw5eBackgroundDetail,
  type Sw5ePowerDetail,
  type Sw5eSpeciesDetail,
  type Sw5eWeaponDetail,
} from './phbData';
import { SCUM_STAT_BLOCKS, type ScumStatBlock } from './scumData';
import {
  SHIP_MODIFICATIONS,
  SHIP_SIZE_RULES,
  STARSHIP_WEAPONS,
  type ShipSizeRule,
  type StarshipModification,
  type StarshipWeaponMount,
} from './starshipsData';
import {
  CYBERNETIC_AUGMENTATIONS,
  DOWNTIME_ACTIVITIES,
  ENHANCED_MODS,
  ENHANCED_RARITIES,
  type CyberneticItem,
  type DowntimeActivity,
  type EnhancedModification,
  type EnhancedRarity,
} from './wretchedData';
import {
  BOOK_PHB_ARMOR,
  BOOK_PHB_BACKGROUNDS,
  BOOK_PHB_POWERS,
  BOOK_PHB_SPECIES,
  BOOK_PHB_WEAPONS,
  BOOK_SNV_CREATURES,
  BOOK_SOTG_EXTRAS,
  BOOK_SOTG_MODS,
  BOOK_SOTG_WEAPONS,
  BOOK_WH_ENHANCED_ITEMS,
  BOOK_WH_EXTRAS,
} from './books';

function normKey(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '').trim();
}

function mergeByKey<T>(primary: readonly T[], extras: readonly T[], getKey: (item: T) => string): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const item of primary) {
    const k = normKey(getKey(item));
    if (!k || seen.has(k)) continue;
    seen.add(k);
    out.push(item);
  }
  for (const item of extras) {
    const k = normKey(getKey(item));
    if (!k || seen.has(k)) continue;
    seen.add(k);
    out.push(item);
  }
  return out;
}

const RARITY_COST_EST: Record<EnhancedRarity, number> = {
  Standard: 450,
  Premium: 1600,
  Prototype: 5200,
  Advanced: 16500,
  Legendary: 55000,
  Artifact: 140000,
};

function rarityInstallTime(rarity: EnhancedRarity): string {
  return ENHANCED_RARITIES.find((r) => r.rarity === rarity)?.installTime ?? '1 day';
}

function mapModSlot(rawSlot: string): EnhancedModification['slot'] {
  const s = rawSlot.toLowerCase();
  if (s.includes('blaster')) return 'Blaster';
  if (s.includes('lightweapon')) return 'Lightweapon';
  if (s.includes('vibroweapon')) return 'Vibroweapon';
  if (s.includes('armor')) return 'Armor';
  return 'Universal Augment';
}

export interface FullShipSizeRule extends Omit<ShipSizeRule, 'size'> {
  size: 'Tiny' | 'Small' | 'Medium' | 'Large' | 'Huge' | 'Gargantuan';
}

// 1. Species (62 unique, sorted alphabetically for clean dropdowns)
export const ALL_SPECIES: Sw5eSpeciesDetail[] = mergeByKey(
  BOOK_PHB_SPECIES,
  SW5E_SPECIES,
  (s) => s.name
).sort((a, b) => a.name.localeCompare(b.name));

// 2. Backgrounds (32 unique, retaining roleplay prompts when available)
const bgRoleplayMap = new Map(SW5E_BACKGROUNDS.map((b) => [normKey(b.name), b]));
export const ALL_BACKGROUNDS: Sw5eBackgroundDetail[] = mergeByKey(
  BOOK_PHB_BACKGROUNDS.map((b) => {
    const ex = bgRoleplayMap.get(normKey(b.name));
    return {
      name: b.name,
      skills: b.skills,
      toolsOrLanguages: b.toolsOrLanguages,
      feature: b.feature,
      trait: ex?.trait ?? '',
      ideal: ex?.ideal ?? '',
      flaw: ex?.flaw ?? '',
    };
  }),
  SW5E_BACKGROUNDS,
  (b) => b.name
);

// 3. Force & Tech Powers (442 unique)
export const ALL_POWERS: Sw5ePowerDetail[] = mergeByKey(
  BOOK_PHB_POWERS,
  SW5E_POWERS,
  (p) => `${p.tradition}:${p.name}`
);

// 4. Weapons & Armor (PHB + Wretched Hives + extras)
export const ALL_WEAPONS: Sw5eWeaponDetail[] = mergeByKey(
  [...BOOK_PHB_WEAPONS, ...BOOK_WH_EXTRAS.weapons],
  SW5E_WEAPONS,
  (w) => w.name
);

export const ALL_ARMOR: Sw5eArmorDetail[] = mergeByKey(
  [...BOOK_PHB_ARMOR, ...BOOK_WH_EXTRAS.armor],
  SW5E_ARMOR,
  (a) => a.name
);

// 5. Creatures (280 SnV + extra Scum & Villainy stat blocks = 333 unique)
export const ALL_CREATURES: ScumStatBlock[] = mergeByKey(
  BOOK_SNV_CREATURES,
  SCUM_STAT_BLOCKS,
  (m) => m.name
);

// 6. Starships: Tiny–Huge + Gargantuan, 111+ mods, 60+ ship weapons, hyperdrives, reactors, ordnance, deployments
export const ALL_SHIP_SIZES: FullShipSizeRule[] = [
  ...SHIP_SIZE_RULES,
  {
    ...BOOK_SOTG_EXTRAS.gargantuanClass,
    size: 'Gargantuan',
  },
];

export const ALL_SHIP_MODS: StarshipModification[] = mergeByKey(
  BOOK_SOTG_MODS,
  SHIP_MODIFICATIONS,
  (m) => m.name
);

export const ALL_SHIP_WEAPONS: StarshipWeaponMount[] = mergeByKey(
  BOOK_SOTG_WEAPONS,
  STARSHIP_WEAPONS,
  (w) => w.name
);

export const ALL_HYPERDRIVES = BOOK_SOTG_EXTRAS.hyperdrives;
export const ALL_REACTORS_COUPLINGS = BOOK_SOTG_EXTRAS.reactorsAndCouplings;
export const ALL_ORDNANCE_AMMO = BOOK_SOTG_EXTRAS.ordnanceAmmo;
export const ALL_DEPLOYMENT_ABILITIES = BOOK_SOTG_EXTRAS.deploymentAbilities;

// 7. Wretched Hives Enhanced Items: Mods (957+), Cybernetics (46+), Consumables, Gear, Substances
const bookMods: EnhancedModification[] = BOOK_WH_ENHANCED_ITEMS.filter((i) => i.kind === 'Modification').map(
  (i) => ({
    name: i.name,
    slot: mapModSlot(i.slot),
    rarity: i.rarity,
    effect: i.effect,
  })
);
export const ALL_ENHANCED_MODS: EnhancedModification[] = mergeByKey(
  bookMods,
  ENHANCED_MODS,
  (m) => m.name
);

const bookCybernetics: CyberneticItem[] = BOOK_WH_ENHANCED_ITEMS.filter((i) => i.kind === 'Cybernetic').map(
  (i) => ({
    name: i.name,
    slot: i.slot.toLowerCase().includes('replacement') ? 'Limb' : 'Neural',
    rarity: i.rarity,
    cost: RARITY_COST_EST[i.rarity] ?? 1500,
    installTime: rarityInstallTime(i.rarity),
    effect: i.effect,
  })
);
export const ALL_CYBERNETICS: CyberneticItem[] = mergeByKey(
  bookCybernetics,
  CYBERNETIC_AUGMENTATIONS,
  (c) => c.name
);

export const ALL_WH_CONSUMABLES = BOOK_WH_ENHANCED_ITEMS.filter((i) => i.kind === 'Consumable');
export const ALL_WH_SUBSTANCES = BOOK_WH_EXTRAS.substances;
export const ALL_WH_ENHANCED_GEAR = BOOK_WH_ENHANCED_ITEMS.filter((i) => i.kind === 'Enhanced Gear');

// 8. Downtime Activities (10 detailed + 5 standalone WH Ch. 2 activities = 15)
const extraDowntime: DowntimeActivity[] = BOOK_WH_EXTRAS.downtimeActivities.map((d) => ({
  name: `${d.name} (WH Full Rule)`,
  timeRequired: d.timeRequired,
  creditCost: d.creditCost,
  primaryCheck: d.primaryCheck,
  outcomes: [
    { dc: 'Rule Summary', result: d.summary },
    { dc: 'DC 15 (Ref)', result: 'Resolve per the Wretched Hives Ch. 2 table for this activity.' },
  ],
  complications: [
    'A local rival or syndicate contact notices your activity and demands a favor or cut.',
    'An unexpected delay extends downtime by 1d4 days or raises expenses by 25%.',
  ],
}));

export const ALL_DOWNTIME_ACTIVITIES: DowntimeActivity[] = mergeByKey(
  DOWNTIME_ACTIVITIES,
  extraDowntime,
  (d) => d.name
);

// Helper: Match UI encounter environment labels cleanly against both legacy and book SnV tags
const ENV_ALIASES: Record<string, string[]> = {
  Spaceport: ['Spaceport', 'Urban / Garrison', 'Space / Station'],
  Underlevel: ['Underlevel', 'Urban / Garrison', 'Dark Side Ruins'],
  Cantina: ['Cantina', 'Urban / Garrison'],
  Wasteland: ['Wasteland', 'Desert', 'Outer Rim'],
  Ship: ['Ship', 'Space / Station', 'Urban / Garrison'],
  Base: ['Base', 'Urban / Garrison'],
  Desert: ['Desert', 'Wasteland'],
  Arctic: ['Arctic'],
  'Forest / Jungle': ['Forest / Jungle'],
  'Aquatic / Swamp': ['Aquatic / Swamp'],
  'Dark Side Ruins': ['Dark Side Ruins'],
  'Space / Station': ['Space / Station'],
};

export function creatureMatchesEnv(creature: ScumStatBlock, env: string): boolean {
  const targets = ENV_ALIASES[env] ?? [env];
  return creature.environments.some((ce) => targets.includes(ce));
}
