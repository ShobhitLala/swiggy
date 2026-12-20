import {
  AlertTriangle,
  CalendarCheck2,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Lock,
  ShieldCheck,
  Store,
  Users,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { api, ApiError, type FallbackErrorPayload } from '../api/client';
import type {
  BookingRecord,
  DineoutMode,
  SlotFallbackData,
  Squad,
  TimeSlot,
} from '../types';

interface ConfirmScreenProps {
  squad: Squad;
  mode: DineoutMode;
  busy: boolean;
  onSquadUpdated: (squad: Squad) => void;
  onMcpCalled: () => void;
  onBackToSlots: () => void;
}

export function ConfirmScreen({
  squad,
  mode,
  busy,
  onSquadUpdated,
  onMcpCalled,
  onBackToSlots,
}: ConfirmScreenProps) {
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [phoneInput, setPhoneInput] = useState('9876543210');
  const [otpInput, setOtpInput] = useState('1234');
  const [loginStep, setLoginStep] = useState<'phone' | 'otp'>('phone');
  const [confirmRealToggle, setConfirmRealToggle] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [fallbackData, setFallbackData] = useState<SlotFallbackData | null>(null);
  const [errorState, setErrorState] = useState<{
    code?: string;
    message: string;
    nextAvailableDate?: string | null;
    runnerUpName?: string | null;
    runnerUpId?: string | null;
  } | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);

  const lockedVenue = squad.shortlist.find(
    (r) => r.restaurantId === squad.lockedRestaurantId
  );
  const uniqueVoters = new Set(squad.votes.map((v) => v.memberId)).size;

  const handleMockSwiggyLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await api.mockSwiggyLogin(squad.id);
    onSquadUpdated(res.squad);
    setLoginModalOpen(false);
    setLoginStep('phone');
  };

  const handleConfirmBooking = async () => {
    if (submitting || squad.booking?.status === 'CONFIRMED') return;
    setSubmitting(true);
    setErrorState(null);
    setFallbackData(null);

    try {
      const res = await api.confirmBooking(squad.id, {
        confirmRealReservation: confirmRealToggle,
      });
      onSquadUpdated(res.squad);
      onMcpCalled();
    } catch (err) {
      onMcpCalled();
      if (err instanceof ApiError && err.payload) {
        if (err.payload.status === 'SLOT_FALLBACK') {
          const fbPayload = err.payload as unknown as FallbackErrorPayload;
          setFallbackData(fbPayload.fallback);
          onSquadUpdated(fbPayload.squad);
          setSubmitting(false);
          return;
        }
        const runnerUp = fbRunnerUp(err.payload);
        setErrorState({
          code: typeof err.payload.code === 'string' ? err.payload.code : undefined,
          message: err.message,
          nextAvailableDate:
            typeof err.payload.nextAvailableDate === 'string'
              ? err.payload.nextAvailableDate
              : null,
          runnerUpName: runnerUp?.name ?? null,
          runnerUpId: runnerUp?.restaurantId ?? null,
        });
      } else {
        setErrorState({
          message:
            err instanceof Error ? err.message : 'Unable to confirm booking.',
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  function fbRunnerUp(payload: Record<string, unknown>) {
    const ru = payload.runnerUp as
      | { restaurantId?: string; name?: string }
      | null
      | undefined;
    return ru?.restaurantId && ru?.name ? ru : null;
  }

  const handlePickFallbackSlot = async (
    restaurantId: string,
    slot: TimeSlot
  ) => {
    const freeDeal = slot.deals.find((d) => d.isFree && !d.soldOut);
    if (!freeDeal) return;
    const res = await api.selectSlot(squad.id, {
      restaurantId,
      slotId: slot.slotId,
      itemId: freeDeal.itemId,
      reservationTime: slot.reservationTime,
      displayTimeIst: slot.displayTimeIst,
      isFree: true,
    });
    onSquadUpdated(res.squad);
    setFallbackData(null);
    setErrorState(null);
  };

  // --- Confirmed Booking View (Step 8d) ---
  const booking: BookingRecord | null = squad.booking;
  if (booking && booking.status === 'CONFIRMED') {
    const shareText = `Table booked for ${squad.name}! 🍽️\nVenue: ${booking.restaurantName}\nWhen: ${booking.date} at ${booking.displayTimeIst}\nParty size: ${booking.partySize} guests\nEst. cost: ~₹${booking.perPersonEstimate}/person\nBooking ID: ${booking.orderId}`;

    return (
      <div className="space-y-4">
        <div className="bg-white rounded-3xl border border-emerald-300 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <CalendarCheck2 className="w-6 h-6" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    Status: {booking.status}
                  </span>
                  {booking.isSimulated && (
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                      Simulated data
                    </span>
                  )}
                </div>
                <h2 className="text-xl font-extrabold text-stone-900 mt-1">
                  {booking.restaurantName}
                </h2>
              </div>
            </div>

            <div className="text-right bg-stone-50 border border-stone-200 rounded-2xl px-3.5 py-2">
              <div className="text-[10px] uppercase tracking-wider text-stone-500 font-semibold">
                Booking ID
              </div>
              <code className="text-xs font-mono font-bold text-stone-900">
                {booking.orderId}
              </code>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
            <div className="bg-stone-50 rounded-2xl p-3 border border-stone-200/70">
              <span className="text-stone-500 block">Date & Time</span>
              <strong className="text-stone-900">
                {booking.date} · {booking.displayTimeIst}
              </strong>
            </div>
            <div className="bg-stone-50 rounded-2xl p-3 border border-stone-200/70">
              <span className="text-stone-500 block">Party size</span>
              <strong className="text-stone-900">
                {booking.partySize} guests
              </strong>
            </div>
            <div className="bg-stone-50 rounded-2xl p-3 border border-stone-200/70">
              <span className="text-stone-500 block">Cost estimate</span>
              <strong className="text-stone-900">
                ₹{booking.perPersonEstimate}/person (estimate)
              </strong>
            </div>
            <div className="bg-stone-50 rounded-2xl p-3 border border-stone-200/70">
              <span className="text-stone-500 block">Confirmation code</span>
              <strong className="text-stone-900 font-mono">
                {booking.confirmationCode ?? '—'}
              </strong>
            </div>
          </div>
        </div>

        {/* Share with squad card */}
        <div className="bg-white rounded-3xl border border-stone-200 p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-stone-900">
              Share with squad
            </h3>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(shareText);
                setCopiedShare(true);
                setTimeout(() => setCopiedShare(false), 1800);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold cursor-pointer"
            >
              {copiedShare ? (
                <>
                  <Check className="w-3.5 h-3.5" /> Copied message
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" /> Copy for group chat
                </>
              )}
            </button>
          </div>
          <pre className="text-xs font-sans bg-stone-50 rounded-2xl p-3.5 border border-stone-200/80 whitespace-pre-wrap text-stone-700">
            {shareText}
          </pre>
        </div>

        {/* What the restaurant sees (merchant card) */}
        <div className="bg-stone-900 text-stone-100 rounded-3xl p-5 shadow-xs space-y-3 border border-stone-700">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Store className="w-4 h-4 text-orange-400" />
              <h3 className="text-sm font-extrabold">What the restaurant sees</h3>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-stone-800 text-amber-300 border border-stone-700">
              Simulated merchant view, illustrative, not an existing Swiggy feature
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="bg-stone-800/80 rounded-2xl p-3 border border-stone-700">
              <span className="text-stone-400 block">Party size</span>
              <strong className="text-white text-sm">
                Table for {booking.partySize}
              </strong>
            </div>
            <div className="bg-stone-800/80 rounded-2xl p-3 border border-stone-700">
              <span className="text-stone-400 block">Date & Time (IST)</span>
              <strong className="text-white text-sm">
                {booking.date} · {booking.displayTimeIst}
              </strong>
            </div>
            <div className="bg-stone-800/80 rounded-2xl p-3 border border-stone-700">
              <span className="text-stone-400 block">Booked by</span>
              <strong className="text-white text-sm">{booking.bookedBy}</strong>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Booking Summary Card */}
      <div className="bg-white rounded-3xl border border-stone-200 p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-orange-700 bg-orange-50 border border-orange-200 px-2.5 py-0.5 rounded-full">
              Final confirmation
            </span>
            <h2 className="text-xl font-extrabold text-stone-900 mt-1.5">
              {lockedVenue?.name ?? 'Selected restaurant'}
            </h2>
            <p className="text-xs text-stone-600 mt-0.5">
              {lockedVenue?.area} · {lockedVenue?.address}
            </p>
          </div>
          {lockedVenue?.isSimulated && (
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
              Simulated data
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
          <div className="bg-stone-50 rounded-2xl p-3 border border-stone-200/80">
            <span className="text-stone-500 block">Date</span>
            <strong className="text-stone-900">{squad.date}</strong>
          </div>
          <div className="bg-stone-50 rounded-2xl p-3 border border-stone-200/80">
            <span className="text-stone-500 block">Time (IST)</span>
            <strong className="text-stone-900">
              {squad.selectedDisplayTimeIst ?? 'Select slot'}
            </strong>
          </div>
          <div className="bg-stone-50 rounded-2xl p-3 border border-stone-200/80">
            <span className="text-stone-500 block">Party size</span>
            <strong className="text-stone-900 inline-flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-orange-600" />
              {squad.partySize} guests
            </strong>
          </div>
          <div className="bg-stone-50 rounded-2xl p-3 border border-stone-200/80">
            <span className="text-stone-500 block">Per-person estimate</span>
            <strong className="text-stone-900">
              ₹{lockedVenue?.perPersonEstimate ?? '—'} (estimate)
            </strong>
          </div>
        </div>

        <div className="text-xs text-stone-600 flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-stone-100">
          <span>
            <strong>{uniqueVoters}</strong> member
            {uniqueVoters === 1 ? '' : 's'} voted on the shortlist
          </span>
          <button
            type="button"
            onClick={onBackToSlots}
            className="text-orange-700 font-semibold hover:underline cursor-pointer"
          >
            Change time slot
          </button>
        </div>
      </div>

      {/* Graceful Slot Fallback Panel */}
      {fallbackData && (
        <div className="bg-white rounded-3xl border-2 border-orange-400 p-5 shadow-md space-y-4">
          <div className="rounded-2xl bg-orange-600 text-white px-4 py-2.5 flex items-center justify-between gap-2 text-xs font-bold">
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Squad notified: #1 slot just disappeared — verified alternatives ready
            </span>
            <span className="text-[10px] uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full">
              Manual pick required
            </span>
          </div>

          <p className="text-xs text-stone-700">
            Our pre-booking recheck caught that the chosen slot is no longer open. We fetched nearby slots and your #2 voted venue in parallel — pick one below and re-confirm (we never auto-book):
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* (A) #1 venue nearest slots within ±30 mins */}
            <div className="rounded-2xl border border-stone-200 bg-stone-50 p-4 space-y-2.5">
              <div className="text-xs font-extrabold text-stone-900">
                A) {fallbackData.primaryRestaurant?.name} · Nearby (±30 min)
              </div>
              {fallbackData.primaryNearbySlots.length === 0 ? (
                <p className="text-xs text-stone-500">
                  No nearby free slots remain at this venue.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {fallbackData.primaryNearbySlots.map((slot) => (
                    <button
                      key={slot.slotId}
                      type="button"
                      onClick={() =>
                        handlePickFallbackSlot(
                          fallbackData.primaryRestaurant!.restaurantId,
                          slot
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-orange-50 border border-stone-300 hover:border-orange-500 text-xs font-bold text-stone-800 cursor-pointer"
                    >
                      <Clock className="w-3.5 h-3.5 text-orange-600" />
                      {slot.displayTimeIst}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* (B) #2 voted venue verified slots */}
            <div className="rounded-2xl border border-stone-200 bg-stone-50 p-4 space-y-2.5">
              <div className="text-xs font-extrabold text-stone-900">
                B) #2 Voted: {fallbackData.runnerUpRestaurant?.name ?? 'Runner-up'}
              </div>
              {!fallbackData.runnerUpRestaurant ||
              fallbackData.runnerUpSlots.length === 0 ? (
                <p className="text-xs text-stone-500">
                  No verified free slots available for runner-up.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {fallbackData.runnerUpSlots.map((slot) => (
                    <button
                      key={slot.slotId}
                      type="button"
                      onClick={() =>
                        handlePickFallbackSlot(
                          fallbackData.runnerUpRestaurant!.restaurantId,
                          slot
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-orange-50 border border-stone-300 hover:border-orange-500 text-xs font-bold text-stone-800 cursor-pointer"
                    >
                      <Clock className="w-3.5 h-3.5 text-orange-600" />
                      {slot.displayTimeIst}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Friendly error states (NOT_BOOKABLE, BOOKING_WINDOW_CLOSED, 5xx) */}
      {errorState && (
        <div className="rounded-2xl bg-red-50 border border-red-200 p-4 space-y-2">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div className="text-xs text-red-950 space-y-1">
              <p className="font-bold">
                {errorState.code === 'RESTAURANT_NOT_BOOKABLE'
                  ? 'Venue not accepting online table bookings'
                  : errorState.code === 'BOOKING_WINDOW_CLOSED'
                    ? 'Booking window closed for this date'
                    : errorState.code === 'AMBIGUOUS_5XX'
                      ? 'Could not confirm booking (no automatic retry)'
                      : 'Booking check notice'}
              </p>
              <p>{errorState.message}</p>
              {errorState.code === 'RESTAURANT_NOT_BOOKABLE' && (
                <p className="text-red-800">
                  Tip: Walk-in dining may still be available, or check your #2 runner-up.
                </p>
              )}
              {errorState.code === 'BOOKING_WINDOW_CLOSED' &&
                errorState.nextAvailableDate && (
                  <p className="font-semibold">
                    Next available day: {errorState.nextAvailableDate}
                  </p>
                )}
            </div>
          </div>
        </div>
      )}

      {/* Swiggy Login Gate (ONLY here at Confirm) + Organiser Confirm Button */}
      <div className="bg-white rounded-3xl border border-stone-200 p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-extrabold text-stone-900">
              Organiser booking authorisation
            </h3>
            <p className="text-xs text-stone-600 mt-0.5">
              Guests never log in. Only the organiser links Swiggy at the final confirm step.
            </p>
          </div>

          {mode === 'simulated' && (
            <button
              type="button"
              onClick={() => setLoginModalOpen(true)}
              className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border cursor-pointer min-h-[42px] shrink-0 ${
                squad.swiggyAuthSimulated
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                  : 'bg-stone-900 hover:bg-stone-800 text-white border-stone-900'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              {squad.swiggyAuthSimulated
                ? 'Logged in with Swiggy (Simulated)'
                : 'Log in with Swiggy'}
            </button>
          )}
        </div>

        {mode === 'live' && (
          <label className="flex items-start gap-2.5 p-3 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-950 cursor-pointer">
            <input
              type="checkbox"
              checked={confirmRealToggle}
              onChange={(e) => setConfirmRealToggle(e.target.checked)}
              className="mt-0.5 accent-orange-600"
            />
            <span className="font-semibold">
              I understand this places a real reservation via Swiggy Dineout MCP.
            </span>
          </label>
        )}

        <button
          type="button"
          disabled={
            busy ||
            submitting ||
            !squad.selectedSlotId ||
            squad.bookingAttempted ||
            (mode === 'simulated' && !squad.swiggyAuthSimulated) ||
            (mode === 'live' && !confirmRealToggle)
          }
          onClick={handleConfirmBooking}
          className="w-full py-3.5 px-6 rounded-2xl bg-orange-600 hover:bg-orange-700 disabled:bg-stone-300 disabled:text-stone-500 text-white font-bold text-sm shadow-md shadow-orange-600/20 inline-flex items-center justify-center gap-2 cursor-pointer min-h-[48px] transition-colors"
        >
          <Lock className="w-4 h-4" />
          {submitting
            ? 'Rechecking slot & calling book_table...'
            : squad.bookingAttempted
              ? 'Booking attempt completed (single-fire guard)'
              : `Confirm booking for ${squad.partySize} guests`}
        </button>

        <p className="text-[11px] text-stone-500 text-center">
          Single-fire guard: <code className="font-mono">book_table</code> is non-idempotent and will never auto-retry.
        </p>
      </div>

      {/* Mock Swiggy Login Modal (Simulated mode only) */}
      {loginModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/50 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-stone-200 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                  Simulated Swiggy login for demo
                </span>
                <h3 className="text-lg font-extrabold text-stone-900 mt-1.5">
                  Log in with Swiggy
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLoginModalOpen(false)}
                className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {loginStep === 'phone' ? (
              <div className="space-y-3">
                <label className="block text-xs">
                  <span className="font-semibold text-stone-700">
                    Phone number (demo)
                  </span>
                  <input
                    type="tel"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setLoginStep('otp')}
                  className="w-full py-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs cursor-pointer"
                >
                  Send simulated OTP
                </button>
              </div>
            ) : (
              <form onSubmit={handleMockSwiggyLogin} className="space-y-3">
                <label className="block text-xs">
                  <span className="font-semibold text-stone-700">
                    Enter 4-digit OTP (demo)
                  </span>
                  <input
                    type="text"
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm font-mono tracking-widest"
                  />
                </label>
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs cursor-pointer"
                >
                  Verify & link organiser session
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
