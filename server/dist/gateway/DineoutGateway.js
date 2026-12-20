export class DineoutGatewayError extends Error {
    code;
    statusCode;
    orderId;
    nextAvailableDate;
    constructor(code, message, statusCode = 400, orderId, nextAvailableDate) {
        super(message);
        this.code = code;
        this.statusCode = statusCode;
        this.orderId = orderId;
        this.nextAvailableDate = nextAvailableDate;
        this.name = 'DineoutGatewayError';
    }
}
/**
 * Wraps any DineoutGateway implementation so every MCP tool call
 * is logged to the in-memory Swiggy MCP Activity Drawer store.
 */
export function withMcpActivityLogging(gateway, record) {
    async function trace(toolName, squadId, summarisedArgs, fn) {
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
        }
        catch (err) {
            const code = err instanceof DineoutGatewayError ? err.code : 'UNKNOWN_ERROR';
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
        searchRestaurants: (p) => trace('search_restaurants_dineout', p.squadId, {
            query: p.query,
            latitude: Number(p.latitude.toFixed(4)),
            longitude: Number(p.longitude.toFixed(4)),
            partySize: p.partySize,
        }, () => gateway.searchRestaurants(p)),
        getRestaurantDetails: (p) => trace('get_restaurant_details', p.squadId, {
            restaurantId: p.restaurantId,
            latitude: Number(p.latitude.toFixed(4)),
            longitude: Number(p.longitude.toFixed(4)),
        }, () => gateway.getRestaurantDetails(p)),
        getAvailableSlots: (p) => trace('get_available_slots', p.squadId, {
            restaurantId: p.restaurantId,
            date: p.date,
            guestCount: p.guestCount,
            latitude: Number(p.latitude.toFixed(4)),
            longitude: Number(p.longitude.toFixed(4)),
        }, () => gateway.getAvailableSlots(p)),
        bookTable: (p) => trace('book_table', p.squadId, {
            restaurantId: p.restaurantId,
            slotId: p.slotId,
            itemId: p.itemId,
            reservationTime: p.reservationTime,
            guestCount: p.guestCount,
        }, () => gateway.bookTable(p)),
        getBookingStatus: (p) => trace('get_booking_status', p.squadId, { orderId: p.orderId }, () => gateway.getBookingStatus(p)),
    };
}
