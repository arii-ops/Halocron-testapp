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
  { name: 'Class 0.5 Hyperdrive', category: 'Engineering', tier: 'Tier 3', slotCost: 6, effect: 'Top-tier military hyperdrive halving standard interstellar travel times.' },
  { name: 'Ablative Hull Coating', category: 'Engineering', tier: 'Tier 2', slotCost: 4, effect: 'Grants resistance to kinetic weapon hits until shields collapse.' },
  { name: 'Thruster Vectoring Vanes', category: 'Engineering', tier: 'Tier 1', slotCost: 2, effect: '+50 ft. flying speed and reduces turn speed requirement by 50 ft.' },
  { name: 'Ion Surge Suppressors', category: 'Engineering', tier: 'Tier 2', slotCost: 3, effect: 'Advantage on saves against ship-scale Ion stalling and EMP shutdowns.' },
  { name: 'Reactor Overclock Unit', category: 'Engineering', tier: 'Tier 3', slotCost: 5, effect: '+2 extra Power Dice per recharge cycle; risks overheating on natural 1.' },
  { name: 'Emergency Bulkhead Seals', category: 'Engineering', tier: 'Tier 1', slotCost: 2, effect: 'Auto-seals hull breaches preventing sudden cabin decompression.' },
  { name: 'Magnetic Landing Claws', category: 'Engineering', tier: 'Tier 1', slotCost: 1, effect: 'Clamp securely onto asteroids, capital hulls, or sheer canyon walls.' },
  { name: 'Encrypted Holonet Relay', category: 'Operations', tier: 'Tier 2', slotCost: 2, effect: 'Burst-encrypted galactic comms resistant to standard Imperial listening sweeps.' },
  { name: 'Active Sensor Array', category: 'Operations', tier: 'Tier 2', slotCost: 3, effect: '+2 bonus to Operator scan checks; reveals cloaked buoys at closer range.' },
  { name: 'EW Jamming Suite', category: 'Operations', tier: 'Tier 3', slotCost: 4, effect: 'Impose disadvantage on enemy targeting locks within 1,000 ft.' },
  { name: 'Automated Astrogation Core', category: 'Operations', tier: 'Tier 2', slotCost: 2, effect: 'Stores 20 emergency jump vectors and halves blind-jump risk.' },
  { name: 'Stealth Baffling / Stygium Tint', category: 'Operations', tier: 'Tier 4', slotCost: 6, effect: 'Dramatically reduces thermal/sensor cross-section; DC 19 to detect running silent.' },
  { name: 'Navicomputer Droid Brain', category: 'Operations', tier: 'Tier 1', slotCost: 2, effect: 'Pilot ship autonomously with basic autopilot evasive routines.' },
  { name: 'Luxury Passenger Cabins', category: 'Suite', tier: 'Tier 1', slotCost: 3, effect: 'Houses up to 6 VIPs in Core-World comfort; boosts diplomatic charter fees.' },
  { name: 'Brig & Carbonite Hold', category: 'Suite', tier: 'Tier 2', slotCost: 3, effect: 'Ray-shielded detention cells plus a small carbon-freezing chamber.' },
  { name: 'Armory & Briefing Room', category: 'Suite', tier: 'Tier 1', slotCost: 2, effect: 'Secure rack for heavy squad ordnance and holographic mission table.' },
  { name: 'Internal Turret Defense', category: 'Suite', tier: 'Tier 2', slotCost: 3, effect: 'Pop-down stun blasters guarding cockpit corridor against boarders.' },
  { name: 'Hangar / Shuttle Bay', category: 'Suite', tier: 'Tier 3', slotCost: 6, effect: 'Internal docking clamp carrying 1 Small starfighter or shuttle.' },
  { name: 'Expanded Cargo Hold', category: 'Suite', tier: 'Tier 1', slotCost: 3, effect: 'Increases rated cargo tonnage capacity by +50%.' },
  { name: 'Hardpoint Gimbal Mount', category: 'Weapon', tier: 'Tier 1', slotCost: 2, effect: 'Converts a fixed forward mount into a 180-degree rotating swivel.' },
  { name: 'Rapid-Autoloader Rack', category: 'Weapon', tier: 'Tier 2', slotCost: 3, effect: 'Doubles reload capacity of connected concussion or torpedo launchers.' },
  { name: 'Twin-Link Coupling', category: 'Weapon', tier: 'Tier 2', slotCost: 3, effect: 'Links two matched cannons so a Gunner can fire both in one volley.' },
  { name: 'Overcharged Plasma Feed', category: 'Weapon', tier: 'Tier 3', slotCost: 4, effect: 'Weapon deals +1 additional damage die on critical hits.' },
  { name: 'External Shield Hardening', category: 'Universal', tier: 'Tier 2', slotCost: 3, effect: '+1 AC while at least 1 Shield Point remains active.' },
  { name: 'Backup Life Support Scrubber', category: 'Universal', tier: 'Tier 1', slotCost: 1, effect: 'Doubles emergency oxygen reserves during reactor failure.' },
  { name: 'High-G Inertial Dampeners', category: 'Universal', tier: 'Tier 2', slotCost: 2, effect: 'Crew ignores stun/prone penalties during violent evasive maneuvers.' },
  { name: 'Salvage Winch & Tractor Arm', category: 'Universal', tier: 'Tier 1', slotCost: 2, effect: 'Safely reel derelict pods and debris into the cargo ramp.' },
  { name: 'Fixed Hardpoint', category: 'Weapon', tier: 'Tier 1', slotCost: 2, effect: 'Adds one forward-facing hardpoint required to mount a Primary or Tertiary starship weapon.' },
  { name: 'Turret Mounting', category: 'Weapon', tier: 'Tier 2', slotCost: 3, effect: 'Upgrades an existing hardpoint to a 360-degree rotating firing arc.' },
  { name: 'Broadside Mounting', category: 'Weapon', tier: 'Tier 2', slotCost: 3, effect: 'Adds port and starboard broadside firing arcs suited for corvettes and capital hulls.' },
  { name: 'Fire-Linked Mounting', category: 'Weapon', tier: 'Tier 2', slotCost: 3, effect: 'Links matched hardpoints so multiple cannons fire together on one Gunner attack.' },
];

export const STARSHIP_WEAPONS: StarshipWeaponMount[] = [
  { name: 'Twin Laser Cannon', damage: '1d8', damageType: 'Energy', range: '1,500 / 3,000 ft.', properties: 'Fixed or Turret, Primary' },
  { name: 'Quad Laser Turret', damage: '2d6', damageType: 'Energy', range: '1,200 / 2,400 ft.', properties: '360° Turret, Burst' },
  { name: 'Light Ion Cannon', damage: '1d10', damageType: 'Ion', range: '1,200 / 2,400 ft.', properties: 'Ionizing (drains shields & power dice)' },
  { name: 'Concussion Missile Tube', damage: '2d8', damageType: 'Kinetic', range: '2,000 / 4,000 ft.', properties: 'Reload 4, Homing' },
  { name: 'Proton Torpedo Launcher', damage: '3d10', damageType: 'Energy', range: '2,500 / 5,000 ft.', properties: 'Reload 3, Heavy Hull Damage' },
  { name: 'Point-Defense Autoblaster', damage: '1d6', damageType: 'Energy', range: '600 / 1,200 ft.', properties: 'Auto, Anti-fighter / missile intercept' },
  { name: 'Tractor Beam Projector', damage: '—', damageType: 'Force', range: '800 ft.', properties: 'Grapple (DC 14 Pilot save to break)' },
  { name: 'Light Laser Cannon', damage: '1d6', damageType: 'Energy', range: '1,200 / 2,400 ft.', properties: 'Fixed, Primary, Rapid' },
  { name: 'Heavy Laser Cannon', damage: '2d8', damageType: 'Energy', range: '1,500 / 3,000 ft.', properties: 'Fixed or Turret, Primary' },
  { name: 'Light Turbolaser Battery', damage: '3d8', damageType: 'Energy', range: '3,000 / 6,000 ft.', properties: 'Capital / Large+, Anti-ship' },
  { name: 'Heavy Turbolaser Battery', damage: '4d12', damageType: 'Energy', range: '4,000 / 8,000 ft.', properties: 'Huge+, Siege, High Power Draw' },
  { name: 'Medium Ion Cannon', damage: '2d8', damageType: 'Ion', range: '1,500 / 3,000 ft.', properties: 'Ionizing, Shield Disruptor' },
  { name: 'Heavy Ion Cannon', damage: '3d10', damageType: 'Ion', range: '2,500 / 5,000 ft.', properties: 'Ionizing, Capital / Large+' },
  { name: 'Flak Cannon', damage: '2d6', damageType: 'Kinetic', range: '1,200 / 2,400 ft.', properties: 'Burst 100 ft., Anti-fighter swarm' },
  { name: 'Mass Driver Railgun', damage: '3d8', damageType: 'Kinetic', range: '3,000 / 6,000 ft.', properties: 'Armor-Piercing, Ignores standard deflectors' },
  { name: 'Cluster Missile Pod', damage: '2d6', damageType: 'Kinetic', range: '1,800 / 3,600 ft.', properties: 'Reload 4, Multi-target volley' },
  { name: 'Homing Concussion Missile', damage: '2d10', damageType: 'Kinetic', range: '2,500 / 5,000 ft.', properties: 'Reload 4, Smart-lock (+2 hit)' },
  { name: 'Heavy Proton Torpedo', damage: '4d10', damageType: 'Energy', range: '3,000 / 6,000 ft.', properties: 'Reload 2, Devastating vs hulls' },
  { name: 'Seismic Charge Layer', damage: '4d8', damageType: 'Sonic', range: '600 ft. radius', properties: 'Reload 2, Delayed ring blast, Ignores armor' },
  { name: 'Mining Laser Cutter', damage: '2d6', damageType: 'Fire', range: '600 / 1,200 ft.', properties: 'Industrial, Slices asteroids & bulkheads' },
  { name: 'Disruptor Torpedo', damage: '3d8', damageType: 'Ion', range: '2,000 / 4,000 ft.', properties: 'Reload 3, Disables ship engines on crit' },
  { name: 'Composite Beam Cannon', damage: '4d8', damageType: 'Energy', range: '2,000 / 4,000 ft.', properties: 'Recharge 5–6, Sustained hull bore' },
  { name: 'Buzz Droid Dispenser', damage: '1d8', damageType: 'Kinetic', range: '1,000 ft.', properties: 'Reload 2, Ongoing sabotage until shaken' },
  { name: 'Autoblaster Turret', damage: '1d8', damageType: 'Energy', range: '900 / 1,800 ft.', properties: '360° Turret, Anti-personnel / boarding' },
  { name: 'Assault Laser Cannon', damage: '2d6', damageType: 'Energy', range: '1,200 / 2,400 ft.', properties: 'Primary, Power' },
  { name: 'Blaster Cannon', damage: '1d8', damageType: 'Energy', range: '900 / 1,800 ft.', properties: 'Primary, Power' },
  { name: 'Blaster Point-Defense', damage: '3d4', damageType: 'Energy', range: '600 / 1,200 ft.', properties: 'Primary, Power, Anti-fighter' },
  { name: 'Burst Laser Cannon', damage: '2d4', damageType: 'Energy', range: '1,200 / 2,400 ft.', properties: 'Primary, Power, Burst' },
  { name: 'Double Laser Cannon', damage: '2d4', damageType: 'Energy', range: '1,500 / 3,000 ft.', properties: 'Primary, Power' },
  { name: 'Heavy Blaster Cannon', damage: '1d8', damageType: 'Energy', range: '1,200 / 2,400 ft.', properties: 'Primary, Power' },
  { name: 'Laser Cannon', damage: '1d6', damageType: 'Energy', range: '1,200 / 2,400 ft.', properties: 'Primary, Power' },
  { name: 'Repeater Cannon', damage: '2d6', damageType: 'Energy', range: '900 / 1,800 ft.', properties: 'Primary, Power, Rapid' },
  { name: 'Assault Turbolaser Battery', damage: '6d6', damageType: 'Energy', range: '3,500 / 7,000 ft.', properties: 'Secondary, Power, Capital' },
  { name: 'Burst Turbolaser Battery', damage: '6d4', damageType: 'Energy', range: '3,000 / 6,000 ft.', properties: 'Secondary, Power, Burst' },
  { name: 'Double Turbolaser Battery', damage: '6d4', damageType: 'Energy', range: '3,500 / 7,000 ft.', properties: 'Secondary, Power' },
  { name: 'Heavy Gun Battery', damage: '4d10', damageType: 'Kinetic', range: '3,500 / 7,000 ft.', properties: 'Secondary, Power, Capital' },
  { name: 'Heavy Ion Battery', damage: '3d10', damageType: 'Ion', range: '3,000 / 6,000 ft.', properties: 'Secondary, Power, Ionizing' },
  { name: 'Medium Gun Battery', damage: '3d10', damageType: 'Kinetic', range: '2,500 / 5,000 ft.', properties: 'Secondary, Power' },
  { name: 'Medium Ion Battery', damage: '2d8', damageType: 'Ion', range: '2,500 / 5,000 ft.', properties: 'Secondary, Power, Ionizing' },
  { name: 'Medium Turbolaser Battery', damage: '4d8', damageType: 'Energy', range: '3,000 / 6,000 ft.', properties: 'Secondary, Power' },
  { name: 'Point-Defense Battery', damage: '3d8', damageType: 'Energy', range: '1,000 / 2,000 ft.', properties: 'Secondary, Power, Anti-fighter' },
  { name: 'Turbolaser Battery', damage: '4d6', damageType: 'Energy', range: '3,000 / 6,000 ft.', properties: 'Secondary, Power' },
  { name: 'Assault Cluster Pod Launcher', damage: 'Special', damageType: 'Kinetic', range: '2,000 / 4,000 ft.', properties: 'Tertiary, Ammunition' },
  { name: 'Assault Missile Launcher', damage: 'Special', damageType: 'Kinetic', range: '2,500 / 5,000 ft.', properties: 'Tertiary, Ammunition' },
  { name: 'Assault Rocket Pod Launcher', damage: 'Special', damageType: 'Kinetic', range: '1,800 / 3,600 ft.', properties: 'Tertiary, Ammunition' },
  { name: 'Assault Torpedo Launcher', damage: 'Special', damageType: 'Energy', range: '3,000 / 6,000 ft.', properties: 'Tertiary, Ammunition' },
  { name: 'Homing Cluster Missile Launcher', damage: 'Special', damageType: 'Kinetic', range: '2,500 / 5,000 ft.', properties: 'Tertiary, Ammunition, Homing' },
  { name: 'Rocket Pod Launcher', damage: 'Special', damageType: 'Kinetic', range: '1,500 / 3,000 ft.', properties: 'Tertiary, Ammunition' },
  { name: 'Bomb Deployer', damage: 'Special', damageType: 'Energy', range: 'Drop zone', properties: 'Quaternary, Ammunition, Bombardment' },
  { name: 'Bomb Layer', damage: 'Special', damageType: 'Kinetic', range: 'Mine field', properties: 'Quaternary, Ammunition, Area denial' },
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
