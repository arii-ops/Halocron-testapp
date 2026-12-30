import express, { type Request, type Response } from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import type {
  DiceRollRecord,
  FactionStanding,
  GeneratorCategory,
  MapPin,
  MapPinStyle,
  SavedEntry,
  SessionLogEntry,
} from './src/types.ts';
import { createApiV1Router } from './server/apiV1.ts';

interface VaultData {
  entries: SavedEntry[];
  diceHistory: DiceRollRecord[];
  mapPins: MapPin[];
  factionReps: FactionStanding[];
  sessions: SessionLogEntry[];
}

const VALID_CATEGORIES = new Set<GeneratorCategory>([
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
]);

const VALID_PIN_STYLES = new Set<MapPinStyle>(['base', 'stronghold', 'anomaly', 'target']);

const SEED_FACTIONS: FactionStanding[] = [
  { id: 'fac-mandalorian', name: 'Mandalorian Enclave', score: 1, note: 'Respectful contact near Mandalore and Concordia.', updatedAt: '2026-01-10T00:00:00.000Z' },
  { id: 'fac-clan-ordo', name: 'Clan Ordo', score: 0, note: 'Traditionalists holding Ordo (O-7) and Dxun war-camps.', updatedAt: '2026-01-10T00:00:00.000Z' },
  { id: 'fac-death-watch', name: 'Death Watch / Clan Vizsla (Maul)', score: -1, note: 'Militant splinter & Shadow Collective presence across Concordia and Sundari.', updatedAt: '2026-01-10T00:00:00.000Z' },
  { id: 'fac-republic', name: 'Galactic Republic', score: 0, note: 'Standard neutral registry and clearance.', updatedAt: '2026-01-10T00:00:00.000Z' },
  { id: 'fac-empire', name: 'Galactic Empire', score: -1, note: 'Routine customs inspections at patrolled docks.', updatedAt: '2026-01-10T00:00:00.000Z' },
  { id: 'fac-sith', name: 'Sith Order / Remnant', score: -2, note: 'Wary of uninvited ships near Esstran tombs.', updatedAt: '2026-01-10T00:00:00.000Z' },
  { id: 'fac-rebel', name: 'Rebel Alliance', score: 1, note: 'Open to off-book courier and supply jobs.', updatedAt: '2026-01-10T00:00:00.000Z' },
  { id: 'fac-hutt', name: 'Hutt Cartel', score: 0, note: 'Credits talk loudly across Nal Hutta and Nar Shaddaa.', updatedAt: '2026-01-10T00:00:00.000Z' },
  { id: 'fac-bhg', name: 'Bounty Hunters Guild', score: 0, note: 'Active pucks available at regional spaceports.', updatedAt: '2026-01-10T00:00:00.000Z' },
  { id: 'fac-crimson', name: 'Crimson Dawn Syndicate', score: 0, note: 'Quiet brokers operating under shell charters.', updatedAt: '2026-01-10T00:00:00.000Z' },
  { id: 'fac-jedi', name: 'Jedi Order / Survivor', score: 0, note: 'Discreet sympathies with hidden enclaves.', updatedAt: '2026-01-10T00:00:00.000Z' },
  { id: 'fac-csa', name: 'Corporate Sector Authority', score: 0, note: 'Tariff compliance required in CSA space.', updatedAt: '2026-01-10T00:00:00.000Z' },
];

const PORT = Number.parseInt(process.env.PORT || '3000', 10);
const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.resolve(process.cwd(), 'data');
const VAULT_FILE = path.join(DATA_DIR, 'vault.json');

const SEED_ENTRIES: SavedEntry[] = [
  {
    id: 'seed-npc-kess',
    category: 'npc',
    title: 'Kess Varan',
    subtitle: 'Bothan Operative · Hutt Cartel Broker',
    summary: 'Sharp-eyed information courier operating out of Dock 9 who trades forged transponders for off-the-books salvage favors.',
    meta: ['Medium humanoid', 'CR 2 (450 XP)', 'Neutral'],
    stats: [
      { label: 'AC', value: '14' },
      { label: 'HP', value: '38' },
      { label: 'Speed', value: '30 ft.' },
      { label: 'Passive Perc.', value: '15' },
    ],
    abilities: { str: 10, dex: 16, con: 12, int: 14, wis: 15, cha: 16 },
    sections: [
      {
        heading: 'Appearance & Voice',
        body: 'Wears a salt-stained spacer vest over muted slate fatigues, tapping a brass chronometer whenever someone lies. Speaks in clipped, calm trade slang.',
      },
      {
        heading: 'Secret Leverage',
        body: 'Holding an encrypted manifest proving the sector magistrate sold surplus ion cannons to a swoop gang.',
      },
      {
        heading: 'Gear & Inventory',
        items: [
          'Hold-out blaster (+5 to hit, 1d4+3 energy)',
          'Vibrodagger (+5 to hit, 1d4+3 kinetic)',
          'Encoded holopad, 2x blank transponder chips, 180 cr',
        ],
      },
    ],
    markdown: `### Kess Varan\n*Bothan Operative · Hutt Cartel Broker*\n\n- **AC** 14 | **HP** 38 | **Speed** 30 ft. | **CR** 2 (450 XP)\n- **Abilities:** STR 10, DEX 16, CON 12, INT 14, WIS 15, CHA 16\n- **Secret:** Holding an encrypted manifest proving the sector magistrate sold surplus ion cannons to a swoop gang.`,
    notes: 'Good recurring contact for smuggling runs in the Outer Rim.',
    pinned: true,
    createdAt: '2026-01-10T04:12:00.000Z',
  },
  {
    id: 'seed-ship-kestrel',
    category: 'starship',
    title: 'Rust Kestrel',
    subtitle: 'Medium Freighter · Corellian Engineering Corp',
    summary: 'An aging light freighter with oversized maneuvering thrusters, a patched dorsal turret, and a suspiciously shielded cargo deck.',
    meta: ['Medium Ship', 'Tier 1', 'Hyperdrive Class 1.5'],
    stats: [
      { label: 'AC', value: '13' },
      { label: 'Hull', value: '76' },
      { label: 'Shields', value: '42' },
      { label: 'Flying Speed', value: '300 ft.' },
    ],
    sections: [
      {
        heading: 'Hardpoints & Crew',
        items: [
          'Dorsal Twin Laser Cannon (1d8+3 energy, Range 1,500 ft.)',
          'Forward Concussion Tube (4 torpedoes remaining)',
          'Crew: 1–2 minimum, 4 passengers, 60 tons cargo',
        ],
      },
      {
        heading: 'Mechanical Quirk',
        body: 'The starboard stabilizer hums audibly at idle; hitting the coolant bypass panel gives advantage on the first piloting check during takeoff.',
      },
    ],
    markdown: `### Rust Kestrel\n*Medium Freighter · Corellian Engineering Corp*\n\n- **AC** 13 | **Hull** 76 | **Shields** 42 | **Hyperdrive** Class 1.5\n- **Quirk:** Starboard stabilizer hums at idle; coolant bypass grants advantage on first takeoff piloting check.`,
    notes: 'Available for salvage purchase at Port Orinda for 24,000 cr.',
    pinned: false,
    createdAt: '2026-01-12T18:30:00.000Z',
  },
];

let writeQueue: Promise<void> = Promise.resolve();

async function ensureDataFile(): Promise<VaultData> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(VAULT_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<VaultData>;
    return {
      entries: Array.isArray(parsed.entries) ? parsed.entries : [],
      diceHistory: Array.isArray(parsed.diceHistory) ? parsed.diceHistory : [],
      mapPins: Array.isArray(parsed.mapPins) ? parsed.mapPins : [],
      factionReps:
        Array.isArray(parsed.factionReps) && parsed.factionReps.length > 0
          ? parsed.factionReps
          : SEED_FACTIONS,
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
    };
  } catch {
    const initial: VaultData = {
      entries: SEED_ENTRIES,
      diceHistory: [],
      mapPins: [],
      factionReps: SEED_FACTIONS,
      sessions: [],
    };
    await saveDataAtomic(initial);
    return initial;
  }
}

async function saveDataAtomic(data: VaultData): Promise<void> {
  const tempPath = `${VAULT_FILE}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  const payload = JSON.stringify(data, null, 2);
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(tempPath, payload, 'utf8');
  await fs.rename(tempPath, VAULT_FILE);
}

function enqueueWrite(updater: (current: VaultData) => VaultData | Promise<VaultData>): Promise<VaultData> {
  return new Promise((resolve, reject) => {
    writeQueue = writeQueue
      .catch(() => undefined)
      .then(async () => {
        try {
          const current = await ensureDataFile();
          const next = await updater(current);
          await saveDataAtomic(next);
          resolve(next);
        } catch (err) {
          reject(err);
        }
      });
  });
}

function sanitizeString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function sanitizeStringArray(value: unknown, maxItems: number, maxLen: number): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((v): v is string => typeof v === 'string')
    .map((v) => v.trim().slice(0, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

function sanitizeEntryInput(body: Record<string, unknown>): Omit<SavedEntry, 'id' | 'createdAt'> | null {
  const category = body.category as GeneratorCategory;
  if (!VALID_CATEGORIES.has(category)) return null;

  const title = sanitizeString(body.title, 160);
  if (!title) return null;

  const stats = Array.isArray(body.stats)
    ? body.stats
        .slice(0, 12)
        .map((s) => {
          const row = s as Record<string, unknown>;
          return {
            label: sanitizeString(row?.label, 48),
            value: sanitizeString(row?.value, 64),
          };
        })
        .filter((s) => s.label && s.value)
    : [];

  const sections = Array.isArray(body.sections)
    ? body.sections
        .slice(0, 12)
        .map((sec) => {
          const row = sec as Record<string, unknown>;
          const heading = sanitizeString(row?.heading, 120);
          if (!heading) return null;
          const out: SavedEntry['sections'][number] = { heading };
          if (typeof row?.body === 'string' && row.body.trim()) {
            out.body = row.body.trim().slice(0, 2000);
          }
          if (Array.isArray(row?.items)) {
            out.items = sanitizeStringArray(row.items, 20, 400);
          }
          if (Array.isArray(row?.table)) {
            out.table = row.table
              .slice(0, 16)
              .map((t) => {
                const tr = t as Record<string, unknown>;
                return {
                  label: sanitizeString(tr?.label, 64),
                  value: sanitizeString(tr?.value, 240),
                };
              })
              .filter((t) => t.label && t.value);
          }
          return out;
        })
        .filter((s): s is SavedEntry['sections'][number] => s !== null)
    : [];

  let abilities: SavedEntry['abilities'];
  if (body.abilities && typeof body.abilities === 'object') {
    const ab = body.abilities as Record<string, unknown>;
    const clamp = (v: unknown) => Math.max(1, Math.min(30, Math.round(Number(v) || 10)));
    abilities = {
      str: clamp(ab.str),
      dex: clamp(ab.dex),
      con: clamp(ab.con),
      int: clamp(ab.int),
      wis: clamp(ab.wis),
      cha: clamp(ab.cha),
    };
  }

  let enemies: SavedEntry['enemies'];
  if (Array.isArray(body.enemies)) {
    enemies = body.enemies.slice(0, 16).map((e) => {
      const er = e as Record<string, unknown>;
      return {
        name: sanitizeString(er?.name, 120) || 'Unnamed Combatant',
        count: Math.max(1, Math.min(99, Math.round(Number(er?.count) || 1))),
        cr: sanitizeString(er?.cr, 16) || '1',
        xpEach: Math.max(0, Math.min(200000, Math.round(Number(er?.xpEach) || 0))),
        ac: Math.max(1, Math.min(40, Math.round(Number(er?.ac) || 12))),
        hp: Math.max(1, Math.min(2000, Math.round(Number(er?.hp) || 10))),
        role: sanitizeString(er?.role, 80),
        signatureAction: sanitizeString(er?.signatureAction, 240),
      };
    });
  }

  const traitRows = Array.isArray(body.traitRows)
    ? body.traitRows
        .slice(0, 20)
        .map((r) => {
          const row = r as Record<string, unknown>;
          return {
            label: sanitizeString(row?.label, 64),
            value: sanitizeString(row?.value, 400),
          };
        })
        .filter((r) => r.label && r.value)
    : undefined;

  const actionRows = Array.isArray(body.actionRows)
    ? body.actionRows
        .slice(0, 20)
        .map((r) => {
          const row = r as Record<string, unknown>;
          const name = sanitizeString(row?.name, 120);
          const detail = sanitizeString(row?.detail, 600);
          if (!name || !detail) return null;
          const tag = sanitizeString(row?.tag, 48);
          return tag ? { name, tag, detail } : { name, detail };
        })
        .filter((r): r is NonNullable<typeof r> => r !== null)
    : undefined;

  return {
    category,
    sourceBook: sanitizeString(body.sourceBook, 64) || undefined,
    title,
    subtitle: sanitizeString(body.subtitle, 200),
    summary: sanitizeString(body.summary, 600),
    meta: sanitizeStringArray(body.meta, 8, 80),
    propertyTags: Array.isArray(body.propertyTags) ? sanitizeStringArray(body.propertyTags, 16, 48) : undefined,
    stats,
    abilities,
    traitRows: traitRows && traitRows.length > 0 ? traitRows : undefined,
    actionRows: actionRows && actionRows.length > 0 ? actionRows : undefined,
    enemies,
    sections,
    markdown: sanitizeString(body.markdown, 12000),
    notes: sanitizeString(body.notes, 2000),
    pinned: Boolean(body.pinned),
  };
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '2mb' }));

  await ensureDataFile();

  // Docker & Tailscale health check
  app.get('/api/health', async (_req: Request, res: Response) => {
    try {
      const data = await ensureDataFile();
      res.json({
        status: 'ok',
        entriesCount: data.entries.length,
        diceCount: data.diceHistory.length,
        pinsCount: data.mapPins.length,
        sessionsCount: data.sessions.length,
        uptimeSeconds: Math.floor(process.uptime()),
        storageMode: process.env.DATA_DIR ? 'Docker Volume' : 'Local JSON',
      });
    } catch {
      res.status(500).json({ status: 'error' });
    }
  });

  app.get('/api/vault', async (_req: Request, res: Response) => {
    try {
      const data = await ensureDataFile();
      res.json(data);
    } catch {
      res.status(500).json({ error: 'Unable to read campaign vault.' });
    }
  });

  app.post('/api/vault', async (req: Request, res: Response) => {
    const clean = sanitizeEntryInput((req.body ?? {}) as Record<string, unknown>);
    if (!clean) {
      res.status(400).json({ error: 'Invalid entry payload.' });
      return;
    }

    const entry: SavedEntry = {
      ...clean,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };

    try {
      await enqueueWrite((current) => ({
        ...current,
        entries: [entry, ...current.entries].slice(0, 500),
      }));
      res.status(201).json(entry);
    } catch {
      res.status(500).json({ error: 'Failed to save entry.' });
    }
  });

  app.patch('/api/vault/:id', async (req: Request, res: Response) => {
    const id = sanitizeString(req.params.id, 100);
    const body = (req.body ?? {}) as Record<string, unknown>;
    try {
      let updated: SavedEntry | null = null;
      await enqueueWrite((current) => {
        const idx = current.entries.findIndex((item) => item.id === id);
        if (idx === -1) return current;
        const existing = current.entries[idx];
        const nextEntry: SavedEntry = {
          ...existing,
          title: body.title !== undefined ? sanitizeString(body.title, 160) || existing.title : existing.title,
          notes: body.notes !== undefined ? sanitizeString(body.notes, 2000) : existing.notes,
          pinned: body.pinned !== undefined ? Boolean(body.pinned) : existing.pinned,
        };
        updated = nextEntry;
        const entries = [...current.entries];
        entries[idx] = nextEntry;
        return { ...current, entries };
      });
      if (!updated) {
        res.status(404).json({ error: 'Entry not found.' });
        return;
      }
      res.json(updated);
    } catch {
      res.status(500).json({ error: 'Failed to update entry.' });
    }
  });

  app.delete('/api/vault/:id', async (req: Request, res: Response) => {
    const id = sanitizeString(req.params.id, 100);
    try {
      let removed = false;
      await enqueueWrite((current) => {
        const filtered = current.entries.filter((item) => item.id !== id);
        removed = filtered.length !== current.entries.length;
        return { ...current, entries: filtered };
      });
      if (!removed) {
        res.status(404).json({ error: 'Entry not found.' });
        return;
      }
      res.status(204).end();
    } catch {
      res.status(500).json({ error: 'Failed to delete entry.' });
    }
  });

  app.post('/api/vault/import', async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as { entries?: unknown[]; mode?: string };
    if (!Array.isArray(body.entries)) {
      res.status(400).json({ error: 'Expected an entries array.' });
      return;
    }

    const validImported: SavedEntry[] = [];
    for (const raw of body.entries.slice(0, 500)) {
      if (!raw || typeof raw !== 'object') continue;
      const obj = raw as Record<string, unknown>;
      const clean = sanitizeEntryInput(obj);
      if (!clean) continue;
      validImported.push({
        ...clean,
        id: sanitizeString(obj.id, 100) || crypto.randomUUID(),
        createdAt: sanitizeString(obj.createdAt, 40) || new Date().toISOString(),
      });
    }

    try {
      const next = await enqueueWrite((current) => {
        if (body.mode === 'replace') {
          return { ...current, entries: validImported };
        }
        const seen = new Set(current.entries.map((e) => e.id));
        const merged = [...validImported.filter((e) => !seen.has(e.id)), ...current.entries].slice(0, 500);
        return { ...current, entries: merged };
      });
      res.json({ count: validImported.length, entries: next.entries });
    } catch {
      res.status(500).json({ error: 'Failed to import vault backup.' });
    }
  });

  app.post('/api/dice', async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const mode = body.mode === 'advantage' || body.mode === 'disadvantage' ? body.mode : 'normal';
    const rolls = Array.isArray(body.rolls)
      ? body.rolls.slice(0, 50).map((n) => Math.max(1, Math.min(1000, Math.round(Number(n) || 1))))
      : [];
    const dropped = Array.isArray(body.dropped)
      ? body.dropped.slice(0, 50).map((n) => Math.max(1, Math.min(1000, Math.round(Number(n) || 1))))
      : undefined;

    if (rolls.length === 0) {
      res.status(400).json({ error: 'Invalid dice roll.' });
      return;
    }

    const record: DiceRollRecord = {
      id: crypto.randomUUID(),
      expression: sanitizeString(body.expression, 40) || '1d20',
      mode,
      rolls,
      dropped: dropped && dropped.length > 0 ? dropped : undefined,
      modifier: Math.max(-999, Math.min(999, Math.round(Number(body.modifier) || 0))),
      total: Math.max(-9999, Math.min(99999, Math.round(Number(body.total) || 0))),
      label: sanitizeString(body.label, 80) || undefined,
      createdAt: new Date().toISOString(),
    };

    try {
      await enqueueWrite((current) => ({
        ...current,
        diceHistory: [record, ...current.diceHistory].slice(0, 60),
      }));
      res.status(201).json(record);
    } catch {
      res.status(500).json({ error: 'Failed to log dice roll.' });
    }
  });

  app.delete('/api/dice', async (_req: Request, res: Response) => {
    try {
      await enqueueWrite((current) => ({ ...current, diceHistory: [] }));
      res.status(204).end();
    } catch {
      res.status(500).json({ error: 'Failed to clear dice history.' });
    }
  });

  // --- Custom Galaxy Map Pins ---
  app.get('/api/pins', async (_req: Request, res: Response) => {
    try {
      const data = await ensureDataFile();
      res.json({ pins: data.mapPins });
    } catch {
      res.status(500).json({ error: 'Unable to load map pins.' });
    }
  });

  app.post('/api/pins', async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const name = sanitizeString(body.name, 120);
    const grid = sanitizeString(body.grid, 8).toUpperCase();
    if (!name || !/^[A-Z]-\d{1,2}$/.test(grid)) {
      res.status(400).json({ error: 'Pin name and valid grid square (e.g. O-7) are required.' });
      return;
    }
    const rawStyle = sanitizeString(body.markerStyle, 24) as MapPinStyle;
    const pin: MapPin = {
      id: crypto.randomUUID(),
      name,
      grid,
      region: sanitizeString(body.region, 80) || 'Outer Rim Territories',
      faction: sanitizeString(body.faction, 80) || 'Independent',
      biome: sanitizeString(body.biome, 80) || 'Frontier Outpost',
      note: sanitizeString(body.note, 800),
      markerStyle: VALID_PIN_STYLES.has(rawStyle) ? rawStyle : 'base',
      createdAt: new Date().toISOString(),
    };
    try {
      await enqueueWrite((current) => ({
        ...current,
        mapPins: [pin, ...current.mapPins].slice(0, 250),
      }));
      res.status(201).json(pin);
    } catch {
      res.status(500).json({ error: 'Failed to save map pin.' });
    }
  });

  app.patch('/api/pins/:id', async (req: Request, res: Response) => {
    const id = sanitizeString(req.params.id, 100);
    const body = (req.body ?? {}) as Record<string, unknown>;
    try {
      let updated: MapPin | null = null;
      await enqueueWrite((current) => {
        const idx = current.mapPins.findIndex((p) => p.id === id);
        if (idx === -1) return current;
        const prev = current.mapPins[idx];
        const rawStyle = sanitizeString(body.markerStyle, 24) as MapPinStyle;
        const nextPin: MapPin = {
          ...prev,
          name: body.name !== undefined ? sanitizeString(body.name, 120) || prev.name : prev.name,
          faction: body.faction !== undefined ? sanitizeString(body.faction, 80) || prev.faction : prev.faction,
          biome: body.biome !== undefined ? sanitizeString(body.biome, 80) || prev.biome : prev.biome,
          note: body.note !== undefined ? sanitizeString(body.note, 800) : prev.note,
          markerStyle:
            body.markerStyle !== undefined && VALID_PIN_STYLES.has(rawStyle)
              ? rawStyle
              : prev.markerStyle,
        };
        updated = nextPin;
        const mapPins = [...current.mapPins];
        mapPins[idx] = nextPin;
        return { ...current, mapPins };
      });
      if (!updated) {
        res.status(404).json({ error: 'Pin not found.' });
        return;
      }
      res.json(updated);
    } catch {
      res.status(500).json({ error: 'Failed to update map pin.' });
    }
  });

  app.delete('/api/pins/:id', async (req: Request, res: Response) => {
    const id = sanitizeString(req.params.id, 100);
    try {
      let removed = false;
      await enqueueWrite((current) => {
        const nextPins = current.mapPins.filter((p) => p.id !== id);
        removed = nextPins.length !== current.mapPins.length;
        return { ...current, mapPins: nextPins };
      });
      if (!removed) {
        res.status(404).json({ error: 'Pin not found.' });
        return;
      }
      res.status(204).end();
    } catch {
      res.status(500).json({ error: 'Failed to delete map pin.' });
    }
  });

  // --- Campaign Faction Reputation ---
  app.get('/api/campaign', async (_req: Request, res: Response) => {
    try {
      const data = await ensureDataFile();
      res.json({
        factions: data.factionReps,
        sessions: data.sessions,
      });
    } catch {
      res.status(500).json({ error: 'Unable to load campaign log.' });
    }
  });

  app.post('/api/campaign/factions', async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const name = sanitizeString(body.name, 100);
    if (!name) {
      res.status(400).json({ error: 'Faction name required.' });
      return;
    }
    const faction: FactionStanding = {
      id: `fac-${crypto.randomUUID().slice(0, 8)}`,
      name,
      score: Math.max(-5, Math.min(5, Math.round(Number(body.score) || 0))),
      note: sanitizeString(body.note, 600),
      updatedAt: new Date().toISOString(),
    };
    try {
      await enqueueWrite((current) => ({
        ...current,
        factionReps: [...current.factionReps, faction].slice(0, 80),
      }));
      res.status(201).json(faction);
    } catch {
      res.status(500).json({ error: 'Failed to add faction.' });
    }
  });

  app.patch('/api/campaign/factions/:id', async (req: Request, res: Response) => {
    const id = sanitizeString(req.params.id, 100);
    const body = (req.body ?? {}) as Record<string, unknown>;
    try {
      let updated: FactionStanding | null = null;
      await enqueueWrite((current) => {
        const idx = current.factionReps.findIndex((f) => f.id === id);
        if (idx === -1) return current;
        const prev = current.factionReps[idx];
        const nextFac: FactionStanding = {
          ...prev,
          name: body.name !== undefined ? sanitizeString(body.name, 100) || prev.name : prev.name,
          score:
            body.score !== undefined
              ? Math.max(-5, Math.min(5, Math.round(Number(body.score) || 0)))
              : prev.score,
          note: body.note !== undefined ? sanitizeString(body.note, 600) : prev.note,
          updatedAt: new Date().toISOString(),
        };
        updated = nextFac;
        const factionReps = [...current.factionReps];
        factionReps[idx] = nextFac;
        return { ...current, factionReps };
      });
      if (!updated) {
        res.status(404).json({ error: 'Faction not found.' });
        return;
      }
      res.json(updated);
    } catch {
      res.status(500).json({ error: 'Failed to update faction.' });
    }
  });

  app.delete('/api/campaign/factions/:id', async (req: Request, res: Response) => {
    const id = sanitizeString(req.params.id, 100);
    try {
      let removed = false;
      await enqueueWrite((current) => {
        const next = current.factionReps.filter((f) => f.id !== id);
        removed = next.length !== current.factionReps.length;
        return { ...current, factionReps: next };
      });
      if (!removed) {
        res.status(404).json({ error: 'Faction not found.' });
        return;
      }
      res.status(204).end();
    } catch {
      res.status(500).json({ error: 'Failed to remove faction.' });
    }
  });

  // --- Campaign Session Journal ---
  app.post('/api/campaign/sessions', async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const title = sanitizeString(body.title, 160);
    if (!title) {
      res.status(400).json({ error: 'Session title required.' });
      return;
    }
    const entry: SessionLogEntry = {
      id: crypto.randomUUID(),
      number: Math.max(1, Math.min(9999, Math.round(Number(body.number) || 1))),
      title,
      dateLabel: sanitizeString(body.dateLabel, 40) || new Date().toISOString().slice(0, 10),
      locationGrid: sanitizeString(body.locationGrid, 12).toUpperCase(),
      locationName: sanitizeString(body.locationName, 120),
      npcs: sanitizeString(body.npcs, 400),
      summary: sanitizeString(body.summary, 4000),
      createdAt: new Date().toISOString(),
    };
    try {
      await enqueueWrite((current) => ({
        ...current,
        sessions: [entry, ...current.sessions]
          .sort((a, b) => b.number - a.number || b.createdAt.localeCompare(a.createdAt))
          .slice(0, 300),
      }));
      res.status(201).json(entry);
    } catch {
      res.status(500).json({ error: 'Failed to log session.' });
    }
  });

  app.patch('/api/campaign/sessions/:id', async (req: Request, res: Response) => {
    const id = sanitizeString(req.params.id, 100);
    const body = (req.body ?? {}) as Record<string, unknown>;
    try {
      let updated: SessionLogEntry | null = null;
      await enqueueWrite((current) => {
        const idx = current.sessions.findIndex((s) => s.id === id);
        if (idx === -1) return current;
        const prev = current.sessions[idx];
        const nextEntry: SessionLogEntry = {
          ...prev,
          number: body.number !== undefined ? Math.max(1, Math.min(9999, Math.round(Number(body.number) || prev.number))) : prev.number,
          title: body.title !== undefined ? sanitizeString(body.title, 160) || prev.title : prev.title,
          dateLabel: body.dateLabel !== undefined ? sanitizeString(body.dateLabel, 40) : prev.dateLabel,
          locationGrid: body.locationGrid !== undefined ? sanitizeString(body.locationGrid, 12).toUpperCase() : prev.locationGrid,
          locationName: body.locationName !== undefined ? sanitizeString(body.locationName, 120) : prev.locationName,
          npcs: body.npcs !== undefined ? sanitizeString(body.npcs, 400) : prev.npcs,
          summary: body.summary !== undefined ? sanitizeString(body.summary, 4000) : prev.summary,
        };
        updated = nextEntry;
        const sessions = [...current.sessions];
        sessions[idx] = nextEntry;
        sessions.sort((a, b) => b.number - a.number || b.createdAt.localeCompare(a.createdAt));
        return { ...current, sessions };
      });
      if (!updated) {
        res.status(404).json({ error: 'Session not found.' });
        return;
      }
      res.json(updated);
    } catch {
      res.status(500).json({ error: 'Failed to update session.' });
    }
  });

  app.delete('/api/campaign/sessions/:id', async (req: Request, res: Response) => {
    const id = sanitizeString(req.params.id, 100);
    try {
      let removed = false;
      await enqueueWrite((current) => {
        const next = current.sessions.filter((s) => s.id !== id);
        removed = next.length !== current.sessions.length;
        return { ...current, sessions: next };
      });
      if (!removed) {
        res.status(404).json({ error: 'Session not found.' });
        return;
      }
      res.status(204).end();
    } catch {
      res.status(500).json({ error: 'Failed to delete session.' });
    }
  });

  // --- External REST API (/api/v1) for Wiki.js, scripts, and companion tools ---
  app.use(
    '/api/v1',
    createApiV1Router<VaultData>({
      ensureDataFile,
      enqueueWrite,
      sanitizeString,
      sanitizeEntryInput,
      validCategories: VALID_CATEGORIES,
      validPinStyles: VALID_PIN_STYLES,
    })
  );

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir, { index: false }));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Holocron Foundry running at http://0.0.0.0:${PORT}`);
    console.log(`Vault file: ${VAULT_FILE}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
