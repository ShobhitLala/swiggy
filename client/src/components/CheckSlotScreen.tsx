import {
  AlertCircle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Clock,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { api, ApiError } from '../api/client';
import type { ShortlistOption, Squad, TimeSlot } from '../types';

interface CheckSlotScreenProps {
  squad: Squad;
  busy: boolean;
  onSelectSlot: (payload: {
    restaurantId: string;
    slotId: string;
    itemId: string;
    reservationTime: string;
    displayTimeIst: string;
    isFree: boolean;
  }) => Promise<void>;
  onMcpCalled: () => void;
}

export function CheckSlotScreen({
  squad,
  busy,
  onSelectSlot,
  onMcpCalled,
}: CheckSlotScreenProps) {
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [paidWarning, setPaidWarning] = useState<string | null>(null);
  const [activeRestId, setActiveRestId] = useState(
    squad.lockedRestaurantId ?? squad.shortlist[0]?.restaurantId ?? ''
  );
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [isBookable, setIsBookable] = useState(true);
  const [bookingWindowClosed, setBookingWindowClosed] = useState(false);
  const [nextAvailableDate, setNextAvailableDate] = useState<string | null>(
    null
  );
  const [restaurant, setRestaurant] = useState<ShortlistOption | null>(null);
  const [runnerUp, setRunnerUp] = useState<ShortlistOption | null>(null);
  const [quieterRuleLabel, setQuieterRuleLabel] = useState(
    'Mon–Thu, before 19:00 IST'
  );

  const fetchSlots = async (targetRestId: string) => {
    if (!targetRestId) return;
    setLoading(true);
    setErrorMsg(null);
    setPaidWarning(null);
    try {
      const res = await api.getSlots(squad.id, targetRestId);
      setSlots(res.slots);
      setIsBookable(res.isBookable);
      setBookingWindowClosed(Boolean(res.bookingWindowClosed));
      setNextAvailableDate(res.nextAvailableDate ?? null);
      setRestaurant(res.restaurant);
      setRunnerUp(res.runnerUp);
      setQuieterRuleLabel(res.quieterRuleLabel);
      onMcpCalled();
    } catch (err) {
      setErrorMsg(
        err instanceof ApiError ? err.message : 'Unable to check slots.'
      );
      onMcpCalled();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeRestId) {
      void fetchSlots(activeRestId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [squad.id, activeRestId]);

  const handlePickSlot = async (slot: TimeSlot) => {
    setPaidWarning(null);
    const freeDeal = slot.deals.find((d) => d.isFree && !d.soldOut);
    if (!freeDeal) {
      const paidDeal = slot.deals.find((d) => !d.isFree);
      if (paidDeal) {
        setPaidWarning(
          "Paid prebook isn't supported in this prototype, finish it in the Swiggy app"
        );
      } else {
        setPaidWarning('This slot has no available deals left.');
      }
      return;
    }

    try {
      await onSelectSlot({
        restaurantId: activeRestId,
        slotId: slot.slotId,
        itemId: freeDeal.itemId,
        reservationTime: slot.reservationTime,
        displayTimeIst: slot.displayTimeIst,
        isFree: true,
      });
    } catch (err) {
      setPaidWarning(
        err instanceof ApiError ? err.message : 'Could not select slot.'
      );
    }
  };

  const displayVenue =
    restaurant ??
    squad.shortlist.find((r) => r.restaurantId === activeRestId) ??
    null;

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-3xl border border-stone-200 p-5 shadow-xs space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-orange-700 bg-orange-50 border border-orange-200 px-2.5 py-0.5 rounded-full">
                Full-party slot check
              </span>
              {displayVenue?.isSimulated && (
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                  Simulated data
                </span>
              )}
            </div>
            <h2 className="text-xl font-extrabold text-stone-900 mt-1.5">
              {displayVenue?.name ?? 'Locked venue'}
            </h2>
            <p className="text-xs text-stone-600 mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="inline-flex items-center gap-1 font-semibold text-stone-800">
                <Users className="w-3.5 h-3.5 text-orange-600" />
                Party of {squad.partySize}
              </span>
              <span>· {squad.date} (IST)</span>
              <span>· {displayVenue?.area}</span>
            </p>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={() => fetchSlots(activeRestId)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-xs font-semibold text-stone-700 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Recheck slots
          </button>
        </div>

        <div className="text-[11px] text-stone-600 bg-stone-50 rounded-xl p-2.5 border border-stone-200/70 flex flex-wrap items-center justify-between gap-2">
          <span>
            Quieter-time rule (<strong>{quieterRuleLabel}</strong>): sorted first when your squad's availability matches; peak slots stay visible.
          </span>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-500">
            Our rule, not Swiggy data
          </span>
        </div>
      </div>

      {paidWarning && (
        <div
          role="alert"
          className="rounded-2xl bg-amber-50 border border-amber-300 p-4 flex items-start gap-3"
        >
          <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-950">
            <p className="font-bold">Free reservations only in prototype</p>
            <p className="mt-0.5">{paidWarning}</p>
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="rounded-2xl bg-red-50 border border-red-200 p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div className="text-xs text-red-900">
            <p className="font-bold">Slot check error</p>
            <p className="mt-0.5">{errorMsg}</p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="bg-white rounded-2xl border border-stone-200 p-4 animate-pulse space-y-2"
            >
              <div className="h-5 bg-stone-200 rounded w-1/3" />
              <div className="h-4 bg-stone-100 rounded w-2/3" />
            </div>
          ))}
        </div>
      ) : !isBookable || bookingWindowClosed || slots.length === 0 ? (
        <div className="bg-white rounded-3xl border border-amber-200 p-6 text-center space-y-3">
          <CalendarClock className="w-8 h-8 text-amber-600 mx-auto" />
          <h3 className="text-base font-extrabold text-stone-900">
            {!isBookable
              ? 'Online table booking is unavailable here'
              : bookingWindowClosed
                ? 'Booking window closed for this date'
                : `No verified slots for ${squad.partySize} guests on ${squad.date}`}
          </h3>
          <p className="text-xs text-stone-600 max-w-md mx-auto">
            {!isBookable
              ? 'You can visit as a walk-in group or switch immediately to your squad’s runner-up.'
              : bookingWindowClosed && nextAvailableDate
                ? `Next available booking date starts ${nextAvailableDate}.`
                : 'Party size may exceed remaining table inventory at this venue.'}
          </p>
          {runnerUp && runnerUp.restaurantId !== activeRestId && (
            <button
              type="button"
              onClick={() => setActiveRestId(runnerUp.restaurantId)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold cursor-pointer"
            >
              Check runner-up: {runnerUp.name}
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {slots.map((slot) => {
            const freeDeal = slot.deals.find((d) => d.isFree && !d.soldOut);
            const paidDeal = !freeDeal ? slot.deals.find((d) => !d.isFree) : null;
            const isSelected = squad.selectedSlotId === slot.slotId;

            return (
              <button
                key={slot.slotId}
                type="button"
                disabled={busy}
                onClick={() => handlePickSlot(slot)}
                className={`text-left rounded-2xl border p-4 transition-all cursor-pointer space-y-2.5 min-h-[96px] ${
                  isSelected
                    ? 'bg-orange-50 border-orange-500 ring-2 ring-orange-200'
                    : paidDeal
                      ? 'bg-stone-50 border-stone-200 hover:border-amber-300'
                      : 'bg-white border-stone-200 hover:border-orange-400 hover:shadow-xs'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-orange-600" />
                    <span className="text-base font-extrabold text-stone-900">
                      {slot.displayTimeIst}
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-stone-500">
                    {slot.availableInventory} tables left
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {slot.isQuieterTime && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
                      <Sparkles className="w-3 h-3" />
                      Quieter time · our rule, not Swiggy data
                    </span>
                  )}

                  {slot.matchesSquadAvailability && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <CheckCircle2 className="w-3 h-3" />
                      Fits squad times
                    </span>
                  )}

                  {freeDeal ? (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-stone-100 text-stone-700 border border-stone-200">
                      Free table reservation
                    </span>
                  ) : paidDeal ? (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                      Paid prebook (unsupported in prototype)
                    </span>
                  ) : null}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
