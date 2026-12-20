import { DineoutGatewayError, } from './DineoutGateway.js';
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
export class LiveDineoutGateway {
    mcpUrl;
    accessToken;
    mode = 'live';
    constructor(mcpUrl, accessToken) {
        this.mcpUrl = mcpUrl;
        this.accessToken = accessToken;
    }
    notConfigured(toolName) {
        const tokenHint = this.accessToken
            ? 'An access token is present, but'
            : 'No SWIGGY_MCP_ACCESS_TOKEN is configured and';
        throw new DineoutGatewayError('LIVE_MODE_NOT_CONFIGURED', `LiveDineoutGateway stub invoked for ${toolName} (${this.mcpUrl}). ${tokenHint} exact JSON schemas from https://mcp.swiggy.com/builders/docs/reference/dineout/ must be verified and wired before enabling DINEOUT_MODE=live.`, 501);
    }
    async searchRestaurants(_params) {
        // TODO: Call JSON-RPC tools/call { name: 'search_restaurants_dineout', arguments: { query, latitude, longitude } }
        return this.notConfigured('search_restaurants_dineout');
    }
    async getRestaurantDetails(_params) {
        // TODO: Call JSON-RPC tools/call { name: 'get_restaurant_details', arguments: { restaurantId, latitude, longitude } }
        return this.notConfigured('get_restaurant_details');
    }
    async getAvailableSlots(_params) {
        // TODO: Call JSON-RPC tools/call { name: 'get_available_slots', arguments: { restaurantId, date, latitude, longitude, ... } }
        return this.notConfigured('get_available_slots');
    }
    async bookTable(_params) {
        // TODO: Non-idempotent. Ensure isFree === true (never call create_cart for paid deals).
        // Call JSON-RPC tools/call { name: 'book_table', arguments: { restaurantId, slotId, itemId, reservationTime, guestCount, latitude, longitude } }
        return this.notConfigured('book_table');
    }
    async getBookingStatus(_params) {
        // TODO: Call JSON-RPC tools/call { name: 'get_booking_status', arguments: { orderId } }
        return this.notConfigured('get_booking_status');
    }
}
