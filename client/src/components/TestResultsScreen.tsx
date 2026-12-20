import { BarChart3, Download, RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { api } from '../api/client';
import type { MetricsSnapshot } from '../types';

export function TestResultsScreen() {
  const [data, setData] = useState<MetricsSnapshot | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const snap = await api.getMetrics();
      setData(snap);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-3xl border border-stone-200 p-5 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-700 border border-stone-200">
              Real sessions only · is_demo=true excluded
            </span>
            <span className="text-xs font-extrabold text-orange-700 bg-orange-50 px-2.5 py-0.5 rounded-full border border-orange-200">
              n = {data?.nSquads ?? 0} squads
            </span>
          </div>
          <h2 className="text-xl font-extrabold text-stone-900 mt-1.5">
            Validation & Test Results
          </h2>
          <p className="text-xs text-stone-600 mt-0.5">
            Computed exclusively from live non-demo sessions recorded via instrumentation.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={load}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-xs font-semibold text-stone-700 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <a
            href="/api/metrics/csv"
            download="squad-concierge-validation-metrics.csv"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </a>
        </div>
      </div>

      {loading && !data ? (
        <div className="bg-white rounded-3xl border border-stone-200 p-8 animate-pulse h-40" />
      ) : !data || data.nSquads === 0 ? (
        <div className="bg-white rounded-3xl border border-stone-200 p-8 text-center space-y-2">
          <BarChart3 className="w-8 h-8 text-stone-300 mx-auto" />
          <h3 className="text-base font-bold text-stone-800">
            n = 0 squads recorded yet
          </h3>
          <p className="text-xs text-stone-500 max-w-md mx-auto">
            Seeded demo sessions (like “Friday Dinner, 8 friends”) carry{' '}
            <code className="font-mono">is_demo=true</code> and are excluded from all validation metrics. Start a new squad from the Intro screen to record a real test session.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-xs">
              <div className="text-[11px] text-stone-500 font-semibold">
                Avg time to lock choice
              </div>
              <div className="text-xl font-extrabold text-stone-900 mt-1">
                {data.avgTimeToLockSec !== null
                  ? `${data.avgTimeToLockSec}s`
                  : '—'}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-xs">
              <div className="text-[11px] text-stone-500 font-semibold">
                Avg time to booking
              </div>
              <div className="text-xl font-extrabold text-stone-900 mt-1">
                {data.avgTimeToConfirmSec !== null
                  ? `${data.avgTimeToConfirmSec}s`
                  : '—'}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-xs">
              <div className="text-[11px] text-stone-500 font-semibold">
                Invite-to-vote rate
              </div>
              <div className="text-xl font-extrabold text-orange-600 mt-1">
                {data.inviteToVoteRatePct !== null
                  ? `${data.inviteToVoteRatePct}%`
                  : '—'}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-xs">
              <div className="text-[11px] text-stone-500 font-semibold">
                Shortlist → Booking conv.
              </div>
              <div className="text-xl font-extrabold text-emerald-700 mt-1">
                {data.shortlistToBookingConversionPct !== null
                  ? `${data.shortlistToBookingConversionPct}%`
                  : '—'}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-stone-200 p-5 shadow-xs overflow-x-auto">
            <h3 className="text-sm font-bold text-stone-900 mb-3">
              Recorded non-demo squads ({data.nSquads})
            </h3>
            <table className="w-full text-left border-collapse text-xs min-w-[540px]">
              <thead>
                <tr className="border-b border-stone-200 text-stone-500">
                  <th className="py-2 pr-3">Squad</th>
                  <th className="py-2 px-2">Responded</th>
                  <th className="py-2 px-2">Invite → Vote</th>
                  <th className="py-2 px-2">Time to Lock</th>
                  <th className="py-2 px-2">Time to Confirm</th>
                  <th className="py-2 px-2">Booked</th>
                  <th className="py-2 pl-2">Fallback</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {data.squads.map((row) => (
                  <tr key={row.squadId}>
                    <td className="py-2.5 pr-3 font-semibold text-stone-900">
                      {row.name}
                    </td>
                    <td className="py-2.5 px-2">
                      {row.respondedCount}/{row.partySize}
                    </td>
                    <td className="py-2.5 px-2">{row.inviteToVoteRatePct}%</td>
                    <td className="py-2.5 px-2">
                      {row.timeToLockSec !== null ? `${row.timeToLockSec}s` : '—'}
                    </td>
                    <td className="py-2.5 px-2">
                      {row.timeToConfirmSec !== null
                        ? `${row.timeToConfirmSec}s`
                        : '—'}
                    </td>
                    <td className="py-2.5 px-2">
                      {row.booked ? 'Yes' : 'No'}
                    </td>
                    <td className="py-2.5 pl-2">
                      {row.fallbackUsed ? 'Yes' : 'No'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
