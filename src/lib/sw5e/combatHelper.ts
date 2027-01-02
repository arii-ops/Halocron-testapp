import type { AbilityScores } from '../../types';
import { ALL_CREATURES } from './fullPools';
import type { ScumStatBlock } from './scumData';

export const TRACKER_STORAGE_KEY = 'holocron-foundry-combat-tracker-v1';
export const TRACKER_UPDATED_EVENT = 'holocron-tracker-updated';

export interface Combatant {
  id: string;
  name: string;
  baseName?: string;
  side: 'pc' | 'enemy';
  ac: number;
  hp: number;
  maxHp: number;
  tempHp?: number;
  initiative: number;
  dexMod?: number;
  cr?: string;
  speed?: string;
  size?: string;
  creatureType?: string;
  armorNote?: string;
  hitDice?: string;
  abilities?: AbilityScores;
  skills?: string;
  resistances?: string;
  immunities?: string;
  vulnerabilities?: string;
  senses?: string;
  saves?: string;
  languages?: string;
  note?: string;
  traits?: { name: string; detail: string }[];
  actions?: { name: string; tag?: string; detail: string }[];
  conditions: string[];
  concentrating?: boolean;
  deathSaves?: { success: number; fail: number };
}

export interface TrackerState {
  round: number;
  activeIndex: number;
  combatants: Combatant[];
}

function normKey(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '').trim();
}

export function rollD20(): number {
  return Math.floor(Math.random() * 20) + 1;
}

export function stripTrailingNumber(name: string): string {
  return name.replace(/\s+\d+$/, '').trim();
}

export function cleanActionText(text: string): string {
  return text
    .replace(/\s+MONSTERS\s+\d+.*$/i, '')
    .replace(/\s+AIWHA?.*$/i, '')
    .replace(/\s+consider\.\.\.\s*unnatural\.?/i, '')
    .replace(/\s+STR DEX CON INT WIS.*$/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isUsefulAction(a: { name: string; detail: string }): boolean {
  const n = a.name.toLowerCase();
  if (/^(ac|speed|hp|str|dex|con|int|wis|cha)\b/.test(n)) return false;
  if (/^STR DEX CON INT WIS/.test(a.detail.trim())) return false;
  return a.detail.trim().length > 0;
}

export function getCleanActions(tpl: ScumStatBlock): { name: string; tag?: string; detail: string }[] {
  const cleaned = tpl.actions
    .filter(isUsefulAction)
    .map((a) => ({ ...a, detail: cleanActionText(a.detail) }));
  const seen = new Set<string>();
  const unique = cleaned.filter((a) => {
    const k = `${a.name.toLowerCase()}:${a.detail.slice(0, 35).toLowerCase()}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  return (unique.length > 0 ? unique : tpl.actions).slice(0, 10);
}

export function findCreatureByName(name: string): ScumStatBlock | undefined {
  const k = normKey(name);
  return ALL_CREATURES.find((c) => normKey(c.name) === k);
}

export function buildCombatantsFromCreature(
  tpl: ScumStatBlock,
  qty: number,
  existing: Combatant[],
  opts?: { side?: 'pc' | 'enemy'; groupInit?: boolean; manualInit?: number }
): Combatant[] {
  const side = opts?.side ?? 'enemy';
  const groupInit = opts?.groupInit ?? true;
  const safeQty = Math.max(1, Math.min(12, Math.round(qty) || 1));
  const dexMod = tpl.abilities ? Math.floor((tpl.abilities.dex - 10) / 2) : 0;
  const existingCount = existing.filter(
    (c) => c.side === side && (c.baseName ?? stripTrailingNumber(c.name)) === tpl.name
  ).length;
  const totalLabels = existingCount + safeQty;
  const sharedRoll =
    typeof opts?.manualInit === 'number' && Number.isFinite(opts.manualInit)
      ? opts.manualInit
      : rollD20() + dexMod;
  const actions = getCleanActions(tpl);
  const sig = actions[0];

  const out: Combatant[] = [];
  for (let i = 1; i <= safeQty; i++) {
    const num = existingCount + i;
    out.push({
      id: `ref-${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${num}`,
      name: totalLabels > 1 ? `${tpl.name} ${num}` : tpl.name,
      baseName: tpl.name,
      side,
      ac: tpl.ac,
      hp: tpl.hp,
      maxHp: tpl.hp,
      tempHp: 0,
      initiative:
        typeof opts?.manualInit === 'number' && Number.isFinite(opts.manualInit)
          ? opts.manualInit
          : groupInit
            ? sharedRoll
            : rollD20() + dexMod,
      dexMod,
      cr: tpl.cr,
      speed: tpl.speed,
      size: tpl.size,
      creatureType: tpl.creatureType,
      armorNote: tpl.armorNote,
      hitDice: tpl.hitDice,
      abilities: tpl.abilities,
      skills: tpl.skills,
      resistances: tpl.resistances,
      immunities: tpl.immunities,
      vulnerabilities: tpl.vulnerabilities,
      senses: tpl.senses,
      saves: tpl.saves,
      languages: tpl.languages,
      note: sig ? `${sig.name}: ${sig.detail}` : 'Standard attack',
      traits: tpl.traits.slice(0, 8),
      actions,
      conditions: [],
      concentrating: false,
      deathSaves: { success: 0, fail: 0 },
    });
  }
  return out;
}

export function sortCombatants(list: Combatant[]): Combatant[] {
  return [...list].sort(
    (a, b) =>
      b.initiative - a.initiative ||
      (b.dexMod ?? 0) - (a.dexMod ?? 0) ||
      a.name.localeCompare(b.name)
  );
}

export function addCreatureToStoredTracker(tpl: ScumStatBlock, qty = 1): boolean {
  try {
    const raw = localStorage.getItem(TRACKER_STORAGE_KEY);
    let state: TrackerState = { round: 1, activeIndex: 0, combatants: [] };
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<TrackerState>;
      if (Array.isArray(parsed.combatants)) {
        state = {
          round: Math.max(1, Number(parsed.round) || 1),
          activeIndex: Math.max(0, Number(parsed.activeIndex) || 0),
          combatants: parsed.combatants,
        };
      }
    }
    const activeId = state.combatants[state.activeIndex]?.id;
    const added = buildCombatantsFromCreature(tpl, qty, state.combatants, {
      side: 'enemy',
      groupInit: true,
    });
    const merged = sortCombatants([...state.combatants, ...added]);
    const nextActive = activeId ? Math.max(0, merged.findIndex((c) => c.id === activeId)) : 0;
    const nextState: TrackerState = { ...state, combatants: merged, activeIndex: nextActive };
    localStorage.setItem(TRACKER_STORAGE_KEY, JSON.stringify(nextState));
    window.dispatchEvent(new CustomEvent(TRACKER_UPDATED_EVENT));
    return true;
  } catch {
    return false;
  }
}
