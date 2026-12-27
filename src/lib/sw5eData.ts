export const SPECIES = [
  'Human', "Twi'lek", 'Bothan', 'Rodian', 'Chiss', 'Mirialan', 'Zabrak',
  'Miraluka', 'Wookiee', 'Trandoshan', 'Duros', 'Devaronian', 'Kel Dor',
  'Nautolan', 'Togruta', 'Sullustan', 'Mon Calamari', 'Ithorian',
  'Droid (Class II)', 'Droid (Class IV)', 'Jawa', 'Gamorrean', 'Cathar',
  'Pantoran', 'Keldor', 'Falleen', 'Arkanian',
];

export const SW5E_CLASSES = [
  { name: 'Berserker', role: 'Frontline Bruiser', hitDie: 12, primary: 'str' as const },
  { name: 'Consular', role: 'Force Mystic', hitDie: 6, primary: 'wis' as const },
  { name: 'Engineer', role: 'Tech Specialist', hitDie: 8, primary: 'int' as const },
  { name: 'Fighter', role: 'Tactical Soldier', hitDie: 10, primary: 'dex' as const },
  { name: 'Guardian', role: 'Force Duelist', hitDie: 10, primary: 'cha' as const },
  { name: 'Monk', role: 'Martial Adept', hitDie: 8, primary: 'dex' as const },
  { name: 'Operative', role: 'Scoundrel / Spy', hitDie: 8, primary: 'dex' as const },
  { name: 'Scholar', role: 'Field Analyst', hitDie: 8, primary: 'int' as const },
  { name: 'Scout', role: 'Bounty Tracker', hitDie: 10, primary: 'dex' as const },
  { name: 'Sentinel', role: 'Shadow Force-User', hitDie: 8, primary: 'wis' as const },
];

export const FACTIONS = [
  'Independent',
  'Hutt Cartel',
  'Galactic Republic',
  'Sith Empire / Remnant',
  'Bounty Hunters Guild',
  'Crimson Dawn Syndicate',
  'Rebel Cell / Resistance',
  'Corporate Sector Authority',
  'Black Sun',
  'Mandalorian Enclave',
  'Exchange Smugglers',
];

export const FIRST_NAMES = [
  'Kael', 'Veyra', 'Toren', 'Sera', 'Dax', 'Nyx', 'Corin', 'Juno', 'Brak',
  'Lira', 'Renn', 'Zara', 'Orin', 'Tala', 'Marek', 'Syra', 'Hollis', 'Kess',
  'Draven', 'Cade', 'Bela', 'Vorn', 'Asha', 'Rik', 'Solen', 'Fenn', 'Yara',
  'Garrick', 'Iven', 'Paz', 'Kira', 'Malik', 'Tova', 'Dex', 'Vex', 'Osha',
];

export const LAST_NAMES = [
  'Varan', 'Korr', 'Solvay', 'Thane', 'Drak', 'Valen', 'Rusk', 'Mirek',
  'Calder', 'Nero', 'Sable', 'Ordo', 'Vos', 'Kest', 'Dorn', 'Halcy',
  'Trell', 'Bane', 'Stark', 'Morrow', 'Jaxx', 'Vane', 'Talos', 'Rook',
  'Sykes', 'Ferro', 'Quill', 'Krell', 'Nolan', 'Daro', 'Vess', 'Arden',
];

export const APPEARANCES = [
  'Wears a salt-stained flight jacket patched with mismatched hull decals',
  'Has a faint plasma burn across the left knuckle and keeps gloves tucked in a belt loop',
  'Draped in a layered slate poncho over scuffed composite shoulder plates',
  'Bears a polished brass prosthetic forearm etched with sector coordinates',
  'Keeps an old datachip on a braided leather cord and rarely sits with a back to the door',
  'Dressed in immaculate charcoal tailoring ruined by desert dust along the boots',
  'Wears a cracked visor pushed high on the forehead and smells faintly of engine coolant',
  'Tall, lean posture with clipped fingernails stained permanently by machine grease',
];

export const MANNERISMS = [
  'Taps a credit chip rhythmically across the knuckles before making an offer',
  'Speaks in calm, clipped sentences and never raises their voice above a murmur',
  'Constantly adjusts an earpiece tuned to local docking-bay traffic chatter',
  'Quotes old spacer proverbs as though every deal were a weather forecast',
  'Laughs briefly before naming the true price of any dangerous favor',
  'Refuses to blink during tense bargaining and writes figures instead of saying them aloud',
  'Drops half-finished words when listening to someone behind the party',
  'Paces three steps left, three steps right while sorting through manifests',
];

export const MOTIVATIONS = [
  'Buying back a confiscated freighter before the impound auction at month-end',
  'Clearing a sibling’s blood-debt with a ruthless syndicate enforcer',
  'Tracking down the officer who falsified a planetary bombardment report',
  'Escaping a lingering bounty posted under an alias they swore was burned',
  'Funding a quiet clinic for refugees on an uncharted moon',
  'Recovering a pre-war navigation holocron lost in a nearby nebula',
  'Securing exclusive docking rights at a booming ore-processing station',
  'Discrediting a corrupt magistrate without triggering open martial law',
];

export const SECRETS = [
  'Quietly feeds shipping routes to a rival pirate crew once every cycle',
  'Was previously a low-ranking intelligence cipher clerk who memorized a black-site passcode',
  'Carries an unregistered force-sensitive relic wrapped in lead shielding inside their satchel',
  'Their current business partner is actually an impostor using cloned voice biometrics',
  'Owes a massive debt to the exact faction hiring the party',
  'Has a hidden emergency transponder tuned to a patrol cruiser waiting just out-system',
  'Actually witnessed the ambush the local governor insists never happened',
  'Forged their guild license two years ago and dreads routine biometric sweeps',
];

export const NPC_GEAR = [
  'Heavy blaster pistol, spare power cell, encrypted comlink',
  'Vibrodagger, slicer’s toolkit, 3x blank credsticks',
  'Light blaster rifle, macrobinoculars, field medpac',
  'Stun baton, holoprojector, forged port clearance papers',
  'Hold-out blaster, grappling spike, thermal blanket',
  'Wrist-mounted datapad, plasma torch, pouch of uncut spice chips',
  'Tech focus gauntlets, diagnostic scanner, repair droid spare servos',
  'Force-attuned pendant, ceremonial vibroblade, worn leather journal',
];

export const GALACTIC_REGIONS = [
  'Core Worlds',
  'Colonies',
  'Inner Rim',
  'Expansion Region',
  'Mid Rim',
  'Outer Rim Territories',
  'Unknown Regions',
  'Wild Space',
];

export const PLANET_SYLLABLES_A = [
  'Kor', 'Tal', 'Vex', 'Nar', 'Orin', 'Cal', 'Besh', 'Drav', 'Kel', 'Mal',
  'Sull', 'Taris', 'Voss', 'Ryl', 'Zelt', 'Kesh', 'Brak', 'Hoth', 'Dant', 'Aarg',
];

export const PLANET_SYLLABLES_B = [
  'os', 'ar', 'en', 'ia', 'un', 'is', 'on', 'ak', 'or', 'esh',
  'prime', 'va', 'ix', 'ra', 'da', 'lo', 'ta', 'ver', 'in', 'a',
];

export const PLANET_BIOMES = [
  { name: 'Arid Canyon & Salt Flats', climate: 'Hot, dry winds with sharp night freezes', hazard: 'Abrasive dust storms knock out unshielded sensors for 1d4 hours' },
  { name: 'Temperate Archipelago', climate: 'Humid coastal storms and warm trade currents', hazard: 'Sudden tidal surges submerge low-lying landing pads' },
  { name: 'Glacial Tundra & Thermal Vents', climate: 'Sub-zero baseline with sulfur-warmed valleys', hazard: 'Extreme cold (DC 12 CON save every hour without insulated gear)' },
  { name: 'Bioluminescent Fungal Jungle', climate: 'Perpetual twilight mist and heavy rainfall', hazard: 'Toxic spores require breather masks outside pressurized towns' },
  { name: 'Ecumenopolis Sprawl', climate: 'Controlled upper tiers, smog-choked underlevels', hazard: 'Acid runoff and unmapped drop shafts across lower districts' },
  { name: 'Volcanic Basalt Highlands', climate: 'Ash clouds and high radiant surface heat', hazard: 'Periodic seismic vents rupture surface pipes and bridge struts' },
  { name: 'Orbital Debris & Asteroid Belt', climate: 'Zero-G vacuum around tethered habitat rocks', hazard: 'Micro-meteor drift threatens lightly shielded shuttles' },
  { name: 'Redwood & Highland Steppe', climate: 'Crisp mountain air and heavy fog banks', hazard: 'Dense canopy scrambles orbital comm uplinks' },
];

export const GOVERNMENTS = [
  'Corporate Syndicate Charter',
  'Local Trade Council & Magistrate',
  'Military Occupation Garrison',
  'Frontier Freeholder Guild',
  'Criminal Cartel Protectorate',
  'Reclusive Technocrat Enclave',
  'Rotating Clan Assembly',
  'Abandoned Colony (No Central Law)',
];

export const PLANET_EXPORTS = [
  'Refined coaxium slurry',
  'Durasteel ship-plating ingots',
  'Medicinal kolto-grade cultures',
  'High-purity tibanna gas canisters',
  'Agricultural grain & dried kelp',
  'Salvaged pre-war droid cores',
  'Optical crystal lenses',
  'Synthetic ration packs & water filters',
  'Restricted cybernetic joints',
  'Rare hardwood & artisan textiles',
];

export const PLANET_COMPLICATIONS = [
  'An orbital blockade taxes every outgoing crate at 40% unless bribed with rare parts',
  'Local starport fuel pumps are contaminated, stranding vessels that skip diagnostics',
  'Two rival mining guilds are quietly hiring mercenaries for sabotage nights',
  'A solar flare cycle blocks hyperspace calculations for 18 hours every third day',
  'A fugitive bounty target just docked under a stolen diplomatic transponder',
  'The planetary governor disappeared last night and the droid deputies are improvising law',
  'An ancient buried power grid occasionally pulses, disabling blasters in the lower quarter',
  'Refugee shuttles overwhelm the dockyards while rations quietly double in price',
];

export const LOOT_WEAPONS = [
  { name: 'DL-18 Sidearm', type: 'Simple Blaster', dmg: '1d6 energy', props: 'Range 40/160, Reload 16', baseCost: 350 },
  { name: 'Blaster Carbine', type: 'Martial Blaster', dmg: '1d8 energy', props: 'Range 60/240, Reload 16, Two-handed', baseCost: 500 },
  { name: 'Heavy Blaster Pistol', type: 'Martial Blaster', dmg: '1d8 energy', props: 'Range 40/160, Reload 12, Power Cell', baseCost: 550 },
  { name: 'Scattergun', type: 'Martial Blaster', dmg: '2d4 kinetic', props: 'Range 15/60, Burst 2, Reload 4', baseCost: 650 },
  { name: 'Sniper Rifle', type: 'Martial Blaster', dmg: '1d10 energy', props: 'Range 120/480, Reload 6, Two-handed', baseCost: 900 },
  { name: 'Vibroblade', type: 'Martial Vibroweapon', dmg: '1d8 kinetic', props: 'Finesse, Keen 1', baseCost: 400 },
  { name: 'Vibroaxe', type: 'Martial Vibroweapon', dmg: '1d12 kinetic', props: 'Heavy, Two-handed, Brutal 1', baseCost: 600 },
  { name: 'Lightfoil', type: 'Martial Lightweapon', dmg: '1d8 energy', props: 'Finesse, Luminous, Hidden', baseCost: 1400 },
  { name: 'Double-Bladed Vibrostaff', type: 'Martial Vibroweapon', dmg: '1d8 kinetic', props: 'Double (1d8), Two-handed', baseCost: 750 },
  { name: 'Ion Carbine', type: 'Martial Blaster', dmg: '1d6 ion', props: 'Range 60/240, Anti-droid & shields', baseCost: 800 },
];

export const LOOT_ENHANCEMENTS = [
  { prefix: 'Calibrated', rarity: 'Standard', bonus: '+1 to attack rolls on first turn of combat', mult: 1.4 },
  { prefix: 'Overcharged', rarity: 'Premium', bonus: '+1 attack and damage; glows warm amber after firing', mult: 2.2 },
  { prefix: 'Dampened', rarity: 'Standard', bonus: 'Whisper-quiet discharge; disadvantage to hear from 30 ft.+', mult: 1.5 },
  { prefix: 'Mandalorian-Forged', rarity: 'Prototype', bonus: '+2 attack and damage; resistant to heat and disarms', mult: 4.5 },
  { prefix: 'Cryo-Cooled', rarity: 'Premium', bonus: 'Reload capacity doubled; deals +1d4 cold on a critical hit', mult: 2.6 },
  { prefix: 'Sith-Alchemized', rarity: 'Advanced', bonus: '+2 attack and damage; ignores standard energy resistance', mult: 5.5 },
  { prefix: 'Corellian Custom', rarity: 'Prototype', bonus: '+1 AC while wielded in off-hand or braced behind cover', mult: 3.8 },
  { prefix: 'Field-Modded', rarity: 'Standard', bonus: 'Draws as a free object interaction; detachable optic mount', mult: 1.3 },
];

export const LOOT_CONSUMABLES = [
  'Kolto Shot (restores 2d4+2 HP as an action)',
  'Bacta Patch (restores 4d4+4 HP and ends bleeding)',
  'Thermal Detonator (DC 14 DEX save, 3d8 fire in 10-ft. radius)',
  'Flashbang Grenade (DC 13 CON save, blinded until next turn)',
  'Ion Charge (DC 13 DEX save, 2d8 ion; advantage vs droids)',
  'Adrenal Stim (+10 ft. speed and temp HP equal to level for 1 min)',
  'Breach Plasma Paste (silently melts 6 in. of durasteel in 1 round)',
  'Scrambler Beacon (jams local comms within 120 ft. for 10 min)',
  'Blank Military Credstick (pre-loaded, needs DC 14 Slicer check)',
  'Spare Hyperdrive Motivator Coil (worth 400–800 cr to ship mechanics)',
];

export const LOOT_RELICS = [
  'Cracked Jedi Wayfinder pointing toward an unlisted Outer Rim system',
  'Sith Holocron casing locked by a subtle emotional resonance puzzle (DC 15 WIS)',
  'Encrypted Senate sub-committee ledger naming three active cartel fronts',
  'Brushed-brass Astromech core carrying half of a pre-Clone Wars map',
  'Signed pardon writ stamped by a disgraced sector admiral (forged or real?)',
  'Focus crystal humming gently whenever another Force-user stands within 60 ft.',
];

export const LOOT_CONTAINERS = [
  'Sealed durasteel ammo crate with broken customs tape',
  'Smuggler deck-plate compartment hidden beneath grease drums',
  'Burnished leather lockbox tucked inside a droid chassis cavity',
  'Imperial requisition tube still humming with a dry-ice seal',
  'Battered surveyor satchel wedged behind cockpit conduit lines',
  'Magnetic drop-pod canister charred from orbital re-entry',
];

export const SHIP_PREFIXES = [
  'Rust', 'Amber', 'Dust', 'Solar', 'Copper', 'Void', 'Iron', 'Night',
  'Drift', 'Cinder', 'Star', 'Kessel', 'Red', 'Silent', 'Silver', 'Hollow',
];

export const SHIP_NOUNS = [
  'Kestrel', 'Mynock', 'Viper', 'Lancer', 'Corsair', 'Hound', 'Harrier',
  'Mule', 'Wasp', 'Sparrow', 'Dagger', 'Compass', 'Jackal', 'Drifter',
  'Runner', 'Barge',
];

export const SHIP_MANUFACTURERS = [
  'Corellian Engineering Corp',
  'Kuat Systems Engineering',
  'Incom Corporation',
  'Sienar Fleet Systems',
  'MandalMotors',
  'Koensayr Manufacturing',
  'Kuat Drive Yards',
  'Gallofree Yards',
];

export const SHIP_CLASSES = [
  { size: 'Tiny', role: 'Interceptor / Starfighter', acBase: 14, hullBase: 28, shieldsBase: 16, speed: '500 ft.', crew: '1 pilot', cargo: '0.5 tons' },
  { size: 'Small', role: 'Heavy Fighter / Gunship', acBase: 13, hullBase: 48, shieldsBase: 28, speed: '400 ft.', crew: '1–2 crew', cargo: '5 tons' },
  { size: 'Medium', role: 'Light Freighter / Courier', acBase: 13, hullBase: 72, shieldsBase: 40, speed: '300 ft.', crew: '1–2 min, 4 pass.', cargo: '60 tons' },
  { size: 'Large', role: 'Corvette / Blockade Runner', acBase: 14, hullBase: 120, shieldsBase: 70, speed: '250 ft.', crew: '6–12 crew', cargo: '200 tons' },
  { size: 'Huge', role: 'Frigate / Escort Carrier', acBase: 15, hullBase: 185, shieldsBase: 110, speed: '200 ft.', crew: '40+ crew', cargo: '850 tons' },
];

export const SHIP_WEAPONS = [
  'Forward Twin Laser Cannon (1d8+3 energy, Range 1,500 ft.)',
  'Dorsal Quad Turret (2d6+3 energy, Range 1,200 ft., 360° arc)',
  'Ion Cannon Mount (1d10 ion, drains shield generators)',
  'Concussion Missile Tube (2d8 kinetic, 4 rounds loaded)',
  'Proton Torpedo Launcher (3d10 energy, heavy hull damage)',
  'Autoblaster Point Defense (1d6 energy, anti-fighter screen)',
  'Tractor Beam Projector (DC 14 Pilot save to escape grapple)',
];

export const SHIP_QUIRKS = [
  'The starboard stabilizer hums audibly at idle; hitting the coolant bypass grants advantage on the first takeoff piloting check.',
  'The internal lights dim for one second before every hyperspace jump because of a patched power bus.',
  'An opinionated navicomputer still insists on addressing the pilot by a former owner’s bounty alias.',
  'Smells faintly of roasted caf and ozone whenever shields recharge past half.',
  'Cargo bay lock three only opens when kicked firmly on the lower bevel.',
  'Sensor dishes ping ghost echoes in asteroid fields unless recalibrated manually each morning.',
  'The landing ramp drops two inches short of flush, sparking dramatically on duracrete.',
  'A hidden bulkhead behind the bunk locker conceals two liters of vintage spice rum and a forged ID kit.',
];

export const SHIP_UPGRADES = [
  'Smuggler’s shielded floor deck (disadvantage on cargo scans)',
  'Aftermarket hyperdrive motivator (reduces jump time by 20%)',
  'Reinforced bulkhead plating (+10 temporary hull points per rest)',
  'Backup capacitor bank (+15 shield regen on surge)',
  'Chaff & sensor decoy pod (2 charges per dock reload)',
  'Automated turret targeting suite (+1 to gunner attack rolls)',
];

export const CANTINA_PREFIXES = [
  'The Rusted', 'The Amber', 'The Blind', 'The Crooked', 'The Last',
  'The Brass', 'The Empty', 'The Gilded', 'The Dust', 'The Quiet',
  'The Split', 'The Red',
];

export const CANTINA_NOUNS = [
  'Airlock', 'Comlink', 'Krayt', 'Pazaak', 'Reactor', 'Spanner',
  'Swoop', 'Mynock', 'Orbiter', 'Glass', 'Hangar', 'Turbine',
];

export const CANTINA_VIBES = [
  'Low-lit booths, crackling Bith jazz over warped speakers, thick spice-smoke haze',
  'Brash pilot hangout packed with racing holograms and grease-stained stools',
  'Quiet back-alley taproom where patrons pay in bullion and keep voices low',
  'Open-air landing-deck lounge overlooking docking cranes and passing freighters',
  'Converted cargo barge permanently docked on hydraulic stilts above the market',
  'Strictly enforced no-blasters salon run by an unflappable retired mercenary',
];

export const CANTINA_DRINKS = [
  'Corellian Amber Reserve — smoky, smooth, hits hard on the third sip (12 cr)',
  'Reactor Flush — glowing sour citrus shot served in chilled brass thimbles (8 cr)',
  'Sunswept Tonic — spiced root brew cut with sparkling mineral water (5 cr)',
  'Outer Rim Caf — bitter double-roasted stimulant with a metallic aftertaste (4 cr)',
  'Velvet Nebula — layered berry spirit topped with salted foam (15 cr)',
  'Salvager’s Mule — dry ginger soda and cheap industrial potato distillate (6 cr)',
];

export const CANTINA_ENTERTAINMENT = [
  'High-stakes sabacc table in the back corner (buy-in 50 cr)',
  'Swoop-bike pit betting terminal broadcasting live canyon qualifiers',
  'Solo Rodian resonator guitarist taking requests for old spacer ballads',
  'Arm-wrestling ring overseen by a bored load-lifter droid',
  'Live encrypted news holo feed flickering between bounty notices and stock tickers',
];

export const CANTINA_RUMORS = [
  'A fuel barge missed its scheduled arrival three days ago right outside the nebula buoy.',
  'The port authority doubled bribe rates overnight after an Imperial shuttle landed unannounced.',
  'Someone bought out every thermal detonator in the lower bazaar before dawn.',
  'An old droid dealer found an intact Republic tactical core welded inside a wrecked speeder.',
  'The bartender knows which crew stole the governor’s private yacht — and wants out before the raid.',
  'A scout ship returned empty except for a looping distress tone stamped with tomorrow’s date.',
];

export const JOB_HOOKS = [
  { title: 'Silent Extraction', detail: 'Escort a nervous bio-chemist off-world before the next planetary inspection window closes (2,500 cr plus fuel).' },
  { title: 'Ghost Freight', detail: 'Deliver three sealed medical crates to an uncharted moon without opening them or broadcasting a transponder.' },
  { title: 'Sabotage at Bay 4', detail: 'Disable a rival syndicate’s cargo lifter during shift change without drawing blaster fire or harming dockhands.' },
  { title: 'Missing Courier', detail: 'Recover an encrypted data cylinder from a courier last seen checking into a flooded underlevel hotel.' },
  { title: 'Scrapyard Salvage', detail: 'Beat two rival scavenger teams to a derelict frigate drifting in the upper ring before it burns up in atmosphere.' },
  { title: 'Debt Collector’s Dilemma', detail: 'Collect 1,800 cr from a beloved local mechanic who actually spent the money shielding stranded refugees.' },
];

export interface EnemyTemplate {
  name: string;
  cr: string;
  crNum: number;
  xp: number;
  ac: number;
  hp: number;
  role: string;
  signatureAction: string;
  environments: string[];
}

export const ENEMY_TEMPLATES: EnemyTemplate[] = [
  { name: 'Street Thug', cr: '1/4', crNum: 0.25, xp: 50, ac: 11, hp: 11, role: 'Skirmisher', signatureAction: 'Blaster pistol (+3, 1d6+1 energy) or club slam', environments: ['Spaceport', 'Underlevel', 'Cantina'] },
  { name: 'Security Trooper', cr: '1/2', crNum: 0.5, xp: 100, ac: 13, hp: 16, role: 'Ranged', signatureAction: 'Carbine burst (+4, 1d8+2 energy)', environments: ['Spaceport', 'Base', 'Underlevel', 'Ship'] },
  { name: 'B1-Series Battle Droid', cr: '1/4', crNum: 0.25, xp: 50, ac: 12, hp: 12, role: 'Minion', signatureAction: 'E-5 blaster (+3, 1d6+1 energy); volley fire in groups', environments: ['Base', 'Wasteland', 'Ship'] },
  { name: 'Swoop Ganger', cr: '1/2', crNum: 0.5, xp: 100, ac: 14, hp: 18, role: 'Mobile', signatureAction: 'Hit-and-run vibroknife (+4, 1d6+2) & peel back 30 ft.', environments: ['Wasteland', 'Spaceport', 'Underlevel'] },
  { name: 'Pirate Raider', cr: '1', crNum: 1, xp: 200, ac: 13, hp: 27, role: 'Bruiser', signatureAction: 'Scattergun blast (+4, 2d4+2 kinetic, close range)', environments: ['Ship', 'Spaceport', 'Wasteland'] },
  { name: 'Slicer Specialist', cr: '1', crNum: 1, xp: 200, ac: 12, hp: 22, role: 'Support', signatureAction: 'Overloads tech gear (DC 12 INT save) or drones', environments: ['Base', 'Ship', 'Spaceport', 'Underlevel'] },
  { name: 'Syndicate Enforcer', cr: '2', crNum: 2, xp: 450, ac: 14, hp: 44, role: 'Brute', signatureAction: 'Multiattack: 2x vibroaxe or heavy blaster (+5, 1d8+3)', environments: ['Cantina', 'Underlevel', 'Spaceport'] },
  { name: 'Sand Raider Beastmaster', cr: '2', crNum: 2, xp: 450, ac: 13, hp: 39, role: 'Controller', signatureAction: 'Directs trained hound or long-range cycler shot', environments: ['Wasteland'] },
  { name: 'Heavy Weapon Trooper', cr: '2', crNum: 2, xp: 450, ac: 15, hp: 45, role: 'Artillery', signatureAction: 'Suppressive fire cone (DC 13 DEX, 2d6 energy)', environments: ['Base', 'Ship', 'Wasteland'] },
  { name: 'Bounty Hunter', cr: '3', crNum: 3, xp: 700, ac: 15, hp: 58, role: 'Striker', signatureAction: 'Jetpack reposition + wrist rocket (DC 13 DEX, 3d6 fire)', environments: ['Spaceport', 'Cantina', 'Wasteland', 'Underlevel'] },
  { name: 'Force Acolyte', cr: '3', crNum: 3, xp: 700, ac: 14, hp: 49, role: 'Mystic', signatureAction: 'Force Push (DC 13 STR, 15 ft.) + lightfoil strike', environments: ['Base', 'Wasteland', 'Ship'] },
  { name: 'Gamorrean Bruiser', cr: '3', crNum: 3, xp: 700, ac: 14, hp: 68, role: 'Tank', signatureAction: 'Reckless cleave (2x vibroaxe +6, 1d12+4)', environments: ['Cantina', 'Underlevel', 'Spaceport'] },
  { name: 'Imperial Inquisitor-Agent', cr: '5', crNum: 5, xp: 1800, ac: 16, hp: 85, role: 'Boss', signatureAction: 'Twin lightsabers (2x +7, 1d8+4) + Force Lightning', environments: ['Base', 'Ship', 'Spaceport'] },
  { name: 'Mandalorian Veteran', cr: '5', crNum: 5, xp: 1800, ac: 17, hp: 92, role: 'Boss', signatureAction: 'Beskar resistance, flamethrower cone & twin blasters', environments: ['Wasteland', 'Spaceport', 'Ship', 'Underlevel'] },
  { name: 'Rogue Combat Mech', cr: '6', crNum: 6, xp: 2300, ac: 17, hp: 118, role: 'Heavy', signatureAction: 'Rotary laser sweep + hydraulic slam (push 10 ft.)', environments: ['Base', 'Wasteland', 'Ship'] },
  { name: 'Dark-Side Marauder', cr: '7', crNum: 7, xp: 2900, ac: 16, hp: 132, role: 'Boss', signatureAction: 'Choke hold (DC 15 CON) + flurry of saber strikes', environments: ['Base', 'Wasteland', 'Ship', 'Underlevel'] },
];

export const TERRAIN_TWISTS = [
  'Pressurized steam pipes run along both flanks — blasting a valve creates heavy obscurement for 2 rounds.',
  'Low stacked durasteel crates offer half cover, but a stray thermal blast detonates a fuel drum on round 2.',
  'Artificial gravity fluctuates intermittently on initiative count 20 (DC 12 DEX save or knocked prone).',
  'A narrow catwalk bridges a 20-ft. maintenance drop with flickering sodium work lamps.',
  'Blinding docking floodlights cast long shadows, giving stealth advantage along the perimeter walls.',
  'Civilians or panicked dock droids scatter across the center lane for the first two rounds.',
];

export const ENCOUNTER_OBJECTIVES = [
  'Capture the officer alive before they wipe the local console.',
  'Hold the airlock seal until the freighter completes a 3-round ignition sequence.',
  'Retrieve the glowing transponder case and exit through the upper maintenance hatch.',
  'Disable the signal jammer array while enemies reinforce from the east corridor.',
  'Survive long enough for the local patrol to trace the unauthorized blaster discharge.',
];
