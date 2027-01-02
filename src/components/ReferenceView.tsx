import { useMemo, useState } from 'react';
import { Bookmark, Check, Copy, Search, Swords } from 'lucide-react';
import type { GeneratedPayload, Sw5eSourceBook } from '../types';
import {
  REFERENCE_ENTRIES,
  referenceToPayload,
  type ReferenceCategory,
  type ReferenceEntry,
} from '../lib/sw5e/referenceIndex';
import { SW5E_DAMAGE_TYPES } from '../lib/sw5e/phbData';
import { ENHANCED_RARITIES } from '../lib/sw5e/wretchedData';
import { formatMod } from '../lib/generators';
import { addCreatureToStoredTracker, findCreatureByName } from '../lib/sw5e/combatHelper';

const CATEGORY_TABS: { id: ReferenceCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'species', label: 'Species' },
  { id: 'classes', label: 'Classes' },
  { id: 'backgrounds', label: 'Backgrounds' },
  { id: 'force', label: 'Force' },
  { id: 'tech', label: 'Tech' },
  { id: 'equipment', label: 'Weapons & Armor' },
  { id: 'enhanced', label: 'Enhanced & Cyber' },
  { id: 'starships', label: 'Starships' },
  { id: 'creatures', label: 'Creatures' },
  { id: 'downtime', label: 'Downtime' },
  { id: 'rules', label: 'Rules' },
];

const SOURCE_BOOKS: ('all' | Sw5eSourceBook)[] = [
  'all',
  "Player's Handbook",
  'Scum & Villainy',
  'Starships of the Galaxy',
  'Wretched Hives',
  'Variant Rules',
];

interface ReferenceViewProps {
  onSave: (item: GeneratedPayload) => Promise<boolean>;
  isSaving: boolean;
}

export function ReferenceView({ onSave, isSaving }: ReferenceViewProps) {
  const [category, setCategory] = useState<ReferenceCategory>('all');
  const [sourceFilter, setSourceFilter] = useState<'all' | Sw5eSourceBook>('all');
  const [rarityFilter, setRarityFilter] = useState<string>('all');
  const [alignmentFilter, setAlignmentFilter] = useState<string>('all');
  const [damageFilter, setDamageFilter] = useState<string>('all');
  const [crBand, setCrBand] = useState<string>('all');
  const [search, setSearch] = useState<string>('');
  const [visibleCount, setVisibleCount] = useState<number>(120);
  const [selectedId, setSelectedId] = useState<string>(REFERENCE_ENTRIES[0]?.id ?? '');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [trackerQty, setTrackerQty] = useState<string>('1');
  const [addedToTrackerId, setAddedToTrackerId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return REFERENCE_ENTRIES.filter((entry) => {
      if (category !== 'all' && entry.category !== category) return false;
      if (sourceFilter !== 'all' && entry.sourceBook !== sourceFilter) return false;
      if (rarityFilter !== 'all' && entry.rarity !== rarityFilter) return false;
      if (alignmentFilter !== 'all' && entry.alignment !== alignmentFilter) return false;
      if (damageFilter !== 'all' && entry.damageType !== damageFilter) return false;
      if (crBand !== 'all' && entry.crBand !== crBand) return false;
      if (q && !entry.searchText.includes(q)) return false;
      return true;
    });
  }, [category, sourceFilter, rarityFilter, alignmentFilter, damageFilter, crBand, search]);

  const visibleEntries = useMemo(() => filtered.slice(0, visibleCount), [filtered, visibleCount]);

  const selected: ReferenceEntry | null =
    filtered.find((e) => e.id === selectedId) ?? filtered[0] ?? null;

  const resetSecondaryFilters = () => {
    setRarityFilter('all');
    setAlignmentFilter('all');
    setDamageFilter('all');
    setCrBand('all');
    setVisibleCount(120);
  };

  const handleCategoryChange = (next: ReferenceCategory) => {
    setCategory(next);
    resetSecondaryFilters();
  };

  const handleCopy = async (entry: ReferenceEntry) => {
    try {
      await navigator.clipboard.writeText(entry.markdown);
      setCopiedId(entry.id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Clipboard blocked in sandboxed iframe
    }
  };

  const handleSave = async (entry: ReferenceEntry) => {
    const ok = await onSave(referenceToPayload(entry));
    if (ok) {
      setSavedId(entry.id);
      window.setTimeout(() => setSavedId(null), 1800);
    }
  };

  const handleAddToTracker = (entry: ReferenceEntry) => {
    const tpl = findCreatureByName(entry.title);
    if (!tpl) return;
    const qty = Math.max(1, Math.min(12, Number.parseInt(trackerQty, 10) || 1));
    if (addCreatureToStoredTracker(tpl, qty)) {
      setAddedToTrackerId(entry.id);
      window.setTimeout(() => setAddedToTrackerId(null), 2000);
    }
  };

  const showRarity = category === 'enhanced' || category === 'rules';
  const showAlignment = category === 'force';
  const showDamage = category === 'equipment' || category === 'force' || category === 'tech' || category === 'starships';
  const showCr = category === 'creatures';

  return (
    <div className="space-y-6">
      <div className="border-b border-[#1E2532] pb-5">
        <h1 className="font-display text-2xl md:text-3xl font-semibold tracking-tight text-[#F5F6F8]">
          SW5E Reference Compendium
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm text-[#9AA4B2]">
          Offline, searchable lookup covering {REFERENCE_ENTRIES.length} entries across the Player’s Handbook, Scum & Villainy, Starships of the Galaxy, Wretched Hives, and Variant Rules.
        </p>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[#1E2532] bg-[#0F131A] p-1">
        {CATEGORY_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => handleCategoryChange(tab.id)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              category === tab.id
                ? 'bg-[#1E2634] text-[#F5F6F8]'
                : 'text-[#8D97A6] hover:text-[#D6DCE5]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Search + Contextual Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6F798A]" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setVisibleCount(120);
            }}
            placeholder="Search species, powers, blasters, mods, creatures, feats, downtime..."
            aria-label="Search SW5E reference"
            className="h-9 w-full rounded-lg border border-[#283141] bg-[#12161E] pl-9 pr-3 text-sm text-[#F1F3F5] placeholder:text-[#6F798A] focus:border-[#D99B38] focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter by sourcebook"
          value={sourceFilter}
          onChange={(e) => {
            setSourceFilter(e.target.value as 'all' | Sw5eSourceBook);
            setVisibleCount(120);
          }}
          className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-xs text-[#E5E8EE] focus:border-[#D99B38] focus:outline-none"
        >
          {SOURCE_BOOKS.map((book) => (
            <option key={book} value={book}>
              {book === 'all' ? 'All Sourcebooks' : book}
            </option>
          ))}
        </select>

        {showRarity && (
          <select
            aria-label="Filter by rarity"
            value={rarityFilter}
            onChange={(e) => setRarityFilter(e.target.value)}
            className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-xs text-[#E5E8EE] focus:border-[#D99B38] focus:outline-none"
          >
            <option value="all">All Rarities</option>
            {ENHANCED_RARITIES.map((r) => (
              <option key={r.rarity} value={r.rarity}>{r.rarity}</option>
            ))}
          </select>
        )}

        {showAlignment && (
          <select
            aria-label="Filter by alignment"
            value={alignmentFilter}
            onChange={(e) => setAlignmentFilter(e.target.value)}
            className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-xs text-[#E5E8EE] focus:border-[#D99B38] focus:outline-none"
          >
            <option value="all">All Alignments</option>
            <option value="Light">Light</option>
            <option value="Dark">Dark</option>
            <option value="Universal">Universal</option>
          </select>
        )}

        {showDamage && (
          <select
            aria-label="Filter by damage type"
            value={damageFilter}
            onChange={(e) => setDamageFilter(e.target.value)}
            className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-xs text-[#E5E8EE] focus:border-[#D99B38] focus:outline-none"
          >
            <option value="all">All Damage Types</option>
            {SW5E_DAMAGE_TYPES.map((d) => (
              <option key={d.name} value={d.name}>{d.name}</option>
            ))}
          </select>
        )}

        {showCr && (
          <select
            aria-label="Filter by CR band"
            value={crBand}
            onChange={(e) => setCrBand(e.target.value)}
            className="h-9 rounded-lg border border-[#283141] bg-[#131821] px-3 text-xs text-[#E5E8EE] focus:border-[#D99B38] focus:outline-none"
          >
            <option value="all">All CRs</option>
            <option value="low">CR 1/4 – 1</option>
            <option value="mid">CR 2 – 3</option>
            <option value="high">CR 5+</option>
          </select>
        )}
      </div>

      <div className="text-xs text-[#8D97A6] tabular-nums">
        Showing {filtered.length} of {REFERENCE_ENTRIES.length} entries
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[#232B38] bg-[#12161E] px-6 py-12 text-center">
          <p className="text-sm text-[#B3BCC9]">No SW5E reference entries match your search or filters.</p>
          <button
            type="button"
            onClick={() => {
              setCategory('all');
              setSourceFilter('all');
              setSearch('');
              resetSecondaryFilters();
            }}
            className="mt-4 inline-flex h-9 items-center rounded-lg border border-[#2B3444] bg-[#171C26] px-4 text-xs font-medium text-[#E5E8EE] hover:border-[#3D495F] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Scrollable List */}
          <div className="lg:col-span-5 max-h-[68vh] overflow-y-auto divide-y divide-[#1E2532] rounded-xl border border-[#232B38] bg-[#12161E]">
            {visibleEntries.map((entry) => {
              const active = selected?.id === entry.id;
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => setSelectedId(entry.id)}
                  className={`flex w-full items-start justify-between gap-3 px-5 py-3.5 text-left transition-colors cursor-pointer ${
                    active ? 'bg-[#19202B]' : 'hover:bg-[#161C26]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-[#F1F3F5]">{entry.title}</div>
                    <div className="mt-0.5 truncate text-xs text-[#8D97A6]">{entry.subtitle}</div>
                    <div className="mt-1 text-xs text-[#6F798A]">{entry.sourceBook}</div>
                  </div>
                </button>
              );
            })}
            {filtered.length > visibleEntries.length && (
              <div className="p-3 bg-[#0F131A]">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + 160)}
                  className="w-full h-9 rounded-lg border border-[#283141] bg-[#171C26] text-xs font-medium text-[#E5E8EE] hover:border-[#D99B38]/60 hover:text-[#F5D28E] transition-colors cursor-pointer"
                >
                  Show more ({filtered.length - visibleEntries.length} remaining)
                </button>
              </div>
            )}
          </div>

          {/* Detail Inspector */}
          {selected && (
            <article
              key={selected.id}
              className="animate-settle lg:col-span-7 rounded-xl border border-[#232B38] bg-[#12161E] overflow-hidden lg:sticky lg:top-20"
            >
              <div className="flex flex-col gap-4 border-b border-[#1E2532] px-6 py-5 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="text-xs font-medium text-[#D99B38]">{selected.subtitle}</div>
                  <h2 className="mt-1 font-display text-2xl font-semibold text-[#F5F6F8]">
                    {selected.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#C0C8D4]">{selected.summary}</p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#8D97A6]">
                    <span>{selected.sourceBook}</span>
                    {selected.meta.map((m, i) => (
                      <span key={`${m}-${i}`} className="inline-flex items-center gap-2.5">
                        <span aria-hidden="true">·</span>
                        <span>{m}</span>
                      </span>
                    ))}
                  </div>
                  {selected.propertyTags && selected.propertyTags.length > 0 && (
                    <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-[#B3BCC9]">
                      <span className="text-[#707A8B]">Properties:</span>
                      {selected.propertyTags.map((prop, i) => (
                        <span key={`${prop}-${i}`} className="inline-flex items-center gap-2">
                          {i > 0 && <span aria-hidden="true" className="text-[#566071]">/</span>}
                          <span>{prop}</span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {selected.category === 'creatures' && findCreatureByName(selected.title) && (
                    <div className="inline-flex items-center gap-1">
                      <input
                        type="number"
                        min={1}
                        max={12}
                        aria-label="Quantity to add to combat tracker"
                        value={trackerQty}
                        onChange={(e) => setTrackerQty(e.target.value)}
                        className="h-9 w-12 rounded-lg border border-[#283141] bg-[#0C0F14] text-center font-mono text-xs tabular-nums text-[#F1F3F5] focus:border-[#69B3A2] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddToTracker(selected)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#69B3A2]/45 bg-[#69B3A2]/12 px-3 text-xs font-medium text-[#9CD8CA] hover:bg-[#69B3A2]/22 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {addedToTrackerId === selected.id ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <Swords className="h-3.5 w-3.5" />
                        )}
                        <span>
                          {addedToTrackerId === selected.id ? 'Added to Tracker' : 'Add to Tracker'}
                        </span>
                      </button>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => handleCopy(selected)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#283141] bg-[#171C26] px-3 text-xs font-medium text-[#E5E8EE] hover:border-[#3D495F] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copiedId === selected.id ? (
                      <Check className="h-3.5 w-3.5 text-[#D99B38]" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>{copiedId === selected.id ? 'Copied' : 'Copy'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => handleSave(selected)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D99B38]/40 bg-[#D99B38]/12 px-3 text-xs font-medium text-[#F5D28E] hover:bg-[#D99B38]/20 disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {savedId === selected.id ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Bookmark className="h-3.5 w-3.5" />
                    )}
                    <span>{savedId === selected.id ? 'Saved' : 'Save'}</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#1E2532] border-b border-[#1E2532] bg-[#0F131A]">
                {selected.stats.map((s) => (
                  <div key={s.label} className="px-5 py-3.5">
                    <div className="text-xs text-[#8D97A6]">{s.label}</div>
                    <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#F1F3F5]">
                      {s.value}
                    </div>
                  </div>
                ))}
              </div>

              {selected.abilities && (
                <div className="grid grid-cols-3 sm:grid-cols-6 divide-x divide-[#1E2532] border-b border-[#1E2532]">
                  {(['str', 'dex', 'con', 'int', 'wis', 'cha'] as const).map((k) => {
                    const v = selected.abilities![k];
                    return (
                      <div key={k} className="px-3 py-3 text-center">
                        <div className="text-xs uppercase text-[#8D97A6]">{k}</div>
                        <div className="font-mono text-xs font-semibold tabular-nums text-[#F1F3F5]">
                          {v} ({formatMod(v)})
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {selected.traitRows && selected.traitRows.length > 0 && (
                <div className="border-b border-[#1E2532] px-6 py-4">
                  <dl className="divide-y divide-[#1A202B] text-sm">
                    {selected.traitRows.map((row) => (
                      <div key={row.label} className="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-1.5">
                        <dt className="sm:col-span-4 text-xs text-[#8D97A6]">{row.label}</dt>
                        <dd className="sm:col-span-8 text-xs text-[#E5E8EE]">{row.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}

              {selected.actionRows && selected.actionRows.length > 0 && (
                <div className="border-b border-[#1E2532] px-6 py-4 space-y-2.5">
                  <h3 className="text-xs font-semibold text-[#D99B38]">Actions</h3>
                  {selected.actionRows.map((action) => (
                    <div key={`${action.name}-${action.detail.slice(0, 12)}`}>
                      <div className="text-xs font-semibold text-[#F1F3F5]">
                        {action.name}
                        {action.tag && <span className="font-mono font-normal text-[#8D97A6]"> · {action.tag}</span>}
                      </div>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#B8C1CF]">{action.detail}</p>
                    </div>
                  ))}
                </div>
              )}

              {selected.sections.length > 0 && (
                <div className="divide-y divide-[#1E2532]">
                  {selected.sections.map((sec) => (
                    <div key={sec.heading} className="px-6 py-4">
                      <h3 className="text-xs font-semibold text-[#F1F3F5]">{sec.heading}</h3>
                      {sec.body && <p className="mt-1.5 text-sm leading-relaxed text-[#B8C1CF]">{sec.body}</p>}
                      {sec.items && (
                        <ul className="mt-1.5 space-y-1 text-sm text-[#B8C1CF]">
                          {sec.items.map((item) => (
                            <li key={item} className="flex gap-2">
                              <span aria-hidden="true" className="text-[#D99B38]">–</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                      {sec.table && (
                        <dl className="mt-2 divide-y divide-[#1A202B] text-sm">
                          {sec.table.map((row) => (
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
          )}
        </div>
      )}
    </div>
  );
}
