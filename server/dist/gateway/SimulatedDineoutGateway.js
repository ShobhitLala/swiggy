import { nanoid } from 'nanoid';
import { DineoutGatewayError, } from './DineoutGateway.js';
/**
 * Clearly fictional restaurant fixtures for SimulatedDineoutGateway.
 * Every result carries isSimulated: true so the UI always displays the "Simulated data" badge.
 */
const SIMULATED_RESTAURANTS = [
    {
        restaurantId: 'sim_rest_saffron_courtyard',
        name: 'Saffron Courtyard Kitchen',
        area: 'Indiranagar',
        address: '100 Feet Road, HAL 2nd Stage, Indiranagar, Bengaluru',
        cuisines: ['North Indian', 'Pan-Asian', 'Continental'],
        rating: 4.5,
        ratingCount: 1240,
        costForTwo: 1300,
        maxPartySize: 14,
        confirmedDietary: ['veg', 'non-veg', 'jain'],
        amenities: ['Group seating', 'Outdoor terrace', 'Wheelchair accessible'],
        timings: '12:00 PM – 11:30 PM IST',
        hasFreeDeals: true,
        isBookable: true,
        isSimulated: true,
        latitude: 12.9716,
        longitude: 77.6412,
        baseSlots: [
            {
                time24h: '18:30',
                displayTimeIst: '6:30 PM IST',
                slotGroupName: 'dinner',
                availableInventory: 4,
                deals: [
                    {
                        dealId: 'deal_saffron_free_1',
                        itemId: 'sim_rest_saffron_courtyard-free_1830',
                        title: 'Free Table Reservation',
                        isFree: true,
                        soldOut: false,
                    },
                ],
            },
            {
                time24h: '19:30',
                displayTimeIst: '7:30 PM IST',
                slotGroupName: 'dinner',
                availableInventory: 3,
                deals: [
                    {
                        dealId: 'deal_saffron_free_2',
                        itemId: 'sim_rest_saffron_courtyard-free_1930',
                        title: 'Free Table Reservation',
                        isFree: true,
                        soldOut: false,
                    },
                ],
            },
            {
                time24h: '20:00',
                displayTimeIst: '8:00 PM IST',
                slotGroupName: 'dinner',
                availableInventory: 2,
                deals: [
                    {
                        dealId: 'deal_saffron_free_3',
                        itemId: 'sim_rest_saffron_courtyard-free_2000',
                        title: 'Free Table Reservation',
                        isFree: true,
                        soldOut: false,
                    },
                ],
            },
            {
                time24h: '20:30',
                displayTimeIst: '8:30 PM IST',
                slotGroupName: 'dinner',
                availableInventory: 3,
                deals: [
                    {
                        dealId: 'deal_saffron_free_4',
                        itemId: 'sim_rest_saffron_courtyard-free_2030',
                        title: 'Free Table Reservation',
                        isFree: true,
                        soldOut: false,
                    },
                ],
            },
            {
                time24h: '21:15',
                displayTimeIst: '9:15 PM IST',
                slotGroupName: 'dinner',
                availableInventory: 5,
                deals: [
                    {
                        dealId: 'deal_saffron_paid_1',
                        itemId: 'sim_rest_saffron_courtyard-paid_2115',
                        title: 'Chef Tasting Cover Charge (₹500)',
                        isFree: false,
                        soldOut: false,
                        prebookNote: 'Requires ₹500 per guest prebook',
                    },
                ],
            },
        ],
    },
    {
        restaurantId: 'sim_rest_noodle_clay',
        name: 'Noodle & Clay Bistro',
        area: 'Indiranagar',
        address: '12th Main Road, Indiranagar, Bengaluru',
        cuisines: ['Pan-Asian', 'Thai', 'Japanese'],
        rating: 4.4,
        ratingCount: 890,
        costForTwo: 1200,
        maxPartySize: 12,
        confirmedDietary: ['veg', 'non-veg'],
        amenities: ['Long communal tables', 'Quiet corner booths'],
        timings: '12:30 PM – 11:00 PM IST',
        hasFreeDeals: true,
        isBookable: true,
        isSimulated: true,
        latitude: 12.9719,
        longitude: 77.6418,
        baseSlots: [
            {
                time24h: '18:30',
                displayTimeIst: '6:30 PM IST',
                slotGroupName: 'dinner',
                availableInventory: 5,
                deals: [
                    {
                        dealId: 'deal_noodle_free_1',
                        itemId: 'sim_rest_noodle_clay-free_1830',
                        title: 'Free Table Reservation',
                        isFree: true,
                        soldOut: false,
                    },
                ],
            },
            {
                time24h: '19:30',
                displayTimeIst: '7:30 PM IST',
                slotGroupName: 'dinner',
                availableInventory: 4,
                deals: [
                    {
                        dealId: 'deal_noodle_free_2',
                        itemId: 'sim_rest_noodle_clay-free_1930',
                        title: 'Free Table Reservation',
                        isFree: true,
                        soldOut: false,
                    },
                ],
            },
            {
                time24h: '20:00',
                displayTimeIst: '8:00 PM IST',
                slotGroupName: 'dinner',
                availableInventory: 4,
                deals: [
                    {
                        dealId: 'deal_noodle_free_3',
                        itemId: 'sim_rest_noodle_clay-free_2000',
                        title: 'Free Table Reservation',
                        isFree: true,
                        soldOut: false,
                    },
                ],
            },
            {
                time24h: '20:30',
                displayTimeIst: '8:30 PM IST',
                slotGroupName: 'dinner',
                availableInventory: 3,
                deals: [
                    {
                        dealId: 'deal_noodle_free_4',
                        itemId: 'sim_rest_noodle_clay-free_2030',
                        title: 'Free Table Reservation',
                        isFree: true,
                        soldOut: false,
                    },
                ],
            },
        ],
    },
    {
        restaurantId: 'sim_rest_olive_ember',
        name: 'Terrace Olive & Ember',
        area: 'Koramangala',
        address: '80 Feet Road, 4th Block, Koramangala, Bengaluru',
        cuisines: ['Italian', 'Mediterranean', 'Continental'],
        rating: 4.6,
        ratingCount: 1520,
        costForTwo: 1400,
        maxPartySize: 15,
        confirmedDietary: ['veg', 'non-veg', 'jain'],
        amenities: ['Rooftop', 'Large party tables', 'Wood-fired kitchen'],
        timings: '12:00 PM – 11:45 PM IST',
        hasFreeDeals: true,
        isBookable: true,
        isSimulated: true,
        latitude: 12.9352,
        longitude: 77.6245,
        baseSlots: [
            {
                time24h: '18:15',
                displayTimeIst: '6:15 PM IST',
                slotGroupName: 'dinner',
                availableInventory: 6,
                deals: [
                    {
                        dealId: 'deal_olive_free_1',
                        itemId: 'sim_rest_olive_ember-free_1815',
                        title: 'Free Table Reservation',
                        isFree: true,
                        soldOut: false,
                    },
                ],
            },
            {
                time24h: '19:30',
                displayTimeIst: '7:30 PM IST',
                slotGroupName: 'dinner',
                availableInventory: 3,
                deals: [
                    {
                        dealId: 'deal_olive_free_2',
                        itemId: 'sim_rest_olive_ember-free_1930',
                        title: 'Free Table Reservation',
                        isFree: true,
                        soldOut: false,
                    },
                ],
            },
            {
                time24h: '20:00',
                displayTimeIst: '8:00 PM IST',
                slotGroupName: 'dinner',
                availableInventory: 2,
                deals: [
                    {
                        dealId: 'deal_olive_free_3',
                        itemId: 'sim_rest_olive_ember-free_2000',
                        title: 'Free Table Reservation',
                        isFree: true,
                        soldOut: false,
                    },
                ],
            },
            {
                time24h: '21:00',
                displayTimeIst: '9:00 PM IST',
                slotGroupName: 'dinner',
                availableInventory: 4,
                deals: [
                    {
                        dealId: 'deal_olive_free_4',
                        itemId: 'sim_rest_olive_ember-free_2100',
                        title: 'Free Table Reservation',
                        isFree: true,
                        soldOut: false,
                    },
                ],
            },
        ],
    },
    {
        restaurantId: 'sim_rest_monsoon_spice',
        name: 'Monsoon Spice Collective',
        area: 'Church Street',
        address: 'Church Street, Shanthala Nagar, Bengaluru',
        cuisines: ['South Indian', 'Coastal', 'North Indian'],
        rating: 4.3,
        ratingCount: 740,
        costForTwo: 1100,
        maxPartySize: 16,
        confirmedDietary: ['veg', 'non-veg', 'halal'],
        amenities: ['Family-style platters', 'Near Metro'],
        timings: '11:30 AM – 11:00 PM IST',
        hasFreeDeals: true,
        isBookable: true,
        isSimulated: true,
        latitude: 12.9756,
        longitude: 77.6046,
        baseSlots: [
            {
                time24h: '18:45',
                displayTimeIst: '6:45 PM IST',
                slotGroupName: 'dinner',
                availableInventory: 5,
                deals: [
                    {
                        dealId: 'deal_monsoon_free_1',
                        itemId: 'sim_rest_monsoon_spice-free_1845',
                        title: 'Free Table Reservation',
                        isFree: true,
                        soldOut: false,
                    },
                ],
            },
            {
                time24h: '19:45',
                displayTimeIst: '7:45 PM IST',
                slotGroupName: 'dinner',
                availableInventory: 4,
                deals: [
                    {
                        dealId: 'deal_monsoon_free_2',
                        itemId: 'sim_rest_monsoon_spice-free_1945',
                        title: 'Free Table Reservation',
                        isFree: true,
                        soldOut: false,
                    },
                ],
            },
            {
                time24h: '20:30',
                displayTimeIst: '8:30 PM IST',
                slotGroupName: 'dinner',
                availableInventory: 3,
                deals: [
                    {
                        dealId: 'deal_monsoon_free_3',
                        itemId: 'sim_rest_monsoon_spice-free_2030',
                        title: 'Free Table Reservation',
                        isFree: true,
                        soldOut: false,
                    },
                ],
            },
        ],
    },
    {
        restaurantId: 'sim_rest_copper_kettle',
        name: 'Copper Kettle Social Hall',
        area: 'HSR Layout',
        address: '27th Main Road, Sector 1, HSR Layout, Bengaluru',
        cuisines: ['Continental', 'North Indian', 'Cafe'],
        rating: 4.2,
        ratingCount: 615,
        costForTwo: 1050,
        maxPartySize: 18,
        confirmedDietary: ['veg', 'non-veg'],
        amenities: ['Board games', 'Long tables', 'Casual'],
        timings: '11:00 AM – 11:30 PM IST',
        hasFreeDeals: true,
        isBookable: true,
        isSimulated: true,
        latitude: 12.9121,
        longitude: 77.6446,
        baseSlots: [
            {
                time24h: '18:30',
                displayTimeIst: '6:30 PM IST',
                slotGroupName: 'dinner',
                availableInventory: 7,
                deals: [
                    {
                        dealId: 'deal_copper_free_1',
                        itemId: 'sim_rest_copper_kettle-free_1830',
                        title: 'Free Table Reservation',
                        isFree: true,
                        soldOut: false,
                    },
                ],
            },
            {
                time24h: '20:00',
                displayTimeIst: '8:00 PM IST',
                slotGroupName: 'dinner',
                availableInventory: 5,
                deals: [
                    {
                        dealId: 'deal_copper_free_2',
                        itemId: 'sim_rest_copper_kettle-free_2000',
                        title: 'Free Table Reservation',
                        isFree: true,
                        soldOut: false,
                    },
                ],
            },
        ],
    },
    {
        restaurantId: 'sim_rest_gardenia_mezze',
        name: 'Gardenia Mezze & Grill',
        area: 'Indiranagar',
        address: '6th Main Road, HAL 2nd Stage, Indiranagar, Bengaluru',
        cuisines: ['Mediterranean', 'Italian', 'Pan-Asian'],
        rating: 4.5,
        ratingCount: 980,
        costForTwo: 1350,
        maxPartySize: 10,
        confirmedDietary: ['veg', 'non-veg', 'halal'],
        amenities: ['Courtyard seating', 'Mocktail bar'],
        timings: '12:00 PM – 11:30 PM IST',
        hasFreeDeals: true,
        isBookable: true,
        isSimulated: true,
        latitude: 12.9698,
        longitude: 77.64,
        baseSlots: [
            {
                time24h: '18:30',
                displayTimeIst: '6:30 PM IST',
                slotGroupName: 'dinner',
                availableInventory: 3,
                deals: [
                    {
                        dealId: 'deal_gardenia_free_1',
                        itemId: 'sim_rest_gardenia_mezze-free_1830',
                        title: 'Free Table Reservation',
                        isFree: true,
                        soldOut: false,
                    },
                ],
            },
            {
                time24h: '19:30',
                displayTimeIst: '7:30 PM IST',
                slotGroupName: 'dinner',
                availableInventory: 2,
                deals: [
                    {
                        dealId: 'deal_gardenia_free_2',
                        itemId: 'sim_rest_gardenia_mezze-free_1930',
                        title: 'Free Table Reservation',
                        isFree: true,
                        soldOut: false,
                    },
                ],
            },
            {
                time24h: '20:30',
                displayTimeIst: '8:30 PM IST',
                slotGroupName: 'dinner',
                availableInventory: 2,
                deals: [
                    {
                        dealId: 'deal_gardenia_free_3',
                        itemId: 'sim_rest_gardenia_mezze-free_2030',
                        title: 'Free Table Reservation',
                        isFree: true,
                        soldOut: false,
                    },
                ],
            },
        ],
    },
];
function getWeekdayShortIst(dateStr) {
    const [y, m, d] = dateStr.split('-').map(Number);
    if (!y || !m || !d)
        return 'Fri';
    const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
    return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][dt.getUTCDay()] ?? 'Fri';
}
function addDays(dateStr, days) {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d + days));
    return dt.toISOString().slice(0, 10);
}
function distanceKm(lat1, lon1, lat2, lon2) {
    const dLat = lat1 - lat2;
    const dLon = lon1 - lon2;
    return Math.sqrt(dLat * dLat + dLon * dLon) * 111;
}
export class SimulatedDineoutGateway {
    mode = 'simulated';
    bookings = new Map();
    async simulateLatency(min = 60, max = 140) {
        const ms = Math.floor(Math.random() * (max - min + 1)) + min;
        await new Promise((r) => setTimeout(r, ms));
    }
    async searchRestaurants(params) {
        await this.simulateLatency();
        const terms = params.query
            .toLowerCase()
            .split(/[\s,]+/)
            .filter(Boolean);
        const ranked = [...SIMULATED_RESTAURANTS].sort((a, b) => {
            const aMatch = terms.filter((t) => [a.name, a.area, ...a.cuisines].join(' ').toLowerCase().includes(t)).length;
            const bMatch = terms.filter((t) => [b.name, b.area, ...b.cuisines].join(' ').toLowerCase().includes(t)).length;
            if (bMatch !== aMatch)
                return bMatch - aMatch;
            const distA = distanceKm(params.latitude, params.longitude, a.latitude, a.longitude);
            const distB = distanceKm(params.latitude, params.longitude, b.latitude, b.longitude);
            return distA - distB;
        });
        return ranked.map((r) => ({
            restaurantId: r.restaurantId,
            name: r.name,
            area: r.area,
            cuisines: r.cuisines,
            rating: r.rating,
            ratingCount: r.ratingCount,
            costForTwo: r.costForTwo,
            maxPartySize: r.maxPartySize,
            confirmedDietary: r.confirmedDietary,
            isBookable: r.isBookable,
            isSimulated: true,
        }));
    }
    async getRestaurantDetails(params) {
        await this.simulateLatency(40, 100);
        const found = SIMULATED_RESTAURANTS.find((r) => r.restaurantId === params.restaurantId);
        if (!found) {
            throw new DineoutGatewayError('NOT_FOUND', `Restaurant ${params.restaurantId} not found in simulated catalog.`, 404);
        }
        return {
            restaurantId: found.restaurantId,
            name: found.name,
            area: found.area,
            address: found.address,
            cuisines: found.cuisines,
            rating: found.rating,
            ratingCount: found.ratingCount,
            costForTwo: found.costForTwo,
            maxPartySize: found.maxPartySize,
            confirmedDietary: found.confirmedDietary,
            amenities: found.amenities,
            timings: found.timings,
            hasFreeDeals: found.hasFreeDeals,
            isBookable: found.isBookable,
            isSimulated: true,
        };
    }
    async getAvailableSlots(params) {
        await this.simulateLatency(70, 150);
        const found = SIMULATED_RESTAURANTS.find((r) => r.restaurantId === params.restaurantId);
        if (!found) {
            throw new DineoutGatewayError('NOT_FOUND', `Restaurant ${params.restaurantId} not found.`, 404);
        }
        if (!found.isBookable) {
            return {
                restaurantId: found.restaurantId,
                date: params.date,
                slots: [],
                isBookable: false,
                isSimulated: true,
            };
        }
        if (params.guestCount > found.maxPartySize) {
            return {
                restaurantId: found.restaurantId,
                date: params.date,
                slots: [],
                isBookable: true,
                isSimulated: true,
            };
        }
        const quieterDays = params.quieterDays ?? ['Mon', 'Tue', 'Wed', 'Thu'];
        const quieterBefore = params.quieterBeforeHourIst ?? 19;
        const dayShort = getWeekdayShortIst(params.date);
        const isQuieterDay = quieterDays.includes(dayShort);
        const availSet = new Set(params.squadAvailability ?? []);
        let slots = found.baseSlots.map((s, idx) => {
            const hour = Number(s.time24h.split(':')[0] ?? 20);
            const isQuieterTime = isQuieterDay && hour < quieterBefore;
            return {
                slotId: `${found.restaurantId}_${params.date}_${s.time24h.replace(':', '')}_${idx}`,
                reservationTime: `${params.date}T${s.time24h}:00`,
                displayTimeIst: s.displayTimeIst,
                time24h: s.time24h,
                slotGroupName: s.slotGroupName,
                availableInventory: s.availableInventory,
                maxPartySize: found.maxPartySize,
                isQuieterTime,
                matchesSquadAvailability: availSet.size === 0 || availSet.has(s.time24h),
                deals: s.deals,
                isSimulated: true,
            };
        });
        // If demo mode triggered "Make #1 lose its slot", remove prime 19:30 / 20:00 slots
        // while keeping ±30 min nearby slots (18:30 / 20:30) for fallback A!
        if (params.simulateSlotLoss) {
            slots = slots.filter((s) => s.time24h !== '19:30' && s.time24h !== '20:00');
        }
        // Sort quieter slots first when squad availability allows, while NEVER hiding peak slots
        const squadHasQuieterOption = slots.some((s) => s.isQuieterTime && s.matchesSquadAvailability);
        slots.sort((a, b) => {
            if (squadHasQuieterOption) {
                if (a.isQuieterTime !== b.isQuieterTime) {
                    return a.isQuieterTime ? -1 : 1;
                }
            }
            return a.time24h.localeCompare(b.time24h);
        });
        return {
            restaurantId: found.restaurantId,
            date: params.date,
            slots,
            isBookable: true,
            isSimulated: true,
        };
    }
    async bookTable(params) {
        await this.simulateLatency(90, 180);
        const found = SIMULATED_RESTAURANTS.find((r) => r.restaurantId === params.restaurantId);
        if (!found) {
            throw new DineoutGatewayError('NOT_FOUND', `Restaurant ${params.restaurantId} not found.`, 404);
        }
        // Check paid prebook guard
        const matchingDeal = found.baseSlots
            .flatMap((s) => s.deals)
            .find((d) => d.itemId === params.itemId);
        if (matchingDeal && !matchingDeal.isFree) {
            throw new DineoutGatewayError('PAID_PREBOOK_UNSUPPORTED', "Paid prebook isn't supported in this prototype, finish it in the Swiggy app", 400);
        }
        if (params.forceErrorCode === 'SLOT_UNAVAILABLE') {
            throw new DineoutGatewayError('SLOT_UNAVAILABLE', 'That table slot was just taken right before confirmation.', 409);
        }
        if (params.forceErrorCode === 'RESTAURANT_NOT_BOOKABLE') {
            throw new DineoutGatewayError('RESTAURANT_NOT_BOOKABLE', `${found.name} is temporarily not accepting Dineout table reservations.`, 422);
        }
        if (params.forceErrorCode === 'BOOKING_WINDOW_CLOSED') {
            const datePart = params.reservationTime.slice(0, 10);
            throw new DineoutGatewayError('BOOKING_WINDOW_CLOSED', 'The reservation window for this date has closed.', 422, undefined, addDays(datePart, 1));
        }
        if (params.forceErrorCode === 'UPSTREAM_5XX_WITH_ORDER') {
            const orderId = `SIM-ORD-${nanoid(6).toUpperCase()}`;
            this.bookings.set(orderId, {
                orderId,
                status: 'CONFIRMED',
                reservationDate: params.reservationTime.slice(0, 10),
                reservationTime: params.reservationTime,
                restaurantLocation: `${found.name}, ${found.address}`,
                confirmationCode: `SQD-${nanoid(5).toUpperCase()}`,
                isSimulated: true,
            });
            throw new DineoutGatewayError('UPSTREAM_5XX', 'Temporary gateway 502 after creating reservation; orderId returned for status check.', 502, orderId);
        }
        if (params.forceErrorCode === 'UPSTREAM_5XX_NO_ORDER') {
            throw new DineoutGatewayError('UPSTREAM_5XX', 'Upstream 503 timeout before order confirmation could be verified.', 503);
        }
        const orderId = `SIM-ORD-${nanoid(6).toUpperCase()}`;
        const confirmationCode = `SQD-${nanoid(5).toUpperCase()}`;
        const booking = {
            orderId,
            status: 'CONFIRMED',
            reservationDate: params.reservationTime.slice(0, 10),
            reservationTime: params.reservationTime,
            restaurantLocation: `${found.name}, ${found.address}`,
            confirmationCode,
            isSimulated: true,
        };
        this.bookings.set(orderId, booking);
        return {
            orderId,
            status: 'CONFIRMED',
            reservationTime: params.reservationTime,
            confirmationCode,
            isSimulated: true,
        };
    }
    async getBookingStatus(params) {
        await this.simulateLatency(40, 90);
        const found = this.bookings.get(params.orderId);
        if (!found) {
            throw new DineoutGatewayError('NOT_FOUND', `Booking ${params.orderId} not found.`, 404);
        }
        return found;
    }
}
