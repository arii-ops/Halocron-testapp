export interface VariantRuleEntry {
  name: string;
  section: 'Core Online Variant Rules' | 'PHB Appendix B';
  summary: string;
  mechanics: string[];
  table?: { label: string; value: string }[];
  sourceUrl: string;
}

export const SW5E_VARIANT_RULES: VariantRuleEntry[] = [
  {
    name: 'Alternate Casting',
    section: 'Core Online Variant Rules',
    summary: 'Swaps Forcecasting and Techcasting features across native casting classes (e.g., Tech-casting Sentinel or Force-casting Engineer).',
    mechanics: [
      'Replace the class’s Force Points / Tech Points, Powers Known, and casting ability with the opposite tradition’s progression.',
      'Adjust saving throw proficiencies to match the swapped casting style (e.g., INT/CON for Tech, WIS/CHA for Force).',
      'Retheme class features (such as Force-Empowered Strikes or Tech gadgets) to fit the narrative of your campaign.',
    ],
    table: [
      { label: 'Full Casters', value: 'Consular ↔ Engineer' },
      { label: 'Half Casters', value: 'Guardian ↔ Scout' },
      { label: 'Hybrid / Special', value: 'Sentinel ↔ Tech-Sentinel' },
    ],
    sourceUrl: 'https://sw5e.com/rules/variantRules/Alternate%20Casting',
  },
  {
    name: 'Alternative Armor',
    section: 'Core Online Variant Rules',
    summary: 'Reworks armor from pure hit avoidance (AC) into a combination of AC and flat Damage Reduction (DR) to reflect impact absorption.',
    mechanics: [
      'Base AC is calculated as 8 + proficiency bonus + Dexterity modifier (rather than armor-defined base AC).',
      'Armor and shields grant Damage Reduction (DR), statically subtracting incoming damage from weapon attack hits.',
      'Higher-tier light, medium, and heavy armors convert excess AC values into higher DR ratings.',
      'Passive DR cannot reduce an incoming weapon hit below 1 damage.',
    ],
    table: [
      { label: 'Base AC', value: '8 + Proficiency Bonus + DEX mod' },
      { label: 'DR Floor', value: 'Minimum 1 damage taken per hit' },
    ],
    sourceUrl: 'https://sw5e.com/rules/variantRules/Alternative%20Armor',
  },
  {
    name: 'Compound Checks',
    section: 'Core Online Variant Rules',
    summary: 'Structured guidelines allowing characters to combine multiple relevant ability checks to bring down extremely high DCs.',
    mechanics: [
      'When attempting an exceptionally difficult task, a player may propose multiple valid ability checks simultaneously.',
      'Each additional check lowers the target DC by 5 cumulatively (minimum DC 20).',
      'The character must succeed on ALL chosen checks; failing any single check results in overall failure (or GM-chosen degrees of failure).',
    ],
    table: [
      { label: 'DC Reduction', value: '−5 per extra valid check (min DC 20)' },
      { label: 'Success Rule', value: 'Must pass every check in the set' },
    ],
    sourceUrl: 'https://sw5e.com/rules/variantRules/Compound%20Checks',
  },
  {
    name: 'Force Alignment',
    section: 'Core Online Variant Rules',
    summary: 'Tracks a Force-wielder’s pull toward Ashla (Light Side) or Bogan (Dark Side) with physical and mechanical manifestations.',
    mechanics: [
      'Assign Light Points and Dark Points whenever a character leans heavily into aligned powers or decisive moral choices.',
      'Crossing alignment thresholds prompts contested saving throws against manifesting Benevolence (Light) or Corruption (Dark) traits.',
      'Traits grant evocative flavor and optional mechanical boons or roleplay complications.',
    ],
    table: [
      { label: 'Light Aspect', value: 'Ashla (Benevolence traits)' },
      { label: 'Dark Aspect', value: 'Bogan (Corruption traits)' },
    ],
    sourceUrl: 'https://sw5e.com/rules/variantRules/Force%20Alignment',
  },
  {
    name: 'Overlapping Features',
    section: 'Core Online Variant Rules',
    summary: 'Prevents redundant species and class traits (like natural armor, unarmed dice, or weapon proficiencies) from going to waste.',
    mechanics: [
      'When a character gains an identical trait from both species and class, convert the redundant bonus into an incremental upgrade.',
      'Example: if both species and class boost unarmed strike damage die, grant a static +1 bonus to unarmed strike damage instead.',
      'Redundant proficiencies may be swapped with GM approval for an equivalent skill, tool, or language.',
    ],
    table: [
      { label: 'Unarmed Overlap', value: '+1 static damage bonus' },
      { label: 'Proficiency Overlap', value: 'Swap for equivalent skill/tool' },
    ],
    sourceUrl: 'https://sw5e.com/rules/variantRules/Overlapping%20Features',
  },
  {
    name: 'Strenuous Combat',
    section: 'Core Online Variant Rules',
    summary: 'Adds post-combat survival pressure via exhaustion checks, encouraging tactical positioning and non-lethal resolutions.',
    mechanics: [
      'When combat concludes, surviving participants make a Constitution saving throw.',
      'DC equals 10 + the number of complete combat rounds that occurred.',
      'Failing the saving throw inflicts a level of exhaustion.',
    ],
    table: [
      { label: 'Save Type', value: 'Constitution' },
      { label: 'Save DC', value: '10 + completed rounds' },
    ],
    sourceUrl: 'https://sw5e.com/rules/variantRules/Strenuous%20Combat',
  },
  {
    name: 'Defense Rolls',
    section: 'PHB Appendix B',
    summary: 'Replaces GM attack rolls against players with static enemy attack DCs, letting players roll active defense checks.',
    mechanics: [
      'Instead of rolling d20 + Attack Bonus, enemies present a static DC equal to 11 + their Attack Bonus.',
      'The targeted player rolls d20 + (AC − 10) to dodge, parry, or deflect the strike.',
      'Rolling a natural 1 counts as taking a critical hit; natural 20 avoids the blow cleanly.',
    ],
    table: [
      { label: 'Enemy DC', value: '11 + Attack Bonus' },
      { label: 'Player Roll', value: 'd20 + (AC − 10)' },
    ],
    sourceUrl: 'https://sw5e.com/rules/variantRules',
  },
  {
    name: 'ASI and a Feat',
    section: 'PHB Appendix B',
    summary: 'High-heroics progression allowing characters to claim both an Ability Score Improvement and a Feat at each ASI level.',
    mechanics: [
      'Whenever a class feature grants an Ability Score Improvement, the character takes +2 to one score (or +1 to two) AND selects a feat.',
      'Suited for smaller parties, high-lethality campaigns, or mythic Star Wars eras.',
    ],
    sourceUrl: 'https://sw5e.com/rules/variantRules',
  },
  {
    name: 'Aging',
    section: 'PHB Appendix B',
    summary: 'Optional rules reflecting the physical wear and mental wisdom that accompany aging across long-lived species.',
    mechanics: [
      'Optional attribute shifts scale by species lifecycle (Middle-Aged, Old, Venerable).',
      'Typically trims Strength/Dexterity/Constitution slightly while boosting Intelligence/Wisdom/Charisma.',
    ],
    sourceUrl: 'https://sw5e.com/rules/variantRules',
  },
  {
    name: 'Alternative At-Wills & Extra Attack',
    section: 'PHB Appendix B',
    summary: 'Adjusts offensive scaling between cantrip/at-will powers and martial Extra Attack features for smoother multiclass parity.',
    mechanics: [
      'Optional tweak allowing specific weapon-enhancing at-will powers to interact more cleanly with Extra Attack actions.',
      'Prevents dead levels when blending martial archetypes with partial Forcecasting or Techcasting.',
    ],
    sourceUrl: 'https://sw5e.com/rules/variantRules',
  },
];
