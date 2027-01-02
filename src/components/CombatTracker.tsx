import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Copy,
  Dices,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Search,
  Swords,
  Trash2,
  Undo2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import type { AbilityScores, EncounterEnemy } from '../types';
import {
  ALL_CREATURES,
  isGenuineForceUser,
  isScumOrSyndicate,
  isTrooperOrGarrison,
} from '../lib/sw5e/fullPools';
import type { ScumStatBlock } from '../lib/sw5e/scumData';
import {
  TRACKER_STORAGE_KEY,
  TRACKER_UPDATED_EVENT,
  buildCombatantsFromCreature,
  rollD20,
  sortCombatants,
  stripTrailingNumber,
  type Combatant,
  type TrackerState,
} from '../lib/sw5e/combatHelper';

export type { Combatant };

interface AttackRollResult {
  actor: string;
  action: string;
  kind: 'hit' | 'damage';
  total: number;
  detail: string;
  tag?: 'crit' | 'fumble';
}

interface ParsedAttack {
  toHit?: number;
  range?: string;
  dmgCount?: number;
  dmgSides?: number;
  dmgMod?: number;
  dmgExpr?: string;
  dmgType?: string;
  avgDmg?: number;
}

function parseAttackDetail(detail: string): ParsedAttack {
  const out: ParsedAttack = {};
  const hitMatch = detail.match(/([+-]\d+)\s*to\s*hit/i);
  if (hitMatch) out.toHit = Number.parseInt(hitMatch[1], 10);

  const rangeMatch = detail.match(/\b(reach|range)\s+([^,.]+(?:\.\s*)?)/i);
  if (rangeMatch) out.range = `${rangeMatch[1]} ${rangeMatch[2].trim()}`;

  const dmgMatch = detail.match(/Hit:\s*(\d+)\s*\((\d+)d(\d+)(?:\s*([+-])\s*(\d+))?\)\s*([a-z]+)?\s*damage/i);
  if (dmgMatch) {
    out.avgDmg = Number.parseInt(dmgMatch[1], 10);
    out.dmgCount = Number.parseInt(dmgMatch[2], 10);
    out.dmgSides = Number.parseInt(dmgMatch[3], 10);
    const sign = dmgMatch[4] === '-' ? -1 : 1;
    out.dmgMod = dmgMatch[5] ? sign * Number.parseInt(dmgMatch[5], 10) : 0;
    out.dmgExpr = `${out.dmgCount}d${out.dmgSides}${out.dmgMod !== 0 ? (out.dmgMod > 0 ? `+${out.dmgMod}` : out.dmgMod) : ''}`;
    out.dmgType = dmgMatch[6] || '';
  } else {
    const looseDmg = detail.match(/(\d+)d(\d+)(?:\s*([+-])\s*(\d+))?\s*([a-z]+)?\s*damage/i);
    if (looseDmg) {
      out.dmgCount = Number.parseInt(looseDmg[1], 10);
      out.dmgSides = Number.parseInt(looseDmg[2], 10);
      const sign = looseDmg[3] === '-' ? -1 : 1;
      out.dmgMod = looseDmg[4] ? sign * Number.parseInt(looseDmg[4], 10) : 0;
      out.dmgExpr = `${out.dmgCount}d${out.dmgSides}${out.dmgMod !== 0 ? (out.dmgMod > 0 ? `+${out.dmgMod}` : out.dmgMod) : ''}`;
      out.dmgType = looseDmg[5] || '';
    }
  }
  return out;
}

function rollDie(sides: number): number {
  return Math.floor(Math.random() * sides) + 1;
}

const STORAGE_KEY = TRACKER_STORAGE_KEY;
const PARTY_PRESET_KEY = 'holocron-foundry-party-preset-v1';
const CONDITIONS = [
  'Prone',
  'Stunned',
  'Ionized',
  'Blinded',
  'Frightened',
  'Restrained',
  'Poisoned',
  'Invisible',
  'Cover',
];

function getInitBonus(c: Pick<Combatant, 'dexMod' | 'ac'>): number {
  if (typeof c.dexMod === 'number' && Number.isFinite(c.dexMod)) return c.dexMod;
  return 0;
}

function formatMod(n: number): string {
  return n >= 0 ? `+${n}` : String(n);
}

const BESTIARY_TYPE_FILTERS = [
  'All',
  'Trooper / Garrison',
  'Scum / Syndicate',
  'Droid',
  'Beast',
  'Force User',
  'Vehicle / Construct',
  'Swarm',
] as const;

function matchesBestiaryType(c: ScumStatBlock, filter: (typeof BESTIARY_TYPE_FILTERS)[number]): boolean {
  if (filter === 'All') return true;
  const ct = c.creatureType.toLowerCase();
  const n = c.name.toLowerCase();
  switch (filter) {
    case 'Trooper / Garrison':
      return isTrooperOrGarrison(c);
    case 'Scum / Syndicate':
      return isScumOrSyndicate(c);
    case 'Droid':
      return ct.includes('droid') || /\bdroid\b/.test(n);
    case 'Beast':
      return ct === 'beast' || (c.role === 'Beast' && !ct.includes('swarm'));
    case 'Force User':
      return isGenuineForceUser(c);
    case 'Vehicle / Construct':
      return (
        ct.includes('construct') ||
        /\b(tank|walker|turret|speeder|at-st|at-at|at-rt|at-te|aat|bomber|vulture|hailfire)\b/.test(n)
      );
    case 'Swarm':
      return ct.includes('swarm') || c.role === 'Swarm';
    default:
      return true;
  }
}

function normalizeCombatant(raw: Combatant): Combatant {
  return {
    ...raw,
    tempHp: Math.max(0, Number(raw.tempHp) || 0),
    conditions: Array.isArray(raw.conditions) ? raw.conditions : [],
    deathSaves: raw.deathSaves
      ? {
          success: Math.max(0, Math.min(3, Number(raw.deathSaves.success) || 0)),
          fail: Math.max(0, Math.min(3, Number(raw.deathSaves.fail) || 0)),
        }
      : { success: 0, fail: 0 },
  };
}

function loadSavedTracker(): TrackerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<TrackerState>;
      if (Array.isArray(parsed.combatants)) {
        const list = parsed.combatants.map(normalizeCombatant);
        return {
          round: Math.max(1, Number(parsed.round) || 1),
          activeIndex: list.length === 0 ? 0 : Math.min(Math.max(0, Number(parsed.activeIndex) || 0), list.length - 1),
          combatants: list,
        };
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return { round: 1, activeIndex: 0, combatants: [] };
}

function loadSavedPartyCount(): number {
  try {
    const raw = localStorage.getItem(PARTY_PRESET_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.length : 0;
  } catch {
    return 0;
  }
}

interface CombatTrackerProps {
  encounterEnemies?: EncounterEnemy[];
  encounterTitle?: string;
}

export function CombatTracker({ encounterEnemies, encounterTitle }: CombatTrackerProps) {
  const [state, setState] = useState<TrackerState>(loadSavedTracker);
  const [undoStack, setUndoStack] = useState<TrackerState[]>([]);
  const [groupInit, setGroupInit] = useState(true);
  const [skipDowned, setSkipDowned] = useState(true);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [editingIds, setEditingIds] = useState<Record<string, boolean>>({});
  const [customAmounts, setCustomAmounts] = useState<Record<string, string>>({});
  const [savedPartyCount, setSavedPartyCount] = useState<number>(loadSavedPartyCount);
  const [feedback, setFeedback] = useState<string>('');
  const [selectedSheetKey, setSelectedSheetKey] = useState<string>('');
  const [lastRoll, setLastRoll] = useState<AttackRollResult | null>(null);

  // Add unplanned unit mode (Reference Bestiary picker vs Custom / PC manual form)
  const [addTab, setAddTab] = useState<'bestiary' | 'manual'>('bestiary');
  const [bestiaryQuery, setBestiaryQuery] = useState('');
  const [bestiaryType, setBestiaryType] = useState<(typeof BESTIARY_TYPE_FILTERS)[number]>('All');
  const [bestiaryCr, setBestiaryCr] = useState<'all' | 'low' | 'mid' | 'high' | 'epic'>('all');
  const [bestiarySide, setBestiarySide] = useState<'enemy' | 'pc'>('enemy');
  const [bestiaryQty, setBestiaryQty] = useState('1');
  const bestiaryInputRef = useRef<HTMLInputElement | null>(null);

  // Add unit form state
  const [newName, setNewName] = useState('');
  const [newSide, setNewSide] = useState<'pc' | 'enemy'>('pc');
  const [newQty, setNewQty] = useState('1');
  const [newAc, setNewAc] = useState('14');
  const [newHp, setNewHp] = useState('28');
  const [newDex, setNewDex] = useState('2');
  const [newInit, setNewInit] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  // Sync if a creature is sent from ReferenceView
  useEffect(() => {
    const onExternalUpdate = () => {
      setState(loadSavedTracker());
    };
    window.addEventListener(TRACKER_UPDATED_EVENT, onExternalUpdate);
    return () => window.removeEventListener(TRACKER_UPDATED_EVENT, onExternalUpdate);
  }, []);

  const bestiaryResults = useMemo(() => {
    const q = bestiaryQuery.trim().toLowerCase();
    return ALL_CREATURES.filter((c) => {
      if (!matchesBestiaryType(c, bestiaryType)) return false;
      if (bestiaryCr === 'low' && c.crNum > 1) return false;
      if (bestiaryCr === 'mid' && (c.crNum < 2 || c.crNum > 4)) return false;
      if (bestiaryCr === 'high' && (c.crNum < 5 || c.crNum > 9)) return false;
      if (bestiaryCr === 'epic' && c.crNum < 10) return false;
      if (q) {
        const hay = `${c.name} ${c.creatureType} ${c.role} cr ${c.cr}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }).sort((a, b) => a.crNum - b.crNum || a.name.localeCompare(b.name));
  }, [bestiaryQuery, bestiaryType, bestiaryCr]);

  const handleAddFromBestiary = (tpl: ScumStatBlock) => {
    const qty = Math.max(1, Math.min(12, Number.parseInt(bestiaryQty, 10) || 1));
    mutateWithUndo((prev) => {
      const activeId = prev.combatants[prev.activeIndex]?.id;
      const added = buildCombatantsFromCreature(tpl, qty, prev.combatants, {
        side: bestiarySide,
        groupInit,
      });
      const merged = sortCombatants([...prev.combatants, ...added]);
      const nextActive = activeId ? Math.max(0, merged.findIndex((c) => c.id === activeId)) : 0;
      return { ...prev, combatants: merged, activeIndex: nextActive };
    });
    if (bestiarySide === 'enemy') setSelectedSheetKey(tpl.name);
    setBestiaryQty('1');
    flash(`Added ${qty}× ${tpl.name}`);
  };

  const jumpToBestiary = () => {
    setAddTab('bestiary');
    window.setTimeout(() => {
      bestiaryInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      bestiaryInputRef.current?.focus();
    }, 40);
  };

  const flash = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => {
      setFeedback((cur) => (cur === msg ? '' : cur));
    }, 2400);
  };

  const pushUndo = (snapshot: TrackerState) => {
    setUndoStack((prev) => [snapshot, ...prev].slice(0, 10));
  };

  const mutateWithUndo = (updater: (prev: TrackerState) => TrackerState) => {
    setState((prev) => {
      pushUndo(prev);
      return updater(prev);
    });
  };

  const handleUndo = () => {
    setUndoStack((prev) => {
      if (prev.length === 0) return prev;
      const [latest, ...rest] = prev;
      setState(latest);
      return rest;
    });
  };

  const sortList = (list: Combatant[]) =>
    [...list].sort(
      (a, b) =>
        b.initiative - a.initiative ||
        getInitBonus(b) - getInitBonus(a) ||
        a.name.localeCompare(b.name)
    );

  const expandEncounter = (existing: Combatant[], useGroup: boolean): Combatant[] => {
    if (!encounterEnemies || encounterEnemies.length === 0) return [];
    const out: Combatant[] = [];
    for (const enemy of encounterEnemies) {
      const existingCount = existing.filter(
        (c) => c.side === 'enemy' && (c.baseName ?? stripTrailingNumber(c.name)) === enemy.name
      ).length;
      const dexMod = typeof enemy.dexMod === 'number' ? enemy.dexMod : 0;
      const sharedRoll = rollD20() + dexMod;
      const totalLabels = existingCount + enemy.count;
      for (let i = 1; i <= enemy.count; i++) {
        const num = existingCount + i;
        out.push({
          id: `en-${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${num}`,
          name: totalLabels > 1 ? `${enemy.name} ${num}` : enemy.name,
          baseName: enemy.name,
          side: 'enemy',
          ac: enemy.ac,
          hp: enemy.hp,
          maxHp: enemy.hp,
          tempHp: 0,
          initiative: useGroup ? sharedRoll : rollD20() + dexMod,
          dexMod,
          cr: enemy.cr,
          speed: enemy.speed,
          size: enemy.size,
          creatureType: enemy.creatureType,
          armorNote: enemy.armorNote,
          hitDice: enemy.hitDice,
          abilities: enemy.abilities,
          skills: enemy.skills,
          resistances: enemy.resistances,
          immunities: enemy.immunities,
          vulnerabilities: enemy.vulnerabilities,
          senses: enemy.senses,
          saves: enemy.saves,
          languages: enemy.languages,
          note: enemy.signatureAction,
          traits: enemy.traits,
          actions: enemy.actions,
          conditions: [],
          concentrating: false,
          deathSaves: { success: 0, fail: 0 },
        });
      }
    }
    return out;
  };

  const handleLoadEncounter = (mode: 'replace' | 'append') => {
    if (!encounterEnemies || encounterEnemies.length === 0) return;
    mutateWithUndo((prev) => {
      if (mode === 'replace') {
        const keepPcs = prev.combatants.filter((c) => c.side === 'pc');
        const expanded = expandEncounter([], groupInit);
        return { round: 1, activeIndex: 0, combatants: sortList([...keepPcs, ...expanded]) };
      }
      const activeId = prev.combatants[prev.activeIndex]?.id;
      const added = expandEncounter(prev.combatants, groupInit);
      const merged = sortList([...prev.combatants, ...added]);
      const nextActive = activeId ? Math.max(0, merged.findIndex((c) => c.id === activeId)) : prev.activeIndex;
      return { ...prev, combatants: merged, activeIndex: nextActive };
    });
    flash(mode === 'replace' ? 'Encounter loaded' : 'Reinforcements added');
  };

  const handleAddUnit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    const maxHp = Math.max(1, Number.parseInt(newHp, 10) || 10);
    const ac = Math.max(1, Number.parseInt(newAc, 10) || 12);
    const dexMod = Number.parseInt(newDex, 10);
    const safeDex = Number.isFinite(dexMod) ? Math.max(-5, Math.min(10, dexMod)) : 0;
    const qty = Math.max(1, Math.min(12, Number.parseInt(newQty, 10) || 1));
    const hasManualInit = newInit.trim() !== '';
    const manualInit = hasManualInit ? Number.parseInt(newInit, 10) || 0 : 0;
    const sharedRoll = rollD20() + safeDex;

    const added: Combatant[] = [];
    for (let i = 1; i <= qty; i++) {
      added.push({
        id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}-${i}`,
        name: qty > 1 ? `${trimmed} ${i}` : trimmed,
        baseName: trimmed,
        side: newSide,
        ac,
        hp: maxHp,
        maxHp,
        tempHp: 0,
        dexMod: safeDex,
        initiative: hasManualInit ? manualInit : groupInit && newSide === 'enemy' ? sharedRoll : rollD20() + safeDex,
        conditions: [],
        concentrating: false,
        deathSaves: { success: 0, fail: 0 },
      });
    }

    mutateWithUndo((prev) => ({
      ...prev,
      combatants: sortList([...prev.combatants, ...added]),
    }));
    setNewName('');
    setNewQty('1');
    setNewInit('');
  };

  const applyDamage = (id: string, amount: number) => {
    const dmg = Math.max(0, Math.round(amount));
    if (dmg === 0) return;
    mutateWithUndo((prev) => ({
      ...prev,
      combatants: prev.combatants.map((c) => {
        if (c.id !== id) return c;
        const temp = c.tempHp ?? 0;
        const absorbed = Math.min(temp, dmg);
        const rem = dmg - absorbed;
        const nextHp = Math.max(0, c.hp - rem);
        // Taking damage while at 0 HP on a PC marks a death save failure (optional convenience kept manual? Better keep manual so crit rules stay clear)
        return { ...c, tempHp: temp - absorbed, hp: nextHp };
      }),
    }));
  };

  const applyHeal = (id: string, amount: number) => {
    const heal = Math.max(0, Math.round(amount));
    if (heal === 0) return;
    mutateWithUndo((prev) => ({
      ...prev,
      combatants: prev.combatants.map((c) => {
        if (c.id !== id) return c;
        const nextHp = Math.min(c.maxHp, c.hp + heal);
        const resetSaves = c.hp <= 0 && nextHp > 0 ? { success: 0, fail: 0 } : c.deathSaves;
        return { ...c, hp: nextHp, deathSaves: resetSaves };
      }),
    }));
  };

  const applyTempHp = (id: string, amount: number) => {
    const temp = Math.max(0, Math.round(amount));
    mutateWithUndo((prev) => ({
      ...prev,
      combatants: prev.combatants.map((c) =>
        c.id === id ? { ...c, tempHp: Math.max(c.tempHp ?? 0, temp) } : c
      ),
    }));
  };

  const adjustHp = (id: string, delta: number) => {
    if (delta < 0) applyDamage(id, Math.abs(delta));
    else applyHeal(id, delta);
  };

  const handleCustomAction = (id: string, kind: 'dmg' | 'heal' | 'temp') => {
    const raw = (customAmounts[id] ?? '').trim();
    const val = Number.parseInt(raw, 10);
    if (!Number.isFinite(val) || val <= 0) return;
    if (kind === 'dmg') applyDamage(id, val);
    else if (kind === 'heal') applyHeal(id, val);
    else applyTempHp(id, val);
    setCustomAmounts((prev) => ({ ...prev, [id]: '' }));
  };

  const updateField = <K extends keyof Combatant>(id: string, key: K, value: Combatant[K]) => {
    setState((prev) => ({
      ...prev,
      combatants: prev.combatants.map((c) => {
        if (c.id !== id) return c;
        const next = { ...c, [key]: value };
        if (key === 'maxHp') {
          const safeMax = Math.max(1, Number(value) || 1);
          next.maxHp = safeMax;
          next.hp = Math.min(next.hp, safeMax);
        }
        return next;
      }),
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

  const toggleConcentration = (id: string) => {
    setState((prev) => ({
      ...prev,
      combatants: prev.combatants.map((c) =>
        c.id === id ? { ...c, concentrating: !c.concentrating } : c
      ),
    }));
  };

  const setDeathSave = (id: string, kind: 'success' | 'fail', count: number) => {
    mutateWithUndo((prev) => ({
      ...prev,
      combatants: prev.combatants.map((c) => {
        if (c.id !== id) return c;
        const cur = c.deathSaves ?? { success: 0, fail: 0 };
        const nextVal = cur[kind] === count ? count - 1 : count;
        return { ...c, deathSaves: { ...cur, [kind]: Math.max(0, Math.min(3, nextVal)) } };
      }),
    }));
  };

  const duplicateUnit = (id: string) => {
    mutateWithUndo((prev) => {
      const idx = prev.combatants.findIndex((c) => c.id === id);
      if (idx === -1) return prev;
      const src = prev.combatants[idx];
      const base = src.baseName ?? stripTrailingNumber(src.name);
      const copyCount = prev.combatants.filter((c) => (c.baseName ?? stripTrailingNumber(c.name)) === base).length;
      const clone: Combatant = {
        ...src,
        id: `dup-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: `${base} ${copyCount + 1}`,
        baseName: base,
        hp: src.maxHp,
        tempHp: 0,
        conditions: [],
        concentrating: false,
        deathSaves: { success: 0, fail: 0 },
      };
      const next = [...prev.combatants];
      next.splice(idx + 1, 0, clone);
      return { ...prev, combatants: next };
    });
  };

  const moveUnit = (id: string, dir: -1 | 1) => {
    setState((prev) => {
      const idx = prev.combatants.findIndex((c) => c.id === id);
      const target = idx + dir;
      if (idx === -1 || target < 0 || target >= prev.combatants.length) return prev;
      const activeId = prev.combatants[prev.activeIndex]?.id;
      const next = [...prev.combatants];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      const nextActive = activeId ? Math.max(0, next.findIndex((c) => c.id === activeId)) : prev.activeIndex;
      return { ...prev, combatants: next, activeIndex: nextActive };
    });
  };

  const removeUnit = (id: string) => {
    mutateWithUndo((prev) => {
      const next = prev.combatants.filter((c) => c.id !== id);
      return {
        ...prev,
        combatants: next,
        activeIndex: next.length === 0 ? 0 : Math.min(prev.activeIndex, next.length - 1),
      };
    });
  };

  const handleSort = () => {
    setState((prev) => {
      const activeId = prev.combatants[prev.activeIndex]?.id;
      const sorted = sortList(prev.combatants);
      const nextActive = activeId ? Math.max(0, sorted.findIndex((c) => c.id === activeId)) : 0;
      return { ...prev, combatants: sorted, activeIndex: nextActive };
    });
  };

  const handleRerollEnemies = () => {
    mutateWithUndo((prev) => {
      const groupRolls = new Map<string, number>();
      const rolled = prev.combatants.map((c) => {
        if (c.side !== 'enemy') return c;
        const bonus = getInitBonus(c);
        if (groupInit) {
          const key = c.baseName ?? stripTrailingNumber(c.name);
          if (!groupRolls.has(key)) groupRolls.set(key, rollD20() + bonus);
          return { ...c, initiative: groupRolls.get(key) ?? rollD20() + bonus };
        }
        return { ...c, initiative: rollD20() + bonus };
      });
      return { ...prev, combatants: sortList(rolled), activeIndex: 0 };
    });
    flash(groupInit ? 'Group initiative rolled' : 'Enemy initiative rolled');
  };

  const stepTurn = (dir: 1 | -1) => {
    setState((prev) => {
      const len = prev.combatants.length;
      if (len === 0) return prev;
      let idx = prev.activeIndex;
      let round = prev.round;

      for (let tries = 0; tries < len; tries++) {
        idx += dir;
        if (idx >= len) {
          idx = 0;
          round += 1;
        } else if (idx < 0) {
          idx = len - 1;
          round = Math.max(1, round - 1);
        }
        const cand = prev.combatants[idx];
        // Skip defeated enemies automatically when enabled; keep stopping on downed PCs for death saves
        if (!skipDowned || cand.side === 'pc' || cand.hp > 0) {
          if (cand.side === 'enemy') {
            setSelectedSheetKey(cand.baseName ?? stripTrailingNumber(cand.name));
          }
          return { ...prev, activeIndex: idx, round };
        }
      }
      return { ...prev, activeIndex: idx, round };
    });
  };

  const handleClearEnemies = () => {
    mutateWithUndo((prev) => ({
      round: 1,
      activeIndex: 0,
      combatants: sortList(prev.combatants.filter((c) => c.side === 'pc')),
    }));
    flash('Cleared enemies');
  };

  const handleSaveParty = () => {
    const pcs = state.combatants.filter((c) => c.side === 'pc');
    if (pcs.length === 0) {
      flash('Add at least one PC first');
      return;
    }
    try {
      localStorage.setItem(PARTY_PRESET_KEY, JSON.stringify(pcs));
      setSavedPartyCount(pcs.length);
      flash(`Saved ${pcs.length} PC${pcs.length === 1 ? '' : 's'}`);
    } catch {
      flash('Could not save party');
    }
  };

  const handleLoadParty = () => {
    try {
      const raw = localStorage.getItem(PARTY_PRESET_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed) || parsed.length === 0) return;
      const pcs: Combatant[] = parsed.map((p: Combatant) => ({
        ...normalizeCombatant(p),
        id: `pc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        side: 'pc',
      }));
      mutateWithUndo((prev) => {
        const enemies = prev.combatants.filter((c) => c.side === 'enemy');
        return { ...prev, combatants: sortList([...pcs, ...enemies]), activeIndex: 0 };
      });
      flash(`Loaded ${pcs.length} PC${pcs.length === 1 ? '' : 's'}`);
    } catch {
      flash('Could not load party');
    }
  };

  // Live tactical summary counts
  const enemies = state.combatants.filter((c) => c.side === 'enemy');
  const pcs = state.combatants.filter((c) => c.side === 'pc');
  const enemiesAlive = enemies.filter((c) => c.hp > 0).length;
  const enemiesDown = enemies.length - enemiesAlive;
  const enemiesHpLeft = enemies.reduce((sum, c) => sum + Math.max(0, c.hp) + (c.tempHp ?? 0), 0);
  const pcsAlive = pcs.filter((c) => c.hp > 0).length;
  const pcsDown = pcs.length - pcsAlive;

  // Build unique enemy stat sheets from loaded enemies (falling back to generated encounter preview)
  interface SheetSource {
    key: string;
    name: string;
    cr?: string;
    ac: number;
    hp: number;
    maxHp: number;
    dexMod: number;
    speed?: string;
    size?: string;
    creatureType?: string;
    armorNote?: string;
    hitDice?: string;
    abilities?: AbilityScores;
    saves?: string;
    skills?: string;
    resistances?: string;
    immunities?: string;
    vulnerabilities?: string;
    senses?: string;
    languages?: string;
    traits?: { name: string; detail: string }[];
    actions?: { name: string; tag?: string; detail: string }[];
    note?: string;
    combatantId?: string;
  }

  const sheetMap = new Map<string, SheetSource>();
  for (const c of enemies) {
    const key = c.baseName ?? stripTrailingNumber(c.name);
    if (!sheetMap.has(key)) {
      sheetMap.set(key, {
        key,
        name: key,
        cr: c.cr,
        ac: c.ac,
        hp: c.hp,
        maxHp: c.maxHp,
        dexMod: getInitBonus(c),
        speed: c.speed,
        size: c.size,
        creatureType: c.creatureType,
        armorNote: c.armorNote,
        hitDice: c.hitDice,
        abilities: c.abilities,
        saves: c.saves,
        skills: c.skills,
        resistances: c.resistances,
        immunities: c.immunities,
        vulnerabilities: c.vulnerabilities,
        senses: c.senses,
        languages: c.languages,
        traits: c.traits,
        actions: c.actions,
        note: c.note,
        combatantId: c.id,
      });
    }
  }
  if (sheetMap.size === 0 && encounterEnemies && encounterEnemies.length > 0) {
    for (const e of encounterEnemies) {
      sheetMap.set(e.name, {
        key: e.name,
        name: e.name,
        cr: e.cr,
        ac: e.ac,
        hp: e.hp,
        maxHp: e.hp,
        dexMod: e.dexMod ?? 0,
        speed: e.speed,
        size: e.size,
        creatureType: e.creatureType,
        armorNote: e.armorNote,
        hitDice: e.hitDice,
        abilities: e.abilities,
        saves: e.saves,
        skills: e.skills,
        resistances: e.resistances,
        immunities: e.immunities,
        vulnerabilities: e.vulnerabilities,
        senses: e.senses,
        languages: e.languages,
        traits: e.traits,
        actions: e.actions,
        note: e.signatureAction,
      });
    }
  }
  const sheetList = Array.from(sheetMap.values());
  const activeUnit = state.combatants[state.activeIndex];
  const activeSheet =
    sheetMap.get(selectedSheetKey) ??
    (activeUnit?.side === 'enemy'
      ? sheetMap.get(activeUnit.baseName ?? stripTrailingNumber(activeUnit.name))
      : undefined) ??
    sheetList[0];

  const handleRollAttack = (actor: string, actionName: string, bonus: number) => {
    const d20 = rollD20();
    const total = d20 + bonus;
    const tag = d20 === 20 ? 'crit' : d20 === 1 ? 'fumble' : undefined;
    setLastRoll({
      actor,
      action: actionName,
      kind: 'hit',
      total,
      detail: `d20 (${d20}) ${bonus >= 0 ? `+ ${bonus}` : `- ${Math.abs(bonus)}`}`,
      tag,
    });
  };

  const handleRollDamage = (actor: string, actionName: string, parsed: ParsedAttack) => {
    if (!parsed.dmgCount || !parsed.dmgSides) return;
    const rolls: number[] = [];
    for (let i = 0; i < parsed.dmgCount; i++) rolls.push(rollDie(parsed.dmgSides));
    const sum = rolls.reduce((a, b) => a + b, 0);
    const mod = parsed.dmgMod ?? 0;
    const total = Math.max(0, sum + mod);
    const modText = mod === 0 ? '' : mod > 0 ? ` + ${mod}` : ` - ${Math.abs(mod)}`;
    setLastRoll({
      actor,
      action: actionName,
      kind: 'damage',
      total,
      detail: `[${rolls.join(', ')}]${modText}${parsed.dmgType ? ` ${parsed.dmgType}` : ''}`,
    });
  };

  return (
    <section className="rounded-xl border border-[#232B38] bg-[#12161E] overflow-hidden">
      {/* Header Toolbar */}
      <div className="border-b border-[#1E2532] bg-[#0F131A] px-5 py-4 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-2.5">
              <h3 className="text-base font-semibold text-[#F1F3F5]">Initiative & Combat Tracker</h3>
              <span className="font-mono text-xs tabular-nums text-[#D99B38]">Round {state.round}</span>
              {feedback && <span className="text-xs text-[#69B3A2]">{feedback}</span>}
            </div>
            <p className="mt-1 text-xs text-[#8D97A6] tabular-nums">
              {enemies.length > 0 || pcs.length > 0 ? (
                <>
                  {enemies.length > 0 && (
                    <span>
                      Enemies: <span className="text-[#E5E8EE]">{enemiesAlive}</span> up
                      {enemiesDown > 0 ? ` / ${enemiesDown} down` : ''} ·{' '}
                      <span className="text-[#E5E8EE]">{enemiesHpLeft}</span> HP left
                    </span>
                  )}
                  {enemies.length > 0 && pcs.length > 0 && <span className="mx-2 text-[#334155]">|</span>}
                  {pcs.length > 0 && (
                    <span>
                      PCs: <span className="text-[#69B3A2]">{pcsAlive}</span> up
                      {pcsDown > 0 ? (
                        <span className="text-[#FCA5A5]"> / {pcsDown} down</span>
                      ) : null}
                    </span>
                  )}
                </>
              ) : (
                'Saved locally in your browser · Load a generated encounter or add your party below.'
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {encounterEnemies && encounterEnemies.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={() => handleLoadEncounter('replace')}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#D99B38]/45 bg-[#D99B38]/12 px-3 text-xs font-medium text-[#F5D28E] hover:bg-[#D99B38]/20 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>{encounterTitle ? 'Replace Enemies' : 'Load Encounter'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleLoadEncounter('append')}
                  disabled={state.combatants.length === 0}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#283141] bg-[#171C26] px-2.5 text-xs font-medium text-[#E5E8EE] hover:border-[#3D495F] disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Wave</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={handleUndo}
              disabled={undoStack.length === 0}
              title="Undo last HP or roster change"
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#283141] bg-[#171C26] px-2.5 text-xs font-medium text-[#E5E8EE] hover:border-[#3D495F] disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Undo2 className="h-3.5 w-3.5" />
              <span>Undo</span>
            </button>
            <div className="flex items-center rounded-lg border border-[#283141] bg-[#171C26] overflow-hidden">
              <button
                type="button"
                onClick={() => stepTurn(-1)}
                disabled={state.combatants.length === 0}
                aria-label="Previous turn"
                className="inline-flex h-8 w-8 items-center justify-center text-[#C0C8D4] hover:bg-[#1E2532] disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => stepTurn(1)}
                disabled={state.combatants.length === 0}
                className="inline-flex h-8 items-center gap-1 border-l border-[#283141] px-3 text-xs font-medium text-[#F1F3F5] hover:bg-[#1E2532] disabled:opacity-40 whitespace-nowrap cursor-pointer"
              >
                <span>Next Turn</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Secondary Tactical Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1A202B] pt-2.5">
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#9AA4B2]">
            <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={groupInit}
                onChange={(e) => setGroupInit(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#D99B38]"
              />
              <span>Group init</span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={skipDowned}
                onChange={(e) => setSkipDowned(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#D99B38]"
              />
              <span>Skip defeated enemies</span>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={jumpToBestiary}
              className="inline-flex h-7 items-center gap-1 rounded-md border border-[#69B3A2]/45 bg-[#69B3A2]/12 px-2.5 text-xs font-medium text-[#9CD8CA] hover:bg-[#69B3A2]/20 whitespace-nowrap cursor-pointer"
            >
              <Search className="h-3 w-3" />
              <span>Add from Bestiary</span>
            </button>
            <button
              type="button"
              onClick={handleRerollEnemies}
              disabled={enemies.length === 0}
              className="inline-flex h-7 items-center gap-1.5 rounded-md border border-[#283141] bg-[#131821] px-2.5 text-xs text-[#C0C8D4] hover:border-[#3D495F] disabled:opacity-40 whitespace-nowrap cursor-pointer"
            >
              <Dices className="h-3 w-3" />
              <span>Roll Enemies</span>
            </button>
            <button
              type="button"
              onClick={handleSort}
              disabled={state.combatants.length < 2}
              className="inline-flex h-7 items-center rounded-md border border-[#283141] bg-[#131821] px-2.5 text-xs text-[#C0C8D4] hover:border-[#3D495F] disabled:opacity-40 whitespace-nowrap cursor-pointer"
            >
              Sort
            </button>
            <button
              type="button"
              onClick={handleSaveParty}
              disabled={pcs.length === 0}
              className="inline-flex h-7 items-center gap-1 rounded-md border border-[#283141] bg-[#131821] px-2.5 text-xs text-[#C0C8D4] hover:border-[#69B3A2]/50 disabled:opacity-40 whitespace-nowrap cursor-pointer"
            >
              <Save className="h-3 w-3" />
              <span>Save Party</span>
            </button>
            {savedPartyCount > 0 && (
              <button
                type="button"
                onClick={handleLoadParty}
                className="inline-flex h-7 items-center gap-1 rounded-md border border-[#69B3A2]/35 bg-[#69B3A2]/10 px-2.5 text-xs text-[#9CD8CA] hover:bg-[#69B3A2]/18 whitespace-nowrap cursor-pointer"
              >
                <Users className="h-3 w-3" />
                <span>Load Party ({savedPartyCount})</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Tracker + Quick Enemy Attacks Sheet */}
      <div className={sheetList.length > 0 ? 'grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_370px] divide-y xl:divide-y-0 xl:divide-x divide-[#1E2532]' : ''}>
        {/* Combatants List */}
        <div className="min-w-0">
          {state.combatants.length === 0 ? (
            <div className="px-6 py-9 text-center text-sm text-[#8D97A6]">
              No combatants loaded yet. Click <span className="text-[#F5D28E]">Replace Enemies</span> above or add your party below.
            </div>
          ) : (
            <div className="divide-y divide-[#1A202B]">
              {state.combatants.map((unit, idx) => {
            const active = idx === state.activeIndex;
            const down = unit.hp <= 0;
            const bloodied = !down && unit.hp <= Math.floor(unit.maxHp / 2);
            const tempHp = unit.tempHp ?? 0;
            const hpPct = Math.max(0, Math.min(100, Math.round((unit.hp / Math.max(1, unit.maxHp)) * 100)));
            const tempPct = Math.max(0, Math.min(100 - hpPct, Math.round((tempHp / Math.max(1, unit.maxHp)) * 100)));
            const isExpanded = Boolean(expandedIds[unit.id]);
            const isEditing = Boolean(editingIds[unit.id]);
            const hasStatCard =
              (unit.actions && unit.actions.length > 0) ||
              (unit.traits && unit.traits.length > 0) ||
              Boolean(unit.speed || unit.creatureType || unit.senses || unit.saves || unit.note);
            const initBonus = getInitBonus(unit);
            const ds = unit.deathSaves ?? { success: 0, fail: 0 };

            return (
              <div
                key={unit.id}
                className={`px-5 py-3.5 transition-colors ${
                  active ? 'bg-[#182130] ring-1 ring-inset ring-[#D99B38]/35' : 'hover:bg-[#161B25]'
                } ${down ? 'opacity-70' : ''}`}
              >
                {/* Top Row: Init, Identity, HP & Quick Controls */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5 min-w-0 flex-1">
                    {/* Init Box + Dex Hint */}
                    <div className="flex flex-col items-center shrink-0">
                      <input
                        type="number"
                        aria-label={`Initiative for ${unit.name}`}
                        value={unit.initiative}
                        onChange={(e) => updateField(unit.id, 'initiative', Number(e.target.value) || 0)}
                        className="h-9 w-14 rounded-md border border-[#283141] bg-[#0C0F14] text-center font-mono text-sm font-semibold tabular-nums text-[#D99B38] focus:border-[#D99B38] focus:outline-none"
                      />
                      <span className="mt-0.5 font-mono text-[10px] text-[#707A8B]">
                        {formatMod(initBonus)}
                      </span>
                    </div>

                    {/* Name / Meta / Quick Status */}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span
                          className={`truncate text-sm font-semibold ${
                            down
                              ? 'line-through text-[#8D97A6]'
                              : unit.side === 'pc'
                                ? 'text-[#9CD8CA]'
                                : 'text-[#F1F3F5]'
                          }`}
                        >
                          {unit.name}
                        </span>
                        <span className="text-xs text-[#8D97A6]">
                          {unit.side === 'pc' ? 'PC' : 'Enemy'}
                          {unit.cr ? ` · CR ${unit.cr}` : ''} · AC {unit.ac}
                          {unit.speed ? ` · ${unit.speed}` : ''}
                        </span>
                        {active && (
                          <span className="text-[11px] font-semibold uppercase tracking-wide text-[#D99B38]">
                            Active Turn
                          </span>
                        )}
                        {bloodied && (
                          <span className="text-[11px] font-medium text-[#F59E0B]">Bloodied</span>
                        )}
                        {down && (
                          <span className="text-[11px] font-medium text-[#FCA5A5]">
                            {unit.side === 'pc' ? 'Down / Death Saves' : 'Defeated'}
                          </span>
                        )}
                        {unit.concentrating && (
                          <span className="text-[11px] font-medium text-[#69B3A2]">Conc.</span>
                        )}
                        {unit.side === 'enemy' && (
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedSheetKey(unit.baseName ?? stripTrailingNumber(unit.name))
                            }
                            className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
                              activeSheet?.key === (unit.baseName ?? stripTrailingNumber(unit.name))
                                ? 'border-[#D99B38]/55 bg-[#D99B38]/15 text-[#F5D28E]'
                                : 'border-[#283141] bg-[#0F131A] text-[#9AA4B2] hover:border-[#D99B38]/40 hover:text-[#F1F3F5]'
                            }`}
                          >
                            <Swords className="h-3 w-3" />
                            <span>Attacks</span>
                          </button>
                        )}
                      </div>
                      {unit.note && !isExpanded && (
                        <p className="mt-0.5 truncate max-w-lg text-xs text-[#8D97A6]">{unit.note}</p>
                      )}
                    </div>
                  </div>

                  {/* HP Bar + Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <div className="w-32">
                      <div className="flex justify-between font-mono text-xs tabular-nums text-[#E5E8EE]">
                        <span>HP</span>
                        <span>
                          {unit.hp}/{unit.maxHp}
                          {tempHp > 0 && <span className="text-[#69B3A2]"> (+{tempHp})</span>}
                        </span>
                      </div>
                      <div className="mt-1 flex h-1.5 w-full rounded-full bg-[#0C0F14] overflow-hidden">
                        <div
                          className={`h-full transition-all ${
                            hpPct > 50 ? 'bg-[#D99B38]' : hpPct > 20 ? 'bg-[#D97706]' : 'bg-[#DC2626]'
                          }`}
                          style={{ width: `${hpPct}%` }}
                        />
                        {tempPct > 0 && (
                          <div className="h-full bg-[#69B3A2] transition-all" style={{ width: `${tempPct}%` }} />
                        )}
                      </div>
                    </div>

                    {/* Quick +/- Adjustments */}
                    <div className="flex items-center gap-1">
                      {[-10, -5, -1, 1, 5, 10].map((delta) => (
                        <button
                          key={delta}
                          type="button"
                          onClick={() => adjustHp(unit.id, delta)}
                          className={`h-7 min-w-[2rem] rounded-md border bg-[#0F131A] px-1 font-mono text-[11px] tabular-nums cursor-pointer ${
                            delta < 0
                              ? 'border-[#3A2424] text-[#FCA5A5] hover:border-[#DC2626]'
                              : 'border-[#1F3430] text-[#9CD8CA] hover:border-[#69B3A2]'
                          }`}
                        >
                          {delta > 0 ? `+${delta}` : delta}
                        </button>
                      ))}
                    </div>

                    {/* Row Utility Icons */}
                    <div className="flex items-center gap-0.5 pl-1">
                      <button
                        type="button"
                        onClick={() => moveUnit(unit.id, -1)}
                        disabled={idx === 0}
                        aria-label={`Move ${unit.name} up`}
                        className="inline-flex h-7 w-6 items-center justify-center rounded text-[#707A8B] hover:text-[#F1F3F5] disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveUnit(unit.id, 1)}
                        disabled={idx === state.combatants.length - 1}
                        aria-label={`Move ${unit.name} down`}
                        className="inline-flex h-7 w-6 items-center justify-center rounded text-[#707A8B] hover:text-[#F1F3F5] disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingIds((prev) => ({ ...prev, [unit.id]: !prev[unit.id] }))}
                        aria-label={`Edit ${unit.name}`}
                        title="Edit name, AC, Max HP, Dex"
                        className={`inline-flex h-7 w-6 items-center justify-center rounded cursor-pointer ${
                          isEditing ? 'text-[#D99B38]' : 'text-[#707A8B] hover:text-[#F1F3F5]'
                        }`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => duplicateUnit(unit.id)}
                        aria-label={`Duplicate ${unit.name}`}
                        title="Duplicate unit"
                        className="inline-flex h-7 w-6 items-center justify-center rounded text-[#707A8B] hover:text-[#F1F3F5] cursor-pointer"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setExpandedIds((prev) => ({ ...prev, [unit.id]: !prev[unit.id] }))}
                        aria-label={`Toggle details for ${unit.name}`}
                        title={hasStatCard ? 'Stat block & notes' : 'GM notes'}
                        className={`inline-flex h-7 w-6 items-center justify-center rounded cursor-pointer ${
                          isExpanded ? 'text-[#D99B38]' : 'text-[#707A8B] hover:text-[#F1F3F5]'
                        }`}
                      >
                        {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeUnit(unit.id)}
                        aria-label={`Remove ${unit.name}`}
                        className="inline-flex h-7 w-6 items-center justify-center rounded text-[#707A8B] hover:text-[#FCA5A5] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Inline Custom Damage / Heal / Temp HP & Death Saves */}
                <div className="mt-2.5 flex flex-wrap items-center gap-3 pl-0 sm:pl-[66px]">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleCustomAction(unit.id, 'dmg');
                    }}
                    className="flex items-center gap-1"
                  >
                    <input
                      type="number"
                      min={1}
                      max={999}
                      placeholder="Amt"
                      aria-label={`Custom HP amount for ${unit.name}`}
                      value={customAmounts[unit.id] ?? ''}
                      onChange={(e) =>
                        setCustomAmounts((prev) => ({ ...prev, [unit.id]: e.target.value }))
                      }
                      className="h-7 w-14 rounded-md border border-[#283141] bg-[#0C0F14] px-2 text-center font-mono text-xs tabular-nums text-[#F1F3F5] placeholder:text-[#5C6675] focus:border-[#D99B38] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="h-7 rounded-md border border-[#3A2424] bg-[#1D1214] px-2 text-[11px] font-medium text-[#FCA5A5] hover:border-[#DC2626] cursor-pointer"
                    >
                      Dmg
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCustomAction(unit.id, 'heal')}
                      className="h-7 rounded-md border border-[#1F3430] bg-[#101C1A] px-2 text-[11px] font-medium text-[#9CD8CA] hover:border-[#69B3A2] cursor-pointer"
                    >
                      Heal
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCustomAction(unit.id, 'temp')}
                      className="h-7 rounded-md border border-[#283141] bg-[#131821] px-2 text-[11px] font-medium text-[#B8C1CF] hover:border-[#69B3A2] cursor-pointer"
                    >
                      +Temp
                    </button>
                  </form>

                  {/* PC Death Saves when at 0 HP */}
                  {unit.side === 'pc' && down && (
                    <div className="flex items-center gap-3 rounded-md border border-[#283141] bg-[#0C0F14] px-2.5 py-1 text-[11px]">
                      <div className="flex items-center gap-1">
                        <span className="text-[#69B3A2] mr-0.5">Save</span>
                        {[1, 2, 3].map((n) => (
                          <button
                            key={n}
                            type="button"
                            aria-label={`Death save success ${n} for ${unit.name}`}
                            onClick={() => setDeathSave(unit.id, 'success', n)}
                            className={`h-3.5 w-3.5 rounded-sm border cursor-pointer ${
                              ds.success >= n
                                ? 'border-[#69B3A2] bg-[#69B3A2]'
                                : 'border-[#334155] bg-transparent'
                            }`}
                          />
                        ))}
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-[#FCA5A5] mr-0.5">Fail</span>
                        {[1, 2, 3].map((n) => (
                          <button
                            key={n}
                            type="button"
                            aria-label={`Death save failure ${n} for ${unit.name}`}
                            onClick={() => setDeathSave(unit.id, 'fail', n)}
                            className={`h-3.5 w-3.5 rounded-sm border cursor-pointer ${
                              ds.fail >= n
                                ? 'border-[#DC2626] bg-[#DC2626]'
                                : 'border-[#334155] bg-transparent'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Condition Chips */}
                  <div className="flex flex-wrap items-center gap-1">
                    <button
                      type="button"
                      onClick={() => toggleConcentration(unit.id)}
                      className={`rounded px-2 py-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
                        unit.concentrating
                          ? 'bg-[#69B3A2]/20 text-[#9CD8CA] border border-[#69B3A2]/45'
                          : 'bg-[#0F131A] text-[#7E8796] border border-[#1E2532] hover:text-[#C0C8D4]'
                      }`}
                    >
                      Conc.
                    </button>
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
                  </div>
                </div>

                {/* Inline Unit Editor */}
                {isEditing && (
                  <div className="mt-3 flex flex-wrap items-end gap-2 rounded-lg border border-[#283141] bg-[#0C0F14] p-3 sm:ml-[66px]">
                    <label className="flex flex-col gap-1 text-[11px] text-[#8D97A6] flex-1 min-w-[140px]">
                      <span>Name</span>
                      <input
                        type="text"
                        value={unit.name}
                        onChange={(e) => updateField(unit.id, 'name', e.target.value)}
                        className="h-7 rounded border border-[#283141] bg-[#131821] px-2 text-xs text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1 text-[11px] text-[#8D97A6]">
                      <span>AC</span>
                      <input
                        type="number"
                        value={unit.ac}
                        onChange={(e) => updateField(unit.id, 'ac', Math.max(1, Number(e.target.value) || 1))}
                        className="h-7 w-14 rounded border border-[#283141] bg-[#131821] px-2 text-center font-mono text-xs text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1 text-[11px] text-[#8D97A6]">
                      <span>Max HP</span>
                      <input
                        type="number"
                        value={unit.maxHp}
                        onChange={(e) => updateField(unit.id, 'maxHp', Math.max(1, Number(e.target.value) || 1))}
                        className="h-7 w-16 rounded border border-[#283141] bg-[#131821] px-2 text-center font-mono text-xs text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1 text-[11px] text-[#8D97A6]">
                      <span>Temp HP</span>
                      <input
                        type="number"
                        min={0}
                        value={tempHp}
                        onChange={(e) => updateField(unit.id, 'tempHp', Math.max(0, Number(e.target.value) || 0))}
                        className="h-7 w-16 rounded border border-[#283141] bg-[#131821] px-2 text-center font-mono text-xs text-[#69B3A2] focus:border-[#69B3A2] focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1 text-[11px] text-[#8D97A6]">
                      <span>Dex Mod</span>
                      <input
                        type="number"
                        min={-5}
                        max={10}
                        value={initBonus}
                        onChange={(e) => updateField(unit.id, 'dexMod', Number(e.target.value) || 0)}
                        className="h-7 w-14 rounded border border-[#283141] bg-[#131821] px-2 text-center font-mono text-xs text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => setEditingIds((prev) => ({ ...prev, [unit.id]: false }))}
                      className="h-7 rounded border border-[#283141] bg-[#171C26] px-2.5 text-xs text-[#E5E8EE] hover:border-[#D99B38] cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                )}

                {/* Expandable Stat Card & Notes Drawer */}
                {isExpanded && (
                  <div className="mt-3 space-y-3 rounded-lg border border-[#232B38] bg-[#0C0F14] p-4 text-xs sm:ml-[66px]">
                    {(unit.size || unit.creatureType || unit.speed || unit.saves || unit.senses) && (
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-[#9AA4B2] border-b border-[#1A202B] pb-2">
                        {(unit.size || unit.creatureType) && (
                          <span>
                            <span className="text-[#6E7888]">Type:</span>{' '}
                            <span className="text-[#E5E8EE]">
                              {[unit.size, unit.creatureType].filter(Boolean).join(' ')}
                            </span>
                          </span>
                        )}
                        {unit.speed && (
                          <span>
                            <span className="text-[#6E7888]">Speed:</span>{' '}
                            <span className="text-[#E5E8EE]">{unit.speed}</span>
                          </span>
                        )}
                        {unit.saves && (
                          <span>
                            <span className="text-[#6E7888]">Saves:</span>{' '}
                            <span className="text-[#E5E8EE]">{unit.saves}</span>
                          </span>
                        )}
                        {unit.senses && (
                          <span>
                            <span className="text-[#6E7888]">Senses:</span>{' '}
                            <span className="text-[#E5E8EE]">{unit.senses}</span>
                          </span>
                        )}
                      </div>
                    )}

                    {unit.traits && unit.traits.length > 0 && (
                      <div className="space-y-1">
                        <div className="text-[11px] font-semibold uppercase tracking-wide text-[#8D97A6]">
                          Traits
                        </div>
                        {unit.traits.map((t) => (
                          <p key={t.name} className="leading-relaxed text-[#B8C1CF]">
                            <span className="font-semibold text-[#F1F3F5]">{t.name}.</span> {t.detail}
                          </p>
                        ))}
                      </div>
                    )}

                    {unit.actions && unit.actions.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="text-[11px] font-semibold uppercase tracking-wide text-[#D99B38]">
                          Actions
                        </div>
                        {unit.actions.map((a) => (
                          <p key={`${a.name}-${a.detail.slice(0, 12)}`} className="leading-relaxed text-[#C0C8D4]">
                            <span className="font-semibold text-[#F1F3F5]">{a.name}</span>
                            {a.tag ? <span className="text-[#7E8796]"> ({a.tag})</span> : null}
                            {': '}
                            {a.detail}
                          </p>
                        ))}
                      </div>
                    )}

                    <label className="flex flex-col gap-1 text-[11px] text-[#8D97A6] pt-1">
                      <span>GM Note</span>
                      <input
                        type="text"
                        value={unit.note ?? ''}
                        onChange={(e) => updateField(unit.id, 'note', e.target.value)}
                        placeholder="Cover status, target priority, spell slots..."
                        className="h-8 rounded-md border border-[#283141] bg-[#131821] px-2.5 text-xs text-[#F1F3F5] placeholder:text-[#5C6675] focus:border-[#D99B38] focus:outline-none"
                      />
                    </label>
                  </div>
                )}
              </div>
            );
          })}
            </div>
          )}
        </div>

        {/* Dedicated Enemy Attacks & Reference Sheet Panel */}
        {sheetList.length > 0 && activeSheet && (
          <aside className="bg-[#0E1218] p-4 space-y-3.5 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#D99B38]">
                <Swords className="h-3.5 w-3.5" />
                <span>Enemy Attacks & Sheet</span>
              </div>
              {enemies.length === 0 && (
                <span className="text-[11px] text-[#7E8796]">Preview</span>
              )}
            </div>

            {/* Quick Enemy Type Tabs */}
            {sheetList.length > 1 && (
              <div className="flex flex-wrap gap-1.5">
                {sheetList.map((s) => {
                  const isSel = s.key === activeSheet.key;
                  return (
                    <button
                      key={s.key}
                      type="button"
                      onClick={() => setSelectedSheetKey(s.key)}
                      className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                        isSel
                          ? 'border-[#D99B38]/55 bg-[#D99B38]/15 text-[#F5D28E]'
                          : 'border-[#232B38] bg-[#141922] text-[#9AA4B2] hover:text-[#F1F3F5]'
                      }`}
                    >
                      {s.name}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Latest Attack / Damage Roll Result */}
            {lastRoll && (
              <div className="flex items-center justify-between gap-2 rounded-lg border border-[#2A3548] bg-[#151B26] px-3 py-2">
                <div className="min-w-0">
                  <div className="truncate text-[11px] text-[#8D97A6]">
                    {lastRoll.actor} · {lastRoll.action} ({lastRoll.kind === 'hit' ? 'To Hit' : 'Damage'})
                  </div>
                  <div className="flex items-baseline gap-2 font-mono tabular-nums">
                    <span
                      className={`text-base font-bold ${
                        lastRoll.tag === 'crit'
                          ? 'text-[#69B3A2]'
                          : lastRoll.tag === 'fumble'
                            ? 'text-[#FCA5A5]'
                            : lastRoll.kind === 'hit'
                              ? 'text-[#F5D28E]'
                              : 'text-[#9CD8CA]'
                      }`}
                    >
                      {lastRoll.total}
                    </span>
                    <span className="text-[11px] text-[#9AA4B2]">{lastRoll.detail}</span>
                    {lastRoll.tag === 'crit' && (
                      <span className="text-[10px] font-semibold uppercase text-[#69B3A2]">Crit!</span>
                    )}
                    {lastRoll.tag === 'fumble' && (
                      <span className="text-[10px] font-semibold uppercase text-[#FCA5A5]">Nat 1</span>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Clear last roll"
                  onClick={() => setLastRoll(null)}
                  className="text-[#707A8B] hover:text-[#F1F3F5] cursor-pointer shrink-0"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {/* Enemy Identity & Core Stats */}
            <div className="border-b border-[#1E2532] pb-3">
              <div className="flex items-baseline justify-between gap-2">
                <h4 className="text-sm font-semibold text-[#F1F3F5]">{activeSheet.name}</h4>
                {activeSheet.cr && (
                  <span className="font-mono text-xs text-[#D99B38] shrink-0">CR {activeSheet.cr}</span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-[#8D97A6]">
                {[activeSheet.size, activeSheet.creatureType].filter(Boolean).join(' ') || 'Enemy Unit'}
              </p>
              <div className="mt-2.5 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-md border border-[#1E2532] bg-[#131821] px-2 py-1.5">
                  <div className="text-[10px] uppercase text-[#7E8796]">AC</div>
                  <div className="font-mono text-xs font-semibold text-[#F1F3F5]">
                    {activeSheet.ac}
                  </div>
                </div>
                <div className="rounded-md border border-[#1E2532] bg-[#131821] px-2 py-1.5">
                  <div className="text-[10px] uppercase text-[#7E8796]">HP</div>
                  <div className="font-mono text-xs font-semibold text-[#F1F3F5]">
                    {activeSheet.maxHp}
                  </div>
                </div>
                <div className="rounded-md border border-[#1E2532] bg-[#131821] px-2 py-1.5">
                  <div className="text-[10px] uppercase text-[#7E8796]">Init / Spd</div>
                  <div className="font-mono text-[11px] font-semibold text-[#69B3A2] truncate">
                    {formatMod(activeSheet.dexMod)}
                    {activeSheet.speed ? ` · ${activeSheet.speed.replace(/\s*ft\.?/, '')}` : ''}
                  </div>
                </div>
              </div>
              {(activeSheet.armorNote || activeSheet.hitDice) && (
                <p className="mt-1.5 text-[11px] text-[#7E8796]">
                  {[activeSheet.armorNote && `Armor: ${activeSheet.armorNote}`, activeSheet.hitDice && `HD: ${activeSheet.hitDice}`]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              )}
            </div>

            {/* Ability Scores */}
            {activeSheet.abilities && (
              <div className="grid grid-cols-6 gap-1 text-center border-b border-[#1E2532] pb-3">
                {(['str', 'dex', 'con', 'int', 'wis', 'cha'] as const).map((k) => {
                  const score = activeSheet.abilities?.[k] ?? 10;
                  const mod = Math.floor((score - 10) / 2);
                  return (
                    <div key={k} className="rounded bg-[#131821] py-1">
                      <div className="text-[9px] uppercase text-[#7E8796]">{k}</div>
                      <div className="font-mono text-xs font-semibold text-[#E5E8EE]">{score}</div>
                      <div className="font-mono text-[10px] text-[#9AA4B2]">{formatMod(mod)}</div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Quick Defense / Sense Lines */}
            {(activeSheet.saves ||
              activeSheet.skills ||
              activeSheet.resistances ||
              activeSheet.immunities ||
              activeSheet.vulnerabilities ||
              activeSheet.senses ||
              activeSheet.languages) && (
              <dl className="space-y-1 text-[11px] border-b border-[#1E2532] pb-3">
                {activeSheet.saves && (
                  <div>
                    <dt className="inline font-semibold text-[#8D97A6]">Saves: </dt>
                    <dd className="inline text-[#C0C8D4]">{activeSheet.saves}</dd>
                  </div>
                )}
                {activeSheet.skills && (
                  <div>
                    <dt className="inline font-semibold text-[#8D97A6]">Skills: </dt>
                    <dd className="inline text-[#C0C8D4]">{activeSheet.skills}</dd>
                  </div>
                )}
                {activeSheet.resistances && (
                  <div>
                    <dt className="inline font-semibold text-[#8D97A6]">Resist: </dt>
                    <dd className="inline text-[#C0C8D4]">{activeSheet.resistances}</dd>
                  </div>
                )}
                {activeSheet.immunities && (
                  <div>
                    <dt className="inline font-semibold text-[#8D97A6]">Immune: </dt>
                    <dd className="inline text-[#C0C8D4]">{activeSheet.immunities}</dd>
                  </div>
                )}
                {activeSheet.vulnerabilities && (
                  <div>
                    <dt className="inline font-semibold text-[#8D97A6]">Vuln: </dt>
                    <dd className="inline text-[#FCA5A5]">{activeSheet.vulnerabilities}</dd>
                  </div>
                )}
                {activeSheet.senses && (
                  <div>
                    <dt className="inline font-semibold text-[#8D97A6]">Senses: </dt>
                    <dd className="inline text-[#C0C8D4]">{activeSheet.senses}</dd>
                  </div>
                )}
                {activeSheet.languages && (
                  <div>
                    <dt className="inline font-semibold text-[#8D97A6]">Lang: </dt>
                    <dd className="inline text-[#C0C8D4]">{activeSheet.languages}</dd>
                  </div>
                )}
              </dl>
            )}

            {/* Attacks & Actions with One-Click Rollers */}
            <div className="space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-[#D99B38]">
                Attacks & Actions
              </div>
              {activeSheet.actions && activeSheet.actions.length > 0 ? (
                <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                  {activeSheet.actions.map((act) => {
                    const parsed = parseAttackDetail(act.detail);
                    return (
                      <div
                        key={`${act.name}-${act.detail.slice(0, 14)}`}
                        className="rounded-lg border border-[#1E2532] bg-[#131821] p-2.5 space-y-1.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <div className="min-w-0">
                            <span className="text-xs font-semibold text-[#F1F3F5]">{act.name}</span>
                            {act.tag && (
                              <span className="ml-1.5 text-[10px] text-[#7E8796]">{act.tag}</span>
                            )}
                          </div>
                          {(parsed.toHit !== undefined || parsed.dmgExpr) && (
                            <div className="flex items-center gap-1 shrink-0">
                              {parsed.toHit !== undefined && (
                                <button
                                  type="button"
                                  onClick={() => handleRollAttack(activeSheet.name, act.name, parsed.toHit!)}
                                  className="h-6 rounded border border-[#D99B38]/45 bg-[#D99B38]/12 px-2 font-mono text-[11px] font-semibold text-[#F5D28E] hover:bg-[#D99B38]/22 cursor-pointer"
                                >
                                  Hit {formatMod(parsed.toHit)}
                                </button>
                              )}
                              {parsed.dmgExpr && (
                                <button
                                  type="button"
                                  onClick={() => handleRollDamage(activeSheet.name, act.name, parsed)}
                                  className="h-6 rounded border border-[#69B3A2]/45 bg-[#69B3A2]/12 px-2 font-mono text-[11px] font-semibold text-[#9CD8CA] hover:bg-[#69B3A2]/22 cursor-pointer"
                                >
                                  {parsed.dmgExpr}
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                        <p className="text-[11px] leading-relaxed text-[#B8C1CF]">{act.detail}</p>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-[#7E8796]">
                  {activeSheet.note || 'No action details recorded for this unit.'}
                </p>
              )}
            </div>

            {/* Traits */}
            {activeSheet.traits && activeSheet.traits.length > 0 && (
              <div className="space-y-1.5 border-t border-[#1E2532] pt-3">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-[#8D97A6]">
                  Traits
                </div>
                <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                  {activeSheet.traits.map((t) => (
                    <p key={t.name} className="text-[11px] leading-relaxed text-[#B8C1CF]">
                      <span className="font-semibold text-[#F1F3F5]">{t.name}.</span> {t.detail}
                    </p>
                  ))}
                </div>
              </div>
            )}
          </aside>
        )}
      </div>

      {/* Add Unplanned Units: Reference Bestiary Picker or Manual Form */}
      <div className="border-t border-[#1E2532] bg-[#0F131A] px-5 py-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 rounded-lg border border-[#232B38] bg-[#0B0E13] p-0.5">
            <button
              type="button"
              onClick={() => setAddTab('bestiary')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                addTab === 'bestiary'
                  ? 'bg-[#1D2533] text-[#F5D28E]'
                  : 'text-[#8D97A6] hover:text-[#D6DCE5]'
              }`}
            >
              <Search className="h-3 w-3" />
              <span>From Bestiary ({ALL_CREATURES.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setAddTab('manual')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                addTab === 'manual'
                  ? 'bg-[#1D2533] text-[#F1F3F5]'
                  : 'text-[#8D97A6] hover:text-[#D6DCE5]'
              }`}
            >
              <Plus className="h-3 w-3" />
              <span>Custom / PC</span>
            </button>
          </div>

          {enemies.length > 0 && (
            <button
              type="button"
              onClick={handleClearEnemies}
              className="inline-flex h-7 items-center gap-1 rounded-md border border-[#283141] bg-[#171C26] px-2.5 text-xs text-[#9AA4B2] hover:text-[#F1F3F5] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Clear Enemies</span>
            </button>
          )}
        </div>

        {addTab === 'bestiary' ? (
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6F798A]" />
                <input
                  ref={bestiaryInputRef}
                  type="text"
                  value={bestiaryQuery}
                  onChange={(e) => setBestiaryQuery(e.target.value)}
                  placeholder="Search troopers, droids, bounty hunters, beasts..."
                  aria-label="Search bestiary to add to tracker"
                  className="h-8 w-full rounded-md border border-[#283141] bg-[#131821] pl-8 pr-2.5 text-xs text-[#F1F3F5] placeholder:text-[#667080] focus:border-[#D99B38] focus:outline-none"
                />
              </div>
              <select
                aria-label="Filter bestiary by type"
                value={bestiaryType}
                onChange={(e) =>
                  setBestiaryType(e.target.value as (typeof BESTIARY_TYPE_FILTERS)[number])
                }
                className="h-8 rounded-md border border-[#283141] bg-[#131821] px-2 text-xs text-[#E5E8EE] focus:border-[#D99B38] focus:outline-none"
              >
                {BESTIARY_TYPE_FILTERS.map((t) => (
                  <option key={t} value={t}>
                    {t === 'All' ? 'All Types' : t}
                  </option>
                ))}
              </select>
              <select
                aria-label="Filter bestiary by CR"
                value={bestiaryCr}
                onChange={(e) =>
                  setBestiaryCr(e.target.value as 'all' | 'low' | 'mid' | 'high' | 'epic')
                }
                className="h-8 rounded-md border border-[#283141] bg-[#131821] px-2 text-xs text-[#E5E8EE] focus:border-[#D99B38] focus:outline-none"
              >
                <option value="all">All CR</option>
                <option value="low">CR 0–1</option>
                <option value="mid">CR 2–4</option>
                <option value="high">CR 5–9</option>
                <option value="epic">CR 10+</option>
              </select>
              <select
                aria-label="Add as enemy or ally"
                value={bestiarySide}
                onChange={(e) => setBestiarySide(e.target.value as 'enemy' | 'pc')}
                className="h-8 rounded-md border border-[#283141] bg-[#131821] px-2 text-xs text-[#E5E8EE] focus:border-[#D99B38] focus:outline-none"
              >
                <option value="enemy">As Enemy</option>
                <option value="pc">As Ally</option>
              </select>
              <label className="inline-flex items-center gap-1 text-[11px] text-[#8D97A6]">
                <span>Qty</span>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={bestiaryQty}
                  onChange={(e) => setBestiaryQty(e.target.value)}
                  className="h-8 w-12 rounded-md border border-[#283141] bg-[#131821] px-1.5 text-center font-mono text-xs tabular-nums text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
                />
              </label>
            </div>

            <div className="max-h-56 overflow-y-auto divide-y divide-[#1A202B] rounded-lg border border-[#232B38] bg-[#0C0F14]">
              {bestiaryResults.length === 0 ? (
                <div className="px-4 py-5 text-center text-xs text-[#7E8796]">
                  No creatures match that search.
                </div>
              ) : (
                bestiaryResults.slice(0, 60).map((c) => {
                  const dexMod = c.abilities ? Math.floor((c.abilities.dex - 10) / 2) : 0;
                  return (
                    <div
                      key={c.name}
                      className="flex items-center justify-between gap-3 px-3.5 py-2 hover:bg-[#141A24] transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline gap-2">
                          <span className="truncate text-xs font-semibold text-[#F1F3F5]">{c.name}</span>
                          <span className="font-mono text-[11px] text-[#D99B38]">CR {c.cr}</span>
                        </div>
                        <div className="truncate text-[11px] text-[#8D97A6] font-mono tabular-nums">
                          AC {c.ac} · HP {c.hp} · Init {formatMod(dexMod)} · {c.size} {c.creatureType}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleAddFromBestiary(c)}
                        className="inline-flex h-7 items-center gap-1 rounded-md border border-[#D99B38]/45 bg-[#D99B38]/12 px-2.5 text-[11px] font-medium text-[#F5D28E] hover:bg-[#D99B38]/22 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Plus className="h-3 w-3" />
                        <span>Add{Number(bestiaryQty) > 1 ? ` ×${bestiaryQty}` : ''}</span>
                      </button>
                    </div>
                  );
                })
              )}
              {bestiaryResults.length > 60 && (
                <div className="px-3.5 py-2 text-center text-[11px] text-[#7E8796]">
                  Showing 60 of {bestiaryResults.length} matches — narrow search or filter to see more.
                </div>
              )}
            </div>
          </div>
        ) : (
          <form onSubmit={handleAddUnit} className="flex flex-wrap items-end gap-2.5">
            <label className="flex flex-col gap-1 text-[11px] text-[#8D97A6] flex-1 min-w-[150px]">
              <span>Name</span>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Kalen (PC) or Custom Boss"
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
              <span>Qty</span>
              <input
                type="number"
                min={1}
                max={12}
                value={newQty}
                onChange={(e) => setNewQty(e.target.value)}
                className="h-8 w-12 rounded-md border border-[#283141] bg-[#131821] px-1.5 text-center font-mono text-xs tabular-nums text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
              />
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
              <span>Dex</span>
              <input
                type="number"
                min={-5}
                max={10}
                value={newDex}
                onChange={(e) => setNewDex(e.target.value)}
                className="h-8 w-12 rounded-md border border-[#283141] bg-[#131821] px-1.5 text-center font-mono text-xs tabular-nums text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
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
          </form>
        )}
      </div>
    </section>
  );
}
