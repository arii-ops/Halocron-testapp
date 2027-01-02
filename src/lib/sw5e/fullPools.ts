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

// 5. Creatures (280 SnV + extra Scum & Villainy stat blocks, deduplicated & cleaned of PDF artifacts)
const BAD_CREATURE_NAMES = new Set([
  'pdfpage57trooper',
  'itointerrogunit',
  'ig227hailfireclassdroid',
  'fcondordragon',
]);

export const ALL_CREATURES: ScumStatBlock[] = mergeByKey(
  BOOK_SNV_CREATURES,
  SCUM_STAT_BLOCKS,
  (m) => m.name
).filter((c) => !BAD_CREATURE_NAMES.has(normKey(c.name)));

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

// Helper: Lore-accurate creature-to-environment matching (fixes noisy PDF-extracted tags)
function isTrooperOrGarrison(c: ScumStatBlock): boolean {
  const n = c.name.toLowerCase();
  if (c.role === 'Trooper') return true;
  return /\b(trooper|officer|captain|sergeant|soldier|scout|sniper|isb|security|navy|pilot|grand admiral|combat engineer|field medic|explosives specialist|squad of troopers|riot|purge|death trooper|shore trooper|flame trooper|jetpack|heavy trooper|demolitions|mounted trooper|headhunter trooper)\b/.test(
    n
  );
}

function isScumOrSyndicate(c: ScumStatBlock): boolean {
  const n = c.name.toLowerCase();
  const ct = c.creatureType.toLowerCase();
  return (
    /\b(thug|smuggler|pirate|bounty|merc|assassin|spy|enforcer|gamorrean|trandoshan|aqualish|mistryl|gladiator|cantina brawl|mob|kolkpravis|jawa|tusken|berserker|bandit|gang|cartel|syndicate|raider|slicer|gunslinger|bodyguard)\b/.test(
      n
    ) ||
    ct.includes('gamorrean') ||
    ct.includes('trandoshan') ||
    ct.includes('aqualish') ||
    ct.includes('kaleesh')
  );
}

function isShipboardDroid(c: ScumStatBlock): boolean {
  const n = c.name.toLowerCase();
  const ct = c.creatureType.toLowerCase();
  if (!ct.includes('droid') && !n.includes('turret') && !n.includes('droid')) return false;
  if (c.size === 'Huge' || c.size === 'Gargantuan') return false;
  if (/\b(tank|walker|hailfire|spider droid|at-|aat|bomber|vulture|junk behemoth|hyena)\b/.test(n)) {
    return false;
  }
  return true;
}

function isGenuineForceUser(c: ScumStatBlock): boolean {
  const n = c.name.toLowerCase();
  const ct = c.creatureType.toLowerCase();
  if (ct.includes('droid') || ct.includes('construct') || ct.includes('swarm') || ct.includes('beast')) {
    return false;
  }
  if (/\b(field medic|explosives specialist|combat engineer|uprising|riots)\b/.test(n)) return false;
  return /\b(jedi|sith|inquisitor|acolyte|apprentice|padawan|dark aspirant|dark lord|dark side|force|nightsister|juggernaut|sage|seer|avatar of abeloth|manifestation of abeloth|purge trooper)\b/.test(
    n
  );
}

function isOutdoorVehicle(c: ScumStatBlock): boolean {
  const n = c.name.toLowerCase();
  return /\b(at-at|at-te|at-st|at-rt|aat|armored assault tank|occupier tank|hailfire|hyena|vulture|speeder bike|dsd1|dwarf spider)\b/.test(
    n
  );
}

export function creatureMatchesEnv(creature: ScumStatBlock, env: string): boolean {
  const n = creature.name.toLowerCase();
  const ct = creature.creatureType.toLowerCase();
  const sz = creature.size;
  const isHumanLike = ct.includes('humanoid') || ct === 'human';
  const isBeast = ct === 'beast' || (ct.includes('swarm') && ct.includes('beast'));
  const isHugePlus = sz === 'Huge' || sz === 'Gargantuan';

  switch (env) {
    case 'Ship': {
      // Strictly shipboard-plausible combatants: crew, troopers, boarders, droids, turrets, small stowaways
      if (isHugePlus) return false;
      if (isOutdoorVehicle(creature)) return false;
      if (/\b(mounted trooper|shore trooper|tusken|jawa|fambaa|ewok|bantha|dewback|gorax|wookiee|kolkpravis|sand|jungle|snow|swamp)\b/.test(n)) {
        return false;
      }
      if (isShipboardDroid(creature)) return true;
      if (isTrooperOrGarrison(creature) || isScumOrSyndicate(creature) || isGenuineForceUser(creature)) {
        return true;
      }
      // Classic starship pests & boarding horrors only (no random wildlife)
      return /\b(mynock|gizka|brain worm|energy spider|dianoga|rathtar|starweird|orbalisk|fexian skullborer|porg|monkey-lizard)\b/.test(
        n
      );
    }

    case 'Spaceport': {
      if (/\b(at-at|at-te|krayt|sarlacc|rancor|sando|opee|exogorth|swamp slug|dragonsnake|avatar of abeloth|dark lord spirit)\b/.test(n)) {
        return false;
      }
      if (isHugePlus && !/\b(mob|cantina brawl|riot|squad of troopers)\b/.test(n)) return false;
      if (isTrooperOrGarrison(creature) || isScumOrSyndicate(creature) || isShipboardDroid(creature)) {
        return true;
      }
      if (isHumanLike && !/\b(b'omarr|dark lord)\b/.test(n)) return true;
      return /\b(mynock|sketto|gizka|monkey-lizard|scurrier|nuna|jakrab|porg|massiff|anooba|womp rat)\b/.test(n);
    }

    case 'Cantina': {
      if (isHugePlus && !/\b(cantina brawl|mob)\b/.test(n)) return false;
      if (isOutdoorVehicle(creature) || isBeast) {
        return /\b(monkey-lizard|gizka|porg|massiff|nuna)\b/.test(n);
      }
      if (isScumOrSyndicate(creature)) return true;
      if (/\b(trooper|security|officer|scout|spy|assassin|bounty|smuggler|thug|enforcer|protocol|3po|0-0-0|lom|astromech|gonk|b1|b2|ig-86|ig-88|hk-47|cantina brawl|mob|acolyte|apprentice|padawan)\b/.test(
        n
      )) {
        return true;
      }
      return false;
    }

    case 'Base': {
      // Garrison Base: military personnel, droids, turrets, occasional AT-ST/AT-RT/Occupier Tank/Speeder
      if (isTrooperOrGarrison(creature) || isShipboardDroid(creature) || isGenuineForceUser(creature)) {
        return true;
      }
      if (/\b(at-st|at-rt|occupier tank|74-z speeder|auto-turret|hidden turret|viper probe|destroyer droid|dsd1|hailfire|aat|armored assault tank)\b/.test(n)) {
        return true;
      }
      return /\b(assassin|spy|bounty|gamorrean guard|sniper|saboteur|droid)\b/.test(n);
    }

    case 'Underlevel': {
      if (isOutdoorVehicle(creature)) return false;
      if (/\b(bantha|dewback|krayt|tauntaun|wampa|sarlacc|opee|sando|exogorth|fambaa|ronto|eopie|tusken|jawa|shore trooper)\b/.test(n)) {
        return false;
      }
      if (isScumOrSyndicate(creature) || isShipboardDroid(creature)) return true;
      if (isTrooperOrGarrison(creature) && !/\b(shore|mounted)\b/.test(n)) return true;
      if (isGenuineForceUser(creature)) return true;
      return /\b(dianoga|energy spider|mynock|hive rat|womp rat|rakghoul|gundark|sketto|gizka|swamp slug|flesh raider|porg|monkey-lizard)\b/.test(n);
    }

    case 'Desert': {
      if (/\b(snow|arctic|tauntaun|wampa|swamp|aquatic|opee|sando|ghest|dragonsnake|dianoga|shore trooper|forest nexu|wookiee|ewok|aiwha)\b/.test(n)) {
        return false;
      }
      return /\b(tusken|jawa|bantha|dewback|krayt|womp rat|anooba|massiff|sarlacc|ronto|eopie|condor dragon|scrange|sketto|rock wart|worrt|scurrier|clodhopper|jakrab|mynock|trooper|scout|speeder bike|at-st|at-rt|aat|b1|b2|probe|ig-|hk-|thug|pirate|smuggler|bounty|raider|merc|rancor|flesh raider|gutkurr|wraid|k'lor'slug|knobby|jundland)\b/.test(
        n
      );
    }

    case 'Arctic': {
      if (/\b(desert|tusken|jawa|bantha|dewback|krayt|sarlacc|swamp|shore trooper|forest|jungle|acklay|rancor|nexu|fambaa|gungan|opee|sando|dragonsnake)\b/.test(n)) {
        return false;
      }
      return /\b(snow|wampa|tauntaun|vulptex|cliff wampa|boar-wolf|aryx|narglatch|trooper|isb|officer|captain|sergeant|scout|heavy|death|probe|viper|at-at|at-st|at-te|speeder bike|destroyer|b1|b2|bx|tactical|assassin|inquisitor|hunter|bounty|sniper|combat engineer|field medic|hoth)\b/.test(
        n
      );
    }

    case 'Forest / Jungle': {
      if (/\b(snow|arctic|tauntaun|krayt|sarlacc|tusken|jawa|dewback|bantha|opee|sando|navy|starweird)\b/.test(n)) {
        return false;
      }
      return /\b(acklay|nexu|katarn|lylek|gundark|rancor|bogwing|vornskr|fambaa|kaadu|shaak|nerf|veermok|wyyyschokk|ysalamir|woodoo|whisper bird|twirrl|tusk cat|varactyl|fathier|hssiss|reek|shyrack|sketto|monkey-lizard|wookiee|ewok|trandoshan|kolkpravis|scout|trooper|at-rt|speeder bike|at-st|b1|b2|bx|probe|auto-turret|pirate|bounty|assassin|flesh raider|plant|shrub|tree|vines|awakened|bor gullet)\b/.test(
        n
      );
    }

    case 'Aquatic / Swamp': {
      if (/\b(snow|arctic|tauntaun|tusken|jawa|dewback|bantha|krayt|sarlacc|at-at|at-te)\b/.test(n)) {
        return false;
      }
      return /\b(dianoga|dragonsnake|ghest|swamp|bogwing|mucous|sando|opee|aiwha|fambaa|kaadu|bor gullet|gigant|worrt|sketto|pelko|k'lor'slug|zalaaca|stintaril|rock wart|shore trooper|scout|trooper|pirate|smuggler|bounty|trandoshan|gamorrean|b1|b2|probe|awakened|vines|plant|rancor)\b/.test(
        n
      );
    }

    case 'Dark Side Ruins': {
      if (isGenuineForceUser(creature)) return true;
      return /\b(hssiss|terentatek|tuk'ata|voxyn|maalraas|rakghoul|orbalisk|shyrack|starweird|sith|dark|inquisitor|purge|battle hydra|war wyrm|flesh raider|fyrnock|gundark|knobby|dianoga|undead|spirit|abeloth|b'omarr|probe|assassin|hk-47|ig-88|bt-1|magnaguard|bx)\b/.test(
        n
      ) || ct.includes('undead') || ct.includes('aberration');
    }

    case 'Wasteland': {
      if (/\b(snow|arctic|tauntaun|opee|sando|aiwha|shore trooper|grand admiral)\b/.test(n)) {
        return false;
      }
      return /\b(junk|tusken|jawa|raider|pirate|thug|bounty|merc|scav|trandoshan|gamorrean|kolkpravis|gundark|rancor|massiff|anooba|womp rat|scrange|gutkurr|wraid|sketto|mynock|shyrack|k'lor'slug|condor dragon|reek|acklay|flesh raider|rakghoul|b1|b2|bx|probe|auto-turret|trooper|scout|speeder bike|at-st|occupier)\b/.test(
        n
      );
    }

    default:
      return creature.environments.includes(env);
  }
}

export { isTrooperOrGarrison, isScumOrSyndicate, isGenuineForceUser, isOutdoorVehicle };
