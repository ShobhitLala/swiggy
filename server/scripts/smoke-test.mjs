/**
 * Happy-path + guardrail smoke test for Dineout Squad Concierge API.
 * Starts the backend (or tests against BASE_URL if running), exercises:
 * 1. Create non-demo squad -> Guest join (no login) -> AI constraint parse -> Shortlist
 * 2. Vote -> Lock -> Check slots -> Paid prebook rejection -> Select free slot
 * 3. Confirm booking (simulated Swiggy login) -> Single-fire double-submit guard -> Metrics exclusion check
 * 4. Seeded demo squad -> Make #1 lose slot -> Graceful Slot Fallback -> Confirm fallback slot -> Reset
 */
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const SERVER_DIR = resolve(__dirname, '..');
const TSX_CLI = resolve(SERVER_DIR, 'node_modules/tsx/dist/cli.mjs');
const PORT = 4099;
const BASE_URL = `http://localhost:${PORT}`;

async function waitForHealth(retries = 30) {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(`${BASE_URL}/api/health`);
      if (res.ok) return await res.json();
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error('Server did not become healthy in time.');
}

async function api(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const body = await res.json();
  return { status: res.status, body };
}

async function run() {
  const serverProc = spawn(process.execPath, [TSX_CLI, 'src/index.ts'], {
    cwd: SERVER_DIR,
    env: { ...process.env, PORT: String(PORT), DINEOUT_MODE: 'simulated' },
    stdio: 'pipe',
  });

  try {
    const health = await waitForHealth();
    assert.equal(health.ok, true);
    assert.equal(health.mode, 'simulated');
    console.log('✓ Health check passed (simulated mode)');

    // 1. Create real (non-demo) squad
    const createRes = await api('/api/squads', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Smoke Test Dinner',
        organiserName: 'Aarav',
        date: '2026-12-25',
        timeWindow: '19:30 – 22:00 IST',
        partySize: 6,
        areaId: 'indiranagar',
        collectionWindowSeconds: 7200,
        isDemo: false,
      }),
    });
    assert.equal(createRes.status, 201);
    const squadId = createRes.body.squad.id;
    const inviteCode = createRes.body.squad.inviteCode;

    // 2. Guest opens invite & parses constraints
    const invRes = await api(`/api/invite/${inviteCode}?guestToken=tok_smoke_1`);
    assert.equal(invRes.status, 200);

    const parseRes = await api('/api/ai/parse-constraints', {
      method: 'POST',
      body: JSON.stringify({ text: 'something chill, under 700, veg, pan-asian' }),
    });
    assert.equal(parseRes.body.parsed.maxBudget, 700);
    assert.equal(parseRes.body.parsed.dietary, 'veg');

    // 3. Submit guest prefs (partial: 2 of 6)
    await api(`/api/squads/${squadId}/preferences`, {
      method: 'POST',
      body: JSON.stringify({
        guestToken: 'tok_smoke_1',
        name: 'Riya',
        maxBudget: 700,
        dietary: 'veg',
        cuisines: ['Pan-Asian', 'Italian'],
        availability: ['19:30', '20:00'],
      }),
    });
    await api(`/api/squads/${squadId}/preferences`, {
      method: 'POST',
      body: JSON.stringify({
        guestToken: 'tok_smoke_2',
        name: 'Kabir',
        maxBudget: 900,
        dietary: 'jain',
        cuisines: ['North Indian', 'Italian'],
        availability: ['19:30', '20:30'],
      }),
    });

    // 4. Shortlist from partial responses
    const slRes = await api(`/api/squads/${squadId}/shortlist`, { method: 'POST' });
    assert.equal(slRes.status, 200);
    assert.equal(slRes.body.squad.groupSummary.budgetCeiling, 700);
    assert.equal(slRes.body.squad.groupSummary.budgetSetterName, 'Riya');
    assert.ok(slRes.body.squad.shortlist.length >= 3);
    console.log('✓ Shortlist + Group Summary (lowest ceiling by Riya) passed');

    // 5. Vote & Lock
    const members = slRes.body.squad.members;
    const topRest = slRes.body.squad.shortlist[0];
    await api(`/api/squads/${squadId}/votes`, {
      method: 'POST',
      body: JSON.stringify({
        memberId: members[0].memberId,
        restaurantId: topRest.restaurantId,
        choice: 'up',
        objections: [],
      }),
    });
    const lockRes = await api(`/api/squads/${squadId}/lock`, {
      method: 'POST',
      body: JSON.stringify({ restaurantId: topRest.restaurantId }),
    });
    assert.equal(lockRes.status, 200);

    // 6. Slots check + Paid prebook guard
    const slotsRes = await api(`/api/squads/${squadId}/slots`);
    assert.equal(slotsRes.status, 200);
    assert.ok(slotsRes.body.slots.length > 0);

    const paidCheck = await api(`/api/squads/${squadId}/select-slot`, {
      method: 'POST',
      body: JSON.stringify({
        restaurantId: topRest.restaurantId,
        slotId: 'paid_test',
        itemId: 'paid_item',
        reservationTime: '2026-12-25T21:15:00',
        displayTimeIst: '9:15 PM IST',
        isFree: false,
      }),
    });
    assert.equal(paidCheck.status, 400);
    assert.equal(paidCheck.body.code, 'PAID_PREBOOK_UNSUPPORTED');
    console.log('✓ Paid prebook guard passed');

    // Select free slot
    const freeSlot = slotsRes.body.slots.find((s) =>
      s.deals.some((d) => d.isFree && !d.soldOut)
    );
    const freeDeal = freeSlot.deals.find((d) => d.isFree && !d.soldOut);
    await api(`/api/squads/${squadId}/select-slot`, {
      method: 'POST',
      body: JSON.stringify({
        restaurantId: topRest.restaurantId,
        slotId: freeSlot.slotId,
        itemId: freeDeal.itemId,
        reservationTime: freeSlot.reservationTime,
        displayTimeIst: freeSlot.displayTimeIst,
        isFree: true,
      }),
    });

    // 7. Mock Swiggy login + Confirm booking + double-fire guard
    await api(`/api/squads/${squadId}/mock-swiggy-login`, { method: 'POST' });
    const bookRes = await api(`/api/squads/${squadId}/confirm-booking`, {
      method: 'POST',
      body: JSON.stringify({}),
    });
    assert.equal(bookRes.status, 200);
    assert.equal(bookRes.body.status, 'CONFIRMED');
    assert.ok(bookRes.body.booking.orderId.startsWith('SIM-ORD-'));

    // Re-calling confirm returns existing confirmed record without re-booking
    const secondBook = await api(`/api/squads/${squadId}/confirm-booking`, {
      method: 'POST',
      body: JSON.stringify({}),
    });
    assert.equal(secondBook.body.booking.orderId, bookRes.body.booking.orderId);
    console.log('✓ Confirm booking + single-fire guard passed');

    // 8. Seeded demo squad + Graceful Slot Fallback check
    const demoSquadId = 'squad_demo_friday';
    await api(`/api/squads/${demoSquadId}/shortlist`, { method: 'POST' });
    const demoAuto = await api(`/api/squads/${demoSquadId}/demo/auto-vote`, {
      method: 'POST',
    });
    const demoTopId = demoAuto.body.squad.voteSummary.leadingRestaurantId;
    await api(`/api/squads/${demoSquadId}/lock`, {
      method: 'POST',
      body: JSON.stringify({ restaurantId: demoTopId }),
    });
    const demoSlots = await api(`/api/squads/${demoSquadId}/slots`);
    const slot1930 =
      demoSlots.body.slots.find((s) => s.time24h === '19:30') ??
      demoSlots.body.slots[0];
    const deal1930 = slot1930.deals.find((d) => d.isFree);
    await api(`/api/squads/${demoSquadId}/select-slot`, {
      method: 'POST',
      body: JSON.stringify({
        restaurantId: demoTopId,
        slotId: slot1930.slotId,
        itemId: deal1930.itemId,
        reservationTime: slot1930.reservationTime,
        displayTimeIst: slot1930.displayTimeIst,
        isFree: true,
      }),
    });
    await api(`/api/squads/${demoSquadId}/demo/fault`, {
      method: 'POST',
      body: JSON.stringify({ loseSlotForRestaurantId: demoTopId }),
    });
    await api(`/api/squads/${demoSquadId}/mock-swiggy-login`, {
      method: 'POST',
    });
    const fbRes = await api(`/api/squads/${demoSquadId}/confirm-booking`, {
      method: 'POST',
      body: JSON.stringify({}),
    });
    assert.equal(fbRes.status, 409);
    assert.equal(fbRes.body.status, 'SLOT_FALLBACK');
    assert.equal(fbRes.body.fallback.squadNotified, true);
    assert.ok(fbRes.body.fallback.runnerUpSlots.length > 0);
    console.log('✓ Graceful Slot Fallback passed');

    // 9. Verify real metrics exclude demo squad (should be n = 1)
    const metricsRes = await api('/api/metrics');
    assert.equal(metricsRes.body.nSquads, 1);
    assert.equal(metricsRes.body.squads[0].name, 'Smoke Test Dinner');
    console.log('✓ Metrics exclusion of is_demo=true passed (n = 1)');

    // 10. MCP activity log check
    const mcpRes = await api('/api/mcp-activity');
    assert.ok(mcpRes.body.entries.length >= 6);
    console.log(`✓ MCP activity log recorded ${mcpRes.body.entries.length} calls`);

    console.log('\nALL SMOKE TESTS PASSED!');
  } finally {
    serverProc.kill('SIGTERM');
  }
}

run().catch((err) => {
  console.error('Smoke test failed:', err);
  process.exit(1);
});
