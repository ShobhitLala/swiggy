import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  MessageSquareWarning,
  Sparkles,
  Users,
  XCircle,
} from 'lucide-react';

interface IntroScreenProps {
  onStartSquad: () => void;
  onOpenDemoSquad: () => void;
}

const COMPARISON_ROWS: Array<{
  feature: string;
  whatsapp: boolean | string;
  singleAi: boolean | string;
  squad: boolean | string;
}> = [
  {
    feature: "Collects every member's constraints",
    whatsapp: false,
    singleAi: '1 user only',
    squad: true,
  },
  {
    feature: 'Checks group-wide budget / dietary fit',
    whatsapp: false,
    singleAi: 'Manual paste',
    squad: true,
  },
  {
    feature: 'Shared live vote',
    whatsapp: 'Basic poll',
    singleAi: false,
    squad: true,
  },
  {
    feature: 'Checks a real slot for the full party',
    whatsapp: false,
    singleAi: true,
    squad: true,
  },
  {
    feature: 'Books the table',
    whatsapp: false,
    singleAi: true,
    squad: true,
  },
];

function renderCell(val: boolean | string, highlight = false) {
  if (val === true) {
    return (
      <span
        className={`inline-flex items-center justify-center w-6 h-6 rounded-full ${
          highlight
            ? 'bg-orange-600 text-white'
            : 'bg-emerald-100 text-emerald-700'
        }`}
      >
        <CheckCircle2 className="w-4 h-4" />
      </span>
    );
  }
  if (val === false) {
    return (
      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-stone-100 text-stone-400">
        <XCircle className="w-4 h-4" />
      </span>
    );
  }
  return (
    <span className="text-[11px] font-medium text-stone-600 bg-stone-100 px-2 py-0.5 rounded-full whitespace-nowrap">
      {val}
    </span>
  );
}

export function IntroScreen({
  onStartSquad,
  onOpenDemoSquad,
}: IntroScreenProps) {
  return (
    <div className="space-y-6 pb-8">
      {/* Hero */}
      <section className="bg-white rounded-3xl border border-stone-200/90 p-5 sm:p-7 shadow-xs">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-orange-700 text-xs font-semibold mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          Pre-booking coordination layer · Powered by Swiggy Dineout MCP
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight leading-tight">
          Dineout Squad Concierge
        </h1>
        <p className="mt-2.5 text-base sm:text-lg text-stone-700 font-medium leading-relaxed">
          Dineout Squad Concierge turns a messy group-chat decision into one coordinated restaurant choice and a bookable plan.
        </p>

        <div className="mt-5 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={onStartSquad}
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-orange-600 hover:bg-orange-700 active:scale-[0.99] text-white font-bold text-base shadow-md shadow-orange-600/20 transition-all cursor-pointer min-h-[48px]"
          >
            Start a squad
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onOpenDemoSquad}
            className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-stone-100 hover:bg-stone-200 text-stone-800 font-semibold text-sm transition-colors cursor-pointer min-h-[48px]"
          >
            <Users className="w-4 h-4 text-orange-600" />
            Resume seeded squad: Friday Dinner (8 friends)
          </button>
        </div>
      </section>

      {/* (a) Messy group chat vs Squad Concierge flow */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-3xl border border-stone-200 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-red-700 bg-red-50 px-2.5 py-1 rounded-full border border-red-100">
              <MessageSquareWarning className="w-3.5 h-3.5" />
              Today: Messy group chat
            </span>
            <span className="text-[11px] text-stone-400">48 unread msgs</span>
          </div>

          <div className="space-y-2.5 bg-[#EFEAE2] rounded-2xl p-3.5 border border-stone-200/70">
            <div className="bg-white rounded-xl rounded-tl-none px-3 py-2 shadow-2xs max-w-[85%]">
              <div className="text-[11px] font-bold text-emerald-700">Riya</div>
              <div className="text-xs text-stone-800">
                Pls keep it under ₹700 each, also I'm veg!
              </div>
            </div>
            <div className="bg-white rounded-xl rounded-tl-none px-3 py-2 shadow-2xs max-w-[88%]">
              <div className="text-[11px] font-bold text-indigo-700">Kabir</div>
              <div className="text-xs text-stone-800">
                Wait does that place have Jain food? Indiranagar is far for me
              </div>
            </div>
            <div className="bg-white rounded-xl rounded-tl-none px-3 py-2 shadow-2xs max-w-[80%]">
              <div className="text-[11px] font-bold text-amber-700">Dev</div>
              <div className="text-xs text-stone-800">
                8pm works? Also how many of us are going lol 5 or 9?
              </div>
            </div>
            <div className="bg-[#D9FDD3] rounded-xl rounded-tr-none px-3 py-2 shadow-2xs max-w-[85%] ml-auto">
              <div className="text-[11px] font-bold text-stone-700">
                Aarav (Organiser)
              </div>
              <div className="text-xs text-stone-800">
                Guys I checked 4 places and none take 8 ppl at 8pm 😩
              </div>
            </div>
          </div>
          <p className="mt-3 text-xs text-stone-500">
            The bottleneck isn't finding restaurants — it's tracking everyone's constraints and chasing replies before slots vanish.
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-orange-200 p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-orange-700 bg-orange-50 px-2.5 py-1 rounded-full border border-orange-200">
                <CalendarCheck className="w-3.5 h-3.5" />
                With Squad Concierge
              </span>
              <span className="text-[11px] text-orange-700 font-semibold">
                Zero guest login
              </span>
            </div>

            <ol className="space-y-3">
              {[
                {
                  step: '1. Collect in 30s',
                  desc: 'One invite link gathers budgets, diets, cuisines & times (no app login for guests).',
                },
                {
                  step: '2. Group-fit shortlist',
                  desc: 'Applies lowest budget ceiling + dietary verification + party size against Swiggy Dineout MCP.',
                },
                {
                  step: '3. Vote & lock choice',
                  desc: 'Live 👍 / 😐 / 👎 with objection chips; organiser locks #1 and keeps #2 as backup.',
                },
                {
                  step: '4. Verified full-party slot',
                  desc: 'Rechecks availability right before book_table, with automatic fallback if #1 loses its slot.',
                },
              ].map((item) => (
                <li
                  key={item.step}
                  className="flex items-start gap-3 p-2.5 rounded-xl bg-orange-50/40 border border-orange-100"
                >
                  <CheckCircle2 className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-bold text-stone-900">
                      {item.step}
                    </div>
                    <div className="text-xs text-stone-600 mt-0.5">
                      {item.desc}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* (b) 3-column comparison table */}
      <section className="bg-white rounded-3xl border border-stone-200 p-5 shadow-xs">
        <div className="mb-3">
          <h2 className="text-base sm:text-lg font-bold text-stone-900">
            Why a dedicated group layer?
          </h2>
          <p className="text-xs text-stone-600 mt-1">
            Swiggy's MCP can also be used from general AI assistants for one person's conversation. Squad Concierge fills the gap of{' '}
            <strong className="text-stone-800">
              multi-person coordination state
            </strong>{' '}
            (everyone's constraints, shared votes, and group-fit), not booking ability.
          </p>
        </div>

        <div className="overflow-x-auto -mx-2 px-2">
          <table className="w-full text-left border-collapse min-w-[340px]">
            <thead>
              <tr className="border-b border-stone-200">
                <th className="py-2.5 pr-3 text-xs font-semibold text-stone-500">
                  Capability
                </th>
                <th className="py-2.5 px-2 text-center text-xs font-semibold text-stone-600">
                  WhatsApp poll
                </th>
                <th className="py-2.5 px-2 text-center text-xs font-semibold text-stone-600">
                  Single-user AI chat
                </th>
                <th className="py-2.5 pl-2 text-center text-xs font-bold text-orange-700 bg-orange-50/70 rounded-t-xl">
                  Squad Concierge
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.feature}>
                  <td className="py-3 pr-3 text-xs sm:text-sm font-medium text-stone-800">
                    {row.feature}
                  </td>
                  <td className="py-3 px-2 text-center">
                    {renderCell(row.whatsapp)}
                  </td>
                  <td className="py-3 px-2 text-center">
                    {renderCell(row.singleAi)}
                  </td>
                  <td className="py-3 pl-2 text-center bg-orange-50/40">
                    {renderCell(row.squad, true)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
