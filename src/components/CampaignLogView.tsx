import { useState, type FormEvent } from 'react';
import { BookMarked, Minus, Plus, Shield, Trash2 } from 'lucide-react';
import type { FactionStanding, SessionLogEntry } from '../types';

interface CampaignLogViewProps {
  factions: FactionStanding[];
  sessions: SessionLogEntry[];
  onAddFaction: (item: { name: string; score: number; note: string }) => Promise<boolean>;
  onUpdateFaction: (id: string, patch: Partial<Pick<FactionStanding, 'name' | 'score' | 'note'>>) => Promise<boolean>;
  onDeleteFaction: (id: string) => Promise<boolean>;
  onAddSession: (item: Omit<SessionLogEntry, 'id' | 'createdAt' | 'updatedAt'>) => Promise<boolean>;
  onUpdateSession: (
    id: string,
    patch: Partial<Omit<SessionLogEntry, 'id' | 'createdAt' | 'updatedAt'>>
  ) => Promise<boolean>;
  onDeleteSession: (id: string) => Promise<boolean>;
}

function getStandingLabel(score: number): { label: string; color: string } {
  if (score <= -4) return { label: 'Hostile', color: 'text-[#F09A91]' };
  if (score <= -2) return { label: 'Rival', color: 'text-[#E3A67D]' };
  if (score === -1) return { label: 'Wary', color: 'text-[#D6B78A]' };
  if (score === 0) return { label: 'Neutral', color: 'text-[#9AA4B2]' };
  if (score === 1) return { label: 'Favorable', color: 'text-[#9AD1C3]' };
  if (score <= 3) return { label: 'Trusted', color: 'text-[#7CC4B3]' };
  return { label: 'Allied', color: 'text-[#D99B38]' };
}

export function CampaignLogView({
  factions,
  sessions,
  onAddFaction,
  onUpdateFaction,
  onDeleteFaction,
  onAddSession,
  onUpdateSession,
  onDeleteSession,
}: CampaignLogViewProps) {
  const [tab, setTab] = useState<'factions' | 'sessions'>('factions');

  // New faction form
  const [newFactionName, setNewFactionName] = useState('');
  const [newFactionScore, setNewFactionScore] = useState(0);
  const [newFactionNote, setNewFactionNote] = useState('');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [savedNoticeId, setSavedNoticeId] = useState<string | null>(null);

  // New / edit session form
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const nextNum = sessions.length > 0 ? Math.max(...sessions.map((s) => s.number)) + 1 : 1;
  const [sessionNumber, setSessionNumber] = useState<string>('');
  const [sessionTitle, setSessionTitle] = useState('');
  const [sessionDate, setSessionDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [sessionLocation, setSessionLocation] = useState('');
  const [sessionGrid, setSessionGrid] = useState('');
  const [sessionNpcs, setSessionNpcs] = useState('');
  const [sessionSummary, setSessionSummary] = useState('');

  const handleCreateFaction = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newFactionName.trim();
    if (!trimmed) return;
    const ok = await onAddFaction({
      name: trimmed,
      score: Math.max(-5, Math.min(5, newFactionScore)),
      note: newFactionNote.trim(),
    });
    if (ok) {
      setNewFactionName('');
      setNewFactionScore(0);
      setNewFactionNote('');
    }
  };

  const handleSaveNote = async (faction: FactionStanding) => {
    const draft = noteDrafts[faction.id] ?? faction.note;
    const ok = await onUpdateFaction(faction.id, { note: draft });
    if (ok) {
      setSavedNoticeId(faction.id);
      window.setTimeout(() => setSavedNoticeId(null), 1500);
    }
  };

  const resetSessionForm = () => {
    setEditingSessionId(null);
    setSessionNumber('');
    setSessionTitle('');
    setSessionDate(new Date().toISOString().slice(0, 10));
    setSessionLocation('');
    setSessionGrid('');
    setSessionNpcs('');
    setSessionSummary('');
  };

  const handleSessionSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const title = sessionTitle.trim();
    if (!title) return;
    const payload = {
      number: Math.max(1, Number(sessionNumber) || nextNum),
      title,
      dateLabel: sessionDate.trim(),
      locationName: sessionLocation.trim(),
      locationGrid: sessionGrid.trim().toUpperCase(),
      npcs: sessionNpcs.trim(),
      summary: sessionSummary.trim(),
    };
    const ok = editingSessionId
      ? await onUpdateSession(editingSessionId, payload)
      : await onAddSession(payload);
    if (ok) resetSessionForm();
  };

  const startEditSession = (entry: SessionLogEntry) => {
    setEditingSessionId(entry.id);
    setSessionNumber(String(entry.number));
    setSessionTitle(entry.title);
    setSessionDate(entry.dateLabel);
    setSessionLocation(entry.locationName);
    setSessionGrid(entry.locationGrid);
    setSessionNpcs(entry.npcs);
    setSessionSummary(entry.summary);
  };

  const sortedSessions = [...sessions].sort(
    (a, b) => b.number - a.number || b.createdAt.localeCompare(a.createdAt)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-[#1E2532] pb-5 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-semibold tracking-tight text-[#F5F6F8]">
            Campaign Log
          </h1>
          <p className="mt-1.5 text-sm text-[#9AA4B2]">
            Track faction standing from <span className="font-mono tabular-nums text-[#E5E8EE]">-5</span> to{' '}
            <span className="font-mono tabular-nums text-[#E5E8EE]">+5</span> and keep session recaps synced in your shared Vault.
          </p>
        </div>

        <div className="flex h-9 items-center gap-1 rounded-lg border border-[#283141] bg-[#0C0F14] p-1 shrink-0">
          <button
            type="button"
            onClick={() => setTab('factions')}
            className={`inline-flex h-full items-center gap-1.5 rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'factions'
                ? 'bg-[#1F2735] text-[#F5F6F8]'
                : 'text-[#8D97A6] hover:text-[#D6DCE5]'
            }`}
          >
            <Shield className={`h-3.5 w-3.5 ${tab === 'factions' ? 'text-[#D99B38]' : ''}`} />
            <span>Faction Standing</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('sessions')}
            className={`inline-flex h-full items-center gap-1.5 rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'sessions'
                ? 'bg-[#1F2735] text-[#F5F6F8]'
                : 'text-[#8D97A6] hover:text-[#D6DCE5]'
            }`}
          >
            <BookMarked className={`h-3.5 w-3.5 ${tab === 'sessions' ? 'text-[#D99B38]' : ''}`} />
            <span>Session Journal</span>
          </button>
        </div>
      </div>

      {tab === 'factions' ? (
        <div className="space-y-6">
          <div className="rounded-xl border border-[#232B38] bg-[#12161E] overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#1E2532] text-xs font-medium text-[#8D97A6]">
                  <th className="px-5 py-3">Faction</th>
                  <th className="px-4 py-3 text-center">Standing</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Campaign Notes</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A202B]">
                {factions.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-sm text-[#8D97A6]">
                      No factions tracked yet. Add one below to begin tracking crew reputation.
                    </td>
                  </tr>
                ) : (
                  factions.map((f) => {
                    const standing = getStandingLabel(f.score);
                    const draftVal = noteDrafts[f.id] ?? f.note;
                    const dirty = draftVal !== f.note;
                    return (
                      <tr key={f.id} className="hover:bg-[#161B24]/70 transition-colors">
                        <td className="px-5 py-3.5 font-medium text-[#F1F3F5] whitespace-nowrap">
                          {f.name}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              type="button"
                              aria-label={`Decrease ${f.name} standing`}
                              disabled={f.score <= -5}
                              onClick={() => onUpdateFaction(f.id, { score: Math.max(-5, f.score - 1) })}
                              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#283141] bg-[#0F131A] text-[#C0C8D4] hover:border-[#3D495F] disabled:opacity-40 cursor-pointer"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-8 text-center font-mono text-sm font-semibold tabular-nums text-[#F5F6F8]">
                              {f.score > 0 ? `+${f.score}` : f.score}
                            </span>
                            <button
                              type="button"
                              aria-label={`Increase ${f.name} standing`}
                              disabled={f.score >= 5}
                              onClick={() => onUpdateFaction(f.id, { score: Math.min(5, f.score + 1) })}
                              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#283141] bg-[#0F131A] text-[#C0C8D4] hover:border-[#3D495F] disabled:opacity-40 cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                        <td className={`px-4 py-3.5 text-xs font-medium whitespace-nowrap ${standing.color}`}>
                          {standing.label}
                        </td>
                        <td className="px-4 py-3.5 min-w-[260px]">
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={draftVal}
                              onChange={(e) =>
                                setNoteDrafts((prev) => ({ ...prev, [f.id]: e.target.value }))
                              }
                              onBlur={() => {
                                if (dirty) handleSaveNote(f);
                              }}
                              placeholder="Debts, contacts, favors, warrants..."
                              aria-label={`Notes for ${f.name}`}
                              className="h-8 w-full rounded-md border border-[#252E3C] bg-[#0D1118] px-2.5 text-xs text-[#E5E8EE] placeholder:text-[#667080] focus:border-[#D99B38] focus:outline-none"
                            />
                            {dirty ? (
                              <button
                                type="button"
                                onClick={() => handleSaveNote(f)}
                                className="h-8 rounded-md border border-[#D99B38]/40 bg-[#D99B38]/12 px-2.5 text-[11px] font-medium text-[#F5D28E] whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                Save
                              </button>
                            ) : savedNoticeId === f.id ? (
                              <span className="text-[11px] text-[#D99B38] whitespace-nowrap shrink-0">
                                Saved
                              </span>
                            ) : null}
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => onDeleteFaction(f.id)}
                            aria-label={`Delete ${f.name}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#283141] bg-[#171C26] text-[#8D97A6] hover:border-[#B91C1C]/60 hover:text-[#FCA5A5] cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <form
            onSubmit={handleCreateFaction}
            className="rounded-xl border border-[#232B38] bg-[#12161E] p-5 flex flex-col gap-3 md:flex-row md:items-end"
          >
            <label className="flex flex-1 flex-col gap-1.5 text-xs text-[#9AA4B2]">
              <span>Add Custom Faction</span>
              <input
                type="text"
                value={newFactionName}
                onChange={(e) => setNewFactionName(e.target.value)}
                placeholder="e.g., Crimson Dawn, Clan Wren, Czerka Corp"
                className="h-9 rounded-lg border border-[#283141] bg-[#0D1118] px-3 text-sm text-[#F1F3F5] placeholder:text-[#667080] focus:border-[#D99B38] focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-xs text-[#9AA4B2] md:w-28">
              <span>Initial Score</span>
              <input
                type="number"
                min={-5}
                max={5}
                value={newFactionScore}
                onChange={(e) => setNewFactionScore(Math.max(-5, Math.min(5, Number(e.target.value) || 0)))}
                className="h-9 rounded-lg border border-[#283141] bg-[#0D1118] px-3 font-mono text-sm tabular-nums text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
              />
            </label>
            <label className="flex flex-1 flex-col gap-1.5 text-xs text-[#9AA4B2]">
              <span>Initial Note</span>
              <input
                type="text"
                value={newFactionNote}
                onChange={(e) => setNewFactionNote(e.target.value)}
                placeholder="Optional starting debt or rumor..."
                className="h-9 rounded-lg border border-[#283141] bg-[#0D1118] px-3 text-sm text-[#F1F3F5] placeholder:text-[#667080] focus:border-[#D99B38] focus:outline-none"
              />
            </label>
            <button
              type="submit"
              className="inline-flex h-9 items-center justify-center rounded-lg bg-[#D99B38] px-4 text-xs font-semibold text-[#0B0E13] hover:bg-[#E5AD4D] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Add Faction
            </button>
          </form>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Session Form */}
          <form
            onSubmit={handleSessionSubmit}
            className="lg:col-span-5 rounded-xl border border-[#232B38] bg-[#12161E] p-5 space-y-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-semibold text-[#F5F6F8]">
                {editingSessionId ? 'Edit Session Entry' : 'Log New Session'}
              </h2>
              {editingSessionId && (
                <button
                  type="button"
                  onClick={resetSessionForm}
                  className="text-xs text-[#9AA4B2] hover:text-[#F5F6F8] cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>

            <div className="grid grid-cols-3 gap-3">
              <label className="flex flex-col gap-1 text-xs text-[#9AA4B2]">
                <span>Session #</span>
                <input
                  type="number"
                  min={1}
                  value={sessionNumber}
                  onChange={(e) => setSessionNumber(e.target.value)}
                  placeholder={String(nextNum)}
                  className="h-9 rounded-lg border border-[#283141] bg-[#0D1118] px-3 font-mono text-sm tabular-nums text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                />
              </label>
              <label className="col-span-2 flex flex-col gap-1 text-xs text-[#9AA4B2]">
                <span>Date</span>
                <input
                  type="date"
                  value={sessionDate}
                  onChange={(e) => setSessionDate(e.target.value)}
                  className="h-9 rounded-lg border border-[#283141] bg-[#0D1118] px-3 text-sm text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1 text-xs text-[#9AA4B2]">
              <span>Title</span>
              <input
                type="text"
                required
                value={sessionTitle}
                onChange={(e) => setSessionTitle(e.target.value)}
                placeholder="e.g., Ambush Beneath Concordia Mine 4"
                className="h-9 rounded-lg border border-[#283141] bg-[#0D1118] px-3 text-sm text-[#F1F3F5] placeholder:text-[#667080] focus:border-[#D99B38] focus:outline-none"
              />
            </label>

            <div className="grid grid-cols-3 gap-3">
              <label className="col-span-2 flex flex-col gap-1 text-xs text-[#9AA4B2]">
                <span>Location</span>
                <input
                  type="text"
                  value={sessionLocation}
                  onChange={(e) => setSessionLocation(e.target.value)}
                  placeholder="Concordia / Nar Shaddaa"
                  className="h-9 rounded-lg border border-[#283141] bg-[#0D1118] px-3 text-sm text-[#F1F3F5] placeholder:text-[#667080] focus:border-[#D99B38] focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1 text-xs text-[#9AA4B2]">
                <span>Grid</span>
                <input
                  type="text"
                  value={sessionGrid}
                  onChange={(e) => setSessionGrid(e.target.value)}
                  placeholder="O-7"
                  className="h-9 rounded-lg border border-[#283141] bg-[#0D1118] px-3 font-mono text-sm uppercase text-[#F1F3F5] placeholder:text-[#667080] focus:border-[#D99B38] focus:outline-none"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1 text-xs text-[#9AA4B2]">
              <span>Key NPCs / Factions</span>
              <input
                type="text"
                value={sessionNpcs}
                onChange={(e) => setSessionNpcs(e.target.value)}
                placeholder="Bo-Katan envoy, TK-418, Hutt broker"
                className="h-9 rounded-lg border border-[#283141] bg-[#0D1118] px-3 text-sm text-[#F1F3F5] placeholder:text-[#667080] focus:border-[#D99B38] focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1 text-xs text-[#9AA4B2]">
              <span>Session Summary & Cliffhanger</span>
              <textarea
                rows={4}
                value={sessionSummary}
                onChange={(e) => setSessionSummary(e.target.value)}
                placeholder="Recap outcomes, loot recovered, credits paid, and unresolved hooks..."
                className="rounded-lg border border-[#283141] bg-[#0D1118] px-3 py-2 text-sm text-[#F1F3F5] placeholder:text-[#667080] focus:border-[#D99B38] focus:outline-none"
              />
            </label>

            <button
              type="submit"
              className="inline-flex h-9 w-full items-center justify-center rounded-lg bg-[#D99B38] px-4 text-xs font-semibold text-[#0B0E13] hover:bg-[#E5AD4D] cursor-pointer"
            >
              {editingSessionId ? 'Update Session' : 'Save Session Recap'}
            </button>
          </form>

          {/* Session Timeline */}
          <div className="lg:col-span-7 space-y-3">
            {sortedSessions.length === 0 ? (
              <div className="rounded-xl border border-[#232B38] bg-[#12161E] px-6 py-12 text-center text-sm text-[#8D97A6]">
                No sessions recorded yet. Log your first session recap on the left.
              </div>
            ) : (
              sortedSessions.map((entry) => (
                <article
                  key={entry.id}
                  className="rounded-xl border border-[#232B38] bg-[#12161E] p-5 space-y-2.5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 text-xs text-[#8D97A6]">
                        <span className="font-mono font-semibold tabular-nums text-[#D99B38]">
                          Session {entry.number}
                        </span>
                        {entry.dateLabel && <span>{entry.dateLabel}</span>}
                        {(entry.locationName || entry.locationGrid) && (
                          <span>
                            {entry.locationName}
                            {entry.locationGrid && (
                              <span className="font-mono text-[#69B3A2]">
                                {entry.locationName ? ` (${entry.locationGrid})` : entry.locationGrid}
                              </span>
                            )}
                          </span>
                        )}
                      </div>
                      <h3 className="mt-1 font-display text-lg font-semibold text-[#F5F6F8]">
                        {entry.title}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEditSession(entry)}
                        className="h-7 rounded-md border border-[#283141] bg-[#171C26] px-2.5 text-xs text-[#C0C8D4] hover:border-[#3D495F] cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSession(entry.id)}
                        aria-label={`Delete Session ${entry.number}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#283141] bg-[#171C26] text-[#8D97A6] hover:border-[#B91C1C]/60 hover:text-[#FCA5A5] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {entry.npcs && (
                    <p className="text-xs text-[#9AA4B2]">
                      <span className="font-medium text-[#C0C8D4]">NPCs / Factions: </span>
                      {entry.npcs}
                    </p>
                  )}
                  {entry.summary && (
                    <p className="text-sm leading-relaxed text-[#C5CCD6] whitespace-pre-line">
                      {entry.summary}
                    </p>
                  )}
                </article>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
