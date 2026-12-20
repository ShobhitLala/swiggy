export type DietaryType = 'veg' | 'non-veg' | 'jain' | 'halal' | 'none';

export type VoteChoice = 'up' | 'neutral' | 'down';

export type ObjectionType =
  | 'Too expensive'
  | 'Too far'
  | 'Dietary issue'
  | 'Not in the mood';

export type DineoutMode = 'simulated' | 'live';

export type SquadStatus =
  | 'collecting'
  | 'shortlisted'
  | 'locked'
  | 'booked';

export interface AreaPreset {
  id: string;
  label: string;
  city: string;
  latitude: number;
  longitude: number;
}

export interface MemberPreference {
  memberId: string;
  guestToken: string;
  name: string;
  maxBudget: number;
  dietary: DietaryType;
  cuisines: string[];
  availability: string[];
  freeText?: string;
  vibeNotes?: string[];
  submittedAt: string;
  isSimulated?: boolean;
}

export interface VoteRecord {
  memberId: string;
  memberName: string;
  restaurantId: string;
  choice: VoteChoice;
  objections: ObjectionType[];
  updatedAt: string;
}

export interface ScoreBreakdown {
  cuisineOverlapScore: number; // 0-40
  budgetHeadroomScore: number; // 0-30
  ratingScore: number; // 0-30
  totalScore: number; // 0-100
  matchedCuisines: string[];
  budgetHeadroomInr: number | null;
  fitsBudget: boolean;
  fitsPartySize: boolean;
  dietaryStatus: 'confirmed' | 'unverified';
  dietaryNote: string;
}

export interface ShortlistOption {
  restaurantId: string;
  name: string;
  area: string;
  address: string;
  cuisines: string[];
  rating: number;
  ratingCount: number;
  costForTwo: number;
  perPersonEstimate: number;
  maxPartySize: number;
  confirmedDietary: DietaryType[];
  amenities: string[];
  isSimulated: boolean;
  breakdown: ScoreBreakdown;
  whyThisFits: string;
  explanationSource: 'llm' | 'rule-based';
}

export interface DealInfo {
  dealId: string;
  itemId: string;
  title: string;
  isFree: boolean;
  soldOut: boolean;
  prebookNote?: string;
}

export interface TimeSlot {
  slotId: string;
  reservationTime: string; // ISO-like local IST e.g. 2026-12-25T18:30:00
  displayTimeIst: string; // e.g. "6:30 PM IST"
  time24h: string; // e.g. "18:30"
  slotGroupName: 'breakfast' | 'lunch' | 'dinner';
  availableInventory: number;
  maxPartySize: number;
  isQuieterTime: boolean; // our rule (Mon-Thu before 19:00), not Swiggy data
  matchesSquadAvailability: boolean;
  deals: DealInfo[];
  isSimulated: boolean;
}

export interface GroupSummary {
  respondedCount: number;
  intendedPartySize: number;
  nonRespondersCount: number;
  nonRespondersLabel: string;
  dietaryWarning: string | null;
  budgetCeiling: number | null;
  budgetSetterName: string | null;
  dietaryBreakdown: Array<{
    dietary: DietaryType;
    members: string[];
  }>;
  topCuisines: Array<{
    cuisine: string;
    count: number;
  }>;
  sharedAvailability: Array<{
    slot: string;
    count: number;
  }>;
}

export interface BookingRecord {
  orderId: string;
  restaurantId: string;
  restaurantName: string;
  slotId: string;
  itemId: string;
  date: string;
  reservationTime: string;
  displayTimeIst: string;
  partySize: number;
  perPersonEstimate: number;
  votedMemberCount: number;
  bookedBy: string;
  status: 'CONFIRMED' | 'PENDING' | 'FAILED' | 'CANCELLED';
  confirmationCode?: string;
  restaurantLocation?: string;
  confirmedAt: string;
  isSimulated: boolean;
}

export interface DemoFaultConfig {
  loseSlotForRestaurantId?: string | null;
  forceBookingErrorCode?:
    | 'SLOT_UNAVAILABLE'
    | 'RESTAURANT_NOT_BOOKABLE'
    | 'BOOKING_WINDOW_CLOSED'
    | 'UPSTREAM_5XX_WITH_ORDER'
    | 'UPSTREAM_5XX_NO_ORDER'
    | null;
}

export interface Squad {
  id: string;
  inviteCode: string;
  name: string;
  organiserName: string;
  date: string; // YYYY-MM-DD
  timeWindow: string;
  partySize: number;
  area: AreaPreset;
  collectionWindowSeconds: number;
  collectionEndsAt: string;
  collectionClosed: boolean;
  status: SquadStatus;
  isDemo: boolean;
  createdAt: string;
  members: MemberPreference[];
  shortlist: ShortlistOption[];
  votes: VoteRecord[];
  lockedRestaurantId: string | null;
  runnerUpRestaurantId: string | null;
  selectedSlotId: string | null;
  selectedItemId: string | null;
  selectedReservationTime: string | null;
  selectedDisplayTimeIst: string | null;
  swiggyAuthSimulated: boolean;
  bookingAttempted: boolean;
  bookingInFlight: boolean;
  booking: BookingRecord | null;
  fallbackTriggered: boolean;
  demoFaults: DemoFaultConfig;
}

export interface McpActivityEntry {
  id: string;
  squadId: string | null;
  toolName:
    | 'search_restaurants_dineout'
    | 'get_restaurant_details'
    | 'get_available_slots'
    | 'book_table'
    | 'get_booking_status';
  summarisedArgs: Record<string, unknown>;
  status: 'success' | 'error';
  errorCode?: string;
  message?: string;
  latencyMs: number;
  mode: DineoutMode;
  timestamp: string;
}

export type TelemetryEventType =
  | 'squad_created'
  | 'invite_opened'
  | 'prefs_submitted'
  | 'vote_submitted'
  | 'choice_locked'
  | 'slot_check_ok'
  | 'booking_confirmed'
  | 'fallback_used';

export interface TelemetryEvent {
  id: string;
  squadId: string;
  isDemo: boolean;
  eventType: TelemetryEventType;
  actorToken?: string;
  metadata?: Record<string, unknown>;
  timestamp: string;
}
