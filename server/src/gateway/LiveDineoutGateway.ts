import {
  DineoutGatewayError,
  type BookTableParams,
  type BookTableResult,
  type DineoutGateway,
  type GetAvailableSlotsParams,
  type GetAvailableSlotsResult,
  type GetBookingStatusParams,
  type GetBookingStatusResult,
  type GetRestaurantDetailsParams,
  type RestaurantDetailsResult,
  type RestaurantSearchResult,
  type SearchRestaurantsParams,
} from './DineoutGateway.js';

/**
 * LiveDineoutGateway (STUB)
 * -------------------------
 * Target MCP Server: https://mcp.swiggy.com/dineout (Streamable HTTP JSON-RPC 2.0)
 * Auth: OAuth 2.1 + PKCE via https://mcp.swiggy.com/auth/authorize and /auth/token
 *
 * IMPORTANT:
 * Official tool reference pages at:
 *   https://mcp.swiggy.com/builders/docs/reference/dineout/
 * must be consulted directly to verify exact JSON-RPC argument keys, response envelopes,
 * and enum values (e.g., error codes, deal fields, slotGroupName, status enums) before
 * switching DINEOUT_MODE=live.
 *
 * Per project guidelines, this implementation is intentionally left as a clearly marked
 * stub rather than guessing unverified live schemas.
 */
export class LiveDineoutGateway implements DineoutGateway {
  readonly mode = 'live' as const;

  constructor(
    private readonly mcpUrl: string,
    private readonly accessToken?: string
  ) {}

  private notConfigured(toolName: string): never {
    const tokenHint = this.accessToken
      ? 'An access token is present, but'
      : 'No SWIGGY_MCP_ACCESS_TOKEN is configured and';
    throw new DineoutGatewayError(
      'LIVE_MODE_NOT_CONFIGURED',
      `LiveDineoutGateway stub invoked for ${toolName} (${this.mcpUrl}). ${tokenHint} exact JSON schemas from https://mcp.swiggy.com/builders/docs/reference/dineout/ must be verified and wired before enabling DINEOUT_MODE=live.`,
      501
    );
  }

  async searchRestaurants(
    _params: SearchRestaurantsParams
  ): Promise<RestaurantSearchResult[]> {
    // TODO: Call JSON-RPC tools/call { name: 'search_restaurants_dineout', arguments: { query, latitude, longitude } }
    return this.notConfigured('search_restaurants_dineout');
  }

  async getRestaurantDetails(
    _params: GetRestaurantDetailsParams
  ): Promise<RestaurantDetailsResult> {
    // TODO: Call JSON-RPC tools/call { name: 'get_restaurant_details', arguments: { restaurantId, latitude, longitude } }
    return this.notConfigured('get_restaurant_details');
  }

  async getAvailableSlots(
    _params: GetAvailableSlotsParams
  ): Promise<GetAvailableSlotsResult> {
    // TODO: Call JSON-RPC tools/call { name: 'get_available_slots', arguments: { restaurantId, date, latitude, longitude, ... } }
    return this.notConfigured('get_available_slots');
  }

  async bookTable(_params: BookTableParams): Promise<BookTableResult> {
    // TODO: Non-idempotent. Ensure isFree === true (never call create_cart for paid deals).
    // Call JSON-RPC tools/call { name: 'book_table', arguments: { restaurantId, slotId, itemId, reservationTime, guestCount, latitude, longitude } }
    return this.notConfigured('book_table');
  }

  async getBookingStatus(
    _params: GetBookingStatusParams
  ): Promise<GetBookingStatusResult> {
    // TODO: Call JSON-RPC tools/call { name: 'get_booking_status', arguments: { orderId } }
    return this.notConfigured('get_booking_status');
  }
}
