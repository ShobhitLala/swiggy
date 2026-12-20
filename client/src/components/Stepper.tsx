import { Check } from 'lucide-react';

export type JourneyStepKey =
  | 'create'
  | 'preferences'
  | 'shortlist'
  | 'vote'
  | 'slot'
  | 'confirm';

const STEPS: Array<{ key: JourneyStepKey; label: string }> = [
  { key: 'create', label: 'Create' },
  { key: 'preferences', label: 'Preferences' },
  { key: 'shortlist', label: 'Shortlist' },
  { key: 'vote', label: 'Vote' },
  { key: 'slot', label: 'Check slot' },
  { key: 'confirm', label: 'Confirm' },
];

interface StepperProps {
  currentStep: JourneyStepKey;
  maxReachedStep: JourneyStepKey;
  onStepClick?: (step: JourneyStepKey) => void;
}

export function Stepper({
  currentStep,
  maxReachedStep,
  onStepClick,
}: StepperProps) {
  const currentIdx = STEPS.findIndex((s) => s.key === currentStep);
  const maxIdx = STEPS.findIndex((s) => s.key === maxReachedStep);

  return (
    <nav
      aria-label="Squad planning progress"
      className="bg-white/90 backdrop-blur border-b border-stone-200/80 sticky top-[57px] z-20"
    >
      <div className="max-w-4xl mx-auto px-3 py-2.5 overflow-x-auto">
        <ol className="flex items-center justify-between gap-1 min-w-[360px]">
          {STEPS.map((step, idx) => {
            const isActive = idx === currentIdx;
            const isCompleted = idx < currentIdx || idx < maxIdx;
            const isClickable = Boolean(onStepClick) && idx <= maxIdx;

            return (
              <li
                key={step.key}
                className="flex items-center flex-1 last:flex-none"
              >
                <button
                  type="button"
                  disabled={!isClickable}
                  onClick={() => isClickable && onStepClick?.(step.key)}
                  className={`group flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium transition-all min-h-[32px] ${
                    isActive
                      ? 'bg-orange-600 text-white shadow-sm'
                      : isCompleted
                        ? 'bg-orange-50 text-orange-800 hover:bg-orange-100 cursor-pointer'
                        : 'text-stone-400 cursor-default'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                      isActive
                        ? 'bg-white text-orange-600'
                        : isCompleted
                          ? 'bg-orange-600 text-white'
                          : 'bg-stone-200 text-stone-500'
                    }`}
                  >
                    {isCompleted && !isActive ? (
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    ) : (
                      idx + 1
                    )}
                  </span>
                  <span className="whitespace-nowrap">{step.label}</span>
                </button>
                {idx < STEPS.length - 1 && (
                  <div
                    className={`h-[2px] flex-1 mx-1 rounded ${
                      idx < maxIdx ? 'bg-orange-300' : 'bg-stone-200'
                    }`}
                  />
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
