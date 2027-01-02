import { useState } from 'react';
import { Bookmark, Check, Copy, RotateCw, UserPlus } from 'lucide-react';
import type { GeneratedPayload, GeneratorCategory, MapPin } from '../types';
import { GALACTIC_REGIONS, PLANET_BIOMES } from '../lib/sw5eData';
import { SW5E_CLASSES, SW5E_DAMAGE_TYPES } from '../lib/sw5e/phbData';
import { SHIELD_PROFILES } from '../lib/sw5e/starshipsData';
import { ARMOR_MATERIALS, ENHANCED_RARITIES, type EnhancedRarity } from '../lib/sw5e/wretchedData';
import { ALL_DOWNTIME_ACTIVITIES, ALL_SPECIES } from '../lib/sw5e/fullPools';
import {
  CANTINA_VIBES_SELECTABLE,
  FACTION_SHIP_FLAVOR,
  LOOT_ORIGINS,
  NPC_PRESETS,
  UNIFIED_FACTIONS,
} from '../lib/sw5e/playabilityData';
import {
  PLANET_HYPERLANE_CLASSES,
  PLANET_POP_TIERS,
  PLANET_SECURITY_LEVELS,
  PLANET_STARPORT_CLASSES,
} from '../lib/sw5e/sectorMapData';
import { MANDO_CLAN_NAMES, MANDO_HOMEWORLDS, MANDO_POSTURES } from '../lib/sw5e/forgeData';
import { formatMod, type GeneratorOptions, type PlanetJumpOverride } from '../lib/generators';
import { BannerArtwork } from './BannerArtwork';
import { CombatTracker } from './CombatTracker';
import { SectorMapPanel } from './SectorMapPanel';

const COMBAT_TRACKER_KEY = 'holocron-foundry-combat-tracker-v1';

interface CategoryMeta {
  heading: string;
  description: string;
}

export const CATEGORY_COPY: Record<GeneratorCategory, CategoryMeta> = {
  npc: {
    heading: 'NPCs & Adversaries',
    description:
      'Pick a hard-set preset like Stormtrooper or Clone Trooper, lock species or class, or roll Scum & Villainy stat blocks.',
  },
  planet: {
    heading: 'Planets & Sectors',
    description:
      'Build worlds with region, biome, faction, security, starport, population, and hyperlane filters—plus interactive sector, orbital, and surface maps.',
  },
  loot: {
    heading: 'Loot, Gear & Cybernetics',
    description:
      'Generate enhanced weapons, armor alloys, chassis, and implants with provenance origins, lock checks, and Wretched Hives rarities.',
  },
  encounter: {
    heading: 'Encounters & Travel',
    description:
      'Run XP-balanced ground skirmishes, deep-space transit events, or planetary travel beats with a live initiative and HP tracker.',
  },
  starship: {
    heading: 'Starships',
    description:
      'Roll faction-flavored vessels with matching manufacturers, livery, hull and shield dice, mod slots, and crew roles.',
  },
  cantina: {
    heading: 'Cantina & Hooks',
    description:
      'Drop in watering holes tuned by district vibe and faction presence, complete with house pours, rumors, and job leads.',
  },
  power: {
    heading: 'Force & Tech Powers',
    description:
      'Draw At-Will through 9th-level Force and Tech powers filtered by tradition, alignment, casting tier, and damage type.',
  },
  downtime: {
    heading: 'Downtime & Bounties',
    description:
      'Run Wretched Hives downtime activities with client factions, risk tiers, DC modifiers, stakes, and complications.',
  },
  mandalorian: {
    heading: 'Mandalorian Clans & Beskar',
    description:
      'Forge Mandalorian clans, solo beskar loadouts, or ready-to-run fireteams tied to Concordia, Mandalore, Kalevala, and beyond.',
  },
  relic: {
    heading: 'Sith & Ancient Relics',
    description:
      'Generate holocrons, cursed hilts, ritual artifacts, and war-masks with SW5E mechanical effects, complications, and study DCs.',
  },
};

interface GeneratorViewProps {
  category: GeneratorCategory;
  options: GeneratorOptions;
  onOptionsChange: (next: GeneratorOptions) => void;
  current: GeneratedPayload;
  sessionHistory: GeneratedPayload[];
  onGenerate: () => void;
  onJumpToPlanet?: (override: PlanetJumpOverride) => void;
  onSelectHistory: (item: GeneratedPayload) => void;
  onSave: (item: GeneratedPayload) => Promise<boolean>;
  isSaving: boolean;
  mapPins?: MapPin[];
  onAddPin?: (pin: Omit<MapPin, 'id' | 'createdAt' | 'updatedAt'>) => Promise<boolean>;
  onUpdatePin?: (id: string, patch: Partial<Omit<MapPin, 'id' | 'createdAt' | 'updatedAt'>>) => Promise<boolean>;
  onDeletePin?: (id: string) => Promise<boolean>;
}

export function GeneratorView({
  category,
  options,
  onOptionsChange,
  current,
  sessionHistory,
  onGenerate,
  onJumpToPlanet,
  onSelectHistory,
  onSave,
  isSaving,
  mapPins,
  onAddPin,
  onUpdatePin,
  onDeletePin,
}: GeneratorViewProps) {
  const [copied, setCopied] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [trackerNotice, setTrackerNotice] = useState(false);

  const meta = CATEGORY_COPY[category];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(current.markdown);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be blocked inside sandboxed frames
    }
  };

  const handleSave = async () => {
    const ok = await onSave(current);
    if (ok) {
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2000);
    }
  };

  const handleAddNpcToTracker = () => {
    if (!current.enemies || current.enemies.length === 0) return;
    try {
      const raw = localStorage.getItem(COMBAT_TRACKER_KEY);
      const parsed = raw
        ? (JSON.parse(raw) as { round?: number; activeIndex?: number; combatants?: unknown[] })
        : {};
      const existing = Array.isArray(parsed.combatants) ? parsed.combatants : [];
      const additions = current.enemies.flatMap((enemy) =>
        Array.from({ length: Math.max(1, enemy.count) }, (_, i) => ({
          id: `en-${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${i}`,
          name: enemy.count > 1 ? `${enemy.name} ${i + 1}` : enemy.name,
          side: 'enemy',
          ac: enemy.ac,
          hp: enemy.hp,
          maxHp: enemy.hp,
          initiative: Math.floor(Math.random() * 20) + 1 + (enemy.ac >= 15 ? 2 : 1),
          cr: enemy.cr,
          note: enemy.signatureAction,
          conditions: [],
        }))
      );
      const merged = [...existing, ...additions].sort((a, b) => {
        const initA = typeof (a as { initiative?: number }).initiative === 'number' ? (a as { initiative: number }).initiative : 0;
        const initB = typeof (b as { initiative?: number }).initiative === 'number' ? (b as { initiative: number }).initiative : 0;
        const nameA = String((a as { name?: string }).name ?? '');
        const nameB = String((b as { name?: string }).name ?? '');
        return initB - initA || nameA.localeCompare(nameB);
      });
      localStorage.setItem(
        COMBAT_TRACKER_KEY,
        JSON.stringify({
          round: Math.max(1, Number(parsed.round) || 1),
          activeIndex: Math.max(0, Number(parsed.activeIndex) || 0),
          combatants: merged,
        })
      );
      setTrackerNotice(true);
      window.setTimeout(() => setTrackerNotice(false), 2000);
    } catch {
      // Ignore storage errors inside restricted frames
    }
  };

  const update = <K extends keyof GeneratorOptions>(key: K, value: GeneratorOptions[K]) => {
    onOptionsChange({ ...options, [key]: value });
  };

  const metaItems = [
    ...(current.sourceBook ? [current.sourceBook] : []),
    ...current.meta,
  ];

  return (
    <div className="space-y-6">
      <BannerArtwork category={category} heading={meta.heading} description={meta.description} />

      {/* Category Filter Toolbar */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#1E2532] pb-5">
        <div className="flex flex-wrap items-end gap-4">
          {category === 'npc' && (
            <>
              <label className="flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
                <span>Preset</span>
                <select
                  value={options.npcPreset}
                  onChange={(e) => update('npcPreset', e.target.value)}
                  className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-sm text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                >
                  <option value="none">None (Custom / Random)</option>
                  {NPC_PRESETS.map((p) => (
                    <option key={p.id} value={p.id}>{p.label}</option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
                <span>Format</span>
                <select
                  value={options.npcStyle}
                  disabled={options.npcPreset !== 'none'}
                  onChange={(e) => update('npcStyle', e.target.value as GeneratorOptions['npcStyle'])}
                  className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-sm text-[#F1F3F5] disabled:opacity-50 focus:border-[#D99B38] focus:outline-none"
                >
                  <option value="phb">PHB Archetype NPC</option>
                  <option value="scum">Scum & Villainy Stat Block</option>
                </select>
              </label>
              <label className="flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
                <span>Species</span>
                <select
                  value={options.npcSpecies}
                  onChange={(e) => update('npcSpecies', e.target.value)}
                  className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-sm text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                >
                  <option value="Any">Any Species</option>
                  {ALL_SPECIES.map((s) => (
                    <option key={s.name} value={s.name}>{s.name}</option>
                  ))}
                </select>
              </label>
              {options.npcStyle === 'phb' && options.npcPreset === 'none' && (
                <label className="flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
                  <span>Class</span>
                  <select
                    value={options.npcClass}
                    onChange={(e) => update('npcClass', e.target.value)}
                    className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-sm text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                  >
                    <option value="Any">Any Class</option>
                    {SW5E_CLASSES.map((c) => (
                      <option key={c.name} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </label>
              )}
              {options.npcPreset === 'none' && (
                <label className="flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
                  <span>Threat Tier</span>
                  <select
                    value={options.npcTier}
                    onChange={(e) => update('npcTier', e.target.value as GeneratorOptions['npcTier'])}
                    className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-sm text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                  >
                    <option value="any">Any Tier</option>
                    <option value="low">Low (CR 1/4 – 1)</option>
                    <option value="mid">Mid (CR 2 – 3)</option>
                    <option value="high">High (CR 5+)</option>
                  </select>
                </label>
              )}
              <label className="flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
                <span>Affiliation</span>
                <select
                  value={options.npcFaction}
                  onChange={(e) => update('npcFaction', e.target.value)}
                  className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-sm text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                >
                  <option value="Any">Any Faction</option>
                  {UNIFIED_FACTIONS.map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </label>
            </>
          )}

          {category === 'planet' && (
            <>
              <label className="flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
                <span>Galactic Region</span>
                <select
                  value={options.planetRegion}
                  onChange={(e) => update('planetRegion', e.target.value)}
                  className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-sm text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                >
                  <option value="Any">Any Region</option>
                  {GALACTIC_REGIONS.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
                <span>Biome</span>
                <select
                  value={options.planetBiome}
                  onChange={(e) => update('planetBiome', e.target.value)}
                  className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-sm text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                >
                  <option value="Any">Any Biome</option>
                  {PLANET_BIOMES.map((b) => (
                    <option key={b.name} value={b.name}>{b.name}</option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
                <span>Controlling Faction</span>
                <select
                  value={options.planetFaction}
                  onChange={(e) => update('planetFaction', e.target.value)}
                  className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-sm text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                >
                  <option value="Any">Any Faction</option>
                  {UNIFIED_FACTIONS.map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
                <span>Hyperlane Route</span>
                <select
                  value={options.planetRoute}
                  onChange={(e) => update('planetRoute', e.target.value)}
                  className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-sm text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                >
                  <option value="Any">Any Route</option>
                  {PLANET_HYPERLANE_CLASSES.map((rt) => (
                    <option key={rt} value={rt}>{rt}</option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
                <span>Security</span>
                <select
                  value={options.planetSecurity}
                  onChange={(e) => update('planetSecurity', e.target.value)}
                  className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-sm text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                >
                  <option value="Any">Any Security</option>
                  {PLANET_SECURITY_LEVELS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
                <span>Starport Class</span>
                <select
                  value={options.planetStarport}
                  onChange={(e) => update('planetStarport', e.target.value)}
                  className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-sm text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                >
                  <option value="Any">Any Starport</option>
                  {PLANET_STARPORT_CLASSES.map((sp) => (
                    <option key={sp} value={sp}>{sp}</option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
                <span>Population</span>
                <select
                  value={options.planetPopulation}
                  onChange={(e) => update('planetPopulation', e.target.value)}
                  className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-sm text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                >
                  <option value="Any">Any Size</option>
                  {PLANET_POP_TIERS.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </label>
            </>
          )}

          {category === 'loot' && (
            <>
              <label className="flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
                <span>Item Type</span>
                <select
                  value={options.lootCategory}
                  onChange={(e) => update('lootCategory', e.target.value as GeneratorOptions['lootCategory'])}
                  className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-sm text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                >
                  <option value="any">Any Category</option>
                  <option value="weapon">Enhanced Weapon</option>
                  <option value="chassis">Modifiable Chassis</option>
                  <option value="armor">Armor & Material</option>
                  <option value="cybernetic">Cybernetic Implant</option>
                </select>
              </label>
              <label className="flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
                <span>Rarity</span>
                <select
                  value={options.lootRarity}
                  onChange={(e) => update('lootRarity', e.target.value as 'any' | EnhancedRarity)}
                  className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-sm text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                >
                  <option value="any">Tier-Scaled</option>
                  {ENHANCED_RARITIES.map((r) => (
                    <option key={r.rarity} value={r.rarity}>{r.rarity}</option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
                <span>Origin</span>
                <select
                  value={options.lootOrigin}
                  onChange={(e) => update('lootOrigin', e.target.value)}
                  className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-sm text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                >
                  <option value="Any">Any Origin</option>
                  {Object.keys(LOOT_ORIGINS)
                    .filter((k) => k !== 'Any')
                    .map((origin) => (
                      <option key={origin} value={origin}>{origin}</option>
                    ))}
                </select>
              </label>
              {(options.lootCategory === 'armor' || options.lootCategory === 'any') && (
                <label className="flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
                  <span>Armor Material</span>
                  <select
                    value={options.lootMaterial}
                    onChange={(e) => update('lootMaterial', e.target.value)}
                    className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-sm text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                  >
                    <option value="Any">Any Material</option>
                    {ARMOR_MATERIALS.map((m) => (
                      <option key={m.name} value={m.name}>{m.name}</option>
                    ))}
                  </select>
                </label>
              )}
              <label className="flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
                <span>Party Tier</span>
                <select
                  value={options.lootTier}
                  onChange={(e) => update('lootTier', e.target.value as GeneratorOptions['lootTier'])}
                  className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-sm text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                >
                  <option value="tier1">Tier 1 (Lv 1–4)</option>
                  <option value="tier2">Tier 2 (Lv 5–10)</option>
                  <option value="tier3">Tier 3 (Lv 11+)</option>
                </select>
              </label>
              <label className="flex h-9 items-center gap-2 rounded-lg border border-[#283141] bg-[#131821] px-3 text-sm text-[#D6DCE5] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={options.lootIncludeRelic}
                  onChange={(e) => update('lootIncludeRelic', e.target.checked)}
                  className="h-4 w-4 accent-[#D99B38]"
                />
                <span>Include clue</span>
              </label>
            </>
          )}

          {category === 'encounter' && (
            <>
              <div className="flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
                <span>Encounter Type</span>
                <div className="flex h-9 items-center gap-1 rounded-lg border border-[#283141] bg-[#0C0F14] p-1">
                  {(
                    [
                      { id: 'combat', label: 'Ground Combat' },
                      { id: 'space', label: 'Space & Travel' },
                      { id: 'travel', label: 'Surface Travel' },
                    ] as const
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => update('encounterMode', mode.id)}
                      className={`h-full rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        options.encounterMode === mode.id
                          ? 'bg-[#1F2735] text-[#F5F6F8]'
                          : 'text-[#8D97A6] hover:text-[#D6DCE5]'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              </div>

              {options.encounterMode === 'combat' && (
                <>
                  <label className="flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
                    <span>Party Size</span>
                    <input
                      type="number"
                      min={1}
                      max={8}
                      value={options.partySize}
                      onChange={(e) => update('partySize', Math.max(1, Math.min(8, Number(e.target.value) || 4)))}
                      className="h-9 w-20 rounded-lg border border-[#283141] bg-[#131821] px-3 font-mono text-sm tabular-nums text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
                    <span>Party Level</span>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={options.partyLevel}
                      onChange={(e) => update('partyLevel', Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
                      className="h-9 w-20 rounded-lg border border-[#283141] bg-[#131821] px-3 font-mono text-sm tabular-nums text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
                    <span>Difficulty</span>
                    <select
                      value={options.encounterDifficulty}
                      onChange={(e) =>
                        update('encounterDifficulty', e.target.value as GeneratorOptions['encounterDifficulty'])
                      }
                      className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-sm text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                    >
                      <option value="easy">Easy</option>
                      <option value="medium">Medium</option>
                      <option value="hard">Hard</option>
                      <option value="deadly">Deadly</option>
                    </select>
                  </label>
                  <label className="flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
                    <span>Encounter Shape</span>
                    <select
                      value={options.encounterShape}
                      onChange={(e) =>
                        update('encounterShape', e.target.value as GeneratorOptions['encounterShape'])
                      }
                      className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-sm text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                    >
                      <option value="auto">Auto (Balanced)</option>
                      <option value="solo">Solo Threat (1)</option>
                      <option value="boss_minions">Boss & Minions</option>
                      <option value="squad">Tactical Squad (3–5)</option>
                      <option value="skirmish">Paired Skirmish (2 Types)</option>
                      <option value="horde">Swarm / Horde (5–8+)</option>
                    </select>
                  </label>
                  <label className="flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
                    <span>Creature Type</span>
                    <select
                      value={options.encounterCreatureType}
                      onChange={(e) =>
                        update(
                          'encounterCreatureType',
                          e.target.value as GeneratorOptions['encounterCreatureType']
                        )
                      }
                      className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-sm text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                    >
                      <option value="Any">Any Type</option>
                      <option value="Trooper / Garrison">Trooper / Garrison</option>
                      <option value="Scum / Syndicate">Scum / Syndicate</option>
                      <option value="Humanoid">Humanoid</option>
                      <option value="Droid">Droid</option>
                      <option value="Beast">Beast</option>
                      <option value="Vehicle / Construct">Vehicle / Construct</option>
                      <option value="Force User">Force User</option>
                      <option value="Swarm">Swarm</option>
                    </select>
                  </label>
                </>
              )}

              {options.encounterMode === 'space' ? (
                <label className="flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
                  <span>Space Region</span>
                  <select
                    value={options.spaceEnv}
                    onChange={(e) => update('spaceEnv', e.target.value)}
                    className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-sm text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                  >
                    <option value="Any">Any Space Zone</option>
                    <option value="Deep Space">Deep Space</option>
                    <option value="Hyperlane">Hyperlane</option>
                    <option value="Orbit">Orbit</option>
                    <option value="Nebula">Nebula</option>
                    <option value="Asteroid Field">Asteroid Field</option>
                  </select>
                </label>
              ) : (
                <label className="flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
                  <span>Environment</span>
                  <select
                    value={options.encounterEnv}
                    onChange={(e) => update('encounterEnv', e.target.value)}
                    className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-sm text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                  >
                    <option value="Spaceport">Spaceport</option>
                    <option value="Underlevel">Underlevel</option>
                    <option value="Cantina">Cantina</option>
                    <option value="Wasteland">Wasteland</option>
                    <option value="Ship">Starship Corridor</option>
                    <option value="Base">Garrison Base</option>
                    <option value="Desert">Desert</option>
                    <option value="Arctic">Arctic</option>
                    <option value="Forest / Jungle">Forest / Jungle</option>
                    <option value="Aquatic / Swamp">Aquatic / Swamp</option>
                    <option value="Dark Side Ruins">Dark Side Ruins</option>
                  </select>
                </label>
              )}
            </>
          )}

          {category === 'starship' && (
            <>
              <label className="flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
                <span>Faction</span>
                <select
                  value={options.shipFaction}
                  onChange={(e) => update('shipFaction', e.target.value)}
                  className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-sm text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                >
                  <option value="Any">Any Faction</option>
                  {Object.keys(FACTION_SHIP_FLAVOR).map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
                <span>Ship Size Class</span>
                <select
                  value={options.shipSize}
                  onChange={(e) => update('shipSize', e.target.value)}
                  className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-sm text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                >
                  <option value="Any">Any Size</option>
                  <option value="Tiny">Tiny (10 Mod Slots)</option>
                  <option value="Small">Small (20 Mod Slots)</option>
                  <option value="Medium">Medium (30 Mod Slots)</option>
                  <option value="Large">Large (50 Mod Slots)</option>
                  <option value="Huge">Huge (60 Mod Slots)</option>
                  <option value="Gargantuan">Gargantuan (70 Mod Slots)</option>
                </select>
              </label>
              <label className="flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
                <span>Shield Profile</span>
                <select
                  value={options.shipShieldType}
                  onChange={(e) => update('shipShieldType', e.target.value)}
                  className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-sm text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                >
                  <option value="Any">Any Profile</option>
                  {SHIELD_PROFILES.map((s) => (
                    <option key={s.name} value={s.name}>{s.name}</option>
                  ))}
                </select>
              </label>
            </>
          )}

          {category === 'power' && (
            <>
              <label className="flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
                <span>Tradition</span>
                <select
                  value={options.powerTradition}
                  onChange={(e) => update('powerTradition', e.target.value as GeneratorOptions['powerTradition'])}
                  className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-sm text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                >
                  <option value="any">Force or Tech</option>
                  <option value="Force">Force Powers</option>
                  <option value="Tech">Tech Powers</option>
                </select>
              </label>
              <label className="flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
                <span>Alignment</span>
                <select
                  value={options.powerAlignment}
                  disabled={options.powerTradition === 'Tech'}
                  onChange={(e) => update('powerAlignment', e.target.value as GeneratorOptions['powerAlignment'])}
                  className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-sm text-[#F1F3F5] disabled:opacity-50 focus:border-[#D99B38] focus:outline-none"
                >
                  <option value="any">Any</option>
                  <option value="Light">Light</option>
                  <option value="Dark">Dark</option>
                  <option value="Universal">Universal</option>
                </select>
              </label>
              <label className="flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
                <span>Power Level</span>
                <select
                  value={options.powerLevelBand}
                  onChange={(e) => update('powerLevelBand', e.target.value as GeneratorOptions['powerLevelBand'])}
                  className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-sm text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                >
                  <option value="any">Any Level</option>
                  <option value="0">At-Will</option>
                  <option value="low">1st – 2nd</option>
                  <option value="mid">3rd – 5th</option>
                  <option value="high">6th – 9th</option>
                </select>
              </label>
              <label className="flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
                <span>Damage Type</span>
                <select
                  value={options.powerDamageType}
                  onChange={(e) => update('powerDamageType', e.target.value)}
                  className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-sm text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                >
                  <option value="Any">Any Damage</option>
                  {SW5E_DAMAGE_TYPES.map((d) => (
                    <option key={d.name} value={d.name}>{d.name}</option>
                  ))}
                </select>
              </label>
            </>
          )}

          {category === 'downtime' && (
            <>
              <label className="flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
                <span>Activity</span>
                <select
                  value={options.downtimeActivity}
                  onChange={(e) => update('downtimeActivity', e.target.value)}
                  className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-sm text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                >
                  <option value="Any">Any Activity</option>
                  {ALL_DOWNTIME_ACTIVITIES.map((d) => (
                    <option key={d.name} value={d.name}>{d.name}</option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
                <span>Client Faction</span>
                <select
                  value={options.downtimeFaction}
                  onChange={(e) => update('downtimeFaction', e.target.value)}
                  className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-sm text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                >
                  <option value="Any">Any Faction</option>
                  {UNIFIED_FACTIONS.map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
                <span>Risk Tier</span>
                <select
                  value={options.downtimeRisk}
                  onChange={(e) => update('downtimeRisk', e.target.value as GeneratorOptions['downtimeRisk'])}
                  className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-sm text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                >
                  <option value="low">Low Risk (DC -2 · 0.75×)</option>
                  <option value="mid">Standard (Trade Hub)</option>
                  <option value="high">High Risk (DC +2 · 1.5×)</option>
                </select>
              </label>
            </>
          )}

          {category === 'cantina' && (
            <>
              <label className="flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
                <span>District Vibe</span>
                <select
                  value={options.cantinaVibe}
                  onChange={(e) => update('cantinaVibe', e.target.value)}
                  className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-sm text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                >
                  <option value="Any">Any Vibe</option>
                  {CANTINA_VIBES_SELECTABLE.map((v) => (
                    <option key={v} value={v}>{v}</option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
                <span>Faction Presence</span>
                <select
                  value={options.cantinaFaction}
                  onChange={(e) => update('cantinaFaction', e.target.value)}
                  className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-sm text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                >
                  <option value="Any">Any Faction</option>
                  {UNIFIED_FACTIONS.map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </label>
            </>
          )}

          {category === 'mandalorian' && (
            <>
              <div className="flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
                <span>Generator Focus</span>
                <div className="flex h-9 items-center gap-1 rounded-lg border border-[#283141] bg-[#0C0F14] p-1">
                  {(
                    [
                      { id: 'loadout', label: 'Solo Loadout' },
                      { id: 'clan', label: 'Clan Profile' },
                      { id: 'squad', label: 'Fireteam (3)' },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => update('mandoFocus', m.id)}
                      className={`h-full rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        options.mandoFocus === m.id
                          ? 'bg-[#1F2735] text-[#F5F6F8]'
                          : 'text-[#8D97A6] hover:text-[#D6DCE5]'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>
              <label className="flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
                <span>Clan</span>
                <select
                  value={options.mandoClan}
                  onChange={(e) => update('mandoClan', e.target.value)}
                  className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-sm text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                >
                  <option value="Any">Any Clan</option>
                  {MANDO_CLAN_NAMES.map((c) => (
                    <option key={c} value={c}>
                      {c === 'Clan Vizsla'
                        ? 'Clan Vizsla (Death Watch / Maul)'
                        : c === 'Clan Ordo'
                          ? 'Clan Ordo (War-Forged)'
                          : c}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
                <span>Creed / Posture</span>
                <select
                  value={options.mandoPosture}
                  onChange={(e) => update('mandoPosture', e.target.value)}
                  className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-sm text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                >
                  <option value="Any">Any Creed</option>
                  {MANDO_POSTURES.map((p) => (
                    <option key={p.id} value={p.id}>{p.label}</option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
                <span>Homeworld / Sector</span>
                <select
                  value={options.mandoHomeworld}
                  onChange={(e) => update('mandoHomeworld', e.target.value)}
                  className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-sm text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                >
                  <option value="Any">Any Mandalorian World</option>
                  {MANDO_HOMEWORLDS.map((w) => (
                    <option key={w} value={w}>{w}</option>
                  ))}
                </select>
              </label>
            </>
          )}

          {category === 'relic' && (
            <>
              <label className="flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
                <span>Alignment</span>
                <select
                  value={options.relicAlignment}
                  onChange={(e) =>
                    update('relicAlignment', e.target.value as GeneratorOptions['relicAlignment'])
                  }
                  className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-sm text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                >
                  <option value="any">Any Alignment</option>
                  <option value="Dark Side">Dark Side</option>
                  <option value="Light Side">Light Side</option>
                  <option value="Neutral / Ancient">Neutral / Ancient</option>
                </select>
              </label>
              <label className="flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
                <span>Relic Form</span>
                <select
                  value={options.relicType}
                  onChange={(e) =>
                    update('relicType', e.target.value as GeneratorOptions['relicType'])
                  }
                  className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-sm text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                >
                  <option value="any">Any Form</option>
                  <option value="Holocron">Holocron</option>
                  <option value="Weapon / Hilt">Weapon / Hilt</option>
                  <option value="Armor / Mask">Armor / Mask</option>
                  <option value="Ritual Artifact">Ritual Artifact</option>
                </select>
              </label>
              <label className="flex flex-col gap-1.5 text-xs text-[#9AA4B2]">
                <span>Era</span>
                <select
                  value={options.relicEra}
                  onChange={(e) => update('relicEra', e.target.value)}
                  className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-sm text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                >
                  <option value="Any">Any Era</option>
                  <option value="SWTOR">Old Republic / SWTOR</option>
                  <option value="KOTOR">KOTOR / Infinite Empire</option>
                  <option value="High Republic">High Republic</option>
                  <option value="EU">Legends / EU</option>
                </select>
              </label>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={onGenerate}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#D99B38] px-5 text-sm font-semibold text-[#0B0E13] transition-colors hover:bg-[#E5AD4D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D99B38] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCw className="h-4 w-4" />
          <span>Generate New</span>
        </button>
      </div>

      {/* Main Generated Result Sheet */}
      <article
        key={`${current.category}-${current.title}-${current.summary.slice(0, 16)}`}
        className="animate-settle rounded-xl border border-[#232B38] bg-[#12161E] overflow-hidden"
      >
        <div className="flex flex-col gap-4 border-b border-[#1E2532] px-6 py-6 md:flex-row md:items-start md:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#D99B38]">{current.subtitle}</p>
            <h2 className="mt-1 font-display text-2xl md:text-3xl font-semibold tracking-tight text-[#F5F6F8]">
              {current.title}
            </h2>
            <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-[#C0C8D4]">
              {current.summary}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#8D97A6]">
              {metaItems.map((item, idx) => (
                <span key={`${item}-${idx}`} className="inline-flex items-center gap-2.5">
                  {idx > 0 && <span aria-hidden="true">·</span>}
                  <span>{item}</span>
                </span>
              ))}
            </div>
            {current.propertyTags && current.propertyTags.length > 0 && (
              <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-[#B3BCC9]">
                <span className="text-[#707A8B]">Properties:</span>
                {current.propertyTags.map((prop, idx) => (
                  <span key={`${prop}-${idx}`} className="inline-flex items-center gap-2">
                    {idx > 0 && <span aria-hidden="true" className="text-[#566071]">/</span>}
                    <span>{prop}</span>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {(category === 'npc' || category === 'mandalorian') && current.enemies && current.enemies.length > 0 && (
              <button
                type="button"
                onClick={handleAddNpcToTracker}
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#2B3444] bg-[#171C26] px-3.5 text-xs font-medium text-[#E5E8EE] transition-colors hover:border-[#3D495F] hover:bg-[#1E2532] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {trackerNotice ? <Check className="h-3.5 w-3.5 text-[#D99B38]" /> : <UserPlus className="h-3.5 w-3.5" />}
                <span>{trackerNotice ? 'Added to Tracker' : 'Add to Tracker'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#2B3444] bg-[#171C26] px-3.5 text-xs font-medium text-[#E5E8EE] transition-colors hover:border-[#3D495F] hover:bg-[#1E2532] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#D99B38]" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Markdown'}</span>
            </button>
            <button
              type="button"
              disabled={isSaving}
              onClick={handleSave}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#D99B38]/40 bg-[#D99B38]/12 px-3.5 text-xs font-medium text-[#F5D28E] transition-colors hover:bg-[#D99B38]/20 disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {savedNotice ? <Check className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
              <span>{savedNotice ? 'Saved' : isSaving ? 'Saving...' : 'Save to Vault'}</span>
            </button>
          </div>
        </div>

        {/* 4-column Numeric Stat Strip */}
        <div className="grid grid-cols-2 divide-y divide-[#1E2532] sm:grid-cols-4 sm:divide-x sm:divide-y-0 border-b border-[#1E2532] bg-[#0F131A]">
          {current.stats.map((stat) => (
            <div key={stat.label} className="px-6 py-4">
              <div className="text-xs text-[#8D97A6]">{stat.label}</div>
              <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#F3F4F6]">
                {stat.value}
              </div>
            </div>
          ))}
        </div>

        {/* Ability Scores Row */}
        {current.abilities && (
          <div className="grid grid-cols-3 sm:grid-cols-6 divide-x divide-[#1E2532] border-b border-[#1E2532]">
            {(['str', 'dex', 'con', 'int', 'wis', 'cha'] as const).map((key) => {
              const score = current.abilities![key];
              return (
                <div key={key} className="px-4 py-3.5 text-center">
                  <div className="text-xs font-medium uppercase text-[#8D97A6]">{key}</div>
                  <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#F1F3F5]">
                    {score} <span className="font-normal text-[#9AA4B2]">({formatMod(score)})</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* SW5E Mechanics / Trait Rows */}
        {current.traitRows && current.traitRows.length > 0 && (
          <div className="border-b border-[#1E2532] px-6 py-4">
            <dl className="divide-y divide-[#1A202B] text-sm">
              {current.traitRows.map((row) => (
                <div key={row.label} className="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2">
                  <dt className="sm:col-span-4 text-xs font-medium text-[#8D97A6]">{row.label}</dt>
                  <dd className="sm:col-span-8 text-sm text-[#E5E8EE]">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        {/* Actions / Weapons / Checks List */}
        {current.actionRows && current.actionRows.length > 0 && (
          <div className="border-b border-[#1E2532] px-6 py-5 space-y-3">
            <h3 className="text-xs font-semibold text-[#D99B38]">
              {category === 'encounter'
                ? 'Skill Checks & DCs'
                : category === 'starship'
                  ? 'Weapons & Hardpoints'
                  : category === 'mandalorian'
                    ? 'Beskar Weapons & Armor Modules'
                    : category === 'relic'
                      ? 'Mechanical Effects & Complications'
                      : 'Actions & Attacks'}
            </h3>
            <div className="divide-y divide-[#1A202B]">
              {current.actionRows.map((action) => (
                <div key={`${action.name}-${action.detail.slice(0, 12)}`} className="py-2.5 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="text-sm font-semibold text-[#F1F3F5]">{action.name}</span>
                    {action.tag && (
                      <span className="font-mono text-xs text-[#8D97A6]">· {action.tag}</span>
                    )}
                  </div>
                  <p className="mt-0.5 text-sm leading-relaxed text-[#B8C1CF]">{action.detail}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Encounter Squad Table */}
        {current.enemies && current.enemies.length > 0 && (
          <div className="border-b border-[#1E2532] overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#1E2532] text-xs font-medium text-[#8D97A6]">
                  <th className="px-6 py-3">Combatant</th>
                  <th className="px-4 py-3 text-right">Qty</th>
                  <th className="px-4 py-3 text-right">CR</th>
                  <th className="px-4 py-3 text-right">XP ea.</th>
                  <th className="px-4 py-3 text-right">AC</th>
                  <th className="px-4 py-3 text-right">HP</th>
                  <th className="px-4 py-3 text-right">Init</th>
                  <th className="px-6 py-3">Signature Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A202B]">
                {current.enemies.map((enemy) => {
                  const dex = enemy.dexMod ?? 0;
                  const initLabel = dex >= 0 ? `+${dex}` : String(dex);
                  return (
                    <tr key={enemy.name} className="hover:bg-[#171C26]/70 transition-colors">
                      <td className="px-6 py-3">
                        <div className="font-medium text-[#F1F3F5]">{enemy.name}</div>
                        <div className="text-xs text-[#8D97A6]">
                          {enemy.role}
                          {enemy.creatureType ? ` · ${enemy.creatureType}` : ''}
                          {enemy.speed ? ` · ${enemy.speed}` : ''}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-[#E5E8EE]">
                        {enemy.count}
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-[#D99B38]">
                        {enemy.cr}
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-[#9AA4B2]">
                        {enemy.xpEach.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-[#E5E8EE]">
                        {enemy.ac}
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-[#E5E8EE]">
                        {enemy.hp}
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-[#69B3A2]">
                        {initLabel}
                      </td>
                      <td className="px-6 py-3 text-xs text-[#C0C8D4] max-w-xs">
                        {enemy.signatureAction}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Structured Details Sections */}
        {current.sections.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y divide-[#1E2532] md:divide-y-0">
            {current.sections.map((section, idx) => (
              <div
                key={section.heading}
                className={`px-6 py-5 ${idx >= 2 ? 'md:border-t md:border-[#1E2532]' : ''} ${idx % 2 === 1 ? 'md:border-l md:border-[#1E2532]' : ''}`}
              >
                <h3 className="text-sm font-semibold text-[#F1F3F5]">{section.heading}</h3>
                {section.body && (
                  <p className="mt-2 text-sm leading-relaxed text-[#B8C1CF]">{section.body}</p>
                )}
                {section.items && (
                  <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-[#B8C1CF]">
                    {section.items.map((item) => (
                      <li key={item} className="flex gap-2.5">
                        <span aria-hidden="true" className="text-[#D99B38]">–</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {section.table && (
                  <dl className="mt-2.5 divide-y divide-[#1A202B] text-sm">
                    {section.table.map((row) => (
                      <div key={row.label} className="flex justify-between gap-4 py-1.5">
                        <dt className="text-[#8D97A6] shrink-0">{row.label}</dt>
                        <dd className="text-right text-[#E5E8EE]">{row.value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            ))}
          </div>
        )}
      </article>

      {category === 'planet' && (
        <SectorMapPanel
          planet={current}
          onJumpToSystem={onJumpToPlanet}
          mapPins={mapPins}
          onAddPin={onAddPin}
          onUpdatePin={onUpdatePin}
          onDeletePin={onDeletePin}
        />
      )}

      {category === 'encounter' && (
        <CombatTracker
          encounterEnemies={current.enemies}
          encounterTitle={current.title}
        />
      )}

      {/* Recent Session Rolls */}
      {sessionHistory.length > 1 && (
        <section className="space-y-3 pt-1">
          <h3 className="text-xs font-medium text-[#8D97A6]">Recent rolls in this session</h3>
          <div className="divide-y divide-[#1E2532] rounded-xl border border-[#232B38] bg-[#10141C]">
            {sessionHistory.slice(0, 5).map((item, idx) => (
              <button
                key={`${item.title}-${idx}`}
                type="button"
                onClick={() => onSelectHistory(item)}
                className={`flex w-full items-center justify-between gap-4 px-5 py-3 text-left transition-colors hover:bg-[#171C26] cursor-pointer ${
                  idx === 0 && item.title === current.title ? 'bg-[#171C26]/60' : ''
                }`}
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium text-[#F1F3F5]">{item.title}</div>
                  <div className="truncate text-xs text-[#8D97A6]">{item.subtitle}</div>
                </div>
                <span className="text-xs text-[#D99B38] whitespace-nowrap shrink-0">View</span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
