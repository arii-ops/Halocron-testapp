import { useEffect, useState, type FormEvent } from 'react';
import { ChevronLeft, ChevronRight, Dices, Plus, RotateCcw, Trash2, Upload } from 'lucide-react';
import type { EncounterEnemy } from '../types';

export interface Combatant {
  id: string;
  name: string;
  side: 'pc' | 'enemy';
  ac: number;
  hp: number;
  maxHp: number;
  initiative: number;
  cr?: string;
  note?: string;
  conditions: string[];
}

interface TrackerState {
  round: number;
  activeIndex: number;
  combatants: Combatant[];
}

const STORAGE_KEY = 'holocron-foundry-combat-tracker-v1';
const CONDITIONS = ['Prone', 'Stunned', 'Ion', 'Cover', 'Frightened', 'Restrained'];

function rollD20(): number {
  return Math.floor(Math.random() * 20) + 1;
}

function loadSavedTracker(): TrackerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<TrackerState>;
      if (Array.isArray(parsed.combatants)) {
        return {
          round: Math.max(1, Number(parsed.round) || 1),
          activeIndex: Math.max(0, Number(parsed.activeIndex) || 0),
          combatants: parsed.combatants,
        };
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return { round: 1, activeIndex: 0, combatants: [] };
}

interface CombatTrackerProps {
  encounterEnemies?: EncounterEnemy[];
  encounterTitle?: string;
}

export function CombatTracker({ encounterEnemies, encounterTitle }: CombatTrackerProps) {
  const [state, setState] = useState<TrackerState>(loadSavedTracker);
  const [newName, setNewName] = useState('');
  const [newSide, setNewSide] = useState<'pc' | 'enemy'>('pc');
  const [newAc, setNewAc] = useState('14');
  const [newHp, setNewHp] = useState('28');
  const [newInit, setNewInit] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const sortList = (list: Combatant[]) =>
    [...list].sort((a, b) => b.initiative - a.initiative || a.name.localeCompare(b.name));

  const handleLoadEncounter = () => {
    if (!encounterEnemies || encounterEnemies.length === 0) return;
    const keepPcs = state.combatants.filter((c) => c.side === 'pc');
    const expanded: Combatant[] = [];
    for (const enemy of encounterEnemies) {
      for (let i = 1; i <= enemy.count; i++) {
        expanded.push({
          id: `en-${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${i}`,
          name: enemy.count > 1 ? `${enemy.name} ${i}` : enemy.name,
          side: 'enemy',
          ac: enemy.ac,
          hp: enemy.hp,
          maxHp: enemy.hp,
          initiative: rollD20() + (enemy.ac >= 15 ? 2 : 1),
          cr: enemy.cr,
          note: enemy.signatureAction,
          conditions: [],
        });
      }
    }
    const merged = sortList([...keepPcs, ...expanded]);
    setState({ round: 1, activeIndex: 0, combatants: merged });
  };

  const handleAddUnit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    const maxHp = Math.max(1, Number.parseInt(newHp, 10) || 10);
    const ac = Math.max(1, Number.parseInt(newAc, 10) || 12);
    const initVal = newInit.trim() !== '' ? Number.parseInt(newInit, 10) || 10 : rollD20();
    const unit: Combatant = {
      id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: trimmed,
      side: newSide,
      ac,
      hp: maxHp,
      maxHp,
      initiative: initVal,
      conditions: [],
    };
    setState((prev) => ({
      ...prev,
      combatants: sortList([...prev.combatants, unit]),
    }));
    setNewName('');
    setNewInit('');
  };

  const adjustHp = (id: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      combatants: prev.combatants.map((c) =>
        c.id === id ? { ...c, hp: Math.max(0, Math.min(c.maxHp + 40, c.hp + delta)) } : c
      ),
    }));
  };

  const updateInit = (id: string, value: number) => {
    setState((prev) => ({
      ...prev,
      combatants: prev.combatants.map((c) => (c.id === id ? { ...c, initiative: value } : c)),
    }));
  };

  const toggleCondition = (id: string, condition: string) => {
    setState((prev) => ({
      ...prev,
      combatants: prev.combatants.map((c) => {
        if (c.id !== id) return c;
        const exists = c.conditions.includes(condition);
        return {
          ...c,
          conditions: exists ? c.conditions.filter((x) => x !== condition) : [...c.conditions, condition],
        };
      }),
    }));
  };

  const removeUnit = (id: string) => {
    setState((prev) => {
      const next = prev.combatants.filter((c) => c.id !== id);
      return {
        ...prev,
        combatants: next,
        activeIndex: next.length === 0 ? 0 : Math.min(prev.activeIndex, next.length - 1),
      };
    });
  };

  const handleSort = () => {
    setState((prev) => ({ ...prev, combatants: sortList(prev.combatants), activeIndex: 0 }));
  };

  const handleRerollEnemies = () => {
    setState((prev) => ({
      ...prev,
      combatants: sortList(
        prev.combatants.map((c) =>
          c.side === 'enemy' ? { ...c, initiative: rollD20() + (c.ac >= 15 ? 2 : 1) } : c
        )
      ),
      activeIndex: 0,
    }));
  };

  const handleNextTurn = () => {
    setState((prev) => {
      if (prev.combatants.length === 0) return prev;
      let nextIdx = prev.activeIndex + 1;
      let nextRound = prev.round;
      if (nextIdx >= prev.combatants.length) {
        nextIdx = 0;
        nextRound += 1;
      }
      return { ...prev, activeIndex: nextIdx, round: nextRound };
    });
  };

  const handlePrevTurn = () => {
    setState((prev) => {
      if (prev.combatants.length === 0) return prev;
      let nextIdx = prev.activeIndex - 1;
      let nextRound = prev.round;
      if (nextIdx < 0) {
        nextIdx = prev.combatants.length - 1;
        nextRound = Math.max(1, nextRound - 1);
      }
      return { ...prev, activeIndex: nextIdx, round: nextRound };
    });
  };

  const handleClearEnemies = () => {
    setState((prev) => {
      const remaining = prev.combatants.filter((c) => c.side === 'pc');
      return { round: 1, activeIndex: 0, combatants: remaining };
    });
  };

  return (
    <section className="rounded-xl border border-[#232B38] bg-[#12161E] overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1E2532] px-6 py-4 bg-[#0F131A]">
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-[#F1F3F5]">Initiative & HP Tracker</h3>
          <p className="text-xs text-[#8D97A6] mt-0.5 tabular-nums">
            Round {state.round} · {state.combatants.length} unit{state.combatants.length === 1 ? '' : 's'} · Saved automatically in browser
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {encounterEnemies && encounterEnemies.length > 0 && (
            <button
              type="button"
              onClick={handleLoadEncounter}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#D99B38]/45 bg-[#D99B38]/12 px-3 text-xs font-medium text-[#F5D28E] hover:bg-[#D99B38]/20 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Load{encounterTitle ? ' Squad' : ' Encounter'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleRerollEnemies}
            disabled={!state.combatants.some((c) => c.side === 'enemy')}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#283141] bg-[#171C26] px-3 text-xs font-medium text-[#E5E8EE] hover:border-[#3D495F] disabled:opacity-45 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Dices className="h-3.5 w-3.5" />
            <span>Roll Enemy Init</span>
          </button>
          <button
            type="button"
            onClick={handleSort}
            disabled={state.combatants.length < 2}
            className="inline-flex h-8 items-center rounded-lg border border-[#283141] bg-[#171C26] px-3 text-xs font-medium text-[#E5E8EE] hover:border-[#3D495F] disabled:opacity-45 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Sort
          </button>
          <div className="flex items-center rounded-lg border border-[#283141] bg-[#171C26] overflow-hidden">
            <button
              type="button"
              onClick={handlePrevTurn}
              disabled={state.combatants.length === 0}
              aria-label="Previous turn"
              className="inline-flex h-8 w-8 items-center justify-center text-[#C0C8D4] hover:bg-[#1E2532] disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNextTurn}
              disabled={state.combatants.length === 0}
              className="inline-flex h-8 items-center gap-1 border-l border-[#283141] px-3 text-xs font-medium text-[#F1F3F5] hover:bg-[#1E2532] disabled:opacity-40 whitespace-nowrap cursor-pointer"
            >
              <span>Next Turn</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Combatants List */}
      {state.combatants.length === 0 ? (
        <div className="px-6 py-8 text-center text-sm text-[#8D97A6]">
          No combatants loaded yet. Click <span className="text-[#F5D28E]">Load Squad</span> above or add your party below to run initiative live.
        </div>
      ) : (
        <div className="divide-y divide-[#1A202B]">
          {state.combatants.map((unit, idx) => {
            const active = idx === state.activeIndex;
            const down = unit.hp <= 0;
            const hpPct = Math.max(0, Math.min(100, Math.round((unit.hp / unit.maxHp) * 100)));
            return (
              <div
                key={unit.id}
                className={`px-5 py-3.5 transition-colors ${
                  active ? 'bg-[#1A2230]' : 'hover:bg-[#161B25]'
                } ${down ? 'opacity-60' : ''}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <input
                      type="number"
                      aria-label={`Initiative for ${unit.name}`}
                      value={unit.initiative}
                      onChange={(e) => updateInit(unit.id, Number(e.target.value) || 0)}
                      className="h-9 w-14 rounded-md border border-[#283141] bg-[#0C0F14] text-center font-mono text-sm font-semibold tabular-nums text-[#D99B38] focus:border-[#D99B38] focus:outline-none shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`truncate text-sm font-semibold ${down ? 'line-through text-[#8D97A6]' : 'text-[#F1F3F5]'}`}>
                          {unit.name}
                        </span>
                        <span className="text-xs text-[#8D97A6]">
                          {unit.side === 'pc' ? 'PC' : 'Enemy'}
                          {unit.cr ? ` · CR ${unit.cr}` : ''} · AC {unit.ac}
                        </span>
                        {active && <span className="text-xs font-medium text-[#D99B38]">· Active Turn</span>}
                      </div>
                      {unit.note && (
                        <p className="mt-0.5 truncate max-w-md text-xs text-[#8D97A6]">{unit.note}</p>
                      )}
                    </div>
                  </div>

                  {/* HP Adjust Controls */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <div className="w-28">
                      <div className="flex justify-between font-mono text-xs tabular-nums text-[#E5E8EE]">
                        <span>HP</span>
                        <span>{unit.hp}/{unit.maxHp}</span>
                      </div>
                      <div className="mt-1 h-1.5 w-full rounded-full bg-[#0C0F14] overflow-hidden">
                        <div
                          className={`h-full transition-all ${
                            hpPct > 50 ? 'bg-[#D99B38]' : hpPct > 20 ? 'bg-[#D97706]' : 'bg-[#DC2626]'
                          }`}
                          style={{ width: `${hpPct}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      {[-5, -1, 1, 5].map((delta) => (
                        <button
                          key={delta}
                          type="button"
                          onClick={() => adjustHp(unit.id, delta)}
                          className="h-7 min-w-[2.1rem] rounded-md border border-[#283141] bg-[#0F131A] px-1.5 font-mono text-xs tabular-nums text-[#E5E8EE] hover:border-[#D99B38] cursor-pointer"
                        >
                          {delta > 0 ? `+${delta}` : delta}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => removeUnit(unit.id)}
                      aria-label={`Remove ${unit.name}`}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#707A8B] hover:text-[#FCA5A5] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Condition Toggles */}
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5 pl-0 sm:pl-[68px]">
                  {CONDITIONS.map((cond) => {
                    const on = unit.conditions.includes(cond);
                    return (
                      <button
                        key={cond}
                        type="button"
                        onClick={() => toggleCondition(unit.id, cond)}
                        className={`rounded px-2 py-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
                          on
                            ? 'bg-[#D99B38]/20 text-[#F5D28E] border border-[#D99B38]/40'
                            : 'bg-[#0F131A] text-[#7E8796] border border-[#1E2532] hover:text-[#C0C8D4]'
                        }`}
                      >
                        {cond}
                      </button>
                    );
                  })}
                  {down && <span className="ml-1 text-[11px] font-medium text-[#FCA5A5]">Down / 0 HP</span>}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Custom PC / Unit Bar */}
      <form
        onSubmit={handleAddUnit}
        className="flex flex-wrap items-end gap-2.5 border-t border-[#1E2532] bg-[#0F131A] px-5 py-4"
      >
        <label className="flex flex-col gap-1 text-[11px] text-[#8D97A6] flex-1 min-w-[150px]">
          <span>Add PC or Enemy</span>
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="e.g. Kalen (PC)"
            className="h-8 rounded-md border border-[#283141] bg-[#131821] px-2.5 text-xs text-[#F1F3F5] placeholder:text-[#667080] focus:border-[#D99B38] focus:outline-none"
          />
        </label>
        <label className="flex flex-col gap-1 text-[11px] text-[#8D97A6]">
          <span>Side</span>
          <select
            value={newSide}
            onChange={(e) => setNewSide(e.target.value as 'pc' | 'enemy')}
            className="h-8 rounded-md border border-[#283141] bg-[#131821] px-2 text-xs text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
          >
            <option value="pc">PC / Ally</option>
            <option value="enemy">Enemy</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-[11px] text-[#8D97A6]">
          <span>AC</span>
          <input
            type="number"
            min={1}
            max={35}
            value={newAc}
            onChange={(e) => setNewAc(e.target.value)}
            className="h-8 w-14 rounded-md border border-[#283141] bg-[#131821] px-2 text-center font-mono text-xs tabular-nums text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
          />
        </label>
        <label className="flex flex-col gap-1 text-[11px] text-[#8D97A6]">
          <span>HP</span>
          <input
            type="number"
            min={1}
            max={999}
            value={newHp}
            onChange={(e) => setNewHp(e.target.value)}
            className="h-8 w-16 rounded-md border border-[#283141] bg-[#131821] px-2 text-center font-mono text-xs tabular-nums text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
          />
        </label>
        <label className="flex flex-col gap-1 text-[11px] text-[#8D97A6]">
          <span>Init</span>
          <input
            type="number"
            value={newInit}
            onChange={(e) => setNewInit(e.target.value)}
            placeholder="Auto"
            className="h-8 w-14 rounded-md border border-[#283141] bg-[#131821] px-2 text-center font-mono text-xs tabular-nums text-[#F1F3F5] placeholder:text-[#667080] focus:border-[#D99B38] focus:outline-none"
          />
        </label>
        <button
          type="submit"
          className="inline-flex h-8 items-center gap-1 rounded-md bg-[#D99B38] px-3 text-xs font-semibold text-[#0B0E13] hover:bg-[#E5AD4D] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add</span>
        </button>

        {state.combatants.some((c) => c.side === 'enemy') && (
          <button
            type="button"
            onClick={handleClearEnemies}
            className="inline-flex h-8 items-center gap-1 rounded-md border border-[#283141] bg-[#171C26] px-2.5 text-xs text-[#9AA4B2] hover:text-[#F1F3F5] whitespace-nowrap shrink-0 cursor-pointer ml-auto"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Clear Enemies</span>
          </button>
        )}
      </form>
    </section>
  );
}
