import {
  AlertTriangle,
  Crown,
  Lock,
  Meh,
  ThumbsDown,
  ThumbsUp,
  UserCheck,
} from 'lucide-react';
import { useState } from 'react';
import type { ObjectionType, Squad, VoteChoice } from '../types';

const OBJECTION_CHIPS: ObjectionType[] = [
  'Too expensive',
  'Too far',
  'Dietary issue',
  'Not in the mood',
];

interface VoteScreenProps {
  squad: Squad;
  guestToken: string;
  busy: boolean;
  onCastVote: (payload: {
    memberId: string;
    restaurantId: string;
    choice: VoteChoice;
    objections: ObjectionType[];
  }) => void;
  onLockChoice: (restaurantId?: string) => void;
}

export function VoteScreen({
  squad,
  guestToken,
  busy,
  onCastVote,
  onLockChoice,
}: VoteScreenProps) {
  const defaultMember =
    squad.members.find((m) => m.guestToken === guestToken) ?? squad.members[0];
  const [activeMemberId, setActiveMemberId] = useState(
    defaultMember?.memberId ?? ''
  );

  const selectedMember =
    squad.members.find((m) => m.memberId === activeMemberId) ??
    squad.members[0];

  const { voteSummary, groupSummary } = squad;
  const leadingId = voteSummary.leadingRestaurantId;

  const getMemberVote = (restaurantId: string) =>
    squad.votes.find(
      (v) =>
        v.memberId === selectedMember?.memberId &&
        v.restaurantId === restaurantId
    );

  const handleToggleObjection = (
    restaurantId: string,
    chip: ObjectionType
  ) => {
    if (!selectedMember) return;
    const current = getMemberVote(restaurantId);
    const currentChoice: VoteChoice = current?.choice ?? 'neutral';
    const currentObjs = current?.objections ?? [];
    const nextObjs = currentObjs.includes(chip)
      ? currentObjs.filter((c) => c !== chip)
      : [...currentObjs, chip];

    onCastVote({
      memberId: selectedMember.memberId,
      restaurantId,
      choice: currentChoice,
      objections: nextObjs,
    });
  };

  return (
    <div className="space-y-4">
      {/* Repeat dietary warning for non-responders */}
      {groupSummary.nonRespondersCount > 0 && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-950">
            <strong>Reminder:</strong> {groupSummary.dietaryWarning} (
            {groupSummary.nonRespondersLabel}). Check any dietary flags before locking!
          </div>
        </div>
      )}

      {/* Voter Switcher */}
      <div className="bg-white rounded-3xl border border-stone-200 p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <UserCheck className="w-4 h-4 text-orange-600" />
          <div>
            <div className="text-xs font-bold text-stone-900">
              Voting as: {selectedMember?.name ?? 'No members yet'}
            </div>
            <div className="text-[11px] text-stone-500">
              Switch member below to simulate or inspect individual votes
            </div>
          </div>
        </div>

        <select
          value={selectedMember?.memberId ?? ''}
          onChange={(e) => setActiveMemberId(e.target.value)}
          className="rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-xs font-semibold text-stone-800 min-h-[40px]"
        >
          {squad.members.map((m) => (
            <option key={m.memberId} value={m.memberId}>
              {m.name} (Max ₹{m.maxBudget}, {m.dietary})
            </option>
          ))}
        </select>
      </div>

      {/* Voting Cards */}
      <div className="space-y-3.5">
        {squad.shortlist.map((opt) => {
          const tally = voteSummary.tally.find(
            (t) => t.restaurantId === opt.restaurantId
          ) ?? {
            up: 0,
            neutral: 0,
            down: 0,
            score: 0,
            totalVoters: 0,
            objections: [],
          };
          const myVote = getMemberVote(opt.restaurantId);
          const isLeading = leadingId === opt.restaurantId && tally.totalVoters > 0;
          const totalVotes = Math.max(tally.up + tally.neutral + tally.down, 1);

          return (
            <div
              key={opt.restaurantId}
              className={`bg-white rounded-3xl border p-5 shadow-xs space-y-3.5 transition-all ${
                isLeading
                  ? 'border-orange-400 ring-2 ring-orange-100'
                  : 'border-stone-200'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base sm:text-lg font-extrabold text-stone-900">
                      {opt.name}
                    </h3>
                    {isLeading && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-orange-600 text-white px-2.5 py-0.5 rounded-full">
                        <Crown className="w-3 h-3" /> Leading choice
                      </span>
                    )}
                    {opt.isSimulated && (
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                        Simulated data
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-stone-600 mt-0.5">
                    {opt.area} · ₹{opt.perPersonEstimate}/person (estimate) ·{' '}
                    {opt.cuisines.slice(0, 2).join(', ')}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onLockChoice(opt.restaurantId)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-900 hover:text-white text-xs font-bold text-stone-700 transition-colors cursor-pointer"
                >
                  <Lock className="w-3 h-3" />
                  Lock this
                </button>
              </div>

              {/* 👍 / 😐 / 👎 buttons */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  disabled={!selectedMember || busy}
                  onClick={() =>
                    selectedMember &&
                    onCastVote({
                      memberId: selectedMember.memberId,
                      restaurantId: opt.restaurantId,
                      choice: 'up',
                      objections: myVote?.objections ?? [],
                    })
                  }
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer min-h-[44px] ${
                    myVote?.choice === 'up'
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                      : 'bg-stone-50 hover:bg-emerald-50 text-stone-700 border-stone-200'
                  }`}
                >
                  <ThumbsUp className="w-4 h-4" />
                  <span>Love it ({tally.up})</span>
                </button>

                <button
                  type="button"
                  disabled={!selectedMember || busy}
                  onClick={() =>
                    selectedMember &&
                    onCastVote({
                      memberId: selectedMember.memberId,
                      restaurantId: opt.restaurantId,
                      choice: 'neutral',
                      objections: myVote?.objections ?? [],
                    })
                  }
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer min-h-[44px] ${
                    myVote?.choice === 'neutral'
                      ? 'bg-amber-500 text-white border-amber-500 shadow-xs'
                      : 'bg-stone-50 hover:bg-amber-50 text-stone-700 border-stone-200'
                  }`}
                >
                  <Meh className="w-4 h-4" />
                  <span>Okay ({tally.neutral})</span>
                </button>

                <button
                  type="button"
                  disabled={!selectedMember || busy}
                  onClick={() =>
                    selectedMember &&
                    onCastVote({
                      memberId: selectedMember.memberId,
                      restaurantId: opt.restaurantId,
                      choice: 'down',
                      objections: myVote?.objections ?? [],
                    })
                  }
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer min-h-[44px] ${
                    myVote?.choice === 'down'
                      ? 'bg-red-600 text-white border-red-600 shadow-xs'
                      : 'bg-stone-50 hover:bg-red-50 text-stone-700 border-stone-200'
                  }`}
                >
                  <ThumbsDown className="w-4 h-4" />
                  <span>Pass ({tally.down})</span>
                </button>
              </div>

              {/* Optional objection chips */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-stone-500 mr-1">
                  Objections:
                </span>
                {OBJECTION_CHIPS.map((chip) => {
                  const active = myVote?.objections.includes(chip) ?? false;
                  return (
                    <button
                      key={chip}
                      type="button"
                      disabled={!selectedMember || busy}
                      onClick={() =>
                        handleToggleObjection(opt.restaurantId, chip)
                      }
                      className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${
                        active
                          ? 'bg-red-100 text-red-900 border-red-300 font-semibold'
                          : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-50'
                      }`}
                    >
                      {chip}
                    </button>
                  );
                })}
              </div>

              {/* Live result bar + objections summary */}
              <div className="space-y-1.5 pt-1">
                <div className="h-2.5 w-full rounded-full bg-stone-100 overflow-hidden flex">
                  {tally.up > 0 && (
                    <div
                      className="bg-emerald-500 h-full transition-all"
                      style={{ width: `${(tally.up / totalVotes) * 100}%` }}
                    />
                  )}
                  {tally.neutral > 0 && (
                    <div
                      className="bg-amber-400 h-full transition-all"
                      style={{
                        width: `${(tally.neutral / totalVotes) * 100}%`,
                      }}
                    />
                  )}
                  {tally.down > 0 && (
                    <div
                      className="bg-red-400 h-full transition-all"
                      style={{ width: `${(tally.down / totalVotes) * 100}%` }}
                    />
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-500">
                  <span>
                    {tally.totalVoters} vote{tally.totalVoters === 1 ? '' : 's'} cast
                  </span>
                  {tally.objections.length > 0 && (
                    <span className="text-red-700 font-medium">
                      Flagged:{' '}
                      {tally.objections
                        .map((o) => `${o.label} (${o.count})`)
                        .join(', ')}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Organiser-only Lock Choice CTA */}
      <div className="bg-stone-900 text-white rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md">
        <div>
          <div className="text-xs font-bold text-orange-300 uppercase tracking-wider">
            Organiser action
          </div>
          <div className="text-sm font-bold mt-0.5">
            Ready to verify full-party availability for{' '}
            {squad.shortlist.find((r) => r.restaurantId === leadingId)?.name ??
              'leading venue'}
            ?
          </div>
        </div>
        <button
          type="button"
          disabled={busy || squad.shortlist.length === 0}
          onClick={() => onLockChoice(leadingId ?? undefined)}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-orange-600 hover:bg-orange-500 disabled:opacity-40 text-white font-bold text-sm cursor-pointer min-h-[46px] shrink-0"
        >
          <Lock className="w-4 h-4" />
          Lock choice & check slots
        </button>
      </div>
    </div>
  );
}
