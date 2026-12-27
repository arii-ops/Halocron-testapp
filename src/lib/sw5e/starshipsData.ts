export interface ShipSizeRule {
  size: 'Tiny' | 'Small' | 'Medium' | 'Large' | 'Huge';
  role: string;
  hullDice: string;
  hullDieSides: number;
  baseDiceCount: number;
  shieldDice: string;
  modSlots: number;
  minCrew: string;
  cargoBase: string;
  baseAc: number;
  flyingSpeed: string;
  turnSpeed: string;
  fuelCapacity: string;
}

export interface ShieldProfile {
  name: string;
  capacityMult: number;
  regenCoeff: number;
  notes: string;
}

export interface ShipDeploymentRole {
  name: string;
  primarySkills: string;
  focus: string;
  keyAction: string;
}

export interface StarshipModification {
  name: string;
  category: 'Engineering' | 'Operations' | 'Suite' | 'Universal' | 'Weapon';
  tier: string;
  slotCost: number;
  effect: string;
}

export interface StarshipWeaponMount {
  name: string;
  damage: string;
  damageType: string;
  range: string;
  properties: string;
}

export const SHIP_SIZE_RULES: ShipSizeRule[] = [
  { size: 'Tiny', role: 'Drone / Remote Scout', hullDice: '1d4', hullDieSides: 4, baseDiceCount: 1, shieldDice: '1d4', modSlots: 10, minCrew: '0 (droid brain)', cargoBase: '0.25 tons', baseAc: 14, flyingSpeed: '300 ft.', turnSpeed: '150 ft.', fuelCapacity: '2 jumps' },
  { size: 'Small', role: 'Starfighter / Interceptor', hullDice: '3d6', hullDieSides: 6, baseDiceCount: 3, shieldDice: '3d6', modSlots: 20, minCrew: '1 pilot', cargoBase: '2–5 tons', baseAc: 13, flyingSpeed: '300 ft.', turnSpeed: '150 ft.', fuelCapacity: '5 jumps' },
  { size: 'Medium', role: 'Light Freighter / Shuttle', hullDice: '5d8', hullDieSides: 8, baseDiceCount: 5, shieldDice: '5d8', modSlots: 30, minCrew: '1–2 crew', cargoBase: '50–100 tons', baseAc: 13, flyingSpeed: '300 ft.', turnSpeed: '200 ft.', fuelCapacity: '10 jumps' },
  { size: 'Large', role: 'Corvette / Blockade Runner', hullDice: '7d10', hullDieSides: 10, baseDiceCount: 7, shieldDice: '7d10', modSlots: 50, minCrew: '200 crew', cargoBase: '500+ tons', baseAc: 14, flyingSpeed: '250 ft.', turnSpeed: '250 ft.', fuelCapacity: '20 jumps' },
  { size: 'Huge', role: 'Frigate / Cruiser', hullDice: '9d12', hullDieSides: 12, baseDiceCount: 9, shieldDice: '9d12', modSlots: 60, minCrew: '4,000 crew', cargoBase: '2,500+ tons', baseAc: 15, flyingSpeed: '200 ft.', turnSpeed: '300 ft.', fuelCapacity: '30 jumps' },
];

export const SHIELD_PROFILES: ShieldProfile[] = [
  { name: 'Directional Shield', capacityMult: 1.0, regenCoeff: 1.0, notes: 'Balanced arc protection; expends 1 Shield Die automatically at start of turn to regen.' },
  { name: 'Fortress Shield', capacityMult: 1.4, regenCoeff: 0.7, notes: 'Expanded shield pool designed to weather heavy broadsides; slower passive recharge.' },
  { name: 'Quick-Charge Shield', capacityMult: 0.8, regenCoeff: 1.5, notes: 'Smaller total pool that snaps back fast when Technicians run Regenerate Shields.' },
  { name: 'Deflector Screen', capacityMult: 1.1, regenCoeff: 1.0, notes: 'Adds resistance against micro-meteor and ion glancing strikes while above 1 SP.' },
];

export const SHIP_DEPLOYMENTS: ShipDeploymentRole[] = [
  { name: 'Coordinator', primarySkills: 'Persuasion, Intimidation, Insight', focus: 'Command & morale', keyAction: 'Grant allies bonus dice, rerolls, or coordinated fire windows.' },
  { name: 'Gunner', primarySkills: 'Manipulation / Attack rolls', focus: 'Ordnance & turrets', keyAction: 'Fire mounted hardpoints, track targets, and manage overheat.' },
  { name: 'Mechanic', primarySkills: 'Technology, Mechanic’s Kit', focus: 'Power & hull repair', keyAction: 'Reroute power dice, patch hull breaches, and clear ion stalls.' },
  { name: 'Operator', primarySkills: 'Investigation, Slicer’s Kit', focus: 'Sensors & EW', keyAction: 'Scan enemy hulls, jam locks, spoof transponders, and slice relays.' },
  { name: 'Pilot', primarySkills: 'Piloting, Acrobatics', focus: 'Maneuver & evasion', keyAction: 'Execute tight turns, dodge ordnance, and manage takeoff/pursuits.' },
  { name: 'Technician', primarySkills: 'Technology, Science', focus: 'Shields & defense', keyAction: 'Regenerate Shields actively, balance facing arcs, and counter EMP.' },
];

export const SHIP_MODIFICATIONS: StarshipModification[] = [
  { name: 'Smuggler’s Shielded Hold', category: 'Suite', tier: 'Tier 1', slotCost: 2, effect: 'Disadvantage on sensor scans attempting to detect hidden cargo.' },
  { name: 'Aftermarket Hyperdrive Motivator', category: 'Engineering', tier: 'Tier 1', slotCost: 3, effect: 'Improves hyperdrive class by 0.5 and cuts jump calculations by 20%.' },
  { name: 'Reinforced Bulkhead Plating', category: 'Engineering', tier: 'Tier 2', slotCost: 4, effect: 'Grants +10 temporary hull points after completing a dockyard rest.' },
  { name: 'Backup Capacitor Bank', category: 'Engineering', tier: 'Tier 2', slotCost: 3, effect: 'Adds +1d6 extra shield recovery when activating Regenerate Shields.' },
  { name: 'Automated Turret Targeting', category: 'Weapon', tier: 'Tier 2', slotCost: 2, effect: '+1 bonus to ranged weapon attacks fired from linked hardpoint.' },
  { name: 'Sensor Decoy / Chaff Pod', category: 'Operations', tier: 'Tier 1', slotCost: 2, effect: '2 charges/dock: impose disadvantage on incoming missile lock.' },
  { name: 'Medbay Bacta Tank Suite', category: 'Suite', tier: 'Tier 2', slotCost: 4, effect: 'Doubles natural hit die recovery rate during long rests aboard.' },
  { name: 'Military Transponder Spoofer', category: 'Operations', tier: 'Tier 3', slotCost: 3, effect: 'Broadcasts up to 3 cached alias registries with DC 17 scan check.' },
  { name: 'Expanded Fuel Cells', category: 'Universal', tier: 'Tier 1', slotCost: 2, effect: 'Increases hyperspace jump range before refueling by +50%.' },
  { name: 'Workshop & Droid Bay', category: 'Suite', tier: 'Tier 1', slotCost: 3, effect: 'Full tools for crafting weapons, cybernetics, and droid maintenance.' },
];

export const STARSHIP_WEAPONS: StarshipWeaponMount[] = [
  { name: 'Twin Laser Cannon', damage: '1d8', damageType: 'Energy', range: '1,500 / 3,000 ft.', properties: 'Fixed or Turret, Primary' },
  { name: 'Quad Laser Turret', damage: '2d6', damageType: 'Energy', range: '1,200 / 2,400 ft.', properties: '360° Turret, Burst' },
  { name: 'Light Ion Cannon', damage: '1d10', damageType: 'Ion', range: '1,200 / 2,400 ft.', properties: 'Ionizing (drains shields & power dice)' },
  { name: 'Concussion Missile Tube', damage: '2d8', damageType: 'Kinetic', range: '2,000 / 4,000 ft.', properties: 'Reload 4, Homing' },
  { name: 'Proton Torpedo Launcher', damage: '3d10', damageType: 'Energy', range: '2,500 / 5,000 ft.', properties: 'Reload 3, Heavy Hull Damage' },
  { name: 'Point-Defense Autoblaster', damage: '1d6', damageType: 'Energy', range: '600 / 1,200 ft.', properties: 'Auto, Anti-fighter / missile intercept' },
  { name: 'Tractor Beam Projector', damage: '—', damageType: 'Force', range: '800 ft.', properties: 'Grapple (DC 14 Pilot save to break)' },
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
