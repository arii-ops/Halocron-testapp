import { useCallback, useEffect, useState } from 'react';
import {
  Beer,
  BookOpen,
  Bookmark,
  Briefcase,
  Container,
  Dices,
  Flame,
  Globe,
  Menu,
  Package,
  Rocket,
  ScrollText,
  Shield,
  Swords,
  Terminal,
  Users,
  X,
  Zap,
} from 'lucide-react';
import type {
  DiceRollRecord,
  FactionStanding,
  GeneratedPayload,
  GeneratorCategory,
  HealthInfo,
  MapPin,
  SavedEntry,
  SessionLogEntry,
} from './types';
import {
  DEFAULT_OPTIONS,
  generateByCategory,
  generatePlanet,
  type GeneratorOptions,
  type PlanetJumpOverride,
} from './lib/generators';
import type { ParsedRollResult } from './lib/dice';
import { GeneratorView } from './components/GeneratorView';
import { ReferenceView } from './components/ReferenceView';
import { DiceView } from './components/DiceView';
import { VaultView } from './components/VaultView';
import { CampaignLogView } from './components/CampaignLogView';
import { DockerSetupView } from './components/DockerSetupView';
import { ApiDocsView } from './components/ApiDocsView';

type ActiveRoute = GeneratorCategory | 'reference' | 'campaign' | 'dice' | 'vault' | 'api' | 'docker';

const GENERATOR_NAV: { id: GeneratorCategory; label: string; icon: typeof Users }[] = [
  { id: 'npc', label: 'NPCs & Adversaries', icon: Users },
  { id: 'planet', label: 'Planets & Sectors', icon: Globe },
  { id: 'loot', label: 'Loot & Cybernetics', icon: Package },
  { id: 'encounter', label: 'Encounters', icon: Swords },
  { id: 'starship', label: 'Starships', icon: Rocket },
  { id: 'power', label: 'Force & Tech Powers', icon: Zap },
  { id: 'downtime', label: 'Downtime & Bounties', icon: Briefcase },
  { id: 'cantina', label: 'Cantina & Hooks', icon: Beer },
  { id: 'mandalorian', label: 'Mandalorian Forge', icon: Shield },
  { id: 'relic', label: 'Sith & Relics', icon: Flame },
];

const ROUTE_LABELS: Record<ActiveRoute, string> = {
  npc: 'Generators / NPCs & Adversaries',
  planet: 'Generators / Planets & Sectors',
  loot: 'Generators / Loot & Cybernetics',
  encounter: 'Generators / Encounters',
  starship: 'Generators / Starships',
  power: 'Generators / Force & Tech Powers',
  downtime: 'Generators / Downtime & Bounties',
  cantina: 'Generators / Cantina & Hooks',
  mandalorian: 'Generators / Mandalorian Forge',
  relic: 'Generators / Sith & Ancient Relics',
  reference: 'Reference / SW5E Compendium',
  campaign: 'Campaign / Log & Factions',
  dice: 'Tabletop / Dice Tray',
  vault: 'Campaign / Saved Vault',
  api: 'Self-Hosting / API & Integrations',
  docker: 'Self-Hosting / Docker & Tailscale',
};

function createInitialMap(): Record<GeneratorCategory, GeneratedPayload> {
  return {
    npc: generateByCategory('npc', DEFAULT_OPTIONS),
    planet: generateByCategory('planet', DEFAULT_OPTIONS),
    loot: generateByCategory('loot', DEFAULT_OPTIONS),
    encounter: generateByCategory('encounter', DEFAULT_OPTIONS),
    starship: generateByCategory('starship', DEFAULT_OPTIONS),
    power: generateByCategory('power', DEFAULT_OPTIONS),
    downtime: generateByCategory('downtime', DEFAULT_OPTIONS),
    cantina: generateByCategory('cantina', DEFAULT_OPTIONS),
    mandalorian: generateByCategory('mandalorian', DEFAULT_OPTIONS),
    relic: generateByCategory('relic', DEFAULT_OPTIONS),
  };
}

export default function App() {
  const [route, setRoute] = useState<ActiveRoute>('npc');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [options, setOptions] = useState<GeneratorOptions>(DEFAULT_OPTIONS);
  const [initialSnapshot] = useState<Record<GeneratorCategory, GeneratedPayload>>(createInitialMap);
  const [currentMap, setCurrentMap] = useState<Record<GeneratorCategory, GeneratedPayload>>(initialSnapshot);
  const [historyMap, setHistoryMap] = useState<Record<GeneratorCategory, GeneratedPayload[]>>(() => ({
    npc: [initialSnapshot.npc],
    planet: [initialSnapshot.planet],
    loot: [initialSnapshot.loot],
    encounter: [initialSnapshot.encounter],
    starship: [initialSnapshot.starship],
    power: [initialSnapshot.power],
    downtime: [initialSnapshot.downtime],
    cantina: [initialSnapshot.cantina],
    mandalorian: [initialSnapshot.mandalorian],
    relic: [initialSnapshot.relic],
  }));

  const [vault, setVault] = useState<SavedEntry[]>([]);
  const [diceHistory, setDiceHistory] = useState<DiceRollRecord[]>([]);
  const [mapPins, setMapPins] = useState<MapPin[]>([]);
  const [factionReps, setFactionReps] = useState<FactionStanding[]>([]);
  const [sessions, setSessions] = useState<SessionLogEntry[]>([]);
  const [health, setHealth] = useState<HealthInfo | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const loadBackendData = useCallback(async () => {
    try {
      const [vaultRes, pinsRes, campaignRes, healthRes] = await Promise.all([
        fetch('/api/vault'),
        fetch('/api/pins'),
        fetch('/api/campaign'),
        fetch('/api/health'),
      ]);
      if (vaultRes.ok) {
        const data = (await vaultRes.json()) as { entries: SavedEntry[]; diceHistory: DiceRollRecord[] };
        setVault(Array.isArray(data.entries) ? data.entries : []);
        setDiceHistory(Array.isArray(data.diceHistory) ? data.diceHistory : []);
      }
      if (pinsRes.ok) {
        const pinsData = (await pinsRes.json()) as MapPin[];
        setMapPins(Array.isArray(pinsData) ? pinsData : []);
      }
      if (campaignRes.ok) {
        const campData = (await campaignRes.json()) as {
          factions?: FactionStanding[];
          sessions?: SessionLogEntry[];
        };
        setFactionReps(Array.isArray(campData.factions) ? campData.factions : []);
        setSessions(Array.isArray(campData.sessions) ? campData.sessions : []);
      }
      if (healthRes.ok) {
        const info = (await healthRes.json()) as HealthInfo;
        setHealth(info);
      }
    } catch {
      // Graceful offline state when static preview runs without API
    }
  }, []);

  useEffect(() => {
    loadBackendData();
  }, [loadBackendData]);

  const handleGenerate = (cat: GeneratorCategory) => {
    const next = generateByCategory(cat, options);
    setCurrentMap((prev) => ({ ...prev, [cat]: next }));
    setHistoryMap((prev) => ({
      ...prev,
      [cat]: [next, ...prev[cat]].slice(0, 8),
    }));
  };

  const handleJumpToPlanet = (override: PlanetJumpOverride) => {
    const next = generatePlanet(options, override);
    setCurrentMap((prev) => ({ ...prev, planet: next }));
    setHistoryMap((prev) => ({
      ...prev,
      planet: [next, ...prev.planet].slice(0, 8),
    }));
  };

  const handleSelectHistory = (cat: GeneratorCategory, item: GeneratedPayload) => {
    setCurrentMap((prev) => ({ ...prev, [cat]: item }));
  };

  const handleSaveEntry = async (payload: GeneratedPayload): Promise<boolean> => {
    setIsSaving(true);
    try {
      const res = await fetch('/api/vault', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, notes: '', pinned: false }),
      });
      if (!res.ok) return false;
      const saved = (await res.json()) as SavedEntry;
      setVault((prev) => [saved, ...prev]);
      setHealth((prev) => (prev ? { ...prev, entriesCount: prev.entriesCount + 1 } : prev));
      return true;
    } catch {
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdateEntry = async (
    id: string,
    patch: Partial<Pick<SavedEntry, 'notes' | 'pinned' | 'title'>>
  ) => {
    const res = await fetch(`/api/vault/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    if (!res.ok) return;
    const updated = (await res.json()) as SavedEntry;
    setVault((prev) => prev.map((e) => (e.id === id ? updated : e)));
  };

  const handleDeleteEntry = async (id: string) => {
    const res = await fetch(`/api/vault/${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (!res.ok) return;
    setVault((prev) => prev.filter((e) => e.id !== id));
    setHealth((prev) =>
      prev ? { ...prev, entriesCount: Math.max(0, prev.entriesCount - 1) } : prev
    );
  };

  const handleImportEntries = async (entries: SavedEntry[]): Promise<number> => {
    const res = await fetch('/api/vault/import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ entries, mode: 'merge' }),
    });
    if (!res.ok) return 0;
    const data = (await res.json()) as { count: number; entries: SavedEntry[] };
    setVault(data.entries);
    setHealth((prev) => (prev ? { ...prev, entriesCount: data.entries.length } : prev));
    return data.count;
  };

  const handleRecordRoll = async (roll: ParsedRollResult, label?: string) => {
    try {
      const res = await fetch('/api/dice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...roll, label }),
      });
      if (!res.ok) return;
      const saved = (await res.json()) as DiceRollRecord;
      setDiceHistory((prev) => [saved, ...prev].slice(0, 60));
    } catch {
      // Offline fallback ignored
    }
  };

  const handleClearDice = async () => {
    const res = await fetch('/api/dice', { method: 'DELETE' });
    if (res.ok) setDiceHistory([]);
  };

  const handleAddPin = async (pin: Omit<MapPin, 'id' | 'createdAt' | 'updatedAt'>): Promise<boolean> => {
    try {
      const res = await fetch('/api/pins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pin),
      });
      if (!res.ok) return false;
      const saved = (await res.json()) as MapPin;
      setMapPins((prev) => [saved, ...prev]);
      return true;
    } catch {
      const now = new Date().toISOString();
      setMapPins((prev) => [{ ...pin, id: `local-pin-${Date.now()}`, createdAt: now, updatedAt: now }, ...prev]);
      return true;
    }
  };

  const handleUpdatePin = async (
    id: string,
    patch: Partial<Omit<MapPin, 'id' | 'createdAt' | 'updatedAt'>>
  ): Promise<boolean> => {
    try {
      const res = await fetch(`/api/pins/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      if (!res.ok) return false;
      const updated = (await res.json()) as MapPin;
      setMapPins((prev) => prev.map((p) => (p.id === id ? updated : p)));
      return true;
    } catch {
      const now = new Date().toISOString();
      setMapPins((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch, updatedAt: now } : p)));
      return true;
    }
  };

  const handleDeletePin = async (id: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/pins/${encodeURIComponent(id)}`, { method: 'DELETE' });
      if (!res.ok) return false;
      setMapPins((prev) => prev.filter((p) => p.id !== id));
      return true;
    } catch {
      setMapPins((prev) => prev.filter((p) => p.id !== id));
      return true;
    }
  };

  const handleAddFaction = async (item: { name: string; score: number; note: string }): Promise<boolean> => {
    try {
      const res = await fetch('/api/campaign/factions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
      });
      if (!res.ok) return false;
      const saved = (await res.json()) as FactionStanding;
      setFactionReps((prev) => [...prev, saved]);
      return true;
    } catch {
      setFactionReps((prev) => [
        ...prev,
        { ...item, id: `local-fac-${Date.now()}`, updatedAt: new Date().toISOString() },
      ]);
      return true;
    }
  };

  const handleUpdateFaction = async (
    id: string,
    patch: Partial<Pick<FactionStanding, 'name' | 'score' | 'note'>>
  ): Promise<boolean> => {
    try {
      const res = await fetch(`/api/campaign/factions/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      if (!res.ok) return false;
      const updated = (await res.json()) as FactionStanding;
      setFactionReps((prev) => prev.map((f) => (f.id === id ? updated : f)));
      return true;
    } catch {
      setFactionReps((prev) =>
        prev.map((f) => (f.id === id ? { ...f, ...patch, updatedAt: new Date().toISOString() } : f))
      );
      return true;
    }
  };

  const handleDeleteFaction = async (id: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/campaign/factions/${encodeURIComponent(id)}`, { method: 'DELETE' });
      if (!res.ok) return false;
      setFactionReps((prev) => prev.filter((f) => f.id !== id));
      return true;
    } catch {
      setFactionReps((prev) => prev.filter((f) => f.id !== id));
      return true;
    }
  };

  const handleAddSession = async (
    item: Omit<SessionLogEntry, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<boolean> => {
    try {
      const res = await fetch('/api/campaign/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
      });
      if (!res.ok) return false;
      const saved = (await res.json()) as SessionLogEntry;
      setSessions((prev) => [saved, ...prev]);
      return true;
    } catch {
      const now = new Date().toISOString();
      setSessions((prev) => [{ ...item, id: `local-ses-${Date.now()}`, createdAt: now, updatedAt: now }, ...prev]);
      return true;
    }
  };

  const handleUpdateSession = async (
    id: string,
    patch: Partial<Omit<SessionLogEntry, 'id' | 'createdAt' | 'updatedAt'>>
  ): Promise<boolean> => {
    try {
      const res = await fetch(`/api/campaign/sessions/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      if (!res.ok) return false;
      const updated = (await res.json()) as SessionLogEntry;
      setSessions((prev) => prev.map((s) => (s.id === id ? updated : s)));
      return true;
    } catch {
      const now = new Date().toISOString();
      setSessions((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch, updatedAt: now } : s)));
      return true;
    }
  };

  const handleDeleteSession = async (id: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/campaign/sessions/${encodeURIComponent(id)}`, { method: 'DELETE' });
      if (!res.ok) return false;
      setSessions((prev) => prev.filter((s) => s.id !== id));
      return true;
    } catch {
      setSessions((prev) => prev.filter((s) => s.id !== id));
      return true;
    }
  };

  const navigate = (target: ActiveRoute) => {
    setRoute(target);
    setMobileMenuOpen(false);
  };

  const isGenerator =
    route !== 'reference' &&
    route !== 'campaign' &&
    route !== 'dice' &&
    route !== 'vault' &&
    route !== 'api' &&
    route !== 'docker';

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="px-5 py-5 border-b border-[#1E2532]">
        <button
          type="button"
          onClick={() => navigate('npc')}
          className="font-display text-lg font-bold tracking-tight text-[#F5F6F8] whitespace-nowrap cursor-pointer"
        >
          Holocron Foundry
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6" aria-label="Workspace navigation">
        <div>
          <div className="px-3 mb-2 text-xs font-medium text-[#707A8B]">Generators</div>
          <div className="space-y-0.5">
            {GENERATOR_NAV.map((item) => {
              const Icon = item.icon;
              const active = route === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#1A2230] text-[#F5F6F8]'
                      : 'text-[#9AA4B2] hover:bg-[#141A24] hover:text-[#E5E8EE]'
                  }`}
                >
                  <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#D99B38]' : 'text-[#707A8B]'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="px-3 mb-2 text-xs font-medium text-[#707A8B]">Reference</div>
          <button
            type="button"
            onClick={() => navigate('reference')}
            className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
              route === 'reference'
                ? 'bg-[#1A2230] text-[#F5F6F8]'
                : 'text-[#9AA4B2] hover:bg-[#141A24] hover:text-[#E5E8EE]'
            }`}
          >
            <BookOpen
              className={`h-4 w-4 shrink-0 ${route === 'reference' ? 'text-[#D99B38]' : 'text-[#707A8B]'}`}
            />
            <span>SW5E Reference</span>
          </button>
        </div>

        <div>
          <div className="px-3 mb-2 text-xs font-medium text-[#707A8B]">Campaign Tools</div>
          <div className="space-y-0.5">
            <button
              type="button"
              onClick={() => navigate('campaign')}
              className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                route === 'campaign'
                  ? 'bg-[#1A2230] text-[#F5F6F8]'
                  : 'text-[#9AA4B2] hover:bg-[#141A24] hover:text-[#E5E8EE]'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <ScrollText
                  className={`h-4 w-4 shrink-0 ${route === 'campaign' ? 'text-[#D99B38]' : 'text-[#707A8B]'}`}
                />
                <span>Campaign Log</span>
              </span>
              <span className="font-mono text-xs tabular-nums text-[#707A8B]">{sessions.length}</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('dice')}
              className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                route === 'dice'
                  ? 'bg-[#1A2230] text-[#F5F6F8]'
                  : 'text-[#9AA4B2] hover:bg-[#141A24] hover:text-[#E5E8EE]'
              }`}
            >
              <Dices className={`h-4 w-4 shrink-0 ${route === 'dice' ? 'text-[#D99B38]' : 'text-[#707A8B]'}`} />
              <span>Dice Tray</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('vault')}
              className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                route === 'vault'
                  ? 'bg-[#1A2230] text-[#F5F6F8]'
                  : 'text-[#9AA4B2] hover:bg-[#141A24] hover:text-[#E5E8EE]'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Bookmark
                  className={`h-4 w-4 shrink-0 ${route === 'vault' ? 'text-[#D99B38]' : 'text-[#707A8B]'}`}
                />
                <span>Saved Vault</span>
              </span>
              <span className="font-mono text-xs tabular-nums text-[#707A8B]">{vault.length}</span>
            </button>
          </div>
        </div>

        <div>
          <div className="px-3 mb-2 text-xs font-medium text-[#707A8B]">Self-Hosting</div>
          <div className="space-y-0.5">
            <button
              type="button"
              onClick={() => navigate('api')}
              className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                route === 'api'
                  ? 'bg-[#1A2230] text-[#F5F6F8]'
                  : 'text-[#9AA4B2] hover:bg-[#141A24] hover:text-[#E5E8EE]'
              }`}
            >
              <Terminal
                className={`h-4 w-4 shrink-0 ${route === 'api' ? 'text-[#D99B38]' : 'text-[#707A8B]'}`}
              />
              <span>API & Integrations</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('docker')}
              className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                route === 'docker'
                  ? 'bg-[#1A2230] text-[#F5F6F8]'
                  : 'text-[#9AA4B2] hover:bg-[#141A24] hover:text-[#E5E8EE]'
              }`}
            >
              <Container
                className={`h-4 w-4 shrink-0 ${route === 'docker' ? 'text-[#D99B38]' : 'text-[#707A8B]'}`}
              />
              <span>Docker & Tailscale</span>
            </button>
          </div>
        </div>
      </nav>

      <div className="border-t border-[#1E2532] px-5 py-4 text-xs text-[#707A8B]">
        PHB · S&V · SotG · WH
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0B0E13] text-[#F1F3F5] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 border-r border-[#1E2532] bg-[#0E1218] sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[82vw] bg-[#0E1218] border-r border-[#1E2532] h-full">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation menu"
              className="absolute right-3 top-4 p-1.5 text-[#9AA4B2] hover:text-[#F5F6F8] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-4 border-b border-[#1E2532] bg-[#0B0E13]/95 backdrop-blur px-4 md:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex lg:hidden h-9 w-9 items-center justify-center rounded-lg border border-[#232B38] text-[#C0C8D4] hover:text-[#F5F6F8] cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="truncate text-sm text-[#9AA4B2]">{ROUTE_LABELS[route]}</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate('reference')}
              className="hidden sm:inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#283141] bg-[#131821] px-3 text-xs font-medium text-[#E5E8EE] transition-colors hover:border-[#3D495F] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookOpen className="h-3.5 w-3.5 text-[#D99B38]" />
              <span>Reference</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('dice')}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#283141] bg-[#131821] px-3 text-xs font-medium text-[#E5E8EE] transition-colors hover:border-[#3D495F] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Dices className="h-3.5 w-3.5 text-[#D99B38]" />
              <span>Dice</span>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 md:px-8 md:py-8">
          {isGenerator ? (
            <GeneratorView
              category={route}
              options={options}
              onOptionsChange={(next) => {
                const shouldRoll =
                  (route === 'encounter' && next.encounterMode !== options.encounterMode) ||
                  (route === 'npc' &&
                    (next.npcPreset !== options.npcPreset ||
                      next.npcStyle !== options.npcStyle ||
                      next.npcSpecies !== options.npcSpecies ||
                      next.npcClass !== options.npcClass ||
                      next.npcFaction !== options.npcFaction)) ||
                  (route === 'starship' && next.shipFaction !== options.shipFaction) ||
                  (route === 'planet' &&
                    (next.planetBiome !== options.planetBiome ||
                      next.planetFaction !== options.planetFaction ||
                      next.planetRoute !== options.planetRoute ||
                      next.planetSecurity !== options.planetSecurity)) ||
                  (route === 'loot' && next.lootCategory !== options.lootCategory) ||
                  (route === 'downtime' && next.downtimeActivity !== options.downtimeActivity) ||
                  (route === 'mandalorian' &&
                    (next.mandoFocus !== options.mandoFocus ||
                      next.mandoClan !== options.mandoClan ||
                      next.mandoPosture !== options.mandoPosture ||
                      next.mandoHomeworld !== options.mandoHomeworld)) ||
                  (route === 'relic' &&
                    (next.relicAlignment !== options.relicAlignment ||
                      next.relicType !== options.relicType ||
                      next.relicEra !== options.relicEra));
                setOptions(next);
                if (shouldRoll) {
                  const rolled = generateByCategory(route, next);
                  setCurrentMap((prev) => ({ ...prev, [route]: rolled }));
                  setHistoryMap((prev) => ({
                    ...prev,
                    [route]: [rolled, ...prev[route]].slice(0, 8),
                  }));
                }
              }}
              current={currentMap[route]}
              sessionHistory={historyMap[route]}
              onGenerate={() => handleGenerate(route)}
              onJumpToPlanet={handleJumpToPlanet}
              onSelectHistory={(item) => handleSelectHistory(route, item)}
              onSave={handleSaveEntry}
              isSaving={isSaving}
              mapPins={mapPins}
              onAddPin={handleAddPin}
              onUpdatePin={handleUpdatePin}
              onDeletePin={handleDeletePin}
            />
          ) : route === 'reference' ? (
            <ReferenceView onSave={handleSaveEntry} isSaving={isSaving} />
          ) : route === 'campaign' ? (
            <CampaignLogView
              factions={factionReps}
              sessions={sessions}
              onAddFaction={handleAddFaction}
              onUpdateFaction={handleUpdateFaction}
              onDeleteFaction={handleDeleteFaction}
              onAddSession={handleAddSession}
              onUpdateSession={handleUpdateSession}
              onDeleteSession={handleDeleteSession}
            />
          ) : route === 'dice' ? (
            <DiceView
              history={diceHistory}
              onRecordRoll={handleRecordRoll}
              onClearHistory={handleClearDice}
            />
          ) : route === 'vault' ? (
            <VaultView
              entries={vault}
              onUpdate={handleUpdateEntry}
              onDelete={handleDeleteEntry}
              onImport={handleImportEntries}
              onGoToGenerator={(cat) => navigate(cat)}
            />
          ) : route === 'api' ? (
            <ApiDocsView />
          ) : (
            <DockerSetupView health={health} />
          )}
        </main>
      </div>
    </div>
  );
}
