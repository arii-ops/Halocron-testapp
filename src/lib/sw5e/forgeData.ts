export interface MandalorianPosture {
  id: string;
  label: string;
  creedNote: string;
  helmetRule: string;
  defaultFaction: string;
}

export const MANDO_POSTURES: MandalorianPosture[] = [
  {
    id: 'clan-warrior',
    label: 'Clan Warrior',
    creedNote: 'Loyal to house banner, ancestral lands, and mutual defense of Mandalore’s sector worlds.',
    helmetRule: 'Optional off-duty; strictly worn in formal parley and combat.',
    defaultFaction: 'Mandalorian Clans',
  },
  {
    id: 'children-of-the-watch',
    label: 'Children of the Watch',
    creedNote: 'Orthodox covert sect following the Way of the Mandalore and strict foundling traditions.',
    helmetRule: 'Never removed in front of another living soul ("This is the Way").',
    defaultFaction: 'Mandalorian Clans',
  },
  {
    id: 'nite-owls',
    label: 'Nite Owls / Recon',
    creedNote: 'Agile airborne strike unit emphasizing coordinated jetpack tactics and precision breaching.',
    helmetRule: 'Stylized avian visor; frequently removed inside trusted fleet quarters.',
    defaultFaction: 'Mandalorian Clans',
  },
  {
    id: 'mercenary-exile',
    label: 'Mercenary / Exile',
    creedNote: 'Independent bounty hunter or ronin selling beskar steel outside clan feuds.',
    helmetRule: 'Personal preference; armor often mixed with scavenged alloys.',
    defaultFaction: 'Bounty Hunters Guild',
  },
  {
    id: 'clan-ordo',
    label: 'Clan Ordo (War-Forged)',
    creedNote: 'Fierce traditionalists honoring Mandalore the Preserver (Canderous Ordo) — disciplined heavy-assault tactics and unwavering clan loyalty.',
    helmetRule: 'Worn in all operations and councils; bears weathered battle scars with pride.',
    defaultFaction: 'Clan Ordo',
  },
  {
    id: 'death-watch',
    label: 'Death Watch (Clan Vizsla)',
    creedNote: 'Militant splinter faction formed on Concordia under Pre Vizsla, seeking to restore Mandalore’s ancient warrior empire by force.',
    helmetRule: 'Strict slate-blue armor with Shriek-Hawk crest; visor rarely lifted before outsiders.',
    defaultFaction: 'Death Watch / Clan Vizsla',
  },
  {
    id: 'shadow-collective',
    label: 'Maul’s Super Commandos (Vizsla)',
    creedNote: 'Shadow Collective shock troopers loyal to Darth Maul after the Darksaber duel — brutal crimson-and-obsidian armor adorned with horned helms.',
    helmetRule: 'Red-and-black repainted Vizsla plates; Zabrak-style cranial horns mark elite loyalty.',
    defaultFaction: 'Death Watch / Clan Vizsla',
  },
];

export const MANDO_HOMEWORLDS = [
  'Concordia (O-7)',
  'Mandalore (O-7)',
  'Kalevala (O-7)',
  'Concord Dawn (P-7)',
  'Krownest (O-6)',
  'Ordo (O-7)',
  'Dxun (O-10)',
  'Ruhnuk (O-8)',
  'Darvannis (T-8)',
  'Shogun (O-7)',
] as const;

export const MANDO_CLAN_NAMES = [
  'Clan Wren',
  'Clan Kryze',
  'Clan Vizsla',
  'Clan Ordo',
  'Clan Fett',
  'Clan Rook',
  'Clan Saxon',
  'Clan Skirata',
  'Clan Eldar',
  'Clan Beroya',
  'Clan Vau',
  'Clan Awaud',
  'Clan Kote',
  'Clan Solus',
] as const;

export const MANDO_SIGNETS = [
  'Mythosaur Skull (traditional strength & legacy)',
  'Shriek-Hawk (speed, vigilance, and protection of kin)',
  'Mudhorn (tenacity earned against overwhelming odds)',
  'Strill Hound (relentless tracker across any world)',
  'Nite Owl Crest (precision strikes from above)',
  'Beskar Anvil (master smiths and keepers of the forge)',
  'Twin Jaig Eyes (battlefield honor awarded by leaders)',
  'Shattered Moon of Concordia (exiles & mine survivors)',
  'Crimson Rancor Tooth (tamed chaos & frontier grit)',
  'Rising Krayt (endurance in harsh outer sectors)',
] as const;

export const MANDO_MOTTOS = [
  'Aliit ori’shya tal’din — Family is more than bloodline.',
  'Ib’tuur jatne tuur ash’ad kyr’amur — Today is a good day for someone else to die.',
  'Mando’ad draar digu — A Mandalorian never forgets.',
  'Kote lo’shebs’ul narit — You can keep your glory; I want results.',
  'Bic ni skirata — Stand firm until the ridge breaks.',
  'Ver’alor be kar’ta — Steel forged by quiet resolve.',
  'Oya manda — Hunt together, return whole.',
] as const;

export const MANDO_COLOR_SCHEMES = [
  { colors: 'Cobalt Blue & Brushed Silver', meaning: 'Reliability & endurance' },
  { colors: 'Deep Ochre Gold & Matte Slate', meaning: 'Vengeance & relentless tracking' },
  { colors: 'Muted Crimson & Dark Gunmetal', meaning: 'Honoring a fallen parent or mentor' },
  { colors: 'Forest Sage & Weathered Iron', meaning: 'Duty to clan & ancestral terrain' },
  { colors: 'Bare Beskar & Brass Trim', meaning: 'Forged pure; unburdened by old feuds' },
  { colors: 'Obsidian Black & Burnished Copper', meaning: 'Justice & covert discipline' },
  { colors: 'Bone White & Ash Grey', meaning: 'New beginning after hard exile' },
  { colors: 'Gunmetal Bronze & Scorched Iron', meaning: 'Clan Ordo — unyielding frontline tenacity' },
  { colors: 'Death Watch Slate Blue & Black', meaning: 'Clan Vizsla — militant restoration of the old ways' },
  { colors: 'Mauldalorian Crimson & Horned Obsidian', meaning: 'Shadow Collective — allegiance forged under Maul' },
] as const;

export const MANDO_ARMOR_MODULES = [
  { name: 'Whistling Birds Launcher', slot: 'Vambrace', detail: '4× micro-munitions; 1 action, targets up to 4 creatures in 30 ft, DC 14 DEX or 1d6 kinetic each (1/long rest).' },
  { name: 'ZX Miniature Flame Projector', slot: 'Vambrace', detail: '15-ft cone; DC 13 DEX save or 2d6 fire damage; ignites loose cloth & flushes cover (Recharge 5–6).' },
  { name: 'Fibercord Whip / Grapple', slot: 'Vambrace', detail: '30-ft tether; bonus action grapple/pull medium target (DC 13 STR) or anchor to overhead ledge.' },
  { name: 'Repulsor Pulse Gauntlet', slot: 'Vambrace', detail: '10-ft melee shockwave; pushes target 15 ft and forces DC 13 STR save or knocked prone.' },
  { name: 'Z-6 Jetpack (Standard)', slot: 'Backplate', detail: '30-ft flying speed in short bursts; includes 1× anti-vehicle homing missile (3d6 fire + 1d6 kinetic, 120 ft).' },
  { name: 'JT-12 Reconnaissance Pack', slot: 'Backplate', detail: '40-ft quiet gliding/boost jump; advantage on Stealth checks while perched on high ground.' },
  { name: 'Macrobinocular Rangefinder', slot: 'Buy’ce (Helmet)', detail: '360° telemetry HUD; ignores half-cover penalties within 120 ft and adds +2 passive Perception.' },
  { name: 'Heat & Ion Visor Filter', slot: 'Buy’ce (Helmet)', detail: 'See through smoke/dust up to 60 ft; advantage on saving throws against flashbang or blinding flares.' },
  { name: 'Energy Buckler Vambrace', slot: 'Vambrace', detail: 'Reaction: deploy compact plasma shield for +2 AC against one incoming blaster or melee strike.' },
] as const;

export const MANDO_WEAPONS = [
  { name: 'Amban Phase-Pulse Rifle', detail: '1d10 lightning (range 100/300 ft); melee bayonet mode deals 1d8 lightning and disrupts electronics (DC 13 CON stun).' },
  { name: 'Twin WESTAR-35 Blasters', detail: '1d6 energy (range 40/120 ft, Light, Burst); quick-draw synergy for mobile jetpack turns.' },
  { name: 'Beskad Heavy Sabre', detail: '1d8 kinetic (Versatile 1d10, Cortosis-weave); resists lightsaber/lightweapon sundering on parries.' },
  { name: 'EE-3 Marksman Carbine', detail: '1d8 energy (range 80/240 ft, Burst 2); stable three-round precision burst.' },
  { name: 'Beskar Spear (Quarterstaff)', detail: '1d8 kinetic (Reach, Finesse); deflects glancing energy strikes when wielded defensively.' },
  { name: 'Ripper Slugthrower Pistol', detail: '1d8 kinetic (range 30/90 ft, Armor-piercing); bypasses basic energy deflectors and shield screens.' },
  { name: 'Ordo Heavy Repeating Blaster', detail: '2d6 energy (range 80/240 ft, Heavy, Burst 3); built for trench suppression and armored drops.' },
  { name: 'Darksaber-Pattern Vibro-Sabre', detail: '1d8 kinetic/energy (Finesse, Cortosis-weave); prized by Vizsla duelists and Super Commando captains.' },
] as const;

export const MANDO_STRONGHOLDS = [
  'Subterranean mine bunker carved into Concordia’s iron ridge with two hidden shuttle vents.',
  'Cliff-face stone keep overlooking Kalevala’s stormy western coast with automated anti-air turrets.',
  'Hollowed asteroid repair dock drifting outside the Concord Dawn debris ring.',
  'Fortified underground armory beneath a neutral cantina with blast-proof forge doors.',
  'Old Republic forward barracks refurbished with solar condensers and sniper towers on Ruhnuk.',
  'Clan Ordo red-stone proving citadel above a hidden Basilisk war-droid hangar on Ordo (O-7).',
  'Dxun predator-jungle camp fortified with plasma perimeter pylons and camouflaged Kom’rk pads.',
  'Shadow Collective spire command room overlooking Sundari’s glassed docks and detention vaults.',
] as const;

export const MANDO_HOOKS = [
  'Imperial scavengers hauled a crate of stolen beskar ingots off-world—recover it intact before they melt the clan marks.',
  'A rival covert claims an ancient mythosaur signet found in Concordia’s deep shafts and calls for honorable trial.',
  'A young foundling escaped a syndicate slave barge and carries encrypted sector coordinates sewn into their cloak.',
  'The clan’s armorer needs rare cortosis ore from a derelict cruiser drifting near Dxun before the next raid.',
  'A bounty contract unexpectedly targets a fellow Mandalorian who quietly deserted during the Great Purge.',
  'Clan Ordo elders offer safe passage and heavy armor upgrades if the crew retrieves a lost Basilisk nav-core from Dxun.',
  'Death Watch scouts in Concordia’s mines intercept a Maul-loyalist courier carrying coded Shadow Collective strike plans.',
  'Supporters of Clan Vizsla and Maul’s Super Commandos clash over a hidden Darksaber-era weapons cache beneath Sundari.',
] as const;

export interface ClanSignature {
  defaultPostureId: string;
  defaultHomeworld: string;
  defaultColors: { colors: string; meaning: string };
  defaultSignet: string;
  defaultMotto: string;
  defaultStronghold: string;
  defaultHook: string;
}

export const CLAN_SIGNATURES: Partial<Record<string, ClanSignature>> = {
  'Clan Ordo': {
    defaultPostureId: 'clan-ordo',
    defaultHomeworld: 'Ordo (O-7)',
    defaultColors: { colors: 'Gunmetal Bronze & Scorched Iron', meaning: 'Clan Ordo — unyielding frontline tenacity' },
    defaultSignet: 'War-Torn Basilisk Crest (Clan Ordo frontline honor)',
    defaultMotto: 'For Clan Ordo, no ridge falls while one warrior still stands.',
    defaultStronghold: 'Clan Ordo red-stone proving citadel above a hidden Basilisk war-droid hangar on Ordo (O-7).',
    defaultHook: 'Clan Ordo elders offer safe passage and heavy armor upgrades if the crew retrieves a lost Basilisk nav-core from Dxun.',
  },
  'Clan Vizsla': {
    defaultPostureId: 'death-watch',
    defaultHomeworld: 'Concordia (O-7)',
    defaultColors: { colors: 'Death Watch Slate Blue & Black', meaning: 'Clan Vizsla — militant restoration of the old ways' },
    defaultSignet: 'Shriek-Hawk (House Vizsla / Death Watch emblem)',
    defaultMotto: 'Only the strongest shall rule Mandalore.',
    defaultStronghold: 'Subterranean mine bunker carved into Concordia’s iron ridge with two hidden shuttle vents.',
    defaultHook: 'Death Watch scouts in Concordia’s mines intercept a Maul-loyalist courier carrying coded Shadow Collective strike plans.',
  },
};

export interface RelicEffect {
  name: string;
  era: string;
  alignment: 'Dark Side' | 'Light Side' | 'Neutral / Ancient';
  type: 'Holocron' | 'Weapon / Hilt' | 'Armor / Mask' | 'Ritual Artifact';
  powerSummary: string;
  activeTrait: string;
  complication: string;
  containmentDc: string;
  originWorld: string;
}

export const RELIC_ORIGINS = [
  'Korriban / Moraband (R-5)',
  'Dromund Kaas (R-5)',
  'Tython (L-10)',
  'Malachor V (S-4)',
  'Ziost (R-4)',
  'Yavin IV (P-6)',
  'Dxun (O-10)',
  'Lehon / Rakata Prime (F-11)',
  'Ilum (G-7)',
  'Zeffo (N-3)',
  'Exegol (D-6)',
  'Ossus (R-6)',
] as const;

export const RELIC_ARTIFACTS: RelicEffect[] = [
  {
    name: 'Pyramid of Ajunta Pall',
    era: 'Old Republic · SWTOR',
    alignment: 'Dark Side',
    type: 'Holocron',
    powerSummary: 'Encrypted crimson pyramid holding combat alchemy notes from the First Great Schism.',
    activeTrait: 'Attuned Force-user gains +1 to Force attack rolls and learns 1 bonus Dark-side power (at GM discretion) while carrying it.',
    complication: 'Whispers push the bearer to never back down from an insult; DC 14 WIS save when insulted in public or take disadvantage on Persuasion.',
    containmentDc: 'DC 16 Lore / Force',
    originWorld: 'Korriban / Moraband (R-5)',
  },
  {
    name: 'Curved Hilt of the Shadow Hand',
    era: 'High Republic / Sith',
    alignment: 'Dark Side',
    type: 'Weapon / Hilt',
    powerSummary: 'Electrum-inlaid dueling lightsaber housing a cracked synthetic blood-red kyber crystal.',
    activeTrait: 'Functions as a +1 enhanced lightweapon; crits deal an extra 1d6 necrotic damage and emit crackling embers.',
    complication: 'On a natural 1 attack roll, the cracked emitter vents plasma dealing 1d4 fire damage to the wielder.',
    containmentDc: 'DC 15 Technology / Force',
    originWorld: 'Dromund Kaas (R-5)',
  },
  {
    name: 'Mask of the Silent Arbiter',
    era: 'SWTOR / Eternal Empire',
    alignment: 'Dark Side',
    type: 'Armor / Mask',
    powerSummary: 'Blackened phrik faceplate worn by ancient Dark Council enforcers.',
    activeTrait: 'Advantage on Intimidation checks; 1/short rest cast Fear or Cause Fear (DC 14 WIS) without spending Force points.',
    complication: 'Grants haunting insomnia—bearer recovers 1 fewer Hit Die on long rests if they sleep within 30 ft of the mask.',
    containmentDc: 'DC 15 WIS / Containment Box',
    originWorld: 'Ziost (R-4)',
  },
  {
    name: 'Starlight Astrium Sphere',
    era: 'Ancient Zeffo / Pre-Republic',
    alignment: 'Neutral / Ancient',
    type: 'Ritual Artifact',
    powerSummary: 'Suspended brass-and-obsidian gyroscope etched with hyperspace vectors predating the Jedi Order.',
    activeTrait: 'Grants advantage on Astrogation checks toward uncharted worlds and reduces deep-space jump hazards by 1 step.',
    complication: 'Pulses softly near strong Force nexuses, drawing nearby Force-sensitive hunters within 5 miles.',
    containmentDc: 'DC 14 Investigation / Lore',
    originWorld: 'Zeffo (N-3)',
  },
  {
    name: 'Noetikon of Tranquil Stone',
    era: 'Old Republic · KOTOR',
    alignment: 'Light Side',
    type: 'Holocron',
    powerSummary: 'Luminous pale-blue dodecahedron storing calm healing meditations and forgotten battle stances.',
    activeTrait: 'During a short rest, up to 4 allies regain +1d6 extra HP and end one Frightened or Charmed condition.',
    complication: 'Refuses to open for anyone carrying active Dark-side corruption or stolen sentient cargo.',
    containmentDc: 'DC 13 Persuasion / Insight',
    originWorld: 'Tython (L-10)',
  },
  {
    name: 'Ossus Sun-Blade Emitter',
    era: 'Tales of the Jedi · EU',
    alignment: 'Light Side',
    type: 'Weapon / Hilt',
    powerSummary: 'Carved wooden-wrap lightsaber hilt recovered from burned archive vaults on Ossus.',
    activeTrait: '+1 lightweapon emitting crisp amber-gold light; casts bright light 20 ft and sheds advantage vs illusions inside the aura.',
    complication: 'Imperial or Sith scanners pick up its harmonic crystal signature from twice standard sensor range.',
    containmentDc: 'DC 14 Lore',
    originWorld: 'Ossus (R-6)',
  },
  {
    name: 'Censer of Massassi Ash',
    era: 'Exar Kun War · EU',
    alignment: 'Dark Side',
    type: 'Ritual Artifact',
    powerSummary: 'Heavy bronze urn radiating dry static heat, bound with ancient Sith glyph bands.',
    activeTrait: 'As an action (1/day), shroud a 20-ft radius in biting dark ash; enemies inside take 2d6 necrotic and move at half speed.',
    complication: 'Electronics inside 10 ft suffer intermittent static; droid allies roll DC 12 CON save at combat start or drop 10 ft speed.',
    containmentDc: 'DC 16 Arcana / Lore',
    originWorld: 'Yavin IV (P-6)',
  },
  {
    name: 'Rakata Mind-Prison Shard',
    era: 'Infinite Empire · KOTOR',
    alignment: 'Neutral / Ancient',
    type: 'Ritual Artifact',
    powerSummary: 'Smooth obsidian prism humming faintly with trapped echoes of an ancient Rakata war-captain.',
    activeTrait: '1/day communicate telepathically with the shard for advantage on one History, Lore, or tactical Trap check.',
    complication: 'Attempts to bargain freedom in return for secrets—if dropped below 25% HP while holding it, DC 14 WIS save vs brief command.',
    containmentDc: 'DC 17 Technology / Force',
    originWorld: 'Lehon / Rakata Prime (F-11)',
  },
  {
    name: 'Mantle of the Warder',
    era: 'High Republic',
    alignment: 'Light Side',
    type: 'Armor / Mask',
    powerSummary: 'Woven gold-and-ivory Jedi temple cloak laced with subtle defensive cortosis threads.',
    activeTrait: 'Grants +1 AC when wearing light or no armor; 1/long rest reduce incoming energy or Force damage by 1d10+3 as a reaction.',
    complication: 'Unmistakably Jedi craftsmanship—draws immediate scrutiny from Imperial agents, inquisitors, and collectors.',
    containmentDc: 'DC 12 Sleight of Hand (conceal)',
    originWorld: 'Ilum (G-7)',
  },
  {
    name: 'Holocron of the Wayfinder',
    era: 'Dark Empire / Sequel Era',
    alignment: 'Dark Side',
    type: 'Holocron',
    powerSummary: 'Triangular brass-and-glass pyramid plotting safe corridors through deadly nebula gravity wells.',
    activeTrait: 'Unlocks charted access to hidden red-nebula redoubts and cuts navigation DC inside nebulae by 4.',
    complication: 'Contains a dormant dead-man tracker triggered if connected directly to an Imperial Core terminal.',
    containmentDc: 'DC 16 Slicer’s Kit / Lore',
    originWorld: 'Exegol (D-6)',
  },
  {
    name: 'War-Mask of Freedon Nadd',
    era: 'Old Republic · EU',
    alignment: 'Dark Side',
    type: 'Armor / Mask',
    powerSummary: 'Tarnished bronze war helm discovered beneath predator-haunted jungles on Dxun.',
    activeTrait: '+2 to melee damage rolls while below half HP; grants resistance to psychic damage.',
    complication: 'Predators within 2 miles smell dark ozone from the helm and hunt the wearer relentlessly at night.',
    containmentDc: 'DC 16 Survival / Force',
    originWorld: 'Dxun (O-10)',
  },
  {
    name: 'Malachor Echo Crystal',
    era: 'KOTOR II · Old Rep',
    alignment: 'Neutral / Ancient',
    type: 'Weapon / Hilt',
    powerSummary: 'Pale violet fractured crystal resonant with the mass-shadow scars of Malachor V.',
    activeTrait: 'Socketed in a lightweapon or blaster core: 1/short rest add 2d6 force damage and knock a Medium target back 10 ft.',
    complication: 'Nearby glass, water, and dust tremble gently whenever the bearer grows angry or wounded.',
    containmentDc: 'DC 15 Mechanics / Lore',
    originWorld: 'Malachor V (S-4)',
  },
];

export const RELIC_OWNERS = [
  'Exiled Jedi archaeologist killed mid-extraction',
  'Minor Dark Council apprentice fleeing a rival purge',
  'Czerka Corporation black-budget salvage team',
  'Collector aboard Nar Shaddaa’s upper Promenade vault',
  'Mandalorian mercenary who never realized what it really was',
  'Hutt majordomo keeping it locked behind a false wine cellar',
] as const;

export const RELIC_CONTAINERS = [
  'Lead-lined durasteel stasis chest wired to a quiet thermal alarm',
  'Hollowed astromech chassis sealed with corroded cargo wax',
  'Velvet-wrapped ivory case tucked inside a diplomatic courier satchel',
  'Cracked stone plinth shielded by an ancient flickering ray field',
  'False bottom under a crate of standard blaster power cells',
] as const;
