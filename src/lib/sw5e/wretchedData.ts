export type EnhancedRarity = 'Standard' | 'Premium' | 'Prototype' | 'Advanced' | 'Legendary' | 'Artifact';

export interface RarityRule {
  rarity: EnhancedRarity;
  minLevel: number;
  augmentSlots: number;
  baseCostRange: string;
  installTime: string;
  bonusMod: number;
}

export interface ArmorMaterial {
  name: string;
  rarity: EnhancedRarity;
  costMult: number;
  property: string;
  effect: string;
}

export interface EnhancedModification {
  name: string;
  slot: 'Blaster' | 'Vibroweapon' | 'Lightweapon' | 'Armor' | 'Universal Augment';
  rarity: EnhancedRarity;
  effect: string;
}

export interface CyberneticItem {
  name: string;
  slot: 'Ocular' | 'Neural' | 'Limb' | 'Subdermal' | 'Cardio';
  rarity: EnhancedRarity;
  cost: number;
  installTime: string;
  effect: string;
}

export interface DowntimeActivity {
  name: string;
  timeRequired: string;
  creditCost: string;
  primaryCheck: string;
  outcomes: { dc: string; result: string }[];
  complications: string[];
}

export const ENHANCED_RARITIES: RarityRule[] = [
  { rarity: 'Standard', minLevel: 1, augmentSlots: 0, baseCostRange: '250 – 1,000 cr', installTime: '4 hours', bonusMod: 0 },
  { rarity: 'Premium', minLevel: 1, augmentSlots: 0, baseCostRange: '1,000 – 4,000 cr', installTime: '8 hours', bonusMod: 1 },
  { rarity: 'Prototype', minLevel: 5, augmentSlots: 1, baseCostRange: '4,000 – 15,000 cr', installTime: '1 day', bonusMod: 1 },
  { rarity: 'Advanced', minLevel: 9, augmentSlots: 1, baseCostRange: '15,000 – 50,000 cr', installTime: '2 days', bonusMod: 2 },
  { rarity: 'Legendary', minLevel: 13, augmentSlots: 2, baseCostRange: '50,000 – 150,000 cr', installTime: '4 days', bonusMod: 3 },
  { rarity: 'Artifact', minLevel: 17, augmentSlots: 2, baseCostRange: 'Priceless', installTime: '1 week', bonusMod: 3 },
];

export const ARMOR_MATERIALS: ArmorMaterial[] = [
  { name: 'Durasteel', rarity: 'Standard', costMult: 1.0, property: 'Baseline', effect: 'Standard rugged alloy; no added bonus or penalty.' },
  { name: 'Durafiber', rarity: 'Premium', costMult: 1.5, property: 'Agile / Silent', effect: 'Reduces weight by 20% and softens Bulky stealth noise.' },
  { name: 'Duranium', rarity: 'Prototype', costMult: 2.5, property: 'Rigid', effect: '+1 AC bonus against kinetic attacks once per turn.' },
  { name: 'Fiberweave', rarity: 'Premium', costMult: 1.8, property: 'Insulated', effect: 'Grants resistance to either fire or cold environmental exposure.' },
  { name: 'Laminanium', rarity: 'Advanced', costMult: 4.0, property: 'Regulated', effect: 'Self-repairing micro-alloy mends armor breaches during short rests.' },
  { name: 'Beskar Alloy', rarity: 'Legendary', costMult: 8.0, property: 'Impermeable', effect: 'Resistance against energy/lightsaber glancing strikes; critical hits negated on high roll.' },
];

export const ENHANCED_MODS: EnhancedModification[] = [
  { name: 'Hair-Trigger Actuator', slot: 'Blaster', rarity: 'Standard', effect: 'Add +1 to initiative while holding the weapon drawn.' },
  { name: 'Overcharged Power Cell', slot: 'Blaster', rarity: 'Premium', effect: '+1 to attack and damage rolls; weapon glows amber after firing.' },
  { name: 'Cryo-Cooled Barrel', slot: 'Blaster', rarity: 'Prototype', effect: 'Doubles reload capacity and adds +1d4 cold damage on a critical hit.' },
  { name: 'Dampened Suppressor', slot: 'Blaster', rarity: 'Standard', effect: 'Disadvantage on Perception checks to hear shots past 30 ft.' },
  { name: 'Sonic Edge Emitter', slot: 'Vibroweapon', rarity: 'Premium', effect: 'Deals +1d4 sonic damage once per turn on a solid hit.' },
  { name: 'Cortosis-Weave Guard', slot: 'Vibroweapon', rarity: 'Prototype', effect: 'Withstands lightsaber blades; +1 AC against melee weapon attacks.' },
  { name: 'Sith-Alchemized Core', slot: 'Lightweapon', rarity: 'Advanced', effect: '+2 attack and damage; bypasses standard energy resistance.' },
  { name: 'Kyber Focusing Lens', slot: 'Lightweapon', rarity: 'Prototype', effect: 'Increases Keen critical range by 1 and sheds warm golden light.' },
  { name: 'Stealth Dampener Underlay', slot: 'Armor', rarity: 'Premium', effect: 'Cancels the Bulky disadvantage on sound-based Stealth checks.' },
  { name: 'Reactive Shield Capacitor', slot: 'Armor', rarity: 'Prototype', effect: 'Reaction: reduce incoming energy or kinetic hit by 1d6+2 (1/short rest).' },
  { name: 'Stabilizer Gyro Augment', slot: 'Universal Augment', rarity: 'Prototype', effect: '+1 to DEX saving throws and checks while attuned/equipped.' },
  { name: 'Neural Reflex Augment', slot: 'Universal Augment', rarity: 'Advanced', effect: '+1 to AC or +2 to initiative; fills 1 augment slot on Prototype+ chassis.' },
];

export const CYBERNETIC_AUGMENTATIONS: CyberneticItem[] = [
  { name: 'Multi-Spectral Ocular Implant', slot: 'Ocular', rarity: 'Standard', cost: 750, installTime: '4 hours', effect: 'Grants Darkvision 60 ft. (or +30 ft. if already present).' },
  { name: 'Targeting Reticle Optics', slot: 'Ocular', rarity: 'Prototype', cost: 5200, installTime: '1 day', effect: 'Ignore half cover on ranged weapon attacks within 120 ft.' },
  { name: 'Subdermal Mesh Plating', slot: 'Subdermal', rarity: 'Premium', cost: 2800, installTime: '8 hours', effect: '+1 AC when unarmored or wearing light armor.' },
  { name: 'Reinforced Bionic Arm', slot: 'Limb', rarity: 'Standard', cost: 900, installTime: '4 hours', effect: 'Advantage on Strength checks to grip, lift, or pry doors.' },
  { name: 'Rapid-Reflex Neural Link', slot: 'Neural', rarity: 'Advanced', cost: 18500, installTime: '2 days', effect: '+2 to initiative and advantage vs surprised condition.' },
  { name: 'Synthetic Cardio-Regulator', slot: 'Cardio', rarity: 'Prototype', cost: 6400, installTime: '1 day', effect: 'Advantage on CON saves vs poison, toxins, and exhaustion.' },
];

export const DOWNTIME_ACTIVITIES: DowntimeActivity[] = [
  {
    name: 'Bounty Hunting',
    timeRequired: '1 workweek',
    creditCost: '150 cr (leads & travel)',
    primaryCheck: 'Investigation / Survival / Stealth',
    outcomes: [
      { dc: 'DC 10', result: 'Cold trail; lose deposit and pick up a petty nuisance rival.' },
      { dc: 'DC 15', result: 'Track target cleanly; capture yields 500–1,200 cr payout.' },
      { dc: 'DC 20+', result: 'Dead-or-alive bonus plus guild reputation and a free informant contact.' },
    ],
    complications: [
      'A rival hunter arrives at the extraction pad at the exact same moment.',
      'The target holds proof they were framed by a corrupt sector official.',
      'Local security insists the arrest requires a 300 cr transit tariff.',
    ],
  },
  {
    name: 'Carousing',
    timeRequired: '1 workweek',
    creditCost: '100 – 1,000 cr (by district)',
    primaryCheck: 'Persuasion / Deception / Insight',
    outcomes: [
      { dc: 'Low (1–10)', result: 'Hostile contact or unpaid bar tab; hangover penalty on day 1.' },
      { dc: 'Mid (11–18)', result: '1 allied local contact (bartender, dock clerk, or mechanic).' },
      { dc: 'High (19+)', result: '2 allied contacts plus a lucrative off-books smuggling lead.' },
    ],
    complications: [
      'Someone challenges you to a high-stakes sabacc hand you forgot agreeing to.',
      'A syndicate lieutenant mistakes your alias for a rival courier.',
      'You accidentally promise to deliver a mystery crate by Friday.',
    ],
  },
  {
    name: 'Gambling (Sabacc / Pazaak)',
    timeRequired: '1 workweek',
    creditCost: '50 – 2,000 cr stake',
    primaryCheck: 'Insight, Deception, Intimidation (Gaming Set)',
    outcomes: [
      { dc: '0 wins', result: 'Lose the stake plus a small debt marker owed to the house.' },
      { dc: '1 win', result: 'Lose half your stake.' },
      { dc: '2 wins', result: 'Break even and pick up 1 local rumor.' },
      { dc: '3 wins', result: 'Gain 1.5x to 2x your stake (minus house cut).' },
    ],
    complications: [
      'A sore loser accuses you of hiding a skifter card inside your cuff.',
      'The pit boss offers double-or-nothing using a pink-slip speeder deed.',
      'Security raids the back room mid-pot during a tax sweep.',
    ],
  },
  {
    name: 'Buying & Selling Enhanced Items',
    timeRequired: '1 workweek',
    creditCost: '100 cr broker fee',
    primaryCheck: 'Persuasion (Investigation to locate)',
    outcomes: [
      { dc: 'DC 10', result: 'Standard enhanced gear located at full asking price.' },
      { dc: 'DC 15', result: 'Premium or Prototype chassis found (up to 15% negotiation margin).' },
      { dc: 'DC 20+', result: 'Advanced item brokered with known provenance and clean serials.' },
    ],
    complications: [
      'The item is stolen Imperial stock with an active hidden beacon.',
      'Buyer pays half in uncut coaxium vouchers instead of credits.',
      'A fence raises the price 30% citing a sudden blockade.',
    ],
  },
  {
    name: 'Crafting & Modding',
    timeRequired: 'Varies by value (half cost in materials)',
    creditCost: '50% of item market value',
    primaryCheck: 'Technology / Tool Proficiency',
    outcomes: [
      { dc: 'DC 12', result: 'Item built cleanly within baseline schedule.' },
      { dc: 'DC 17', result: 'Reduce crafting time by 25% or add a cosmetic custom maker’s mark.' },
    ],
    complications: [
      'Critical plasma valve cracks; requires a rare spare part from a junkyard.',
      'Customs inspector notices heavy power draw from your rented garage.',
    ],
  },
  {
    name: 'Pit Fighting',
    timeRequired: '1 workweek',
    creditCost: '50 cr entry',
    primaryCheck: 'Athletics, Acrobatics, Constitution',
    outcomes: [
      { dc: '0 wins', result: 'Battered and bruised; earn nothing.' },
      { dc: '1–2 wins', result: 'Earn 150 – 450 cr from side bets.' },
      { dc: '3 wins', result: 'Earn 800+ cr and catch the eye of a syndicate recruiter.' },
    ],
    complications: [
      'The arena champion is a secretly rigged cybernetic brawler.',
      'Promoters ask you to throw the third match in exchange for 600 cr.',
    ],
  },
  {
    name: 'Swoop Racing',
    timeRequired: '1 workweek',
    creditCost: '100 cr tune-up / entry',
    primaryCheck: 'Piloting, Acrobatics, Mechanics',
    outcomes: [
      { dc: '0 wins', result: 'Minor hull scrape costing 2d6×10 cr to patch.' },
      { dc: '1–2 wins', result: 'Place in top 3; earn 250 – 600 cr purse.' },
      { dc: '3 wins', result: 'Checkered win; 1,200 cr purse plus sponsor discount on parts.' },
    ],
    complications: [
      'Sabotaged repulsor coil rattles loose right before the canyon hairpin.',
      'Tusken / raider snipers take potshots along the outer rim stretch.',
    ],
  },
  {
    name: 'Crime & Espionage',
    timeRequired: '1 workweek',
    creditCost: '25 cr (bribes / prep)',
    primaryCheck: 'Stealth, Slicer’s Kit, Deception',
    outcomes: [
      { dc: 'DC 10', result: 'Caught slipping; pay fine, face pursuit, or spend 1 week detained.' },
      { dc: 'DC 15', result: 'Clean heist or intel drop earning 400–900 cr.' },
      { dc: 'DC 20+', result: 'Flawless extraction yielding 1,500+ cr and blackmail leverage.' },
    ],
    complications: [
      'A holo-cam caught a brief silhouette of your crew leaving the alley.',
      'The stolen data cylinder holds a higher-level syndicate secret than expected.',
    ],
  },
  {
    name: 'Mercenary Contracting',
    timeRequired: '1 workweek',
    creditCost: '0 cr (gear supplied)',
    primaryCheck: 'Athletics, Perception, Survival',
    outcomes: [
      { dc: 'DC 12', result: 'Guard duty pays 250 cr plus rations and ammo refill.' },
      { dc: 'DC 17', result: 'Combat skirmish success pays 750 cr and earns faction goodwill.' },
    ],
    complications: [
      'The client stops answering comms on payday.',
      'You are tasked with defending a convoy carrying questionable cargo.',
    ],
  },
  {
    name: 'Research & Training',
    timeRequired: '1+ workweeks',
    creditCost: '50–250 cr (archives / tutor)',
    primaryCheck: 'Lore, Investigation, Technology',
    outcomes: [
      { dc: 'DC 12', result: 'Uncover 1 solid lore fact, schematic fragment, or partial star chart.' },
      { dc: 'DC 18+', result: 'Uncover 2–3 key leads or accelerate training progress.' },
    ],
    complications: [
      'The archive file you queried trips a passive corporate security alert.',
      'Your tutor disappears leaving behind an encrypted training shard.',
    ],
  },
];

export const WEAPON_PROPERTY_DEFS: { name: string; rule: string }[] = [
  { name: 'Auto', rule: 'Can fire only in burst, rapid, or penetrating modes (not standard single-shot).' },
  { name: 'Burst X', rule: 'Spend X power shots to force a DC DEX save in a 10-ft. cube.' },
  { name: 'Rapid X', rule: 'Spend X power shots to deal double weapon dice on a failed target DEX save.' },
  { name: 'Keen X', rule: 'Reduces the threshold for a critical hit by X (e.g. Keen 1 crits on 19–20).' },
  { name: 'Brutal X', rule: 'Roll X additional damage dice when landing a critical hit.' },
  { name: 'Reload X', rule: 'Holds X shots per power cell or slug cartridge before requiring a reload action/bonus.' },
  { name: 'Ionizing', rule: 'Effective against droids, shields, and electronics; interacts with Ion disruption rules.' },
  { name: 'Double', rule: 'Two-ended weapon eligible for Double-Weapon Fighting bonus action strike.' },
  { name: 'Luminous', rule: 'Sheds dim light in a 5-ft. radius (typical of lightsabers and lightfoils).' },
  { name: 'Bulky / Obtrusive', rule: 'Armor/shields imposing disadvantage on sound-based (Bulky) or sight-based (Obtrusive) Stealth.' },
];
