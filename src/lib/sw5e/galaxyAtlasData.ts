import { LORE_WORLDS, type LoreContinuity, type LoreWorldEntry } from './loreWorldsData';

export { LORE_WORLDS, type LoreContinuity, type LoreWorldEntry };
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

export type CanonWorldRef = LoreWorldEntry;

export const CANON_WORLDS: LoreWorldEntry[] = LORE_WORLDS;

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

export type ContinuityFilter = 'all' | 'canon' | 'legends' | 'swtor';

export function matchesContinuityFilter(world: LoreWorldEntry, filter: ContinuityFilter): boolean {
  if (filter === 'all') return true;
  if (filter === 'canon') return world.continuity === 'Canon' || world.continuity === 'Both';
  if (filter === 'legends') {
    return (
      world.continuity === 'Legends / EU' ||
      world.continuity === 'SWTOR / Old Rep' ||
      world.continuity === 'Both'
    );
  }
  return (
    world.continuity === 'SWTOR / Old Rep' ||
    world.eraTag.toLowerCase().includes('swtor') ||
    world.eraTag.toLowerCase().includes('kotor') ||
    world.eraTag.toLowerCase().includes('old republic')
  );
}

export function findWorldsInGrid(coord: string, filter: ContinuityFilter = 'all'): LoreWorldEntry[] {
  return LORE_WORLDS.filter((w) => w.grid === coord && matchesContinuityFilter(w, filter));
}

export function findNearbyCanonWorlds(
  coord: string,
  limit = 7,
  filter: ContinuityFilter = 'all'
): (LoreWorldEntry & { distanceSq: number; approxLy: number })[] {
  return LORE_WORLDS.filter((w) => matchesContinuityFilter(w, filter))
    .map((w) => {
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
