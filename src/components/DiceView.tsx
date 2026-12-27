import { useState, type FormEvent } from 'react';
import { Dices, Trash2 } from 'lucide-react';
import type { DiceRollRecord } from '../types';
import { formatDiceSummary, formatRollTime, rollExpression, type ParsedRollResult } from '../lib/dice';

interface DiceViewProps {
  history: DiceRollRecord[];
  onRecordRoll: (roll: ParsedRollResult, label?: string) => Promise<void>;
  onClearHistory: () => Promise<void>;
}

const QUICK_DICE = [4, 6, 8, 10, 12, 20, 100];

export function DiceView({ history, onRecordRoll, onClearHistory }: DiceViewProps) {
  const [mode, setMode] = useState<'normal' | 'advantage' | 'disadvantage'>('normal');
  const [modifier, setModifier] = useState<number>(0);
  const [expression, setExpression] = useState<string>('2d6+3');
  const [label, setLabel] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [lastRoll, setLastRoll] = useState<DiceRollRecord | null>(history[0] ?? null);

  const runRoll = async (expr: string, rollMode: 'normal' | 'advantage' | 'disadvantage') => {
    setError('');
    const result = rollExpression(expr, rollMode);
    if (!result) {
      setError('Use standard dice notation such as 1d20, 2d8+4, or 4d6-1.');
      return;
    }
    const localPreview: DiceRollRecord = {
      id: `local-${Date.now()}`,
      ...result,
      label: label.trim() || undefined,
      createdAt: new Date().toISOString(),
    };
    setLastRoll(localPreview);
    await onRecordRoll(result, label.trim() || undefined);
  };

  const handleQuickDie = (sides: number) => {
    const modSuffix = modifier === 0 ? '' : modifier > 0 ? `+${modifier}` : `${modifier}`;
    runRoll(`1d${sides}${modSuffix}`, sides === 20 ? mode : 'normal');
  };

  const handleExpressionSubmit = (e: FormEvent) => {
    e.preventDefault();
    runRoll(expression, mode);
  };

  const displayedRoll = lastRoll ?? history[0] ?? null;

  return (
    <div className="space-y-6">
      <div className="border-b border-[#1E2532] pb-5">
        <h1 className="font-display text-2xl md:text-3xl font-semibold tracking-tight text-[#F5F6F8]">
          Dice Tray
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-[#9AA4B2]">
          Quick d20 checks with advantage/disadvantage and custom formulas. Rolls sync to the shared server log across your Tailnet.
        </p>
      </div>

      {/* Latest Result Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 rounded-xl border border-[#232B38] bg-[#12161E] p-6 flex flex-col justify-between min-h-[200px]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#8D97A6]">Latest Roll</span>
            {displayedRoll && (
              <span className="font-mono text-xs text-[#D99B38]">
                {displayedRoll.expression}
                {displayedRoll.mode !== 'normal' ? ` · ${displayedRoll.mode}` : ''}
              </span>
            )}
          </div>

          {displayedRoll ? (
            <div className="my-4">
              <div className="font-mono text-6xl font-semibold tracking-tight tabular-nums text-[#F5F6F8]">
                {displayedRoll.total}
              </div>
              <div className="mt-2 font-mono text-xs text-[#9AA4B2] tabular-nums">
                {formatDiceSummary(displayedRoll)}
              </div>
              {displayedRoll.label && (
                <div className="mt-1.5 text-sm text-[#D6DCE5]">{displayedRoll.label}</div>
              )}
            </div>
          ) : (
            <div className="my-6 text-sm text-[#8D97A6]">
              Pick a die or enter a formula to roll.
            </div>
          )}

          <div className="text-xs text-[#7E8796]">
            {displayedRoll?.rolls.length === 1 &&
            displayedRoll.expression.startsWith('1d20') &&
            displayedRoll.rolls[0] === 20
              ? 'Natural 20 critical success.'
              : displayedRoll?.rolls.length === 1 &&
                  displayedRoll.expression.startsWith('1d20') &&
                  displayedRoll.rolls[0] === 1
                ? 'Natural 1 critical failure.'
                : 'Ready for next check.'}
          </div>
        </div>

        {/* Controls */}
        <div className="lg:col-span-7 rounded-xl border border-[#232B38] bg-[#12161E] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-1 rounded-lg bg-[#0C0F14] p-1 border border-[#1E2532]">
              {(['normal', 'advantage', 'disadvantage'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    mode === m
                      ? 'bg-[#1F2735] text-[#F5F6F8]'
                      : 'text-[#8D97A6] hover:text-[#D6DCE5]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>

            <label className="flex items-center gap-2 text-xs text-[#9AA4B2]">
              <span>Quick Modifier</span>
              <input
                type="number"
                min={-20}
                max={30}
                value={modifier}
                onChange={(e) => setModifier(Math.max(-20, Math.min(30, Number(e.target.value) || 0)))}
                className="h-9 w-20 rounded-lg border border-[#283141] bg-[#0F131A] px-2.5 text-center font-mono text-sm tabular-nums text-[#F1F3F5] focus:border-[#D99B38] focus:outline-none"
              />
            </label>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-7 gap-2.5">
            {QUICK_DICE.map((sides) => (
              <button
                key={sides}
                type="button"
                onClick={() => handleQuickDie(sides)}
                className="flex h-12 items-center justify-center rounded-lg border border-[#283141] bg-[#171C26] font-mono text-sm font-semibold tabular-nums text-[#F1F3F5] transition-colors hover:border-[#D99B38] hover:text-[#F5D28E] cursor-pointer"
              >
                d{sides}
              </button>
            ))}
          </div>

          <form onSubmit={handleExpressionSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-1">
            <input
              type="text"
              value={expression}
              onChange={(e) => setExpression(e.target.value)}
              placeholder="Formula (e.g. 2d8+4)"
              aria-label="Dice formula"
              className="sm:col-span-4 h-10 rounded-lg border border-[#283141] bg-[#0F131A] px-3 font-mono text-sm text-[#F1F3F5] placeholder:text-[#667080] focus:border-[#D99B38] focus:outline-none"
            />
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Optional label (e.g. Blaster hit)"
              aria-label="Optional roll label"
              className="sm:col-span-5 h-10 rounded-lg border border-[#283141] bg-[#0F131A] px-3 text-sm text-[#F1F3F5] placeholder:text-[#667080] focus:border-[#D99B38] focus:outline-none"
            />
            <button
              type="submit"
              className="sm:col-span-3 inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#D99B38] px-4 text-sm font-semibold text-[#0B0E13] transition-colors hover:bg-[#E5AD4D] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Dices className="h-4 w-4" />
              <span>Roll</span>
            </button>
          </form>

          {error && <p className="text-xs text-[#F59E0B]">{error}</p>}
        </div>
      </div>

      {/* Roll History Table */}
      <section className="rounded-xl border border-[#232B38] bg-[#12161E] overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#1E2532] px-6 py-4">
          <h2 className="text-sm font-semibold text-[#F1F3F5]">Shared Roll Log</h2>
          {history.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex items-center gap-1.5 text-xs text-[#9AA4B2] transition-colors hover:text-[#F1F3F5] cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear History</span>
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-[#8D97A6]">
            No rolls recorded yet. Any roll you make here is saved on the server for your group.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#1E2532] text-xs font-medium text-[#8D97A6]">
                  <th className="px-6 py-3">Time</th>
                  <th className="px-4 py-3">Formula</th>
                  <th className="px-4 py-3">Breakdown</th>
                  <th className="px-4 py-3">Label</th>
                  <th className="px-6 py-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A202B]">
                {history.map((item) => (
                  <tr key={item.id} className="hover:bg-[#171C26]/60 transition-colors">
                    <td className="px-6 py-2.5 font-mono text-xs tabular-nums text-[#8D97A6] whitespace-nowrap">
                      {formatRollTime(item.createdAt)}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-xs text-[#D6DCE5] whitespace-nowrap">
                      {item.expression}
                      {item.mode !== 'normal' ? ` (${item.mode})` : ''}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-xs tabular-nums text-[#9AA4B2]">
                      {formatDiceSummary(item)}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-[#C0C8D4]">
                      {item.label || '—'}
                    </td>
                    <td className="px-6 py-2.5 text-right font-mono text-base font-semibold tabular-nums text-[#D99B38]">
                      {item.total}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
