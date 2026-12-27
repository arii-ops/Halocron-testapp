import type { AbilityScores } from '../../types';

export interface NpcPresetTemplate {
  id: string;
  label: string;
  defaultFaction: string;
  defaultSpecies: string;
  role: string;
  creatureType: string;
  cr: string;
  xp: number;
  ac: number;
  armorNote: string;
  hp: number;
  hitDice: string;
  speed: string;
  abilities: AbilityScores;
  saves: string;
  skills: string;
  senses: string;
  languages: string;
  traits: string[];
  actions: { name: string; tag?: string; detail: string }[];
  gear: string[];
}

export const UNIFIED_FACTIONS = [
  'Independent',
  'Galactic Empire',
  'Galactic Republic',
  'Rebel Alliance',
  'CIS / Separatists',
  'Hutt Cartel',
  'Mandalorian Enclave',
  'Crimson Dawn Syndicate',
  'Black Sun',
  'Bounty Hunters Guild',
  'Corporate Sector Authority',
  'Sith Order / Remnant',
  'Jedi Order / Survivor',
] as const;

export const NPC_PRESETS: NpcPresetTemplate[] = [
  {
    id: 'stormtrooper',
    label: 'Stormtrooper',
    defaultFaction: 'Galactic Empire',
    defaultSpecies: 'Human',
    role: 'Imperial Infantry',
    creatureType: 'Humanoid',
    cr: '1/2',
    xp: 100,
    ac: 14,
    armorNote: 'plastoid composite armor',
    hp: 16,
    hitDice: '3d8 + 3',
    speed: '30 ft.',
    abilities: { str: 12, dex: 13, con: 12, int: 10, wis: 10, cha: 10 },
    saves: 'CON +3',
    skills: 'Perception +2, Intimidation +2',
    senses: 'Helmet optics (low-light), passive Perception 12',
    languages: 'Galactic Basic',
    traits: [
      'Disciplined Volley: +1 to hit when attacking a target within 10 ft. of another Stormtrooper.',
      'Filtered Helmet: Advantage on saves vs inhaled gases, smoke, and flashbang glare.',
    ],
    actions: [
      { name: 'E-11 Blaster Rifle', tag: 'Energy', detail: '+3 to hit, range 80/320 ft., 5 (1d8+1) energy damage; Reload 16.' },
      { name: 'Thermal Detonator (Squad 1/rest)', tag: 'Fire', detail: 'Range 30 ft., 10-ft. radius; DC 12 DEX save or 7 (2d6) fire damage.' },
    ],
    gear: ['White plastoid armor kit', 'Encrypted Imperial squad comlink', 'Spare blaster power cell & ration bar'],
  },
  {
    id: 'scout-trooper',
    label: 'Scout Trooper',
    defaultFaction: 'Galactic Empire',
    defaultSpecies: 'Human',
    role: 'Recon Marksman',
    creatureType: 'Humanoid',
    cr: '1',
    xp: 200,
    ac: 14,
    armorNote: 'light scout armor',
    hp: 24,
    hitDice: '4d8 + 6',
    speed: '35 ft.',
    abilities: { str: 10, dex: 15, con: 12, int: 11, wis: 13, cha: 9 },
    saves: 'DEX +4',
    skills: 'Perception +3, Piloting +4, Stealth +4, Survival +3',
    senses: 'Macro-visor optics, passive Perception 13',
    languages: 'Galactic Basic',
    traits: ['Speeder Jockey: Advantage on Piloting checks with speeder bikes; ignores difficult terrain while flanking.'],
    actions: [
      { name: 'Scout Blaster Pistol', tag: 'Energy', detail: '+4 to hit, range 40/160 ft., 5 (1d6+2) energy damage.' },
      { name: 'Long-Barrel Recon Shot', tag: 'Energy', detail: '+4 to hit, range 120/480 ft., 7 (1d10+2) energy damage (must stay stationary).' },
    ],
    gear: ['Camo poncho & flip-up visor', 'Speeder bike beacon key', 'Flare cartridge & signal smoke'],
  },
  {
    id: 'clone-trooper',
    label: 'Clone Trooper',
    defaultFaction: 'Galactic Republic',
    defaultSpecies: 'Human',
    role: 'GAR Infantry',
    creatureType: 'Humanoid',
    cr: '1',
    xp: 200,
    ac: 15,
    armorNote: 'Phase II plastoid armor',
    hp: 27,
    hitDice: '5d8 + 5',
    speed: '30 ft.',
    abilities: { str: 13, dex: 14, con: 13, int: 11, wis: 12, cha: 11 },
    saves: 'STR +3, CON +3',
    skills: 'Athletics +3, Perception +3, Tactics/Lore +2',
    senses: 'HUD visor (low-light & targeting ping), passive Perception 13',
    languages: 'Galactic Basic, Republic tactical hand-sign',
    traits: [
      'Brotherhood Training: Once per turn, deals +1d4 bonus damage if another Clone is within 30 ft. and visible.',
      'Anti-Droid Loadout: Carries EMP poppers granting advantage on saves vs battle droid suppression.',
    ],
    actions: [
      { name: 'DC-15A / DC-15S Blaster', tag: 'Energy', detail: '+4 to hit, range 60/240 ft., 6 (1d8+2) energy damage; Burst 2 option.' },
      { name: 'Droid Popper (EMP, 2/rest)', tag: 'Ion', detail: 'Range 30 ft., 10-ft. radius; DC 12 CON save or 7 (2d6) ion damage (disadvantage for droids).' },
    ],
    gear: ['Phase II Republic armor with unit paint', 'Grappling line & ascent pack', '2x Ion poppers & field med-patch'],
  },
  {
    id: 'clone-commander',
    label: 'Clone Commander',
    defaultFaction: 'Galactic Republic',
    defaultSpecies: 'Human',
    role: 'GAR Officer',
    creatureType: 'Humanoid',
    cr: '3',
    xp: 700,
    ac: 16,
    armorNote: 'reinforced ARC/officer armor',
    hp: 54,
    hitDice: '8d8 + 18',
    speed: '30 ft.',
    abilities: { str: 14, dex: 16, con: 14, int: 13, wis: 14, cha: 14 },
    saves: 'DEX +5, CON +4, WIS +4',
    skills: 'Athletics +4, Insight +4, Perception +4, Persuasion +4',
    senses: 'Command HUD (60 ft. rangefinder), passive Perception 14',
    languages: 'Galactic Basic, Mando’a tactical jargon',
    traits: [
      'Tactical Orders (Recharge 5–6): Bonus action to allow one allied Clone within 30 ft. to immediately move 15 ft. or make one weapon attack.',
    ],
    actions: [
      { name: 'Multiattack', detail: 'Makes two twin DC-17 blaster pistol attacks.' },
      { name: 'DC-17 Blaster Pistol', tag: 'Energy', detail: '+5 to hit, range 40/160 ft., 7 (1d8+3) energy damage.' },
      { name: 'Flash-EMP Volley', tag: 'Ion', detail: 'Range 40 ft., 15-ft. cone; DC 13 CON save, 10 (3d6) ion damage.' },
    ],
    gear: ['Painted pauldron & kama skirt', 'Macrobinoculars & encrypted holoprojector', '2x Bacta patches'],
  },
  {
    id: 'imperial-officer',
    label: 'Imperial Officer',
    defaultFaction: 'Galactic Empire',
    defaultSpecies: 'Human',
    role: 'Tactical Commander',
    creatureType: 'Humanoid',
    cr: '2',
    xp: 450,
    ac: 13,
    armorNote: 'tailored tunic + hidden vest',
    hp: 36,
    hitDice: '8d8',
    speed: '30 ft.',
    abilities: { str: 10, dex: 13, con: 11, int: 15, wis: 13, cha: 16 },
    saves: 'INT +4, CHA +5',
    skills: 'Deception +5, Intimidation +5, Insight +3, Persuasion +5',
    senses: 'passive Perception 11',
    languages: 'Galactic Basic + 1',
    traits: ['Coordinate Fire: Bonus action marks one target—allies have +1 to hit it until start of officer’s next turn.'],
    actions: [
      { name: 'RK-3 Officer Sidearm', tag: 'Energy', detail: '+3 to hit, range 40/160 ft., 4 (1d6+1) energy damage.' },
      { name: 'Issue Priority Order', tag: 'Command', detail: 'One trooper ally within 60 ft. uses its reaction to make a ranged attack.' },
    ],
    gear: ['Rank plaque & code cylinders (security clearance)', 'Encrypted command pad', '250 cr imperial script'],
  },
  {
    id: 'rebel-pilot',
    label: 'Rebel Pilot / Operative',
    defaultFaction: 'Rebel Alliance',
    defaultSpecies: 'Human',
    role: 'Starfighter & Cell Operative',
    creatureType: 'Humanoid',
    cr: '1',
    xp: 200,
    ac: 14,
    armorNote: 'padded flight suit',
    hp: 26,
    hitDice: '5d8 + 4',
    speed: '30 ft.',
    abilities: { str: 10, dex: 16, con: 12, int: 13, wis: 12, cha: 13 },
    saves: 'DEX +5, INT +3',
    skills: 'Piloting +5, Stealth +5, Technology +3',
    senses: 'passive Perception 11',
    languages: 'Galactic Basic + 1',
    traits: ['Slip the Net: Bonus action Disengage or Hide when near machinery, ships, or crowds.'],
    actions: [
      { name: 'A-180 / Rebel Sidearm', tag: 'Energy', detail: '+5 to hit, range 40/160 ft., 6 (1d6+3) energy damage.' },
      { name: 'Ion Grenade (1/rest)', tag: 'Ion', detail: 'Range 30 ft., 10-ft. radius; DC 13 DEX save, 7 (2d6) ion damage.' },
    ],
    gear: ['Flight vest & forged civilian ID', 'Burst-comm transmitter', '1x Kolto shot'],
  },
  {
    id: 'mandalorian-warrior',
    label: 'Mandalorian Warrior',
    defaultFaction: 'Mandalorian Enclave',
    defaultSpecies: 'Human',
    role: 'Armored Shock Trooper',
    creatureType: 'Humanoid',
    cr: '3',
    xp: 700,
    ac: 16,
    armorNote: 'beskar-alloy plate',
    hp: 58,
    hitDice: '9d8 + 18',
    speed: '30 ft., fly 30 ft. (jetpack)',
    abilities: { str: 14, dex: 16, con: 15, int: 11, wis: 13, cha: 12 },
    saves: 'DEX +5, CON +4',
    skills: 'Athletics +4, Perception +3, Piloting +5',
    senses: 'Rangefinder visor (60 ft. darkvision), passive Perception 13',
    languages: 'Galactic Basic, Mando’a',
    traits: ['Beskar Deflection: Resistance to glancing blaster energy on critical rolls.'],
    actions: [
      { name: 'Multiattack', detail: 'Makes two WESTAR pistol attacks.' },
      { name: 'WESTAR Blaster Pistol', tag: 'Energy', detail: '+5 to hit, range 40/160 ft., 7 (1d8+3) energy damage.' },
      { name: 'Wrist Flamethrower (Recharge 5–6)', tag: 'Fire', detail: '15-ft. cone; DC 13 DEX save, 10 (3d6) fire damage.' },
    ],
    gear: ['Jetpack (limited fuel)', 'Whistling bird canister or grapple cable', 'Clan signet & 400 cr'],
  },
  {
    id: 'battle-droid-b2',
    label: 'B2 Super Battle Droid',
    defaultFaction: 'CIS / Separatists',
    defaultSpecies: 'Droid, Class IV',
    role: 'Heavy Droid Infantry',
    creatureType: 'Droid',
    cr: '2',
    xp: 450,
    ac: 15,
    armorNote: 'reinforced durasteel chassis',
    hp: 45,
    hitDice: '6d8 + 18',
    speed: '25 ft.',
    abilities: { str: 17, dex: 10, con: 16, int: 7, wis: 9, cha: 5 },
    saves: 'CON +5',
    skills: 'Intimidation +2',
    senses: 'Optical sensors 60 ft., passive Perception 9',
    languages: 'Binary, understands Basic',
    traits: ['Inorganic Chassis: Immune to poison/psychic; vulnerable to Ion damage.'],
    actions: [
      { name: 'Twin Wrist Blaster', tag: 'Energy', detail: '+5 to hit, range 60/240 ft., 7 (1d8+3) energy damage.' },
      { name: 'Wrist Rocket (1/rest)', tag: 'Fire', detail: 'Range 60 ft., 10-ft. radius; DC 13 DEX save, 14 (4d6) fire damage.' },
    ],
    gear: ['Integrated power core (salvageable 220 cr)', 'Targeting module'],
  },
  {
    id: 'jedi-knight',
    label: 'Jedi Knight / Survivor',
    defaultFaction: 'Jedi Order / Survivor',
    defaultSpecies: 'Human',
    role: 'Force Guardian',
    creatureType: 'Humanoid',
    cr: '4',
    xp: 1100,
    ac: 16,
    armorNote: 'Force defense + armored robe',
    hp: 68,
    hitDice: '10d8 + 23',
    speed: '30 ft.',
    abilities: { str: 12, dex: 17, con: 14, int: 12, wis: 16, cha: 15 },
    saves: 'WIS +5, CHA +4',
    skills: 'Acrobatics +5, Insight +5, Lore +3',
    senses: 'Sense Force, passive Perception 13',
    languages: 'Galactic Basic + 2',
    traits: ['Forcecasting (Save DC 13, 14 pts): At-Will: force push/pull, saber throw. 1st–2nd: heal, force leap, affect mind, force wave.'],
    actions: [
      { name: 'Multiattack', detail: 'Makes two lightsaber attacks.' },
      { name: 'Lightsaber', tag: 'Energy', detail: '+5 to hit, reach 5 ft., 7 (1d8+3) energy damage; luminous.' },
      { name: 'Deflect / Reflect (Reaction)', tag: 'Force', detail: 'Reduce incoming ranged blaster hit by 1d10+3.' },
    ],
    gear: ['Custom lightsaber hilt', 'Worn cloak & travel comlink', 'Old Jedi temple holo-map shard'],
  },
];

export interface FactionShipFlavor {
  manufacturers: string[];
  livery: string;
  typicalGear: string[];
  escortOrCrew: string;
  dockingNote: string;
}

export const FACTION_SHIP_FLAVOR: Record<string, FactionShipFlavor> = {
  'Galactic Empire': {
    manufacturers: ['Sienar Fleet Systems', 'Kuat Drive Yards'],
    livery: 'Matte grey hull plates, twin ion shriek, sharp triangular or hex-panel silhouette.',
    typicalGear: ['Encrypted Imperial IFF transponder', 'Strict sensor tracking array'],
    escortOrCrew: 'Stormtrooper security detail & clipped naval bridge officers.',
    dockingNote: 'Patrol docks grant automatic clearance; unauthorized scans ping local garrison.',
  },
  'Galactic Republic': {
    manufacturers: ['Kuat Systems Engineering', 'Incom Corporation'],
    livery: 'Crisp white-and-crimson hull stripes with painted battalion insignias.',
    typicalGear: ['Republic tactical uplink', 'High-output forward laser batteries'],
    escortOrCrew: 'Clone naval crew & astromech maintenance socket.',
    dockingNote: 'Standard GAR registry recognized at core and allied garrison bays.',
  },
  'Rebel Alliance': {
    manufacturers: ['Incom Corporation', 'Koensayr Manufacturing', 'Gallofree Yards'],
    livery: 'Weathered off-white hull patched with mismatched primer and scuffed red/gold markings.',
    typicalGear: ['Aftermarket sensor dampeners', 'Quick-burn emergency hyperdrive'],
    escortOrCrew: 'Volunteer pilots, smuggler mechanics, and cobbled-together droid helpers.',
    dockingNote: 'Uses masked civilian transponder codes; hides quickly in asteroid belts.',
  },
  'CIS / Separatists': {
    manufacturers: ['Baktoid Fleet Ordnance', 'Hoersch-Kessel Drive'],
    livery: 'Slate-blue and brushed bronze armor plating with geometric Trade Federation chevrons.',
    typicalGear: ['Droid-brain fire control', 'Automated point-defense grids'],
    escortOrCrew: 'Tactical droid commander + B1/B2 maintenance squads.',
    dockingNote: 'Minimal life support required unless carrying organic dignitaries.',
  },
  'Hutt Cartel': {
    manufacturers: ['Corellian Engineering Corp', 'Kuat Systems Engineering'],
    livery: 'Gilded brass trim over soot-stained cargo hulls bearing faint Kajidic sigils.',
    typicalGear: ['Shielded smuggling bays', 'Concealed quad-laser blisters'],
    escortOrCrew: 'Mercenary gunners, Gamorrean deck guards, and reluctant mechanics.',
    dockingNote: 'Harbors rarely inspect Hutt manifests—bribe fees waived inside Hutt Space.',
  },
  'Mandalorian Enclave': {
    manufacturers: ['MandalMotors', 'Corellian Engineering Corp'],
    livery: 'Charcoal and muted clan-colored plating reinforced with angular armor baffles.',
    typicalGear: ['Close-range heavy cannons', 'Precision tractor/boarding clamp'],
    escortOrCrew: 'Tight-knit clan crew where every member cross-trains on shields and turrets.',
    dockingNote: 'High-heat exhaust signature; fiercely territorial over docking bay access.',
  },
  'Crimson Dawn Syndicate': {
    manufacturers: ['Kuat Systems Engineering', 'Sienar Fleet Systems'],
    livery: 'Obsidian satin hull finish with subtle crimson running lights along intake vents.',
    typicalGear: ['Spoofed diplomatic transponders', 'Luxury covert passenger cabins'],
    escortOrCrew: 'Well-dressed syndicate couriers backed by silent cybernetic enforcers.',
    dockingNote: 'Clears high-sector customs via layered corporate shell registries.',
  },
  'Black Sun': {
    manufacturers: ['Corellian Engineering Corp', 'MandalMotors'],
    livery: 'Deep gunmetal stripes and reinforced boarding rams built for intimidation.',
    typicalGear: ['Overcharged ion cannons', 'Reinforced brig holding cells'],
    escortOrCrew: 'Debt-bound crew and ruthless syndicate captains.',
    dockingNote: 'Often sails under forged mining guild permits.',
  },
  Independent: {
    manufacturers: ['Corellian Engineering Corp', 'Koensayr Manufacturing', 'Gallofree Yards'],
    livery: 'Sun-bleached paint, mismatched hull welds, and custom nose art.',
    typicalGear: ['Improvised cargo tie-downs', 'Reliable second-hand shields'],
    escortOrCrew: 'Small freelance crew scraping fuel credits job by job.',
    dockingNote: 'Subject to full standard dockyard inspections and tariff checks.',
  },
};

export const LOOT_ORIGINS: Record<string, string> = {
  Any: 'General galactic circulation',
  'Imperial Surplus': 'Stamped with faded Imperial requisition serials (black-market heat if sold openly)',
  'Republic Clone-Era': 'Weathered GAR military stock from the Clone Wars; durable and prized by collectors',
  'Rebel Field-Mod': 'Hand-tuned by cell engineers using salvaged parts; quirky but reliable',
  'Mandalorian': 'Heavy-duty forged alloy bearing faint clan tooling marks; highly respected',
  'Sith / Dark Relic': 'Cold metallic sheen etched with subtle arcane geometry; faintly unsettling',
  'Cartel Contraband': 'Smuggler-wrapped cargo carrying false customs seals and hidden compartments',
};

export const LOOT_LOCK_CHECKS = [
  'Unlocked — hidden beneath loose cargo webbing (DC 12 Investigation to notice extra compartment)',
  'Electronic Mag-Lock — DC 13 Slicer’s Kit (or 2 rounds with plasma torch)',
  'Booby-Trapped Ion Seal — DC 14 Perception to spot, DC 13 Technology to disarm (else 2d6 ion)',
  'Biometric Guild Latch — DC 15 Deception/Slicer spoof (or locate owner’s thumb/keycard)',
];

export const PLANET_ARRIVAL_OPENERS = [
  'Orbital traffic controllers assign a crowded secondary berth overlooking rusting refinery cranes and orange haze.',
  'The ship breaks cloud cover into a jagged skyline lit by amber sodium beacons and fluttering trade banners.',
  'Sub-space customs pings demand docking fees immediately while cargo barges queue three-deep across the landing shelf.',
  'Silence greets your approach—automated landing lights guide you down onto damp, oil-stained duracrete.',
];

export const CANTINA_VIBES_SELECTABLE = [
  'Spaceport Dive',
  'Upper-Tier Lounge',
  'Underlevel Den',
  'Mining Outpost',
  'Orbital Station',
  'Rebel Safehouse',
] as const;
