import { nanoid } from 'nanoid';
export const AREA_PRESETS = [
    {
        id: 'indiranagar',
        label: 'Indiranagar, Bengaluru',
        city: 'Bengaluru',
        latitude: 12.9716,
        longitude: 77.6412,
    },
    {
        id: 'koramangala',
        label: 'Koramangala, Bengaluru',
        city: 'Bengaluru',
        latitude: 12.9352,
        longitude: 77.6245,
    },
    {
        id: 'church-street',
        label: 'Church Street / MG Road, Bengaluru',
        city: 'Bengaluru',
        latitude: 12.9756,
        longitude: 77.6046,
    },
    {
        id: 'hsr-layout',
        label: 'HSR Layout, Bengaluru',
        city: 'Bengaluru',
        latitude: 12.9121,
        longitude: 77.6446,
    },
];
function getUpcomingDate(daysAhead = 2) {
    const dt = new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000);
    return dt.toISOString().slice(0, 10);
}
export function createSeededDemoSquad() {
    const now = Date.now();
    const createdAt = new Date(now - 5 * 60 * 1000).toISOString();
    const collectionWindowSeconds = 20;
    const collectionEndsAt = new Date(now + 20 * 1000).toISOString();
    return {
        id: 'squad_demo_friday',
        inviteCode: 'friday8',
        name: 'Friday Dinner, 8 friends',
        organiserName: 'Aarav',
        date: getUpcomingDate(2),
        timeWindow: '19:30 – 22:00 IST',
        partySize: 8,
        area: AREA_PRESETS[0],
        collectionWindowSeconds,
        collectionEndsAt,
        collectionClosed: false,
        status: 'collecting',
        isDemo: true,
        createdAt,
        members: [
            {
                memberId: 'mem_aarav',
                guestToken: 'tok_aarav_org',
                name: 'Aarav',
                maxBudget: 900,
                dietary: 'non-veg',
                cuisines: ['Pan-Asian', 'North Indian'],
                availability: ['19:30', '20:00', '20:30'],
                freeText: 'Somewhere in Indiranagar with good group seating',
                vibeNotes: ['Easy commute / near hub'],
                submittedAt: new Date(now - 4 * 60 * 1000).toISOString(),
                isSimulated: true,
            },
            {
                memberId: 'mem_riya',
                guestToken: 'tok_riya',
                name: 'Riya',
                maxBudget: 700,
                dietary: 'veg',
                cuisines: ['Pan-Asian', 'Italian'],
                availability: ['19:30', '20:00'],
                freeText: 'Chill vibe, under 700 per person',
                vibeNotes: ['Chill vibe'],
                submittedAt: new Date(now - 3.5 * 60 * 1000).toISOString(),
                isSimulated: true,
            },
            {
                memberId: 'mem_kabir',
                guestToken: 'tok_kabir',
                name: 'Kabir',
                maxBudget: 850,
                dietary: 'jain',
                cuisines: ['North Indian', 'Italian'],
                availability: ['18:30', '19:30', '20:00'],
                freeText: 'Need Jain options, flexible on timing',
                vibeNotes: [],
                submittedAt: new Date(now - 3 * 60 * 1000).toISOString(),
                isSimulated: true,
            },
            {
                memberId: 'mem_meera',
                guestToken: 'tok_meera',
                name: 'Meera',
                maxBudget: 800,
                dietary: 'veg',
                cuisines: ['Pan-Asian', 'Mediterranean'],
                availability: ['19:30', '20:30'],
                freeText: 'Love Pan-Asian or Mediterranean, outdoor seating nice',
                vibeNotes: ['Outdoor / terrace'],
                submittedAt: new Date(now - 2 * 60 * 1000).toISOString(),
                isSimulated: true,
            },
            {
                memberId: 'mem_dev',
                guestToken: 'tok_dev',
                name: 'Dev',
                maxBudget: 1000,
                dietary: 'non-veg',
                cuisines: ['North Indian', 'Continental'],
                availability: ['20:00', '20:30'],
                freeText: '8pm works best after work',
                vibeNotes: [],
                submittedAt: new Date(now - 1 * 60 * 1000).toISOString(),
                isSimulated: true,
            },
        ],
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
}
export class SquadStore {
    squads = new Map();
    inviteToId = new Map();
    mcpLogs = [];
    telemetry = [];
    constructor() {
        this.seedDemoSquad();
    }
    seedDemoSquad() {
        const demo = createSeededDemoSquad();
        this.squads.set(demo.id, demo);
        this.inviteToId.set(demo.inviteCode, demo.id);
        return demo;
    }
    resetDemoSquad() {
        // Clear MCP logs belonging to demo squad and re-seed fresh demo squad
        for (let i = this.mcpLogs.length - 1; i >= 0; i--) {
            if (this.mcpLogs[i]?.squadId === 'squad_demo_friday') {
                this.mcpLogs.splice(i, 1);
            }
        }
        return this.seedDemoSquad();
    }
    saveSquad(squad) {
        this.squads.set(squad.id, squad);
        this.inviteToId.set(squad.inviteCode, squad.id);
        return squad;
    }
    getById(id) {
        return this.squads.get(id);
    }
    getByInviteCode(code) {
        const id = this.inviteToId.get(code.toLowerCase()) ?? this.inviteToId.get(code);
        return id ? this.squads.get(id) : undefined;
    }
    listSquads() {
        return Array.from(this.squads.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
    recordMcpActivity(entry) {
        const full = {
            ...entry,
            id: `mcp_${nanoid(8)}`,
            timestamp: new Date().toISOString(),
        };
        this.mcpLogs.unshift(full);
        if (this.mcpLogs.length > 200) {
            this.mcpLogs.length = 200;
        }
        return full;
    }
    getMcpActivity(squadId) {
        if (!squadId)
            return this.mcpLogs;
        return this.mcpLogs.filter((e) => e.squadId === squadId);
    }
    recordEvent(squad, eventType, actorToken, metadata) {
        const evt = {
            id: `evt_${nanoid(8)}`,
            squadId: squad.id,
            isDemo: squad.isDemo,
            eventType,
            actorToken,
            metadata,
            timestamp: new Date().toISOString(),
        };
        this.telemetry.push(evt);
        return evt;
    }
    /**
     * Returns only non-demo telemetry events and squads.
     * Seeded/demo sessions (isDemo === true) are strictly excluded from all metrics.
     */
    getRealMetricsSnapshot() {
        const realSquads = Array.from(this.squads.values()).filter((s) => !s.isDemo);
        const realEvents = this.telemetry.filter((e) => !e.isDemo);
        const nSquads = realSquads.length;
        const lockDurationsMs = [];
        const confirmDurationsMs = [];
        let totalIntendedPartySize = 0;
        let totalRespondedMembers = 0;
        let finishedVotingSquads = 0;
        let confirmedBookingSquads = 0;
        let fallbackSquads = 0;
        const perSquadRows = realSquads.map((s) => {
            const evts = realEvents.filter((e) => e.squadId === s.id);
            const createdEvt = evts.find((e) => e.eventType === 'squad_created');
            const lockedEvt = evts.find((e) => e.eventType === 'choice_locked');
            const confirmedEvt = evts.find((e) => e.eventType === 'booking_confirmed');
            const fallbackEvt = evts.find((e) => e.eventType === 'fallback_used');
            const createdMs = createdEvt
                ? Date.parse(createdEvt.timestamp)
                : Date.parse(s.createdAt);
            let timeToLockSec = null;
            if (lockedEvt) {
                const diff = Math.max(0, Date.parse(lockedEvt.timestamp) - createdMs);
                lockDurationsMs.push(diff);
                timeToLockSec = Math.round(diff / 1000);
            }
            let timeToConfirmSec = null;
            if (confirmedEvt) {
                const diff = Math.max(0, Date.parse(confirmedEvt.timestamp) - createdMs);
                confirmDurationsMs.push(diff);
                timeToConfirmSec = Math.round(diff / 1000);
            }
            totalIntendedPartySize += s.partySize;
            totalRespondedMembers += s.members.length;
            if (s.lockedRestaurantId)
                finishedVotingSquads += 1;
            if (s.booking?.status === 'CONFIRMED')
                confirmedBookingSquads += 1;
            if (s.fallbackTriggered || fallbackEvt)
                fallbackSquads += 1;
            return {
                squadId: s.id,
                name: s.name,
                createdAt: s.createdAt,
                partySize: s.partySize,
                respondedCount: s.members.length,
                inviteToVoteRatePct: s.partySize > 0
                    ? Math.round((s.members.length / s.partySize) * 100)
                    : 0,
                locked: Boolean(s.lockedRestaurantId),
                booked: s.booking?.status === 'CONFIRMED',
                fallbackUsed: Boolean(s.fallbackTriggered || fallbackEvt),
                timeToLockSec,
                timeToConfirmSec,
            };
        });
        const avg = (arr) => arr.length > 0
            ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length / 1000)
            : null;
        return {
            nSquads,
            avgTimeToLockSec: avg(lockDurationsMs),
            avgTimeToConfirmSec: avg(confirmDurationsMs),
            inviteToVoteRatePct: totalIntendedPartySize > 0
                ? Math.round((totalRespondedMembers / totalIntendedPartySize) * 100)
                : null,
            shortlistToBookingConversionPct: finishedVotingSquads > 0
                ? Math.round((confirmedBookingSquads / finishedVotingSquads) * 100)
                : null,
            fallbackUsedCount: fallbackSquads,
            squads: perSquadRows,
            eventsCount: realEvents.length,
        };
    }
}
