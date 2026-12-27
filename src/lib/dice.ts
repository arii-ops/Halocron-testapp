import type { DiceRollRecord } from '../types';

export interface ParsedRollResult {
  expression: string;
  mode: 'normal' | 'advantage' | 'disadvantage';
  rolls: number[];
  dropped?: number[];
  modifier: number;
  total: number;
}

export function rollDie(sides: number): number {
  return Math.floor(Math.random() * sides) + 1;
}

export function rollExpression(
  rawExpr: string,
  mode: 'normal' | 'advantage' | 'disadvantage' = 'normal'
): ParsedRollResult | null {
  const clean = rawExpr.replace(/\s+/g, '').toLowerCase();
  const match = clean.match(/^(\d*)d(\d+)([+-]\d+)?$/);
  if (!match) return null;

  const count = Math.max(1, Math.min(20, match[1] ? Number.parseInt(match[1], 10) : 1));
  const sides = Math.max(2, Math.min(1000, Number.parseInt(match[2], 10)));
  const modifier = match[3] ? Number.parseInt(match[3], 10) : 0;

  if ((mode === 'advantage' || mode === 'disadvantage') && count === 1 && sides === 20) {
    const a = rollDie(20);
    const b = rollDie(20);
    const kept = mode === 'advantage' ? Math.max(a, b) : Math.min(a, b);
    const droppedVal = mode === 'advantage' ? Math.min(a, b) : Math.max(a, b);
    return {
      expression: `${count}d${sides}${modifier ? (modifier > 0 ? `+${modifier}` : modifier) : ''}`,
      mode,
      rolls: [kept],
      dropped: [droppedVal],
      modifier,
      total: kept + modifier,
    };
  }

  const rolls = Array.from({ length: count }, () => rollDie(sides));
  const sum = rolls.reduce((acc, v) => acc + v, 0);
  return {
    expression: `${count}d${sides}${modifier ? (modifier > 0 ? `+${modifier}` : modifier) : ''}`,
    mode: 'normal',
    rolls,
    modifier,
    total: sum + modifier,
  };
}

export function formatRollTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

export function formatDiceSummary(r: DiceRollRecord): string {
  const rollText = r.rolls.join(', ');
  const dropText = r.dropped && r.dropped.length > 0 ? ` (dropped ${r.dropped.join(', ')})` : '';
  const modText = r.modifier !== 0 ? ` ${r.modifier > 0 ? '+' : '-'} ${Math.abs(r.modifier)}` : '';
  return `[${rollText}]${dropText}${modText}`;
}
