import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Check, Copy, Download, Pin, Search, Trash2, Upload } from 'lucide-react';
import type { GeneratorCategory, SavedEntry } from '../types';
import { formatMod } from '../lib/generators';

interface VaultViewProps {
  entries: SavedEntry[];
  onUpdate: (id: string, patch: Partial<Pick<SavedEntry, 'notes' | 'pinned' | 'title'>>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onImport: (entries: SavedEntry[]) => Promise<number>;
  onGoToGenerator: (cat: GeneratorCategory) => void;
}

const FILTER_OPTIONS: { value: 'all' | GeneratorCategory; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'npc', label: 'NPCs' },
  { value: 'planet', label: 'Planets' },
  { value: 'loot', label: 'Loot' },
  { value: 'encounter', label: 'Encounters' },
  { value: 'starship', label: 'Starships' },
  { value: 'power', label: 'Powers' },
  { value: 'downtime', label: 'Downtime' },
  { value: 'cantina', label: 'Cantinas' },
  { value: 'mandalorian', label: 'Mandalorian' },
  { value: 'relic', label: 'Relics' },
];

export function VaultView({ entries, onUpdate, onDelete, onImport, onGoToGenerator }: VaultViewProps) {
  const [filter, setFilter] = useState<'all' | GeneratorCategory>('all');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(entries[0]?.id ?? null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState<string>('');
  const [noteSaved, setNoteSaved] = useState(false);
  const [importMessage, setImportMessage] = useState<string>('');
  const fileRef = useRef<HTMLInputElement | null>(null);

  const filtered = entries
    .filter((entry) => {
      if (filter !== 'all' && entry.category !== filter) return false;
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.subtitle.toLowerCase().includes(q) ||
        entry.summary.toLowerCase().includes(q) ||
        entry.notes.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.createdAt.localeCompare(a.createdAt));

  const selected = filtered.find((e) => e.id === selectedId) ?? filtered[0] ?? null;

  useEffect(() => {
    setNoteDraft(selected?.notes ?? '');
    setNoteSaved(false);
  }, [selected?.id, selected?.notes]);

  const handleSelect = (entry: SavedEntry) => {
    setSelectedId(entry.id);
  };

  const handleCopyMarkdown = async (entry: SavedEntry) => {
    try {
      await navigator.clipboard.writeText(entry.markdown);
      setCopiedId(entry.id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Clipboard API fallback ignored inside restricted iframes
    }
  };

  const handleSaveNotes = async () => {
    if (!selected) return;
    await onUpdate(selected.id, { notes: noteDraft });
    setNoteSaved(true);
    window.setTimeout(() => setNoteSaved(false), 1600);
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify({ entries, exportedAt: new Date().toISOString() }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `holocron-vault-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as { entries?: SavedEntry[] } | SavedEntry[];
      const list = Array.isArray(parsed) ? parsed : Array.isArray(parsed.entries) ? parsed.entries : [];
      if (list.length === 0) {
        setImportMessage('No valid entries found in file.');
      } else {
        const count = await onImport(list);
        setImportMessage(`Imported ${count} entries.`);
      }
    } catch {
      setImportMessage('Could not read JSON backup file.');
    }
    e.target.value = '';
    window.setTimeout(() => setImportMessage(''), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-[#1E2532] pb-5 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-semibold tracking-tight text-[#F5F6F8]">
            Saved Vault
          </h1>
          <p className="mt-1.5 text-sm text-[#9AA4B2]">
            {entries.length} saved item{entries.length === 1 ? '' : 's'} stored in your server JSON volume for sharing across Tailscale devices.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {importMessage && <span className="text-xs text-[#D99B38] mr-1">{importMessage}</span>}
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#283141] bg-[#141922] px-3.5 text-xs font-medium text-[#E5E8EE] transition-colors hover:border-[#3D495F] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Import JSON</span>
          </button>
          <button
            type="button"
            onClick={handleExport}
            disabled={entries.length === 0}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#283141] bg-[#141922] px-3.5 text-xs font-medium text-[#E5E8EE] transition-colors hover:border-[#3D495F] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export JSON</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[#1E2532] bg-[#0F131A] p-1">
          {FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setFilter(opt.value)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === opt.value
                  ? 'bg-[#1E2634] text-[#F5F6F8]'
                  : 'text-[#8D97A6] hover:text-[#D6DCE5]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6F798A]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search saved entries..."
            aria-label="Search saved entries"
            className="h-9 w-full rounded-lg border border-[#283141] bg-[#12161E] pl-9 pr-3 text-sm text-[#F1F3F5] placeholder:text-[#6F798A] focus:border-[#D99B38] focus:outline-none"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[#232B38] bg-[#12161E] px-6 py-12 text-center">
          <p className="text-sm text-[#B3BCC9]">
            {entries.length === 0
              ? 'Your campaign vault is empty. Generate an NPC, planet, ship, or encounter and save it here.'
              : 'No saved entries match that filter.'}
          </p>
          <button
            type="button"
            onClick={() => onGoToGenerator('npc')}
            className="mt-4 inline-flex h-9 items-center rounded-lg bg-[#D99B38] px-4 text-xs font-semibold text-[#0B0E13] hover:bg-[#E5AD4D] cursor-pointer"
          >
            Open NPC Generator
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Entry List */}
          <div className="lg:col-span-5 divide-y divide-[#1E2532] rounded-xl border border-[#232B38] bg-[#12161E] overflow-hidden">
            {filtered.map((entry) => {
              const active = selected?.id === entry.id;
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => handleSelect(entry)}
                  className={`flex w-full items-start justify-between gap-3 px-5 py-4 text-left transition-colors cursor-pointer ${
                    active ? 'bg-[#19202B]' : 'hover:bg-[#161C26]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-semibold text-[#F1F3F5]">
                        {entry.title}
                      </span>
                      {entry.pinned && (
                        <Pin className="h-3.5 w-3.5 shrink-0 text-[#D99B38]" aria-label="Pinned" />
                      )}
                    </div>
                    <div className="mt-0.5 truncate text-xs text-[#8D97A6]">{entry.subtitle}</div>
                    <div className="mt-1 text-xs text-[#6F798A] capitalize">
                      {entry.category} · {new Date(entry.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Detail Inspector */}
          {selected && (
            <div className="lg:col-span-7 rounded-xl border border-[#232B38] bg-[#12161E] overflow-hidden">
              <div className="flex flex-col gap-4 border-b border-[#1E2532] px-6 py-5 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="text-xs font-medium text-[#D99B38]">{selected.subtitle}</div>
                  <h2 className="mt-1 font-display text-2xl font-semibold text-[#F5F6F8]">
                    {selected.title}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#C0C8D4]">{selected.summary}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onUpdate(selected.id, { pinned: !selected.pinned })}
                    className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selected.pinned
                        ? 'border-[#D99B38]/50 bg-[#D99B38]/15 text-[#F5D28E]'
                        : 'border-[#283141] bg-[#171C26] text-[#C0C8D4] hover:border-[#3D495F]'
                    }`}
                  >
                    <Pin className="h-3.5 w-3.5" />
                    <span>{selected.pinned ? 'Pinned' : 'Pin'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopyMarkdown(selected)}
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
                    onClick={() => onDelete(selected.id)}
                    aria-label="Delete saved entry"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#283141] bg-[#171C26] text-[#9AA4B2] transition-colors hover:border-[#B91C1C]/60 hover:text-[#FCA5A5] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {selected.stats.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#1E2532] border-b border-[#1E2532] bg-[#0F131A]">
                  {selected.stats.map((s) => (
                    <div key={s.label} className="px-5 py-3.5">
                      <div className="text-xs text-[#8D97A6]">{s.label}</div>
                      <div className="mt-0.5 font-mono text-base font-semibold tabular-nums text-[#F1F3F5]">
                        {s.value}
                      </div>
                    </div>
                  ))}
                </div>
              )}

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

              {selected.sourceBook && (
                <div className="border-b border-[#1E2532] px-6 py-2.5 text-xs text-[#8D97A6]">
                  Source: <span className="text-[#C0C8D4]">{selected.sourceBook}</span>
                  {selected.propertyTags && selected.propertyTags.length > 0 && (
                    <span> · Properties: {selected.propertyTags.join(' / ')}</span>
                  )}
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
                  <h3 className="text-xs font-semibold text-[#D99B38]">Actions & Hardpoints</h3>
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
                          <div key={row.label} className="flex justify-between gap-4 py-1">
                            <dt className="text-[#8D97A6]">{row.label}</dt>
                            <dd className="text-right text-[#E5E8EE]">{row.value}</dd>
                          </div>
                        ))}
                      </dl>
                    )}
                  </div>
                ))}

                {/* GM Notes */}
                <div className="px-6 py-5 bg-[#0F131A]">
                  <label className="block text-xs font-semibold text-[#F1F3F5]" htmlFor="gm-notes">
                    GM Notes
                  </label>
                  <textarea
                    id="gm-notes"
                    rows={3}
                    value={noteDraft}
                    onChange={(e) => {
                      setNoteDraft(e.target.value);
                      setNoteSaved(false);
                    }}
                    placeholder="Add session notes, voice cues, or location tie-ins..."
                    className="mt-2 w-full rounded-lg border border-[#283141] bg-[#131821] px-3 py-2 text-sm text-[#F1F3F5] placeholder:text-[#667080] focus:border-[#D99B38] focus:outline-none"
                  />
                  <div className="mt-2.5 flex items-center justify-end gap-3">
                    {noteSaved && <span className="text-xs text-[#D99B38]">Notes saved</span>}
                    <button
                      type="button"
                      onClick={handleSaveNotes}
                      className="inline-flex h-8 items-center rounded-lg border border-[#D99B38]/40 bg-[#D99B38]/12 px-3.5 text-xs font-medium text-[#F5D28E] hover:bg-[#D99B38]/20 cursor-pointer"
                    >
                      Save Notes
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
