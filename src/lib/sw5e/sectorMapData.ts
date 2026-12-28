import { PLANET_BIOMES, PLANET_COMPLICATIONS, PLANET_EXPORTS, PLANET_SYLLABLES_A, PLANET_SYLLABLES_B } from '../sw5eData';
import { UNIFIED_FACTIONS } from './playabilityData';
import {
  findNearbyCanonWorlds,
  isLoreWorldName,
  normalizeWorldName,
  parseGridCoord,
  REGION_GRID_POOLS,
  type LoreWorldEntry,
} from './galaxyAtlasData';

export const PLANET_SECURITY_LEVELS = [
  'Low (Lawless)',
  'Moderate (Patrolled)',
  'High (Blockaded)',
] as const;

export const PLANET_STARPORT_CLASSES = [
  'Imperial / Core Class',
  'Standard (Full Repair)',
  'Limited (Fuel & Parts)',
  'Landing Field Only',
] as const;

export const PLANET_POP_TIERS = [
  'Outpost (~1,200)',
  'Frontier Town (18,000)',
  'Mid-sized Colony (420,000)',
  'Major Hub (12M)',
  'Dense World (4.8B)',
] as const;

export const PLANET_HYPERLANE_CLASSES = [
  'Major Hyperlane',
  'Secondary Trade Spur',
  'Backwater Drift',
  'Uncharted Anomaly',
] as const;

export interface FactionTone {
  dot: string;
  stroke: string;
  fill: string;
  short: string;
}

export const SECTOR_FACTION_COLORS: Record<string, FactionTone> = {
  'Galactic Empire': { dot: '#C95A4F', stroke: '#8E3D35', fill: 'rgba(201, 90, 79, 0.08)', short: 'EMP' },
  'Galactic Republic': { dot: '#6D9DC5', stroke: '#4A7294', fill: 'rgba(109, 157, 197, 0.08)', short: 'GAR' },
  'Rebel Alliance': { dot: '#E09B45', stroke: '#A16E2D', fill: 'rgba(224, 155, 69, 0.09)', short: 'REB' },
  'CIS / Separatists': { dot: '#7B8CA8', stroke: '#55647B', fill: 'rgba(123, 140, 168, 0.09)', short: 'CIS' },
  'Hutt Cartel': { dot: '#9FA84A', stroke: '#6E7531', fill: 'rgba(159, 168, 74, 0.09)', short: 'HUT' },
  'Mandalorian Enclave': { dot: '#8AA4A8', stroke: '#5B7175', fill: 'rgba(138, 164, 168, 0.09)', short: 'MND' },
  'Crimson Dawn Syndicate': { dot: '#B85D6E', stroke: '#7D3C48', fill: 'rgba(184, 93, 110, 0.08)', short: 'CDN' },
  'Black Sun': { dot: '#9A84B5', stroke: '#6B5A80', fill: 'rgba(154, 132, 181, 0.08)', short: 'BSN' },
  'Bounty Hunters Guild': { dot: '#C9A255', stroke: '#8C6F36', fill: 'rgba(201, 162, 85, 0.08)', short: 'BHG' },
  'Corporate Sector Authority': { dot: '#66A3A3', stroke: '#436E6E', fill: 'rgba(102, 163, 163, 0.08)', short: 'CSA' },
  'Sith Order / Remnant': { dot: '#B5413C', stroke: '#7A2A27', fill: 'rgba(181, 65, 60, 0.10)', short: 'SITH' },
  'Jedi Order / Survivor': { dot: '#69B3A2', stroke: '#467D71', fill: 'rgba(105, 179, 162, 0.08)', short: 'JEDI' },
  Independent: { dot: '#9AA4B2', stroke: '#626C7A', fill: 'rgba(154, 164, 178, 0.07)', short: 'IND' },
};

export interface BiomePalette {
  base: string;
  contour: string;
  accent: string;
  planetFill: string;
  planetRing?: string;
  terrainKind: 'canyon' | 'islands' | 'tundra' | 'jungle' | 'urban' | 'volcanic' | 'asteroid' | 'highland';
}

export const BIOME_PALETTES: Record<string, BiomePalette> = {
  'Arid Canyon & Salt Flats': {
    base: '#16130F',
    contour: '#3B2F21',
    accent: '#C9985A',
    planetFill: '#C49A64',
    terrainKind: 'canyon',
  },
  'Temperate Archipelago': {
    base: '#0E151B',
    contour: '#1E3A47',
    accent: '#5C9EAD',
    planetFill: '#4C8FA6',
    terrainKind: 'islands',
  },
  'Glacial Tundra & Thermal Vents': {
    base: '#11161C',
    contour: '#2A3A4A',
    accent: '#9EC1D9',
    planetFill: '#9BBBD1',
    terrainKind: 'tundra',
  },
  'Bioluminescent Fungal Jungle': {
    base: '#0E1514',
    contour: '#1F3A36',
    accent: '#5EB39A',
    planetFill: '#4E8F7B',
    terrainKind: 'jungle',
  },
  'Ecumenopolis Sprawl': {
    base: '#12151C',
    contour: '#283141',
    accent: '#D99B38',
    planetFill: '#6B7687',
    terrainKind: 'urban',
  },
  'Volcanic Basalt Highlands': {
    base: '#151110',
    contour: '#3B2420',
    accent: '#C95B42',
    planetFill: '#944D3D',
    terrainKind: 'volcanic',
  },
  'Orbital Debris & Asteroid Belt': {
    base: '#0D1016',
    contour: '#29303D',
    accent: '#8D97A6',
    planetFill: '#788291',
    planetRing: '#9AA4B2',
    terrainKind: 'asteroid',
  },
  'Redwood & Highland Steppe': {
    base: '#101511',
    contour: '#263829',
    accent: '#76A06D',
    planetFill: '#5F8762',
    terrainKind: 'highland',
  },
};

/**
 * Maps arbitrary Canon/Legends/SWTOR biome descriptions to the closest
 * matching built-in tactical surface & orbital palette key.
 */
export function resolveBiomePaletteKey(biomeName: string): string {
  if (BIOME_PALETTES[biomeName]) return biomeName;
  const b = biomeName.toLowerCase();
  if (/(swamp|marsh|bog|mire|jungle|rainforest|fungal|spore|biolum|flora|mangrove|wild)/.test(b)) {
    return 'Bioluminescent Fungal Jungle';
  }
  if (/(volcan|lava|magma|basalt|ash|obsidian|forge|foundry|smelt|ember|slag|crater)/.test(b)) {
    return 'Volcanic Basalt Highlands';
  }
  if (/(ecumenopolis|urban|city|cities|arcolog|megacit|spire|metro|tower|skyscrap|banking|vault|corporate|slum|district|foundry)/.test(b)) {
    return 'Ecumenopolis Sprawl';
  }
  if (/(ice|glacial|tundra|snow|frozen|arctic|frost|cryo|alpine|peak|glacier|cold)/.test(b)) {
    return 'Glacial Tundra & Thermal Vents';
  }
  if (/(ocean|sea|water|archipelago|island|atoll|coastal|aquatic|lagoon|river|lake|storm|rain|wet|reef|bay)/.test(b)) {
    return 'Temperate Archipelago';
  }
  if (/(asteroid|orbital|station|belt|debris|nebula|ring|vacuum|megastructure|drydock|relay|citadel|space|moon|dock|cantina|gas giant|cloud|cluster|void)/.test(b)) {
    return 'Orbital Debris & Asteroid Belt';
  }
  if (/(forest|redwood|highland|steppe|grassland|plain|meadow|wood|pine|timber|valley|farm|agrarian|field|hill|pasture|green)/.test(b)) {
    return 'Redwood & Highland Steppe';
  }
  return 'Arid Canyon & Salt Flats';
}

export function resolveBiomePalette(biomeName: string): BiomePalette {
  return BIOME_PALETTES[resolveBiomePaletteKey(biomeName)] ?? BIOME_PALETTES['Arid Canyon & Salt Flats'];
}

const STAR_CLASSES = [
  { code: 'G2V', label: 'Yellow Main-Sequence', color: '#E8C574', temp: '5,780 K' },
  { code: 'K4V', label: 'Amber Dwarf', color: '#D98E4A', temp: '4,620 K' },
  { code: 'F6V', label: 'Pale White-Gold', color: '#EDE1BF', temp: '6,340 K' },
  { code: 'M1V', label: 'Red Dwarf', color: '#C7614E', temp: '3,680 K' },
  { code: 'A7V', label: 'Blue-White Star', color: '#9AC0E3', temp: '7,850 K' },
];

const SECTOR_PREFIXES = [
  'Brak', 'Vex', 'Kessel', 'Talon', 'Sullustan', 'Arkanis', 'Hutt', 'Oktar', 'Manda', 'Corell', 'Valkor', 'Calus', 'Dant', 'Ryloth',
];
const SECTOR_SUFFIXES = ['Reach', 'Sector', 'Drift', 'Expanse', 'Corridor', 'March', 'Verge', 'Cluster'];

const GRID_LETTERS = ['G', 'H', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T'];

const NEIGHBOR_HOOKS = [
  'Unmarked salvage beacon pinging every 40 minutes near the outer beacon.',
  'Local customs chief quietly clears cargo manifests for spare hyperdrive seals.',
  'Blockade scouts rotate out every 6 hours, opening a narrow smuggler window.',
  'Fuel surcharge doubled overnight after a refinery strike at Docking Ring B.',
  'Rival syndicate couriers are bidding on a courier cylinder held in impound.',
  'An old Republic sensor buoy still broadcasts encrypted distress coordinates.',
  'Heavy ion squalls degrade long-range comms across the high orbit approach.',
  'Mercenary escorts are cheap this week—half a dozen crews sit idle in bay.',
];

const ORBITAL_NOTES = [
  'Automated beacon keeps navigation lanes clear; safe parking orbit for 48 hrs.',
  'Mineral-rich debris field hides drifting cargo pods (DC 13 Perception scan).',
  'Heavy patrol sweep every 2 hours; running cold requires DC 13 Stealth/Piloting.',
  'Tidally locked wreck emits faint thermal blooms—possible intact flight recorder.',
  'Thin radiation shell interferes with targeting computers past medium range.',
  'Drydock tug platform rents emergency welding drones at 150 cr/hour.',
];

export type HyperlaneType = 'major' | 'secondary' | 'smuggler';

export type SectorNeighborMode = 'lore' | 'random';

export interface SectorSystemNode {
  id: string;
  name: string;
  isPrimary: boolean;
  isLore?: boolean;
  grid?: string;
  x: number;
  y: number;
  radius: number;
  region: string;
  biome: string;
  faction: string;
  security: string;
  distancePc: number;
  travelTime: string;
  astrogationDc: number;
  fuelCostCr: number;
  routeType: HyperlaneType;
  exports: string;
  hook: string;
  lore?: LoreWorldEntry;
}

export interface SectorLink {
  from: string;
  to: string;
  routeType: HyperlaneType;
  distancePc: number;
  travelTime: string;
  dc: number;
}

export interface OrbitalBody {
  id: string;
  name: string;
  kind: 'star' | 'planet' | 'target' | 'moon' | 'belt' | 'station';
  orbitRadius: number;
  angleDeg: number;
  radius: number;
  color: string;
  hasRing?: boolean;
  moons?: number;
  label: string;
  detail: string;
  hazard: string;
  checkDc: string;
}

export interface SurfacePoi {
  id: string;
  code: string;
  name: string;
  kind: 'starport' | 'cantina' | 'market' | 'garrison' | 'industry' | 'hazard' | 'safehouse';
  x: number;
  y: number;
  summary: string;
  contact: string;
  skillCheck: string;
}

export interface SurfacePath {
  from: string;
  to: string;
  label: string;
  dashed?: boolean;
}

export interface SectorMapBundle {
  seed: number;
  sectorName: string;
  gridCoords: string;
  routeClass: string;
  neighborMode: SectorNeighborMode;
  hasLoreNeighbors: boolean;
  starClass: (typeof STAR_CLASSES)[number];
  palette: BiomePalette;
  nodes: SectorSystemNode[];
  links: SectorLink[];
  orbitalBodies: OrbitalBody[];
  surface: {
    scaleLabel: string;
    districtName: string;
    contourPaths: string[];
    featurePaths: string[];
    urbanBlocks: { x: number; y: number; w: number; h: number }[];
    pois: SurfacePoi[];
    paths: SurfacePath[];
  };
}

export interface SectorMapInput {
  planetName: string;
  region: string;
  biomeName: string;
  faction: string;
  security?: string;
  routeClass?: string;
  starportClass?: string;
  gridCoords?: string;
  neighborMode?: SectorNeighborMode;
}

function hashSeed(input: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickSeeded<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

function intSeeded(min: number, max: number, rng: () => number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

function pickRegionGrid(region: string, rng: () => number): string {
  const pool = REGION_GRID_POOLS[region];
  if (pool && pool.length > 0) {
    return pickSeeded(pool, rng);
  }
  return `${pickSeeded(GRID_LETTERS, rng)}-${intSeeded(4, 21, rng)}`;
}

export function getSectorMetaPreview(
  planetName: string,
  region: string,
  biomeName: string,
  routeClass?: string
): { sectorName: string; gridCoords: string; starCode: string } {
  const rng = createRng(hashSeed(`${planetName}|${region}|${biomeName}|${routeClass ?? 'any'}`));
  const sectorName = `${pickSeeded(SECTOR_PREFIXES, rng)} ${pickSeeded(SECTOR_SUFFIXES, rng)}`;
  const gridCoords = pickRegionGrid(region, rng);
  const starCode = pickSeeded(STAR_CLASSES, rng).code;
  return { sectorName, gridCoords, starCode };
}

function inferHyperlaneTypeFromRoute(route?: string): HyperlaneType {
  if (!route) return 'secondary';
  const r = route.toLowerCase();
  if (/(perlemian|corellian run|trade spine|hydian|rimma|trunk|major)/.test(r)) return 'major';
  if (/(drift|secret|uncharted|smuggler|wild|unknown|anomaly|hidden|spur)/.test(r)) return 'smuggler';
  return 'secondary';
}

export function buildSectorMap(input: SectorMapInput): SectorMapBundle {
  const key = `${input.planetName}|${input.region}|${input.biomeName}|${input.faction}|${input.routeClass ?? ''}`;
  const seed = hashSeed(key);
  const rng = createRng(seed);

  const sectorName = `${pickSeeded(SECTOR_PREFIXES, rng)} ${pickSeeded(SECTOR_SUFFIXES, rng)}`;
  const gridCoords = input.gridCoords && /^[A-Z]-\d{1,2}$/i.test(input.gridCoords)
    ? input.gridCoords.toUpperCase()
    : pickRegionGrid(input.region, rng);
  const starClass = pickSeeded(STAR_CLASSES, rng);
  const palette = resolveBiomePalette(input.biomeName);
  const routeClass = input.routeClass && input.routeClass !== 'Any' ? input.routeClass : 'Secondary Trade Spur';
  const security = input.security && input.security !== 'Any' ? input.security : 'Moderate (Patrolled)';

  // --- 1. Sector Hyperlane Chart (840 x 440 viewBox) ---
  const centerX = 420;
  const centerY = 220;

  const primaryNormalized = normalizeWorldName(input.planetName);
  const nearbyLore = findNearbyCanonWorlds(gridCoords, 16, 'all').filter(
    (w) => normalizeWorldName(w.name) !== primaryNormalized
  );
  const hasLoreNeighbors = nearbyLore.length > 0;
  const requestedMode = input.neighborMode;
  const neighborMode: SectorNeighborMode =
    requestedMode === 'random'
      ? 'random'
      : hasLoreNeighbors
        ? 'lore'
        : 'random';

  const primaryNode: SectorSystemNode = {
    id: 'primary',
    name: input.planetName,
    isPrimary: true,
    isLore: isLoreWorldName(input.planetName),
    grid: gridCoords,
    x: centerX,
    y: centerY,
    radius: 13,
    region: input.region,
    biome: input.biomeName,
    faction: input.faction,
    security,
    distancePc: 0,
    travelTime: 'Current System',
    astrogationDc: routeClass === 'Major Hyperlane' ? 10 : routeClass === 'Uncharted Anomaly' ? 16 : 12,
    fuelCostCr: 0,
    routeType: routeClass === 'Major Hyperlane' ? 'major' : routeClass === 'Backwater Drift' || routeClass === 'Uncharted Anomaly' ? 'smuggler' : 'secondary',
    exports: pickSeeded(PLANET_EXPORTS, rng),
    hook: pickSeeded(PLANET_COMPLICATIONS, rng),
  };

  const neighborCount = 7;
  const nodes: SectorSystemNode[] = [primaryNode];
  const links: SectorLink[] = [];
  const baseAngles = [-145, -88, -32, 22, 74, 132, 182];

  if (neighborMode === 'lore' && nearbyLore.length > 0) {
    const selectedLore = nearbyLore.slice(0, neighborCount);
    const primaryCoord = parseGridCoord(gridCoords);

    // Build stable radial layout that echoes actual galactic grid direction
    const positioned: { world: (typeof selectedLore)[number]; angleRad: number; distScale: number }[] =
      selectedLore.map((world, i) => {
        const wc = parseGridCoord(world.grid);
        let angleDeg = baseAngles[i % baseAngles.length] + intSeeded(-10, 10, rng);
        if (primaryCoord && wc && (wc.colIndex !== primaryCoord.colIndex || wc.row !== primaryCoord.row)) {
          angleDeg = (Math.atan2(wc.row - primaryCoord.row, wc.colIndex - primaryCoord.colIndex) * 180) / Math.PI;
          angleDeg += (i % 2 === 0 ? 1 : -1) * 8;
        }
        const distNorm = Math.min(1, world.distanceSq / 3.2);
        const distScale = 128 + distNorm * 92 + (i % 2 === 0 ? 10 : -6);
        return {
          world,
          angleRad: (angleDeg * Math.PI) / 180,
          distScale,
        };
      });

    for (let i = 0; i < positioned.length; i++) {
      const { world, angleRad: rawAngle, distScale } = positioned[i];
      let x = Math.round(Math.max(88, Math.min(752, centerX + Math.cos(rawAngle) * distScale * 1.38)));
      let y = Math.round(Math.max(60, Math.min(378, centerY + Math.sin(rawAngle) * distScale * 0.78)));

      // Light repulsion pass so nearby/same-grid lore systems remain easy to read and click
      for (let attempt = 0; attempt < 6; attempt++) {
        const tooClose = nodes.some((existing) => Math.hypot(existing.x - x, existing.y - y) < 88);
        if (!tooClose) break;
        const nudged = ((baseAngles[(i + attempt) % baseAngles.length] + attempt * 18) * Math.PI) / 180;
        x = Math.round(Math.max(88, Math.min(752, centerX + Math.cos(nudged) * (distScale * 1.36))));
        y = Math.round(Math.max(60, Math.min(378, centerY + Math.sin(nudged) * (distScale * 0.78))));
      }

      const routeType = inferHyperlaneTypeFromRoute(world.route);
      const distancePc = world.distanceSq === 0 ? 0.6 : Number((world.distanceSq * 3.8).toFixed(1));
      const hours =
        routeType === 'major'
          ? Math.max(2, Math.round(distancePc * 1.4))
          : routeType === 'secondary'
            ? Math.max(4, Math.round(distancePc * 2.2))
            : Math.max(8, Math.round(distancePc * 3.1));
      const travelTime = hours >= 24 ? `${Math.round(hours / 6) / 4}d` : `${hours}h`;
      const astrogationDc =
        routeType === 'major'
          ? Math.min(13, 9 + Math.floor(world.distanceSq))
          : routeType === 'secondary'
            ? Math.min(16, 11 + Math.floor(world.distanceSq))
            : Math.min(19, 14 + Math.floor(world.distanceSq));

      const faction = rng() < 0.25 ? input.faction : pickSeeded(UNIFIED_FACTIONS, rng);
      const nSec = pickSeeded(PLANET_SECURITY_LEVELS, rng);
      const id = `lore-${i}`;

      nodes.push({
        id,
        name: world.name,
        isPrimary: false,
        isLore: true,
        grid: world.grid,
        x,
        y,
        radius: routeType === 'major' ? 9 : routeType === 'secondary' ? 7.5 : 6.5,
        region: world.region,
        biome: world.biome,
        faction,
        security: nSec,
        distancePc,
        travelTime,
        astrogationDc,
        fuelCostCr: Math.round(distancePc * 35 + (routeType === 'smuggler' ? 90 : 20)),
        routeType,
        exports: pickSeeded(PLANET_EXPORTS, rng),
        hook: world.hook,
        lore: world,
      });

      links.push({
        from: 'primary',
        to: id,
        routeType,
        distancePc,
        travelTime,
        dc: astrogationDc,
      });
    }
  } else {
    const usedNames = new Set<string>([primaryNormalized]);

    for (let i = 0; i < neighborCount; i++) {
      let nName = `${pickSeeded(PLANET_SYLLABLES_A, rng)}${pickSeeded(PLANET_SYLLABLES_B, rng)}-${intSeeded(2, 9, rng)}`;
      let guard = 0;
      while ((usedNames.has(normalizeWorldName(nName)) || isLoreWorldName(nName)) && guard < 40) {
        nName = `${pickSeeded(PLANET_SYLLABLES_A, rng)}${pickSeeded(PLANET_SYLLABLES_B, rng)}-${intSeeded(2, 9, rng)}`;
        guard++;
      }
      usedNames.add(normalizeWorldName(nName));

      const angleDeg = baseAngles[i] + intSeeded(-14, 14, rng);
      const angleRad = (angleDeg * Math.PI) / 180;
      const distScale = i % 2 === 0 ? intSeeded(155, 220, rng) : intSeeded(125, 185, rng);
      const rx = distScale * 1.38;
      const ry = distScale * 0.78;
      const x = Math.round(Math.max(82, Math.min(758, centerX + Math.cos(angleRad) * rx)));
      const y = Math.round(Math.max(58, Math.min(380, centerY + Math.sin(angleRad) * ry)));

      const faction = rng() < 0.34 ? input.faction : pickSeeded(UNIFIED_FACTIONS, rng);
      const biome = pickSeeded(PLANET_BIOMES, rng).name;
      const nSec = pickSeeded(PLANET_SECURITY_LEVELS, rng);
      const routeType: HyperlaneType =
        routeClass === 'Major Hyperlane'
          ? i < 3
            ? 'major'
            : i < 5
              ? 'secondary'
              : 'smuggler'
          : routeClass === 'Uncharted Anomaly'
            ? i < 2
              ? 'secondary'
              : 'smuggler'
            : i < 2
              ? 'major'
              : i < 5
                ? 'secondary'
                : 'smuggler';

      const distancePc = Number((2.4 + rng() * 14.5).toFixed(1));
      const hours =
        routeType === 'major'
          ? intSeeded(4, 14, rng)
          : routeType === 'secondary'
            ? intSeeded(12, 34, rng)
            : intSeeded(24, 62, rng);
      const travelTime = hours >= 24 ? `${Math.round(hours / 6) / 4}d` : `${hours}h`;
      const astrogationDc =
        routeType === 'major'
          ? intSeeded(9, 12, rng)
          : routeType === 'secondary'
            ? intSeeded(12, 15, rng)
            : intSeeded(15, 19, rng);

      const id = `sys-${i}`;
      nodes.push({
        id,
        name: nName,
        isPrimary: false,
        isLore: false,
        x,
        y,
        radius: routeType === 'major' ? 9 : routeType === 'secondary' ? 7.5 : 6.5,
        region: input.region,
        biome,
        faction,
        security: nSec,
        distancePc,
        travelTime,
        astrogationDc,
        fuelCostCr: Math.round(distancePc * 35 + (routeType === 'smuggler' ? 90 : 20)),
        routeType,
        exports: pickSeeded(PLANET_EXPORTS, rng),
        hook: pickSeeded(NEIGHBOR_HOOKS, rng),
      });

      links.push({
        from: 'primary',
        to: id,
        routeType,
        distancePc,
        travelTime,
        dc: astrogationDc,
      });
    }
  }

  // Add realistic ring links between neighboring systems
  for (let i = 1; i < nodes.length; i++) {
    const nextIdx = i === nodes.length - 1 ? 1 : i + 1;
    if (rng() < 0.62) {
      const a = nodes[i];
      const b = nodes[nextIdx];
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const pc = Number((Math.sqrt(dx * dx + dy * dy) / 28).toFixed(1));
      const rType: HyperlaneType = rng() < 0.35 ? 'secondary' : 'smuggler';
      links.push({
        from: a.id,
        to: b.id,
        routeType: rType,
        distancePc: pc,
        travelTime: `${Math.max(6, Math.round(pc * 2.1))}h`,
        dc: rType === 'secondary' ? intSeeded(12, 15, rng) : intSeeded(15, 18, rng),
      });
    }
  }

  // --- 2. Orbital System Diagram ---
  const orbitalBodies: OrbitalBody[] = [
    {
      id: 'star',
      name: `${input.planetName.split(' ')[0]} Primary`,
      kind: 'star',
      orbitRadius: 0,
      angleDeg: 0,
      radius: 26,
      color: starClass.color,
      label: `${starClass.code} Star`,
      detail: `${starClass.label} (${starClass.temp}). Standard solar recharge range out to Orbit 3.`,
      hazard: 'Intense coronal flare risk near inner orbit (DC 14 Piloting inside ring 1).',
      checkDc: 'DC 14',
    },
    {
      id: 'inner',
      name: `${input.planetName.split(' ')[0]} I`,
      kind: 'planet',
      orbitRadius: 68,
      angleDeg: intSeeded(20, 145, rng),
      radius: 7,
      color: '#9C7B63',
      label: 'Inner Slag World',
      detail: 'Airless silicate sphere prized for shallow durasteel strip mining.',
      hazard: 'Surface temp swings boil unshielded hydraulic seals during day pass.',
      checkDc: 'DC 12',
    },
    {
      id: 'target',
      name: input.planetName,
      kind: 'target',
      orbitRadius: 118,
      angleDeg: intSeeded(-45, 35, rng),
      radius: 14,
      color: palette.planetFill,
      hasRing: Boolean(palette.planetRing || rng() < 0.25),
      moons: intSeeded(1, 3, rng),
      label: 'Primary World',
      detail: `${input.biomeName}. Controlled by ${input.faction}. ${input.starportClass ?? 'Standard docking bay'}.`,
      hazard: security === 'High (Blockaded)'
        ? 'Active customs blockade scans every incoming transponder on approach.'
        : 'Crowded orbital corridors require holding-pattern clearance.',
      checkDc: security === 'High (Blockaded)' ? 'DC 15' : 'DC 12',
    },
    {
      id: 'station',
      name: security === 'High (Blockaded)' ? 'Customs Interdiction Ring' : `Orbital Relay ${intSeeded(2, 19, rng)}`,
      kind: 'station',
      orbitRadius: 146,
      angleDeg: intSeeded(125, 225, rng),
      radius: 6,
      color: '#D99B38',
      label: security === 'High (Blockaded)' ? 'Blockade Checkpoint' : 'Transfer Station',
      detail: pickSeeded(ORBITAL_NOTES, rng),
      hazard: 'Automated turret beacons lock onto unannounced weapons discharge.',
      checkDc: 'DC 13',
    },
    {
      id: 'belt',
      name: `${sectorName.split(' ')[0]} Debris Belt`,
      kind: 'belt',
      orbitRadius: 174,
      angleDeg: intSeeded(240, 320, rng),
      radius: 5,
      color: '#7C8798',
      label: 'Asteroid Belt',
      detail: 'Dense mineral ring offering radar cover for smugglers and ambushers.',
      hazard: 'Uncharted tumbling rock fragments deal 2d8 kinetic on failed Piloting check.',
      checkDc: 'DC 13',
    },
    {
      id: 'outer',
      name: `${input.planetName.split(' ')[0]} Outer`,
      kind: 'planet',
      orbitRadius: 204,
      angleDeg: intSeeded(65, 115, rng),
      radius: 11,
      color: '#6E859E',
      hasRing: rng() < 0.55,
      moons: intSeeded(0, 2, rng),
      label: 'Gas Giant / Listening Post',
      detail: 'Fuel-skimming giant with abandoned hydro-collector buoys in high orbit.',
      hazard: 'Ion storms distort sensor pings within 30 km of upper cloud tops.',
      checkDc: 'DC 14',
    },
  ];

  // --- 3. Surface & Outpost Tactical Map (840 x 440 viewBox) ---
  const districtNames: Record<BiomePalette['terrainKind'], string> = {
    canyon: 'Canyon Basin Landing Shelf',
    islands: 'Archipelago Atoll Docks',
    tundra: 'Thermal Vent Outpost Grid',
    jungle: 'Canopy Clearing Sector',
    urban: 'Mid-Tier Transit Ward',
    volcanic: 'Basalt Ridge Settlement',
    asteroid: 'Tethered Habitat Cluster',
    highland: 'Highland Steppe Port',
  };

  const contourPaths: string[] = [];
  const featurePaths: string[] = [];
  const urbanBlocks: { x: number; y: number; w: number; h: number }[] = [];

  if (palette.terrainKind === 'urban') {
    for (let gx = 40; gx < 780; gx += 76) {
      for (let gy = 40; gy < 380; gy += 64) {
        if (rng() > 0.25) {
          urbanBlocks.push({
            x: gx + intSeeded(0, 8, rng),
            y: gy + intSeeded(0, 8, rng),
            w: intSeeded(34, 56, rng),
            h: intSeeded(24, 42, rng),
          });
        }
      }
    }
    contourPaths.push('M 0 218 L 840 218');
    contourPaths.push('M 420 0 L 420 440');
  } else if (palette.terrainKind === 'asteroid') {
    for (let i = 0; i < 6; i++) {
      const cx = intSeeded(100, 740, rng);
      const cy = intSeeded(80, 360, rng);
      const r = intSeeded(28, 62, rng);
      contourPaths.push(
        `M ${cx - r} ${cy} Q ${cx - r * 0.4} ${cy - r * 0.9} ${cx + r * 0.2} ${cy - r * 0.7} T ${cx + r} ${cy} Q ${cx + r * 0.5} ${cy + r * 0.85} ${cx - r * 0.2} ${cy + r * 0.75} T ${cx - r} ${cy} Z`
      );
    }
  } else {
    // Organic topographic contours
    for (let band = 0; band < 5; band++) {
      const yBase = 65 + band * 72 + intSeeded(-16, 16, rng);
      const c1 = yBase + intSeeded(-48, 48, rng);
      const c2 = yBase + intSeeded(-48, 48, rng);
      const c3 = yBase + intSeeded(-42, 42, rng);
      contourPaths.push(
        `M -10 ${yBase} C 210 ${c1}, 390 ${c2}, 580 ${c3} S 760 ${yBase + intSeeded(-30, 30, rng)}, 850 ${yBase + intSeeded(-20, 20, rng)}`
      );
    }
    if (palette.terrainKind === 'islands' || palette.terrainKind === 'volcanic') {
      featurePaths.push(
        `M ${intSeeded(80, 220, rng)} 120 Q 280 ${intSeeded(60, 170, rng)} 390 190 T 680 ${intSeeded(160, 260, rng)}`
      );
    }
  }

  const pois: SurfacePoi[] = [
    {
      id: 'starport',
      code: 'A1',
      name: 'Primary Landing Berth',
      kind: 'starport',
      x: intSeeded(140, 210, rng),
      y: intSeeded(210, 265, rng),
      summary: `${input.starportClass ?? 'Standard docking bay'}. Fuel pumps, repair cranes, and cargo lift ramp.`,
      contact: 'Dockmaster droid R4-VEX & berth inspector.',
      skillCheck: 'DC 12 Persuasion to shave 25% off dock fee',
    },
    {
      id: 'garrison',
      code: 'B2',
      name: security === 'High (Blockaded)' ? 'Customs Citadel' : 'Security Outpost',
      kind: 'garrison',
      x: intSeeded(340, 430, rng),
      y: intSeeded(95, 145, rng),
      summary: `${input.faction} checkpoint monitoring comlink sweeps, transponder IDs, and weapon permits.`,
      contact: 'Duty officer watching rotating holocams.',
      skillCheck: security === 'High (Blockaded)' ? 'DC 15 Deception / Slicer Kit' : 'DC 13 Deception / Slicer Kit',
    },
    {
      id: 'cantina',
      code: 'C3',
      name: 'Transit Cantina',
      kind: 'cantina',
      x: intSeeded(360, 445, rng),
      y: intSeeded(280, 345, rng),
      summary: 'Dim booths, rumor traffic, off-book pilots, and a back room for quiet credit drops.',
      contact: 'Barkeeper with two active bounty leads.',
      skillCheck: 'DC 12 Insight or Persuasion for local rumor',
    },
    {
      id: 'market',
      code: 'D4',
      name: 'Trade Exchange',
      kind: 'market',
      x: intSeeded(520, 600, rng),
      y: intSeeded(190, 240, rng),
      summary: `Busy stalls trading ${pickSeeded(PLANET_EXPORTS, rng).toLowerCase()}, rations, and patched armor plates.`,
      contact: 'Quartermaster broker tracking black-market shortages.',
      skillCheck: 'DC 13 Persuasion to locate enhanced parts',
    },
    {
      id: 'industry',
      code: 'E5',
      name: palette.terrainKind === 'asteroid' ? 'Reactor Pod' : 'Refinery & Power Yard',
      kind: 'industry',
      x: intSeeded(645, 725, rng),
      y: intSeeded(95, 150, rng),
      summary: 'Loud humming conduits, elevated walkways, and unguarded freight sidings at shift change.',
      contact: 'Overworked shift tech willing to talk for 50 cr.',
      skillCheck: 'DC 13 Technology / Stealth to bypass vents',
    },
    {
      id: 'hazard',
      code: 'F6',
      name: 'Outskirts Anomaly / Wreck',
      kind: 'hazard',
      x: intSeeded(650, 740, rng),
      y: intSeeded(305, 360, rng),
      summary: 'Half-buried hull or natural fissure tied directly to the current planetary complication.',
      contact: 'Automated distress ping or territorial scavenger.',
      skillCheck: 'DC 14 Survival / Investigation on approach',
    },
    {
      id: 'safehouse',
      code: 'S0',
      name: 'Back-Alley Dead Drop',
      kind: 'safehouse',
      x: intSeeded(160, 235, rng),
      y: intSeeded(95, 140, rng),
      summary: 'Unlisted service tunnel leading straight out toward secondary landing flats.',
      contact: 'Smuggler spotter using knock-code comms.',
      skillCheck: 'DC 12 Perception to find concealed hatch',
    },
  ];

  const paths: SurfacePath[] = [
    { from: 'starport', to: 'cantina', label: '8m walk' },
    { from: 'starport', to: 'garrison', label: '12m walk', dashed: true },
    { from: 'starport', to: 'safehouse', label: '10m alley', dashed: true },
    { from: 'cantina', to: 'market', label: '14m speeder' },
    { from: 'garrison', to: 'market', label: '9m speeder' },
    { from: 'market', to: 'industry', label: '16m rail' },
    { from: 'market', to: 'hazard', label: '28m speeder', dashed: true },
    { from: 'cantina', to: 'hazard', label: '35m rim', dashed: true },
  ];

  return {
    seed,
    sectorName,
    gridCoords,
    routeClass,
    neighborMode,
    hasLoreNeighbors,
    starClass,
    palette,
    nodes,
    links,
    orbitalBodies,
    surface: {
      scaleLabel: palette.terrainKind === 'urban' ? '1 grid ≈ 250 m' : '1 grid ≈ 1.5 km',
      districtName: districtNames[palette.terrainKind],
      contourPaths,
      featurePaths,
      urbanBlocks,
      pois,
      paths,
    },
  };
}
