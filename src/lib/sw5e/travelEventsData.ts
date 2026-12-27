export interface TravelCheck {
  roleOrSkill: string;
  dc: string;
  detail: string;
}

export interface TravelEventTemplate {
  title: string;
  domain: 'space' | 'surface';
  environments: string[];
  tone: 'Hazard' | 'Opportunity' | 'Ambush' | 'Mystery' | 'Social';
  readAloud: string;
  complication: string;
  checks: TravelCheck[];
  successOutcome: string;
  failureOutcome: string;
  escalation: string;
  reward: string;
}

export const SPACE_TRAVEL_EVENTS: TravelEventTemplate[] = [
  {
    title: 'Hyperspace Mass-Shadow Pullout',
    domain: 'space',
    environments: ['Deep Space', 'Hyperlane', 'Nebula'],
    tone: 'Hazard',
    readAloud: 'Proximity klaxons rip across the cockpit as blue tunnel walls violently collapse into white starlines. An unmapped gravity well drags the ship back to realspace amid tumbling metallic wreckage.',
    complication: 'Navicomputer buffers overheat for 15 minutes; emergency interdictor buoy pulses faintly off the starboard bow.',
    checks: [
      { roleOrSkill: 'Pilot · Piloting', dc: 'DC 14', detail: 'Bleed momentum smoothly and dodge drifting debris hulls.' },
      { roleOrSkill: 'Operator · Investigation', dc: 'DC 13', detail: 'Triangulate the interdictor source before scanners lock onto your transponder.' },
      { roleOrSkill: 'Mechanic · Technology', dc: 'DC 14', detail: 'Flush the hyperdrive capacitors to shave jump recalibration down to 2 rounds.' },
    ],
    successOutcome: 'Cleanly slip behind the debris field, plot an alternate jump vector, and snag a salvage telemetry beacon before ambushers arrive.',
    failureOutcome: 'Hull suffers 2d6+4 kinetic scrape damage and two pirate starfighters drop out of shadow within firing range.',
    escalation: 'Round 2: Two Pirate Raider interceptors (AC 13, 48 HP each) hail demanding 1,200 cr toll or cargo drop.',
    reward: 'Floating coaxium canister worth 600 cr plus encrypted sector chart fragment.',
  },
  {
    title: 'Drifting Derelict Distress Beacon',
    domain: 'space',
    environments: ['Deep Space', 'Asteroid Field', 'Orbit'],
    tone: 'Mystery',
    readAloud: 'A repeating automated SOS crackles over emergency channel 1138 from a hull-scarred bulk courier tumbling silently with flickering orange running lights.',
    complication: 'Internal life-support is failing; hull sensors pick up faint metallic tapping inside cargo deck B and one active power spike.',
    checks: [
      { roleOrSkill: 'Operator · Technology', dc: 'DC 13', detail: 'Inspect the beacon handshake for hidden slicer traps or boarding mines.' },
      { roleOrSkill: 'Pilot · Piloting', dc: 'DC 12', detail: 'Match rotational spin to clamp the airlock safely.' },
      { roleOrSkill: 'Technician · Science / Tech', dc: 'DC 14', detail: 'Trace the irregular thermal bloom before stepping aboard.' },
    ],
    successOutcome: 'Board cleanly with auxiliary power warning; discover a trapped survivor safeguarding sealed cargo and a clean droid memory core.',
    failureOutcome: 'Airlock clamp rattles loose or trips an ion mine, draining 1d8+4 shield points and waking rogue security droids inside.',
    escalation: 'If left powered more than 10 minutes, the courier’s reactor core begins unstable vent cycles (DC 13 CON save or 2d6 fire).',
    reward: '850 cr in bearer credsticks, 2x Bacta patches, and a salvageable hyperdrive motivator.',
  },
  {
    title: 'Customs Patrol & Transponder Sweep',
    domain: 'space',
    environments: ['Orbit', 'Hyperlane', 'Deep Space'],
    tone: 'Social',
    readAloud: 'A crisp grey patrol corvette slides off your aft quarter, painting the hull with active targeting sweeps. "Unregistered freighter, cut main thrust and prepare to transmit manifests."',
    complication: 'The patrol captain is running ahead of schedule and strictly logging every cargo seal—unless offered a convincing diplomatic excuse or discreet bribe.',
    checks: [
      { roleOrSkill: 'Coordinator · Persuasion / Deception', dc: 'DC 14', detail: 'Bluff inspection credentials or smooth-talk an accelerated clearance.' },
      { roleOrSkill: 'Operator · Slicer’s Kit', dc: 'DC 15', detail: 'Spoof the transponder ping cleanly without leaving an error checksum.' },
      { roleOrSkill: 'Technician · Mechanics / Tech', dc: 'DC 13', detail: 'Mask illegal cargo thermal signatures inside reactor coolant exhaust.' },
    ],
    successOutcome: 'Patrol clears your vessel with a stamped lane pass valid across the next two systems.',
    failureOutcome: 'Patrol levies a 500 cr "safety surcharge," flags your hull ID, or sends a boarding shuttle.',
    escalation: 'Bolting into hyperspace flags the crew with a 1,500 cr sector warrant and starts a 3-round pursuit chase.',
    reward: 'Clean transit clearance plus one overheard rumor about blockade schedules.',
  },
  {
    title: 'Ion Storm & Sensor Blindout',
    domain: 'space',
    environments: ['Nebula', 'Deep Space', 'Orbit'],
    tone: 'Hazard',
    readAloud: 'Violet-amber static washes across the viewport as charged nebula curtains engulf the ship. Comm arrays screech into white noise and targeting reticles jitter wildly.',
    complication: 'Shield regeneration stalls intermittently; every turn inside the cloud risks frying an unshielded subsystem.',
    checks: [
      { roleOrSkill: 'Technician · Technology', dc: 'DC 14', detail: 'Balance deflector harmonics to keep shield dice cycling normally.' },
      { roleOrSkill: 'Mechanic · Mechanic’s Kit', dc: 'DC 13', detail: 'Isolate blowing fuses before thruster relays trip offline.' },
      { roleOrSkill: 'Pilot · Survival / Piloting', dc: 'DC 15', detail: 'Read starlight refraction visually to exit the dense core fast.' },
    ],
    successOutcome: 'Exit the storm ahead of schedule with zero hull loss; static washes enemy trackers right off your tail.',
    failureOutcome: 'Ship suffers 2d6 ion damage to shields (or 1 system glitch requiring 1 hour repair) and loses 1 full jump of fuel venting plasma.',
    escalation: 'A rival scavenger skiff lurking at the storm edge uses the blindout to fire a surprise tractor lock.',
    reward: 'Harvesting ionized gas trace in empty canisters nets 450 cr from dockyard engineers.',
  },
  {
    title: 'Fuel Line Micro-Leak Mid-Transit',
    domain: 'space',
    environments: ['Hyperlane', 'Deep Space', 'Asteroid Field'],
    tone: 'Hazard',
    readAloud: 'A dull metallic thump shakes deck plating beneath the cockpit. Yellow coolant alarms illuminate the fuel transfer bus—coaxium mist is venting into engineering.',
    complication: 'Staying at high burn risks flash ignition; cutting engines leaves the ship drifting dead until patched.',
    checks: [
      { roleOrSkill: 'Mechanic · Mechanic’s Kit', dc: 'DC 13', detail: 'Seal the hairline fracture under pressure before fuel drops below 40%.' },
      { roleOrSkill: 'Technician · Technology', dc: 'DC 12', detail: 'Vent the mist safely to prevent sparks from igniting cargo lines.' },
      { roleOrSkill: 'Coordinator · Athletics / Command', dc: 'DC 12', detail: 'Move cargo crates clear of the access hatch quickly.' },
    ],
    successOutcome: 'Patch holds solid with only minimal fuel loss; crew spots the faulty clamp was actually tampered with at the last port.',
    failureOutcome: 'Fuel drops to emergency reserve (1 jump max) and the crew must make an unscheduled stop at the nearest shadowport.',
    escalation: 'Someone notices a microscopic homing tracker welded right beside the cut seal.',
    reward: 'Discovering the sabotage clue points straight toward a traitor or rival crew in the last dockyard.',
  },
  {
    title: 'Asteroid Belt Swoop Ambush',
    domain: 'space',
    environments: ['Asteroid Field', 'Orbit'],
    tone: 'Ambush',
    readAloud: 'Three jagged silhouettes peel off the dark face of a spinning iron boulder, engines flaring warm orange as twin laser cannons bracket your bow shields.',
    complication: 'Tight tumbling rock clusters grant half cover to agile craft while forcing sluggish ships to burn extra turning distance.',
    checks: [
      { roleOrSkill: 'Pilot · Piloting', dc: 'DC 14', detail: 'Thread the canyon gap to deny enemy gunners clean firing arcs.' },
      { roleOrSkill: 'Gunner · Attack / Perception', dc: 'DC 13', detail: 'Lead shots against fast interceptors ducking behind rock spin.' },
      { roleOrSkill: 'Operator · Slicer’s Kit', dc: 'DC 14', detail: 'Ping proximity mines hidden inside the dust wake.' },
    ],
    successOutcome: 'Force the ambushers to break formation; one damaged raider ejects cargo and flees.',
    failureOutcome: 'Attackers land an opening barrage for 2d8+4 energy damage and lock onto aft engines.',
    escalation: 'If combat stretches past Round 3, an asteroid cluster shifts across the lane forcing a DC 14 Piloting dodge.',
    reward: 'Salvaged weapon capacitors and contraband spice canister (750 cr).',
  },
  {
    title: 'Stranded Merchant Convoy',
    domain: 'space',
    environments: ['Hyperlane', 'Deep Space', 'Orbit'],
    tone: 'Opportunity',
    readAloud: 'Two bulky cargo haulers hang motionless near a navigation buoy, running dark while a lone tugboat sparks weakly around a dead drive ring.',
    complication: 'They haul perishable kolto cultures bound for a frontier clinic—and a pirate scout spotted them 20 minutes ago.',
    checks: [
      { roleOrSkill: 'Mechanic · Mechanic’s Kit', dc: 'DC 13', detail: 'Jumper-start the tug’s capacitor array using your ship’s power bus.' },
      { roleOrSkill: 'Coordinator · Persuasion', dc: 'DC 12', detail: 'Negotiate escort fee or secure long-term port discounts.' },
      { roleOrSkill: 'Operator · Investigation', dc: 'DC 13', detail: 'Spot incoming pirate jump signatures before they clear the moon.' },
    ],
    successOutcome: 'Convoy jumps away intact and transmits an instant voucher redeemable at any allied clinic or starport.',
    failureOutcome: 'Pirates interrupt halfway through towing, forcing either a quick fight or abandoning the tow.',
    escalation: 'If the party negotiates greedily, the merchant captain privately tips off local guild inspectors.',
    reward: '600 cr escort payout + 2x Kolto Shots + friendly port contact.',
  },
  {
    title: 'Ghost Echo in the Navicomputer',
    domain: 'space',
    environments: ['Nebula', 'Deep Space', 'Hyperlane'],
    tone: 'Mystery',
    readAloud: 'Every navigation screen simultaneously drops brightness and scrolls a looping coordinate string from an Imperial-era cipher—stamped with tomorrow’s date.',
    complication: 'Autopilot briefly tries to veer 4 degrees port toward an uncharted dead zone.',
    checks: [
      { roleOrSkill: 'Operator · Technology / Lore', dc: 'DC 15', detail: 'Decode the timestamped carrier wave before it wipes local cache.' },
      { roleOrSkill: 'Force-user · Insight / Sense', dc: 'DC 13', detail: 'Feel whether the echo is a digital malware trap or a Force-touched vision.' },
      { roleOrSkill: 'Pilot · Piloting', dc: 'DC 12', detail: 'Override autopilot torque manually before leaving the lane.' },
    ],
    successOutcome: 'Recover exact coordinates to an unlisted supply cache or abandoned Jedi/Republic waypoint.',
    failureOutcome: 'Navicomputer logs minor corruption (+10% jump time until scrubbed at a port terminal).',
    escalation: 'Following the coordinates immediately drops the ship into an eerie orbital graveyard.',
    reward: 'Chart key to a hidden side-quest site (potential Prototype+ relic).',
  },
];

export const SURFACE_TRAVEL_EVENTS: TravelEventTemplate[] = [
  {
    title: 'Dust-Wall Squall & Checkpoint',
    domain: 'surface',
    environments: ['Wasteland', 'Spaceport'],
    tone: 'Hazard',
    readAloud: 'A wall of ochre grit swallows the horizon in minutes, forcing visibility below 20 feet. Ahead, sodium floodlights flicker over a makeshift militia roadblock.',
    complication: 'Static blinds comlinks while guards wave passing speeders into a narrow inspection funnel.',
    checks: [
      { roleOrSkill: 'Survival / Piloting', dc: 'DC 13', detail: 'Keep landspeeders straight inside the blast-wind ruts.' },
      { roleOrSkill: 'Deception / Persuasion', dc: 'DC 14', detail: 'Talk past the weary sergeant without opening every trunk.' },
      { roleOrSkill: 'Stealth', dc: 'DC 14', detail: 'Slip along the canyon lip under cover of blowing silt.' },
    ],
    successOutcome: 'Bypass the checkpoint untouched and learn where heavy patrols are concentrated.',
    failureOutcome: 'Delayed 2 hours, fined 150 cr, or forced into a cramped close-range skirmish.',
    escalation: 'Round 2: Visibility drops to heavy obscurement; blaster fire draws a patrol droid from the rear gate.',
    reward: 'Discarded militia transponder keycard or 180 cr emergency stash.',
  },
  {
    title: 'Overturned Cargo Hauler',
    domain: 'surface',
    environments: ['Wasteland', 'Underlevel', 'Spaceport'],
    tone: 'Opportunity',
    readAloud: 'Sparks pop rhythmically from the sheared repulsor fin of a tipped courier barge. Crates stamped with medical and weapons marks lie spilled across the walkway.',
    complication: 'A nervous driver pins a blaster behind a wheel rim while local scavengers already close in from two alleys.',
    checks: [
      { roleOrSkill: 'Medicine / Tech', dc: 'DC 12', detail: 'Free the pinned driver or stabilize leaking thermal canisters.' },
      { roleOrSkill: 'Intimidation / Persuasion', dc: 'DC 13', detail: 'Chase off opportunistic looters without starting a firefight.' },
      { roleOrSkill: 'Investigation', dc: 'DC 13', detail: 'Notice the cargo crates hold concealed syndicate contraband.' },
    ],
    successOutcome: 'Earn the grateful courier’s contacts or claim salvage legally with no local heat.',
    failureOutcome: 'A scav gang strikes while the cargo lies exposed, turning the road into a three-way scramble.',
    escalation: 'Round 2: Fuel drum leaks near sparking conduit—DC 13 DEX save in 15 ft. if struck by stray energy fire.',
    reward: '350 cr reward voucher or 1 sealed Premium salvage crate.',
  },
  {
    title: 'Underlevel Lift Malfunction',
    domain: 'surface',
    environments: ['Underlevel', 'Base', 'Ship'],
    tone: 'Hazard',
    readAloud: 'The heavy durasteel turbolift shudders violently between deck levels, plunging into amber emergency strobes. Coolant hisses down through the ceiling grate.',
    complication: 'Brakes lock above a 60-ft. maintenance shaft while footsteps scramble above the hatch.',
    checks: [
      { roleOrSkill: 'Technology / Slicer’s Kit', dc: 'DC 13', detail: 'Bypass the safety interlock before secondary locks weld shut.' },
      { roleOrSkill: 'Athletics / Acrobatics', dc: 'DC 13', detail: 'Pry the overhead access hatch and climb to the service rail.' },
      { roleOrSkill: 'Perception', dc: 'DC 12', detail: 'Spot whether this was mechanical wear or deliberate slicing.' },
    ],
    successOutcome: 'Exit cleanly onto an unguarded maintenance catwalk bypassing the main checkpoint.',
    failureOutcome: 'Car drops 15 ft. slamming hard (1d6+2 kinetic, DC 12 DEX to stay standing) and draws nearby security.',
    escalation: 'Two Swoop Gangers or Security Troopers peek down the shaft with flashlights and stun batons.',
    reward: 'Access to a hidden smuggler conduit shortcut plus spare slicer spike.',
  },
  {
    title: 'Black-Market Fence Pop-Up',
    domain: 'surface',
    environments: ['Cantina', 'Underlevel', 'Spaceport'],
    tone: 'Social',
    readAloud: 'Behind a rolling canvas stall marked "Agricultural Parts," a Rodian merchant unfolds a velvet tray of custom blaster optics, blank credsticks, and warm power cells.',
    complication: 'Prices are sharp and the merchant refuses to linger—closing shop the moment a patrol drone chimes nearby.',
    checks: [
      { roleOrSkill: 'Persuasion / Insight', dc: 'DC 13', detail: 'Haggle 20% off asking price or spot a counterfeit crystal.' },
      { roleOrSkill: 'Lore / Technology', dc: 'DC 14', detail: 'Recognize a rare Prototype mod tucked under junk cables.' },
    ],
    successOutcome: 'Purchase discounted gear cleanly and unlock the fence’s rotating encrypted contact code.',
    failureOutcome: 'Overpay slightly or risk buying a cell carrying an old Imperial inventory tracer.',
    escalation: 'Port authorities sweep the alley mid-deal—blend into the crowd or help the fence bolt.',
    reward: 'Access to 1 Premium/Prototype weapon modification or 2 consumables at cost.',
  },
  {
    title: 'Fugitive Ducking into Cover',
    domain: 'surface',
    environments: ['Cantina', 'Spaceport', 'Underlevel'],
    tone: 'Mystery',
    readAloud: 'A breathless messenger slams into your shoulder, slips a warm brass data cylinder into your pocket, and vanishes down a steam-filled service corridor just as armed hunters enter.',
    complication: 'The hunters are scanning faces and offering 400 cr on the spot to anyone pointing toward the runner.',
    checks: [
      { roleOrSkill: 'Sleight of Hand / Stealth', dc: 'DC 13', detail: 'Conceal the handoff seamlessly from active scanners.' },
      { roleOrSkill: 'Deception', dc: 'DC 14', detail: 'Direct the hunters cleanly down the wrong ramp.' },
      { roleOrSkill: 'Technology', dc: 'DC 15', detail: 'Crack the cylinder’s outer header to learn who wants it.' },
    ],
    successOutcome: 'Keep the cylinder unflagged; learn it carries valuable leverage worth triple the bounty.',
    failureOutcome: 'Hunters zero in on the party, triggering an immediate standoff or rooftop chase.',
    escalation: 'Round 2: The runner doubles back to reclaim the drop while both sides trade shots.',
    reward: '400 cr hush payout, or 1,200 cr + faction favor for delivering the cylinder intact.',
  },
];

export const READ_ALOUD_OPENERS = [
  'Overhead sodium work lamps buzz harshly across slick deck plates as silhouettes step from between stacked shipping crates.',
  'The ambient hum of the district cuts quiet half a heartbeat before the first safety clicks off in the shadows.',
  'A flickering holo-billboard casts drifting amber light over overturned tables, revealing figures already moving into flanking cover.',
  'Distant docking sirens drown out shouted warnings while hostiles fan out across the main choke point.',
  'The air smells sharply of burnt ozone and spilled coolant as a warning shot chars the doorway frame.',
];

export const ROUND_ESCALATIONS = [
  'Round 2: A loose coolant pipe ruptures across the center lane, creating light obscurement and slippery footing.',
  'Round 2: A reinforcement call rings out over comlinks—1d2 additional low-CR minions enter from the far exit on Round 3.',
  'Round 2: An explosive fuel cell near the side cover begins venting sparks (DC 12 warning; 2d6 fire in 10 ft. if hit).',
  'Round 3: Local security patrol drones sweep overhead, putting everyone on a clock to finish or scatter.',
  'Round 2: Overhead docking cranes swing a suspended container across the middle lane, shifting half-cover positions.',
];

export const PARLEY_OR_ESCAPE_OPTIONS = [
  'Offer a credible faction name or forged transit writ (DC 14 Deception/Persuasion) to trigger a tense ceasefire.',
  'Drop a smoke/flashbang screen and seal the blast door (DC 13 Technology) to break line of sight cleanly.',
  'Single out and drop or disarm the leader—remaining low-CR allies roll WIS morale (DC 12) or surrender.',
  'Toss 200–400 cr in loose chips to buy 2 rounds of hesitation or shift a mercenary’s loyalty.',
];

export const QUICK_LOOT_DROPS = [
  '220 cr in loose credsticks, 2 spare blaster power cells, and 1 Kolto Shot',
  'Encrypted datapad with a local dock code, 150 cr, and a stun grenade',
  'Damaged comlink tuned to a nearby safehouse, 300 cr, and 1 Bacta Patch',
  'Smuggler badge granting harbor discount, 180 cr, and a slicer’s bypass spike',
];
