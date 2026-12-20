import {
  AlertTriangle,
  FastForward,
  RotateCcw,
  Sparkles,
  UserPlus,
  Vote,
  Wrench,
} from 'lucide-react';
import { useState } from 'react';
import type { Squad } from '../types';

interface DemoControlsPanelProps {
  squad: Squad | null;
  busy: boolean;
  onAddMember: () => void;
  onAutoVote: () => void;
  onSkipTimer: () => void;
  onToggleSlotLoss: () => void;
  onSetBookingError: (code: string | null) => void;
  onResetDemo: () => void;
}

export function DemoControlsPanel({
  squad,
  busy,
  onAddMember,
  onAutoVote,
  onSkipTimer,
  onToggleSlotLoss,
  onSetBookingError,
  onResetDemo,
}: DemoControlsPanelProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const targetRestId =
    squad?.lockedRestaurantId ?? squad?.shortlist[0]?.restaurantId ?? null;
  const isSlotLossArmed =
    Boolean(targetRestId) &&
    squad?.demoFaults?.loseSlotForRestaurantId === targetRestId;

  return (
    <div className="bg-stone-900 text-stone-100 rounded-2xl p-3.5 shadow-lg border border-stone-700 mb-4">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider bg-orange-500/20 text-orange-300 border border-orange-500/30 px-2 py-0.5 rounded-full">
            <Sparkles className="w-3 h-3" /> Demo controls (?demo=1)
          </span>
          {squad && (
            <span className="text-xs text-stone-400">
              Active: <strong className="text-stone-200">{squad.name}</strong>
              {squad.isDemo ? ' (excluded from metrics)' : ''}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => setShowAdvanced((v) => !v)}
          className="text-[11px] text-stone-400 hover:text-stone-200 inline-flex items-center gap-1"
        >
          <Wrench className="w-3 h-3" />
          {showAdvanced ? 'Hide edge faults' : 'Edge faults'}
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={!squad || busy}
          onClick={onAddMember}
          className="inline-flex items-center gap-1.5 text-xs font-medium bg-stone-800 hover:bg-stone-700 disabled:opacity-40 text-white px-3 py-2 rounded-xl border border-stone-700 transition-colors cursor-pointer"
        >
          <UserPlus className="w-3.5 h-3.5 text-orange-400" />
          Add simulated member
        </button>

        <button
          type="button"
          disabled={!squad || squad.shortlist.length === 0 || busy}
          onClick={onAutoVote}
          className="inline-flex items-center gap-1.5 text-xs font-medium bg-stone-800 hover:bg-stone-700 disabled:opacity-40 text-white px-3 py-2 rounded-xl border border-stone-700 transition-colors cursor-pointer"
        >
          <Vote className="w-3.5 h-3.5 text-orange-400" />
          Auto-cast votes
        </button>

        <button
          type="button"
          disabled={!squad || squad.collectionClosed || busy}
          onClick={onSkipTimer}
          className="inline-flex items-center gap-1.5 text-xs font-medium bg-stone-800 hover:bg-stone-700 disabled:opacity-40 text-white px-3 py-2 rounded-xl border border-stone-700 transition-colors cursor-pointer"
        >
          <FastForward className="w-3.5 h-3.5 text-orange-400" />
          Skip ahead timer
        </button>

        <button
          type="button"
          disabled={!squad || !targetRestId || busy}
          onClick={onToggleSlotLoss}
          className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-xl border transition-colors cursor-pointer disabled:opacity-40 ${
            isSlotLossArmed
              ? 'bg-amber-600 hover:bg-amber-500 text-white border-amber-400'
              : 'bg-stone-800 hover:bg-stone-700 text-white border-stone-700'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          {isSlotLossArmed
            ? '#1 slot loss armed (click to disarm)'
            : 'Make #1 lose its slot'}
        </button>

        <button
          type="button"
          disabled={busy}
          onClick={onResetDemo}
          className="inline-flex items-center gap-1.5 text-xs font-medium bg-stone-800 hover:bg-stone-700 disabled:opacity-40 text-stone-200 px-3 py-2 rounded-xl border border-stone-700 transition-colors cursor-pointer ml-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset demo
        </button>
      </div>

      {showAdvanced && squad && (
        <div className="mt-3 pt-3 border-t border-stone-800 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-stone-400">Next book_table fault:</span>
          {[
            { label: 'None', code: null },
            { label: 'Not bookable', code: 'RESTAURANT_NOT_BOOKABLE' },
            { label: 'Window closed', code: 'BOOKING_WINDOW_CLOSED' },
            { label: '5xx (with orderId)', code: 'UPSTREAM_5XX_WITH_ORDER' },
            { label: '5xx (no orderId)', code: 'UPSTREAM_5XX_NO_ORDER' },
          ].map((opt) => {
            const active = squad.demoFaults?.forceBookingErrorCode === opt.code;
            return (
              <button
                key={opt.label}
                type="button"
                onClick={() => onSetBookingError(opt.code)}
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium cursor-pointer ${
                  active
                    ? 'bg-red-600 text-white border-red-400'
                    : 'bg-stone-800 text-stone-300 border-stone-700 hover:bg-stone-700'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
