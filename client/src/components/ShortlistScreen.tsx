import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  MapPin,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';
import type { Squad } from '../types';

interface ShortlistScreenProps {
  squad: Squad;
  busy: boolean;
  onRegenerateShortlist: () => void;
  onProceedToVote: () => void;
}

export function ShortlistScreen({
  squad,
  busy,
  onRegenerateShortlist,
  onProceedToVote,
}: ShortlistScreenProps) {
  const { groupSummary: gs, shortlist } = squad;

  return (
    <div className="space-y-4">
      {/* Partial responses warning */}
      {gs.nonRespondersCount > 0 && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-950 space-y-1">
            <p className="font-bold">
              {gs.dietaryWarning} · {gs.nonRespondersLabel}
            </p>
            <p className="text-amber-800">
              Generated from partial responses ({gs.respondedCount} of{' '}
              {gs.intendedPartySize} responded). We'll repeat this reminder on the vote screen.
            </p>
          </div>
        </div>
      )}

      {/* Screen 4: Group Summary — WHO sets each limit */}
      <section className="bg-white rounded-3xl border border-stone-200 p-5 shadow-xs space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-orange-700 bg-orange-50 border border-orange-200 px-2.5 py-0.5 rounded-full">
              Group Summary
            </span>
            <h2 className="text-lg font-extrabold text-stone-900 mt-1.5">
              Combined squad constraints ({gs.respondedCount}/{gs.intendedPartySize})
            </h2>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={onRegenerateShortlist}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-xs font-semibold text-stone-700 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${busy ? 'animate-spin' : ''}`} />
            Refresh shortlist
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="rounded-2xl bg-stone-50 border border-stone-200/80 p-3">
            <div className="text-[11px] font-semibold text-stone-500 uppercase tracking-wider">
              Hard budget ceiling
            </div>
            <div className="mt-1 text-sm font-bold text-stone-900">
              {gs.budgetCeiling !== null
                ? `Budget ceiling ₹${gs.budgetCeiling}/person, set by ${gs.budgetSetterName}`
                : 'No budget ceiling set'}
            </div>
          </div>

          <div className="rounded-2xl bg-stone-50 border border-stone-200/80 p-3">
            <div className="text-[11px] font-semibold text-stone-500 uppercase tracking-wider">
              Party size & non-responders
            </div>
            <div className="mt-1 text-sm font-bold text-stone-900">
              {gs.intendedPartySize} guests total
            </div>
            <div className="text-[11px] text-stone-600 mt-0.5">
              {gs.nonRespondersLabel}
            </div>
          </div>

          <div className="rounded-2xl bg-stone-50 border border-stone-200/80 p-3">
            <div className="text-[11px] font-semibold text-stone-500 uppercase tracking-wider">
              Dietary requirements
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {gs.dietaryBreakdown.map((d) => (
                <span
                  key={d.dietary}
                  className="px-2.5 py-1 rounded-full bg-white border border-stone-200 text-stone-800 font-medium"
                >
                  <strong className="capitalize">{d.dietary}</strong>:{' '}
                  {d.members.join(', ')}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-stone-50 border border-stone-200/80 p-3">
            <div className="text-[11px] font-semibold text-stone-500 uppercase tracking-wider">
              Top cuisines & overlap times
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {gs.topCuisines.slice(0, 4).map((c) => (
                <span
                  key={c.cuisine}
                  className="px-2 py-0.5 rounded-full bg-orange-50 text-orange-800 border border-orange-200 font-medium"
                >
                  {c.cuisine} ({c.count})
                </span>
              ))}
              {gs.sharedAvailability.slice(0, 2).map((a) => (
                <span
                  key={a.slot}
                  className="px-2 py-0.5 rounded-full bg-white text-stone-700 border border-stone-200"
                >
                  {a.slot} IST ({a.count})
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Screen 5: Shortlist Cards */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-base font-extrabold text-stone-900">
            Group-fit shortlist ({shortlist.length} venues)
          </h3>
          <button
            type="button"
            onClick={onProceedToVote}
            disabled={shortlist.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 disabled:opacity-40 text-white text-xs sm:text-sm font-bold shadow-xs cursor-pointer min-h-[40px]"
          >
            Go to Squad Vote
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {busy && shortlist.length === 0 ? (
          <div className="space-y-3">
            {[1, 2, 3].map((k) => (
              <div
                key={k}
                className="bg-white rounded-3xl border border-stone-200 p-5 animate-pulse space-y-3"
              >
                <div className="h-5 bg-stone-200 rounded w-1/2" />
                <div className="h-4 bg-stone-100 rounded w-3/4" />
                <div className="h-16 bg-stone-100 rounded-xl" />
              </div>
            ))}
          </div>
        ) : shortlist.length === 0 ? (
          <div className="bg-white rounded-3xl border border-stone-200 p-8 text-center space-y-3">
            <p className="text-sm font-semibold text-stone-700">
              No shortlist generated yet.
            </p>
            <button
              type="button"
              onClick={onRegenerateShortlist}
              className="px-5 py-2.5 rounded-xl bg-orange-600 text-white text-xs font-bold cursor-pointer"
            >
              Generate shortlist
            </button>
          </div>
        ) : (
          <div className="space-y-3.5">
            {shortlist.map((opt, idx) => (
              <article
                key={opt.restaurantId}
                className="bg-white rounded-3xl border border-stone-200 p-5 shadow-xs space-y-3.5 hover:border-orange-300 transition-colors"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-stone-400">
                        #{idx + 1}
                      </span>
                      <h4 className="text-base sm:text-lg font-extrabold text-stone-900">
                        {opt.name}
                      </h4>
                      {opt.isSimulated && (
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                          Simulated data
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-600 mt-1">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-stone-400" />
                        {opt.area}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-stone-800">
                        <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                        {opt.rating} ({opt.ratingCount})
                      </span>
                      <span>{opt.cuisines.join(' · ')}</span>
                    </div>
                  </div>

                  {/* Match score pill */}
                  <div className="text-right bg-orange-50 border border-orange-200 rounded-2xl px-3.5 py-2">
                    <div className="text-[10px] uppercase tracking-wider font-bold text-orange-700">
                      Squad Fit
                    </div>
                    <div className="text-lg font-extrabold text-orange-600 leading-tight">
                      {opt.breakdown.totalScore}/100
                    </div>
                  </div>
                </div>

                {/* Price estimate + Dietary + Party Size badges */}
                <div className="flex flex-wrap gap-2 text-xs">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-semibold border ${
                      opt.breakdown.fitsBudget
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-red-50 text-red-800 border-red-200'
                    }`}
                  >
                    ₹{opt.perPersonEstimate}/person (estimate · ₹{opt.costForTwo} for two)
                  </span>

                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-semibold border ${
                      opt.breakdown.fitsPartySize
                        ? 'bg-stone-100 text-stone-800 border-stone-200'
                        : 'bg-red-50 text-red-800 border-red-200'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5" />
                    Up to {opt.maxPartySize} guests
                  </span>

                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-semibold border ${
                      opt.breakdown.dietaryStatus === 'confirmed'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}
                  >
                    {opt.breakdown.dietaryStatus === 'confirmed' ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <HelpCircle className="w-3.5 h-3.5" />
                    )}
                    {opt.breakdown.dietaryNote}
                  </span>
                </div>

                {/* Grounded AI explanation */}
                <div className="rounded-2xl bg-orange-50/50 border border-orange-100 p-3 flex items-start gap-2.5">
                  <Sparkles className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                  <div className="text-xs text-stone-800 leading-relaxed">
                    <span className="font-bold text-stone-900">
                      Why this fits your squad:{' '}
                    </span>
                    {opt.whyThisFits}
                  </div>
                </div>

                {/* Transparent score breakdown */}
                <div className="grid grid-cols-3 gap-2 pt-1 text-[11px] text-stone-600">
                  <div className="bg-stone-50 rounded-xl px-2.5 py-1.5 border border-stone-100">
                    <span className="text-stone-400 block">Cuisine overlap</span>
                    <strong className="text-stone-800">
                      {opt.breakdown.cuisineOverlapScore}/40
                    </strong>
                  </div>
                  <div className="bg-stone-50 rounded-xl px-2.5 py-1.5 border border-stone-100">
                    <span className="text-stone-400 block">Budget headroom</span>
                    <strong className="text-stone-800">
                      {opt.breakdown.budgetHeadroomScore}/30
                    </strong>
                  </div>
                  <div className="bg-stone-50 rounded-xl px-2.5 py-1.5 border border-stone-100">
                    <span className="text-stone-400 block">MCP rating</span>
                    <strong className="text-stone-800">
                      {opt.breakdown.ratingScore}/30
                    </strong>
                  </div>
                </div>

                {!opt.breakdown.fitsBudget && (
                  <div className="flex items-center gap-1.5 text-[11px] text-red-700 font-medium">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    Estimate exceeds {gs.budgetSetterName}'s ₹{gs.budgetCeiling} ceiling.
                  </div>
                )}
              </article>
            ))}
          </div>
        )}

        {shortlist.length > 0 && (
          <div className="pt-2">
            <button
              type="button"
              onClick={onProceedToVote}
              className="w-full py-3.5 px-6 rounded-2xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm shadow-md shadow-orange-600/20 inline-flex items-center justify-center gap-2 cursor-pointer min-h-[48px]"
            >
              Vote on shortlist
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
