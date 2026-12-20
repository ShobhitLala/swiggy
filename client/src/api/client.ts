import type {
  AreaPreset,
  BookingRecord,
  DietaryType,
  DineoutMode,
  McpActivityEntry,
  MetricsSnapshot,
  ObjectionType,
  ShortlistOption,
  SlotFallbackData,
  Squad,
  TimeSlot,
  VoteChoice,
} from '../types';

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly payload?: Record<string, unknown>
  ) {
    super(message);
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    throw new ApiError(
      (typeof data.error === 'string' && data.error) ||
        (typeof data.reason === 'string' && data.reason) ||
        `Request failed (${res.status})`,
      res.status,
      data
    );
  }
  return data as T;
}

export const api = {
  health: () =>
    request<{
      ok: boolean;
      mode: DineoutMode;
      quieterRule: { days: string[]; beforeHourIst: number; label: string };
    }>('/api/health'),

  getAreas: () => request<{ areas: AreaPreset[] }>('/api/areas'),

  listSquads: () => request<{ squads: Squad[] }>('/api/squads'),

  createSquad: (body: {
    name: string;
    organiserName: string;
    date: string;
    timeWindow: string;
    partySize: number;
    areaId: string;
    collectionWindowSeconds: number;
    isDemo?: boolean;
  }) =>
    request<{ squad: Squad }>('/api/squads', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  getSquad: (id: string) => request<{ squad: Squad }>(`/api/squads/${id}`),

  getInvite: (inviteCode: string, guestToken?: string) =>
    request<{ squad: Squad }>(
      `/api/invite/${encodeURIComponent(inviteCode)}${
        guestToken ? `?guestToken=${encodeURIComponent(guestToken)}` : ''
      }`
    ),

  parseConstraints: (text: string) =>
    request<{
      parsed: {
        maxBudget?: number;
        dietary?: DietaryType;
        cuisines: string[];
        availability: string[];
        vibeNotes: string[];
        source: 'llm' | 'rule-based';
      };
    }>('/api/ai/parse-constraints', {
      method: 'POST',
      body: JSON.stringify({ text }),
    }),

  submitPreferences: (
    squadId: string,
    body: {
      guestToken: string;
      name: string;
      maxBudget: number;
      dietary: DietaryType;
      cuisines: string[];
      availability: string[];
      freeText?: string;
      vibeNotes?: string[];
    }
  ) =>
    request<{ squad: Squad }>(`/api/squads/${squadId}/preferences`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  skipTimer: (squadId: string) =>
    request<{ squad: Squad }>(`/api/squads/${squadId}/skip-timer`, {
      method: 'POST',
    }),

  generateShortlist: (squadId: string) =>
    request<{ squad: Squad }>(`/api/squads/${squadId}/shortlist`, {
      method: 'POST',
    }),

  submitVote: (
    squadId: string,
    body: {
      memberId: string;
      restaurantId: string;
      choice: VoteChoice;
      objections: ObjectionType[];
    }
  ) =>
    request<{ squad: Squad }>(`/api/squads/${squadId}/votes`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  lockChoice: (squadId: string, restaurantId?: string) =>
    request<{ squad: Squad }>(`/api/squads/${squadId}/lock`, {
      method: 'POST',
      body: JSON.stringify({ restaurantId }),
    }),

  getSlots: (squadId: string, restaurantId?: string) =>
    request<{
      restaurantId: string;
      date: string;
      slots: TimeSlot[];
      isBookable: boolean;
      bookingWindowClosed?: boolean;
      nextAvailableDate?: string;
      isSimulated: boolean;
      restaurant: ShortlistOption | null;
      runnerUp: ShortlistOption | null;
      quieterRuleLabel: string;
    }>(
      `/api/squads/${squadId}/slots${
        restaurantId ? `?restaurantId=${encodeURIComponent(restaurantId)}` : ''
      }`
    ),

  selectSlot: (
    squadId: string,
    body: {
      restaurantId?: string;
      slotId: string;
      itemId: string;
      reservationTime: string;
      displayTimeIst: string;
      isFree: boolean;
    }
  ) =>
    request<{ squad: Squad }>(`/api/squads/${squadId}/select-slot`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  mockSwiggyLogin: (squadId: string) =>
    request<{ squad: Squad }>(`/api/squads/${squadId}/mock-swiggy-login`, {
      method: 'POST',
    }),

  confirmBooking: (
    squadId: string,
    body?: { confirmRealReservation?: boolean }
  ) =>
    request<{
      status: 'CONFIRMED';
      recoveredFrom5xx?: boolean;
      booking: BookingRecord;
      squad: Squad;
    }>(`/api/squads/${squadId}/confirm-booking`, {
      method: 'POST',
      body: JSON.stringify(body ?? {}),
    }),

  // Demo aids
  demoAddMember: (squadId: string) =>
    request<{ squad: Squad }>(`/api/squads/${squadId}/demo/add-member`, {
      method: 'POST',
    }),

  demoAutoVote: (squadId: string) =>
    request<{ squad: Squad }>(`/api/squads/${squadId}/demo/auto-vote`, {
      method: 'POST',
    }),

  demoSetFault: (
    squadId: string,
    body: {
      loseSlotForRestaurantId?: string | null;
      forceBookingErrorCode?: string | null;
    }
  ) =>
    request<{ squad: Squad }>(`/api/squads/${squadId}/demo/fault`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  demoReset: () =>
    request<{ squad: Squad }>('/api/demo/reset', { method: 'POST' }),

  // MCP activity + validation metrics
  getMcpActivity: (squadId?: string) =>
    request<{ mode: DineoutMode; entries: McpActivityEntry[] }>(
      `/api/mcp-activity${
        squadId ? `?squadId=${encodeURIComponent(squadId)}` : ''
      }`
    ),

  getMetrics: () => request<MetricsSnapshot>('/api/metrics'),
};

export type FallbackErrorPayload = {
  status: 'SLOT_FALLBACK';
  reason: string;
  fallback: SlotFallbackData;
  squad: Squad;
};
