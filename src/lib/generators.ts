import {
  APPEARANCES,
  CANTINA_DRINKS,
  CANTINA_ENTERTAINMENT,
  CANTINA_NOUNS,
  CANTINA_PREFIXES,
  CANTINA_RUMORS,
  CANTINA_VIBES,
  ENCOUNTER_OBJECTIVES,
  FIRST_NAMES,
  GALACTIC_REGIONS,
  GOVERNMENTS,
  JOB_HOOKS,
  LAST_NAMES,
  LOOT_CONSUMABLES,
  LOOT_CONTAINERS,
  LOOT_RELICS,
  MANNERISMS,
  MOTIVATIONS,
  PLANET_BIOMES,
  PLANET_COMPLICATIONS,
  PLANET_EXPORTS,
  PLANET_SYLLABLES_A,
  PLANET_SYLLABLES_B,
  SECRETS,
  TERRAIN_TWISTS,
} from './sw5eData';
import { SW5E_CLASSES } from './sw5e/phbData';
import {
  ALL_ARMOR,
  ALL_BACKGROUNDS,
  ALL_CREATURES,
  ALL_CYBERNETICS,
  ALL_DOWNTIME_ACTIVITIES,
  ALL_ENHANCED_MODS,
  ALL_HYPERDRIVES,
  ALL_ORDNANCE_AMMO,
  ALL_POWERS,
  ALL_REACTORS_COUPLINGS,
  ALL_SHIP_MODS,
  ALL_SHIP_SIZES,
  ALL_SHIP_WEAPONS,
  ALL_SPECIES,
  ALL_WEAPONS,
  ALL_WH_CONSUMABLES,
  ALL_WH_ENHANCED_GEAR,
  ALL_WH_SUBSTANCES,
  creatureMatchesEnv,
  isGenuineForceUser,
  isScumOrSyndicate,
  isTrooperOrGarrison,
} from './sw5e/fullPools';
import { SHIELD_PROFILES, SHIP_DEPLOYMENTS, SHIP_NOUNS, SHIP_PREFIXES, SHIP_QUIRKS } from './sw5e/starshipsData';
import { ARMOR_MATERIALS, ENHANCED_RARITIES, type EnhancedRarity } from './sw5e/wretchedData';
import {
  PARLEY_OR_ESCAPE_OPTIONS,
  QUICK_LOOT_DROPS,
  READ_ALOUD_OPENERS,
  ROUND_ESCALATIONS,
  SPACE_TRAVEL_EVENTS,
  SURFACE_TRAVEL_EVENTS,
} from './sw5e/travelEventsData';
import {
  FACTION_SHIP_FLAVOR,
  LOOT_LOCK_CHECKS,
  LOOT_ORIGINS,
  NPC_PRESETS,
  PLANET_ARRIVAL_OPENERS,
  UNIFIED_FACTIONS,
} from './sw5e/playabilityData';
import {
  getSectorMetaPreview,
  PLANET_HYPERLANE_CLASSES,
  PLANET_POP_TIERS,
  PLANET_SECURITY_LEVELS,
  PLANET_STARPORT_CLASSES,
  resolveBiomePaletteKey,
} from './sw5e/sectorMapData';
import {
  findLoreWorldByNameAndGrid,
  isLoreWorldName,
} from './sw5e/galaxyAtlasData';
import {
  CLAN_SIGNATURES,
  MANDO_ARMOR_MODULES,
  MANDO_CLAN_NAMES,
  MANDO_COLOR_SCHEMES,
  MANDO_HOMEWORLDS,
  MANDO_HOOKS,
  MANDO_MOTTOS,
  MANDO_POSTURES,
  MANDO_SIGNETS,
  MANDO_STRONGHOLDS,
  MANDO_WEAPONS,
  RELIC_ARTIFACTS,
  RELIC_CONTAINERS,
  RELIC_ORIGINS,
  RELIC_OWNERS,
} from './sw5e/forgeData';
import type { AbilityScores, EncounterEnemy, GeneratedPayload, GeneratorCategory } from '../types';

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickMany<T>(arr: readonly T[], count: number): T[] {
  const pool = [...arr];
  const out: T[] = [];
  while (out.length < count && pool.length > 0) {
    const idx = Math.floor(Math.random() * pool.length);
    out.push(pool.splice(idx, 1)[0]);
  }
  return out;
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function formatMod(score: number): string {
  const mod = Math.floor((score - 10) / 2);
  return mod >= 0 ? `+${mod}` : `${mod}`;
}

export interface GeneratorOptions {
  // NPC
  npcStyle: 'phb' | 'scum';
  npcPreset: string; // 'none' or NPC_PRESETS[i].id
  npcSpecies: string; // 'Any' or species name
  npcClass: string; // 'Any' or class name
  npcTier: 'any' | 'low' | 'mid' | 'high';
  npcFaction: string;
  // Planet
  planetRegion: string;
  planetBiome: string;
  planetFaction: string;
  planetSecurity: string;
  planetStarport: string;
  planetPopulation: string;
  planetRoute: string;
  // Loot
  lootCategory: 'any' | 'weapon' | 'armor' | 'cybernetic' | 'chassis';
  lootRarity: 'any' | EnhancedRarity;
  lootOrigin: string;
  lootMaterial: string;
  lootTier: 'tier1' | 'tier2' | 'tier3';
  lootIncludeRelic: boolean;
  // Encounter
  partySize: number;
  partyLevel: number;
  encounterMode: 'combat' | 'space' | 'travel';
  encounterDifficulty: 'easy' | 'medium' | 'hard' | 'deadly';
  encounterShape: 'auto' | 'solo' | 'boss_minions' | 'squad' | 'horde' | 'skirmish';
  encounterCreatureType:
    | 'Any'
    | 'Trooper / Garrison'
    | 'Scum / Syndicate'
    | 'Humanoid'
    | 'Droid'
    | 'Beast'
    | 'Vehicle / Construct'
    | 'Force User'
    | 'Swarm';
  encounterEnv: string;
  spaceEnv: string;
  // Starship
  shipFaction: string;
  shipSize: string;
  shipShieldType: string;
  // Power
  powerTradition: 'any' | 'Force' | 'Tech';
  powerAlignment: 'any' | 'Light' | 'Dark' | 'Universal';
  powerLevelBand: 'any' | '0' | 'low' | 'mid' | 'high';
  powerDamageType: string;
  // Downtime
  downtimeActivity: string;
  downtimeFaction: string;
  downtimeRisk: 'low' | 'mid' | 'high';
  // Cantina
  cantinaVibe: string;
  cantinaFaction: string;
  // Mandalorian Forge
  mandoFocus: 'clan' | 'loadout' | 'squad';
  mandoClan: string;
  mandoPosture: string;
  mandoHomeworld: string;
  // Sith & Ancient Relics
  relicAlignment: 'any' | 'Dark Side' | 'Light Side' | 'Neutral / Ancient';
  relicType: 'any' | 'Holocron' | 'Weapon / Hilt' | 'Armor / Mask' | 'Ritual Artifact';
  relicEra: string;
}

export const DEFAULT_OPTIONS: GeneratorOptions = {
  npcStyle: 'phb',
  npcPreset: 'none',
  npcSpecies: 'Any',
  npcClass: 'Any',
  npcTier: 'any',
  npcFaction: 'Any',
  planetRegion: 'Any',
  planetBiome: 'Any',
  planetFaction: 'Any',
  planetSecurity: 'Any',
  planetStarport: 'Any',
  planetPopulation: 'Any',
  planetRoute: 'Any',
  lootCategory: 'any',
  lootRarity: 'any',
  lootOrigin: 'Any',
  lootMaterial: 'Any',
  lootTier: 'tier1',
  lootIncludeRelic: true,
  partySize: 4,
  partyLevel: 3,
  encounterMode: 'combat',
  encounterDifficulty: 'medium',
  encounterShape: 'auto',
  encounterCreatureType: 'Any',
  encounterEnv: 'Spaceport',
  spaceEnv: 'Any',
  shipFaction: 'Any',
  shipSize: 'Any',
  shipShieldType: 'Any',
  powerTradition: 'any',
  powerAlignment: 'any',
  powerLevelBand: 'any',
  powerDamageType: 'Any',
  downtimeActivity: 'Any',
  downtimeFaction: 'Any',
  downtimeRisk: 'mid',
  cantinaVibe: 'Any',
  cantinaFaction: 'Any',
  mandoFocus: 'loadout',
  mandoClan: 'Any',
  mandoPosture: 'Any',
  mandoHomeworld: 'Any',
  relicAlignment: 'any',
  relicType: 'any',
  relicEra: 'Any',
};

const CR_TABLE: { cr: string; xp: number; hpMult: number; acBase: number; prof: number }[] = [
  { cr: '1/4', xp: 50, hpMult: 12, acBase: 12, prof: 2 },
  { cr: '1/2', xp: 100, hpMult: 20, acBase: 12, prof: 2 },
  { cr: '1', xp: 200, hpMult: 30, acBase: 13, prof: 2 },
  { cr: '2', xp: 450, hpMult: 44, acBase: 14, prof: 2 },
  { cr: '3', xp: 700, hpMult: 58, acBase: 14, prof: 2 },
  { cr: '4', xp: 1100, hpMult: 74, acBase: 15, prof: 2 },
  { cr: '5', xp: 1800, hpMult: 92, acBase: 16, prof: 3 },
  { cr: '7', xp: 2900, hpMult: 124, acBase: 16, prof: 3 },
];

export function generateNpc(opts: GeneratorOptions): GeneratedPayload {
  // Hard-set Preset Template (Stormtrooper, Clone Trooper, Jedi Knight, etc.)
  if (opts.npcPreset !== 'none') {
    const preset = NPC_PRESETS.find((p) => p.id === opts.npcPreset);
    if (preset) {
      const callsign =
        preset.id === 'clone-trooper' || preset.id === 'clone-commander'
          ? `CT-${randInt(1040, 9980)} "${pick(['Echo', 'Ridge', 'Sledge', 'Kix', 'Voss', 'Arc', 'Bolt', 'Rook', 'Grit', 'Ash'])}"`
          : preset.id === 'stormtrooper' || preset.id === 'scout-trooper'
            ? `TK-${randInt(102, 989)} (${pick(FIRST_NAMES)} ${pick(LAST_NAMES)})`
            : preset.id === 'battle-droid-b2'
              ? `B2-${randInt(10, 99)}${pick(['A', 'X', 'K', 'V'])}`
              : `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`;

      const speciesName = opts.npcSpecies !== 'Any' ? opts.npcSpecies : preset.defaultSpecies;
      const faction = opts.npcFaction !== 'Any' ? opts.npcFaction : preset.defaultFaction;
      const hpVar = Math.max(8, preset.hp + randInt(-2, 4));
      const secret = pick(SECRETS);
      const quirk = pick(MANNERISMS);

      const traitRows = [
        { label: 'Armor / Hit Dice', value: `${preset.ac} (${preset.armorNote}) · ${preset.hitDice}` },
        { label: 'Saving Throws', value: preset.saves },
        { label: 'Skills', value: preset.skills },
        { label: 'Senses', value: preset.senses },
        { label: 'Languages', value: preset.languages },
      ];

      const markdown = [
        `### ${callsign}`,
        `*${speciesName} ${preset.label} · ${faction}*`,
        '',
        `- **AC** ${preset.ac} (${preset.armorNote}) | **HP** ${hpVar} (${preset.hitDice}) | **Speed** ${preset.speed} | **CR** ${preset.cr} (${preset.xp} XP)`,
        `- **Abilities:** STR ${preset.abilities.str} (${formatMod(preset.abilities.str)}), DEX ${preset.abilities.dex} (${formatMod(preset.abilities.dex)}), CON ${preset.abilities.con} (${formatMod(preset.abilities.con)}), INT ${preset.abilities.int} (${formatMod(preset.abilities.int)}), WIS ${preset.abilities.wis} (${formatMod(preset.abilities.wis)}), CHA ${preset.abilities.cha} (${formatMod(preset.abilities.cha)})`,
        ...traitRows.map((r) => `- **${r.label}:** ${r.value}`),
        ...preset.actions.map((a) => `- **${a.name}:** ${a.detail}`),
        `- **Gear:** ${preset.gear.join(', ')}`,
      ].join('\n');

      return {
        title: callsign,
        subtitle: `${speciesName} ${preset.label} · ${faction}`,
        category: 'npc',
        sourceBook: preset.defaultFaction === 'Galactic Empire' || preset.defaultFaction === 'CIS / Separatists' ? 'Scum & Villainy' : "Player's Handbook",
        summary: `${preset.role}. ${quirk}.`,
        meta: [`CR ${preset.cr} (${preset.xp} XP)`, preset.creatureType, speciesName],
        stats: [
          { label: 'AC', value: String(preset.ac) },
          { label: 'HP', value: String(hpVar) },
          { label: 'Speed', value: preset.speed.split(',')[0] },
          { label: 'CR', value: preset.cr },
        ],
        abilities: preset.abilities,
        traitRows,
        actionRows: preset.actions,
        enemies: [
          {
            name: `${preset.label} (${callsign.split(' (')[0]})`,
            count: 1,
            cr: preset.cr,
            xpEach: preset.xp,
            ac: preset.ac,
            hp: hpVar,
            role: preset.role,
            signatureAction: preset.actions[0] ? `${preset.actions[0].name}: ${preset.actions[0].detail}` : '',
          },
        ],
        sections: [
          { heading: 'Preset Traits', items: preset.traits },
          { heading: 'Equipped Loadout', items: preset.gear },
          { heading: 'GM Hook / Secret', body: secret },
        ],
        markdown,
      };
    }
  }

  // Scum & Villainy Stat Block
  if (opts.npcStyle === 'scum') {
    const pool = ALL_CREATURES.filter((m) => {
      if (opts.npcTier === 'low') return m.crNum <= 1;
      if (opts.npcTier === 'mid') return m.crNum >= 2 && m.crNum <= 3;
      if (opts.npcTier === 'high') return m.crNum >= 5;
      return true;
    });
    const m = pick(pool.length > 0 ? pool : ALL_CREATURES);
    const alias = `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`;
    const faction = opts.npcFaction !== 'Any' ? opts.npcFaction : pick(UNIFIED_FACTIONS);
    const chosenSpecies = opts.npcSpecies !== 'Any' ? opts.npcSpecies : m.creatureType;

    const traitRows = [
      { label: 'Armor / Hit Dice', value: `${m.ac} (${m.armorNote}) · ${m.hitDice}` },
      ...(m.saves ? [{ label: 'Saving Throws', value: m.saves }] : []),
      ...(m.skills ? [{ label: 'Skills', value: m.skills }] : []),
      ...(m.resistances ? [{ label: 'Resistances', value: m.resistances }] : []),
      ...(m.immunities ? [{ label: 'Immunities', value: m.immunities }] : []),
      ...(m.vulnerabilities ? [{ label: 'Vulnerabilities', value: m.vulnerabilities }] : []),
      { label: 'Senses', value: m.senses },
      { label: 'Languages', value: m.languages },
    ];

    const markdown = [
      `### ${m.name} ("${alias}")`,
      `*${m.size} ${chosenSpecies}, ${m.alignment} · ${faction} · Scum & Villainy*`,
      '',
      `- **AC** ${m.ac} (${m.armorNote}) | **HP** ${m.hp} (${m.hitDice}) | **Speed** ${m.speed} | **CR** ${m.cr} (${m.xp.toLocaleString()} XP)`,
      `- **Abilities:** STR ${m.abilities.str} (${formatMod(m.abilities.str)}), DEX ${m.abilities.dex} (${formatMod(m.abilities.dex)}), CON ${m.abilities.con} (${formatMod(m.abilities.con)}), INT ${m.abilities.int} (${formatMod(m.abilities.int)}), WIS ${m.abilities.wis} (${formatMod(m.abilities.wis)}), CHA ${m.abilities.cha} (${formatMod(m.abilities.cha)})`,
      ...traitRows.map((r) => `- **${r.label}:** ${r.value}`),
      '',
      ...m.actions.map((a) => `- **${a.name}:** ${a.detail}`),
    ].join('\n');

    return {
      title: `${m.name} — ${alias}`,
      subtitle: `${m.size} ${chosenSpecies} · ${m.role} · ${faction}`,
      category: 'npc',
      sourceBook: 'Scum & Villainy',
      summary: `${pick(APPEARANCES)}. ${pick(MANNERISMS)}.`,
      meta: [`CR ${m.cr} (${m.xp.toLocaleString()} XP)`, m.alignment, m.environments.join(', ')],
      stats: [
        { label: 'AC', value: `${m.ac}` },
        { label: 'HP', value: `${m.hp}` },
        { label: 'Speed', value: m.speed.split(',')[0] },
        { label: 'CR', value: m.cr },
      ],
      abilities: m.abilities,
      traitRows,
      actionRows: m.actions,
      enemies: [
        {
          name: `${m.name} (${alias})`,
          count: 1,
          cr: m.cr,
          xpEach: m.xp,
          ac: m.ac,
          hp: m.hp,
          role: m.role,
          signatureAction: m.actions[0] ? `${m.actions[0].name}: ${m.actions[0].detail}` : '',
        },
      ],
      sections: [
        { heading: 'Special Traits', items: m.traits.map((t) => `${t.name}: ${t.detail}`) },
        { heading: 'Motivation & Secret', body: `${pick(MOTIVATIONS)}. Secret: ${pick(SECRETS)}.` },
      ],
      markdown,
    };
  }

  // Player's Handbook Archetype NPC (hard-set Species, Class, Faction supported!)
  const name = `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`;
  const species =
    opts.npcSpecies !== 'Any'
      ? ALL_SPECIES.find((s) => s.name === opts.npcSpecies) ?? pick(ALL_SPECIES)
      : pick(ALL_SPECIES);
  const cls =
    opts.npcClass !== 'Any'
      ? SW5E_CLASSES.find((c) => c.name === opts.npcClass) ?? pick(SW5E_CLASSES)
      : pick(SW5E_CLASSES);
  const archetype = pick(cls.archetypes);
  const bg = pick(ALL_BACKGROUNDS);
  const faction = opts.npcFaction !== 'Any' ? opts.npcFaction : pick(UNIFIED_FACTIONS);
  const weapon = pick(ALL_WEAPONS);
  const armor = pick(ALL_ARMOR.filter((a) => !a.category.includes('Shield')));

  const crPool =
    opts.npcTier === 'low'
      ? CR_TABLE.slice(0, 3)
      : opts.npcTier === 'mid'
        ? CR_TABLE.slice(3, 5)
        : opts.npcTier === 'high'
          ? CR_TABLE.slice(5)
          : CR_TABLE.slice(0, 6);

  const crEntry = pick(crPool);
  const abilities: AbilityScores = {
    str: randInt(9, 15),
    dex: randInt(10, 16),
    con: randInt(10, 15),
    int: randInt(9, 16),
    wis: randInt(10, 15),
    cha: randInt(9, 16),
  };
  abilities[cls.primary] = Math.min(18, abilities[cls.primary] + 2);

  const ac = Math.max(crEntry.acBase, 10 + Math.floor((abilities.dex - 10) / 2) + 2);
  const hp = Math.max(12, crEntry.hpMult + randInt(-4, 10));
  const hitDiceCount = Math.max(2, Math.round(hp / (cls.hitDie / 2 + 1)));
  const atkMod =
    crEntry.prof +
    Math.floor(
      ((weapon.properties.includes('Finesse')
        ? Math.max(abilities.str, abilities.dex)
        : weapon.family.includes('Blaster')
          ? abilities.dex
          : abilities.str) -
        10) /
        2
    );
  const saveDc = 8 + crEntry.prof + Math.floor((abilities[cls.primary] - 10) / 2);
  const passivePerc = 10 + Math.floor((abilities.wis - 10) / 2) + crEntry.prof;
  const credits = randInt(40, 220) * Math.max(1, Math.round(crEntry.xp / 250));

  const powersPool = cls.casting.startsWith('Force')
    ? pickMany(ALL_POWERS.filter((p) => p.tradition === 'Force' && p.level <= 3), 3)
    : cls.casting.startsWith('Tech')
      ? pickMany(ALL_POWERS.filter((p) => p.tradition === 'Tech' && p.level <= 3), 3)
      : [];

  const traitRows = [
    { label: 'Species ASI & Vision', value: `${species.asi} · ${species.vision}` },
    { label: 'Saving Throws', value: cls.saves },
    { label: 'Background Skills', value: `${bg.name}: ${bg.skills}` },
    { label: 'Languages', value: species.languages },
    { label: 'Armor / Hit Dice', value: `${armor.name} (${armor.acFormula}) · ${hitDiceCount}d${cls.hitDie}` },
    ...(powersPool.length > 0
      ? [{ label: `${cls.casting} (DC ${saveDc})`, value: powersPool.map((p) => `${p.name} (${p.level === 0 ? 'At-Will' : `Lv ${p.level}`})`).join(', ') }]
      : []),
  ];

  const actionRows = [
    {
      name: weapon.name,
      tag: weapon.damageType,
      detail: `+${atkMod} to hit, ${weapon.damage}${formatMod(abilities[cls.primary])} ${weapon.damageType.toLowerCase()} damage. Properties: ${weapon.properties.join(', ')}.`,
    },
    ...(powersPool[0]
      ? [{ name: powersPool[0].name, tag: powersPool[0].tradition, detail: `DC ${saveDc} · ${powersPool[0].summary}` }]
      : []),
  ];

  const title = name;
  const subtitle = `${species.name} ${cls.name} (${archetype}) · ${faction}`;
  const summary = `${bg.name} turned ${cls.role.toLowerCase()}. ${pick(MOTIVATIONS)}`;

  const markdown = [
    `### ${title}`,
    `*${subtitle} · Player's Handbook*`,
    '',
    `- **AC** ${ac} (${armor.name}) | **HP** ${hp} (${hitDiceCount}d${cls.hitDie}) | **Speed** ${species.speed} | **CR** ${crEntry.cr} (${crEntry.xp.toLocaleString()} XP)`,
    `- **Abilities:** STR ${abilities.str} (${formatMod(abilities.str)}), DEX ${abilities.dex} (${formatMod(abilities.dex)}), CON ${abilities.con} (${formatMod(abilities.con)}), INT ${abilities.int} (${formatMod(abilities.int)}), WIS ${abilities.wis} (${formatMod(abilities.wis)}), CHA ${abilities.cha} (${formatMod(abilities.cha)})`,
    ...traitRows.map((r) => `- **${r.label}:** ${r.value}`),
    '',
    ...actionRows.map((a) => `- **${a.name}:** ${a.detail}`),
    `- **Secret:** ${pick(SECRETS)}`,
    `- **Credits:** ${credits.toLocaleString()} cr`,
  ].join('\n');

  return {
    title,
    subtitle,
    category: 'npc',
    sourceBook: "Player's Handbook",
    summary,
    meta: [`${species.size} ${species.name}`, `CR ${crEntry.cr} (${crEntry.xp.toLocaleString()} XP)`, bg.name],
    propertyTags: weapon.properties.slice(0, 4),
    stats: [
      { label: 'AC', value: String(ac) },
      { label: 'HP', value: String(hp) },
      { label: 'Speed', value: species.speed.split(',')[0] },
      { label: 'Passive Perc.', value: String(passivePerc) },
    ],
    abilities,
    traitRows,
    actionRows,
    enemies: [
      {
        name: title,
        count: 1,
        cr: crEntry.cr,
        xpEach: crEntry.xp,
        ac,
        hp,
        role: cls.role,
        signatureAction: actionRows[0] ? `${actionRows[0].name}: ${actionRows[0].detail}` : '',
      },
    ],
    sections: [
      { heading: 'Species Traits', items: species.traits },
      { heading: 'Background & Voice', body: `${bg.feature} Trait: ${bg.trait} Ideal: ${bg.ideal} Flaw: ${bg.flaw}` },
      { heading: 'Appearance & Secret', body: `${pick(APPEARANCES)}. ${pick(MANNERISMS)}. Secret: ${pick(SECRETS)}` },
      { heading: 'Equipped Loadout', items: [`${weapon.name} (${weapon.damage} ${weapon.damageType})`, `${armor.name} (${armor.acFormula})`, `${credits.toLocaleString()} credits`] },
    ],
    markdown,
  };
}

export interface PlanetJumpOverride {
  name: string;
  region?: string;
  biome?: string;
  faction?: string;
  security?: string;
  routeClass?: string;
  grid?: string;
  isLore?: boolean;
  isCustomPin?: boolean;
  summary?: string;
  hook?: string;
  route?: string;
  eraTag?: string;
  continuity?: string;
}

function rollUniquePlanetName(): string {
  for (let attempt = 0; attempt < 50; attempt++) {
    const candidate = `${pick(PLANET_SYLLABLES_A)}${pick(PLANET_SYLLABLES_B)}-${randInt(2, 9)}${pick(['', '', ' Prime', ' IV', ' Station'])}`.trim();
    if (!isLoreWorldName(candidate)) return candidate;
  }
  return `${pick(PLANET_SYLLABLES_A)}${pick(PLANET_SYLLABLES_B)}-${randInt(11, 89)}`.trim();
}

function inferRouteClassFromLore(route?: string): string | undefined {
  if (!route) return undefined;
  const r = route.toLowerCase();
  if (/(perlemian|corellian run|trade spine|hydian|rimma|trunk)/.test(r)) return 'Major Hyperlane';
  if (/(drift|secret|uncharted|wild|unknown|anomaly|hidden)/.test(r)) return 'Backwater Drift';
  return 'Secondary Trade Spur';
}

export function generatePlanet(opts: GeneratorOptions, override?: PlanetJumpOverride): GeneratedPayload {
  const matchedLore = override?.name
    ? findLoreWorldByNameAndGrid(override.name, override.grid)
    : undefined;
  const isLoreWorld = Boolean(override?.isLore || matchedLore);
  const isCustomPin = Boolean(override?.isCustomPin && !isLoreWorld);

  const name = override?.name ?? rollUniquePlanetName();

  const region =
    override?.region && override.region !== 'Any'
      ? override.region
      : matchedLore?.region
        ? matchedLore.region
        : opts.planetRegion !== 'Any'
          ? opts.planetRegion
          : pick(GALACTIC_REGIONS);

  const requestedBiomeName =
    override?.biome && override.biome !== 'Any'
      ? override.biome
      : matchedLore?.biome
        ? matchedLore.biome
        : opts.planetBiome !== 'Any'
          ? opts.planetBiome
          : undefined;

  const exactBiomeEntry = requestedBiomeName
    ? PLANET_BIOMES.find((b) => b.name === requestedBiomeName)
    : undefined;
  const biomeDisplayName = isLoreWorld || isCustomPin
    ? requestedBiomeName ?? pick(PLANET_BIOMES).name
    : exactBiomeEntry?.name ?? pick(PLANET_BIOMES).name;
  const fallbackBiomeEntry =
    exactBiomeEntry ??
    PLANET_BIOMES.find((b) => b.name === resolveBiomePaletteKey(biomeDisplayName)) ??
    pick(PLANET_BIOMES);

  const controllingFaction =
    override?.faction && override.faction !== 'Any'
      ? override.faction
      : opts.planetFaction !== 'Any'
        ? opts.planetFaction
        : pick(UNIFIED_FACTIONS);
  const security =
    override?.security && override.security !== 'Any'
      ? override.security
      : opts.planetSecurity !== 'Any'
        ? opts.planetSecurity
        : pick(PLANET_SECURITY_LEVELS);
  const starportClass =
    opts.planetStarport !== 'Any' ? opts.planetStarport : pick(PLANET_STARPORT_CLASSES);
  const pop =
    opts.planetPopulation !== 'Any' ? opts.planetPopulation : pick(PLANET_POP_TIERS);

  const loreRoute = override?.route ?? matchedLore?.route;
  const routeClass =
    override?.routeClass && override.routeClass !== 'Any'
      ? override.routeClass
      : inferRouteClassFromLore(loreRoute) ??
        (opts.planetRoute !== 'Any'
          ? opts.planetRoute
          : pick(PLANET_HYPERLANE_CLASSES));

  const gov = pick(GOVERNMENTS);
  const exports = pickMany(PLANET_EXPORTS, 2);
  const loreSummary = override?.summary ?? matchedLore?.summary;
  const loreHook = override?.hook ?? matchedLore?.hook;
  const loreContinuity = override?.continuity ?? matchedLore?.continuity;
  const loreEraTag = override?.eraTag ?? matchedLore?.eraTag;

  const complication = isLoreWorld && loreHook ? loreHook : pick(PLANET_COMPLICATIONS);
  const arrival =
    (isLoreWorld || isCustomPin) && loreSummary
      ? loreSummary
      : pick(PLANET_ARRIVAL_OPENERS);

  const atmoTypes = ['Type I (Breathable)', 'Type II (Mask Advised)', 'Type I (Thin / High Altitude)', 'Type III (Filter Required)'];
  const gravityValues = ['0.85 G', '0.94 G', '1.0 G', '1.12 G', '1.25 G'];
  const dayLen = `${randInt(16, 42)} standard hrs`;
  const atmo = pick(atmoTypes);
  const gravity = pick(gravityValues);

  const feeBase =
    starportClass === 'Imperial / Core Class'
      ? randInt(160, 340)
      : starportClass === 'Standard (Full Repair)'
        ? randInt(75, 190)
        : starportClass === 'Limited (Fuel & Parts)'
          ? randInt(35, 110)
          : randInt(0, 35);
  const dockFee = feeBase === 0 ? 'Free (unimproved)' : `${feeBase} cr/day`;

  const bribeBase =
    security === 'High (Blockaded)'
      ? randInt(15, 18)
      : security === 'Moderate (Patrolled)'
        ? randInt(12, 15)
        : randInt(9, 12);
  const bribeDc = `DC ${bribeBase}`;

  const rawSectorMeta = getSectorMetaPreview(name, region, biomeDisplayName, routeClass);
  const effectiveGrid = override?.grid ?? matchedLore?.grid ?? rawSectorMeta.gridCoords;
  const sectorMeta = { ...rawSectorMeta, gridCoords: effectiveGrid };
  const subtitle = `${region} · ${biomeDisplayName} · ${controllingFaction}`;
  const summary = arrival;

  const sourceBook = isLoreWorld
    ? 'Lore World'
    : isCustomPin
      ? 'Campaign Pin'
      : 'Procedural World';

  const traitRows = [
    { label: 'Sector & Grid', value: `${sectorMeta.sectorName} · Grid ${sectorMeta.gridCoords} (${sectorMeta.starCode} Primary)` },
    ...(isLoreWorld && (loreContinuity || loreEraTag)
      ? [{ label: 'Continuity & Era', value: [loreContinuity, loreEraTag].filter(Boolean).join(' · ') }]
      : []),
    ...(isLoreWorld && loreRoute
      ? [{ label: 'Known Hyperlane', value: loreRoute }]
      : []),
    {
      label: 'Hyperlane & Security',
      value: `${routeClass} · ${security}`,
    },
    { label: 'Controlling Faction', value: `${controllingFaction} (${gov})` },
    { label: 'Climate', value: isLoreWorld && !exactBiomeEntry ? `${biomeDisplayName} (approx: ${fallbackBiomeEntry.climate})` : fallbackBiomeEntry.climate },
    { label: 'Starport & Dock Fee', value: `${starportClass} · ${dockFee}` },
    { label: 'Local Law / Bribe Check', value: `${bribeDc} Persuasion / Deception (customs sweep)` },
    { label: 'Atmosphere & Population', value: `${atmo} · ${pop}` },
  ];

  const meta = isLoreWorld
    ? [
        ...(loreContinuity ? [loreContinuity] : []),
        ...(loreEraTag ? [loreEraTag] : []),
        sectorMeta.gridCoords,
        routeClass,
        security,
        starportClass,
        atmo,
        `Gravity ${gravity}`,
      ]
    : ['Wretched Hives', sectorMeta.gridCoords, routeClass, security, starportClass, atmo, `Gravity ${gravity}`];

  const markdown = [
    `### ${name}`,
    `*${subtitle} · ${sourceBook}*`,
    '',
    `> ${arrival}`,
    '',
    ...traitRows.map((r) => `- **${r.label}:** ${r.value}`),
    `- **Exports:** ${exports.join(', ')}`,
    `- **Hazard:** ${fallbackBiomeEntry.hazard}`,
    `- **${isLoreWorld && loreHook ? 'Lore Hook' : 'Active Complication'}:** ${complication}`,
  ].join('\n');

  return {
    title: name,
    subtitle,
    category: 'planet',
    sourceBook,
    summary,
    meta,
    stats: [
      { label: 'Sector Grid', value: sectorMeta.gridCoords },
      { label: 'Day Cycle', value: dayLen },
      { label: 'Dock Fee', value: feeBase === 0 ? '0 cr' : `${feeBase} cr` },
      { label: 'Bribe DC', value: bribeDc },
    ],
    traitRows,
    sections: [
      { heading: 'Trade & Exports', items: exports },
      { heading: 'Environmental Hazard', body: fallbackBiomeEntry.hazard },
      { heading: isLoreWorld && loreHook ? 'Lore Hook' : 'Active Complication', body: complication },
      { heading: 'Dockyard Lead', body: `Contact ${pick(FIRST_NAMES)} ${pick(LAST_NAMES)} (${pick(ALL_SPECIES).name}) at Berth ${randInt(2, 14)} for off-book fuel or parts.` },
    ],
    markdown,
  };
}

export function generateLoot(opts: GeneratorOptions): GeneratedPayload {
  const tierMult = opts.lootTier === 'tier1' ? 1 : opts.lootTier === 'tier2' ? 3 : 8;
  const credits = randInt(120, 480) * tierMult;
  const container = pick(LOOT_CONTAINERS);
  const lockCheck = pick(LOOT_LOCK_CHECKS);
  const originKey = opts.lootOrigin !== 'Any' ? opts.lootOrigin : pick(Object.keys(LOOT_ORIGINS).filter((k) => k !== 'Any'));
  const originNote = LOOT_ORIGINS[originKey] ?? LOOT_ORIGINS.Any;

  const allowedRarities =
    opts.lootRarity !== 'any'
      ? ENHANCED_RARITIES.filter((r) => r.rarity === opts.lootRarity)
      : opts.lootTier === 'tier1'
        ? ENHANCED_RARITIES.slice(0, 3)
        : opts.lootTier === 'tier2'
          ? ENHANCED_RARITIES.slice(1, 5)
          : ENHANCED_RARITIES.slice(2);
  const rarityRule = pick(allowedRarities);

  const chosenType =
    opts.lootCategory !== 'any'
      ? opts.lootCategory
      : pick(['weapon', 'armor', 'cybernetic', 'chassis'] as const);

  const whConsumablePool = pickMany(ALL_WH_CONSUMABLES, 1).map((c) => `${c.name} (${c.rarity})`);
  const consumables = [...pickMany(LOOT_CONSUMABLES, randInt(1, 2)), ...whConsumablePool];
  const bonusEnhancedGear = ALL_WH_ENHANCED_GEAR.filter((g) => g.rarity === rarityRule.rarity);
  const relic =
    opts.lootIncludeRelic && (opts.lootTier !== 'tier1' || Math.random() > 0.35)
      ? Math.random() > 0.5 && bonusEnhancedGear.length > 0
        ? (() => {
            const g = pick(bonusEnhancedGear);
            return `${g.name} (${g.rarity} ${g.slot}) — ${g.effect}`;
          })()
        : pick(LOOT_RELICS)
      : null;

  if (chosenType === 'cybernetic') {
    const cybByRarity = ALL_CYBERNETICS.filter((c) =>
      opts.lootRarity !== 'any' ? c.rarity === opts.lootRarity : allowedRarities.some((r) => r.rarity === c.rarity)
    );
    const cyb = pick(cybByRarity.length > 0 ? cybByRarity : ALL_CYBERNETICS);
    const totalEst = credits + cyb.cost;
    const markdown = [
      `### ${cyb.name} (${originKey})`,
      `*${cyb.rarity} ${cyb.slot} Cybernetic · Wretched Hives*`,
      '',
      `- **Credits:** ${credits.toLocaleString()} cr | **Implant Value:** ${cyb.cost.toLocaleString()} cr`,
      `- **Origin:** ${originKey} — ${originNote}`,
      `- **Container Lock:** ${lockCheck}`,
      `- **Install Time:** ${cyb.installTime} (Biotech's Tools; max implants = CON mod, min 1)`,
      `- **Effect:** ${cyb.effect}`,
      `- **Consumables:** ${consumables.join('; ')}`,
      relic ? `- **Plot Item:** ${relic}` : '',
    ].filter(Boolean).join('\n');

    return {
      title: `${cyb.name} Cache`,
      subtitle: `${cyb.rarity} ${cyb.slot} Cybernetic · ${originKey}`,
      category: 'loot',
      sourceBook: 'Wretched Hives',
      summary: `Recovered in a ${container.toLowerCase()}. ${cyb.effect}`,
      meta: [cyb.rarity, `${cyb.slot} slot`, `Install ${cyb.installTime}`],
      propertyTags: ['Biotech Tools', 'CON Mod Limit', originKey],
      stats: [
        { label: 'Credits', value: `${credits.toLocaleString()} cr` },
        { label: 'Implant Value', value: `${cyb.cost.toLocaleString()} cr` },
        { label: 'Install Time', value: cyb.installTime },
        { label: 'Total Est.', value: `${totalEst.toLocaleString()} cr` },
      ],
      traitRows: [
        { label: 'Origin / Provenance', value: `${originKey} — ${originNote}` },
        { label: 'Container Security', value: lockCheck },
        { label: 'Implant Slot', value: cyb.slot },
      ],
      sections: [
        { heading: 'Augmentation Rules', body: cyb.effect },
        { heading: 'Consumables & Salvage', items: consumables },
        ...(relic ? [{ heading: 'Notable Relic / Clue', body: relic }] : []),
      ],
      markdown,
    };
  }

  if (chosenType === 'armor') {
    const armor = pick(ALL_ARMOR);
    const material =
      opts.lootMaterial !== 'Any'
        ? ARMOR_MATERIALS.find((m) => m.name === opts.lootMaterial) ?? pick(ARMOR_MATERIALS)
        : pick(ARMOR_MATERIALS);
    const armorMods = ALL_ENHANCED_MODS.filter((m) => m.slot === 'Armor' || m.slot === 'Universal Augment');
    const armorModsByRarity = armorMods.filter((m) => m.rarity === rarityRule.rarity);
    const mod = pick(armorModsByRarity.length > 0 ? armorModsByRarity : armorMods);
    const estValue = Math.round(armor.cost * material.costMult);
    const propTags = [...armor.properties.filter((p) => p !== 'None'), material.property];

    const markdown = [
      `### ${material.name} ${armor.name} (${originKey})`,
      `*${rarityRule.rarity} ${armor.category} · Wretched Hives*`,
      '',
      `- **AC:** ${armor.acFormula} | **Augment Slots:** ${rarityRule.augmentSlots} | **Value:** ${estValue.toLocaleString()} cr`,
      `- **Material:** ${material.name} (${material.property}) — ${material.effect}`,
      `- **Origin:** ${originKey} — ${originNote}`,
      `- **Container Lock:** ${lockCheck}`,
      `- **Installed Mod:** ${mod.name} — ${mod.effect}`,
      `- **Credits:** ${credits.toLocaleString()} cr`,
    ].join('\n');

    return {
      title: `${material.name} ${armor.name} Cache`,
      subtitle: `${rarityRule.rarity} ${armor.category} · ${originKey}`,
      category: 'loot',
      sourceBook: 'Wretched Hives',
      summary: `Found inside a ${container.toLowerCase()}. Features ${rarityRule.augmentSlots} augment slot${rarityRule.augmentSlots === 1 ? '' : 's'} by rarity.`,
      meta: [rarityRule.rarity, `Level ${rarityRule.minLevel}+`, `${rarityRule.augmentSlots} augment slots`],
      propertyTags: propTags,
      stats: [
        { label: 'AC', value: armor.acFormula },
        { label: 'Augment Slots', value: String(rarityRule.augmentSlots) },
        { label: 'Item Value', value: `${estValue.toLocaleString()} cr` },
        { label: 'Credits', value: `${credits.toLocaleString()} cr` },
      ],
      traitRows: [
        { label: 'Origin / Provenance', value: `${originKey} — ${originNote}` },
        { label: 'Container Security', value: lockCheck },
        { label: 'Material Effect', value: `${material.name}: ${material.effect}` },
        { label: 'Installed Mod', value: `${mod.name} (${mod.slot}): ${mod.effect}` },
      ],
      sections: [
        { heading: 'Consumables & Salvage', items: consumables },
        { heading: 'Container', body: container },
        ...(relic ? [{ heading: 'Notable Relic / Clue', body: relic }] : []),
      ],
      markdown,
    };
  }

  const weapon = pick(ALL_WEAPONS);
  const matchingMods = ALL_ENHANCED_MODS.filter((m) =>
    weapon.family.includes('Blaster')
      ? m.slot === 'Blaster'
      : weapon.family.includes('Lightweapon')
        ? m.slot === 'Lightweapon'
        : m.slot === 'Vibroweapon'
  );
  const matchingByRarity = matchingMods.filter((m) => m.rarity === rarityRule.rarity);
  const mod = pick(
    matchingByRarity.length > 0 ? matchingByRarity : matchingMods.length > 0 ? matchingMods : ALL_ENHANCED_MODS
  );
  const isChassis = chosenType === 'chassis';
  const modSlots = isChassis ? (rarityRule.bonusMod >= 2 ? 4 : 3) : 1;
  const estValue = Math.round(weapon.cost * (1 + rarityRule.bonusMod * 1.4));
  const title = isChassis ? `${rarityRule.rarity} ${weapon.name} Chassis` : `${mod.name} — ${weapon.name}`;

  const markdown = [
    `### ${title} (${originKey})`,
    `*${rarityRule.rarity} ${weapon.family} · Wretched Hives*`,
    '',
    `- **Damage:** ${weapon.damage} ${weapon.damageType} | **Weight:** ${weapon.weight} | **Credits:** ${credits.toLocaleString()} cr`,
    `- **Origin:** ${originKey} — ${originNote}`,
    `- **Container Lock:** ${lockCheck}`,
    `- **Properties:** ${weapon.properties.join(', ')}`,
    `- **Modification Slots:** ${modSlots} | **Augment Slots:** ${rarityRule.augmentSlots}`,
    `- **Installed Mod (${mod.name}):** ${mod.effect}`,
    `- **Consumables:** ${consumables.join('; ')}`,
    relic ? `- **Plot Item:** ${relic}` : '',
  ].filter(Boolean).join('\n');

  return {
    title,
    subtitle: `${rarityRule.rarity} ${weapon.family} · ${originKey}`,
    category: 'loot',
    sourceBook: 'Wretched Hives',
    summary: `Inside a ${container.toLowerCase()}. Deals ${weapon.damage} ${weapon.damageType.toLowerCase()} damage with ${rarityRule.augmentSlots} augment slot${rarityRule.augmentSlots === 1 ? '' : 's'}.`,
    meta: [rarityRule.rarity, `Level ${rarityRule.minLevel}+`, `${weapon.damageType} damage`],
    propertyTags: weapon.properties,
    stats: [
      { label: 'Damage', value: `${weapon.damage} ${weapon.damageType.slice(0, 3)}` },
      { label: 'Mod / Aug Slots', value: `${modSlots} / ${rarityRule.augmentSlots}` },
      { label: 'Credits', value: `${credits.toLocaleString()} cr` },
      { label: 'Est. Value', value: `${(credits + estValue).toLocaleString()} cr` },
    ],
    traitRows: [
      { label: 'Origin / Provenance', value: `${originKey} — ${originNote}` },
      { label: 'Container Security', value: lockCheck },
      { label: 'Installed Mod', value: `${mod.name}: ${mod.effect}` },
      { label: 'Chassis Install Time', value: rarityRule.installTime },
    ],
    sections: [
      { heading: 'Consumables & Salvage', items: consumables },
      { heading: 'Container', body: container },
      ...(relic ? [{ heading: 'Notable Relic / Clue', body: relic }] : []),
    ],
    markdown,
  };
}

// Standard 5e/SW5E XP threshold per character by level
const XP_THRESHOLDS: Record<number, [number, number, number, number]> = {
  1: [25, 50, 75, 100],
  2: [50, 100, 150, 200],
  3: [75, 150, 225, 400],
  4: [125, 250, 375, 500],
  5: [250, 500, 750, 1100],
  6: [300, 600, 900, 1400],
  7: [350, 750, 1100, 1700],
  8: [450, 900, 1400, 2100],
  9: [550, 1100, 1600, 2400],
  10: [600, 1200, 1900, 2800],
  11: [800, 1600, 2400, 3600],
  12: [1000, 2000, 3000, 4500],
  13: [1100, 2200, 3400, 5100],
  14: [1250, 2500, 3800, 5700],
  15: [1400, 2800, 4300, 6400],
  16: [1600, 3200, 4800, 7200],
  17: [2000, 3900, 5900, 8800],
  18: [2100, 4200, 6300, 9500],
  19: [2400, 4900, 7300, 10900],
  20: [2800, 5700, 8500, 12700],
};

const MULTIPLIER_TIERS = [0.5, 1, 1.5, 2, 2.5, 3, 4] as const;

function encounterMultiplier(count: number, partySize = 4): number {
  let tier = 1;
  if (count <= 1) tier = 1;
  else if (count === 2) tier = 2;
  else if (count <= 6) tier = 3;
  else if (count <= 10) tier = 4;
  else if (count <= 14) tier = 5;
  else tier = 6;

  // Standard 5e / SW5E DMG party-size adjustment
  if (partySize <= 2) tier = Math.min(MULTIPLIER_TIERS.length - 1, tier + 1);
  else if (partySize >= 6) tier = Math.max(0, tier - 1);

  return MULTIPLIER_TIERS[tier];
}

function rateEncounter(adjustedXp: number, partySize: number, level: number): string {
  const [easy, med, hard, deadly] = XP_THRESHOLDS[level].map((v) => v * partySize);
  if (adjustedXp < easy * 0.75) return 'Trivial';
  if (adjustedXp < med) return 'Easy';
  if (adjustedXp < hard) return 'Medium';
  if (adjustedXp < deadly) return 'Hard';
  if (adjustedXp <= deadly * 1.35) return 'Deadly';
  return 'Beyond Deadly';
}

type EncounterFamily = 'humanoid' | 'droid' | 'beast' | 'swarm' | 'construct' | 'exotic';

function creatureFamily(c: (typeof ALL_CREATURES)[number]): EncounterFamily {
  const ct = (c.creatureType || '').toLowerCase();
  const name = (c.name || '').toLowerCase();
  if (ct.includes('swarm') || c.role === 'Swarm') return 'swarm';
  if (ct.includes('droid') || /\bdroid\b/.test(name)) return 'droid';
  if (ct.includes('construct') || /\b(tank|walker|turret|speeder|mech|at-st|at-at|aat)\b/.test(name)) {
    return 'construct';
  }
  if (ct.includes('beast')) return 'beast';
  if (ct.includes('humanoid') || ct === 'human') return 'humanoid';
  return 'exotic';
}

function matchesCreatureTypeFilter(
  c: (typeof ALL_CREATURES)[number],
  filter: GeneratorOptions['encounterCreatureType']
): boolean {
  if (filter === 'Any') return true;
  const ct = (c.creatureType || '').toLowerCase();
  const name = (c.name || '').toLowerCase();
  switch (filter) {
    case 'Trooper / Garrison':
      return isTrooperOrGarrison(c);
    case 'Scum / Syndicate':
      return isScumOrSyndicate(c);
    case 'Humanoid':
      return ct.includes('humanoid') || ct === 'human';
    case 'Droid':
      return ct.includes('droid') || /\bdroid\b/.test(name);
    case 'Beast':
      return ct === 'beast' || (c.role === 'Beast' && !ct.includes('swarm'));
    case 'Vehicle / Construct':
      return (
        ct.includes('construct') ||
        /\b(tank|walker|turret|speeder|mech|at-st|at-at|at-rt|at-te|aat|probe|gunship|bomber|vulture|hailfire)\b/.test(name)
      );
    case 'Force User':
      return isGenuineForceUser(c);
    case 'Swarm':
      return ct.includes('swarm') || c.role === 'Swarm';
    default:
      return true;
  }
}

function cleanActionText(text: string): string {
  return text
    .replace(/\s+MONSTERS\s+\d+.*$/i, '')
    .replace(/\s+AIWHA?.*$/i, '')
    .replace(/\s+consider\.\.\.\s*unnatural\.?/i, '')
    .replace(/\s+STR DEX CON INT WIS.*$/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function isUsefulAction(a: { name: string; detail: string }): boolean {
  const n = a.name.toLowerCase();
  if (/^(ac|speed|hp|str|dex|con|int|wis|cha)\b/.test(n)) return false;
  if (/^STR DEX CON INT WIS/.test(a.detail.trim())) return false;
  return a.detail.trim().length > 0;
}

function creatureFloorXp(level: number): number {
  if (level <= 1) return 10;
  if (level === 2) return 25;
  if (level <= 4) return 50;
  if (level <= 6) return 100;
  if (level <= 9) return 200;
  if (level <= 12) return 450;
  if (level <= 16) return 700;
  return 1100;
}

function toEncounterEnemy(tpl: (typeof ALL_CREATURES)[number], count: number): EncounterEnemy {
  const dexMod = tpl.abilities ? Math.floor((tpl.abilities.dex - 10) / 2) : 0;
  const cleanedActions = tpl.actions
    .filter(isUsefulAction)
    .map((a) => ({ ...a, detail: cleanActionText(a.detail) }));
  // Deduplicate repeated OCR action entries by name + first 35 chars
  const seenAct = new Set<string>();
  const uniqueActions = cleanedActions.filter((a) => {
    const key = `${a.name.toLowerCase()}:${a.detail.slice(0, 35).toLowerCase()}`;
    if (seenAct.has(key)) return false;
    seenAct.add(key);
    return true;
  });
  const finalActions = (uniqueActions.length > 0 ? uniqueActions : tpl.actions).slice(0, 10);
  const sig = finalActions[0];

  return {
    name: tpl.name,
    count,
    cr: tpl.cr,
    xpEach: tpl.xp,
    ac: tpl.ac,
    hp: tpl.hp,
    role: tpl.role,
    signatureAction: sig ? `${sig.name}: ${sig.detail}` : 'Standard attack',
    dexMod,
    speed: tpl.speed,
    size: tpl.size,
    creatureType: tpl.creatureType,
    armorNote: tpl.armorNote,
    hitDice: tpl.hitDice,
    abilities: tpl.abilities,
    skills: tpl.skills,
    resistances: tpl.resistances,
    immunities: tpl.immunities,
    vulnerabilities: tpl.vulnerabilities,
    senses: tpl.senses,
    saves: tpl.saves,
    languages: tpl.languages,
    traits: tpl.traits.slice(0, 8),
    actions: finalActions,
  };
}

const SHAPE_LABELS: Record<Exclude<GeneratorOptions['encounterShape'], 'auto'>, string> = {
  solo: 'Solo Threat',
  boss_minions: 'Boss & Minions',
  squad: 'Tactical Squad',
  horde: 'Swarm / Horde',
  skirmish: 'Paired Skirmish',
};

const SHAPE_TITLE_SUFFIX: Record<Exclude<GeneratorOptions['encounterShape'], 'auto'>, string[]> = {
  solo: ['Apex Threat', 'Lone Hunter', 'Single-Unit Confrontation'],
  boss_minions: ['Commander & Escort', 'Alpha & Pack', 'Leader & Guard'],
  squad: ['Patrol Squad', 'Strike Team', 'Kill-Squad'],
  horde: ['Pack Rush', 'Outbreak Wave', 'Overwhelming Swarm'],
  skirmish: ['Crossfire Skirmish', 'Ambush Pair', 'Perimeter Clash'],
};

export function generateEncounter(opts: GeneratorOptions): GeneratedPayload {
  if (opts.encounterMode === 'space') {
    const pool =
      opts.spaceEnv !== 'Any'
        ? SPACE_TRAVEL_EVENTS.filter((ev) => ev.environments.includes(opts.spaceEnv))
        : SPACE_TRAVEL_EVENTS;
    const ev = pick(pool.length > 0 ? pool : SPACE_TRAVEL_EVENTS);
    const markdown = [
      `### ${ev.title}`,
      `*Space Travel Event · ${ev.tone} · Starships of the Galaxy*`,
      '',
      `> ${ev.readAloud}`,
      '',
      `- **Environments:** ${ev.environments.join(', ')}`,
      `- **Complication:** ${ev.complication}`,
      ...ev.checks.map((c) => `- **${c.roleOrSkill} (${c.dc}):** ${c.detail}`),
      `- **Success:** ${ev.successOutcome}`,
      `- **Failure:** ${ev.failureOutcome}`,
      `- **Escalation:** ${ev.escalation}`,
      `- **Reward / Salvage:** ${ev.reward}`,
    ].join('\n');

    return {
      title: ev.title,
      subtitle: `Space Travel Event · ${ev.tone} · ${ev.environments[0]}`,
      category: 'encounter',
      sourceBook: 'Starships of the Galaxy',
      summary: ev.readAloud,
      meta: ['Space & Transit', ev.tone, ...ev.environments.slice(0, 2)],
      propertyTags: ev.checks.map((c) => `${c.roleOrSkill.split(' · ')[0]} ${c.dc}`),
      stats: [
        { label: 'Event Tone', value: ev.tone },
        { label: 'Key Checks', value: String(ev.checks.length) },
        { label: 'Primary DC', value: ev.checks[0]?.dc ?? 'DC 13' },
        { label: 'Domain', value: 'Space' },
      ],
      traitRows: [
        { label: 'Complication', value: ev.complication },
        { label: 'Escalation Trigger', value: ev.escalation },
        { label: 'Salvage / Reward', value: ev.reward },
      ],
      actionRows: ev.checks.map((c) => ({
        name: c.roleOrSkill,
        tag: c.dc,
        detail: c.detail,
      })),
      sections: [
        { heading: 'If Checks Succeed', body: ev.successOutcome },
        { heading: 'If Checks Fail', body: ev.failureOutcome },
      ],
      markdown,
    };
  }

  if (opts.encounterMode === 'travel') {
    const pool = SURFACE_TRAVEL_EVENTS.filter((ev) => ev.environments.includes(opts.encounterEnv));
    const ev = pick(pool.length > 0 ? pool : SURFACE_TRAVEL_EVENTS);
    const markdown = [
      `### ${ev.title}`,
      `*Travel Event · ${ev.tone} · ${opts.encounterEnv}*`,
      '',
      `> ${ev.readAloud}`,
      '',
      `- **Complication:** ${ev.complication}`,
      ...ev.checks.map((c) => `- **${c.roleOrSkill} (${c.dc}):** ${c.detail}`),
      `- **Success:** ${ev.successOutcome}`,
      `- **Failure:** ${ev.failureOutcome}`,
      `- **Escalation:** ${ev.escalation}`,
      `- **Reward:** ${ev.reward}`,
    ].join('\n');

    return {
      title: ev.title,
      subtitle: `Surface / Port Travel Event · ${ev.tone}`,
      category: 'encounter',
      sourceBook: 'Wretched Hives',
      summary: ev.readAloud,
      meta: [opts.encounterEnv, ev.tone, 'Travel Event'],
      propertyTags: ev.checks.map((c) => `${c.roleOrSkill.split(' / ')[0]} ${c.dc}`),
      stats: [
        { label: 'Event Tone', value: ev.tone },
        { label: 'Key Checks', value: String(ev.checks.length) },
        { label: 'Primary DC', value: ev.checks[0]?.dc ?? 'DC 13' },
        { label: 'Location', value: opts.encounterEnv },
      ],
      traitRows: [
        { label: 'Complication', value: ev.complication },
        { label: 'Escalation Trigger', value: ev.escalation },
        { label: 'Reward / Opportunity', value: ev.reward },
      ],
      actionRows: ev.checks.map((c) => ({
        name: c.roleOrSkill,
        tag: c.dc,
        detail: c.detail,
      })),
      sections: [
        { heading: 'If Checks Succeed', body: ev.successOutcome },
        { heading: 'If Checks Fail', body: ev.failureOutcome },
      ],
      markdown,
    };
  }

  const level = Math.max(1, Math.min(20, opts.partyLevel));
  const partySize = Math.max(1, Math.min(8, opts.partySize));
  const diffIdx =
    opts.encounterDifficulty === 'easy'
      ? 0
      : opts.encounterDifficulty === 'medium'
        ? 1
        : opts.encounterDifficulty === 'hard'
          ? 2
          : 3;
  const budget = XP_THRESHOLDS[level][diffIdx] * partySize;

  // Determine encounter shape
  type ConcreteShape = Exclude<GeneratorOptions['encounterShape'], 'auto'>;
  let shape: ConcreteShape;
  if (opts.encounterShape !== 'auto') {
    shape = opts.encounterShape;
  } else {
    const bag: ConcreteShape[] =
      level <= 2 && (opts.encounterDifficulty === 'easy' || opts.encounterDifficulty === 'medium')
        ? ['squad', 'squad', 'skirmish', 'skirmish', 'boss_minions', 'horde']
        : opts.encounterDifficulty === 'deadly'
          ? ['boss_minions', 'boss_minions', 'solo', 'squad', 'skirmish']
          : ['boss_minions', 'squad', 'squad', 'skirmish', 'solo', 'horde'];
    shape = pick(bag);
  }

  // Build candidate pool honoring Creature Type -> Environment -> full fallback
  const typeFiltered = ALL_CREATURES.filter((c) => matchesCreatureTypeFilter(c, opts.encounterCreatureType));
  const envAndType = typeFiltered.filter((c) => creatureMatchesEnv(c, opts.encounterEnv));
  const envOnly = ALL_CREATURES.filter((c) => creatureMatchesEnv(c, opts.encounterEnv));

  let basePool = envAndType;
  let filterNote = '';
  if (opts.encounterCreatureType !== 'Any' && envAndType.length < 2) {
    if (typeFiltered.length >= 1) {
      basePool = typeFiltered;
      filterNote = `Broadened ${opts.encounterCreatureType} pool beyond ${opts.encounterEnv}`;
    } else {
      basePool = envOnly.length >= 2 ? envOnly : ALL_CREATURES;
      filterNote = `No ${opts.encounterCreatureType} matches found; used ${opts.encounterEnv} pool`;
    }
  } else if (basePool.length < 2) {
    basePool = envOnly.length >= 2 ? envOnly : ALL_CREATURES;
  }

  // On interior/civilized environments, keep "Any" focused on plausible crews/troopers/scum/droids instead of stray stowaway beasts
  if (
    opts.encounterCreatureType === 'Any' &&
    (opts.encounterEnv === 'Ship' ||
      opts.encounterEnv === 'Base' ||
      opts.encounterEnv === 'Cantina' ||
      opts.encounterEnv === 'Spaceport')
  ) {
    const civilized = basePool.filter(
      (c) =>
        isTrooperOrGarrison(c) ||
        isScumOrSyndicate(c) ||
        c.creatureType.toLowerCase().includes('droid') ||
        c.creatureType.toLowerCase().includes('construct') ||
        isGenuineForceUser(c)
    );
    if (civilized.length >= 6) basePool = civilized;
  }

  // Apply sensible CR/XP floor for party level so high-level fights don't get CR 0 padding
  const minFloor = creatureFloorXp(level);
  const floored = basePool.filter((c) => c.xp >= minFloor);
  const pool = floored.length >= 2 ? floored : basePool;

  // Score helper: prefers adjusted XP right near target budget (slight under preferred over huge over)
  const scoreAdj = (adj: number, target: number): number => {
    const ratio = adj / Math.max(1, target);
    const diff = Math.abs(ratio - 1);
    const overPenalty = ratio > 1.08 ? (ratio - 1.08) * 1.6 : 0;
    return diff + overPenalty;
  };

  interface Plan {
    score: number;
    entries: { tpl: (typeof ALL_CREATURES)[number]; count: number }[];
  }

  const pickBestPlan = (plans: Plan[]): Plan | null => {
    if (plans.length === 0) return null;
    plans.sort((a, b) => a.score - b.score);
    const bestScore = plans[0].score;
    const closeBand = plans.filter((p) => p.score <= bestScore + 0.14).slice(0, 6);
    return pick(closeBand);
  };

  const compatibleWith = (anchor: (typeof ALL_CREATURES)[number]) => {
    const fam = creatureFamily(anchor);
    const sameFam = pool.filter((c) => c.name !== anchor.name && creatureFamily(c) === fam);
    return sameFam.length >= 1 ? sameFam : pool.filter((c) => c.name !== anchor.name);
  };

  const buildSolo = (): Plan[] => {
    const mult = encounterMultiplier(1, partySize);
    return pool
      .map((tpl) => {
        const adj = tpl.xp * mult;
        return { score: scoreAdj(adj, budget), entries: [{ tpl, count: 1 }] };
      })
      .sort((a, b) => a.score - b.score)
      .slice(0, 12);
  };

  const buildHorde = (): Plan[] => {
    const minN = partySize <= 2 ? 4 : partySize >= 6 ? 6 : 5;
    const maxN = partySize <= 2 ? 6 : partySize >= 6 ? 10 : 8;
    const plans: Plan[] = [];
    for (const tpl of pool) {
      if (tpl.xp <= 0) continue;
      for (let n = minN; n <= maxN; n++) {
        const adj = tpl.xp * n * encounterMultiplier(n, partySize);
        if (adj >= budget * 0.55 && adj <= budget * 1.45) {
          plans.push({ score: scoreAdj(adj, budget), entries: [{ tpl, count: n }] });
        }
      }
    }
    if (plans.length === 0) {
      // Relax lower bound slightly so low-XP or very high-level pools still find a clean wave
      for (const tpl of pool) {
        if (tpl.xp <= 0) continue;
        for (let n = 4; n <= 12; n++) {
          const adj = tpl.xp * n * encounterMultiplier(n, partySize);
          plans.push({ score: scoreAdj(adj, budget), entries: [{ tpl, count: n }] });
        }
      }
    }
    return plans.sort((a, b) => a.score - b.score).slice(0, 16);
  };

  const buildSquad = (): Plan[] => {
    const minN = partySize <= 2 ? 2 : partySize >= 6 ? 4 : 3;
    const maxN = partySize <= 2 ? 4 : partySize >= 6 ? 6 : 5;
    const plans: Plan[] = [];

    // Option A: Uniform squad (e.g., 4x Stormtroopers)
    for (const tpl of pool) {
      for (let n = minN; n <= maxN; n++) {
        const adj = tpl.xp * n * encounterMultiplier(n, partySize);
        if (adj >= budget * 0.65 && adj <= budget * 1.35) {
          plans.push({ score: scoreAdj(adj, budget) + 0.03, entries: [{ tpl, count: n }] });
        }
      }
    }

    // Option B: 1 Sergeant / Specialist + (minN-1 .. maxN-1) matched troopers
    const sorted = [...pool].sort((a, b) => b.xp - a.xp);
    for (const leader of sorted) {
      if (leader.xp * encounterMultiplier(3, partySize) > budget * 0.85) continue;
      const mates = compatibleWith(leader).filter((m) => m.xp < leader.xp && m.xp >= leader.xp * 0.15);
      for (const mate of mates.slice(0, 10)) {
        for (let mCount = Math.max(2, minN - 1); mCount <= maxN - 1; mCount++) {
          const total = 1 + mCount;
          const adj = (leader.xp + mate.xp * mCount) * encounterMultiplier(total, partySize);
          if (adj >= budget * 0.65 && adj <= budget * 1.3) {
            plans.push({
              score: scoreAdj(adj, budget),
              entries: [
                { tpl: leader, count: 1 },
                { tpl: mate, count: mCount },
              ],
            });
          }
        }
      }
    }
    return plans.sort((a, b) => a.score - b.score).slice(0, 18);
  };

  const buildBossMinions = (): Plan[] => {
    const minM = partySize <= 2 ? 2 : 2;
    const maxM = partySize <= 2 ? 3 : partySize >= 6 ? 5 : 4;
    const plans: Plan[] = [];
    const sorted = [...pool].sort((a, b) => b.xp - a.xp);

    for (const boss of sorted) {
      const approxRawShare = boss.xp * encounterMultiplier(3, partySize);
      if (approxRawShare < budget * 0.35 || approxRawShare > budget * 0.92) continue;
      const mates = compatibleWith(boss).filter((m) => m.xp <= boss.xp * 0.55 && m.xp >= boss.xp * 0.08);
      const matePool = mates.length > 0 ? mates : pool.filter((m) => m.name !== boss.name && m.xp < boss.xp);
      for (const minion of matePool.slice(0, 12)) {
        for (let mCount = minM; mCount <= maxM; mCount++) {
          const total = 1 + mCount;
          const adj = (boss.xp + minion.xp * mCount) * encounterMultiplier(total, partySize);
          if (adj >= budget * 0.7 && adj <= budget * 1.3) {
            plans.push({
              score: scoreAdj(adj, budget),
              entries: [
                { tpl: boss, count: 1 },
                { tpl: minion, count: mCount },
              ],
            });
          }
        }
      }
    }
    return plans.sort((a, b) => a.score - b.score).slice(0, 18);
  };

  const buildSkirmish = (): Plan[] => {
    const plans: Plan[] = [];
    for (const a of pool) {
      const buddies = compatibleWith(a).filter(
        (b) => b.xp >= a.xp * 0.4 && b.xp <= a.xp * 1.0 && b.name !== a.name
      );
      for (const b of buddies.slice(0, 8)) {
        for (let ca = 1; ca <= 3; ca++) {
          for (let cb = 1; cb <= 3; cb++) {
            const total = ca + cb;
            if (total < 2 || total > (partySize >= 6 ? 6 : 5)) continue;
            const adj = (a.xp * ca + b.xp * cb) * encounterMultiplier(total, partySize);
            if (adj >= budget * 0.7 && adj <= budget * 1.3) {
              plans.push({
                score: scoreAdj(adj, budget),
                entries: [
                  { tpl: a, count: ca },
                  { tpl: b, count: cb },
                ],
              });
            }
          }
        }
      }
    }
    return plans.sort((a, b) => a.score - b.score).slice(0, 18);
  };

  let chosenShape: ConcreteShape = shape;
  let plan: Plan | null = null;

  const tryShape = (s: ConcreteShape): Plan | null => {
    switch (s) {
      case 'solo':
        return pickBestPlan(buildSolo());
      case 'boss_minions':
        return pickBestPlan(buildBossMinions());
      case 'squad':
        return pickBestPlan(buildSquad());
      case 'horde':
        return pickBestPlan(buildHorde());
      case 'skirmish':
        return pickBestPlan(buildSkirmish());
    }
  };

  plan = tryShape(shape);
  if (!plan) {
    // Sensible fallback cascade when a narrow type/CR pool can't fill the exact shape
    const fallbacks: ConcreteShape[] = ['squad', 'skirmish', 'boss_minions', 'horde', 'solo'];
    for (const fb of fallbacks) {
      if (fb === shape) continue;
      plan = tryShape(fb);
      if (plan) {
        chosenShape = fb;
        break;
      }
    }
  }

  // Final safety net: single closest creature from pool
  if (!plan) {
    const closest = [...pool].sort(
      (a, b) => Math.abs(a.xp - budget) - Math.abs(b.xp - budget)
    )[0];
    plan = { score: 0, entries: [{ tpl: closest, count: 1 }] };
    chosenShape = 'solo';
  }

  const enemies: EncounterEnemy[] = plan.entries
    .sort((a, b) => b.tpl.xp - a.tpl.xp)
    .map((entry) => toEncounterEnemy(entry.tpl, entry.count));

  const count = enemies.reduce((sum, e) => sum + e.count, 0);
  const raw = enemies.reduce((sum, e) => sum + e.xpEach * e.count, 0);
  const mult = encounterMultiplier(count, partySize);
  const adjusted = Math.round(raw * mult);
  const actualRating = rateEncounter(adjusted, partySize, level);

  const opener = pick(READ_ALOUD_OPENERS);
  const twist = pick(TERRAIN_TWISTS);
  const escalation = pick(ROUND_ESCALATIONS);
  const objective = pick(ENCOUNTER_OBJECTIVES);
  const parley = pick(PARLEY_OR_ESCAPE_OPTIONS);
  const loot = pick(QUICK_LOOT_DROPS);
  const diffLabel = opts.encounterDifficulty.charAt(0).toUpperCase() + opts.encounterDifficulty.slice(1);
  const shapeLabel = SHAPE_LABELS[chosenShape];

  const title = `${opts.encounterEnv} ${pick(SHAPE_TITLE_SUFFIX[chosenShape])}`;
  const subtitle = `${actualRating} ${shapeLabel} · ${partySize} PCs at Level ${level} (target ${diffLabel})`;
  const summary = `${opener} (${count} hostile${count === 1 ? '' : 's'}, ${raw.toLocaleString()} raw XP × ${mult} = ${adjusted.toLocaleString()} adjusted vs ${budget.toLocaleString()} budget).`;

  const markdown = [
    `### ${title}`,
    `*${subtitle} · Scum & Villainy*`,
    '',
    `> ${opener}`,
    '',
    `- **Shape:** ${shapeLabel} | **Actual Rating:** ${actualRating} (target ${diffLabel})`,
    `- **XP Budget:** ${budget.toLocaleString()} | **Raw XP:** ${raw.toLocaleString()} | **Multiplier:** ×${mult} | **Adjusted XP:** ${adjusted.toLocaleString()}`,
    ...enemies.map(
      (e) => `- **${e.count}x ${e.name}** (CR ${e.cr}, AC ${e.ac}, HP ${e.hp}, ${e.xpEach.toLocaleString()} XP each) — ${e.signatureAction}`
    ),
    `- **Terrain Twist:** ${twist}`,
    `- **Escalation:** ${escalation}`,
    `- **Objective:** ${objective}`,
    `- **Parley / Escape:** ${parley}`,
    `- **Quick Loot Drop:** ${loot}`,
  ].join('\n');

  const metaTags = [opts.encounterEnv, shapeLabel, `${count} hostile${count === 1 ? '' : 's'}`, `×${mult} mult`];
  if (opts.encounterCreatureType !== 'Any') metaTags.push(opts.encounterCreatureType);

  return {
    title,
    subtitle,
    category: 'encounter',
    sourceBook: 'Scum & Villainy',
    summary,
    meta: metaTags,
    stats: [
      { label: 'Rating', value: actualRating },
      { label: 'Adjusted XP', value: `${adjusted.toLocaleString()} / ${budget.toLocaleString()}` },
      { label: 'Raw XP', value: `${raw.toLocaleString()} (×${mult})` },
      { label: 'Hostiles', value: String(count) },
    ],
    traitRows: [
      { label: 'Encounter Shape', value: `${shapeLabel}${filterNote ? ` · ${filterNote}` : ''}` },
      { label: 'Round Escalation', value: escalation },
      { label: 'Parley / Escape', value: parley },
      { label: 'Quick Loot Drop', value: loot },
    ],
    enemies,
    sections: [
      { heading: 'Terrain & Cover Twist', body: twist },
      { heading: 'Alternative Objective', body: objective },
    ],
    markdown,
  };
}

export function generateStarship(opts: GeneratorOptions): GeneratedPayload {
  const candidates = opts.shipSize !== 'Any' ? ALL_SHIP_SIZES.filter((s) => s.size === opts.shipSize) : ALL_SHIP_SIZES;
  const rule = pick(candidates.length > 0 ? candidates : ALL_SHIP_SIZES);
  const shieldCandidates =
    opts.shipShieldType !== 'Any' ? SHIELD_PROFILES.filter((s) => s.name === opts.shipShieldType) : SHIELD_PROFILES;
  const shield = pick(shieldCandidates.length > 0 ? shieldCandidates : SHIELD_PROFILES);

  const factionKeys = Object.keys(FACTION_SHIP_FLAVOR);
  const chosenFaction =
    opts.shipFaction !== 'Any' && FACTION_SHIP_FLAVOR[opts.shipFaction]
      ? opts.shipFaction
      : opts.shipFaction !== 'Any'
        ? opts.shipFaction
        : pick(factionKeys);
  const flavor = FACTION_SHIP_FLAVOR[chosenFaction] ?? FACTION_SHIP_FLAVOR.Independent;

  const name = `${pick(SHIP_PREFIXES)} ${pick(SHIP_NOUNS)}`;
  const manufacturer = pick(flavor.manufacturers);
  const tier = randInt(1, 3);
  const conMod = randInt(1, 4);
  const strMod = randInt(1, 4);
  const diceCount = rule.baseDiceCount + (tier - 1);
  const avgDie = rule.hullDieSides / 2 + 0.5;
  const hullMax = Math.round(rule.hullDieSides + (diceCount - 1) * avgDie + diceCount * conMod);
  const shieldMax = Math.round((rule.hullDieSides + (diceCount - 1) * avgDie + diceCount * strMod) * shield.capacityMult);
  const regenAvg = Math.max(2, Math.round(avgDie * shield.regenCoeff + strMod));
  const hd = rule.size === 'Tiny' ? null : pick(ALL_HYPERDRIVES);
  const hyperClass = hd ? `Class ${hd.classRating}` : 'None (Sublight only)';
  const reactor = pick(ALL_REACTORS_COUPLINGS.filter((r) => r.kind === 'Reactor'));
  const coupling = pick(ALL_REACTORS_COUPLINGS.filter((r) => r.kind === 'Power Coupling'));
  const ac = rule.baseAc + Math.floor(tier / 2);

  const weaponCount = rule.size === 'Tiny' ? 1 : rule.size === 'Gargantuan' ? 4 : rule.size === 'Huge' ? 3 : 2;
  const weapons = pickMany(ALL_SHIP_WEAPONS, weaponCount);
  const ordnance = pickMany(ALL_ORDNANCE_AMMO, rule.size === 'Tiny' ? 0 : rule.size === 'Gargantuan' ? 2 : 1);
  const mods = pickMany(ALL_SHIP_MODS, Math.min(rule.size === 'Gargantuan' ? 4 : 3, tier + 1));
  const usedSlots = mods.reduce((sum, m) => sum + m.slotCost, 0);
  const quirk = pick(SHIP_QUIRKS);

  const subtitle = `${chosenFaction} · ${rule.size} ${rule.role} · ${manufacturer}`;
  const summary = `${flavor.livery} Running ${shield.name} (${usedSlots}/${rule.modSlots} modification slots occupied).`;

  const traitRows = [
    { label: 'Faction & Crew', value: `${chosenFaction} — ${flavor.escortOrCrew}` },
    { label: 'Docking & Transponder', value: flavor.dockingNote },
    { label: 'Hull Dice', value: `${diceCount}d${rule.hullDieSides} + ${diceCount * conMod} (CON ${formatMod(10 + conMod * 2)})` },
    { label: 'Shield Profile', value: `${shield.name} · ${diceCount}d${rule.hullDieSides} (Regen ~${regenAvg} SP/die)` },
    { label: 'Reactor & Coupling', value: `${reactor.name} (${reactor.recovery}) · ${coupling.name}` },
    { label: 'Modification Slots', value: `${usedSlots} used / ${rule.modSlots} total (${Math.max(0, rule.modSlots - usedSlots)} open)` },
    { label: 'Crew, Cargo & Speed', value: `Min ${rule.minCrew} · ${rule.cargoBase} · ${rule.flyingSpeed} · ${hyperClass}` },
    ...(ordnance.length > 0
      ? [{ label: 'Loaded Ordnance', value: ordnance.map((o) => `${o.name} (${o.damage})`).join(', ') }]
      : []),
  ];

  const actionRows = weapons.map((w) => ({
    name: w.name,
    tag: w.damageType,
    detail: `${w.damage} ${w.damageType.toLowerCase()} · Range ${w.range} · ${w.properties}`,
  }));

  const markdown = [
    `### ${name}`,
    `*${subtitle} · Starships of the Galaxy*`,
    '',
    `- **AC** ${ac} | **Hull** ${hullMax} (${diceCount}d${rule.hullDieSides}) | **Shields** ${shieldMax} (${shield.name}) | **Mod Slots** ${usedSlots}/${rule.modSlots}`,
    ...traitRows.map((r) => `- **${r.label}:** ${r.value}`),
    ...weapons.map((w) => `- **Weapon:** ${w.name} (${w.damage} ${w.damageType}, ${w.range})`),
    ...mods.map((m) => `- **Mod (${m.slotCost} slots):** ${m.name} — ${m.effect}`),
    `- **Quirk:** ${quirk}`,
  ].join('\n');

  return {
    title: name,
    subtitle,
    category: 'starship',
    sourceBook: 'Starships of the Galaxy',
    summary,
    meta: [chosenFaction, `${rule.size} Frame`, `Tier ${tier}`, `Hyperdrive ${hyperClass}`],
    propertyTags: [...flavor.typicalGear, ...mods.map((m) => `${m.name} (${m.slotCost})`)],
    stats: [
      { label: 'AC', value: String(ac) },
      { label: 'Hull Points', value: String(hullMax) },
      { label: 'Shield Points', value: String(shieldMax) },
      { label: 'Mod Slots', value: `${usedSlots}/${rule.modSlots}` },
    ],
    traitRows,
    actionRows,
    sections: [
      { heading: 'Installed Modifications', items: mods.map((m) => `${m.name} (${m.category}, ${m.slotCost} slots): ${m.effect}`) },
      { heading: 'Shield Regeneration Note', body: shield.notes },
      { heading: 'Active Crew Deployments', items: SHIP_DEPLOYMENTS.map((d) => `${d.name} (${d.primarySkills}): ${d.keyAction}`) },
      { heading: 'Mechanical Quirk', body: quirk },
    ],
    markdown,
  };
}

export function generatePower(opts: GeneratorOptions): GeneratedPayload {
  let pool = ALL_POWERS;
  if (opts.powerTradition !== 'any') {
    pool = pool.filter((p) => p.tradition === opts.powerTradition);
  }
  if (opts.powerAlignment !== 'any' && opts.powerTradition !== 'Tech') {
    pool = pool.filter((p) => p.alignment === opts.powerAlignment || p.tradition === 'Tech');
  }
  if (opts.powerLevelBand === '0') {
    pool = pool.filter((p) => p.level === 0);
  } else if (opts.powerLevelBand === 'low') {
    pool = pool.filter((p) => p.level >= 1 && p.level <= 2);
  } else if (opts.powerLevelBand === 'mid') {
    pool = pool.filter((p) => p.level >= 3 && p.level <= 5);
  } else if (opts.powerLevelBand === 'high') {
    pool = pool.filter((p) => p.level >= 6);
  }
  if (opts.powerDamageType !== 'Any') {
    const targetDmg = opts.powerDamageType.toLowerCase();
    const byDmg = pool.filter((p) => (p.damageType ?? '').toLowerCase() === targetDmg);
    if (byDmg.length > 0) pool = byDmg;
  }

  const p = pick(pool.length > 0 ? pool : ALL_POWERS);
  const lvlLabel = p.level === 0 ? 'At-Will' : `Level ${p.level}`;
  const pointCost = p.level === 0 ? '0 pts' : `${p.level + 1} pts`;
  const castLabel = p.tradition === 'Force' ? 'Force Points' : 'Tech Points';

  const traitRows = [
    { label: 'Casting Period', value: p.castingPeriod },
    { label: 'Range / Area', value: p.range },
    { label: 'Duration', value: `${p.duration}${p.concentration ? ' (Concentration)' : ''}` },
    { label: 'Alignment / School', value: p.alignment },
    ...(p.damageType ? [{ label: 'Damage Type', value: p.damageType }] : []),
  ];

  const tip =
    p.damageType === 'Ion'
      ? 'Priority pick against battle droids, shield generators, and powered enemy gear.'
      : p.concentration
        ? 'Pair with cover or high CON saves; enemy sharpshooters often focus concentrating casters.'
        : p.level === 0
          ? 'Reliable fallback option that preserves Force/Tech point reserves across long fights.'
          : 'Can be upcast by spending extra Force/Tech points when scaling damage or duration.';

  const markdown = [
    `### ${p.name}`,
    `*${lvlLabel} ${p.tradition} Power · ${p.alignment} · Player's Handbook*`,
    '',
    `- **${castLabel}:** ${pointCost} | **Period:** ${p.castingPeriod} | **Range:** ${p.range} | **Duration:** ${p.duration}${p.concentration ? ' (C)' : ''}`,
    p.damageType ? `- **Damage Type:** ${p.damageType}` : '',
    `- **Effect:** ${p.summary}`,
    `- **Tactical Tip:** ${tip}`,
  ].filter(Boolean).join('\n');

  return {
    title: p.name,
    subtitle: `${lvlLabel} ${p.tradition} Power · ${p.alignment}`,
    category: 'power',
    sourceBook: "Player's Handbook",
    summary: p.summary,
    meta: [p.tradition, p.alignment, lvlLabel, p.concentration ? 'Concentration' : 'Direct/Active'],
    propertyTags: p.damageType ? [p.damageType, p.castingPeriod] : [p.castingPeriod],
    stats: [
      { label: 'Level', value: lvlLabel },
      { label: 'Point Cost', value: pointCost },
      { label: 'Range', value: p.range.split(' (')[0] },
      { label: 'Concentration', value: p.concentration ? 'Yes' : 'No' },
    ],
    traitRows,
    sections: [
      { heading: 'Rules Summary', body: p.summary },
      { heading: 'Tactical Tip', body: tip },
    ],
    markdown,
  };
}

export function generateDowntime(opts: GeneratorOptions): GeneratedPayload {
  const pool =
    opts.downtimeActivity !== 'Any'
      ? ALL_DOWNTIME_ACTIVITIES.filter((d) => d.name === opts.downtimeActivity)
      : ALL_DOWNTIME_ACTIVITIES;
  const dt = pick(pool.length > 0 ? pool : ALL_DOWNTIME_ACTIVITIES);
  const rolledOutcome = pick(dt.outcomes);
  const complication = pick(dt.complications);
  const hook = pick(JOB_HOOKS);
  const clientFaction = opts.downtimeFaction !== 'Any' ? opts.downtimeFaction : pick(UNIFIED_FACTIONS);
  const riskLabel = opts.downtimeRisk === 'low' ? 'Low Risk (Quiet Port)' : opts.downtimeRisk === 'high' ? 'High Risk (Underlevel)' : 'Standard Risk (Trade Hub)';
  const dcMod = opts.downtimeRisk === 'low' ? -2 : opts.downtimeRisk === 'high' ? 2 : 0;
  const payoutBonus = opts.downtimeRisk === 'low' ? '0.75× payout' : opts.downtimeRisk === 'high' ? '1.5× payout' : '1× payout';
  const patron = `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)} (${pick(ALL_SPECIES).name}, ${clientFaction})`;

  const markdown = [
    `### ${dt.name}`,
    `*Wretched Hives Downtime · ${riskLabel} · Client: ${patron}*`,
    '',
    `- **Time:** ${dt.timeRequired} | **Cost:** ${dt.creditCost} | **Check:** ${dt.primaryCheck} (DC shift ${dcMod >= 0 ? `+${dcMod}` : dcMod})`,
    `- **Payout Scale:** ${payoutBonus}`,
    `- **Sample Result (${rolledOutcome.dc}):** ${rolledOutcome.result}`,
    `- **Complication:** ${complication}`,
    `- **Optional Side Lead (${hook.title}):** ${hook.detail}`,
  ].join('\n');

  return {
    title: `${dt.name} — Session Beat`,
    subtitle: `${riskLabel} · Client: ${patron}`,
    category: 'downtime',
    sourceBook: 'Wretched Hives',
    summary: `Requires ${dt.timeRequired} and ${dt.creditCost}. Primary check: ${dt.primaryCheck} (${payoutBonus}).`,
    meta: [clientFaction, dt.timeRequired, riskLabel.split(' (')[0]],
    stats: [
      { label: 'Duration', value: dt.timeRequired.split(' (')[0] },
      { label: 'Check', value: dt.primaryCheck.split(',')[0].split('/')[0].trim() },
      { label: 'DC Shift', value: dcMod === 0 ? '±0' : dcMod > 0 ? `+${dcMod}` : `${dcMod}` },
      { label: 'Reward', value: payoutBonus.split(' ')[0] },
    ],
    traitRows: [
      { label: 'Client / Contact', value: patron },
      { label: 'Complication', value: complication },
      { label: 'Rolled Preview', value: `${rolledOutcome.dc}: ${rolledOutcome.result}` },
    ],
    sections: [
      { heading: 'Full Resolution Table', table: dt.outcomes.map((o) => ({ label: o.dc, value: o.result })) },
      { heading: 'Connected Job Hook', body: `${hook.title} — ${hook.detail}` },
    ],
    markdown,
  };
}

export function generateCantina(opts: GeneratorOptions): GeneratedPayload {
  const name = `${pick(CANTINA_PREFIXES)} ${pick(CANTINA_NOUNS)}`;
  const faction = opts.cantinaFaction !== 'Any' ? opts.cantinaFaction : pick(UNIFIED_FACTIONS);
  const vibeLabel = opts.cantinaVibe !== 'Any' ? opts.cantinaVibe : pick(['Spaceport Dive', 'Upper-Tier Lounge', 'Underlevel Den', 'Mining Outpost', 'Orbital Station']);
  const vibeDetail = pick(CANTINA_VIBES);
  const whSub = pickMany(ALL_WH_SUBSTANCES, 1).map((s) => `${s.name} (Wretched Hives house pour / spice)`);
  const drinks = [...pickMany(CANTINA_DRINKS, 2), ...whSub];
  const entertainment = pick(CANTINA_ENTERTAINMENT);
  const rumors = pickMany(CANTINA_RUMORS, 2);
  const hook = pick(JOB_HOOKS);
  const keeper = `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)} (${pick(ALL_SPECIES).name})`;
  const patron = `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)} (${pick(ALL_SPECIES).name}, ${faction})`;
  const buyIn = `${pick([25, 50, 100, 250])} cr`;
  const securityDc = `DC ${randInt(12, 15)}`;

  const subtitle = `${vibeLabel} · ${faction} Presence · Run by ${keeper}`;
  const summary = `${vibeDetail}. ${entertainment}.`;

  const traitRows = [
    { label: 'Security & House Rule', value: `Weapons checked at door (${securityDc} Sleight of Hand to sneak a hold-out)` },
    { label: 'Notable Patron', value: `${patron} — sitting near the back booth watching the door` },
    { label: 'Sabacc / Pazaak Buy-In', value: buyIn },
  ];

  const markdown = [
    `### ${name}`,
    `*${subtitle} · Wretched Hives*`,
    '',
    `- **Atmosphere:** ${vibeDetail}`,
    `- **Entertainment:** ${entertainment}`,
    ...traitRows.map((r) => `- **${r.label}:** ${r.value}`),
    `- **House Pours:** ${drinks.join(' · ')}`,
    `- **Job Lead (${hook.title}):** ${hook.detail}`,
    ...rumors.map((r) => `- **Rumor:** ${r}`),
  ].join('\n');

  return {
    title: name,
    subtitle,
    category: 'cantina',
    sourceBook: 'Wretched Hives',
    summary,
    meta: [vibeLabel, faction, `Sabacc ${buyIn}`],
    stats: [
      { label: 'Cover Charge', value: `${pick([0, 5, 10, 15])} cr` },
      { label: 'Sabacc Buy-In', value: buyIn },
      { label: 'Smuggle DC', value: securityDc },
      { label: 'Rumors', value: `${rumors.length} leads` },
    ],
    traitRows,
    sections: [
      { heading: 'Featured Job Hook', body: `${hook.title} — ${hook.detail}` },
      { heading: 'House Menu', items: drinks },
      { heading: 'Overheard Rumors', items: rumors },
    ],
    markdown,
  };
}

export function generateMandalorian(opts: GeneratorOptions): GeneratedPayload {
  const clan = opts.mandoClan !== 'Any' ? opts.mandoClan : pick(MANDO_CLAN_NAMES);
  const sig = CLAN_SIGNATURES[clan];
  const posture =
    opts.mandoPosture !== 'Any'
      ? MANDO_POSTURES.find((p) => p.id === opts.mandoPosture) ?? pick(MANDO_POSTURES)
      : sig
        ? MANDO_POSTURES.find((p) => p.id === sig.defaultPostureId) ?? pick(MANDO_POSTURES)
        : pick(MANDO_POSTURES);
  const isMaul = posture.id === 'shadow-collective';
  const isDeathWatch = posture.id === 'death-watch';
  const isOrdo = posture.id === 'clan-ordo' || clan === 'Clan Ordo';

  const resolvedClan =
    opts.mandoClan !== 'Any'
      ? opts.mandoClan
      : isMaul || isDeathWatch
        ? 'Clan Vizsla'
        : isOrdo
          ? 'Clan Ordo'
          : clan;
  const resolvedSig = CLAN_SIGNATURES[resolvedClan];

  const homeworld =
    opts.mandoHomeworld !== 'Any'
      ? opts.mandoHomeworld
      : isMaul
        ? 'Mandalore (O-7)'
        : isDeathWatch
          ? 'Concordia (O-7)'
          : resolvedSig?.defaultHomeworld ?? pick(MANDO_HOMEWORLDS);

  const signet = isMaul
    ? 'Horned Zabrak / Vizsla Crest (Shadow Collective)'
    : resolvedSig?.defaultSignet ?? pick(MANDO_SIGNETS);
  const motto = isMaul
    ? 'Strength decides the throne — the Darksaber answers only to power.'
    : resolvedSig?.defaultMotto ?? pick(MANDO_MOTTOS);
  const scheme = isMaul
    ? { colors: 'Mauldalorian Crimson & Horned Obsidian', meaning: 'Shadow Collective — allegiance forged under Maul' }
    : isDeathWatch
      ? { colors: 'Death Watch Slate Blue & Black', meaning: 'Clan Vizsla — militant restoration of the old ways' }
      : resolvedSig?.defaultColors ?? pick(MANDO_COLOR_SCHEMES);
  const stronghold = isMaul
    ? 'Shadow Collective spire command room overlooking Sundari’s glassed docks and detention vaults.'
    : resolvedSig?.defaultStronghold ?? pick(MANDO_STRONGHOLDS);
  const hook = isMaul
    ? 'Supporters of Clan Vizsla and Maul’s Super Commandos clash over a hidden Darksaber-era weapons cache beneath Sundari.'
    : resolvedSig?.defaultHook ?? pick(MANDO_HOOKS);

  const primaryWeapon = isOrdo
    ? MANDO_WEAPONS.find((w) => w.name.includes('Ordo')) ?? pick(MANDO_WEAPONS)
    : isMaul
      ? MANDO_WEAPONS.find((w) => w.name.includes('Darksaber')) ?? pick(MANDO_WEAPONS)
      : pick(MANDO_WEAPONS);
  const secondaryWeapon = pick(MANDO_WEAPONS.filter((w) => w.name !== primaryWeapon.name));
  const modules = pickMany(MANDO_ARMOR_MODULES, opts.mandoFocus === 'squad' ? 2 : 3);
  const warriorName = `${pick(FIRST_NAMES)} ${resolvedClan.replace('Clan ', '')}`;
  const isSquad = opts.mandoFocus === 'squad';
  const isClan = opts.mandoFocus === 'clan';

  const title = isClan
    ? `${resolvedClan} — ${posture.label}`
    : isSquad
      ? `${resolvedClan} ${isMaul ? 'Super Commando Squad' : isDeathWatch ? 'Death Watch Strike Team' : 'Fireteam'}`
      : `${warriorName} (${resolvedClan})`;
  const subtitle = `${posture.label} · ${homeworld} · ${scheme.colors}`;
  const summary = isClan
    ? `${posture.creedNote} Banner signet: ${signet.split(' (')[0]}.`
    : isSquad
      ? `Three-warrior ${posture.label.toLowerCase()} strike unit staging from ${homeworld}. ${posture.creedNote}`
      : `Armored in ${scheme.colors.toLowerCase()} beskar-alloy (${scheme.meaning.toLowerCase()}). ${motto}`;

  const enemies: EncounterEnemy[] = isSquad
    ? [
        {
          name: `${resolvedClan} ${isMaul ? 'Super Commando Captain' : isDeathWatch ? 'Death Watch Officer' : 'Sergeant'}`,
          count: 1,
          cr: '4',
          xpEach: 1100,
          ac: 18,
          hp: 68,
          role: 'Team Leader / Beskar',
          signatureAction: `${primaryWeapon.name}: ${primaryWeapon.detail.split(';')[0]}`,
        },
        {
          name: `${resolvedClan} ${isMaul ? 'Super Commando' : isDeathWatch ? 'Death Watch Raider' : 'Striker'}`,
          count: 2,
          cr: '2',
          xpEach: 450,
          ac: 16,
          hp: 42,
          role: 'Jetpack Skirmisher',
          signatureAction: `${modules[0].name}: ${modules[0].detail.split(';')[0]}`,
        },
      ]
    : [
        {
          name: warriorName,
          count: 1,
          cr: '3',
          xpEach: 700,
          ac: 17,
          hp: 58,
          role: posture.label,
          signatureAction: `${primaryWeapon.name}: ${primaryWeapon.detail.split(';')[0]}`,
        },
      ];

  const traitRows = [
    { label: 'Clan & Homeworld', value: `${resolvedClan} · ${homeworld}` },
    { label: 'Armor Colors & Meaning', value: `${scheme.colors} — ${scheme.meaning}` },
    { label: 'Signet', value: signet },
    { label: 'Helmet / Creed Rule', value: posture.helmetRule },
    { label: 'Clan Motto', value: motto },
  ];

  const actionRows = [
    { name: primaryWeapon.name, tag: 'Primary', detail: primaryWeapon.detail },
    { name: secondaryWeapon.name, tag: 'Backup', detail: secondaryWeapon.detail },
    ...modules.map((m) => ({ name: m.name, tag: m.slot, detail: m.detail })),
  ];

  const markdown = [
    `### ${title}`,
    `*${subtitle} · Mandalorian Forge*`,
    '',
    ...traitRows.map((r) => `- **${r.label}:** ${r.value}`),
    '',
    ...actionRows.map((a) => `- **${a.name} (${a.tag}):** ${a.detail}`),
    `- **Stronghold:** ${stronghold}`,
    `- **Hook:** ${hook}`,
  ].join('\n');

  return {
    title,
    subtitle,
    category: 'mandalorian',
    sourceBook: 'Mandalorian Forge',
    summary,
    meta: [clan, posture.label, homeworld.split(' (')[0], isSquad ? '3 Warriors' : isClan ? 'Clan Profile' : 'Solo Loadout'],
    propertyTags: ['Beskar-Weave', ...modules.map((m) => m.slot)],
    stats: [
      { label: 'Armor Class', value: isSquad ? '16–18' : '17' },
      { label: 'Homeworld', value: homeworld.split(' (')[0] },
      { label: 'Modules', value: String(modules.length) },
      { label: 'Combatants', value: isSquad ? '3' : '1' },
    ],
    traitRows,
    actionRows,
    enemies,
    sections: [
      { heading: 'Covert / Stronghold', body: stronghold },
      { heading: 'Active Clan Hook', body: hook },
    ],
    markdown,
  };
}

export function generateRelic(opts: GeneratorOptions): GeneratedPayload {
  let pool = RELIC_ARTIFACTS;
  if (opts.relicAlignment !== 'any') {
    pool = pool.filter((r) => r.alignment === opts.relicAlignment);
  }
  if (opts.relicType !== 'any') {
    pool = pool.filter((r) => r.type === opts.relicType);
  }
  if (opts.relicEra !== 'Any') {
    const q = opts.relicEra.toLowerCase();
    const eraFiltered = pool.filter((r) => r.era.toLowerCase().includes(q));
    if (eraFiltered.length > 0) pool = eraFiltered;
  }

  const art = pick(pool.length > 0 ? pool : RELIC_ARTIFACTS);
  const owner = pick(RELIC_OWNERS);
  const container = pick(RELIC_CONTAINERS);
  const estValue = randInt(3, 18) * 500;
  const origin = art.originWorld || pick(RELIC_ORIGINS);

  const traitRows = [
    { label: 'Era & Origin', value: `${art.era} · ${origin}` },
    { label: 'Alignment & Type', value: `${art.alignment} · ${art.type}` },
    { label: 'Containment / Study DC', value: art.containmentDc },
    { label: 'Last Known Owner', value: owner },
    { label: 'Containment Housing', value: container },
  ];

  const actionRows = [
    { name: 'Active Mechanical Property', tag: art.type, detail: art.activeTrait },
    { name: 'Complication / Curse', tag: 'Hazard', detail: art.complication },
  ];

  const markdown = [
    `### ${art.name}`,
    `*${art.alignment} ${art.type} · ${art.era} · Sith & Ancient Relics*`,
    '',
    `> ${art.powerSummary}`,
    '',
    ...traitRows.map((r) => `- **${r.label}:** ${r.value}`),
    `- **Active Property:** ${art.activeTrait}`,
    `- **Complication / Curse:** ${art.complication}`,
    `- **Collector Value:** ~${estValue.toLocaleString()} cr`,
  ].join('\n');

  return {
    title: art.name,
    subtitle: `${art.alignment} ${art.type} · ${art.era}`,
    category: 'relic',
    sourceBook: 'Wretched Hives / Vault',
    summary: art.powerSummary,
    meta: [art.alignment, art.type, origin.split(' (')[0]],
    propertyTags: [art.containmentDc, art.type, 'Attunement / Study'],
    stats: [
      { label: 'Alignment', value: art.alignment.split(' ')[0] },
      { label: 'Form', value: art.type.split(' ')[0] },
      { label: 'Study DC', value: art.containmentDc.split(' ')[1] ? `DC ${art.containmentDc.split(' ')[1]}` : art.containmentDc },
      { label: 'Est. Value', value: `${estValue.toLocaleString()} cr` },
    ],
    traitRows,
    actionRows,
    sections: [
      { heading: 'Black-Market Buyers', body: `Shadow brokers on Nar Shaddaa or Coruscant underlevels will bid ${estValue.toLocaleString()}–${Math.round(estValue * 1.4).toLocaleString()} cr—expect rivals to tail the transaction.` },
      { heading: 'Force Resonance', body: art.alignment === 'Dark Side' ? 'Reads cold and sharp to Force-sensitives within 30 ft; triggers unease in beasts.' : art.alignment === 'Light Side' ? 'Warm quiet hum within 20 ft; steadies frantic minds during tense rests.' : 'Alien geometric cadence that faintly interferes with standard ship chronometers.' },
    ],
    markdown,
  };
}

export function generateByCategory(category: GeneratorCategory, opts: GeneratorOptions): GeneratedPayload {
  switch (category) {
    case 'npc':
      return generateNpc(opts);
    case 'planet':
      return generatePlanet(opts);
    case 'loot':
      return generateLoot(opts);
    case 'encounter':
      return generateEncounter(opts);
    case 'starship':
      return generateStarship(opts);
    case 'cantina':
      return generateCantina(opts);
    case 'power':
      return generatePower(opts);
    case 'downtime':
      return generateDowntime(opts);
    case 'mandalorian':
      return generateMandalorian(opts);
    case 'relic':
      return generateRelic(opts);
  }
}
