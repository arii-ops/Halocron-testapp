export interface Sw5eSpeciesDetail {
  name: string;
  size: 'Small' | 'Medium';
  speed: string;
  asi: string;
  vision: string;
  languages: string;
  traits: string[];
  typicalHomeworld: string;
}

export interface Sw5eClassDetail {
  name: string;
  role: string;
  hitDie: number;
  primary: 'str' | 'dex' | 'con' | 'int' | 'wis' | 'cha';
  saves: string;
  casting: 'None' | 'Force (Full)' | 'Force (Half)' | 'Tech (Full)' | 'Tech (Half)' | 'Archetype Dependent';
  archetypes: string[];
  coreFeature: string;
}

export interface Sw5eBackgroundDetail {
  name: string;
  skills: string;
  toolsOrLanguages: string;
  feature: string;
  trait: string;
  ideal: string;
  flaw: string;
}

export interface Sw5ePowerDetail {
  name: string;
  tradition: 'Force' | 'Tech';
  alignment: 'Light' | 'Dark' | 'Universal' | 'Tech';
  level: number; // 0 = At-Will
  castingPeriod: string;
  range: string;
  duration: string;
  concentration: boolean;
  damageType?: string;
  prerequisite?: string;
  summary: string;
}

export interface Sw5eDamageType {
  name: string;
  category: 'Physical' | 'Energy/Elemental' | 'Force/Mental';
  notes: string;
}

export interface Sw5eWeaponDetail {
  name: string;
  family: 'Simple Blaster' | 'Martial Blaster' | 'Simple Vibroweapon' | 'Martial Vibroweapon' | 'Simple Lightweapon' | 'Martial Lightweapon';
  damage: string;
  damageType: string;
  cost: number;
  weight: string;
  properties: string[];
}

export interface Sw5eArmorDetail {
  name: string;
  category: 'Light Armor' | 'Medium Armor' | 'Heavy Armor' | 'Shield';
  acFormula: string;
  cost: number;
  weight: string;
  properties: string[];
}

export const SW5E_DAMAGE_TYPES: Sw5eDamageType[] = [
  { name: 'Kinetic', category: 'Physical', notes: 'Consolidates bludgeoning, piercing, and slashing; slugthrowers, vibroweapons, and falls.' },
  { name: 'Energy', category: 'Energy/Elemental', notes: 'Primary damage type for most blaster bolts and lightsaber blades; replaces radiant.' },
  { name: 'Ion', category: 'Energy/Elemental', notes: 'Electromagnetic disruption; exceptionally effective against droids, shields, and electronics.' },
  { name: 'Sonic', category: 'Energy/Elemental', notes: 'Concussive acoustic waves; replaces thunder damage.' },
  { name: 'Acid', category: 'Energy/Elemental', notes: 'Corrosive sprays and toxins; frequently paired with the Corroded condition.' },
  { name: 'Cold', category: 'Energy/Elemental', notes: 'Cryo-projectiles, vacuum exposure, and sub-zero environmental hazards.' },
  { name: 'Fire', category: 'Energy/Elemental', notes: 'Thermal detonators, flamethrowers, and plasma vents.' },
  { name: 'Lightning', category: 'Energy/Elemental', notes: 'Arcing electrical charges, electro-staffs, and Force Lightning.' },
  { name: 'Poison', category: 'Energy/Elemental', notes: 'Darts, gas grenades, and synthetic venom.' },
  { name: 'Force', category: 'Force/Mental', notes: 'Pure telekinetic or spatial force manipulation.' },
  { name: 'Necrotic', category: 'Force/Mental', notes: 'Dark-side drain, decay, and cellular entropy.' },
  { name: 'Psychic', category: 'Force/Mental', notes: 'Telepathic assaults, fear trauma, and mind-affecting powers.' },
];

export const SW5E_SPECIES: Sw5eSpeciesDetail[] = [
  {
    name: 'Human',
    size: 'Medium',
    speed: '30 ft.',
    asi: '+2 any one, +1 any other (or +1 to four)',
    vision: 'Normal',
    languages: 'Galactic Basic + 1',
    traits: ['Defiant (advantage vs charmed/frightened save once/long rest)', 'Bonus feat or proficiency versatility', 'Skilled (+1 skill proficiency)'],
    typicalHomeworld: 'Coruscant / Core Worlds',
  },
  {
    name: "Twi'lek",
    size: 'Medium',
    speed: '30 ft.',
    asi: '+2 CHA, +1 DEX',
    vision: 'Darkvision 60 ft.',
    languages: 'Galactic Basic, Twi’leki',
    traits: ['Deceptive or Persuasive proficiency', 'Uncanny Dodge-style nimbleness', 'Head-tail subtle signaling with fellow Twi’leks'],
    typicalHomeworld: 'Ryloth',
  },
  {
    name: 'Bothan',
    size: 'Medium',
    speed: '30 ft.',
    asi: '+2 INT, +1 DEX or CHA',
    vision: 'Normal',
    languages: 'Galactic Basic, Bothese',
    traits: ['Shrewd (Insight or Investigation proficiency)', 'Naturally Stealthy (hide behind Medium+ creatures)', 'Spynet contacts in major ports'],
    typicalHomeworld: 'Bothawui',
  },
  {
    name: 'Chiss',
    size: 'Medium',
    speed: '30 ft.',
    asi: '+2 INT, +1 DEX',
    vision: 'Darkvision 60 ft.',
    languages: 'Galactic Basic, Cheunh',
    traits: ['Tactical Acumen (bonus action Help at range once/rest)', 'Cold Adaptation (advantage on extreme cold saves)', 'Disciplined (Insight or Perception)'],
    typicalHomeworld: 'Csilla (Unknown Regions)',
  },
  {
    name: 'Wookiee',
    size: 'Medium',
    speed: '30 ft.',
    asi: '+2 STR, +1 CON',
    vision: 'Normal',
    languages: 'Shyriiwook (understands Basic)',
    traits: ['Powerful Build (counts as Large for carry/push)', 'Wookiee Rage (bonus damage once/short rest)', 'Claws (1d4 kinetic) & Climbing speed 30 ft.'],
    typicalHomeworld: 'Kashyyyk',
  },
  {
    name: 'Trandoshan',
    size: 'Medium',
    speed: '30 ft.',
    asi: '+2 STR, +1 DEX or WIS',
    vision: 'Darkvision 60 ft.',
    languages: 'Galactic Basic, Dosh',
    traits: ['Natural Armor (12 + DEX when unarmored)', 'Regenerative (regain HP on Hit Die recovery)', 'Claws (1d4 kinetic) & Hunter proficiency'],
    typicalHomeworld: 'Trandosha',
  },
  {
    name: 'Rodian',
    size: 'Medium',
    speed: '30 ft.',
    asi: '+2 DEX, +1 CON',
    vision: 'Darkvision 60 ft.',
    languages: 'Galactic Basic, Rodese',
    traits: ['Keen Hearing and Smell (advantage on checks)', 'Adept Climber (30 ft. climb speed)', 'Hunter’s Instinct (Survival or Stealth)'],
    typicalHomeworld: 'Rodia',
  },
  {
    name: 'Zabrak',
    size: 'Medium',
    speed: '30 ft.',
    asi: '+2 CON, +1 STR or CHA',
    vision: 'Normal',
    languages: 'Galactic Basic, Zabraki',
    traits: ['Second Heart (drop to 1 HP once/long rest)', 'Coercive (Intimidation proficiency)', 'High pain threshold vs poison/exhaustion'],
    typicalHomeworld: 'Iridonia / Dathomir',
  },
  {
    name: 'Togruta',
    size: 'Medium',
    speed: '30 ft.',
    asi: '+2 WIS, +1 DEX or CHA',
    vision: 'Normal',
    languages: 'Galactic Basic, Togruti',
    traits: ['Montrals (blindsight/tremorsense pulse 10 ft.)', 'Pack Tactics (advantage when ally is adjacent once/rest)', 'Survival proficiency'],
    typicalHomeworld: 'Shili',
  },
  {
    name: 'Mirialan',
    size: 'Medium',
    speed: '30 ft.',
    asi: '+2 DEX, +1 WIS',
    vision: 'Normal',
    languages: 'Galactic Basic, Mirialan',
    traits: ['Force-attuned heritage (1 free Universal at-will Force power)', 'Acrobatics or Athletics proficiency', 'Disciplined reaction speed'],
    typicalHomeworld: 'Mirial',
  },
  {
    name: 'Miraluka',
    size: 'Medium',
    speed: '30 ft.',
    asi: '+2 WIS, +1 INT or CHA',
    vision: 'Force Sight 60 ft. (blindsight)',
    languages: 'Galactic Basic, Miralukese',
    traits: ['Cannot rely on normal optics; immune to visual blinding', 'Knows Guidance / Sense Force at-will', 'Advantage noticing Force-sensitive creatures'],
    typicalHomeworld: 'Alpheridies',
  },
  {
    name: 'Kel Dor',
    size: 'Medium',
    speed: '30 ft.',
    asi: '+2 DEX, +1 WIS',
    vision: 'Darkvision 60 ft.',
    languages: 'Galactic Basic, Kel Dor',
    traits: ['Requires antiox breath mask & goggles in oxygen-rich atmospheres', 'Darkvision through smog/dust', 'Keen Perception & Force tradition'],
    typicalHomeworld: 'Dorin',
  },
  {
    name: 'Duros',
    size: 'Medium',
    speed: '30 ft.',
    asi: '+2 INT, +1 DEX',
    vision: 'Darkvision 60 ft.',
    languages: 'Galactic Basic, Durese',
    traits: ['Spacer Lore (Astrogation / Piloting proficiency)', 'Quick Reflexes on initiative', 'Natural resistance to deep-space vertigo'],
    typicalHomeworld: 'Duro',
  },
  {
    name: 'Devaronian',
    size: 'Medium',
    speed: '30 ft.',
    asi: '+2 CHA, +1 DEX or INT',
    vision: 'Darkvision 60 ft.',
    languages: 'Galactic Basic, Devaronese',
    traits: ['Two livers: resistance to poison damage & saves', 'Charming scoundrel (Persuasion or Deception)', 'Curiosity toward uncharted worlds'],
    typicalHomeworld: 'Devaron',
  },
  {
    name: 'Mon Calamari',
    size: 'Medium',
    speed: '30 ft., swim 30 ft.',
    asi: '+2 INT, +1 WIS or CHA',
    vision: 'Darkvision 60 ft.',
    languages: 'Galactic Basic, Mon Calamarian',
    traits: ['Amphibious (breathes air and water)', 'Cold-water resilience', 'Shipwright engineering instinct'],
    typicalHomeworld: 'Mon Cala',
  },
  {
    name: 'Nautolan',
    size: 'Medium',
    speed: '30 ft., swim 30 ft.',
    asi: '+2 CON, +1 STR or WIS',
    vision: 'Darkvision 60 ft.',
    languages: 'Galactic Basic, Nautila',
    traits: ['Amphibious & head-tendril pheromone reading', 'Advantage on Insight vs emotional shifts', 'Unarmed grapple efficiency'],
    typicalHomeworld: 'Glee Anselm',
  },
  {
    name: 'Sullustan',
    size: 'Medium',
    speed: '30 ft.',
    asi: '+2 DEX, +1 INT',
    vision: 'Darkvision 60 ft.',
    languages: 'Galactic Basic, Sullustese',
    traits: ['Subterranean Memory (always recalls routes traveled)', 'Keen Hearing', 'Astrogation & mechanic aptitude'],
    typicalHomeworld: 'Sullust',
  },
  {
    name: 'Droid, Class IV',
    size: 'Medium',
    speed: '30 ft.',
    asi: '+2 STR or DEX, +1 CON',
    vision: 'Darkvision 60 ft.',
    languages: 'Galactic Basic, Binary + 1',
    traits: ['Inorganic: immune to poison/disease, vulnerable to Ion', 'Integrated armor chassis & no need to breathe/eat', 'Repaired with Mechanics/Biotech kits instead of kolto'],
    typicalHomeworld: 'Factory Built (Baktoid / Industrial)',
  },
  {
    name: 'Jawa',
    size: 'Small',
    speed: '25 ft.',
    asi: '+2 INT, +1 DEX',
    vision: 'Darkvision 60 ft.',
    languages: 'Jawaese (understands Basic)',
    traits: ['Tinker & Scavenge expertise', 'Nimble Escape / Squeeze through tight ducts', 'Advantage vs traps and salvage appraisal'],
    typicalHomeworld: 'Tatooine / Arvala-7',
  },
  {
    name: 'Cathar',
    size: 'Medium',
    speed: '35 ft.',
    asi: '+2 DEX, +1 STR or CHA',
    vision: 'Darkvision 60 ft.',
    languages: 'Galactic Basic, Catharese',
    traits: ['Retractable claws (1d4 kinetic)', 'Leap attack pounce bonus', 'Keen Smell'],
    typicalHomeworld: 'Cathar',
  },
];

export const SW5E_CLASSES: Sw5eClassDetail[] = [
  {
    name: 'Berserker',
    role: 'Frontline Bruiser',
    hitDie: 12,
    primary: 'str',
    saves: 'STR, CON',
    casting: 'Archetype Dependent',
    archetypes: ['Ballistic Approach', 'Cyclone Approach', 'Frenzied Approach', 'Industrial Approach', 'Juggernaut Approach', 'Marauder Approach'],
    coreFeature: 'Rage grants kinetic/damage resistance, bonus damage, and brutal durability.',
  },
  {
    name: 'Consular',
    role: 'Force Mystic',
    hitDie: 6,
    primary: 'wis',
    saves: 'WIS, CHA',
    casting: 'Force (Full)',
    archetypes: ['Way of Balance', 'Way of Endurance', 'Way of Lightning', 'Way of Manipulation', 'Way of Sage', 'Way of Suggestion'],
    coreFeature: 'Full Forcecasting with Force-Empowered Casting metamagic options.',
  },
  {
    name: 'Engineer',
    role: 'Tech Specialist',
    hitDie: 8,
    primary: 'int',
    saves: 'CON, INT',
    casting: 'Tech (Full)',
    archetypes: ['Armormech', 'Armstech', 'Astrotech', 'Biochem', 'Cybertech', 'Gadgeteer', 'Saboteur', 'Unstable'],
    coreFeature: 'Full Techcasting plus custom engineered item modifications scaling by level.',
  },
  {
    name: 'Fighter',
    role: 'Tactical Soldier',
    hitDie: 10,
    primary: 'dex',
    saves: 'STR, CON',
    casting: 'Archetype Dependent',
    archetypes: ['Assault Specialist', 'Shield Specialist', 'Tactical Specialist', 'Adept Specialist', 'Blademaster Specialist', 'Fireteam Specialist'],
    coreFeature: 'Superiority Dice maneuvers, Second Wind, Action Surge, and multiple Extra Attacks.',
  },
  {
    name: 'Guardian',
    role: 'Force Duelist',
    hitDie: 10,
    primary: 'cha',
    saves: 'WIS, CHA',
    casting: 'Force (Half)',
    archetypes: ['Ataru Form', 'Djem So / Shien Form', 'Makashi Form', 'Niman Form', 'Soresu Form', 'Vonil/Ishu Form'],
    coreFeature: 'Half Forcecasting, Force-Empowered Strikes (smite), and protective auras.',
  },
  {
    name: 'Monk',
    role: 'Martial Adept',
    hitDie: 8,
    primary: 'dex',
    saves: 'STR, DEX',
    casting: 'Archetype Dependent',
    archetypes: ['Aing-Tii Order', 'Echani Order', 'Kashi Order', 'Matukai Order', 'Nightsister Order', 'Teras Kasi Order'],
    coreFeature: 'Focus Points, Unarmored Defense, Flurry of Blows, and Deflect Missiles/Blaster bolts.',
  },
  {
    name: 'Operative',
    role: 'Scoundrel / Spy',
    hitDie: 8,
    primary: 'dex',
    saves: 'DEX, INT',
    casting: 'Archetype Dependent',
    archetypes: ['Acquisitions Practice', 'Beguiler Practice', 'Gunslinger Practice', 'Lethality Practice', 'Saboteur Practice', 'Sharpshooter Practice'],
    coreFeature: 'Sneak Attack scaling dice, Expertise, Cunning Action, and Bad Feeling initiative edge.',
  },
  {
    name: 'Scholar',
    role: 'Field Analyst',
    hitDie: 8,
    primary: 'int',
    saves: 'INT, WIS',
    casting: 'Archetype Dependent',
    archetypes: ['Doctor Pursuit', 'Explorer Pursuit', 'Gambler Pursuit', 'Politician Pursuit', 'Tactician Pursuit', 'Detective Pursuit'],
    coreFeature: 'Critical Analysis target marking, Discoveries, and high-utility Maneuvers.',
  },
  {
    name: 'Scout',
    role: 'Bounty Tracker',
    hitDie: 10,
    primary: 'dex',
    saves: 'STR, DEX',
    casting: 'Tech (Half)',
    archetypes: ['Artillerist Technique', 'Deadeye Technique', 'Hunter Technique', 'Mechanist Technique', 'Slayer Technique', 'Stalker Technique'],
    coreFeature: 'Half Techcasting, Ranger’s Quarry mark damage, and terrain mastery.',
  },
  {
    name: 'Sentinel',
    role: 'Shadow Force-User',
    hitDie: 8,
    primary: 'wis',
    saves: 'DEX, CHA',
    casting: 'Force (Full)',
    archetypes: ['Path of Aggression', 'Path of Focus', 'Path of Shadows', 'Path of Synthesis', 'Path of the Corsair', 'Path of the Forceblade'],
    coreFeature: 'Hybrid Forcecasting, Kinetic Combat melee-caster flexibility, and Force-Empowered Self.',
  },
];

export const SW5E_BACKGROUNDS: Sw5eBackgroundDetail[] = [
  {
    name: 'Bounty Hunter',
    skills: 'Investigation, Stealth (or Survival)',
    toolsOrLanguages: 'Two languages or slicer/tracker kit',
    feature: 'Guild Contact — locates local bounty boards, dead drops, and underworld informants.',
    trait: 'Measures every room by its exits and cover lines before greeting anyone.',
    ideal: 'Contract — a deal stays sealed until the target is turned in or the client breaks terms.',
    flaw: 'Refuses to let an escaped mark stay loose, even when abandoning the trail is smarter.',
  },
  {
    name: 'Smuggler',
    skills: 'Deception, Sleight of Hand',
    toolsOrLanguages: 'Vehicle (space) + gaming set (sabacc/pazaak)',
    feature: 'Hidden Cargo — knows port inspectors who look away for modest bribes.',
    trait: 'Talks twice as fast when customs beacons start pinging the hull.',
    ideal: 'Freedom — lanes and borders belong to whoever can fly fast enough to ignore them.',
    flaw: 'Cannot resist a "simple" detour for high-margin contraband.',
  },
  {
    name: 'Soldier',
    skills: 'Athletics, Intimidation',
    toolsOrLanguages: 'Gaming set + land or air vehicle',
    feature: 'Military Rank — commands recognition from former troopers and depot quartermasters.',
    trait: 'Maintains boots, blaster cells, and watch rotations out of ingrained habit.',
    ideal: 'Unit — the crew beside you matters more than medals from headquarters.',
    flaw: 'Defaults to blunt force when subtle diplomacy would end the standoff faster.',
  },
  {
    name: 'Slicer',
    skills: 'Technology, Investigation',
    toolsOrLanguages: 'Slicer’s kit + security kit',
    feature: 'Backdoor Access — spots weak terminal hubs and civilian relay vulnerabilities quickly.',
    trait: 'Fingers twitch over imaginary keypads when bored during briefings.',
    ideal: 'Information — locked databases are just secrets waiting for daylight.',
    flaw: 'Leaves a vanity glyph or ego signature inside clean hacks.',
  },
  {
    name: 'Force Adept',
    skills: 'Insight, Lore',
    toolsOrLanguages: 'Two ancient or regional languages',
    feature: 'Shelter of the Faithful — finds quiet meditation shrines or sympathetic mystics.',
    trait: 'Speaks gently, as if listening for an echo right behind the words.',
    ideal: 'Balance — listen first, act decisively only when conflict cannot be steered aside.',
    flaw: 'Distrusts cold machines and people who refuse to trust instinct.',
  },
  {
    name: 'Scavenger',
    skills: 'Nature or Technology, Survival',
    toolsOrLanguages: 'Tinker’s implements + mechanic’s kit',
    feature: 'Scrapper’s Eye — doubles salvage recovery speed and identifies valuable hull cores on sight.',
    trait: 'Keeps bent bolts, spare relays, and cracked lenses in every pocket just in case.',
    ideal: 'Resourcefulness — nothing broken is truly wasted.',
    flaw: 'Will linger too long in a collapsing wreck for one more rare motivator coil.',
  },
  {
    name: 'Noble',
    skills: 'History or Lore, Persuasion',
    toolsOrLanguages: 'Musical instrument or gaming set + 1 language',
    feature: 'Position of Privilege — welcomed into high-sector salons and diplomatic landings.',
    trait: 'Expects polite deference even in mud-slick Outer Rim dockyards.',
    ideal: 'Legacy — one’s family name carries obligation as well as privilege.',
    flaw: 'Underestimates street-level syndicates until someone draws first.',
  },
  {
    name: 'Spacer',
    skills: 'Piloting, Lore or Survival',
    toolsOrLanguages: 'Mechanic’s kit + astrotech implements',
    feature: 'Well-Traveled — knows hyperlane gossip, refuel stops, and port rumors across sectors.',
    trait: 'Sleeps soundly only when engine hum vibrates faintly through the deck.',
    ideal: 'Horizon — the next jump always beats staring at the same skyline.',
    flaw: 'Gets antsy and careless after more than three nights planetary side.',
  },
];

export const SW5E_POWERS: Sw5ePowerDetail[] = [
  // Force Powers
  { name: 'Force Push/Pull', tradition: 'Force', alignment: 'Universal', level: 0, castingPeriod: '1 action', range: '60 ft.', duration: 'Instantaneous', concentration: false, damageType: 'Force', summary: 'Shove or pull a Medium or smaller target 5 ft. on a failed STR save (upgrades at higher levels).' },
  { name: 'Saber Throw', tradition: 'Force', alignment: 'Universal', level: 0, castingPeriod: '1 action', range: '30 ft.', duration: 'Instantaneous', concentration: false, damageType: 'Energy', summary: 'Hurl a held lightweapon at a target using your Forcecasting ability for attack/damage; it returns to your hand.' },
  { name: 'Guidance', tradition: 'Force', alignment: 'Universal', level: 0, castingPeriod: '1 action', range: 'Touch', duration: '1 min.', concentration: true, summary: 'Target adds 1d4 to one ability check of its choice before the power ends.' },
  { name: 'Shock', tradition: 'Force', alignment: 'Dark', level: 0, castingPeriod: '1 action', range: '60 ft.', duration: 'Instantaneous', concentration: false, damageType: 'Lightning', summary: 'Arc dark lightning dealing 1d8 lightning damage (scales at 5th/11th/17th).' },
  { name: 'Spare the Dying', tradition: 'Force', alignment: 'Light', level: 0, castingPeriod: '1 action', range: 'Touch', duration: 'Instantaneous', concentration: false, summary: 'Touch a living creature at 0 HP to stabilize it instantly.' },
  { name: 'Force Leap', tradition: 'Force', alignment: 'Universal', level: 1, castingPeriod: '1 bonus action', range: 'Self', duration: '1 round', concentration: false, summary: 'Triple jump distance this turn and ignore fall damage for up to 30 ft.' },
  { name: 'Heal', tradition: 'Force', alignment: 'Light', level: 1, castingPeriod: '1 action', range: 'Touch', duration: 'Instantaneous', concentration: false, summary: 'Restore 1d8 + Forcecasting modifier HP to a living creature (scales +1d8 per higher level).' },
  { name: 'Force Choke', tradition: 'Force', alignment: 'Dark', level: 2, castingPeriod: '1 action', range: '30 ft.', duration: '1 min.', concentration: true, damageType: 'Force', summary: 'Restrain a creature on a failed CON save and deal 2d6 force damage per turn while holding it.' },
  { name: 'Force Wave', tradition: 'Force', alignment: 'Universal', level: 1, castingPeriod: '1 action', range: 'Self (15-ft. cube)', duration: 'Instantaneous', concentration: false, damageType: 'Force', summary: 'CON save or take 2d8 force damage and be pushed 10 ft. away.' },
  { name: 'Affect Mind', tradition: 'Force', alignment: 'Universal', level: 1, castingPeriod: '1 action', range: '30 ft.', duration: '1 hour', concentration: false, summary: 'Jedi mind-trick charm on a humanoid (WIS save, advantage in combat).' },
  { name: 'Valor', tradition: 'Force', alignment: 'Light', level: 1, castingPeriod: '1 action', range: '30 ft.', duration: '1 min.', concentration: true, summary: 'Up to 3 allies add 1d4 to attack rolls and saving throws.' },
  { name: 'Force Lightning', tradition: 'Force', alignment: 'Dark', level: 3, castingPeriod: '1 action', range: 'Self (30-ft. cone)', duration: 'Instantaneous', concentration: false, damageType: 'Lightning', summary: 'DEX save or take 6d6 lightning damage (half on success), crackling from outstretched hands.' },
  { name: 'Force Reflect', tradition: 'Force', alignment: 'Light', level: 3, castingPeriod: '1 reaction', range: 'Self', duration: 'Instantaneous', concentration: false, summary: 'Intercept incoming ranged energy attack or power, reducing damage and redirecting on high rolls.' },
  { name: 'Telekinesis', tradition: 'Force', alignment: 'Universal', level: 5, castingPeriod: '1 action', range: '60 ft.', duration: '10 min.', concentration: true, summary: 'Move or restrain creatures and objects up to 1,000 lbs. each round.' },
  { name: 'Force Drain', tradition: 'Force', alignment: 'Dark', level: 4, castingPeriod: '1 action', range: '30 ft.', duration: 'Instantaneous', concentration: false, damageType: 'Necrotic', summary: 'CON save for 6d8 necrotic damage; caster regains HP equal to half the damage dealt.' },
  { name: 'Battle Meditation', tradition: 'Force', alignment: 'Light', level: 6, castingPeriod: '1 action', range: '120 ft.', duration: '10 min.', concentration: true, summary: 'Grant allies advantage on saves against fear and bonus damage/coordination on attacks.' },
  { name: 'Force Storm', tradition: 'Force', alignment: 'Dark', level: 8, castingPeriod: '1 action', range: '150 ft.', duration: '1 min.', concentration: true, damageType: 'Lightning', summary: 'Violent swirling tempest unleashes lightning arcs across a wide zone each round.' },
  { name: 'Master Force Stasis', tradition: 'Force', alignment: 'Universal', level: 9, castingPeriod: '1 action', range: '90 ft.', duration: '1 min.', concentration: true, summary: 'Freeze target in unbreakable Force suspension (WIS/CON save) halting all actions and momentum.' },

  // Tech Powers
  { name: 'Energy Shield', tradition: 'Tech', alignment: 'Tech', level: 0, castingPeriod: '1 action', range: 'Self', duration: '1 round', concentration: false, summary: 'Gain temporary resistance to kinetic and energy damage from the next weapon attack.' },
  { name: 'Electrical Burst', tradition: 'Tech', alignment: 'Tech', level: 0, castingPeriod: '1 action', range: 'Self (5-ft. radius)', duration: 'Instantaneous', concentration: false, damageType: 'Lightning', summary: 'DEX save for 1d6 lightning damage to adjacent hostiles.' },
  { name: 'Mending', tradition: 'Tech', alignment: 'Tech', level: 0, castingPeriod: '1 minute', range: 'Touch', duration: 'Instantaneous', concentration: false, summary: 'Repair a single break or tear in a droid plating panel, wire harness, or mechanical item.' },
  { name: 'Ion Blast', tradition: 'Tech', alignment: 'Tech', level: 1, castingPeriod: '1 action', range: '60 ft.', duration: 'Instantaneous', concentration: false, damageType: 'Ion', summary: 'Ranged tech attack dealing 2d6 ion damage; bonus effect against droids and shields.' },
  { name: 'Kolto Pack', tradition: 'Tech', alignment: 'Tech', level: 1, castingPeriod: '1 bonus action', range: '60 ft.', duration: 'Instantaneous', concentration: false, summary: 'Deploy an auto-injector micro-drone restoring 1d4 + Techcasting mod HP.' },
  { name: 'Holographic Disguise', tradition: 'Tech', alignment: 'Tech', level: 1, castingPeriod: '1 action', range: 'Self', duration: '1 hour', concentration: false, summary: 'Project a convincing optical overlay disguising armor, height, or faction markings.' },
  { name: 'Cryo Spray', tradition: 'Tech', alignment: 'Tech', level: 2, castingPeriod: '1 action', range: 'Self (15-ft. cone)', duration: 'Instantaneous', concentration: false, damageType: 'Cold', summary: 'CON save or take 3d8 cold damage and reduce speed by 10 ft. until next turn.' },
  { name: 'Flamethrower', tradition: 'Tech', alignment: 'Tech', level: 2, castingPeriod: '1 action', range: 'Self (15-ft. cone)', duration: 'Instantaneous', concentration: false, damageType: 'Fire', summary: 'Wrist/projector jet forcing DEX save for 4d6 fire damage (half on success).' },
  { name: 'Infiltrate', tradition: 'Tech', alignment: 'Tech', level: 2, castingPeriod: '1 action', range: 'Touch', duration: '1 hour', concentration: true, summary: 'Light-bending cloak renders target invisible until attacking or casting.' },
  { name: 'EMP Detonation', tradition: 'Tech', alignment: 'Tech', level: 3, castingPeriod: '1 action', range: '120 ft.', duration: 'Instantaneous', concentration: false, damageType: 'Ion', summary: '20-ft. sphere of 6d6 ion damage; droids and electronic devices have disadvantage on the CON save.' },
  { name: 'Explosive Probe', tradition: 'Tech', alignment: 'Tech', level: 3, castingPeriod: '1 action', range: '150 ft.', duration: 'Instantaneous', concentration: false, damageType: 'Fire', summary: 'Launch a thermal charge dealing 8d6 fire damage in a 20-ft. radius (DEX save).' },
  { name: 'Carbonite Freeze', tradition: 'Tech', alignment: 'Tech', level: 5, castingPeriod: '1 action', range: '60 ft.', duration: '1 min.', concentration: true, damageType: 'Cold', summary: 'Entomb a target in rapidly hardening carbonite (CON save) restraining and freezing it.' },
  { name: 'Tactical Cloaking Field', tradition: 'Tech', alignment: 'Tech', level: 6, castingPeriod: '1 action', range: 'Self (30-ft. sphere)', duration: '10 min.', concentration: true, summary: 'Shroud your squad inside a mobile stealth shimmer moving with the projector.' },
  { name: 'Orbital Strike Beacon', tradition: 'Tech', alignment: 'Tech', level: 8, castingPeriod: '1 action', range: '1 mile', duration: 'Instantaneous', concentration: false, damageType: 'Fire', summary: 'Paint coordinates for a precision turbolaser burst dealing heavy fire/energy devastation.' },
  { name: 'Syndicate Fail-Safe', tradition: 'Tech', alignment: 'Tech', level: 9, castingPeriod: '1 action', range: '120 ft.', duration: '1 round', concentration: false, damageType: 'Ion', summary: 'Total battlefield blackout shutting down electronics, droids, shields, and power weapons.' },
];

export const SW5E_WEAPONS: Sw5eWeaponDetail[] = [
  { name: 'Hold-out Blaster', family: 'Simple Blaster', damage: '1d4', damageType: 'Energy', cost: 250, weight: '1 lb.', properties: ['Range 30/120', 'Reload 16', 'Hidden', 'Light'] },
  { name: 'Blaster Pistol', family: 'Simple Blaster', damage: '1d6', damageType: 'Energy', cost: 250, weight: '2.5 lb.', properties: ['Range 40/160', 'Reload 16', 'Light'] },
  { name: 'Heavy Blaster Pistol', family: 'Martial Blaster', damage: '1d8', damageType: 'Energy', cost: 500, weight: '3 lb.', properties: ['Range 40/160', 'Reload 12', 'Dexterity 11'] },
  { name: 'Blaster Carbine', family: 'Simple Blaster', damage: '1d6', damageType: 'Energy', cost: 400, weight: '5 lb.', properties: ['Range 60/240', 'Reload 16', 'Two-handed'] },
  { name: 'Blaster Rifle', family: 'Martial Blaster', damage: '1d8', damageType: 'Energy', cost: 550, weight: '9 lb.', properties: ['Range 100/400', 'Reload 12', 'Two-handed'] },
  { name: 'Scattergun', family: 'Martial Blaster', damage: '2d4', damageType: 'Kinetic', cost: 600, weight: '7 lb.', properties: ['Range 15/60', 'Reload 4', 'Burst 2', 'Two-handed'] },
  { name: 'Sniper Rifle', family: 'Martial Blaster', damage: '1d10', damageType: 'Energy', cost: 950, weight: '11 lb.', properties: ['Range 150/600', 'Reload 6', 'Two-handed', 'Dexterity 13'] },
  { name: 'Repeating Blaster', family: 'Martial Blaster', damage: '1d8', damageType: 'Energy', cost: 1100, weight: '14 lb.', properties: ['Range 80/320', 'Reload 20', 'Auto', 'Burst 4', 'Rapid 4', 'Heavy', 'Strength 13'] },
  { name: 'Ion Pistol', family: 'Simple Blaster', damage: '1d4', damageType: 'Ion', cost: 350, weight: '2.5 lb.', properties: ['Range 40/160', 'Reload 16', 'Ionizing'] },
  { name: 'Ion Carbine', family: 'Martial Blaster', damage: '1d6', damageType: 'Ion', cost: 750, weight: '6 lb.', properties: ['Range 60/240', 'Reload 12', 'Two-handed', 'Ionizing'] },
  { name: 'Bowcaster', family: 'Martial Blaster', damage: '1d10', damageType: 'Energy', cost: 1200, weight: '16 lb.', properties: ['Range 60/240', 'Reload 6', 'Burst 2', 'Heavy', 'Strength 15', 'Two-handed'] },
  { name: 'Vibrodagger', family: 'Simple Vibroweapon', damage: '1d4', damageType: 'Kinetic', cost: 120, weight: '1 lb.', properties: ['Finesse', 'Light', 'Thrown (20/60)'] },
  { name: 'Vibroblade', family: 'Martial Vibroweapon', damage: '1d8', damageType: 'Kinetic', cost: 400, weight: '3 lb.', properties: ['Finesse', 'Keen 1'] },
  { name: 'Vibrosword', family: 'Martial Vibroweapon', damage: '1d8', damageType: 'Kinetic', cost: 500, weight: '4 lb.', properties: ['Versatile (1d10)'] },
  { name: 'Vibroaxe', family: 'Martial Vibroweapon', damage: '1d12', damageType: 'Kinetic', cost: 600, weight: '7 lb.', properties: ['Heavy', 'Two-handed', 'Brutal 1'] },
  { name: 'Double-Bladed Vibrostaff', family: 'Martial Vibroweapon', damage: '1d8', damageType: 'Kinetic', cost: 750, weight: '6 lb.', properties: ['Double (1d8)', 'Two-handed'] },
  { name: 'Electrostaff', family: 'Martial Vibroweapon', damage: '1d6', damageType: 'Lightning', cost: 650, weight: '5 lb.', properties: ['Double (1d6)', 'Shocking', 'Two-handed'] },
  { name: 'Lightfoil', family: 'Martial Lightweapon', damage: '1d8', damageType: 'Energy', cost: 1400, weight: '2 lb.', properties: ['Finesse', 'Luminous', 'Hidden'] },
  { name: 'Lightsaber', family: 'Martial Lightweapon', damage: '1d8', damageType: 'Energy', cost: 1600, weight: '2 lb.', properties: ['Luminous', 'Versatile (1d10)'] },
  { name: 'Doublesaber', family: 'Martial Lightweapon', damage: '1d8', damageType: 'Energy', cost: 2400, weight: '4 lb.', properties: ['Double (1d8)', 'Finesse', 'Luminous', 'Two-handed'] },
];

export const SW5E_ARMOR: Sw5eArmorDetail[] = [
  { name: 'Combat Suit', category: 'Light Armor', acFormula: '11 + DEX', cost: 150, weight: '8 lb.', properties: ['None'] },
  { name: 'Fiber Armor', category: 'Light Armor', acFormula: '12 + DEX', cost: 450, weight: '13 lb.', properties: ['None'] },
  { name: 'Mesh Armor', category: 'Medium Armor', acFormula: '13 + DEX (max 2)', cost: 500, weight: '16 lb.', properties: ['None'] },
  { name: 'Weave Armor', category: 'Medium Armor', acFormula: '14 + DEX (max 2)', cost: 750, weight: '22 lb.', properties: ['None'] },
  { name: 'Composite Armor', category: 'Medium Armor', acFormula: '15 + DEX (max 2)', cost: 1200, weight: '38 lb.', properties: ['Bulky'] },
  { name: 'Battle Armor', category: 'Heavy Armor', acFormula: '16 (no DEX)', cost: 900, weight: '45 lb.', properties: ['Bulky', 'Strength 13'] },
  { name: 'Assault Armor', category: 'Heavy Armor', acFormula: '17 (no DEX)', cost: 2200, weight: '55 lb.', properties: ['Bulky', 'Strength 15'] },
  { name: 'Heavy Exoskeleton', category: 'Heavy Armor', acFormula: '18 (no DEX)', cost: 6500, weight: '65 lb.', properties: ['Bulky', 'Strength 15', 'Insulated (slot ready)'] },
  { name: 'Light Physical Shield', category: 'Shield', acFormula: '+1 AC', cost: 150, weight: '4 lb.', properties: ['Light', 'Obtrusive'] },
  { name: 'Medium Energy Shield', category: 'Shield', acFormula: '+2 AC', cost: 450, weight: '6 lb.', properties: ['Obtrusive'] },
  { name: 'Heavy Ballistic Shield', category: 'Shield', acFormula: '+3 AC', cost: 1100, weight: '18 lb.', properties: ['Obtrusive', 'Strength 15'] },
];
