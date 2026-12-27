import express, { type Request, type Response } from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import type { DiceRollRecord, GeneratorCategory, SavedEntry } from './src/types.ts';

interface VaultData {
  entries: SavedEntry[];
  diceHistory: DiceRollRecord[];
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
]);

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
    };
  } catch {
    const initial: VaultData = {
      entries: SEED_ENTRIES,
      diceHistory: [],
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
