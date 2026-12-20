import {
  AlertTriangle,
  Check,
  Clock,
  Copy,
  ExternalLink,
  FastForward,
  MapPin,
  Sparkles,
  Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { AreaPreset, Squad } from '../types';

interface CreateSquadScreenProps {
  areas: AreaPreset[];
  squad: Squad | null;
  busy: boolean;
  onCreateSquad: (payload: {
    name: string;
    organiserName: string;
    date: string;
    timeWindow: string;
    partySize: number;
    areaId: string;
    collectionWindowSeconds: number;
  }) => void;
  onOpenGuestView: (inviteCode: string) => void;
  onSkipTimer: () => void;
  onGenerateShortlist: () => void;
}

function defaultUpcomingDate(): string {
  const dt = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
  return dt.toISOString().slice(0, 10);
}

function formatCountdown(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  if (hrs > 0) {
    return `${hrs}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function CreateSquadScreen({
  areas,
  squad,
  busy,
  onCreateSquad,
  onOpenGuestView,
  onSkipTimer,
  onGenerateShortlist,
}: CreateSquadScreenProps) {
  const [name, setName] = useState('Friday Dinner');
  const [organiserName, setOrganiserName] = useState('Aarav');
  const [date, setDate] = useState(defaultUpcomingDate);
  const [timeWindow, setTimeWindow] = useState('19:30 – 22:00 IST');
  const [partySize, setPartySize] = useState(8);
  const [areaId, setAreaId] = useState(areas[0]?.id ?? 'indiranagar');
  const [collectionWindowSeconds, setCollectionWindowSeconds] = useState(7200);
  const [copied, setCopied] = useState(false);

  // Live local countdown synced to squad.collectionEndsAt
  const [secondsLeft, setSecondsLeft] = useState(squad?.remainingSeconds ?? 0);

  useEffect(() => {
    if (!squad) return;
    const update = () => {
      if (squad.collectionClosed) {
        setSecondsLeft(0);
        return;
      }
      const diff = Math.max(
        0,
        Math.ceil((Date.parse(squad.collectionEndsAt) - Date.now()) / 1000)
      );
      setSecondsLeft(diff);
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [squad?.id, squad?.collectionClosed, squad?.collectionEndsAt]);

  if (!squad) {
    return (
      <div className="bg-white rounded-3xl border border-stone-200 p-5 sm:p-6 shadow-xs space-y-5">
        <div>
          <h2 className="text-xl font-extrabold text-stone-900">
            Create a dining squad
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 mt-1">
            Set the basics once, then share one zero-login link with your group.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onCreateSquad({
              name,
              organiserName,
              date,
              timeWindow,
              partySize,
              areaId,
              collectionWindowSeconds,
            });
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-semibold text-stone-700">
                Outing name
              </span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Friday Dinner"
                className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500 min-h-[44px]"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-stone-700">
                Your name (Organiser)
              </span>
              <input
                type="text"
                required
                value={organiserName}
                onChange={(e) => setOrganiserName(e.target.value)}
                placeholder="e.g. Aarav"
                className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500 min-h-[44px]"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="block">
              <span className="text-xs font-semibold text-stone-700">
                Date (IST)
              </span>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500 min-h-[44px]"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-stone-700">
                Time window
              </span>
              <select
                value={timeWindow}
                onChange={(e) => setTimeWindow(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500 min-h-[44px]"
              >
                <option value="18:30 – 21:00 IST">Early Dinner (18:30 – 21:00 IST)</option>
                <option value="19:30 – 22:00 IST">Prime Dinner (19:30 – 22:00 IST)</option>
                <option value="20:30 – 23:00 IST">Late Dinner (20:30 – 23:00 IST)</option>
              </select>
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-stone-700">
                Party size (guests)
              </span>
              <input
                type="number"
                min={2}
                max={20}
                required
                value={partySize}
                onChange={(e) => setPartySize(Number(e.target.value))}
                className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500 min-h-[44px]"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-semibold text-stone-700">
                Area / City
              </span>
              <select
                value={areaId}
                onChange={(e) => setAreaId(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500 min-h-[44px]"
              >
                {areas.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-stone-700">
                Preference collection window
              </span>
              <select
                value={collectionWindowSeconds}
                onChange={(e) =>
                  setCollectionWindowSeconds(Number(e.target.value))
                }
                className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500 min-h-[44px]"
              >
                <option value={7200}>2 hours (Default)</option>
                <option value={3600}>1 hour</option>
                <option value={20}>20 seconds (Demo mode)</option>
              </select>
            </label>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white font-bold text-sm shadow-md shadow-orange-600/20 transition-all cursor-pointer min-h-[48px]"
          >
            <Sparkles className="w-4 h-4" />
            {busy ? 'Creating squad...' : 'Create squad & get invite link'}
          </button>
        </form>
      </div>
    );
  }

  // Lobby View
  const inviteUrl = `${window.location.origin}/?join=${squad.inviteCode}`;
  const respondedCount = squad.members.length;
  const nonResponders = Math.max(0, squad.partySize - respondedCount);
  const timerDone = squad.collectionClosed || secondsLeft === 0;

  return (
    <div className="space-y-4">
      {/* Header & Invite Link Card */}
      <div className="bg-white rounded-3xl border border-stone-200 p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-extrabold text-stone-900">
                {squad.name}
              </h2>
              {squad.isDemo && (
                <span className="text-[10px] font-bold uppercase tracking-wider bg-stone-100 text-stone-600 px-2 py-0.5 rounded-full border border-stone-200">
                  Seeded demo
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-stone-600 mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-orange-600" />
                {squad.area.label}
              </span>
              <span>· {squad.date}</span>
              <span>· {squad.timeWindow}</span>
            </p>
          </div>

          <div className="flex items-center gap-2 bg-orange-50 border border-orange-200 px-3.5 py-2 rounded-2xl">
            <Users className="w-4 h-4 text-orange-600" />
            <span className="text-sm font-extrabold text-orange-900">
              {respondedCount} of {squad.partySize} responded
            </span>
          </div>
        </div>

        {/* Shareable Link */}
        <div className="bg-stone-50 rounded-2xl border border-stone-200 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-stone-700">
              Zero-login guest invite link
            </span>
            <span className="text-[11px] text-emerald-700 font-medium">
              No Swiggy login required for guests
            </span>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              readOnly
              value={inviteUrl}
              className="flex-1 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-mono text-stone-700"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(inviteUrl);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1800);
                }}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-stone-100 border border-stone-300 text-xs font-semibold text-stone-800 cursor-pointer min-h-[40px]"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" /> Copy link
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => onOpenGuestView(squad.inviteCode)}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-xs font-semibold text-white cursor-pointer min-h-[40px]"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Open guest form
              </button>
            </div>
          </div>
        </div>

        {/* Collection Timer */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                timerDone
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-amber-100 text-amber-700'
              }`}
            >
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-stone-800">
                {timerDone
                  ? 'Collection window complete'
                  : `Collection window closes in ${formatCountdown(secondsLeft)}`}
              </div>
              <div className="text-[11px] text-stone-500">
                {timerDone
                  ? 'Ready to shortlist from submitted preferences.'
                  : 'Shortlists automatically on expiry, or shortlist immediately with partial responses.'}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {!timerDone && (
              <button
                type="button"
                disabled={busy}
                onClick={onSkipTimer}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold cursor-pointer min-h-[42px]"
              >
                <FastForward className="w-3.5 h-3.5 text-orange-600" />
                Skip ahead
              </button>
            )}
            <button
              type="button"
              disabled={busy || respondedCount === 0}
              onClick={onGenerateShortlist}
              className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 disabled:opacity-40 text-white text-xs sm:text-sm font-bold shadow-sm cursor-pointer min-h-[42px]"
            >
              <Sparkles className="w-4 h-4" />
              {busy ? 'Finding matches...' : 'Shortlist now'}
            </button>
          </div>
        </div>
      </div>

      {/* Partial response warning */}
      {nonResponders > 0 && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-900 space-y-1">
            <p className="font-bold">
              {nonResponders}{' '}
              {nonResponders === 1
                ? "member hasn't shared dietary needs"
                : "members haven't shared dietary needs"}
            </p>
            <p className="text-amber-800">
              If you shortlist now, non-responders ({nonResponders} of{' '}
              {squad.partySize}) are listed as{' '}
              <strong>assumed flexible</strong> and we'll keep reminding the squad on the vote screen.
            </p>
          </div>
        </div>
      )}

      {/* Responded Members List */}
      <div className="bg-white rounded-3xl border border-stone-200 p-5 shadow-xs space-y-3">
        <h3 className="text-sm font-bold text-stone-900">
          Responses so far ({respondedCount}/{squad.partySize})
        </h3>
        {squad.members.length === 0 ? (
          <p className="text-xs text-stone-500 py-4 text-center">
            No responses yet. Open the guest form or add a simulated member from Demo controls.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {squad.members.map((m) => (
              <div
                key={m.memberId}
                className="rounded-2xl border border-stone-200 bg-stone-50/70 p-3 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm text-stone-900">
                    {m.name}
                  </span>
                  <span className="text-xs font-semibold text-orange-700 bg-orange-50 px-2 py-0.5 rounded-full border border-orange-200">
                    Max ₹{m.maxBudget}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  <span className="px-2 py-0.5 rounded-full bg-white border border-stone-200 text-stone-700 font-medium capitalize">
                    Diet: {m.dietary}
                  </span>
                  {m.cuisines.map((c) => (
                    <span
                      key={c}
                      className="px-2 py-0.5 rounded-full bg-white border border-stone-200 text-stone-600"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            ))}
            {Array.from({ length: nonResponders }).map((_, i) => (
              <div
                key={`pending-${i}`}
                className="rounded-2xl border border-dashed border-stone-300 bg-stone-50/40 p-3 flex items-center justify-between text-xs text-stone-400"
              >
                <span>Invited guest #{respondedCount + i + 1}</span>
                <span className="italic">Pending (assumed flexible)</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
