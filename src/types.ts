export type GeneratorCategory =
  | 'npc'
  | 'planet'
  | 'loot'
  | 'encounter'
  | 'starship'
  | 'cantina'
  | 'power'
  | 'downtime'
  | 'mandalorian'
  | 'relic';

export type Sw5eSourceBook =
  | "Player's Handbook"
  | 'Scum & Villainy'
  | 'Starships of the Galaxy'
  | 'Wretched Hives'
  | 'Variant Rules';

export interface StatLine {
  label: string;
  value: string;
}

export interface KeyValueRow {
  label: string;
  value: string;
}

export interface ActionRow {
  name: string;
  tag?: string;
  detail: string;
}

export interface DetailSection {
  heading: string;
  body?: string;
  items?: string[];
  table?: KeyValueRow[];
}

export interface AbilityScores {
  str: number;
  dex: number;
  con: number;
  int: number;
  wis: number;
  cha: number;
}

export interface EncounterEnemy {
  name: string;
  count: number;
  cr: string;
  xpEach: number;
  ac: number;
  hp: number;
  role: string;
  signatureAction: string;
  dexMod?: number;
  speed?: string;
  size?: string;
  creatureType?: string;
  armorNote?: string;
  hitDice?: string;
  abilities?: AbilityScores;
  skills?: string;
  resistances?: string;
  immunities?: string;
  vulnerabilities?: string;
  senses?: string;
  saves?: string;
  languages?: string;
  traits?: { name: string; detail: string }[];
  actions?: { name: string; tag?: string; detail: string }[];
}

export interface GeneratedPayload {
  title: string;
  subtitle: string;
  category: GeneratorCategory;
  sourceBook?: Sw5eSourceBook | string;
  summary: string;
  meta: string[];
  propertyTags?: string[];
  stats: StatLine[];
  abilities?: AbilityScores;
  traitRows?: KeyValueRow[];
  actionRows?: ActionRow[];
  enemies?: EncounterEnemy[];
  sections: DetailSection[];
  markdown: string;
}

export interface SavedEntry {
  id: string;
  category: GeneratorCategory;
  sourceBook?: string;
  title: string;
  subtitle: string;
  summary: string;
  meta: string[];
  propertyTags?: string[];
  stats: StatLine[];
  abilities?: AbilityScores;
  traitRows?: KeyValueRow[];
  actionRows?: ActionRow[];
  enemies?: EncounterEnemy[];
  sections: DetailSection[];
  markdown: string;
  notes: string;
  pinned: boolean;
  createdAt: string;
}

export interface DiceRollRecord {
  id: string;
  expression: string;
  mode: 'normal' | 'advantage' | 'disadvantage';
  rolls: number[];
  dropped?: number[];
  modifier: number;
  total: number;
  label?: string;
  createdAt: string;
}

export interface HealthInfo {
  status: string;
  entriesCount: number;
  diceCount: number;
  pinsCount?: number;
  sessionsCount?: number;
  uptimeSeconds: number;
  storageMode: string;
}

export type MapPinStyle = 'base' | 'stronghold' | 'anomaly' | 'target';

export interface MapPin {
  id: string;
  name: string;
  grid: string;
  region: string;
  faction: string;
  biome: string;
  note: string;
  markerStyle: MapPinStyle;
  createdAt: string;
}

export interface FactionStanding {
  id: string;
  name: string;
  score: number;
  note: string;
  updatedAt: string;
}

export interface SessionLogEntry {
  id: string;
  number: number;
  title: string;
  dateLabel: string;
  locationGrid: string;
  locationName: string;
  npcs: string;
  summary: string;
  createdAt: string;
}
