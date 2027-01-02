import express, { type NextFunction, type Request, type Response, type Router } from 'express';
import crypto from 'node:crypto';
import type {
  GeneratedPayload,
  GeneratorCategory,
  MapPin,
  MapPinStyle,
  SavedEntry,
} from '../src/types.ts';
import {
  DEFAULT_OPTIONS,
  generateByCategory,
  generatePlanet,
  type GeneratorOptions,
} from '../src/lib/generators.ts';
import {
  findLoreWorldByNameAndGrid,
  findNearbyCanonWorlds,
  LORE_WORLDS,
  matchesContinuityFilter,
  normalizeWorldName,
  type ContinuityFilter,
  type LoreWorldEntry,
} from '../src/lib/sw5e/galaxyAtlasData.ts';
import { REFERENCE_ENTRIES, type ReferenceEntry } from '../src/lib/sw5e/referenceIndex.ts';
import { NPC_PRESETS, UNIFIED_FACTIONS } from '../src/lib/sw5e/playabilityData.ts';
import { MANDO_CLAN_NAMES, MANDO_HOMEWORLDS } from '../src/lib/sw5e/forgeData.ts';
import { GALACTIC_REGIONS, PLANET_BIOMES } from '../src/lib/sw5eData.ts';

export interface VaultStoreSlice {
  entries: SavedEntry[];
  mapPins: MapPin[];
  diceHistory: unknown[];
  sessions: unknown[];
}

export interface ApiV1Deps<TVault extends VaultStoreSlice = VaultStoreSlice> {
  ensureDataFile: () => Promise<TVault>;
  enqueueWrite: (updater: (current: TVault) => TVault | Promise<TVault>) => Promise<TVault>;
  sanitizeString: (value: unknown, maxLen: number) => string;
  sanitizeEntryInput: (body: Record<string, unknown>) => Omit<SavedEntry, 'id' | 'createdAt'> | null;
  validCategories: Set<GeneratorCategory>;
  validPinStyles: Set<MapPinStyle>;
}

const ALL_CATEGORIES: GeneratorCategory[] = [
  'npc',
  'planet',
  'loot',
  'encounter',
  'starship',
  'cantina',
  'power',
  'downtime',
  'mandalorian',
  'relic',
];

function slugify(value: string): string {
  return normalizeWorldName(value).replace(/\s+/g, '-').replace(/^-+|-+$/g, '');
}

function clampInt(raw: unknown, fallback: number, min: number, max: number): number {
  const num = Number(raw);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

function wantsMarkdown(req: Request): boolean {
  const fmt = typeof req.query.format === 'string' ? req.query.format.trim().toLowerCase() : '';
  if (fmt === 'markdown' || fmt === 'md' || fmt === 'text') return true;
  if (fmt === 'json') return false;
  const accept = req.headers.accept ?? '';
  if (!accept) return false;
  return accept.includes('text/markdown') && !accept.includes('application/json');
}

function sendMarkdown(res: Response, markdown: string, status = 200): void {
  res
    .status(status)
    .setHeader('Content-Type', 'text/markdown; charset=utf-8')
    .setHeader('X-Content-Type-Options', 'nosniff')
    .send(markdown);
}

function sendError(req: Request, res: Response, status: number, code: string, error: string): void {
  if (wantsMarkdown(req)) {
    sendMarkdown(res, `> **Error (${status}):** ${error}\n`, status);
    return;
  }
  res.status(status).setHeader('X-Content-Type-Options', 'nosniff').json({ error, code });
}

function formatWorldMarkdown(
  world: LoreWorldEntry,
  neighbors?: (LoreWorldEntry & { distanceSq: number; approxLy: number })[]
): string {
  const lines = [
    `## ${world.name}`,
    `*${world.region} · Grid ${world.grid} · ${world.continuity} (${world.eraTag})*`,
    '',
    world.summary,
    '',
    `| Field | Value |`,
    `| --- | --- |`,
    `| **Region** | ${world.region} |`,
    `| **Grid** | \`${world.grid}\` |`,
    `| **Biome** | ${world.biome} |`,
    `| **Continuity** | ${world.continuity} |`,
    `| **Era** | ${world.eraTag} |`,
  ];
  if (world.route) {
    lines.push(`| **Hyperlane** | ${world.route} |`);
  }
  lines.push('', `**Campaign Hook:** ${world.hook}`);

  if (neighbors && neighbors.length > 0) {
    lines.push(
      '',
      '### Nearby Lore Worlds',
      '',
      '| World | Grid | Region | Distance |',
      '| --- | --- | --- | --- |',
      ...neighbors.map(
        (n) => `| ${n.name} | \`${n.grid}\` | ${n.region} | ${n.distanceSq === 0 ? 'Same grid' : `${n.distanceSq} sq (~${n.approxLy.toLocaleString()} ly)`} |`
      )
    );
  }
  return lines.join('\n');
}

function formatWorldListMarkdown(worlds: LoreWorldEntry[], total: number): string {
  if (worlds.length === 0) return 'No matching lore worlds found.\n';
  const lines = [
    `## Galaxy Lore Index (${worlds.length} of ${total})`,
    '',
    '| World | Grid | Region | Continuity | Biome |',
    '| --- | --- | --- | --- | --- |',
    ...worlds.map(
      (w) => `| ${w.name} | \`${w.grid}\` | ${w.region} | ${w.continuity} | ${w.biome} |`
    ),
  ];
  return lines.join('\n');
}

function formatPinMarkdown(pin: MapPin): string {
  return [
    `### ${pin.name}`,
    `*Grid \`${pin.grid}\` · ${pin.region} · ${pin.markerStyle}*`,
    '',
    `- **Faction:** ${pin.faction}`,
    `- **Biome / Type:** ${pin.biome}`,
    pin.note ? `- **Notes:** ${pin.note}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

function formatPinListMarkdown(pins: MapPin[]): string {
  if (pins.length === 0) return 'No custom map pins saved.\n';
  return [
    `## Campaign Map Pins (${pins.length})`,
    '',
    '| Name | Grid | Region | Faction | Style | Note |',
    '| --- | --- | --- | --- | --- | --- |',
    ...pins.map(
      (p) =>
        `| ${p.name} | \`${p.grid}\` | ${p.region} | ${p.faction} | ${p.markerStyle} | ${(p.note || '—').replace(/\|/g, '/').replace(/\n+/g, ' ')} |`
    ),
  ].join('\n');
}

function formatEntryMarkdown(entry: SavedEntry): string {
  const parts = [entry.markdown || `### ${entry.title}\n*${entry.subtitle}*\n\n${entry.summary}`];
  if (entry.notes) {
    parts.push('', `> **GM Note:** ${entry.notes}`);
  }
  return parts.join('\n');
}

function formatEntryListMarkdown(entries: SavedEntry[], total: number): string {
  if (entries.length === 0) return 'No matching Vault entries found.\n';
  return [
    `## Saved Vault Entries (${entries.length} of ${total})`,
    '',
    '| Title | Category | Subtitle | Pinned | ID |',
    '| --- | --- | --- | --- | --- |',
    ...entries.map(
      (e) =>
        `| ${e.title} | \`${e.category}\` | ${(e.subtitle || '—').replace(/\|/g, '/')} | ${e.pinned ? 'Yes' : 'No'} | \`${e.id}\` |`
    ),
  ].join('\n');
}

function formatReferenceListMarkdown(entries: ReferenceEntry[], total: number): string {
  if (entries.length === 0) return 'No matching SW5E reference entries found.\n';
  return [
    `## SW5E Reference Compendium (${entries.length} of ${total})`,
    '',
    '| Title | Category | Source | Summary | ID |',
    '| --- | --- | --- | --- | --- |',
    ...entries.map(
      (e) =>
        `| ${e.title} | \`${e.category}\` | ${e.sourceBook} | ${e.summary.replace(/\|/g, '/').replace(/\n+/g, ' ').slice(0, 90)} | \`${e.id}\` |`
    ),
  ].join('\n');
}

function constantTimeKeyMatch(provided: string, expected: string): boolean {
  const hashA = crypto.createHash('sha256').update(provided, 'utf8').digest();
  const hashB = crypto.createHash('sha256').update(expected, 'utf8').digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function parseBoolParam(raw: unknown): boolean {
  if (raw === true) return true;
  if (typeof raw !== 'string') return false;
  const v = raw.trim().toLowerCase();
  return v === 'true' || v === '1' || v === 'yes';
}

function coerceGeneratorOptions(raw: Record<string, unknown>): GeneratorOptions {
  const opts: GeneratorOptions = { ...DEFAULT_OPTIONS };

  const strKeys: (keyof GeneratorOptions)[] = [
    'npcPreset',
    'npcSpecies',
    'npcClass',
    'npcFaction',
    'planetRegion',
    'planetBiome',
    'planetFaction',
    'planetSecurity',
    'planetStarport',
    'planetPopulation',
    'planetRoute',
    'lootOrigin',
    'lootMaterial',
    'encounterEnv',
    'spaceEnv',
    'shipFaction',
    'shipSize',
    'shipShieldType',
    'powerDamageType',
    'downtimeActivity',
    'downtimeFaction',
    'cantinaVibe',
    'cantinaFaction',
    'mandoClan',
    'mandoPosture',
    'mandoHomeworld',
    'relicEra',
  ];

  for (const key of strKeys) {
    const val = raw[key];
    if (typeof val === 'string' && val.trim()) {
      (opts as unknown as Record<string, unknown>)[key] = val.trim().slice(0, 80);
    }
  }

  // Friendly aliases for external callers / scripts
  if (typeof raw.preset === 'string' && raw.preset.trim()) opts.npcPreset = raw.preset.trim().slice(0, 60);
  if (typeof raw.species === 'string' && raw.species.trim()) opts.npcSpecies = raw.species.trim().slice(0, 60);
  if (typeof raw.faction === 'string' && raw.faction.trim()) {
    const f = raw.faction.trim().slice(0, 80);
    opts.npcFaction = f;
    opts.planetFaction = f;
    opts.shipFaction = f;
    opts.cantinaFaction = f;
    opts.downtimeFaction = f;
  }
  if (typeof raw.clan === 'string' && raw.clan.trim()) opts.mandoClan = raw.clan.trim().slice(0, 60);
  if (typeof raw.region === 'string' && raw.region.trim()) opts.planetRegion = raw.region.trim().slice(0, 60);
  if (typeof raw.biome === 'string' && raw.biome.trim()) opts.planetBiome = raw.biome.trim().slice(0, 60);

  if (raw.npcStyle === 'phb' || raw.npcStyle === 'scum') opts.npcStyle = raw.npcStyle;
  if (raw.npcTier === 'any' || raw.npcTier === 'low' || raw.npcTier === 'mid' || raw.npcTier === 'high') {
    opts.npcTier = raw.npcTier;
  }
  if (
    raw.lootCategory === 'any' ||
    raw.lootCategory === 'weapon' ||
    raw.lootCategory === 'armor' ||
    raw.lootCategory === 'cybernetic' ||
    raw.lootCategory === 'chassis'
  ) {
    opts.lootCategory = raw.lootCategory;
  }
  if (
    raw.lootRarity === 'any' ||
    raw.lootRarity === 'Standard' ||
    raw.lootRarity === 'Premium' ||
    raw.lootRarity === 'Prototype' ||
    raw.lootRarity === 'Advanced' ||
    raw.lootRarity === 'Legendary' ||
    raw.lootRarity === 'Artifact'
  ) {
    opts.lootRarity = raw.lootRarity;
  }
  if (raw.lootTier === 'tier1' || raw.lootTier === 'tier2' || raw.lootTier === 'tier3') {
    opts.lootTier = raw.lootTier;
  }
  if (raw.lootIncludeRelic !== undefined) {
    opts.lootIncludeRelic = parseBoolParam(raw.lootIncludeRelic);
  }
  if (raw.partySize !== undefined) opts.partySize = clampInt(raw.partySize, 4, 1, 10);
  if (raw.partyLevel !== undefined) opts.partyLevel = clampInt(raw.partyLevel, 3, 1, 20);
  if (raw.encounterMode === 'combat' || raw.encounterMode === 'space' || raw.encounterMode === 'travel') {
    opts.encounterMode = raw.encounterMode;
  }
  if (
    raw.encounterDifficulty === 'easy' ||
    raw.encounterDifficulty === 'medium' ||
    raw.encounterDifficulty === 'hard' ||
    raw.encounterDifficulty === 'deadly'
  ) {
    opts.encounterDifficulty = raw.encounterDifficulty;
  }
  if (
    raw.encounterShape === 'auto' ||
    raw.encounterShape === 'solo' ||
    raw.encounterShape === 'boss_minions' ||
    raw.encounterShape === 'squad' ||
    raw.encounterShape === 'horde' ||
    raw.encounterShape === 'skirmish'
  ) {
    opts.encounterShape = raw.encounterShape;
  }
  if (
    raw.encounterCreatureType === 'Any' ||
    raw.encounterCreatureType === 'Trooper / Garrison' ||
    raw.encounterCreatureType === 'Scum / Syndicate' ||
    raw.encounterCreatureType === 'Humanoid' ||
    raw.encounterCreatureType === 'Droid' ||
    raw.encounterCreatureType === 'Beast' ||
    raw.encounterCreatureType === 'Vehicle / Construct' ||
    raw.encounterCreatureType === 'Force User' ||
    raw.encounterCreatureType === 'Swarm'
  ) {
    opts.encounterCreatureType = raw.encounterCreatureType;
  }
  if (raw.powerTradition === 'any' || raw.powerTradition === 'Force' || raw.powerTradition === 'Tech') {
    opts.powerTradition = raw.powerTradition;
  }
  if (
    raw.powerAlignment === 'any' ||
    raw.powerAlignment === 'Light' ||
    raw.powerAlignment === 'Dark' ||
    raw.powerAlignment === 'Universal'
  ) {
    opts.powerAlignment = raw.powerAlignment;
  }
  if (
    raw.powerLevelBand === 'any' ||
    raw.powerLevelBand === '0' ||
    raw.powerLevelBand === 'low' ||
    raw.powerLevelBand === 'mid' ||
    raw.powerLevelBand === 'high'
  ) {
    opts.powerLevelBand = raw.powerLevelBand;
  }
  if (raw.downtimeRisk === 'low' || raw.downtimeRisk === 'mid' || raw.downtimeRisk === 'high') {
    opts.downtimeRisk = raw.downtimeRisk;
  }
  if (raw.mandoFocus === 'clan' || raw.mandoFocus === 'loadout' || raw.mandoFocus === 'squad') {
    opts.mandoFocus = raw.mandoFocus;
  }
  if (
    raw.relicAlignment === 'any' ||
    raw.relicAlignment === 'Dark Side' ||
    raw.relicAlignment === 'Light Side' ||
    raw.relicAlignment === 'Neutral / Ancient'
  ) {
    opts.relicAlignment = raw.relicAlignment;
  }
  if (
    raw.relicType === 'any' ||
    raw.relicType === 'Holocron' ||
    raw.relicType === 'Weapon / Hilt' ||
    raw.relicType === 'Armor / Mask' ||
    raw.relicType === 'Ritual Artifact'
  ) {
    opts.relicType = raw.relicType;
  }

  return opts;
}

function buildOpenApiSpec(baseUrl: string) {
  return {
    openapi: '3.1.0',
    info: {
      title: 'Holocron Foundry API',
      version: '1.0.0',
      description:
        'Self-hosted Star Wars 5E REST API returning JSON or Wiki.js-ready Markdown for galaxy lore worlds, campaign pins, saved Vault entries, SW5E reference data, and server-side generators.',
    },
    servers: [{ url: `${baseUrl}/api/v1` }],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer' },
        apiKeyHeader: { type: 'apiKey', in: 'header', name: 'X-API-Key' },
      },
    },
    paths: {
      '/health': {
        get: {
          summary: 'API status & dataset counts (unauthenticated)',
          responses: { '200': { description: 'Healthy status JSON' } },
        },
      },
      '/worlds': {
        get: {
          summary: 'Search & filter galaxy lore worlds',
          parameters: [
            { name: 'q', in: 'query', schema: { type: 'string' } },
            { name: 'region', in: 'query', schema: { type: 'string' } },
            { name: 'grid', in: 'query', schema: { type: 'string' } },
            { name: 'continuity', in: 'query', schema: { type: 'string', enum: ['all', 'canon', 'legends', 'swtor'] } },
            { name: 'era', in: 'query', schema: { type: 'string' } },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 50 } },
            { name: 'format', in: 'query', schema: { type: 'string', enum: ['json', 'markdown'] } },
          ],
          responses: { '200': { description: 'Matching lore worlds' } },
        },
      },
      '/worlds/{slug}': {
        get: {
          summary: 'Fetch a single lore world by name or slug',
          parameters: [
            { name: 'slug', in: 'path', required: true, schema: { type: 'string' } },
            { name: 'includeNeighbors', in: 'query', schema: { type: 'boolean', default: false } },
            { name: 'neighbors', in: 'query', schema: { type: 'integer', default: 7 } },
            { name: 'format', in: 'query', schema: { type: 'string', enum: ['json', 'markdown'] } },
          ],
          responses: { '200': { description: 'Lore world details' }, '404': { description: 'World not found' } },
        },
      },
      '/pins': {
        get: {
          summary: 'List custom galaxy map pins',
          parameters: [
            { name: 'q', in: 'query', schema: { type: 'string' } },
            { name: 'grid', in: 'query', schema: { type: 'string' } },
            { name: 'markerStyle', in: 'query', schema: { type: 'string', enum: ['base', 'stronghold', 'anomaly', 'target'] } },
            { name: 'format', in: 'query', schema: { type: 'string', enum: ['json', 'markdown'] } },
          ],
          responses: { '200': { description: 'Custom campaign pins' } },
        },
        post: {
          summary: 'Create a custom galaxy map pin',
          responses: { '201': { description: 'Pin created' }, '400': { description: 'Invalid input' } },
        },
      },
      '/pins/{id}': {
        patch: { summary: 'Update a custom galaxy map pin', responses: { '200': { description: 'Updated pin' } } },
        delete: { summary: 'Delete a custom galaxy map pin', responses: { '204': { description: 'Deleted' } } },
      },
      '/vault': {
        get: {
          summary: 'List & search saved Vault entries',
          parameters: [
            { name: 'category', in: 'query', schema: { type: 'string' } },
            { name: 'pinned', in: 'query', schema: { type: 'boolean' } },
            { name: 'q', in: 'query', schema: { type: 'string' } },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 50 } },
            { name: 'format', in: 'query', schema: { type: 'string', enum: ['json', 'markdown'] } },
          ],
          responses: { '200': { description: 'Saved Vault entries' } },
        },
        post: { summary: 'Save a new entry to the Vault', responses: { '201': { description: 'Saved entry' } } },
      },
      '/vault/{id}': {
        get: {
          summary: 'Fetch a single saved Vault entry',
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
            { name: 'format', in: 'query', schema: { type: 'string', enum: ['json', 'markdown'] } },
          ],
          responses: { '200': { description: 'Vault entry' }, '404': { description: 'Not found' } },
        },
        patch: { summary: 'Update title, notes, or pinned state on a Vault entry', responses: { '200': { description: 'Updated' } } },
        delete: { summary: 'Delete a Vault entry', responses: { '204': { description: 'Deleted' } } },
      },
      '/reference': {
        get: {
          summary: 'Search the SW5E reference compendium',
          parameters: [
            { name: 'q', in: 'query', schema: { type: 'string' } },
            { name: 'category', in: 'query', schema: { type: 'string' } },
            { name: 'sourceBook', in: 'query', schema: { type: 'string' } },
            { name: 'rarity', in: 'query', schema: { type: 'string' } },
            { name: 'alignment', in: 'query', schema: { type: 'string' } },
            { name: 'powerLevel', in: 'query', schema: { type: 'integer' } },
            { name: 'damageType', in: 'query', schema: { type: 'string' } },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 50 } },
            { name: 'format', in: 'query', schema: { type: 'string', enum: ['json', 'markdown'] } },
          ],
          responses: { '200': { description: 'Matching reference entries' } },
        },
      },
      '/reference/{id}': {
        get: {
          summary: 'Fetch a single SW5E reference entry by ID or slug',
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
            { name: 'format', in: 'query', schema: { type: 'string', enum: ['json', 'markdown'] } },
          ],
          responses: { '200': { description: 'Reference entry' }, '404': { description: 'Not found' } },
        },
      },
      '/generators': {
        get: {
          summary: 'List all 10 generator categories and filter options',
          responses: { '200': { description: 'Generator capabilities' } },
        },
      },
      '/generate/{category}': {
        get: {
          summary: 'Run a server-side generator using query parameters',
          parameters: [
            { name: 'category', in: 'path', required: true, schema: { type: 'string', enum: ALL_CATEGORIES } },
            { name: 'save', in: 'query', schema: { type: 'boolean', default: false } },
            { name: 'format', in: 'query', schema: { type: 'string', enum: ['json', 'markdown'] } },
          ],
          responses: { '200': { description: 'Generated sheet (JSON or Markdown)' } },
        },
        post: {
          summary: 'Run a server-side generator using a JSON options body',
          parameters: [
            { name: 'category', in: 'path', required: true, schema: { type: 'string', enum: ALL_CATEGORIES } },
            { name: 'save', in: 'query', schema: { type: 'boolean', default: false } },
            { name: 'format', in: 'query', schema: { type: 'string', enum: ['json', 'markdown'] } },
          ],
          responses: { '200': { description: 'Generated sheet (JSON or Markdown)' } },
        },
      },
    },
  };
}

export function createApiV1Router<TVault extends VaultStoreSlice>(deps: ApiV1Deps<TVault>): Router {
  const router = express.Router();

  // Read optional configuration dynamically from server environment (never exposed to client)
  const getApiKey = () => (process.env.HOLOCRON_API_KEY ?? '').trim();
  const getAllowedOrigins = () =>
    (process.env.CORS_ORIGINS ?? '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

  // Scoped CORS for /api/v1/* (never emits wildcard '*' when API key auth is enabled)
  router.use((req: Request, res: Response, next: NextFunction) => {
    const allowed = getAllowedOrigins();
    const authEnabled = getApiKey().length > 0;
    const reqOrigin = typeof req.headers.origin === 'string' ? req.headers.origin : '';

    if (allowed.length > 0 && reqOrigin) {
      if (allowed.includes(reqOrigin)) {
        res.setHeader('Access-Control-Allow-Origin', reqOrigin);
        res.setHeader('Vary', 'Origin');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type, X-API-Key, Accept');
      } else if (!authEnabled && allowed.includes('*')) {
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type, X-API-Key, Accept');
      }
    }

    res.setHeader('X-Content-Type-Options', 'nosniff');

    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  // Unauthenticated health probe
  router.get('/health', async (_req: Request, res: Response) => {
    try {
      const data = await deps.ensureDataFile();
      res.json({
        status: 'ok',
        version: 'v1',
        authEnabled: getApiKey().length > 0,
        corsConfigured: getAllowedOrigins().length > 0,
        counts: {
          loreWorlds: LORE_WORLDS.length,
          referenceEntries: REFERENCE_ENTRIES.length,
          vaultEntries: data.entries.length,
          mapPins: data.mapPins.length,
          generators: ALL_CATEGORIES.length,
        },
        uptimeSeconds: Math.floor(process.uptime()),
      });
    } catch {
      res.status(500).json({ status: 'error', code: 'storage_error' });
    }
  });

  // Optional API Key gate for all remaining /api/v1/* endpoints
  router.use((req: Request, res: Response, next: NextFunction) => {
    const expectedKey = getApiKey();
    if (!expectedKey) {
      next();
      return;
    }
    // Allow OpenAPI spec discovery openly when desired? Keep protected when key is set for strict security.
    const authHeader = typeof req.headers.authorization === 'string' ? req.headers.authorization.trim() : '';
    const bearer = authHeader.toLowerCase().startsWith('bearer ') ? authHeader.slice(7).trim() : '';
    const xApiKey = typeof req.headers['x-api-key'] === 'string' ? req.headers['x-api-key'].trim() : '';
    const provided = bearer || xApiKey;

    if (!provided || !constantTimeKeyMatch(provided, expectedKey)) {
      sendError(
        req,
        res,
        401,
        'unauthorized',
        'Valid API key required via Authorization: Bearer <key> or X-API-Key header.'
      );
      return;
    }
    next();
  });

  // OpenAPI 3.1.0 discovery spec
  router.get('/openapi.json', (req: Request, res: Response) => {
    const proto = req.headers['x-forwarded-proto'] === 'https' ? 'https' : req.protocol || 'http';
    const host = req.get('host') || 'localhost:3000';
    res.json(buildOpenApiSpec(`${proto}://${host}`));
  });

  // --- 1. Galaxy Lore Worlds ---
  router.get('/worlds', (req: Request, res: Response) => {
    const q = deps.sanitizeString(req.query.q, 100).toLowerCase();
    const region = deps.sanitizeString(req.query.region, 80).toLowerCase();
    const grid = deps.sanitizeString(req.query.grid, 10).toUpperCase();
    const era = deps.sanitizeString(req.query.era, 80).toLowerCase();
    const rawCont = deps.sanitizeString(req.query.continuity, 20).toLowerCase();
    const continuity: ContinuityFilter =
      rawCont === 'canon' || rawCont === 'legends' || rawCont === 'swtor' ? rawCont : 'all';
    const limit = clampInt(req.query.limit, 50, 1, 300);

    const matched = LORE_WORLDS.filter((w) => {
      if (!matchesContinuityFilter(w, continuity)) return false;
      if (grid && w.grid.toUpperCase() !== grid) return false;
      if (region && !w.region.toLowerCase().includes(region)) return false;
      if (era && !w.eraTag.toLowerCase().includes(era)) return false;
      if (q) {
        const hay = `${w.name} ${w.grid} ${w.region} ${w.biome} ${w.eraTag} ${w.route ?? ''} ${w.summary} ${w.hook}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sliced = matched.slice(0, limit);
    if (wantsMarkdown(req)) {
      sendMarkdown(res, formatWorldListMarkdown(sliced, matched.length));
      return;
    }
    res.json({
      total: matched.length,
      count: sliced.length,
      worlds: sliced.map((w) => ({ ...w, slug: slugify(w.name) })),
    });
  });

  router.get('/worlds/:slug', (req: Request, res: Response) => {
    const rawSlug = deps.sanitizeString(req.params.slug, 120);
    const decodedSlug = decodeURIComponent(rawSlug);
    const normalizedQuery = normalizeWorldName(decodedSlug);
    const dashedQuery = slugify(decodedSlug);

    const world =
      findLoreWorldByNameAndGrid(decodedSlug) ??
      LORE_WORLDS.find((w) => slugify(w.name) === dashedQuery || normalizeWorldName(w.name) === normalizedQuery);

    if (!world) {
      sendError(req, res, 404, 'world_not_found', `Lore world "${decodedSlug}" was not found.`);
      return;
    }

    const includeNeighbors = parseBoolParam(req.query.includeNeighbors);
    const neighborLimit = clampInt(req.query.neighbors, 7, 1, 20);
    const rawCont = deps.sanitizeString(req.query.continuity, 20).toLowerCase();
    const continuity: ContinuityFilter =
      rawCont === 'canon' || rawCont === 'legends' || rawCont === 'swtor' ? rawCont : 'all';

    const neighbors = includeNeighbors
      ? findNearbyCanonWorlds(world.grid, neighborLimit + 3, continuity)
          .filter((n) => normalizeWorldName(n.name) !== normalizeWorldName(world.name))
          .slice(0, neighborLimit)
      : undefined;

    if (wantsMarkdown(req)) {
      sendMarkdown(res, formatWorldMarkdown(world, neighbors));
      return;
    }
    res.json({
      ...world,
      slug: slugify(world.name),
      ...(neighbors ? { neighbors } : {}),
    });
  });

  // --- 2. Custom Campaign Map Pins ---
  router.get('/pins', async (req: Request, res: Response) => {
    try {
      const data = await deps.ensureDataFile();
      const q = deps.sanitizeString(req.query.q, 100).toLowerCase();
      const grid = deps.sanitizeString(req.query.grid, 10).toUpperCase();
      const markerStyle = deps.sanitizeString(req.query.markerStyle, 24) as MapPinStyle;

      const filtered = data.mapPins.filter((p) => {
        if (grid && p.grid.toUpperCase() !== grid) return false;
        if (markerStyle && deps.validPinStyles.has(markerStyle) && p.markerStyle !== markerStyle) return false;
        if (q) {
          const hay = `${p.name} ${p.grid} ${p.region} ${p.faction} ${p.biome} ${p.note}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      if (wantsMarkdown(req)) {
        sendMarkdown(res, formatPinListMarkdown(filtered));
        return;
      }
      res.json({ count: filtered.length, pins: filtered });
    } catch {
      sendError(req, res, 500, 'storage_error', 'Unable to load map pins.');
    }
  });

  router.post('/pins', async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const name = deps.sanitizeString(body.name, 120);
    const grid = deps.sanitizeString(body.grid, 8).toUpperCase();
    if (!name || !/^[A-Z]-\d{1,2}$/.test(grid)) {
      sendError(req, res, 400, 'invalid_pin', 'Pin name and valid grid square (e.g. O-7) are required.');
      return;
    }
    const rawStyle = deps.sanitizeString(body.markerStyle, 24) as MapPinStyle;
    const pin: MapPin = {
      id: crypto.randomUUID(),
      name,
      grid,
      region: deps.sanitizeString(body.region, 80) || 'Outer Rim Territories',
      faction: deps.sanitizeString(body.faction, 80) || 'Independent',
      biome: deps.sanitizeString(body.biome, 80) || 'Frontier Outpost',
      note: deps.sanitizeString(body.note, 800),
      markerStyle: deps.validPinStyles.has(rawStyle) ? rawStyle : 'base',
      createdAt: new Date().toISOString(),
    };
    try {
      await deps.enqueueWrite((current) => ({
        ...current,
        mapPins: [pin, ...current.mapPins].slice(0, 250),
      }));
      if (wantsMarkdown(req)) {
        sendMarkdown(res, formatPinMarkdown(pin), 201);
        return;
      }
      res.status(201).json(pin);
    } catch {
      sendError(req, res, 500, 'storage_error', 'Failed to save map pin.');
    }
  });

  router.patch('/pins/:id', async (req: Request, res: Response) => {
    const id = deps.sanitizeString(req.params.id, 100);
    const body = (req.body ?? {}) as Record<string, unknown>;
    try {
      let updated: MapPin | null = null;
      await deps.enqueueWrite((current) => {
        const idx = current.mapPins.findIndex((p) => p.id === id);
        if (idx === -1) return current;
        const prev = current.mapPins[idx];
        const rawStyle = deps.sanitizeString(body.markerStyle, 24) as MapPinStyle;
        const nextPin: MapPin = {
          ...prev,
          name: body.name !== undefined ? deps.sanitizeString(body.name, 120) || prev.name : prev.name,
          faction: body.faction !== undefined ? deps.sanitizeString(body.faction, 80) || prev.faction : prev.faction,
          biome: body.biome !== undefined ? deps.sanitizeString(body.biome, 80) || prev.biome : prev.biome,
          note: body.note !== undefined ? deps.sanitizeString(body.note, 800) : prev.note,
          markerStyle:
            body.markerStyle !== undefined && deps.validPinStyles.has(rawStyle)
              ? rawStyle
              : prev.markerStyle,
        };
        updated = nextPin;
        const mapPins = [...current.mapPins];
        mapPins[idx] = nextPin;
        return { ...current, mapPins };
      });
      if (!updated) {
        sendError(req, res, 404, 'pin_not_found', 'Pin not found.');
        return;
      }
      if (wantsMarkdown(req)) {
        sendMarkdown(res, formatPinMarkdown(updated));
        return;
      }
      res.json(updated);
    } catch {
      sendError(req, res, 500, 'storage_error', 'Failed to update map pin.');
    }
  });

  router.delete('/pins/:id', async (req: Request, res: Response) => {
    const id = deps.sanitizeString(req.params.id, 100);
    try {
      let removed = false;
      await deps.enqueueWrite((current) => {
        const nextPins = current.mapPins.filter((p) => p.id !== id);
        removed = nextPins.length !== current.mapPins.length;
        return { ...current, mapPins: nextPins };
      });
      if (!removed) {
        sendError(req, res, 404, 'pin_not_found', 'Pin not found.');
        return;
      }
      res.status(204).end();
    } catch {
      sendError(req, res, 500, 'storage_error', 'Failed to delete map pin.');
    }
  });

  // --- 3. Saved Vault Entries ---
  router.get('/vault', async (req: Request, res: Response) => {
    try {
      const data = await deps.ensureDataFile();
      const q = deps.sanitizeString(req.query.q, 100).toLowerCase();
      const category = deps.sanitizeString(req.query.category, 32) as GeneratorCategory;
      const pinnedParam = typeof req.query.pinned === 'string' ? req.query.pinned.toLowerCase() : '';
      const limit = clampInt(req.query.limit, 50, 1, 500);

      const matched = data.entries.filter((e) => {
        if (category && deps.validCategories.has(category) && e.category !== category) return false;
        if (pinnedParam === 'true' && !e.pinned) return false;
        if (pinnedParam === 'false' && e.pinned) return false;
        if (q) {
          const hay = `${e.title} ${e.subtitle} ${e.summary} ${e.notes} ${e.meta.join(' ')}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      const sliced = matched.slice(0, limit);
      if (wantsMarkdown(req)) {
        sendMarkdown(res, formatEntryListMarkdown(sliced, matched.length));
        return;
      }
      res.json({ total: matched.length, count: sliced.length, entries: sliced });
    } catch {
      sendError(req, res, 500, 'storage_error', 'Unable to read campaign vault.');
    }
  });

  router.get('/vault/:id', async (req: Request, res: Response) => {
    try {
      const id = deps.sanitizeString(req.params.id, 100);
      const data = await deps.ensureDataFile();
      const entry = data.entries.find((e) => e.id === id);
      if (!entry) {
        sendError(req, res, 404, 'entry_not_found', 'Vault entry not found.');
        return;
      }
      if (wantsMarkdown(req)) {
        sendMarkdown(res, formatEntryMarkdown(entry));
        return;
      }
      res.json(entry);
    } catch {
      sendError(req, res, 500, 'storage_error', 'Unable to read Vault entry.');
    }
  });

  router.post('/vault', async (req: Request, res: Response) => {
    const clean = deps.sanitizeEntryInput((req.body ?? {}) as Record<string, unknown>);
    if (!clean) {
      sendError(req, res, 400, 'invalid_entry', 'Valid category and title are required.');
      return;
    }
    const entry: SavedEntry = {
      ...clean,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    try {
      await deps.enqueueWrite((current) => ({
        ...current,
        entries: [entry, ...current.entries].slice(0, 500),
      }));
      if (wantsMarkdown(req)) {
        sendMarkdown(res, formatEntryMarkdown(entry), 201);
        return;
      }
      res.status(201).json(entry);
    } catch {
      sendError(req, res, 500, 'storage_error', 'Failed to save entry.');
    }
  });

  router.patch('/vault/:id', async (req: Request, res: Response) => {
    const id = deps.sanitizeString(req.params.id, 100);
    const body = (req.body ?? {}) as Record<string, unknown>;
    try {
      let updated: SavedEntry | null = null;
      await deps.enqueueWrite((current) => {
        const idx = current.entries.findIndex((item) => item.id === id);
        if (idx === -1) return current;
        const existing = current.entries[idx];
        const nextEntry: SavedEntry = {
          ...existing,
          title: body.title !== undefined ? deps.sanitizeString(body.title, 160) || existing.title : existing.title,
          notes: body.notes !== undefined ? deps.sanitizeString(body.notes, 2000) : existing.notes,
          pinned: body.pinned !== undefined ? Boolean(body.pinned) : existing.pinned,
        };
        updated = nextEntry;
        const entries = [...current.entries];
        entries[idx] = nextEntry;
        return { ...current, entries };
      });
      if (!updated) {
        sendError(req, res, 404, 'entry_not_found', 'Vault entry not found.');
        return;
      }
      if (wantsMarkdown(req)) {
        sendMarkdown(res, formatEntryMarkdown(updated));
        return;
      }
      res.json(updated);
    } catch {
      sendError(req, res, 500, 'storage_error', 'Failed to update entry.');
    }
  });

  router.delete('/vault/:id', async (req: Request, res: Response) => {
    const id = deps.sanitizeString(req.params.id, 100);
    try {
      let removed = false;
      await deps.enqueueWrite((current) => {
        const filtered = current.entries.filter((item) => item.id !== id);
        removed = filtered.length !== current.entries.length;
        return { ...current, entries: filtered };
      });
      if (!removed) {
        sendError(req, res, 404, 'entry_not_found', 'Vault entry not found.');
        return;
      }
      res.status(204).end();
    } catch {
      sendError(req, res, 500, 'storage_error', 'Failed to delete entry.');
    }
  });

  // --- 4. SW5E Reference Compendium ---
  router.get('/reference', (req: Request, res: Response) => {
    const q = deps.sanitizeString(req.query.q, 100).toLowerCase();
    const category = deps.sanitizeString(req.query.category, 32).toLowerCase();
    const sourceBook = deps.sanitizeString(req.query.sourceBook, 64).toLowerCase();
    const rarity = deps.sanitizeString(req.query.rarity, 32).toLowerCase();
    const alignment = deps.sanitizeString(req.query.alignment, 32).toLowerCase();
    const damageType = deps.sanitizeString(req.query.damageType, 32).toLowerCase();
    const powerLevelRaw = req.query.powerLevel;
    const hasPowerLevel = powerLevelRaw !== undefined && powerLevelRaw !== '';
    const powerLevel = hasPowerLevel ? clampInt(powerLevelRaw, 0, 0, 9) : null;
    const limit = clampInt(req.query.limit, 50, 1, 500);
    const offset = clampInt(req.query.offset, 0, 0, 10000);

    const matched = REFERENCE_ENTRIES.filter((entry) => {
      if (category && category !== 'all' && entry.category !== category) return false;
      if (sourceBook && !entry.sourceBook.toLowerCase().includes(sourceBook)) return false;
      if (rarity && (entry.rarity ?? '').toLowerCase() !== rarity) return false;
      if (alignment && (entry.alignment ?? '').toLowerCase() !== alignment) return false;
      if (damageType && !(entry.damageType ?? '').toLowerCase().includes(damageType)) return false;
      if (powerLevel !== null && entry.powerLevel !== powerLevel) return false;
      if (q && !entry.searchText.includes(q) && !entry.title.toLowerCase().includes(q)) return false;
      return true;
    });

    const sliced = matched.slice(offset, offset + limit);
    if (wantsMarkdown(req)) {
      sendMarkdown(res, formatReferenceListMarkdown(sliced, matched.length));
      return;
    }
    res.json({
      total: matched.length,
      count: sliced.length,
      offset,
      entries: sliced.map(({ searchText: _omit, ...rest }) => rest),
    });
  });

  router.get('/reference/:id', (req: Request, res: Response) => {
    const rawId = deps.sanitizeString(req.params.id, 120);
    const decoded = decodeURIComponent(rawId);
    const normalized = normalizeWorldName(decoded);

    const entry = REFERENCE_ENTRIES.find(
      (e) => e.id === decoded || slugify(e.title) === slugify(decoded) || normalizeWorldName(e.title) === normalized
    );

    if (!entry) {
      sendError(req, res, 404, 'reference_not_found', `Reference entry "${decoded}" was not found.`);
      return;
    }
    if (wantsMarkdown(req)) {
      sendMarkdown(res, entry.markdown);
      return;
    }
    const { searchText: _omit, ...cleanEntry } = entry;
    res.json(cleanEntry);
  });

  // --- 5. Server-Side On-Demand Generators ---
  router.get('/generators', (_req: Request, res: Response) => {
    res.json({
      categories: ALL_CATEGORIES,
      presets: NPC_PRESETS.map((p) => ({ id: p.id, label: p.label })),
      factions: UNIFIED_FACTIONS,
      mandalorianClans: MANDO_CLAN_NAMES,
      mandalorianHomeworlds: MANDO_HOMEWORLDS,
      regions: GALACTIC_REGIONS,
      biomes: PLANET_BIOMES.map((b) => b.name),
      formats: ['json', 'markdown'],
    });
  });

  const handleGenerate = async (req: Request, res: Response) => {
    const rawCat = deps.sanitizeString(req.params.category, 32).toLowerCase() as GeneratorCategory;
    if (!deps.validCategories.has(rawCat)) {
      sendError(
        req,
        res,
        400,
        'invalid_category',
        `Unknown generator category "${rawCat}". Valid options: ${ALL_CATEGORIES.join(', ')}.`
      );
      return;
    }

    const bodyInput = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const mergedInput: Record<string, unknown> = { ...req.query, ...bodyInput };
    const opts = coerceGeneratorOptions(mergedInput);
    const shouldSave = parseBoolParam(mergedInput.save);

    let payload: GeneratedPayload;
    if (rawCat === 'planet') {
      const requestedName = deps.sanitizeString(mergedInput.planetName ?? mergedInput.name, 120);
      const requestedGrid = deps.sanitizeString(mergedInput.grid, 10).toUpperCase();
      if (requestedName) {
        const matchedLore = findLoreWorldByNameAndGrid(requestedName, requestedGrid || undefined);
        payload = generatePlanet(opts, {
          name: matchedLore?.name ?? requestedName,
          grid: requestedGrid || matchedLore?.grid,
          region: opts.planetRegion !== 'Any' ? opts.planetRegion : matchedLore?.region,
          biome: opts.planetBiome !== 'Any' ? opts.planetBiome : matchedLore?.biome,
          faction: opts.planetFaction !== 'Any' ? opts.planetFaction : undefined,
          security: opts.planetSecurity !== 'Any' ? opts.planetSecurity : undefined,
          isLore: Boolean(matchedLore),
          summary: matchedLore?.summary,
          hook: matchedLore?.hook,
          route: matchedLore?.route,
          eraTag: matchedLore?.eraTag,
          continuity: matchedLore?.continuity,
        });
      } else {
        payload = generatePlanet(opts);
      }
    } else {
      payload = generateByCategory(rawCat, opts);
    }

    let savedEntry: SavedEntry | undefined;
    if (shouldSave) {
      const clean = deps.sanitizeEntryInput({ ...payload, notes: '', pinned: false });
      if (clean) {
        savedEntry = {
          ...clean,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
        };
        try {
          await deps.enqueueWrite((current) => ({
            ...current,
            entries: [savedEntry!, ...current.entries].slice(0, 500),
          }));
        } catch {
          sendError(req, res, 500, 'storage_error', 'Generated item could not be saved to Vault.');
          return;
        }
      }
    }

    if (wantsMarkdown(req)) {
      const md = savedEntry
        ? `${payload.markdown}\n\n*Saved to Vault as \`${savedEntry.id}\`.*`
        : payload.markdown;
      sendMarkdown(res, md);
      return;
    }

    res.json({
      ...payload,
      ...(savedEntry ? { savedEntryId: savedEntry.id, saved: true } : {}),
    });
  };

  router.get('/generate/:category', handleGenerate);
  router.post('/generate/:category', handleGenerate);

  return router;
}
