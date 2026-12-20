import { ArrowLeft, CheckCircle2, Sparkles, Wand2, X } from 'lucide-react';
import { useState } from 'react';
import { api } from '../api/client';
import type { DietaryType, Squad } from '../types';

const DIETARY_OPTIONS: Array<{ value: DietaryType; label: string }> = [
  { value: 'veg', label: 'Veg' },
  { value: 'non-veg', label: 'Non-veg' },
  { value: 'jain', label: 'Jain' },
  { value: 'halal', label: 'Halal' },
  { value: 'none', label: 'None / Any' },
];

const CUISINE_OPTIONS = [
  'North Indian',
  'Pan-Asian',
  'Italian',
  'Continental',
  'Mediterranean',
  'South Indian',
  'Coastal',
  'Cafe',
];

const TIME_SLOTS = ['18:30', '19:00', '19:30', '20:00', '20:30', '21:00'];

interface GuestJoinScreenProps {
  squad: Squad;
  guestToken: string;
  busy: boolean;
  onSubmitPreferences: (payload: {
    guestToken: string;
    name: string;
    maxBudget: number;
    dietary: DietaryType;
    cuisines: string[];
    availability: string[];
    freeText?: string;
    vibeNotes?: string[];
  }) => Promise<void>;
  onBackToSquad: () => void;
}

export function GuestJoinScreen({
  squad,
  guestToken,
  busy,
  onSubmitPreferences,
  onBackToSquad,
}: GuestJoinScreenProps) {
  const existing = squad.members.find((m) => m.guestToken === guestToken);

  const [name, setName] = useState(existing?.name ?? '');
  const [maxBudget, setMaxBudget] = useState(existing?.maxBudget ?? 800);
  const [dietary, setDietary] = useState<DietaryType>(
    existing?.dietary ?? 'none'
  );
  const [cuisines, setCuisines] = useState<string[]>(
    existing?.cuisines ?? ['Pan-Asian']
  );
  const [availability, setAvailability] = useState<string[]>(
    existing?.availability ?? ['19:30', '20:00']
  );
  const [freeText, setFreeText] = useState(existing?.freeText ?? '');
  const [vibeNotes, setVibeNotes] = useState<string[]>(
    existing?.vibeNotes ?? []
  );
  const [parsing, setParsing] = useState(false);
  const [parseSource, setParseSource] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const toggleItem = (list: string[], item: string, setter: (v: string[]) => void) => {
    setter(
      list.includes(item) ? list.filter((x) => x !== item) : [...list, item]
    );
  };

  const handleAiParse = async () => {
    if (!freeText.trim()) return;
    setParsing(true);
    try {
      const { parsed } = await api.parseConstraints(freeText);
      if (parsed.maxBudget) setMaxBudget(parsed.maxBudget);
      if (parsed.dietary) setDietary(parsed.dietary);
      if (parsed.cuisines.length > 0) {
        setCuisines((prev) => Array.from(new Set([...prev, ...parsed.cuisines])));
      }
      if (parsed.availability.length > 0) {
        setAvailability((prev) =>
          Array.from(new Set([...prev, ...parsed.availability]))
        );
      }
      if (parsed.vibeNotes.length > 0) {
        setVibeNotes(parsed.vibeNotes);
      }
      setParseSource(parsed.source);
    } finally {
      setParsing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmitPreferences({
      guestToken,
      name,
      maxBudget,
      dietary,
      cuisines,
      availability,
      freeText,
      vibeNotes,
    });
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="bg-white rounded-3xl border border-emerald-200 p-6 shadow-xs text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-7 h-7" />
        </div>
        <div>
          <h2 className="text-xl font-extrabold text-stone-900">
            Preferences saved, {name}!
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 mt-1">
            No account needed. Your constraints are now part of{' '}
            <strong>{squad.name}</strong>.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-1.5 text-xs">
          <span className="px-3 py-1 rounded-full bg-orange-50 text-orange-800 border border-orange-200 font-semibold">
            Max ₹{maxBudget}/person
          </span>
          <span className="px-3 py-1 rounded-full bg-stone-100 text-stone-800 font-medium capitalize">
            Diet: {dietary}
          </span>
          {cuisines.map((c) => (
            <span
              key={c}
              className="px-3 py-1 rounded-full bg-stone-100 text-stone-700"
            >
              {c}
            </span>
          ))}
        </div>
        <div className="pt-2 flex flex-col sm:flex-row justify-center gap-2.5">
          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-xs font-semibold text-stone-700 cursor-pointer min-h-[42px]"
          >
            Edit my preferences
          </button>
          <button
            type="button"
            onClick={onBackToSquad}
            className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-xs sm:text-sm font-bold text-white cursor-pointer min-h-[42px]"
          >
            Back to squad lobby & shortlist
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl border border-stone-200 p-5 sm:p-6 shadow-xs space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
            Zero-login 30s guest form
          </span>
          <h2 className="text-xl font-extrabold text-stone-900 mt-2">
            Join {squad.name}
          </h2>
          <p className="text-xs text-stone-600 mt-0.5">
            {squad.area.label} · {squad.date} · {squad.timeWindow} · Party of{' '}
            {squad.partySize}
          </p>
        </div>
        <button
          type="button"
          onClick={onBackToSquad}
          className="inline-flex items-center gap-1 text-xs font-semibold text-stone-600 hover:text-stone-900 cursor-pointer py-1.5 px-2.5 rounded-lg hover:bg-stone-100"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Lobby
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Name */}
        <label className="block">
          <span className="text-xs font-bold text-stone-800">Your name</span>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Priya"
            className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 min-h-[44px]"
          />
        </label>

        {/* Free text AI helper */}
        <div className="rounded-2xl bg-orange-50/70 border border-orange-200/80 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-orange-950 inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-orange-600" />
              Optional: describe what you want in plain text
            </span>
            {parseSource && (
              <span className="text-[10px] font-semibold text-orange-700 bg-white px-2 py-0.5 rounded-full border border-orange-200">
                Parsed ({parseSource})
              </span>
            )}
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={freeText}
              onChange={(e) => setFreeText(e.target.value)}
              placeholder='e.g. "something chill, under 800 each, near campus, veg"'
              className="flex-1 rounded-xl border border-orange-200 bg-white px-3 py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 min-h-[42px]"
            />
            <button
              type="button"
              disabled={parsing || !freeText.trim()}
              onClick={handleAiParse}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 disabled:opacity-40 text-white text-xs font-bold cursor-pointer min-h-[42px] shrink-0"
            >
              <Wand2 className="w-3.5 h-3.5 text-orange-400" />
              {parsing ? 'Parsing...' : 'Turn into chips'}
            </button>
          </div>
          {vibeNotes.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {vibeNotes.map((note) => (
                <span
                  key={note}
                  className="inline-flex items-center gap-1 text-[11px] font-medium bg-white border border-orange-200 text-orange-900 px-2.5 py-1 rounded-full"
                >
                  {note}
                  <button
                    type="button"
                    onClick={() =>
                      setVibeNotes((prev) => prev.filter((x) => x !== note))
                    }
                    className="text-orange-500 hover:text-orange-800"
                    aria-label={`Remove ${note}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Budget */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-stone-800">
              Max budget per person (₹)
            </span>
            <span className="text-sm font-extrabold text-orange-600">
              ₹{maxBudget}
            </span>
          </div>
          <input
            type="range"
            min={400}
            max={2000}
            step={50}
            value={maxBudget}
            onChange={(e) => setMaxBudget(Number(e.target.value))}
            className="w-full accent-orange-600 cursor-pointer"
          />
          <div className="flex flex-wrap gap-1.5">
            {[500, 650, 700, 800, 1000, 1500].map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => setMaxBudget(amt)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                  maxBudget === amt
                    ? 'bg-orange-600 text-white border-orange-600'
                    : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                }`}
              >
                ₹{amt}
              </button>
            ))}
          </div>
        </div>

        {/* Dietary */}
        <div className="space-y-2">
          <span className="text-xs font-bold text-stone-800 block">
            Dietary requirement
          </span>
          <div className="flex flex-wrap gap-2">
            {DIETARY_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setDietary(opt.value)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer min-h-[40px] ${
                  dietary === opt.value
                    ? 'bg-orange-600 text-white border-orange-600'
                    : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Cuisines */}
        <div className="space-y-2">
          <span className="text-xs font-bold text-stone-800 block">
            Cuisines you're up for
          </span>
          <div className="flex flex-wrap gap-2">
            {CUISINE_OPTIONS.map((c) => {
              const active = cuisines.includes(c);
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => toggleItem(cuisines, c, setCuisines)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer min-h-[38px] ${
                    active
                      ? 'bg-stone-900 text-white border-stone-900'
                      : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
                  }`}
                >
                  {c}
                </button>
              );
            })}
          </div>
        </div>

        {/* Availability */}
        <div className="space-y-2">
          <span className="text-xs font-bold text-stone-800 block">
            Times you're available (IST)
          </span>
          <div className="flex flex-wrap gap-2">
            {TIME_SLOTS.map((slot) => {
              const active = availability.includes(slot);
              return (
                <button
                  key={slot}
                  type="button"
                  onClick={() => toggleItem(availability, slot, setAvailability)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer min-h-[38px] ${
                    active
                      ? 'bg-orange-100 text-orange-900 border-orange-400'
                      : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
                  }`}
                >
                  {slot} IST
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="submit"
          disabled={busy || !name.trim()}
          className="w-full py-3.5 px-6 rounded-2xl bg-orange-600 hover:bg-orange-700 disabled:opacity-40 text-white font-bold text-sm shadow-md shadow-orange-600/20 cursor-pointer min-h-[48px]"
        >
          {busy ? 'Saving...' : 'Submit my preferences (no login)'}
        </button>
      </form>
    </div>
  );
}
