import { Router } from 'express';
import { nanoid } from 'nanoid';
import { DineoutGatewayError, } from '../gateway/DineoutGateway.js';
import { buildGroupSummary, scoreAndRankRestaurants, } from '../services/GroupFitService.js';
import { AREA_PRESETS } from '../store/SquadStore.js';
const SIMULATED_EXTRA_MEMBERS = [
    {
        name: 'Zoya',
        maxBudget: 750,
        dietary: 'halal',
        cuisines: ['North Indian', 'Mediterranean'],
        availability: ['19:30', '20:00'],
        freeText: 'Halal friendly please, around 750 max',
        vibeNotes: ['Chill vibe'],
        isSimulated: true,
    },
    {
        name: 'Vikram',
        maxBudget: 650,
        dietary: 'veg',
        cuisines: ['South Indian', 'Pan-Asian'],
        availability: ['18:30', '19:30', '20:00'],
        freeText: 'Strict budget under 650, early works too',
        vibeNotes: ['Easy commute / near hub'],
        isSimulated: true,
    },
    {
        name: 'Ananya',
        maxBudget: 950,
        dietary: 'none',
        cuisines: ['Italian', 'Continental', 'Pan-Asian'],
        availability: ['19:30', '20:30'],
        freeText: 'Good rooftop or terrace vibe',
        vibeNotes: ['Outdoor / terrace'],
        isSimulated: true,
    },
];
function computeVoteSummary(squad) {
    const tally = squad.shortlist.map((opt) => {
        const votes = squad.votes.filter((v) => v.restaurantId === opt.restaurantId);
        const up = votes.filter((v) => v.choice === 'up').length;
        const neutral = votes.filter((v) => v.choice === 'neutral').length;
        const down = votes.filter((v) => v.choice === 'down').length;
        const score = up * 2 + neutral * 0 - down * 2;
        const objectionCounts = {};
        for (const v of votes) {
            for (const obj of v.objections) {
                objectionCounts[obj] = (objectionCounts[obj] ?? 0) + 1;
            }
        }
        return {
            restaurantId: opt.restaurantId,
            name: opt.name,
            up,
            neutral,
            down,
            score,
            totalVoters: votes.length,
            objections: Object.entries(objectionCounts).map(([label, count]) => ({
                label,
                count,
            })),
        };
    });
    const ranked = [...tally].sort((a, b) => b.score - a.score || b.up - a.up || a.down - b.down);
    return {
        tally,
        leadingRestaurantId: ranked[0]?.restaurantId ?? null,
        runnerUpRestaurantId: ranked[1]?.restaurantId ?? null,
    };
}
function enrichSquad(squad) {
    const groupSummary = buildGroupSummary(squad);
    const voteSummary = computeVoteSummary(squad);
    const nowMs = Date.now();
    const endsMs = Date.parse(squad.collectionEndsAt);
    const remainingSeconds = squad.collectionClosed
        ? 0
        : Math.max(0, Math.ceil((endsMs - nowMs) / 1000));
    return {
        ...squad,
        remainingSeconds,
        groupSummary,
        voteSummary,
    };
}
function minutesFromTime24(t) {
    const [h, m] = t.split(':').map(Number);
    return (h ?? 0) * 60 + (m ?? 0);
}
function paramStr(val) {
    return Array.isArray(val) ? (val[0] ?? '') : (val ?? '');
}
export function createApiRouter(deps) {
    const router = Router();
    const { store, gateway, llmService, quieterDays, quieterBeforeHourIst } = deps;
    router.get('/health', (_req, res) => {
        res.json({
            ok: true,
            mode: gateway.mode,
            quieterRule: {
                days: quieterDays,
                beforeHourIst: quieterBeforeHourIst,
                label: `${quieterDays.join('–')}, before ${quieterBeforeHourIst}:00 IST`,
            },
        });
    });
    router.get('/areas', (_req, res) => {
        res.json({ areas: AREA_PRESETS });
    });
    router.get('/squads', (_req, res) => {
        res.json({
            squads: store.listSquads().map(enrichSquad),
        });
    });
    router.post('/squads', (req, res) => {
        const { name, organiserName, date, timeWindow, partySize, areaId, collectionWindowSeconds, isDemo, } = req.body;
        if (!name?.trim() || !date?.trim()) {
            res.status(400).json({ error: 'Outing name and date are required.' });
            return;
        }
        const parsedParty = Math.min(20, Math.max(2, Number(partySize) || 6));
        const area = AREA_PRESETS.find((a) => a.id === areaId) ?? AREA_PRESETS[0];
        const windowSec = Math.max(10, Number(collectionWindowSeconds) || 7200);
        const now = Date.now();
        const squad = {
            id: `squad_${nanoid(8)}`,
            inviteCode: nanoid(7).toLowerCase(),
            name: name.trim(),
            organiserName: organiserName?.trim() || 'Organiser',
            date: date.trim(),
            timeWindow: timeWindow?.trim() || '19:30 – 22:00 IST',
            partySize: parsedParty,
            area,
            collectionWindowSeconds: windowSec,
            collectionEndsAt: new Date(now + windowSec * 1000).toISOString(),
            collectionClosed: false,
            status: 'collecting',
            isDemo: Boolean(isDemo),
            createdAt: new Date(now).toISOString(),
            members: [],
            shortlist: [],
            votes: [],
            lockedRestaurantId: null,
            runnerUpRestaurantId: null,
            selectedSlotId: null,
            selectedItemId: null,
            selectedReservationTime: null,
            selectedDisplayTimeIst: null,
            swiggyAuthSimulated: false,
            bookingAttempted: false,
            bookingInFlight: false,
            booking: null,
            fallbackTriggered: false,
            demoFaults: {
                loseSlotForRestaurantId: null,
                forceBookingErrorCode: null,
            },
        };
        store.saveSquad(squad);
        store.recordEvent(squad, 'squad_created', undefined, {
            partySize: parsedParty,
            area: area.id,
        });
        res.status(201).json({ squad: enrichSquad(squad) });
    });
    router.get('/squads/:id', (req, res) => {
        const squad = store.getById(paramStr(req.params.id));
        if (!squad) {
            res.status(404).json({ error: 'Squad not found.' });
            return;
        }
        res.json({ squad: enrichSquad(squad) });
    });
    router.get('/invite/:inviteCode', (req, res) => {
        const squad = store.getByInviteCode(paramStr(req.params.inviteCode));
        if (!squad) {
            res.status(404).json({ error: 'Invite link not found.' });
            return;
        }
        const actorToken = typeof req.query.guestToken === 'string'
            ? req.query.guestToken
            : undefined;
        store.recordEvent(squad, 'invite_opened', actorToken);
        res.json({ squad: enrichSquad(squad) });
    });
    router.post('/ai/parse-constraints', async (req, res) => {
        const { text } = req.body;
        const parsed = await llmService.parseFreeTextConstraints(text ?? '');
        res.json({ parsed });
    });
    router.post('/squads/:id/preferences', async (req, res) => {
        const squad = store.getById(paramStr(req.params.id));
        if (!squad) {
            res.status(404).json({ error: 'Squad not found.' });
            return;
        }
        const { guestToken, name, maxBudget, dietary, cuisines, availability, freeText, vibeNotes, } = req.body;
        if (!name?.trim()) {
            res.status(400).json({ error: 'Name is required.' });
            return;
        }
        const token = guestToken?.trim() || `tok_${nanoid(10)}`;
        const existingIdx = squad.members.findIndex((m) => m.guestToken === token);
        const parsedVibes = Array.isArray(vibeNotes) ? vibeNotes : [];
        const member = {
            memberId: existingIdx >= 0
                ? squad.members[existingIdx].memberId
                : `mem_${nanoid(8)}`,
            guestToken: token,
            name: name.trim(),
            maxBudget: Math.max(200, Number(maxBudget) || 800),
            dietary: dietary ?? 'none',
            cuisines: Array.isArray(cuisines) ? cuisines : [],
            availability: Array.isArray(availability) ? availability : ['19:30', '20:00'],
            freeText: freeText?.trim() || undefined,
            vibeNotes: parsedVibes,
            submittedAt: new Date().toISOString(),
            isSimulated: false,
        };
        if (existingIdx >= 0) {
            squad.members[existingIdx] = member;
        }
        else {
            squad.members.push(member);
        }
        store.recordEvent(squad, 'prefs_submitted', token, {
            memberName: member.name,
        });
        res.json({
            member,
            squad: enrichSquad(squad),
        });
    });
    router.post('/squads/:id/skip-timer', (req, res) => {
        const squad = store.getById(paramStr(req.params.id));
        if (!squad) {
            res.status(404).json({ error: 'Squad not found.' });
            return;
        }
        squad.collectionClosed = true;
        squad.collectionEndsAt = new Date().toISOString();
        res.json({ squad: enrichSquad(squad) });
    });
    router.post('/squads/:id/shortlist', async (req, res) => {
        const squad = store.getById(paramStr(req.params.id));
        if (!squad) {
            res.status(404).json({ error: 'Squad not found.' });
            return;
        }
        try {
            squad.collectionClosed = true;
            squad.collectionEndsAt = new Date().toISOString();
            const summary = buildGroupSummary(squad);
            const queryTerms = summary.topCuisines.length > 0
                ? summary.topCuisines
                    .slice(0, 3)
                    .map((c) => c.cuisine)
                    .join(' ')
                : squad.area.label;
            const searchResults = await gateway.searchRestaurants({
                squadId: squad.id,
                query: queryTerms,
                latitude: squad.area.latitude,
                longitude: squad.area.longitude,
                partySize: squad.partySize,
            });
            const topCandidates = searchResults.slice(0, 6);
            const detailsList = await Promise.all(topCandidates.map((cand) => gateway.getRestaurantDetails({
                squadId: squad.id,
                restaurantId: cand.restaurantId,
                latitude: squad.area.latitude,
                longitude: squad.area.longitude,
            })));
            const shortlist = await scoreAndRankRestaurants(squad, summary, detailsList, llmService);
            squad.shortlist = shortlist;
            squad.status = 'shortlisted';
            // Reset prior votes if regenerated
            squad.votes = [];
            squad.lockedRestaurantId = null;
            squad.runnerUpRestaurantId = null;
            res.json({ squad: enrichSquad(squad) });
        }
        catch (err) {
            const status = err instanceof DineoutGatewayError ? err.statusCode : 500;
            const code = err instanceof DineoutGatewayError ? err.code : 'SHORTLIST_ERROR';
            const message = err instanceof Error ? err.message : 'Failed to generate shortlist.';
            res.status(status).json({ error: message, code });
        }
    });
    router.post('/squads/:id/votes', (req, res) => {
        const squad = store.getById(paramStr(req.params.id));
        if (!squad) {
            res.status(404).json({ error: 'Squad not found.' });
            return;
        }
        const { memberId, restaurantId, choice, objections } = req.body;
        const member = squad.members.find((m) => m.memberId === memberId);
        if (!member) {
            res.status(400).json({ error: 'Valid squad member is required to vote.' });
            return;
        }
        if (!restaurantId ||
            !squad.shortlist.some((r) => r.restaurantId === restaurantId)) {
            res.status(400).json({ error: 'Valid shortlisted restaurant is required.' });
            return;
        }
        if (!choice || !['up', 'neutral', 'down'].includes(choice)) {
            res.status(400).json({ error: 'Vote choice must be up, neutral, or down.' });
            return;
        }
        const existingIdx = squad.votes.findIndex((v) => v.memberId === member.memberId && v.restaurantId === restaurantId);
        const vote = {
            memberId: member.memberId,
            memberName: member.name,
            restaurantId,
            choice,
            objections: Array.isArray(objections) ? objections : [],
            updatedAt: new Date().toISOString(),
        };
        if (existingIdx >= 0) {
            squad.votes[existingIdx] = vote;
        }
        else {
            squad.votes.push(vote);
        }
        store.recordEvent(squad, 'vote_submitted', member.guestToken, {
            restaurantId,
            choice,
        });
        res.json({ squad: enrichSquad(squad) });
    });
    router.post('/squads/:id/lock', (req, res) => {
        const squad = store.getById(paramStr(req.params.id));
        if (!squad) {
            res.status(404).json({ error: 'Squad not found.' });
            return;
        }
        const { restaurantId } = req.body;
        const voteSummary = computeVoteSummary(squad);
        const chosenId = restaurantId || voteSummary.leadingRestaurantId;
        if (!chosenId) {
            res.status(400).json({ error: 'No shortlisted restaurant to lock.' });
            return;
        }
        // Runner-up is the highest-voted alternative that is not the chosen restaurant
        const altTally = voteSummary.tally
            .filter((t) => t.restaurantId !== chosenId)
            .sort((a, b) => b.score - a.score || b.up - a.up);
        squad.lockedRestaurantId = chosenId;
        squad.runnerUpRestaurantId = altTally[0]?.restaurantId ?? null;
        squad.status = 'locked';
        squad.selectedSlotId = null;
        squad.selectedItemId = null;
        squad.selectedReservationTime = null;
        squad.selectedDisplayTimeIst = null;
        store.recordEvent(squad, 'choice_locked', undefined, {
            lockedRestaurantId: chosenId,
            runnerUpRestaurantId: squad.runnerUpRestaurantId,
        });
        res.json({ squad: enrichSquad(squad) });
    });
    router.get('/squads/:id/slots', async (req, res) => {
        const squad = store.getById(paramStr(req.params.id));
        if (!squad) {
            res.status(404).json({ error: 'Squad not found.' });
            return;
        }
        const restaurantId = (typeof req.query.restaurantId === 'string' && req.query.restaurantId) ||
            squad.lockedRestaurantId;
        if (!restaurantId) {
            res.status(400).json({ error: 'No restaurant locked or specified.' });
            return;
        }
        const summary = buildGroupSummary(squad);
        const squadAvail = summary.sharedAvailability.map((a) => a.slot);
        try {
            const result = await gateway.getAvailableSlots({
                squadId: squad.id,
                restaurantId,
                date: squad.date,
                latitude: squad.area.latitude,
                longitude: squad.area.longitude,
                guestCount: squad.partySize,
                squadAvailability: squadAvail,
                quieterDays,
                quieterBeforeHourIst,
                simulateSlotLoss: squad.demoFaults.loseSlotForRestaurantId === restaurantId,
            });
            if (result.slots.length > 0) {
                store.recordEvent(squad, 'slot_check_ok', undefined, {
                    restaurantId,
                    slotCount: result.slots.length,
                });
            }
            const restaurant = squad.shortlist.find((r) => r.restaurantId === restaurantId);
            const runnerUp = squad.runnerUpRestaurantId
                ? squad.shortlist.find((r) => r.restaurantId === squad.runnerUpRestaurantId) ?? null
                : null;
            res.json({
                ...result,
                restaurant: restaurant ?? null,
                runnerUp,
                quieterRuleLabel: `${quieterDays.join('–')}, before ${quieterBeforeHourIst}:00 IST`,
            });
        }
        catch (err) {
            const status = err instanceof DineoutGatewayError ? err.statusCode : 500;
            const code = err instanceof DineoutGatewayError ? err.code : 'SLOTS_ERROR';
            const message = err instanceof Error ? err.message : 'Failed to fetch slots.';
            res.status(status).json({ error: message, code });
        }
    });
    router.post('/squads/:id/select-slot', (req, res) => {
        const squad = store.getById(paramStr(req.params.id));
        if (!squad) {
            res.status(404).json({ error: 'Squad not found.' });
            return;
        }
        const { restaurantId, slotId, itemId, reservationTime, displayTimeIst, isFree, } = req.body;
        if (isFree === false) {
            res.status(400).json({
                code: 'PAID_PREBOOK_UNSUPPORTED',
                error: "Paid prebook isn't supported in this prototype, finish it in the Swiggy app",
            });
            return;
        }
        if (!slotId || !itemId || !reservationTime) {
            res.status(400).json({ error: 'Slot details are required.' });
            return;
        }
        if (restaurantId && restaurantId !== squad.lockedRestaurantId) {
            // Switching to runner-up from fallback or slot error
            squad.lockedRestaurantId = restaurantId;
        }
        squad.selectedSlotId = slotId;
        squad.selectedItemId = itemId;
        squad.selectedReservationTime = reservationTime;
        squad.selectedDisplayTimeIst = displayTimeIst ?? reservationTime;
        // Allow confirming newly selected fallback slot if prior attempt triggered fallback
        squad.bookingAttempted = false;
        res.json({ squad: enrichSquad(squad) });
    });
    router.post('/squads/:id/mock-swiggy-login', (req, res) => {
        const squad = store.getById(paramStr(req.params.id));
        if (!squad) {
            res.status(404).json({ error: 'Squad not found.' });
            return;
        }
        squad.swiggyAuthSimulated = true;
        res.json({ squad: enrichSquad(squad) });
    });
    router.post('/squads/:id/confirm-booking', async (req, res) => {
        const squad = store.getById(paramStr(req.params.id));
        if (!squad) {
            res.status(404).json({ error: 'Squad not found.' });
            return;
        }
        const { confirmRealReservation } = req.body;
        if (gateway.mode === 'live' && !confirmRealReservation) {
            res.status(400).json({
                code: 'CONFIRM_TOGGLE_REQUIRED',
                error: 'In live mode, please check "I understand this places a real reservation" first.',
            });
            return;
        }
        if (gateway.mode === 'simulated' && !squad.swiggyAuthSimulated) {
            res.status(401).json({
                code: 'SWIGGY_LOGIN_REQUIRED',
                error: 'Please complete "Log in with Swiggy" before confirming.',
            });
            return;
        }
        // Strict non-idempotent guard: never allow double-fire!
        if (squad.booking?.status === 'CONFIRMED') {
            res.json({
                status: 'CONFIRMED',
                booking: squad.booking,
                squad: enrichSquad(squad),
            });
            return;
        }
        if (squad.bookingInFlight || squad.bookingAttempted) {
            res.status(409).json({
                code: 'BOOKING_ALREADY_ATTEMPTED',
                error: 'Booking request already attempted for this slot. Never auto-retrying book_table; check status or pick a new slot.',
            });
            return;
        }
        if (!squad.lockedRestaurantId ||
            !squad.selectedSlotId ||
            !squad.selectedItemId ||
            !squad.selectedReservationTime) {
            res.status(400).json({ error: 'Please select a slot before confirming.' });
            return;
        }
        squad.bookingInFlight = true;
        squad.bookingAttempted = true;
        const lockedVenue = squad.shortlist.find((r) => r.restaurantId === squad.lockedRestaurantId);
        const buildFallbackPayload = async () => {
            const summary = buildGroupSummary(squad);
            const squadAvail = summary.sharedAvailability.map((a) => a.slot);
            const chosenMinutes = minutesFromTime24(squad.selectedReservationTime.slice(11, 16));
            const primaryPromise = gateway.getAvailableSlots({
                squadId: squad.id,
                restaurantId: squad.lockedRestaurantId,
                date: squad.date,
                latitude: squad.area.latitude,
                longitude: squad.area.longitude,
                guestCount: squad.partySize,
                squadAvailability: squadAvail,
                quieterDays,
                quieterBeforeHourIst,
                simulateSlotLoss: squad.demoFaults.loseSlotForRestaurantId === squad.lockedRestaurantId,
            });
            const runnerUpVenue = squad.runnerUpRestaurantId
                ? squad.shortlist.find((r) => r.restaurantId === squad.runnerUpRestaurantId) ?? null
                : null;
            const runnerUpPromise = runnerUpVenue
                ? gateway.getAvailableSlots({
                    squadId: squad.id,
                    restaurantId: runnerUpVenue.restaurantId,
                    date: squad.date,
                    latitude: squad.area.latitude,
                    longitude: squad.area.longitude,
                    guestCount: squad.partySize,
                    squadAvailability: squadAvail,
                    quieterDays,
                    quieterBeforeHourIst,
                    simulateSlotLoss: false,
                })
                : Promise.resolve(null);
            const [primaryRes, runnerUpRes] = await Promise.all([
                primaryPromise,
                runnerUpPromise,
            ]);
            const filterFree = (slots) => slots.filter((s) => s.deals.some((d) => d.isFree && !d.soldOut));
            const primaryFree = filterFree(primaryRes.slots);
            const within30 = primaryFree.filter((s) => Math.abs(minutesFromTime24(s.time24h) - chosenMinutes) <= 30);
            const primaryNearbySlots = within30.length > 0 ? within30 : primaryFree.slice(0, 3);
            const runnerUpSlots = runnerUpRes ? filterFree(runnerUpRes.slots) : [];
            squad.fallbackTriggered = true;
            // Clear demo slot-loss flag after triggering once so picking a fallback slot succeeds!
            squad.demoFaults.loseSlotForRestaurantId = null;
            store.recordEvent(squad, 'fallback_used', undefined, {
                lockedRestaurantId: squad.lockedRestaurantId,
                runnerUpRestaurantId: runnerUpVenue?.restaurantId ?? null,
            });
            return {
                primaryRestaurant: lockedVenue ?? null,
                primaryNearbySlots,
                runnerUpRestaurant: runnerUpVenue,
                runnerUpSlots,
                squadNotified: true,
            };
        };
        try {
            // Step (a): Immediately re-call get_available_slots before booking
            const summary = buildGroupSummary(squad);
            const recheck = await gateway.getAvailableSlots({
                squadId: squad.id,
                restaurantId: squad.lockedRestaurantId,
                date: squad.date,
                latitude: squad.area.latitude,
                longitude: squad.area.longitude,
                guestCount: squad.partySize,
                squadAvailability: summary.sharedAvailability.map((a) => a.slot),
                quieterDays,
                quieterBeforeHourIst,
                simulateSlotLoss: squad.demoFaults.loseSlotForRestaurantId === squad.lockedRestaurantId,
            });
            const stillAvailable = recheck.slots.find((s) => (s.slotId === squad.selectedSlotId ||
                s.reservationTime === squad.selectedReservationTime) &&
                s.availableInventory > 0);
            // Step (b): If chosen slot is gone, show graceful fallback panel
            if (!stillAvailable) {
                const fallback = await buildFallbackPayload();
                squad.bookingInFlight = false;
                res.status(409).json({
                    status: 'SLOT_FALLBACK',
                    reason: 'Chosen slot was no longer available during pre-booking recheck.',
                    fallback,
                    squad: enrichSquad(squad),
                });
                return;
            }
            const chosenDeal = stillAvailable.deals.find((d) => d.itemId === squad.selectedItemId);
            if (chosenDeal && !chosenDeal.isFree) {
                squad.bookingInFlight = false;
                res.status(400).json({
                    code: 'PAID_PREBOOK_UNSUPPORTED',
                    error: "Paid prebook isn't supported in this prototype, finish it in the Swiggy app",
                });
                return;
            }
            // Step (c): Call book_table ONCE
            const forceErr = squad.demoFaults.forceBookingErrorCode;
            squad.demoFaults.forceBookingErrorCode = null;
            const bookResult = await gateway.bookTable({
                squadId: squad.id,
                restaurantId: squad.lockedRestaurantId,
                slotId: stillAvailable.slotId,
                itemId: squad.selectedItemId,
                reservationTime: stillAvailable.reservationTime,
                guestCount: squad.partySize,
                latitude: squad.area.latitude,
                longitude: squad.area.longitude,
                bookedBy: squad.organiserName,
                forceErrorCode: forceErr,
            });
            // Step (d): Verify with get_booking_status
            const statusResult = await gateway.getBookingStatus({
                squadId: squad.id,
                orderId: bookResult.orderId,
            });
            const uniqueVoters = new Set(squad.votes.map((v) => v.memberId)).size;
            const bookingRecord = {
                orderId: statusResult.orderId,
                restaurantId: squad.lockedRestaurantId,
                restaurantName: lockedVenue?.name ?? squad.lockedRestaurantId,
                slotId: stillAvailable.slotId,
                itemId: squad.selectedItemId,
                date: squad.date,
                reservationTime: stillAvailable.reservationTime,
                displayTimeIst: squad.selectedDisplayTimeIst ?? stillAvailable.displayTimeIst,
                partySize: squad.partySize,
                perPersonEstimate: lockedVenue?.perPersonEstimate ?? 0,
                votedMemberCount: uniqueVoters,
                bookedBy: squad.organiserName,
                status: statusResult.status,
                confirmationCode: statusResult.confirmationCode,
                restaurantLocation: statusResult.restaurantLocation,
                confirmedAt: new Date().toISOString(),
                isSimulated: statusResult.isSimulated,
            };
            squad.booking = bookingRecord;
            squad.status = 'booked';
            squad.bookingInFlight = false;
            store.recordEvent(squad, 'booking_confirmed', undefined, {
                orderId: bookingRecord.orderId,
                restaurantId: bookingRecord.restaurantId,
            });
            res.json({
                status: 'CONFIRMED',
                booking: bookingRecord,
                squad: enrichSquad(squad),
            });
        }
        catch (err) {
            squad.bookingInFlight = false;
            if (err instanceof DineoutGatewayError) {
                if (err.code === 'SLOT_UNAVAILABLE') {
                    const fallback = await buildFallbackPayload();
                    res.status(409).json({
                        status: 'SLOT_FALLBACK',
                        reason: err.message,
                        fallback,
                        squad: enrichSquad(squad),
                    });
                    return;
                }
                if (err.code === 'UPSTREAM_5XX') {
                    if (err.orderId) {
                        try {
                            const verified = await gateway.getBookingStatus({
                                squadId: squad.id,
                                orderId: err.orderId,
                            });
                            if (verified.status === 'CONFIRMED') {
                                const uniqueVoters = new Set(squad.votes.map((v) => v.memberId)).size;
                                const bookingRecord = {
                                    orderId: verified.orderId,
                                    restaurantId: squad.lockedRestaurantId,
                                    restaurantName: lockedVenue?.name ?? squad.lockedRestaurantId,
                                    slotId: squad.selectedSlotId,
                                    itemId: squad.selectedItemId,
                                    date: squad.date,
                                    reservationTime: verified.reservationTime,
                                    displayTimeIst: squad.selectedDisplayTimeIst,
                                    partySize: squad.partySize,
                                    perPersonEstimate: lockedVenue?.perPersonEstimate ?? 0,
                                    votedMemberCount: uniqueVoters,
                                    bookedBy: squad.organiserName,
                                    status: verified.status,
                                    confirmationCode: verified.confirmationCode,
                                    restaurantLocation: verified.restaurantLocation,
                                    confirmedAt: new Date().toISOString(),
                                    isSimulated: verified.isSimulated,
                                };
                                squad.booking = bookingRecord;
                                squad.status = 'booked';
                                store.recordEvent(squad, 'booking_confirmed', undefined, {
                                    orderId: bookingRecord.orderId,
                                    recoveredViaStatusCheck: true,
                                });
                                res.json({
                                    status: 'CONFIRMED',
                                    recoveredFrom5xx: true,
                                    booking: bookingRecord,
                                    squad: enrichSquad(squad),
                                });
                                return;
                            }
                        }
                        catch {
                            // Fall through to ambiguous error message
                        }
                    }
                    res.status(502).json({
                        code: 'AMBIGUOUS_5XX',
                        error: 'Swiggy Dineout returned a temporary 5xx error and booking status could not be confirmed. Do not retry automatically — please check your Swiggy Dineout bookings before trying again.',
                        orderId: err.orderId ?? null,
                    });
                    return;
                }
                if (err.code === 'RESTAURANT_NOT_BOOKABLE' ||
                    err.code === 'BOOKING_WINDOW_CLOSED') {
                    const runnerUp = squad.runnerUpRestaurantId
                        ? squad.shortlist.find((r) => r.restaurantId === squad.runnerUpRestaurantId) ?? null
                        : null;
                    res.status(err.statusCode).json({
                        code: err.code,
                        error: err.message,
                        nextAvailableDate: err.nextAvailableDate ?? null,
                        runnerUp,
                    });
                    return;
                }
                res.status(err.statusCode).json({
                    code: err.code,
                    error: err.message,
                });
                return;
            }
            res.status(500).json({
                code: 'BOOKING_ERROR',
                error: err instanceof Error ? err.message : 'Unexpected booking failure.',
            });
        }
    });
    // --- Demo Aids ---
    router.post('/squads/:id/demo/add-member', (req, res) => {
        const squad = store.getById(paramStr(req.params.id));
        if (!squad) {
            res.status(404).json({ error: 'Squad not found.' });
            return;
        }
        const existingNames = new Set(squad.members.map((m) => m.name));
        const template = SIMULATED_EXTRA_MEMBERS.find((t) => !existingNames.has(t.name)) ??
            SIMULATED_EXTRA_MEMBERS[squad.members.length % SIMULATED_EXTRA_MEMBERS.length];
        const uniqueName = existingNames.has(template.name)
            ? `${template.name} ${squad.members.length + 1}`
            : template.name;
        const newMember = {
            ...template,
            name: uniqueName,
            memberId: `mem_${nanoid(8)}`,
            guestToken: `tok_sim_${nanoid(8)}`,
            submittedAt: new Date().toISOString(),
            isSimulated: true,
        };
        squad.members.push(newMember);
        store.recordEvent(squad, 'prefs_submitted', newMember.guestToken, {
            simulatedDemoMember: true,
        });
        res.json({ member: newMember, squad: enrichSquad(squad) });
    });
    router.post('/squads/:id/demo/auto-vote', (req, res) => {
        const squad = store.getById(paramStr(req.params.id));
        if (!squad) {
            res.status(404).json({ error: 'Squad not found.' });
            return;
        }
        if (squad.shortlist.length === 0) {
            res.status(400).json({ error: 'Generate shortlist before auto-voting.' });
            return;
        }
        const topId = squad.shortlist[0]?.restaurantId;
        const secondId = squad.shortlist[1]?.restaurantId;
        const thirdId = squad.shortlist[2]?.restaurantId;
        squad.votes = [];
        squad.members.forEach((member, idx) => {
            for (const opt of squad.shortlist) {
                let choice = 'neutral';
                const objections = [];
                if (opt.restaurantId === topId) {
                    choice = idx === 3 ? 'neutral' : 'up';
                    if (idx === 3)
                        objections.push('Too far');
                }
                else if (opt.restaurantId === secondId) {
                    choice = idx % 2 === 0 ? 'up' : 'neutral';
                    if (opt.breakdown.dietaryStatus === 'unverified') {
                        objections.push('Dietary issue');
                    }
                }
                else if (opt.restaurantId === thirdId) {
                    choice = idx % 3 === 0 ? 'down' : 'neutral';
                    if (!opt.breakdown.fitsBudget) {
                        objections.push('Too expensive');
                    }
                    else if (choice === 'down') {
                        objections.push('Not in the mood');
                    }
                }
                else {
                    choice = idx % 2 === 0 ? 'neutral' : 'down';
                    if (!opt.breakdown.fitsBudget)
                        objections.push('Too expensive');
                }
                squad.votes.push({
                    memberId: member.memberId,
                    memberName: member.name,
                    restaurantId: opt.restaurantId,
                    choice,
                    objections,
                    updatedAt: new Date().toISOString(),
                });
            }
        });
        res.json({ squad: enrichSquad(squad) });
    });
    router.post('/squads/:id/demo/fault', (req, res) => {
        const squad = store.getById(paramStr(req.params.id));
        if (!squad) {
            res.status(404).json({ error: 'Squad not found.' });
            return;
        }
        const { loseSlotForRestaurantId, forceBookingErrorCode } = req.body;
        if (loseSlotForRestaurantId !== undefined) {
            squad.demoFaults.loseSlotForRestaurantId = loseSlotForRestaurantId;
        }
        if (forceBookingErrorCode !== undefined) {
            squad.demoFaults.forceBookingErrorCode = forceBookingErrorCode;
        }
        res.json({ squad: enrichSquad(squad) });
    });
    router.post('/demo/reset', (_req, res) => {
        const seeded = store.resetDemoSquad();
        res.json({ squad: enrichSquad(seeded) });
    });
    // --- Swiggy MCP Activity Drawer ---
    router.get('/mcp-activity', (req, res) => {
        const squadId = typeof req.query.squadId === 'string' ? req.query.squadId : undefined;
        res.json({
            mode: gateway.mode,
            entries: store.getMcpActivity(squadId),
        });
    });
    // --- Validation Instrumentation (Real non-demo sessions ONLY) ---
    router.get('/metrics', (_req, res) => {
        res.json(store.getRealMetricsSnapshot());
    });
    router.get('/metrics/csv', (_req, res) => {
        const snapshot = store.getRealMetricsSnapshot();
        const header = [
            'squad_id',
            'name',
            'created_at',
            'party_size',
            'responded_count',
            'invite_to_vote_rate_pct',
            'choice_locked',
            'booking_confirmed',
            'fallback_used',
            'time_to_lock_sec',
            'time_to_confirm_sec',
        ].join(',');
        const lines = snapshot.squads.map((row) => [
            row.squadId,
            `"${row.name.replace(/"/g, '""')}"`,
            row.createdAt,
            row.partySize,
            row.respondedCount,
            row.inviteToVoteRatePct,
            row.locked,
            row.booked,
            row.fallbackUsed,
            row.timeToLockSec ?? '',
            row.timeToConfirmSec ?? '',
        ].join(','));
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', 'attachment; filename="squad-concierge-validation-metrics.csv"');
        res.send([header, ...lines].join('\n'));
    });
    return router;
}
