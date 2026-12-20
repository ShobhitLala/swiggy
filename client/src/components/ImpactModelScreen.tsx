import { Calculator, Info } from 'lucide-react';
import { useState } from 'react';

function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

function parseOptionalNumber(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const n = Number(trimmed);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

export function ImpactModelScreen() {
  // Blank survey inputs by default (never invent values)
  const [failedPlansRaw, setFailedPlansRaw] = useState('');
  const [newUsersPerSquadRaw, setNewUsersPerSquadRaw] = useState('');
  const [cacSavedRaw, setCacSavedRaw] = useState('');

  // Editable defaults with explicit source/assumption labels
  const [conservativePct, setConservativePct] = useState('15');
  const [basePct, setBasePct] = useState('25');
  const [optimisticPct, setOptimisticPct] = useState('35');
  const [avgPartySizeRaw, setAvgPartySizeRaw] = useState('8');
  const [billPerCoverRaw, setBillPerCoverRaw] = useState('750');
  const [takeRatePctRaw, setTakeRatePctRaw] = useState('8.7');

  const failedPlans = parseOptionalNumber(failedPlansRaw);
  const newUsersPerSquad = parseOptionalNumber(newUsersPerSquadRaw);
  const cacSaved = parseOptionalNumber(cacSavedRaw);
  const avgPartySize = parseOptionalNumber(avgPartySizeRaw);
  const billPerCover = parseOptionalNumber(billPerCoverRaw);
  const takeRatePct = parseOptionalNumber(takeRatePctRaw);

  const scenarios = [
    { name: 'Conservative', pct: parseOptionalNumber(conservativePct) },
    { name: 'Base', pct: parseOptionalNumber(basePct) },
    { name: 'Optimistic', pct: parseOptionalNumber(optimisticPct) },
  ];

  const computeRow = (convPct: number | null) => {
    const bookingsPerMonth =
      failedPlans !== null && convPct !== null
        ? failedPlans * (convPct / 100)
        : null;

    const annualDirectCostSaved =
      bookingsPerMonth !== null &&
      newUsersPerSquad !== null &&
      cacSaved !== null
        ? bookingsPerMonth * newUsersPerSquad * cacSaved * 12
        : null;

    const annualIncrementalRevenue =
      bookingsPerMonth !== null &&
      avgPartySize !== null &&
      billPerCover !== null &&
      takeRatePct !== null
        ? bookingsPerMonth *
          avgPartySize *
          billPerCover *
          (takeRatePct / 100) *
          12
        : null;

    return {
      bookingsPerMonth,
      annualDirectCostSaved,
      annualIncrementalRevenue,
    };
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-3xl border border-stone-200 p-5 shadow-xs space-y-2">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-200">
          <Info className="w-3.5 h-3.5" />
          Illustrative projection, not a Swiggy metric
        </div>
        <h2 className="text-xl font-extrabold text-stone-900">
          Squad Concierge Impact Model
        </h2>
        <p className="text-xs text-stone-600">
          All inputs are editable. Blank survey fields display{' '}
          <strong>“Enter your survey estimate”</strong> rather than assumed figures. Direct Cost Saved and Incremental Revenue are reported separately and never added together.
        </p>
      </div>

      {/* Inputs Grid */}
      <div className="bg-white rounded-3xl border border-stone-200 p-5 shadow-xs space-y-4">
        <div className="flex items-center gap-2 text-sm font-extrabold text-stone-900">
          <Calculator className="w-4 h-4 text-orange-600" />
          Editable inputs & assumptions
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <label className="block">
            <span className="font-bold text-stone-800 block">
              Monthly failed group plans
            </span>
            <span className="text-[11px] text-stone-500">
              Survey estimate (leave blank if unknown)
            </span>
            <input
              type="number"
              min={0}
              value={failedPlansRaw}
              onChange={(e) => setFailedPlansRaw(e.target.value)}
              placeholder="Enter your survey estimate"
              className="mt-1.5 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm min-h-[42px]"
            />
          </label>

          <label className="block">
            <span className="font-bold text-stone-800 block">
              New / reactivated users per squad
            </span>
            <span className="text-[11px] text-stone-500">
              Survey estimate (leave blank if unknown)
            </span>
            <input
              type="number"
              min={0}
              step="0.1"
              value={newUsersPerSquadRaw}
              onChange={(e) => setNewUsersPerSquadRaw(e.target.value)}
              placeholder="Enter your survey estimate"
              className="mt-1.5 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm min-h-[42px]"
            />
          </label>

          <label className="block">
            <span className="font-bold text-stone-800 block">
              Est. CAC saved per user (₹)
            </span>
            <span className="text-[11px] text-stone-500">
              Survey / internal estimate
            </span>
            <input
              type="number"
              min={0}
              value={cacSavedRaw}
              onChange={(e) => setCacSavedRaw(e.target.value)}
              placeholder="Enter your survey estimate"
              className="mt-1.5 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm min-h-[42px]"
            />
          </label>

          <label className="block">
            <span className="font-bold text-stone-800 block">
              Avg party size
            </span>
            <span className="text-[11px] text-amber-700 font-medium">
              Assumption, replace with survey data
            </span>
            <input
              type="number"
              min={1}
              value={avgPartySizeRaw}
              onChange={(e) => setAvgPartySizeRaw(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm min-h-[42px]"
            />
          </label>

          <label className="block">
            <span className="font-bold text-stone-800 block">
              Bill per cover (₹)
            </span>
            <span className="text-[11px] text-amber-700 font-medium">
              Assumption, replace with survey data
            </span>
            <input
              type="number"
              min={0}
              value={billPerCoverRaw}
              onChange={(e) => setBillPerCoverRaw(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm min-h-[42px]"
            />
          </label>

          <label className="block">
            <span className="font-bold text-stone-800 block">
              Blended take rate (%)
            </span>
            <span className="text-[11px] text-amber-700 font-medium">
              Blended public figure, verify source; not a per-table commission
            </span>
            <input
              type="number"
              min={0}
              step="0.1"
              value={takeRatePctRaw}
              onChange={(e) => setTakeRatePctRaw(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm min-h-[42px]"
            />
          </label>
        </div>

        <div className="pt-2 border-t border-stone-100 grid grid-cols-3 gap-3 text-xs">
          <label className="block">
            <span className="font-semibold text-stone-700">
              Conservative conv. (%)
            </span>
            <input
              type="number"
              min={0}
              max={100}
              value={conservativePct}
              onChange={(e) => setConservativePct(e.target.value)}
              className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
          </label>
          <label className="block">
            <span className="font-semibold text-stone-700">Base conv. (%)</span>
            <input
              type="number"
              min={0}
              max={100}
              value={basePct}
              onChange={(e) => setBasePct(e.target.value)}
              className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
          </label>
          <label className="block">
            <span className="font-semibold text-stone-700">
              Optimistic conv. (%)
            </span>
            <input
              type="number"
              min={0}
              max={100}
              value={optimisticPct}
              onChange={(e) => setOptimisticPct(e.target.value)}
              className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
          </label>
        </div>
      </div>

      {/* Sensitivity Table */}
      <div className="bg-white rounded-3xl border border-stone-200 p-5 shadow-xs overflow-x-auto">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-extrabold text-stone-900">
            3-Scenario Sensitivity Table
          </h3>
          <span className="text-[11px] text-stone-500">
            Direct Cost Saved & Incremental Revenue kept strictly separate
          </span>
        </div>

        <table className="w-full text-left border-collapse text-xs min-w-[560px]">
          <thead>
            <tr className="border-b border-stone-200 text-stone-500">
              <th className="py-2.5 pr-3">Scenario</th>
              <th className="py-2.5 px-2">Conversion %</th>
              <th className="py-2.5 px-2">Squad bookings / mo</th>
              <th className="py-2.5 px-2">Annual Direct Cost Saved (separate)</th>
              <th className="py-2.5 pl-2">Annual Incremental Revenue (separate)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {scenarios.map((sc) => {
              const calc = computeRow(sc.pct);
              return (
                <tr key={sc.name}>
                  <td className="py-3 pr-3 font-bold text-stone-900">
                    {sc.name}
                  </td>
                  <td className="py-3 px-2">
                    {sc.pct !== null ? `${sc.pct}%` : 'Enter estimate'}
                  </td>
                  <td className="py-3 px-2 font-semibold">
                    {calc.bookingsPerMonth !== null
                      ? Math.round(calc.bookingsPerMonth).toLocaleString('en-IN')
                      : 'Enter your survey estimate'}
                  </td>
                  <td className="py-3 px-2 font-bold text-emerald-700">
                    {calc.annualDirectCostSaved !== null
                      ? formatInr(calc.annualDirectCostSaved)
                      : 'Enter your survey estimate'}
                  </td>
                  <td className="py-3 pl-2 font-bold text-orange-700">
                    {calc.annualIncrementalRevenue !== null
                      ? formatInr(calc.annualIncrementalRevenue)
                      : 'Enter your survey estimate'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
