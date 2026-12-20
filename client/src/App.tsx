import { Activity, BarChart3, Calculator, Home, Sparkles, UtensilsCrossed } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { api, ApiError } from './api/client';
import { CheckSlotScreen } from './components/CheckSlotScreen';
import { ConfirmScreen } from './components/ConfirmScreen';
import { CreateSquadScreen } from './components/CreateSquadScreen';
import { DemoControlsPanel } from './components/DemoControlsPanel';
import { GuestJoinScreen } from './components/GuestJoinScreen';
import { ImpactModelScreen } from './components/ImpactModelScreen';
import { IntroScreen } from './components/IntroScreen';
import { McpActivityDrawer } from './components/McpActivityDrawer';
import { ShortlistScreen } from './components/ShortlistScreen';
import { Stepper, type JourneyStepKey } from './components/Stepper';
import { TestResultsScreen } from './components/TestResultsScreen';
import { VoteScreen } from './components/VoteScreen';
import type {
  AreaPreset,
  DietaryType,
  DineoutMode,
  McpActivityEntry,
  ObjectionType,
  Squad,
  VoteChoice,
} from './types';

type ActiveView =
  | { kind: 'intro' }
  | { kind: 'journey'; step: JourneyStepKey }
  | { kind: 'guest-join'; inviteCode: string }
  | { kind: 'results' }
  | { kind: 'impact' };

function getOrCreateGuestToken(): string {
  const key = 'squad_concierge_guest_token';
  const existing = localStorage.getItem(key);
  if (existing) return existing;
  const created = `tok_guest_${Math.random().toString(36).slice(2, 10)}`;
  localStorage.setItem(key, created);
  return created;
}

function stepIndex(step: JourneyStepKey): number {
  return ['create', 'preferences', 'shortlist', 'vote', 'slot', 'confirm'].indexOf(
    step
  );
}

function maxStepFromSquad(squad: Squad | null): JourneyStepKey {
  if (!squad) return 'create';
  if (squad.booking?.status === 'CONFIRMED' || squad.selectedSlotId) return 'confirm';
  if (squad.lockedRestaurantId) return 'slot';
  if (squad.shortlist.length > 0) return 'vote';
  if (squad.members.length > 0) return 'preferences';
  return 'create';
}

export function App() {
  const [guestToken] = useState<string>(getOrCreateGuestToken);
  const [areas, setAreas] = useState<AreaPreset[]>([]);
  const [mode, setMode] = useState<DineoutMode>('simulated');
  const [squad, setSquad] = useState<Squad | null>(null);
  const [view, setView] = useState<ActiveView>({ kind: 'intro' });
  const [busy, setBusy] = useState(false);
  const [bannerError, setBannerError] = useState<string | null>(null);

  // MCP activity drawer
  const [mcpOpen, setMcpOpen] = useState(false);
  const [mcpEntries, setMcpEntries] = useState<McpActivityEntry[]>([]);

  // Demo mode (?demo=1 or toggled)
  const [demoEnabled, setDemoEnabled] = useState<boolean>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('demo') === '1';
  });

  const refreshMcpActivity = useCallback(async (squadId?: string) => {
    try {
      const res = await api.getMcpActivity(squadId);
      setMcpEntries(res.entries);
      setMode(res.mode);
    } catch {
      // Ignore transient refresh failure
    }
  }, []);

  useEffect(() => {
    const bootstrap = async () => {
      try {
        const [healthRes, areaRes] = await Promise.all([
          api.health(),
          api.getAreas(),
        ]);
        setMode(healthRes.mode);
        setAreas(areaRes.areas);
      } catch {
        setBannerError('Unable to reach backend server on /api.');
      }

      // Check URL ?join=inviteCode
      const params = new URLSearchParams(window.location.search);
      const joinCode = params.get('join');
      if (joinCode) {
        try {
          const { squad: invited } = await api.getInvite(joinCode, guestToken);
          setSquad(invited);
          setView({ kind: 'guest-join', inviteCode: joinCode });
        } catch {
          setBannerError(`Invite link "${joinCode}" was not found.`);
        }
      }
      void refreshMcpActivity();
    };
    void bootstrap();
  }, [guestToken, refreshMcpActivity]);

  const handleOpenDemoSquad = async () => {
    setBusy(true);
    setBannerError(null);
    try {
      const { squads } = await api.listSquads();
      const seeded =
        squads.find((s) => s.id === 'squad_demo_friday') ?? squads[0];
      if (seeded) {
        setSquad(seeded);
        const step =
          seeded.shortlist.length > 0
            ? seeded.lockedRestaurantId
              ? seeded.selectedSlotId
                ? 'confirm'
                : 'slot'
              : 'vote'
            : 'preferences';
        setView({ kind: 'journey', step });
        void refreshMcpActivity(seeded.id);
      }
    } catch (err) {
      setBannerError(
        err instanceof Error ? err.message : 'Failed to load seeded squad.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleCreateSquad = async (payload: {
    name: string;
    organiserName: string;
    date: string;
    timeWindow: string;
    partySize: number;
    areaId: string;
    collectionWindowSeconds: number;
  }) => {
    setBusy(true);
    setBannerError(null);
    try {
      const { squad: created } = await api.createSquad({
        ...payload,
        isDemo: false,
      });
      setSquad(created);
      setView({ kind: 'journey', step: 'preferences' });
    } catch (err) {
      setBannerError(
        err instanceof Error ? err.message : 'Failed to create squad.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleOpenGuestView = (inviteCode: string) => {
    setView({ kind: 'guest-join', inviteCode });
  };

  const handleSubmitGuestPrefs = async (payload: {
    guestToken: string;
    name: string;
    maxBudget: number;
    dietary: DietaryType;
    cuisines: string[];
    availability: string[];
    freeText?: string;
    vibeNotes?: string[];
  }) => {
    if (!squad) return;
    setBusy(true);
    setBannerError(null);
    try {
      const { squad: updated } = await api.submitPreferences(squad.id, payload);
      setSquad(updated);
    } catch (err) {
      setBannerError(
        err instanceof Error ? err.message : 'Failed to submit preferences.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSkipTimer = async () => {
    if (!squad) return;
    setBusy(true);
    try {
      const { squad: updated } = await api.skipTimer(squad.id);
      setSquad(updated);
    } finally {
      setBusy(false);
    }
  };

  const handleGenerateShortlist = async () => {
    if (!squad) return;
    setBusy(true);
    setBannerError(null);
    try {
      const { squad: updated } = await api.generateShortlist(squad.id);
      setSquad(updated);
      setView({ kind: 'journey', step: 'shortlist' });
      void refreshMcpActivity(updated.id);
    } catch (err) {
      void refreshMcpActivity(squad.id);
      setBannerError(
        err instanceof ApiError ? err.message : 'Failed to generate shortlist.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleCastVote = async (payload: {
    memberId: string;
    restaurantId: string;
    choice: VoteChoice;
    objections: ObjectionType[];
  }) => {
    if (!squad) return;
    setBusy(true);
    try {
      const { squad: updated } = await api.submitVote(squad.id, payload);
      setSquad(updated);
    } finally {
      setBusy(false);
    }
  };

  const handleLockChoice = async (restaurantId?: string) => {
    if (!squad) return;
    setBusy(true);
    try {
      const { squad: updated } = await api.lockChoice(squad.id, restaurantId);
      setSquad(updated);
      setView({ kind: 'journey', step: 'slot' });
    } finally {
      setBusy(false);
    }
  };

  const handleSelectSlot = async (payload: {
    restaurantId: string;
    slotId: string;
    itemId: string;
    reservationTime: string;
    displayTimeIst: string;
    isFree: boolean;
  }) => {
    if (!squad) return;
    setBusy(true);
    try {
      const { squad: updated } = await api.selectSlot(squad.id, payload);
      setSquad(updated);
      setView({ kind: 'journey', step: 'confirm' });
    } finally {
      setBusy(false);
    }
  };

  // Demo actions
  const handleDemoAddMember = async () => {
    if (!squad) return;
    setBusy(true);
    try {
      const { squad: updated } = await api.demoAddMember(squad.id);
      setSquad(updated);
    } finally {
      setBusy(false);
    }
  };

  const handleDemoAutoVote = async () => {
    if (!squad) return;
    setBusy(true);
    try {
      const { squad: updated } = await api.demoAutoVote(squad.id);
      setSquad(updated);
    } finally {
      setBusy(false);
    }
  };

  const handleDemoToggleSlotLoss = async () => {
    if (!squad) return;
    const targetRestId =
      squad.lockedRestaurantId ?? squad.shortlist[0]?.restaurantId ?? null;
    if (!targetRestId) return;
    const currentlyArmed =
      squad.demoFaults?.loseSlotForRestaurantId === targetRestId;
    setBusy(true);
    try {
      const { squad: updated } = await api.demoSetFault(squad.id, {
        loseSlotForRestaurantId: currentlyArmed ? null : targetRestId,
      });
      setSquad(updated);
    } finally {
      setBusy(false);
    }
  };

  const handleDemoSetBookingError = async (code: string | null) => {
    if (!squad) return;
    setBusy(true);
    try {
      const { squad: updated } = await api.demoSetFault(squad.id, {
        forceBookingErrorCode: code,
      });
      setSquad(updated);
    } finally {
      setBusy(false);
    }
  };

  const handleDemoReset = async () => {
    setBusy(true);
    try {
      const { squad: resetSquad } = await api.demoReset();
      setSquad(resetSquad);
      setView({ kind: 'journey', step: 'preferences' });
      void refreshMcpActivity(resetSquad.id);
    } finally {
      setBusy(false);
    }
  };

  const currentJourneyStep: JourneyStepKey =
    view.kind === 'journey'
      ? view.step
      : view.kind === 'guest-join'
        ? 'preferences'
        : 'create';

  const maxReached = maxStepFromSquad(squad);
  const effectiveMax: JourneyStepKey =
    stepIndex(currentJourneyStep) > stepIndex(maxReached)
      ? currentJourneyStep
      : maxReached;

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFBF7] text-stone-900">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-stone-200/80">
        <div className="max-w-4xl mx-auto px-3 sm:px-4 h-[57px] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setView({ kind: 'intro' })}
            className="flex items-center gap-2 text-left cursor-pointer group"
          >
            <div className="w-8 h-8 rounded-xl bg-orange-600 text-white flex items-center justify-center shadow-xs group-hover:bg-orange-700 transition-colors">
              <UtensilsCrossed className="w-4 h-4" />
            </div>
            <div className="leading-tight">
              <span className="font-extrabold text-sm text-stone-900 block">
                Squad Concierge
              </span>
              <span className="text-[10px] text-stone-500 hidden sm:block">
                Group Dineout Coordinator
              </span>
            </div>
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setView({ kind: 'intro' })}
              className={`p-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                view.kind === 'intro'
                  ? 'bg-orange-50 text-orange-700'
                  : 'text-stone-600 hover:bg-stone-100'
              }`}
              title="Overview"
            >
              <Home className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setView({ kind: 'results' })}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                view.kind === 'results'
                  ? 'bg-orange-50 text-orange-700 border border-orange-200'
                  : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Test results</span>
            </button>

            <button
              type="button"
              onClick={() => setView({ kind: 'impact' })}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                view.kind === 'impact'
                  ? 'bg-orange-50 text-orange-700 border border-orange-200'
                  : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              <Calculator className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Impact model</span>
            </button>

            <button
              type="button"
              onClick={() => {
                void refreshMcpActivity(squad?.id);
                setMcpOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold shadow-xs cursor-pointer"
            >
              <Activity className="w-3.5 h-3.5 text-orange-400" />
              <span>MCP</span>
              <span className="bg-orange-600 text-white text-[10px] px-1.5 py-0.2 rounded-full">
                {mcpEntries.length}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Persistent Stepper during Squad Journey */}
      {(view.kind === 'journey' || view.kind === 'guest-join') && (
        <Stepper
          currentStep={currentJourneyStep}
          maxReachedStep={effectiveMax}
          onStepClick={(step) => {
            if (step === 'create' && squad) {
              setView({ kind: 'journey', step: 'preferences' });
              return;
            }
            setView({ kind: 'journey', step });
          }}
        />
      )}

      {/* Main Content */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-3 sm:px-4 py-5">
        {demoEnabled && (
          <DemoControlsPanel
            squad={squad}
            busy={busy}
            onAddMember={handleDemoAddMember}
            onAutoVote={handleDemoAutoVote}
            onSkipTimer={handleSkipTimer}
            onToggleSlotLoss={handleDemoToggleSlotLoss}
            onSetBookingError={handleDemoSetBookingError}
            onResetDemo={handleDemoReset}
          />
        )}

        {bannerError && (
          <div className="mb-4 rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-900 flex items-center justify-between">
            <span>{bannerError}</span>
            <button
              type="button"
              onClick={() => setBannerError(null)}
              className="font-bold underline ml-3 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {view.kind === 'intro' && (
          <IntroScreen
            onStartSquad={() => {
              setSquad(null);
              setView({ kind: 'journey', step: 'create' });
            }}
            onOpenDemoSquad={handleOpenDemoSquad}
          />
        )}

        {view.kind === 'guest-join' && squad && (
          <GuestJoinScreen
            squad={squad}
            guestToken={guestToken}
            busy={busy}
            onSubmitPreferences={handleSubmitGuestPrefs}
            onBackToSquad={() =>
              setView({
                kind: 'journey',
                step: squad.shortlist.length > 0 ? 'shortlist' : 'preferences',
              })
            }
          />
        )}

        {view.kind === 'journey' &&
          (view.step === 'create' || view.step === 'preferences') && (
            <CreateSquadScreen
              areas={areas}
              squad={view.step === 'create' ? null : squad}
              busy={busy}
              onCreateSquad={handleCreateSquad}
              onOpenGuestView={handleOpenGuestView}
              onSkipTimer={handleSkipTimer}
              onGenerateShortlist={handleGenerateShortlist}
            />
          )}

        {view.kind === 'journey' && view.step === 'shortlist' && squad && (
          <ShortlistScreen
            squad={squad}
            busy={busy}
            onRegenerateShortlist={handleGenerateShortlist}
            onProceedToVote={() => setView({ kind: 'journey', step: 'vote' })}
          />
        )}

        {view.kind === 'journey' && view.step === 'vote' && squad && (
          <VoteScreen
            squad={squad}
            guestToken={guestToken}
            busy={busy}
            onCastVote={handleCastVote}
            onLockChoice={handleLockChoice}
          />
        )}

        {view.kind === 'journey' && view.step === 'slot' && squad && (
          <CheckSlotScreen
            squad={squad}
            busy={busy}
            onSelectSlot={handleSelectSlot}
            onMcpCalled={() => void refreshMcpActivity(squad.id)}
          />
        )}

        {view.kind === 'journey' && view.step === 'confirm' && squad && (
          <ConfirmScreen
            squad={squad}
            mode={mode}
            busy={busy}
            onSquadUpdated={(updated) => setSquad(updated)}
            onMcpCalled={() => void refreshMcpActivity(squad.id)}
            onBackToSlots={() => setView({ kind: 'journey', step: 'slot' })}
          />
        )}

        {view.kind === 'results' && <TestResultsScreen />}

        {view.kind === 'impact' && <ImpactModelScreen />}
      </main>

      {/* Persistent Honesty Footer */}
      <footer className="border-t border-stone-200/80 bg-white/80 py-3.5 px-4 text-center">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-stone-500">
          <p className="font-medium text-stone-600">
            A shortlist is not a reservation. Availability is rechecked before booking. Costs are estimates.
          </p>
          <div className="flex items-center gap-3">
            <span className="uppercase tracking-wider font-semibold">
              Mode: {mode}
            </span>
            <button
              type="button"
              onClick={() => setDemoEnabled((v) => !v)}
              className="inline-flex items-center gap-1 text-stone-500 hover:text-orange-700 font-semibold cursor-pointer"
            >
              <Sparkles className="w-3 h-3" />
              {demoEnabled ? 'Hide demo controls' : 'Demo controls'}
            </button>
          </div>
        </div>
      </footer>

      <McpActivityDrawer
        open={mcpOpen}
        onClose={() => setMcpOpen(false)}
        entries={mcpEntries}
        mode={mode}
        onRefresh={() => void refreshMcpActivity(squad?.id)}
      />
    </div>
  );
}

export default App;
