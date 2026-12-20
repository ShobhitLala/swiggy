import type {
  DietaryType,
  DineoutMode,
  McpActivityEntry,
  TimeSlot,
} from '../types/domain.js';

export interface SearchRestaurantsParams {
  squadId?: string;
  query: string;
  latitude: number;
  longitude: number;
  partySize: number;
}

export interface RestaurantSearchResult {
  restaurantId: string;
  name: string;
  area: string;
  cuisines: string[];
  rating: number;
  ratingCount: number;
  costForTwo: number;
  maxPartySize: number;
  confirmedDietary: DietaryType[];
  isBookable: boolean;
  isSimulated: boolean;
}

export interface GetRestaurantDetailsParams {
  squadId?: string;
  restaurantId: string;
  latitude: number;
  longitude: number;
}

export interface RestaurantDetailsResult extends RestaurantSearchResult {
  address: string;
  timings: string;
  amenities: string[];
  hasFreeDeals: boolean;
}

export interface GetAvailableSlotsParams {
  squadId?: string;
  restaurantId: string;
  date: string; // YYYY-MM-DD
  latitude: number;
  longitude: number;
  guestCount: number;
  squadAvailability?: string[];
  quieterDays?: string[];
  quieterBeforeHourIst?: number;
  simulateSlotLoss?: boolean;
}

export interface GetAvailableSlotsResult {
  restaurantId: string;
  date: string;
  slots: TimeSlot[];
  isBookable: boolean;
  bookingWindowClosed?: boolean;
  nextAvailableDate?: string;
  isSimulated: boolean;
}

export interface BookTableParams {
  squadId?: string;
  restaurantId: string;
  slotId: string;
  itemId: string;
  reservationTime: string;
  guestCount: number;
  latitude: number;
  longitude: number;
  bookedBy?: string;
  userAccessToken?: string;
  forceErrorCode?:
    | 'SLOT_UNAVAILABLE'
    | 'RESTAURANT_NOT_BOOKABLE'
    | 'BOOKING_WINDOW_CLOSED'
    | 'UPSTREAM_5XX_WITH_ORDER'
    | 'UPSTREAM_5XX_NO_ORDER'
    | null;
}

export interface BookTableResult {
  orderId: string;
  status: 'CONFIRMED' | 'PENDING';
  reservationTime: string;
  confirmationCode: string;
  isSimulated: boolean;
}

export interface GetBookingStatusParams {
  squadId?: string;
  orderId: string;
  userAccessToken?: string;
}

export interface GetBookingStatusResult {
  orderId: string;
  status: 'CONFIRMED' | 'PENDING' | 'FAILED' | 'CANCELLED';
  reservationDate: string;
  reservationTime: string;
  restaurantLocation: string;
  confirmationCode: string;
  isSimulated: boolean;
}

export class DineoutGatewayError extends Error {
  constructor(
    public readonly code:
      | 'SLOT_UNAVAILABLE'
      | 'RESTAURANT_NOT_BOOKABLE'
      | 'BOOKING_WINDOW_CLOSED'
      | 'PAID_PREBOOK_UNSUPPORTED'
      | 'UPSTREAM_5XX'
      | 'LIVE_MODE_NOT_CONFIGURED'
      | 'NOT_FOUND',
    message: string,
    public readonly statusCode: number = 400,
    public readonly orderId?: string,
    public readonly nextAvailableDate?: string
  ) {
    super(message);
    this.name = 'DineoutGatewayError';
  }
}

export interface DineoutGateway {
  readonly mode: DineoutMode;
  searchRestaurants(
    params: SearchRestaurantsParams
  ): Promise<RestaurantSearchResult[]>;
  getRestaurantDetails(
    params: GetRestaurantDetailsParams
  ): Promise<RestaurantDetailsResult>;
  getAvailableSlots(
    params: GetAvailableSlotsParams
  ): Promise<GetAvailableSlotsResult>;
  bookTable(params: BookTableParams): Promise<BookTableResult>;
  getBookingStatus(
    params: GetBookingStatusParams
  ): Promise<GetBookingStatusResult>;
}

export type McpActivityRecorder = (entry: Omit<McpActivityEntry, 'id' | 'timestamp'>) => void;

/**
 * Wraps any DineoutGateway implementation so every MCP tool call
 * is logged to the in-memory Swiggy MCP Activity Drawer store.
 */
export function withMcpActivityLogging(
  gateway: DineoutGateway,
  record: McpActivityRecorder
): DineoutGateway {
  async function trace<T>(
    toolName: McpActivityEntry['toolName'],
    squadId: string | undefined,
    summarisedArgs: Record<string, unknown>,
    fn: () => Promise<T>
  ): Promise<T> {
    const start = Date.now();
    try {
      const result = await fn();
      record({
        squadId: squadId ?? null,
        toolName,
        summarisedArgs,
        status: 'success',
        latencyMs: Date.now() - start,
        mode: gateway.mode,
      });
      return result;
    } catch (err) {
      const code =
        err instanceof DineoutGatewayError ? err.code : 'UNKNOWN_ERROR';
      const message = err instanceof Error ? err.message : String(err);
      record({
        squadId: squadId ?? null,
        toolName,
        summarisedArgs,
        status: 'error',
        errorCode: code,
        message,
        latencyMs: Date.now() - start,
        mode: gateway.mode,
      });
      throw err;
    }
  }

  return {
    mode: gateway.mode,
    searchRestaurants: (p) =>
      trace(
        'search_restaurants_dineout',
        p.squadId,
        {
          query: p.query,
          latitude: Number(p.latitude.toFixed(4)),
          longitude: Number(p.longitude.toFixed(4)),
          partySize: p.partySize,
        },
        () => gateway.searchRestaurants(p)
      ),
    getRestaurantDetails: (p) =>
      trace(
        'get_restaurant_details',
        p.squadId,
        {
          restaurantId: p.restaurantId,
          latitude: Number(p.latitude.toFixed(4)),
          longitude: Number(p.longitude.toFixed(4)),
        },
        () => gateway.getRestaurantDetails(p)
      ),
    getAvailableSlots: (p) =>
      trace(
        'get_available_slots',
        p.squadId,
        {
          restaurantId: p.restaurantId,
          date: p.date,
          guestCount: p.guestCount,
          latitude: Number(p.latitude.toFixed(4)),
          longitude: Number(p.longitude.toFixed(4)),
        },
        () => gateway.getAvailableSlots(p)
      ),
    bookTable: (p) =>
      trace(
        'book_table',
        p.squadId,
        {
          restaurantId: p.restaurantId,
          slotId: p.slotId,
          itemId: p.itemId,
          reservationTime: p.reservationTime,
          guestCount: p.guestCount,
        },
        () => gateway.bookTable(p)
      ),
    getBookingStatus: (p) =>
      trace(
        'get_booking_status',
        p.squadId,
        { orderId: p.orderId },
        () => gateway.getBookingStatus(p)
      ),
  };
}
