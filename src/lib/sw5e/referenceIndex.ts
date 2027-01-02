import type { GeneratedPayload, GeneratorCategory, Sw5eSourceBook } from '../../types';
import {
  SW5E_ARMOR,
  SW5E_BACKGROUNDS,
  SW5E_CLASSES,
  SW5E_DAMAGE_TYPES,
  SW5E_POWERS,
  SW5E_SPECIES,
  SW5E_WEAPONS,
} from './phbData';
import { SCUM_STAT_BLOCKS } from './scumData';
import {
  SHIELD_PROFILES,
  SHIP_DEPLOYMENTS,
  SHIP_MODIFICATIONS,
  SHIP_SIZE_RULES,
  STARSHIP_WEAPONS,
} from './starshipsData';
import {
  ARMOR_MATERIALS,
  CYBERNETIC_AUGMENTATIONS,
  DOWNTIME_ACTIVITIES,
  ENHANCED_MODS,
  ENHANCED_RARITIES,
  WEAPON_PROPERTY_DEFS,
} from './wretchedData';
import { SW5E_VARIANT_RULES } from './variantRulesData';
import {
  BOOK_PHB_ARMOR,
  BOOK_PHB_BACKGROUNDS,
  BOOK_PHB_CONDITIONS,
  BOOK_PHB_FEATS,
  BOOK_PHB_LIGHTSABER_FORMS,
  BOOK_PHB_MANEUVERS,
  BOOK_PHB_MASTERIES,
  BOOK_PHB_POWERS,
  BOOK_PHB_SPECIES,
  BOOK_PHB_STYLES,
  BOOK_PHB_VARIANTS,
  BOOK_PHB_WEAPONS,
  BOOK_SNV_CREATURES,
  BOOK_SOTG_EXTRAS,
  BOOK_SOTG_MODS,
  BOOK_SOTG_WEAPONS,
  BOOK_WH_ENHANCED_ITEMS,
  BOOK_WH_EXTRAS,
} from './books';

export type ReferenceCategory =
  | 'all'
  | 'species'
  | 'classes'
  | 'backgrounds'
  | 'force'
  | 'tech'
  | 'equipment'
  | 'enhanced'
  | 'starships'
  | 'creatures'
  | 'downtime'
  | 'rules';

export interface ReferenceEntry {
  id: string;
  category: Exclude<ReferenceCategory, 'all'>;
  saveCategory: GeneratorCategory;
  sourceBook: Sw5eSourceBook;
  title: string;
  subtitle: string;
  summary: string;
  searchText: string;
  rarity?: string;
  alignment?: string;
  powerLevel?: number;
  damageType?: string;
  crBand?: 'low' | 'mid' | 'high';
  meta: string[];
  propertyTags?: string[];
  stats: { label: string; value: string }[];
  traitRows?: { label: string; value: string }[];
  actionRows?: { name: string; tag?: string; detail: string }[];
  abilities?: GeneratedPayload['abilities'];
  sections: GeneratedPayload['sections'];
  markdown: string;
}

function normKey(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '').trim();
}

function slug(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'entry';
}

function mergeByKey<T>(primary: T[], extras: T[], getKey: (item: T) => string): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const item of primary) {
    const k = normKey(getKey(item));
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(item);
  }
  for (const item of extras) {
    const k = normKey(getKey(item));
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(item);
  }
  return out;
}

function buildEntries(): ReferenceEntry[] {
  const list: ReferenceEntry[] = [];
  const usedIds = new Set<string>();

  const pushUnique = (entry: ReferenceEntry) => {
    let finalId = entry.id;
    let n = 2;
    while (usedIds.has(finalId)) {
      finalId = `${entry.id}-${n}`;
      n += 1;
    }
    usedIds.add(finalId);
    list.push(finalId === entry.id ? entry : { ...entry, id: finalId });
  };

  // Merge PHB Species (verbatim book entries first, keep any extra hand-added species)
  const mergedSpecies = mergeByKey(BOOK_PHB_SPECIES, SW5E_SPECIES, (s) => s.name);
  for (const sp of mergedSpecies) {
    const md = [
      `### ${sp.name}`,
      `*Species · Player's Handbook*`,
      '',
      `- **Size:** ${sp.size} | **Speed:** ${sp.speed} | **Vision:** ${sp.vision}`,
      `- **Ability Score Increase:** ${sp.asi}`,
      `- **Languages:** ${sp.languages}`,
      ...sp.traits.map((t) => `- ${t}`),
    ].join('\n');

    pushUnique({
      id: `sp-${slug(sp.name)}`,
      category: 'species',
      saveCategory: 'npc',
      sourceBook: "Player's Handbook",
      title: sp.name,
      subtitle: `${sp.size} Species · ${sp.typicalHomeworld}`,
      summary: `ASI: ${sp.asi}. ${sp.traits[0] ?? ''}`,
      searchText: `${sp.name} ${sp.typicalHomeworld} ${sp.languages} ${sp.traits.join(' ')} ${sp.asi}`.toLowerCase(),
      meta: [sp.size, sp.speed, sp.vision],
      stats: [
        { label: 'Size', value: sp.size },
        { label: 'Speed', value: sp.speed },
        { label: 'Vision', value: sp.vision.split(' ')[0] },
        { label: 'Homeworld', value: sp.typicalHomeworld.split(' / ')[0] },
      ],
      traitRows: [
        { label: 'Ability Scores', value: sp.asi },
        { label: 'Languages', value: sp.languages },
        { label: 'Vision', value: sp.vision },
      ],
      sections: [{ heading: 'Species Traits', items: sp.traits }],
      markdown: md,
    });
  }

  // Classes & Archetypes (PHB)
  for (const cls of SW5E_CLASSES) {
    const md = [
      `### ${cls.name}`,
      `*${cls.role} · Player's Handbook*`,
      '',
      `- **Hit Die:** d${cls.hitDie} | **Primary:** ${cls.primary.toUpperCase()} | **Saves:** ${cls.saves}`,
      `- **Casting:** ${cls.casting}`,
      `- **Core Feature:** ${cls.coreFeature}`,
      `- **Archetypes:** ${cls.archetypes.join(', ')}`,
    ].join('\n');

    pushUnique({
      id: `cls-${slug(cls.name)}`,
      category: 'classes',
      saveCategory: 'npc',
      sourceBook: "Player's Handbook",
      title: cls.name,
      subtitle: `${cls.role} · Hit Die d${cls.hitDie}`,
      summary: cls.coreFeature,
      searchText: `${cls.name} ${cls.role} ${cls.casting} ${cls.archetypes.join(' ')} ${cls.coreFeature}`.toLowerCase(),
      meta: [`d${cls.hitDie}`, cls.casting, `Saves ${cls.saves}`],
      stats: [
        { label: 'Hit Die', value: `d${cls.hitDie}` },
        { label: 'Primary', value: cls.primary.toUpperCase() },
        { label: 'Saves', value: cls.saves },
        { label: 'Archetypes', value: String(cls.archetypes.length) },
      ],
      traitRows: [{ label: 'Casting Progression', value: cls.casting }],
      sections: [{ heading: 'Representative Archetypes', items: cls.archetypes }],
      markdown: md,
    });
  }

  // Backgrounds (PHB verbatim merged with extras)
  const bgMap = new Map(SW5E_BACKGROUNDS.map((b) => [normKey(b.name), b]));
  const mergedBgs = mergeByKey(
    BOOK_PHB_BACKGROUNDS.map((b) => {
      const existing = bgMap.get(normKey(b.name));
      return {
        name: b.name,
        skills: b.skills,
        toolsOrLanguages: b.toolsOrLanguages,
        feature: b.feature,
        trait: existing?.trait ?? '',
        ideal: existing?.ideal ?? '',
        flaw: existing?.flaw ?? '',
      };
    }),
    SW5E_BACKGROUNDS,
    (b) => b.name
  );
  for (const bg of mergedBgs) {
    const roleplayRows = [
      ...(bg.trait ? [{ label: 'Trait', value: bg.trait }] : []),
      ...(bg.ideal ? [{ label: 'Ideal', value: bg.ideal }] : []),
      ...(bg.flaw ? [{ label: 'Flaw', value: bg.flaw }] : []),
    ];
    pushUnique({
      id: `bg-${slug(bg.name)}`,
      category: 'backgrounds',
      saveCategory: 'npc',
      sourceBook: "Player's Handbook",
      title: bg.name,
      subtitle: `Background · Skills: ${bg.skills}`,
      summary: bg.feature,
      searchText: `${bg.name} ${bg.skills} ${bg.toolsOrLanguages} ${bg.feature} ${bg.trait} ${bg.ideal} ${bg.flaw}`.toLowerCase(),
      meta: ['Background', bg.skills],
      stats: [
        { label: 'Skills', value: bg.skills.split(',')[0] },
        { label: 'Source', value: 'PHB' },
        { label: 'Feature', value: 'Included' },
        { label: 'Bond Hook', value: roleplayRows.length > 0 ? 'Yes' : 'PHB' },
      ],
      traitRows: [
        { label: 'Skill Proficiencies', value: bg.skills },
        { label: 'Tools / Languages', value: bg.toolsOrLanguages },
      ],
      sections: [
        { heading: 'Feature', body: bg.feature },
        ...(roleplayRows.length > 0 ? [{ heading: 'Roleplay Prompts', table: roleplayRows }] : []),
      ],
      markdown: `### ${bg.name}\n*Background · Player's Handbook*\n\n- **Skills:** ${bg.skills}\n- **Tools/Languages:** ${bg.toolsOrLanguages}\n- **Feature:** ${bg.feature}`,
    });
  }

  // Force & Tech Powers (ALL 400 verbatim PHB powers + any extras)
  const mergedPowers = mergeByKey(BOOK_PHB_POWERS, SW5E_POWERS, (p) => `${p.tradition}:${p.name}`);
  for (const p of mergedPowers) {
    const lvlLabel = p.level === 0 ? 'At-Will' : `Level ${p.level}`;
    const pts = p.level === 0 ? '0 pts' : `${p.level + 1} pts`;
    pushUnique({
      id: `pwr-${p.tradition.toLowerCase()}-${slug(p.name)}`,
      category: p.tradition === 'Force' ? 'force' : 'tech',
      saveCategory: 'power',
      sourceBook: "Player's Handbook",
      title: p.name,
      subtitle: `${lvlLabel} ${p.tradition} Power · ${p.alignment}`,
      summary: p.summary,
      searchText: `${p.name} ${p.tradition} ${p.alignment} ${lvlLabel} ${p.damageType ?? ''} ${p.prerequisite ?? ''} ${p.summary}`.toLowerCase(),
      alignment: p.alignment,
      powerLevel: p.level,
      damageType: p.damageType,
      meta: [p.tradition, p.alignment, lvlLabel, p.concentration ? 'Concentration' : 'Non-concentration'],
      propertyTags: p.damageType ? [p.damageType, p.concentration ? 'Concentration' : 'Direct'] : p.concentration ? ['Concentration'] : undefined,
      stats: [
        { label: 'Level', value: lvlLabel },
        { label: 'Cost', value: pts },
        { label: 'Range', value: p.range.split(' (')[0] },
        { label: 'Period', value: p.castingPeriod.split(',')[0].replace('1 ', '') },
      ],
      traitRows: [
        ...(p.prerequisite ? [{ label: 'Prerequisite', value: p.prerequisite }] : []),
        { label: 'Casting Period', value: p.castingPeriod },
        { label: 'Range', value: p.range },
        { label: 'Duration', value: `${p.duration}${p.concentration ? ' (Concentration)' : ''}` },
        ...(p.damageType ? [{ label: 'Damage Type', value: p.damageType }] : []),
      ],
      sections: [{ heading: 'Effect', body: p.summary }],
      markdown: `### ${p.name}\n*${lvlLabel} ${p.tradition} Power · ${p.alignment}*\n\n${p.prerequisite ? `- **Prerequisite:** ${p.prerequisite}\n` : ''}- **Casting:** ${p.castingPeriod} | **Range:** ${p.range} | **Duration:** ${p.duration}${p.concentration ? ' (C)' : ''}\n- **Cost:** ${pts}${p.damageType ? ` | **Damage:** ${p.damageType}` : ''}\n- ${p.summary}`,
    });
  }

  // Core Weapons (ALL 70 verbatim PHB weapons + any extras)
  const mergedWeapons = mergeByKey(BOOK_PHB_WEAPONS, SW5E_WEAPONS, (w) => w.name);
  for (const w of mergedWeapons) {
    pushUnique({
      id: `wpn-${slug(w.name)}`,
      category: 'equipment',
      saveCategory: 'loot',
      sourceBook: "Player's Handbook",
      title: w.name,
      subtitle: `${w.family} · ${w.damage} ${w.damageType}`,
      summary: `Standard SW5E weapon priced at ${w.cost.toLocaleString()} credits (${w.weight}).`,
      searchText: `${w.name} ${w.family} ${w.damage} ${w.damageType} ${w.properties.join(' ')}`.toLowerCase(),
      damageType: w.damageType,
      meta: [w.family, `${w.cost.toLocaleString()} cr`, w.weight],
      propertyTags: w.properties,
      stats: [
        { label: 'Damage', value: w.damage },
        { label: 'Type', value: w.damageType },
        { label: 'Cost', value: `${w.cost.toLocaleString()} cr` },
        { label: 'Weight', value: w.weight },
      ],
      traitRows: [{ label: 'Properties', value: w.properties.join(', ') }],
      sections: [{ heading: 'Category', body: `${w.family}. Works with matching chassis modifications from Wretched Hives.` }],
      markdown: `### ${w.name}\n*${w.family} · Player's Handbook*\n\n- **Damage:** ${w.damage} ${w.damageType} | **Cost:** ${w.cost} cr | **Weight:** ${w.weight}\n- **Properties:** ${w.properties.join(', ')}`,
    });
  }

  // Core Armor & Shields (ALL 14 verbatim PHB armor/shields + any extras)
  const mergedArmor = mergeByKey(BOOK_PHB_ARMOR, SW5E_ARMOR, (a) => a.name);
  for (const a of mergedArmor) {
    pushUnique({
      id: `arm-${slug(a.name)}`,
      category: 'equipment',
      saveCategory: 'loot',
      sourceBook: "Player's Handbook",
      title: a.name,
      subtitle: `${a.category} · ${a.acFormula}`,
      summary: `Standard armor/shield priced at ${a.cost.toLocaleString()} credits (${a.weight}).`,
      searchText: `${a.name} ${a.category} ${a.acFormula} ${a.properties.join(' ')}`.toLowerCase(),
      meta: [a.category, `${a.cost.toLocaleString()} cr`, a.weight],
      propertyTags: a.properties[0] === 'None' ? undefined : a.properties,
      stats: [
        { label: 'AC', value: a.acFormula },
        { label: 'Cost', value: `${a.cost.toLocaleString()} cr` },
        { label: 'Weight', value: a.weight },
        { label: 'Class', value: a.category.split(' ')[0] },
      ],
      traitRows: [{ label: 'Properties', value: a.properties.join(', ') }],
      sections: [{ heading: 'Upgrades', body: 'Can be crafted in Wretched Hives alloys (Durafiber, Duranium, Fiberweave, Laminanium, or Beskar).' }],
      markdown: `### ${a.name}\n*${a.category} · Player's Handbook*\n\n- **AC:** ${a.acFormula} | **Cost:** ${a.cost} cr | **Weight:** ${a.weight}\n- **Properties:** ${a.properties.join(', ')}`,
    });
  }

  // Wretched Hives Appendix A Enhanced Items (1,495 verbatim items across ALL categories!)
  const whSeen = new Set<string>();
  for (const item of BOOK_WH_ENHANCED_ITEMS) {
    whSeen.add(normKey(item.name));
    const install = ENHANCED_RARITIES.find((r) => r.rarity === item.rarity)?.installTime ?? '1 day';
    pushUnique({
      id: `wh-${slug(item.kind)}-${slug(item.name)}`,
      category: 'enhanced',
      saveCategory: 'loot',
      sourceBook: 'Wretched Hives',
      title: item.name,
      subtitle: `${item.rarity} · ${item.slot}${item.attunement ? ' (Attunement)' : ''}`,
      summary: item.effect,
      searchText: `${item.name} ${item.kind} ${item.slot} ${item.rarity} ${item.effect}`.toLowerCase(),
      rarity: item.rarity,
      meta: [item.rarity, item.kind, item.slot],
      stats: [
        { label: 'Rarity', value: item.rarity },
        { label: 'Type', value: item.kind.split(' ')[0] },
        { label: 'Attunement', value: item.attunement ? 'Yes' : 'No' },
        { label: 'Install', value: item.kind === 'Cybernetic' || item.kind === 'Modification' ? install : 'Ready' },
      ],
      traitRows: [
        { label: 'Category / Slot', value: item.slot },
        ...(item.kind === 'Cybernetic'
          ? [{ label: 'Requirements', value: 'Biotech’s Tools proficiency; max implants = CON modifier (min 1)' }]
          : []),
      ],
      sections: [{ heading: 'Effect', body: item.effect }],
      markdown: `### ${item.name}\n*${item.rarity} ${item.slot}${item.attunement ? ' (requires attunement)' : ''} · Wretched Hives*\n\n${item.effect}`,
    });
  }

  // Keep any extra hand-crafted Wretched Hives mods/cybernetics not in Appendix A
  for (const mod of ENHANCED_MODS) {
    if (whSeen.has(normKey(mod.name))) continue;
    pushUnique({
      id: `emod-${slug(mod.name)}`,
      category: 'enhanced',
      saveCategory: 'loot',
      sourceBook: 'Wretched Hives',
      title: mod.name,
      subtitle: `${mod.rarity} ${mod.slot} Modification`,
      summary: mod.effect,
      searchText: `${mod.name} ${mod.slot} ${mod.rarity} ${mod.effect}`.toLowerCase(),
      rarity: mod.rarity,
      meta: [mod.rarity, `${mod.slot} slot`, 'Modifiable Chassis'],
      stats: [
        { label: 'Rarity', value: mod.rarity },
        { label: 'Slot Type', value: mod.slot.split(' ')[0] },
        { label: 'Source', value: 'Wretched Hives' },
        { label: 'Install', value: ENHANCED_RARITIES.find((r) => r.rarity === mod.rarity)?.installTime ?? '1 day' },
      ],
      sections: [{ heading: 'Modification Effect', body: mod.effect }],
      markdown: `### ${mod.name}\n*${mod.rarity} ${mod.slot} Modification · Wretched Hives*\n\n${mod.effect}`,
    });
  }

  for (const cyb of CYBERNETIC_AUGMENTATIONS) {
    if (whSeen.has(normKey(cyb.name))) continue;
    pushUnique({
      id: `cyb-${slug(cyb.name)}`,
      category: 'enhanced',
      saveCategory: 'loot',
      sourceBook: 'Wretched Hives',
      title: cyb.name,
      subtitle: `${cyb.rarity} ${cyb.slot} Cybernetic Augmentation`,
      summary: cyb.effect,
      searchText: `${cyb.name} cybernetic augmentation ${cyb.slot} ${cyb.rarity} ${cyb.effect}`.toLowerCase(),
      rarity: cyb.rarity,
      meta: [cyb.rarity, `${cyb.slot} implant`, `Install ${cyb.installTime}`],
      stats: [
        { label: 'Rarity', value: cyb.rarity },
        { label: 'Cost', value: `${cyb.cost.toLocaleString()} cr` },
        { label: 'Install', value: cyb.installTime },
        { label: 'Limit', value: 'CON mod' },
      ],
      traitRows: [
        { label: 'Implant Slot', value: cyb.slot },
        { label: 'Requirements', value: 'Biotech’s Tools proficiency; max implants = CON modifier (min 1)' },
      ],
      sections: [{ heading: 'Augmentation Effect', body: cyb.effect }],
      markdown: `### ${cyb.name}\n*${cyb.rarity} ${cyb.slot} Cybernetic · Wretched Hives*\n\n- **Cost:** ${cyb.cost} cr | **Install:** ${cyb.installTime}\n- ${cyb.effect}`,
    });
  }

  for (const mat of ARMOR_MATERIALS) {
    pushUnique({
      id: `mat-${slug(mat.name)}`,
      category: 'enhanced',
      saveCategory: 'loot',
      sourceBook: 'Wretched Hives',
      title: `${mat.name} (Armor Material)`,
      subtitle: `${mat.rarity} Material · ${mat.property}`,
      summary: mat.effect,
      searchText: `${mat.name} material armor ${mat.rarity} ${mat.property} ${mat.effect}`.toLowerCase(),
      rarity: mat.rarity,
      meta: [mat.rarity, `Cost ×${mat.costMult}`, mat.property],
      stats: [
        { label: 'Rarity', value: mat.rarity },
        { label: 'Cost Mult', value: `×${mat.costMult}` },
        { label: 'Property', value: mat.property.split(' ')[0] },
        { label: 'Source', value: 'WH Ch. 5' },
      ],
      sections: [{ heading: 'Material Effect', body: mat.effect }],
      markdown: `### ${mat.name}\n*${mat.rarity} Armor Material · Wretched Hives*\n\n- **Property:** ${mat.property} | **Cost Multiplier:** ×${mat.costMult}\n- ${mat.effect}`,
    });
  }

  // Starships of the Galaxy (ALL verbatim modifications & weapons merged with extras)
  for (const sz of SHIP_SIZE_RULES) {
    pushUnique({
      id: `shipsize-${sz.size.toLowerCase()}`,
      category: 'starships',
      saveCategory: 'starship',
      sourceBook: 'Starships of the Galaxy',
      title: `${sz.size} Starship Class`,
      subtitle: sz.role,
      summary: `Starts with ${sz.hullDice} Hull Dice, ${sz.shieldDice} Shield Dice, and ${sz.modSlots} base modification slots.`,
      searchText: `${sz.size} ${sz.role} hull shield ${sz.hullDice} ${sz.modSlots} starship`.toLowerCase(),
      meta: [sz.size, `${sz.modSlots} mod slots`, `Min crew: ${sz.minCrew}`],
      stats: [
        { label: 'Hull Dice', value: sz.hullDice },
        { label: 'Shield Dice', value: sz.shieldDice },
        { label: 'Mod Slots', value: String(sz.modSlots) },
        { label: 'Base AC', value: String(sz.baseAc) },
      ],
      traitRows: [
        { label: 'Minimum Crew', value: sz.minCrew },
        { label: 'Cargo Baseline', value: sz.cargoBase },
        { label: 'Flying / Turn Speed', value: `${sz.flyingSpeed} / ${sz.turnSpeed}` },
        { label: 'Fuel Capacity', value: sz.fuelCapacity },
      ],
      sections: [{ heading: 'Overview', body: `Standard ${sz.size} frame for ${sz.role.toLowerCase()} designs in Starships of the Galaxy.` }],
      markdown: `### ${sz.size} Starship Class\n*${sz.role} · Starships of the Galaxy*\n\n- **Hull Dice:** ${sz.hullDice} | **Shield Dice:** ${sz.shieldDice} | **Mod Slots:** ${sz.modSlots}\n- **Crew:** ${sz.minCrew} | **Base AC:** ${sz.baseAc} | **Cargo:** ${sz.cargoBase}`,
    });
  }

  const mergedShipMods = mergeByKey(BOOK_SOTG_MODS, SHIP_MODIFICATIONS, (m) => m.name);
  for (const mod of mergedShipMods) {
    pushUnique({
      id: `smod-${slug(mod.name)}`,
      category: 'starships',
      saveCategory: 'starship',
      sourceBook: 'Starships of the Galaxy',
      title: mod.name,
      subtitle: `${mod.category} Modification · ${mod.tier}`,
      summary: mod.effect,
      searchText: `${mod.name} ${mod.category} ${mod.tier} ${mod.effect} ship modification`.toLowerCase(),
      meta: [mod.category, mod.tier, `${mod.slotCost} mod slots`],
      stats: [
        { label: 'Category', value: mod.category },
        { label: 'Tier', value: mod.tier },
        { label: 'Slot Cost', value: `${mod.slotCost}` },
        { label: 'Source', value: 'SotG' },
      ],
      sections: [{ heading: 'Effect', body: mod.effect }],
      markdown: `### ${mod.name}\n*${mod.category} Ship Modification (${mod.tier})*\n\n- **Slot Cost:** ${mod.slotCost}\n- ${mod.effect}`,
    });
  }

  for (const sh of SHIELD_PROFILES) {
    pushUnique({
      id: `shield-${slug(sh.name)}`,
      category: 'starships',
      saveCategory: 'starship',
      sourceBook: 'Starships of the Galaxy',
      title: sh.name,
      subtitle: 'Starship Shield Generator Profile',
      summary: sh.notes,
      searchText: `${sh.name} shield regen capacity starship ${sh.notes}`.toLowerCase(),
      meta: [`Pool ×${sh.capacityMult}`, `Regen ×${sh.regenCoeff}`],
      stats: [
        { label: 'Capacity Mult', value: `×${sh.capacityMult}` },
        { label: 'Regen Rate', value: `×${sh.regenCoeff}` },
        { label: 'Type', value: 'Shield' },
        { label: 'Source', value: 'SotG' },
      ],
      sections: [{ heading: 'Regeneration Notes', body: sh.notes }],
      markdown: `### ${sh.name}\n*Starship Shield Profile · Starships of the Galaxy*\n\n- **Capacity Mult:** ×${sh.capacityMult} | **Regen Rate:** ×${sh.regenCoeff}\n- ${sh.notes}`,
    });
  }

  for (const role of SHIP_DEPLOYMENTS) {
    pushUnique({
      id: `dep-${slug(role.name)}`,
      category: 'starships',
      saveCategory: 'starship',
      sourceBook: 'Starships of the Galaxy',
      title: `${role.name} (Deployment)`,
      subtitle: `Crew Role · ${role.focus}`,
      summary: role.keyAction,
      searchText: `${role.name} deployment crew role ${role.primarySkills} ${role.focus} ${role.keyAction}`.toLowerCase(),
      meta: ['Deployment', role.primarySkills],
      stats: [
        { label: 'Focus', value: role.focus.split(' ')[0] },
        { label: 'Role', value: role.name },
        { label: 'Book', value: 'SotG' },
        { label: 'Action', value: 'Combat' },
      ],
      traitRows: [{ label: 'Primary Skills', value: role.primarySkills }],
      sections: [{ heading: 'Key Combat Action', body: role.keyAction }],
      markdown: `### ${role.name} Deployment\n*Crew Role · Starships of the Galaxy*\n\n- **Skills:** ${role.primarySkills}\n- **Focus:** ${role.focus}\n- ${role.keyAction}`,
    });
  }

  const mergedShipWeapons = mergeByKey(BOOK_SOTG_WEAPONS, STARSHIP_WEAPONS, (w) => w.name);
  for (const sw of mergedShipWeapons) {
    pushUnique({
      id: `swpn-${slug(sw.name)}`,
      category: 'starships',
      saveCategory: 'starship',
      sourceBook: 'Starships of the Galaxy',
      title: sw.name,
      subtitle: `Starship Weapon · ${sw.damage} ${sw.damageType}`,
      summary: `Range ${sw.range}. ${sw.properties}.`,
      searchText: `${sw.name} starship weapon ${sw.damage} ${sw.damageType} ${sw.properties}`.toLowerCase(),
      damageType: sw.damageType,
      meta: [sw.damageType, sw.range],
      propertyTags: sw.properties.split(', '),
      stats: [
        { label: 'Damage', value: sw.damage },
        { label: 'Type', value: sw.damageType },
        { label: 'Range', value: sw.range.split(' / ')[0] },
        { label: 'Class', value: 'Ship' },
      ],
      sections: [{ heading: 'Properties', body: sw.properties }],
      markdown: `### ${sw.name}\n*Starship Weapon · Starships of the Galaxy*\n\n- **Damage:** ${sw.damage} ${sw.damageType} | **Range:** ${sw.range}\n- **Properties:** ${sw.properties}`,
    });
  }

  // Scum & Villainy Creatures (ALL 240 verbatim book creatures merged with extras)
  const mergedCreatures = mergeByKey(BOOK_SNV_CREATURES, SCUM_STAT_BLOCKS, (m) => m.name);
  for (const m of mergedCreatures) {
    const crBand = m.crNum <= 1 ? 'low' : m.crNum <= 3 ? 'mid' : 'high';
    const traitRows = [
      ...(m.saves ? [{ label: 'Saving Throws', value: m.saves }] : []),
      ...(m.skills ? [{ label: 'Skills', value: m.skills }] : []),
      ...(m.resistances ? [{ label: 'Resistances', value: m.resistances }] : []),
      ...(m.immunities ? [{ label: 'Immunities', value: m.immunities }] : []),
      ...(m.vulnerabilities ? [{ label: 'Vulnerabilities', value: m.vulnerabilities }] : []),
      { label: 'Senses', value: m.senses },
      { label: 'Languages', value: m.languages },
    ];

    pushUnique({
      id: `mob-${slug(m.name)}`,
      category: 'creatures',
      saveCategory: 'npc',
      sourceBook: 'Scum & Villainy',
      title: m.name,
      subtitle: `${m.size} ${m.creatureType}, ${m.alignment} · ${m.role}`,
      summary: `${m.armorNote} · ${m.hitDice}. ${m.traits[0]?.detail ?? ''}`,
      searchText: `${m.name} ${m.creatureType} ${m.role} CR ${m.cr} ${m.environments.join(' ')} ${m.actions.map((a) => a.name + ' ' + a.detail).join(' ')}`.toLowerCase(),
      crBand,
      meta: [`CR ${m.cr} (${m.xp.toLocaleString()} XP)`, m.role, m.environments.join(', ')],
      stats: [
        { label: 'AC', value: String(m.ac) },
        { label: 'HP', value: String(m.hp) },
        { label: 'Speed', value: m.speed.split(',')[0] },
        { label: 'CR', value: m.cr },
      ],
      abilities: m.abilities,
      traitRows,
      actionRows: m.actions,
      sections: [
        ...(m.traits.length > 0 ? [{ heading: 'Special Traits', items: m.traits.map((t) => `${t.name}: ${t.detail}`) }] : []),
      ],
      markdown: `### ${m.name}\n*${m.size} ${m.creatureType}, ${m.alignment} · Scum & Villainy*\n\n- **AC** ${m.ac} (${m.armorNote}) | **HP** ${m.hp} (${m.hitDice}) | **Speed** ${m.speed} | **CR** ${m.cr} (${m.xp} XP)\n- **Actions:** ${m.actions.map((a) => `${a.name} — ${a.detail}`).join(' / ')}`,
    });
  }

  // Wretched Hives Downtime Activities
  for (const dt of DOWNTIME_ACTIVITIES) {
    pushUnique({
      id: `dt-${slug(dt.name)}`,
      category: 'downtime',
      saveCategory: 'downtime',
      sourceBook: 'Wretched Hives',
      title: dt.name,
      subtitle: `Downtime Activity · ${dt.timeRequired}`,
      summary: `Primary check: ${dt.primaryCheck}. Cost: ${dt.creditCost}.`,
      searchText: `${dt.name} downtime ${dt.primaryCheck} ${dt.outcomes.map((o) => o.result).join(' ')} ${dt.complications.join(' ')}`.toLowerCase(),
      meta: [dt.timeRequired, dt.creditCost],
      stats: [
        { label: 'Time', value: dt.timeRequired.split(' (')[0] },
        { label: 'Check', value: dt.primaryCheck.split(',')[0].split('/')[0].trim() },
        { label: 'Outcomes', value: String(dt.outcomes.length) },
        { label: 'Source', value: 'WH Ch. 2' },
      ],
      sections: [
        { heading: 'Resolution Thresholds', table: dt.outcomes.map((o) => ({ label: o.dc, value: o.result })) },
        { heading: 'Sample Complications', items: dt.complications },
      ],
      markdown: `### ${dt.name}\n*Downtime Activity · Wretched Hives*\n\n- **Time:** ${dt.timeRequired} | **Cost:** ${dt.creditCost} | **Check:** ${dt.primaryCheck}\n${dt.outcomes.map((o) => `- **${o.dc}:** ${o.result}`).join('\n')}`,
    });
  }

  // PHB Feats, Fighting Styles, Fighting Masteries, Lightsaber Forms, Maneuvers, Conditions
  const catalogGroups = [
    { prefix: 'feat', label: 'Feat', section: 'Ch. 6', items: BOOK_PHB_FEATS },
    { prefix: 'style', label: 'Fighting Style', section: 'Ch. 6', items: BOOK_PHB_STYLES },
    { prefix: 'mastery', label: 'Fighting Mastery', section: 'Ch. 6', items: BOOK_PHB_MASTERIES },
    { prefix: 'form', label: 'Lightsaber Form', section: 'Ch. 6', items: BOOK_PHB_LIGHTSABER_FORMS },
    { prefix: 'man', label: 'Maneuver', section: 'Ch. 13', items: BOOK_PHB_MANEUVERS },
    { prefix: 'cond', label: 'Condition', section: 'App. A', items: BOOK_PHB_CONDITIONS },
  ];

  for (const grp of catalogGroups) {
    for (const item of grp.items) {
      const subLabel = item.subtype ? `${item.subtype} · Player's Handbook` : `${grp.label} · Player's Handbook`;
      pushUnique({
        id: `rule-${grp.prefix}-${slug(item.name)}`,
        category: 'rules',
        saveCategory: 'loot',
        sourceBook: "Player's Handbook",
        title: item.name,
        subtitle: subLabel,
        summary: item.summary,
        searchText: `${item.name} ${grp.label} ${item.subtype ?? ''} ${item.prerequisite ?? ''} ${item.summary}`.toLowerCase(),
        meta: [grp.label, `PHB ${grp.section}`, ...(item.prerequisite ? [`Req: ${item.prerequisite.slice(0, 28)}`] : [])],
        stats: [
          { label: 'Type', value: grp.label.split(' ')[0] },
          { label: 'Section', value: grp.section },
          { label: 'Book', value: 'PHB' },
          { label: 'Prereq', value: item.prerequisite ? 'Yes' : 'None' },
        ],
        ...(item.prerequisite ? { traitRows: [{ label: 'Prerequisite', value: item.prerequisite }] } : {}),
        sections: [{ heading: `${grp.label} Rules`, body: item.summary }],
        markdown: `### ${item.name}\n*${subLabel}*\n\n${item.prerequisite ? `- **Prerequisite:** ${item.prerequisite}\n\n` : ''}${item.summary}`,
      });
    }
  }

  // Rules Quick-Reference: Damage Types, Rarities, Properties
  for (const dmg of SW5E_DAMAGE_TYPES) {
    pushUnique({
      id: `rule-dmg-${slug(dmg.name)}`,
      category: 'rules',
      saveCategory: 'loot',
      sourceBook: "Player's Handbook",
      title: `${dmg.name} Damage`,
      subtitle: `Damage Type · ${dmg.category}`,
      summary: dmg.notes,
      searchText: `${dmg.name} damage type ${dmg.category} ${dmg.notes}`.toLowerCase(),
      damageType: dmg.name,
      meta: ['Damage Type', dmg.category],
      stats: [
        { label: 'Type', value: dmg.name },
        { label: 'Group', value: dmg.category.split('/')[0] },
        { label: 'Rule', value: 'Core' },
        { label: 'Book', value: 'PHB' },
      ],
      sections: [{ heading: 'Rules Note', body: dmg.notes }],
      markdown: `### ${dmg.name} Damage\n*${dmg.category} · Player's Handbook*\n\n${dmg.notes}`,
    });
  }

  for (const prop of WEAPON_PROPERTY_DEFS) {
    pushUnique({
      id: `rule-prop-${slug(prop.name)}`,
      category: 'rules',
      saveCategory: 'loot',
      sourceBook: 'Wretched Hives',
      title: prop.name,
      subtitle: 'Weapon / Armor Property',
      summary: prop.rule,
      searchText: `${prop.name} weapon armor property ${prop.rule}`.toLowerCase(),
      meta: ['Equipment Property', 'Wretched Hives'],
      stats: [
        { label: 'Property', value: prop.name.split(' ')[0] },
        { label: 'Applies To', value: 'Gear' },
        { label: 'Rule', value: 'Ref' },
        { label: 'Book', value: 'WH' },
      ],
      sections: [{ heading: 'Property Rule', body: prop.rule }],
      markdown: `### ${prop.name}\n*Equipment Property · Wretched Hives*\n\n${prop.rule}`,
    });
  }

  for (const r of ENHANCED_RARITIES) {
    pushUnique({
      id: `rule-rar-${slug(r.rarity)}`,
      category: 'rules',
      saveCategory: 'loot',
      sourceBook: 'Wretched Hives',
      title: `${r.rarity} Rarity Tier`,
      subtitle: `Enhanced Item Rarity · Level ${r.minLevel}+`,
      summary: `${r.augmentSlots} augment slot${r.augmentSlots === 1 ? '' : 's'} by default on chassis; typical cost ${r.baseCostRange}.`,
      searchText: `${r.rarity} rarity tier augment slot install time ${r.baseCostRange}`.toLowerCase(),
      rarity: r.rarity,
      meta: [`Level ${r.minLevel}+`, `${r.augmentSlots} augment slots`, r.installTime],
      stats: [
        { label: 'Min Level', value: `${r.minLevel}+` },
        { label: 'Augment Slots', value: String(r.augmentSlots) },
        { label: 'Install Time', value: r.installTime },
        { label: 'Bonus Cap', value: `+${r.bonusMod}` },
      ],
      sections: [{ heading: 'Pricing Guide', body: `Typical market range: ${r.baseCostRange}. Cybernetic installation requires Biotech’s Tools proficiency.` }],
      markdown: `### ${r.rarity} Rarity Tier\n*Wretched Hives*\n\n- **Min Level:** ${r.minLevel}+ | **Augment Slots:** ${r.augmentSlots} | **Install Time:** ${r.installTime}\n- **Market Range:** ${r.baseCostRange}`,
    });
  }

  // Variant Rules (sw5e.com/rules/variantRules + ALL 9 PHB Appendix B)
  const mergedVariants = mergeByKey(SW5E_VARIANT_RULES, BOOK_PHB_VARIANTS, (v) => v.name);
  for (const vr of mergedVariants) {
    pushUnique({
      id: `var-${slug(vr.name)}`,
      category: 'rules',
      saveCategory: 'loot',
      sourceBook: 'Variant Rules',
      title: vr.name,
      subtitle: `Variant Rule · ${vr.section}`,
      summary: vr.summary,
      searchText: `${vr.name} variant rule ${vr.section} ${vr.summary} ${vr.mechanics.join(' ')}`.toLowerCase(),
      meta: ['Variant Rule', vr.section],
      stats: [
        { label: 'Rule Type', value: 'Optional' },
        { label: 'Section', value: vr.section === 'PHB Appendix B' ? 'App. B' : 'Online' },
        { label: 'Points', value: String(vr.mechanics.length) },
        { label: 'Source', value: 'SW5E' },
      ],
      sections: [
        { heading: 'Mechanics', items: vr.mechanics },
        ...(vr.table ? [{ heading: 'Quick Reference', table: vr.table }] : []),
      ],
      markdown: `### ${vr.name}\n*Variant Rule · ${vr.section}*\n\n${vr.summary}\n\n${vr.mechanics.map((m) => `- ${m}`).join('\n')}`,
    });
  }

  // Wretched Hives Ch. 5: Additional Weapons (63), Armor & Shields (12), Tools (30), Trade Goods (21), Substances (16)
  for (const w of BOOK_WH_EXTRAS.weapons) {
    pushUnique({
      id: `wh-wpn-${slug(w.name)}`,
      category: 'equipment',
      saveCategory: 'loot',
      sourceBook: 'Wretched Hives',
      title: w.name,
      subtitle: `${w.family} · ${w.damage} ${w.damageType}`,
      summary: `Wretched Hives weapon priced at ${w.cost.toLocaleString()} credits (${w.weight}).`,
      searchText: `${w.name} ${w.family} ${w.damage} ${w.damageType} ${w.properties.join(' ')} wretched hives`.toLowerCase(),
      damageType: w.damageType,
      meta: [w.family, `${w.cost.toLocaleString()} cr`, w.weight],
      propertyTags: w.properties,
      stats: [
        { label: 'Damage', value: w.damage },
        { label: 'Type', value: w.damageType },
        { label: 'Cost', value: `${w.cost.toLocaleString()} cr` },
        { label: 'Weight', value: w.weight },
      ],
      traitRows: [{ label: 'Properties', value: w.properties.join(', ') }],
      sections: [{ heading: 'Category', body: `${w.family} from Wretched Hives Ch. 5.` }],
      markdown: `### ${w.name}\n*${w.family} · Wretched Hives*\n\n- **Damage:** ${w.damage} ${w.damageType} | **Cost:** ${w.cost} cr | **Weight:** ${w.weight}\n- **Properties:** ${w.properties.join(', ')}`,
    });
  }

  for (const a of BOOK_WH_EXTRAS.armor) {
    pushUnique({
      id: `wh-arm-${slug(a.name)}`,
      category: 'equipment',
      saveCategory: 'loot',
      sourceBook: 'Wretched Hives',
      title: a.name,
      subtitle: `${a.category} · ${a.acFormula}`,
      summary: `Wretched Hives alloy armor/shield priced at ${a.cost.toLocaleString()} credits (${a.weight}).`,
      searchText: `${a.name} ${a.category} ${a.acFormula} ${a.properties.join(' ')} wretched hives`.toLowerCase(),
      meta: [a.category, `${a.cost.toLocaleString()} cr`, a.weight],
      propertyTags: a.properties,
      stats: [
        { label: 'AC', value: a.acFormula },
        { label: 'Cost', value: `${a.cost.toLocaleString()} cr` },
        { label: 'Weight', value: a.weight },
        { label: 'Class', value: a.category.split(' ')[0] },
      ],
      traitRows: [{ label: 'Properties', value: a.properties.join(', ') }],
      sections: [{ heading: 'Source', body: 'Wretched Hives Ch. 5 exotic alloy armor & shields.' }],
      markdown: `### ${a.name}\n*${a.category} · Wretched Hives*\n\n- **AC:** ${a.acFormula} | **Cost:** ${a.cost} cr | **Weight:** ${a.weight}\n- **Properties:** ${a.properties.join(', ')}`,
    });
  }

  for (const t of BOOK_WH_EXTRAS.tools) {
    pushUnique({
      id: `wh-tool-${slug(t.name)}`,
      category: 'equipment',
      saveCategory: 'loot',
      sourceBook: 'Wretched Hives',
      title: t.name,
      subtitle: `${t.group} · ${t.cost}`,
      summary: t.summary,
      searchText: `${t.name} ${t.group} tool kit implements ${t.summary}`.toLowerCase(),
      meta: [t.group, t.cost, t.weight],
      stats: [
        { label: 'Cost', value: t.cost },
        { label: 'Weight', value: t.weight },
        { label: 'Group', value: t.group.split(' ')[0] },
        { label: 'Source', value: 'WH Ch. 5' },
      ],
      sections: [{ heading: 'Tool Use', body: t.summary }],
      markdown: `### ${t.name}\n*${t.group} · Wretched Hives*\n\n- **Cost:** ${t.cost} | **Weight:** ${t.weight}\n- ${t.summary}`,
    });
  }

  for (const g of BOOK_WH_EXTRAS.tradeGoods) {
    pushUnique({
      id: `wh-good-${slug(g.name)}`,
      category: 'equipment',
      saveCategory: 'loot',
      sourceBook: 'Wretched Hives',
      title: g.name,
      subtitle: `Trade Good · ${g.cost}`,
      summary: `Standard galactic trade commodity valued at ${g.cost} in Wretched Hives Ch. 5.`,
      searchText: `${g.name} trade good commodity cargo ${g.cost}`.toLowerCase(),
      meta: ['Trade Good', g.cost],
      stats: [
        { label: 'Cost', value: g.cost },
        { label: 'Type', value: 'Cargo' },
        { label: 'Book', value: 'WH' },
        { label: 'Section', value: 'Ch. 5' },
      ],
      sections: [{ heading: 'Commodity Value', body: `Standard wholesale price: ${g.cost}.` }],
      markdown: `### ${g.name}\n*Trade Good · Wretched Hives*\n\n- **Cost:** ${g.cost}`,
    });
  }

  for (const s of BOOK_WH_EXTRAS.substances) {
    pushUnique({
      id: `wh-sub-${slug(s.name)}`,
      category: 'equipment',
      saveCategory: 'loot',
      sourceBook: 'Wretched Hives',
      title: s.name,
      subtitle: 'Substance · Wretched Hives',
      summary: s.summary,
      searchText: `${s.name} substance spice alcohol beverage addiction ${s.summary}`.toLowerCase(),
      meta: ['Substance', 'WH Ch. 5'],
      stats: [
        { label: 'Type', value: 'Substance' },
        { label: 'Rules', value: 'High/Low' },
        { label: 'Book', value: 'WH' },
        { label: 'Section', value: 'Ch. 5' },
      ],
      sections: [{ heading: 'Effects', body: s.summary }],
      markdown: `### ${s.name}\n*Substance · Wretched Hives*\n\n${s.summary}`,
    });
  }

  // Wretched Hives Ch. 5 & 6: Armor/Weapon/Casting Properties, WH Feats, Weapon Focuses, Weapon Supremacies
  const whRuleGroups: { prefix: string; label: string; section: string; items: { name: string; summary: string; prerequisite?: string }[] }[] = [
    { prefix: 'wh-aprop', label: 'Armor Property', section: 'Ch. 5', items: BOOK_WH_EXTRAS.armorProperties.map((p) => ({ name: p.name, summary: p.rule })) },
    { prefix: 'wh-wprop', label: 'Weapon Property', section: 'Ch. 5', items: BOOK_WH_EXTRAS.weaponProperties.map((p) => ({ name: p.name, summary: p.rule })) },
    { prefix: 'wh-cprop', label: 'Casting Property', section: 'Ch. 5', items: BOOK_WH_EXTRAS.castingProperties.map((p) => ({ name: p.name, summary: p.rule })) },
    { prefix: 'wh-feat', label: 'Feat', section: 'Ch. 6', items: BOOK_WH_EXTRAS.feats },
    { prefix: 'wh-wfocus', label: 'Weapon Focus', section: 'Ch. 6', items: BOOK_WH_EXTRAS.weaponFocuses },
    { prefix: 'wh-wsup', label: 'Weapon Supremacy', section: 'Ch. 6', items: BOOK_WH_EXTRAS.weaponSupremacies },
  ];
  for (const grp of whRuleGroups) {
    for (const item of grp.items) {
      pushUnique({
        id: `rule-${grp.prefix}-${slug(item.name)}`,
        category: 'rules',
        saveCategory: 'loot',
        sourceBook: 'Wretched Hives',
        title: item.name,
        subtitle: `${grp.label} · Wretched Hives`,
        summary: item.summary,
        searchText: `${item.name} ${grp.label} ${item.prerequisite ?? ''} ${item.summary} wretched hives`.toLowerCase(),
        meta: [grp.label, `WH ${grp.section}`],
        stats: [
          { label: 'Type', value: grp.label.split(' ')[0] },
          { label: 'Section', value: grp.section },
          { label: 'Book', value: 'WH' },
          { label: 'Prereq', value: item.prerequisite ? 'Yes' : 'None' },
        ],
        ...(item.prerequisite ? { traitRows: [{ label: 'Prerequisite', value: item.prerequisite }] } : {}),
        sections: [{ heading: `${grp.label} Rules`, body: item.summary }],
        markdown: `### ${item.name}\n*${grp.label} · Wretched Hives*\n\n${item.prerequisite ? `- **Prerequisite:** ${item.prerequisite}\n\n` : ''}${item.summary}`,
      });
    }
  }

  // Wretched Hives Ch. 2: Missing standalone Downtime Activities
  for (const dt of BOOK_WH_EXTRAS.downtimeActivities) {
    pushUnique({
      id: `wh-dt-${slug(dt.name)}`,
      category: 'downtime',
      saveCategory: 'downtime',
      sourceBook: 'Wretched Hives',
      title: `${dt.name} (WH Full Rule)`,
      subtitle: `Downtime Activity · ${dt.timeRequired}`,
      summary: dt.summary,
      searchText: `${dt.name} downtime ${dt.primaryCheck} ${dt.summary}`.toLowerCase(),
      meta: [dt.timeRequired, dt.creditCost],
      stats: [
        { label: 'Time', value: dt.timeRequired.split(' (')[0] },
        { label: 'Check', value: dt.primaryCheck.split('/')[0].trim() },
        { label: 'Cost', value: dt.creditCost.split(' (')[0] },
        { label: 'Source', value: 'WH Ch. 2' },
      ],
      sections: [{ heading: 'Overview', body: dt.summary }],
      markdown: `### ${dt.name}\n*Downtime Activity · Wretched Hives*\n\n- **Time:** ${dt.timeRequired} | **Cost:** ${dt.creditCost} | **Check:** ${dt.primaryCheck}\n\n${dt.summary}`,
    });
  }

  // Starships of the Galaxy Extras: Gargantuan Class, Ship Roles, Space Stations, Deployments, Ventures, Gunning, Reactors, Hyperdrives, Ordnance, Weapon Properties, Conditions
  const g = BOOK_SOTG_EXTRAS.gargantuanClass;
  const gRole = BOOK_SOTG_EXTRAS.shipRoles.find((r) => r.size === 'Gargantuan')?.roles ?? g.role;
  pushUnique({
    id: 'shipsize-gargantuan',
    category: 'starships',
    saveCategory: 'starship',
    sourceBook: 'Starships of the Galaxy',
    title: 'Gargantuan Starship Class',
    subtitle: gRole,
    summary: `Starts with ${g.hullDice} Hull Dice, ${g.shieldDice} Shield Dice, and ${g.modSlots} base modification slots.`,
    searchText: `gargantuan starship class dreadnought warship flagship ${g.hullDice} ${g.modSlots} ${gRole}`.toLowerCase(),
    meta: ['Gargantuan', `${g.modSlots} mod slots`, `Min crew: ${g.minCrew}`],
    stats: [
      { label: 'Hull Dice', value: g.hullDice },
      { label: 'Shield Dice', value: g.shieldDice },
      { label: 'Mod Slots', value: String(g.modSlots) },
      { label: 'Base AC', value: String(g.baseAc) },
    ],
    traitRows: [
      { label: 'Minimum Crew', value: g.minCrew },
      { label: 'Cargo Baseline', value: g.cargoBase },
      { label: 'Flying / Turn Speed', value: `${g.flyingSpeed} / ${g.turnSpeed}` },
      { label: 'Fuel Capacity', value: g.fuelCapacity },
      { label: 'Roles', value: gRole },
    ],
    sections: [{ heading: 'Overview', body: `Capital-scale Gargantuan frame for ${gRole.toLowerCase()} designs in Starships of the Galaxy.` }],
    markdown: `### Gargantuan Starship Class\n*${gRole} · Starships of the Galaxy*\n\n- **Hull Dice:** ${g.hullDice} | **Shield Dice:** ${g.shieldDice} | **Mod Slots:** ${g.modSlots}\n- **Crew:** ${g.minCrew} | **Cargo:** ${g.cargoBase} | **Turn Speed:** ${g.turnSpeed}`,
  });

  if (BOOK_SOTG_EXTRAS.spaceStationVariant) {
    pushUnique({
      id: 'sotg-space-stations',
      category: 'starships',
      saveCategory: 'starship',
      sourceBook: 'Starships of the Galaxy',
      title: 'Space Stations (Variant)',
      subtitle: 'Orbital Structure Rules · SotG Ch. 3',
      summary: BOOK_SOTG_EXTRAS.spaceStationVariant,
      searchText: `space station orbital variant starship ${BOOK_SOTG_EXTRAS.spaceStationVariant}`.toLowerCase(),
      meta: ['Variant', 'SotG Ch. 3'],
      stats: [
        { label: 'Type', value: 'Station' },
        { label: 'Section', value: 'Ch. 3' },
        { label: 'Book', value: 'SotG' },
        { label: 'Rule', value: 'Variant' },
      ],
      sections: [{ heading: 'Variant Rule', body: BOOK_SOTG_EXTRAS.spaceStationVariant }],
      markdown: `### Space Stations (Variant)\n*Starships of the Galaxy Ch. 3*\n\n${BOOK_SOTG_EXTRAS.spaceStationVariant}`,
    });
  }

  for (const sr of BOOK_SOTG_EXTRAS.shipRoles) {
    pushUnique({
      id: `sotg-roles-${slug(sr.size)}`,
      category: 'starships',
      saveCategory: 'starship',
      sourceBook: 'Starships of the Galaxy',
      title: `${sr.size} Ship Roles`,
      subtitle: 'Starship Role Archetypes · SotG Ch. 3',
      summary: `Standard ${sr.size} ship roles: ${sr.roles}.`,
      searchText: `${sr.size} ship roles ${sr.roles} starship`.toLowerCase(),
      meta: [sr.size, 'Roles', 'SotG Ch. 3'],
      stats: [
        { label: 'Size', value: sr.size },
        { label: 'Count', value: String(sr.roles.split(',').length) },
        { label: 'Book', value: 'SotG' },
        { label: 'Section', value: 'Ch. 3' },
      ],
      sections: [{ heading: 'Archetype Roles', items: sr.roles.split(',').map((x) => x.trim()) }],
      markdown: `### ${sr.size} Ship Roles\n*Starships of the Galaxy*\n\n${sr.roles}`,
    });
  }

  for (const dep of BOOK_SOTG_EXTRAS.deploymentAbilities) {
    pushUnique({
      id: `sotg-dep-${slug(dep.role)}-${slug(dep.name)}`,
      category: 'starships',
      saveCategory: 'starship',
      sourceBook: 'Starships of the Galaxy',
      title: dep.name,
      subtitle: `${dep.role} ${dep.kind} · SotG Ch. 2`,
      summary: dep.summary,
      searchText: `${dep.name} ${dep.role} ${dep.kind} deployment power die ${dep.summary}`.toLowerCase(),
      meta: [dep.role, dep.kind, 'SotG Ch. 2'],
      stats: [
        { label: 'Role', value: dep.role },
        { label: 'Type', value: dep.kind },
        { label: 'Book', value: 'SotG' },
        { label: 'Cost', value: 'Power Die' },
      ],
      sections: [{ heading: `${dep.kind} Effect`, body: dep.summary }],
      markdown: `### ${dep.name}\n*${dep.role} ${dep.kind} · Starships of the Galaxy*\n\n${dep.summary}`,
    });
  }

  for (const rc of BOOK_SOTG_EXTRAS.reactorsAndCouplings) {
    pushUnique({
      id: `sotg-pow-${slug(rc.name)}`,
      category: 'starships',
      saveCategory: 'starship',
      sourceBook: 'Starships of the Galaxy',
      title: rc.name,
      subtitle: `${rc.kind} · ${rc.cost}`,
      summary: rc.summary,
      searchText: `${rc.name} ${rc.kind} reactor power coupling ${rc.summary}`.toLowerCase(),
      meta: [rc.kind, rc.cost],
      stats: [
        { label: 'Cost', value: rc.cost },
        { label: 'Type', value: rc.kind.split(' ')[0] },
        { label: 'Fuel Mod', value: rc.fuelMod.split(' ')[0] },
        { label: 'Recovery', value: rc.recovery === '—' ? rc.central : rc.recovery.split(' ')[0] },
      ],
      traitRows: [
        { label: 'Fuel Cost Modifier', value: rc.fuelMod },
        { label: 'Power Die Recovery', value: rc.recovery },
        { label: 'Central Storage', value: rc.central },
        { label: 'System Storage', value: rc.system },
      ],
      sections: [{ heading: 'System Profile', body: rc.summary }],
      markdown: `### ${rc.name}\n*${rc.kind} · Starships of the Galaxy*\n\n- **Cost:** ${rc.cost} | **Fuel Mod:** ${rc.fuelMod} | **Recovery:** ${rc.recovery}\n- ${rc.summary}`,
    });
  }

  for (const hd of BOOK_SOTG_EXTRAS.hyperdrives) {
    pushUnique({
      id: `sotg-hd-${slug(hd.name)}`,
      category: 'starships',
      saveCategory: 'starship',
      sourceBook: 'Starships of the Galaxy',
      title: hd.name,
      subtitle: `Propulsion System · ${hd.cost}`,
      summary: hd.summary,
      searchText: `${hd.name} hyperdrive class ${hd.classRating} ${hd.cost} hyperspace`.toLowerCase(),
      meta: [`Class ${hd.classRating}`, hd.cost],
      stats: [
        { label: 'Class', value: String(hd.classRating) },
        { label: 'Multiplier', value: `×${hd.classRating}` },
        { label: 'Cost', value: hd.cost },
        { label: 'Boot Time', value: '1 min' },
      ],
      sections: [{ heading: 'Hyperspace Jump Rules', body: hd.summary }],
      markdown: `### ${hd.name}\n*Starships of the Galaxy Ch. 5*\n\n- **Cost:** ${hd.cost} | **Travel Multiplier:** ×${hd.classRating}\n- ${hd.summary}`,
    });
  }

  for (const am of BOOK_SOTG_EXTRAS.ordnanceAmmo) {
    pushUnique({
      id: `sotg-ammo-${slug(am.name)}`,
      category: 'starships',
      saveCategory: 'starship',
      sourceBook: 'Starships of the Galaxy',
      title: am.name,
      subtitle: `${am.tier} Ordnance · ${am.damage}`,
      summary: am.summary,
      searchText: `${am.name} ${am.tier} ${am.launcher} ammunition torpedo missile bomb mine ${am.properties} ${am.summary}`.toLowerCase(),
      meta: [am.tier, am.cost, am.weight],
      stats: [
        { label: 'Damage', value: am.damage.split(' ')[0] },
        { label: 'Cost', value: am.cost },
        { label: 'Weight', value: am.weight.split(' ')[0] + ' lb' },
        { label: 'Tier', value: am.tier },
      ],
      traitRows: [
        { label: 'Launcher', value: am.launcher },
        { label: 'Properties', value: am.properties },
      ],
      sections: [{ heading: 'Effect', body: am.summary }],
      markdown: `### ${am.name}\n*${am.tier} Ordnance · Starships of the Galaxy*\n\n- **Launcher:** ${am.launcher} | **Cost:** ${am.cost} | **Damage:** ${am.damage} | **Weight:** ${am.weight}\n- **Properties:** ${am.properties}\n- ${am.summary}`,
    });
  }

  const sotgRuleGroups: { prefix: string; label: string; section: string; items: { name: string; summary: string; prerequisite?: string }[] }[] = [
    { prefix: 'sotg-ven', label: 'Venture', section: 'Ch. 6', items: BOOK_SOTG_EXTRAS.ventures },
    { prefix: 'sotg-gstyle', label: 'Gunning Style', section: 'Ch. 6', items: BOOK_SOTG_EXTRAS.gunningStyles },
    { prefix: 'sotg-gmastery', label: 'Gunning Mastery', section: 'Ch. 6', items: BOOK_SOTG_EXTRAS.gunningMasteries },
    { prefix: 'sotg-wprop', label: 'Ship Weapon Property', section: 'Ch. 5', items: BOOK_SOTG_EXTRAS.weaponProperties.map((p) => ({ name: p.name, summary: p.rule })) },
    { prefix: 'sotg-cond', label: 'Starship Condition', section: 'App. A', items: BOOK_SOTG_EXTRAS.conditions },
  ];
  for (const grp of sotgRuleGroups) {
    for (const item of grp.items) {
      pushUnique({
        id: `rule-${grp.prefix}-${slug(item.name)}`,
        category: 'rules',
        saveCategory: 'starship',
        sourceBook: 'Starships of the Galaxy',
        title: item.name,
        subtitle: `${grp.label} · Starships of the Galaxy`,
        summary: item.summary,
        searchText: `${item.name} ${grp.label} ${item.prerequisite ?? ''} ${item.summary} starship`.toLowerCase(),
        meta: [grp.label, `SotG ${grp.section}`],
        stats: [
          { label: 'Type', value: grp.label.split(' ')[0] },
          { label: 'Section', value: grp.section },
          { label: 'Book', value: 'SotG' },
          { label: 'Prereq', value: item.prerequisite ? 'Yes' : 'None' },
        ],
        ...(item.prerequisite ? { traitRows: [{ label: 'Prerequisite', value: item.prerequisite }] } : {}),
        sections: [{ heading: `${grp.label} Rules`, body: item.summary }],
        markdown: `### ${item.name}\n*${grp.label} · Starships of the Galaxy*\n\n${item.prerequisite ? `- **Prerequisite:** ${item.prerequisite}\n\n` : ''}${item.summary}`,
      });
    }
  }

  return list;
}

export const REFERENCE_ENTRIES: ReferenceEntry[] = buildEntries();

export function referenceToPayload(entry: ReferenceEntry): GeneratedPayload {
  return {
    title: entry.title,
    subtitle: entry.subtitle,
    category: entry.saveCategory,
    sourceBook: entry.sourceBook,
    summary: entry.summary,
    meta: entry.meta,
    propertyTags: entry.propertyTags,
    stats: entry.stats,
    abilities: entry.abilities,
    traitRows: entry.traitRows,
    actionRows: entry.actionRows,
    sections: entry.sections,
    markdown: entry.markdown,
  };
}
