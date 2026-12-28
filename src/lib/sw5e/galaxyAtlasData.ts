export type GalaxyMapEdition = 'modern' | 'swtor';

export interface GalaxyMapConfig {
  id: GalaxyMapEdition;
  label: string;
  shortLabel: string;
  src: string;
  description: string;
  columns: string[];
  rows: number[];
  /** Percentage bounds of the actual playable grid area inside the square image */
  bounds: {
    left: number;
    top: number;
    width: number;
    height: number;
  };
  scaleNote: string;
}

export const GALAXY_MAPS: Record<GalaxyMapEdition, GalaxyMapConfig> = {
  modern: {
    id: 'modern',
    label: 'Modern Galaxy Atlas (4K)',
    shortLabel: 'Modern Atlas',
    src: '/assets/aistudio/star_wars_galaxy_map_4000x4000_20251009_3c4d0e08_3d8ed3b1.jpeg',
    description:
      'Detailed galactic reference showing all five major trade routes, regions from the Deep Core to Wild Space, and 5,000 light-year grid squares.',
    columns: ['C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U'],
    rows: Array.from({ length: 21 }, (_, i) => i + 1),
    bounds: {
      left: 14.4,
      top: 16.5,
      width: 71.2,
      height: 78.7,
    },
    scaleNote: '1 square = 5,000 light-years',
  },
  swtor: {
    id: 'swtor',
    label: 'Old Republic / SWTOR Era',
    shortLabel: 'SWTOR Era',
    src: '/assets/aistudio/star_wars_swtor_galaxy_map_by_starwarscartographer_dfzqg78-pre_5b2b0f22.jpg',
    description:
      'Faction-shaded Old Republic territory map highlighting Republic space (blue), Sith Empire (red), Hutt Cartel (olive), and Eternal Empire borders.',
    columns: [
      'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L',
      'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W',
    ],
    rows: Array.from({ length: 23 }, (_, i) => i + 1),
    bounds: {
      left: 7.692,
      top: 4.0,
      width: 88.462,
      height: 92.0,
    },
    scaleNote: 'A–W × 1–23 faction territory grid',
  },
};

export interface MajorTradeRoute {
  id: number;
  name: string;
  span: string;
  note: string;
}

export const MAJOR_TRADE_ROUTES: MajorTradeRoute[] = [
  { id: 1, name: 'Perlemian Trade Route', span: 'Coruscant [L-9] → Lianna / Corporate Sector [S-4]', note: 'Primary Core-to-Outer Rim artery; heavy naval patrols, DC 9–11 Astrogation.' },
  { id: 2, name: 'Corellian Run', span: 'Coruscant [L-9] → Corellia [M-11] → Ryloth [R-17]', note: 'Fastest southern freight corridor; popular with merchant convoys and smugglers.' },
  { id: 3, name: 'Corellian Trade Spine', span: 'Corellia [M-11] → Hoth [K-18] → Outer Rim', note: 'Bypasses Imperial bottlenecks toward Bespin, Yag’Dhul, and mining colonies.' },
  { id: 4, name: 'Rimma Trade Route', span: 'Corellia / Abregado [K-12] → Sullust [M-17] → Kathol', note: 'Major manufacturing supply chain linking Core shipyards to southern rim worlds.' },
  { id: 5, name: 'Hydian Way', span: 'Bonadan [S-3] → Coruscant [L-9] → Eriadu / Imynusoph', note: 'Only continuous hyperlane running north-to-south across the entire galaxy.' },
];

export interface CanonWorldRef {
  name: string;
  grid: string;
  region: string;
  eraTag: string;
  route?: string;
  biome: string;
  summary: string;
  hook: string;
}

export const CANON_WORLDS: CanonWorldRef[] = [
  { name: 'Coruscant', grid: 'L-9', region: 'Core Worlds', eraTag: 'Both Eras', route: 'Perlemian / Hydian / Corellian Run', biome: 'Ecumenopolis Sprawl', summary: 'Galactic capital layered miles deep from sunlit Senate spires down to lawless underlevels.', hook: 'A senator’s aide offers 1,500 cr to retrieve a lost data-cylinder below Level 1313.' },
  { name: 'Corellia', grid: 'M-11', region: 'Core Worlds', eraTag: 'Both Eras', route: 'Corellian Run / Trade Spine', biome: 'Urban Shipyards & Coastal Plains', summary: 'Famed orbital shipyards producing fast freighters, corvettes, and stubborn smugglers.', hook: 'Dockyard mechanics tip you off to an unregistered YT-series hull marked for impound.' },
  { name: 'Alderaan', grid: 'M-10', region: 'Core Worlds', eraTag: 'Both Eras', route: 'Hydian / Corellian spurs', biome: 'Alpine Valleys & Lake Estates', summary: 'Diplomatic Core world renowned for art, noble houses, and peaceful sanctuaries.', hook: 'Two rival noble houses both try to hire the crew as discreet couriers before a summit.' },
  { name: 'Kuat', grid: 'M-10', region: 'Core Worlds', eraTag: 'Both Eras', route: 'Perlemian spur', biome: 'Ringed Orbital Shipyards', summary: 'Home to Kuat Drive Yards, constructing capital cruisers in a continuous orbital ring.', hook: 'A stolen shipyard access badge buys 12 minutes inside a restricted parts bay.' },
  { name: 'Chandrila', grid: 'L-9', region: 'Core Worlds', eraTag: 'Both Eras', route: 'Perlemian Trade Route', biome: 'Rolling Grasslands & Calm Seas', summary: 'Temperate agricultural and political hub bordering Coruscant.', hook: 'An underground transit cell asks for quiet extraction off a heavily monitored shuttle port.' },
  { name: 'Tython', grid: 'L-10', region: 'Deep Core', eraTag: 'SWTOR Focus', route: 'Deep Core drift', biome: 'Ancient Mountain Temples', summary: 'Mystical birthplace of Force philosophy shrouded in shifting storms and ruined vaults.', hook: 'Sensor echoes point to a sealed holocron shrine guarded by dormant war droids.' },
  { name: 'Ord Mantell', grid: 'L-7', region: 'Mid Rim', eraTag: 'Both Eras', route: 'Celanon Spur', biome: 'Scrapyards & Rugged Highlands', summary: 'Lawless junker and casino world where bounty hunters, smugglers, and rebels mingle.', hook: 'A salvage yard boss trades a working hyperdrive coil for clearing out a syndicate debt.' },
  { name: 'Dantooine', grid: 'L-4', region: 'Outer Rim Territories', eraTag: 'Both Eras', route: 'Mygeeto–Dantooine lane', biome: 'Golden Savanna & Caverns', summary: 'Quiet pastoral frontier hiding abandoned Jedi enclaves and hidden rebel outposts.', hook: 'Farmers report armored swoops scouring the northern crystal caves at night.' },
  { name: 'Mandalore', grid: 'O-7', region: 'Outer Rim Territories', eraTag: 'Both Eras', route: 'Mandalorian Road', biome: 'Wasteland Domes & Desert Plains', summary: 'Warrior homeworld famed for beskar smiths, clan disputes, and fierce independence.', hook: 'A clan armorer needs an off-world salvage run to recover ancestral beskar ingots.' },
  { name: 'Dathomir', grid: 'O-6', region: 'Outer Rim Territories', eraTag: 'Both Eras', route: 'Hydian branch', biome: 'Crimson Fungal Jungle & Mist', summary: 'Dark-soaked world of Nightsister covens, rancors, and ancient shadowed ruins.', hook: 'Coven scouts demand tribute—or a favor—to let your ship lift back through the mist.' },
  { name: 'Yavin IV', grid: 'P-6', region: 'Outer Rim Territories', eraTag: 'Both Eras', route: 'Gordian Reach', biome: 'Dense Jungle & Stone Ziggurats', summary: 'Lush moon studded with towering Massassi temples once used by Sith lords and rebel cells.', hook: 'An unmapped chamber beneath a temple hums whenever Force-users draw near.' },
  { name: 'Dromund Kaas', grid: 'R-5', region: 'Outer Rim Territories', eraTag: 'SWTOR Focus', route: 'Esstran Sector', biome: 'Storm-Lashed Dark Jungle', summary: 'Capital of the ancient Sith Empire, drowned in perpetual lightning and granite citadels.', hook: 'Imperial reclamation teams race to crack an unsealed tomb outside Kaas City.' },
  { name: 'Korriban / Moraband', grid: 'R-5', region: 'Outer Rim Territories', eraTag: 'Both Eras', route: 'Esstran Sector', biome: 'Red Desert Valley of Tombs', summary: 'Ancient arid tomb world saturated in dark-side echoes and scavenged Sith relics.', hook: 'Grave-robbers accidentally awakened tomb guardians along the Valley Approach.' },
  { name: 'Voss', grid: 'S-6', region: 'Outer Rim Territories', eraTag: 'SWTOR Focus', route: 'Perlemian fringe', biome: 'Autumnal Cliffs & Shrine Peaks', summary: 'Neutral mystic world caught between Republic and Sith emissaries.', hook: 'A cryptic vision predicts the crew will decide which faction holds a mountain relay.' },
  { name: 'Lothal', grid: 'U-7', region: 'Outer Rim Territories', eraTag: 'Modern Focus', route: 'Lothal Sector', biome: 'Prairie Grasslands & Spire Towers', summary: 'Frontier agricultural world turned heavily guarded industrial outpost.', hook: 'A local cell needs distraction charges set along the fuel depot perimeter.' },
  { name: 'Mon Calamari', grid: 'U-6', region: 'Outer Rim Territories', eraTag: 'Both Eras', route: 'Calamari Sector', biome: 'Floating Ocean Cities', summary: 'Water world famous for durable Mon Cal cruiser hulls and Quarren engineering.', hook: 'Saboteurs cut power lines between twin coral-dock yards ahead of a fleet launch.' },
  { name: 'Kashyyyk', grid: 'P-9', region: 'Mid Rim', eraTag: 'Both Eras', route: 'Mid Rim lane', biome: 'Mile-High Wroshyr Canopy', summary: 'Wookiee homeworld spanning sunlit canopy cities down to the deadly Shadowlands.', hook: 'A stranded medical shuttle dropped deep past the lower boughs with live beacons.' },
  { name: 'Nal Hutta & Nar Shaddaa', grid: 'S-12', region: 'Outer Rim Territories', eraTag: 'Both Eras', route: 'Bootana Hutta / Hutt Space', biome: 'Swamp World & Neon Smuggler Moon', summary: 'Seat of the Hutt Cartel; Nar Shaddaa’s glowing vertical towers hide every black market.', hook: 'A Hutt majordomo offers erased bounties in exchange for intercepting a rival spice barge.' },
  { name: 'Kessel', grid: 'T-10', region: 'Outer Rim Territories', eraTag: 'Both Eras', route: 'The Maw / Kessel Run', biome: 'Spiked Spice Mines & Maelstrom', summary: 'Treacherous spice-mining world surrounded by gravity wells and nebular storms.', hook: 'A fast freighter captain splits a coaxium haul if the crew plots the blind jump out.' },
  { name: 'Tatooine', grid: 'R-16', region: 'Outer Rim Territories', eraTag: 'Both Eras', route: 'Triellus / Corellian spur', biome: 'Twin-Sun Desert & Dune Sea', summary: 'Backwater desert world controlled by Hutt cartels, jawas, and opportunistic pilots.', hook: 'A broken moisture-farm beacon leads to a half-buried freighter full of military crates.' },
  { name: 'Geonosis', grid: 'R-16', region: 'Outer Rim Territories', eraTag: 'Both Eras', route: 'Corellian Run branch', biome: 'Arid Canyon & Spire Hives', summary: 'Barren rocky world famed for droid foundries and subterranean hive caverns.', hook: 'An abandoned Separatist assembly line just flickered back online on orbital scanners.' },
  { name: 'Ryloth', grid: 'R-17', region: 'Outer Rim Territories', eraTag: 'Both Eras', route: 'Corellian Run', biome: 'Rocky Badlands & Bright Canyon', summary: 'Twi’lek homeworld exporting ryll spice across harsh canyon strongholds.', hook: 'Resistance runners ask you to sneak medical bacta crates past the orbital checkpoint.' },
  { name: 'Kamino', grid: 'S-15', region: 'Wild Space', eraTag: 'Modern Focus', route: 'Outer Edge beyond Rishi', biome: 'Tempestuous Ocean & Stilt Cities', summary: 'Storm-lashed aquatic world outside standard charts, famed for precision cloning domes.', hook: 'Encrypted coordinates lead to an abandoned lower landing pod full of archived genetic logs.' },
  { name: 'Rishi', grid: 'S-15', region: 'Outer Rim Territories', eraTag: 'Both Eras', route: 'Rishi Maze approach', biome: 'Tropical Highlands & Pirate Coves', summary: 'Gateway station world bordering the Rishi Maze—popular with pirates and smugglers.', hook: 'A corsair captain offers safe harbor if you recover a locked droid head from town.' },
  { name: 'Scarif', grid: 'S-15', region: 'Outer Rim Territories', eraTag: 'Modern Focus', route: 'Outer Rim shield gate', biome: 'Tropical Atoll & Citadel Vault', summary: 'Shielded coastal garrison world built to guard classified engineering archives.', hook: 'Shield-gate traffic codes change at dawn—only one stolen shuttle window remains.' },
  { name: 'Naboo', grid: 'O-17', region: 'Mid Rim', eraTag: 'Both Eras', route: 'Enarc / Rimma branch', biome: 'Lakes, Waterfalls & Gungan Swamps', summary: 'Lush scenic world masking deep underwater cities and palace intrigue.', hook: 'Someone tampered with the plasma export manifest leaving Theed’s eastern hangar.' },
  { name: 'Sullust', grid: 'M-17', region: 'Outer Rim Territories', eraTag: 'Both Eras', route: 'Rimma Trade Route', biome: 'Volcanic Basalt & Sub-Caverns', summary: 'Industrial volcanic world powering SoroSuub factories and cavern shipyards.', hook: 'Mining tremors exposed a sealed smuggling tunnel straight into an impound hangar.' },
  { name: 'Bespin', grid: 'L-18', region: 'Outer Rim Territories', eraTag: 'Both Eras', route: 'Corellian Trade Spine', biome: 'Gas Giant & Cloud Platforms', summary: 'High-altitude tibanna gas colony floating miles above crushing atmospheric depths.', hook: 'A refinery baron offers a cargo of pure tibanna for clearing an extortion crew off Platform 4.' },
  { name: 'Hoth', grid: 'K-18', region: 'Outer Rim Territories', eraTag: 'Both Eras', route: 'Corellian Trade Spine', biome: 'Glacial Tundra & Ice Caves', summary: 'Frozen, uninhabited world swept by lethal blizzards and buried meteor craters.', hook: 'A faint transponder pulse echoes out of an uncharted ice cavern two km north.' },
  { name: 'Dagobah', grid: 'M-19', region: 'Outer Rim Territories', eraTag: 'Both Eras', route: 'Rimma branch', biome: 'Foggy Swamp & Force Nexus', summary: 'Uncharted bog world thick with sensor-blocking canopy and quiet Force anomalies.', hook: 'Your navicomputer locks up on exit—landing blind leaves the ship nose-deep in mud.' },
  { name: 'Mustafar', grid: 'L-19', region: 'Outer Rim Territories', eraTag: 'Both Eras', route: 'Hydian / Rimma fringe', biome: 'Volcanic Rivers & Obsidian Fort', summary: 'Superheated lava world dotted with shielded mining rigs and stark citadels.', hook: 'Lava-flea miners will trade heat shields if you shut down a rogue automated extractor.' },
  { name: 'Utapau', grid: 'N-19', region: 'Outer Rim Territories', eraTag: 'Modern Focus', route: 'Rimma edge', biome: 'Arid Sinkhole Cities', summary: 'Wind-scoured planet whose towering settlements descend inside vast vertical sinkholes.', hook: 'Lower-level hangars stay dark and cheap—just don’t ask who owns the gunship in Bay 9.' },
  { name: 'Jakku', grid: 'I-13', region: 'Inner Rim', eraTag: 'Modern Focus', route: 'Western Reaches', biome: 'Desert Junkyard & Star Destroyer Wrecks', summary: 'Harsh sandy frontier littered with massive derelict capital hulls picked over by scavengers.', hook: 'A buried dreadnought reactor still ticks with clean power—and rival scavenger gangs know it.' },
  { name: 'Batuu', grid: 'G-15', region: 'Outer Rim Territories', eraTag: 'Modern Focus', route: 'Edge of Unknown Regions', biome: 'Petrified Spires & Trade Outpost', summary: 'Quiet Black Spire trading post serving as the last reliable fuel stop before Wild Space.', hook: 'An antiquities dealer asks the crew to smuggle an unmarked crate past dock patrols.' },
  { name: 'Ilum', grid: 'G-7', region: 'Unknown Regions', eraTag: 'Both Eras', route: 'Uncharted jump', biome: 'Frozen Crystal Caverns', summary: 'Sacred glacial world rich in kyber crystal veins hidden behind shifting ion storms.', hook: 'Navicomputer drift puts you on the wrong ridge with storm visibility dropping fast.' },
  { name: 'Exegol', grid: 'D-6', region: 'Unknown Regions', eraTag: 'Modern Focus', route: 'Wayfinder required', biome: 'Lightning-Wracked Barren Waste', summary: 'Hidden Sith redoubt veiled behind dense red nebulae and lethal gravitational anomalies.', hook: 'Only a recovered triangular wayfinder grants reliable hyperspace clearance inside.' },
  { name: 'Zakuul', grid: 'E-13', region: 'Unknown Regions', eraTag: 'SWTOR Focus', route: 'Uncharted Wild Space', biome: 'Towering Spire Metropolis & Swamp', summary: 'Distant Eternal Empire capital hidden deep in uncharted space.', hook: 'Automated sky-trooper scouts inspect any off-world transponder breaching high orbit.' },
];

export const REGION_GRID_POOLS: Record<string, string[]> = {
  'Core Worlds': ['L-9', 'L-10', 'M-10', 'M-11', 'K-10', 'K-11'],
  Colonies: ['L-8', 'M-9', 'N-10', 'K-9', 'N-11', 'L-11'],
  'Inner Rim': ['I-13', 'J-12', 'N-9', 'O-11', 'O-12', 'J-9', 'K-13'],
  'Expansion Region': ['I-10', 'J-14', 'P-11', 'O-8', 'I-12', 'N-13'],
  'Mid Rim': ['L-7', 'P-9', 'O-17', 'M-7', 'Q-13', 'N-14', 'K-15', 'P-13'],
  'Outer Rim Territories': [
    'R-16', 'R-17', 'M-17', 'L-18', 'K-18', 'M-19', 'O-7', 'P-6',
    'U-7', 'U-6', 'S-12', 'T-10', 'R-5', 'L-4', 'S-15', 'L-19', 'N-19', 'G-15',
  ],
  'Unknown Regions': ['G-7', 'D-6', 'E-13', 'E-9', 'F-12', 'F-8', 'G-10'],
  'Wild Space': ['S-15', 'T-14', 'E-15', 'F-17', 'U-12', 'P-19', 'R-19'],
};

const COL_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function parseGridCoord(coord: string): { colChar: string; colIndex: number; row: number } | null {
  const match = coord.trim().toUpperCase().match(/^([A-Z])-(\d{1,2})$/);
  if (!match) return null;
  const colChar = match[1];
  const row = Number(match[2]);
  const colIndex = COL_LETTERS.indexOf(colChar);
  if (colIndex < 0 || !Number.isFinite(row)) return null;
  return { colChar, colIndex, row };
}

export function gridToRectPercent(
  coord: string,
  edition: GalaxyMapEdition
): { left: number; top: number; width: number; height: number; cx: number; cy: number } | null {
  const cfg = GALAXY_MAPS[edition];
  const parsed = parseGridCoord(coord);
  if (!parsed) return null;

  const colIdxInMap = cfg.columns.indexOf(parsed.colChar);
  const rowIdxInMap = cfg.rows.indexOf(parsed.row);
  if (colIdxInMap < 0 || rowIdxInMap < 0) return null;

  const cellW = cfg.bounds.width / cfg.columns.length;
  const cellH = cfg.bounds.height / cfg.rows.length;
  const left = cfg.bounds.left + colIdxInMap * cellW;
  const top = cfg.bounds.top + rowIdxInMap * cellH;
  return {
    left,
    top,
    width: cellW,
    height: cellH,
    cx: left + cellW / 2,
    cy: top + cellH / 2,
  };
}

export function pointToGridCoord(xPct: number, yPct: number, edition: GalaxyMapEdition): string | null {
  const cfg = GALAXY_MAPS[edition];
  const { left, top, width, height } = cfg.bounds;
  if (xPct < left || xPct > left + width || yPct < top || yPct > top + height) {
    return null;
  }
  const colIdx = Math.min(
    cfg.columns.length - 1,
    Math.max(0, Math.floor(((xPct - left) / width) * cfg.columns.length))
  );
  const rowIdx = Math.min(
    cfg.rows.length - 1,
    Math.max(0, Math.floor(((yPct - top) / height) * cfg.rows.length))
  );
  return `${cfg.columns[colIdx]}-${cfg.rows[rowIdx]}`;
}

export function gridDistanceSquares(a: string, b: string): number | null {
  const pa = parseGridCoord(a);
  const pb = parseGridCoord(b);
  if (!pa || !pb) return null;
  return Math.hypot(pa.colIndex - pb.colIndex, pa.row - pb.row);
}

export function findNearbyCanonWorlds(
  coord: string,
  limit = 5
): (CanonWorldRef & { distanceSq: number; approxLy: number })[] {
  return CANON_WORLDS.map((w) => {
    const d = gridDistanceSquares(coord, w.grid) ?? 99;
    return {
      ...w,
      distanceSq: Number(d.toFixed(1)),
      approxLy: Math.round(d * 5000),
    };
  })
    .sort((a, b) => a.distanceSq - b.distanceSq || a.name.localeCompare(b.name))
    .slice(0, limit);
}

export function getRegionForGrid(coord: string): string {
  const exactCanon = CANON_WORLDS.find((w) => w.grid === coord);
  if (exactCanon) return exactCanon.region;
  for (const [region, pool] of Object.entries(REGION_GRID_POOLS)) {
    if (pool.includes(coord)) return region;
  }
  const parsed = parseGridCoord(coord);
  if (!parsed) return 'Outer Rim Territories';
  if (parsed.colIndex <= 6) return 'Unknown Regions';
  const distFromCore = Math.hypot(parsed.colIndex - 11, parsed.row - 9.5);
  if (distFromCore <= 1.8) return 'Core Worlds';
  if (distFromCore <= 3.0) return 'Colonies';
  if (distFromCore <= 4.3) return 'Inner Rim';
  if (distFromCore <= 5.5) return 'Expansion Region';
  if (distFromCore <= 7.0) return 'Mid Rim';
  return 'Outer Rim Territories';
}
