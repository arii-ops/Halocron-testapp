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

function buildEntries(): ReferenceEntry[] {
  const list: ReferenceEntry[] = [];

  // Species (PHB)
  for (const sp of SW5E_SPECIES) {
    const md = [
      `### ${sp.name}`,
      `*Species · Player's Handbook*`,
      '',
      `- **Size:** ${sp.size} | **Speed:** ${sp.speed} | **Vision:** ${sp.vision}`,
      `- **Ability Score Increase:** ${sp.asi}`,
      `- **Languages:** ${sp.languages}`,
      ...sp.traits.map((t) => `- ${t}`),
    ].join('\n');

    list.push({
      id: `sp-${sp.name.toLowerCase().replace(/\W+/g, '-')}`,
      category: 'species',
      saveCategory: 'npc',
      sourceBook: "Player's Handbook",
      title: sp.name,
      subtitle: `${sp.size} Species · ${sp.typicalHomeworld}`,
      summary: `ASI: ${sp.asi}. ${sp.traits[0]}`,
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

    list.push({
      id: `cls-${cls.name.toLowerCase()}`,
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

  // Backgrounds (PHB)
  for (const bg of SW5E_BACKGROUNDS) {
    list.push({
      id: `bg-${bg.name.toLowerCase().replace(/\W+/g, '-')}`,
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
        { label: 'Bond Hook', value: 'Yes' },
      ],
      traitRows: [
        { label: 'Skill Proficiencies', value: bg.skills },
        { label: 'Tools / Languages', value: bg.toolsOrLanguages },
      ],
      sections: [
        { heading: 'Feature', body: bg.feature },
        { heading: 'Roleplay Prompts', table: [{ label: 'Trait', value: bg.trait }, { label: 'Ideal', value: bg.ideal }, { label: 'Flaw', value: bg.flaw }] },
      ],
      markdown: `### ${bg.name}\n*Background · Player's Handbook*\n\n- **Skills:** ${bg.skills}\n- **Tools/Languages:** ${bg.toolsOrLanguages}\n- **Feature:** ${bg.feature}`,
    });
  }

  // Force & Tech Powers (PHB)
  for (const p of SW5E_POWERS) {
    const lvlLabel = p.level === 0 ? 'At-Will' : `Level ${p.level}`;
    const pts = p.level === 0 ? '0 pts' : `${p.level + 1} pts`;
    list.push({
      id: `pwr-${p.tradition.toLowerCase()}-${p.name.toLowerCase().replace(/\W+/g, '-')}`,
      category: p.tradition === 'Force' ? 'force' : 'tech',
      saveCategory: 'power',
      sourceBook: "Player's Handbook",
      title: p.name,
      subtitle: `${lvlLabel} ${p.tradition} Power · ${p.alignment}`,
      summary: p.summary,
      searchText: `${p.name} ${p.tradition} ${p.alignment} ${lvlLabel} ${p.damageType ?? ''} ${p.summary}`.toLowerCase(),
      alignment: p.alignment,
      powerLevel: p.level,
      damageType: p.damageType,
      meta: [p.tradition, p.alignment, lvlLabel, p.concentration ? 'Concentration' : 'Non-concentration'],
      propertyTags: p.damageType ? [p.damageType, p.concentration ? 'Concentration' : 'Direct'] : p.concentration ? ['Concentration'] : undefined,
      stats: [
        { label: 'Level', value: lvlLabel },
        { label: 'Cost', value: pts },
        { label: 'Range', value: p.range.split(' (')[0] },
        { label: 'Period', value: p.castingPeriod.replace('1 ', '') },
      ],
      traitRows: [
        { label: 'Casting Period', value: p.castingPeriod },
        { label: 'Range', value: p.range },
        { label: 'Duration', value: `${p.duration}${p.concentration ? ' (Concentration)' : ''}` },
        ...(p.damageType ? [{ label: 'Damage Type', value: p.damageType }] : []),
      ],
      sections: [{ heading: 'Effect Summary', body: p.summary }],
      markdown: `### ${p.name}\n*${lvlLabel} ${p.tradition} Power · ${p.alignment}*\n\n- **Casting:** ${p.castingPeriod} | **Range:** ${p.range} | **Duration:** ${p.duration}${p.concentration ? ' (C)' : ''}\n- **Cost:** ${pts}${p.damageType ? ` | **Damage:** ${p.damageType}` : ''}\n- ${p.summary}`,
    });
  }

  // Core Weapons (PHB)
  for (const w of SW5E_WEAPONS) {
    list.push({
      id: `wpn-${w.name.toLowerCase().replace(/\W+/g, '-')}`,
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

  // Core Armor & Shields (PHB)
  for (const a of SW5E_ARMOR) {
    list.push({
      id: `arm-${a.name.toLowerCase().replace(/\W+/g, '-')}`,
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

  // Enhanced Mods & Cybernetics & Armor Materials (Wretched Hives)
  for (const mod of ENHANCED_MODS) {
    list.push({
      id: `emod-${mod.name.toLowerCase().replace(/\W+/g, '-')}`,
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
    list.push({
      id: `cyb-${cyb.name.toLowerCase().replace(/\W+/g, '-')}`,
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
    list.push({
      id: `mat-${mat.name.toLowerCase().replace(/\W+/g, '-')}`,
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

  // Starships of the Galaxy
  for (const sz of SHIP_SIZE_RULES) {
    list.push({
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

  for (const mod of SHIP_MODIFICATIONS) {
    list.push({
      id: `smod-${mod.name.toLowerCase().replace(/\W+/g, '-')}`,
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
    list.push({
      id: `shield-${sh.name.toLowerCase().replace(/\W+/g, '-')}`,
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
    list.push({
      id: `dep-${role.name.toLowerCase()}`,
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

  for (const sw of STARSHIP_WEAPONS) {
    list.push({
      id: `swpn-${sw.name.toLowerCase().replace(/\W+/g, '-')}`,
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

  // Scum & Villainy Creatures
  for (const m of SCUM_STAT_BLOCKS) {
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

    list.push({
      id: `mob-${m.name.toLowerCase().replace(/\W+/g, '-')}`,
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
    list.push({
      id: `dt-${dt.name.toLowerCase().replace(/\W+/g, '-')}`,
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

  // Rules Quick-Reference: Damage Types, Rarities, Properties
  for (const dmg of SW5E_DAMAGE_TYPES) {
    list.push({
      id: `rule-dmg-${dmg.name.toLowerCase()}`,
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
    list.push({
      id: `rule-prop-${prop.name.toLowerCase().replace(/\W+/g, '-')}`,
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
    list.push({
      id: `rule-rar-${r.rarity.toLowerCase()}`,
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
