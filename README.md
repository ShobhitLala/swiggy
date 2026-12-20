# Dineout Squad Concierge

**One-liner:** Dineout Squad Concierge turns a messy group-chat decision into one coordinated restaurant choice and a bookable plan.

Built for the **Swiggy Food for Thought** hackathon (Prototype Submission).

---

## Why Squad Concierge?

Planning a dinner for 5–15 friends happens in group chats where members have different budgets, cuisines, dietary needs, and availability—leaving one organiser to do all the chasing. **The pain is group coordination, not restaurant discovery.**

Swiggy's Dineout MCP (`https://mcp.swiggy.com/dineout`) can also be used from general AI assistants for a single user's conversation. Squad Concierge owns the **multi-person coordination state** that general chat assistants lack:
- Everyone's constraints collected via a **zero-login** invite link
- Transparent group-fit scoring (lowest budget ceiling, dietary verification, full party size)
- Shared live voting with objection chips
- Verified full-party slot checks + graceful fallback if #1 loses its slot
- Single-fire `book_table` execution with Swiggy login **only at final confirmation**

---

## Architecture & Tech Stack

- **Frontend (`client/`)**: React 19, Vite, TypeScript, Tailwind CSS v4 (mobile-first `390px` layout + responsive desktop).
- **Backend (`server/`)**: Node.js + Express + TypeScript with in-memory `Map` storage (`SquadStore`). *(Note: Java/Maven are not installed in this environment, so Node/Express implements the REST contract cleanly.)*
- **Security**: Only the backend communicates with Swiggy Dineout MCP / LLM APIs. Zero tokens are exposed in the browser.
- **DineoutGateway (`server/src/gateway/DineoutGateway.ts`)**:
  - `SimulatedDineoutGateway`: Clearly fictional restaurant fixtures (`isSimulated: true`, badged **"Simulated data"** in the UI).
  - `LiveDineoutGateway`: Clearly marked stub for `https://mcp.swiggy.com/dineout` (OAuth 2.1 PKCE + Streamable HTTP). Official tool reference schemas at `https://mcp.swiggy.com/builders/docs/reference/dineout/` must be verified and wired before enabling `DINEOUT_MODE=live`.
  - All gateway calls are logged to the **Swiggy MCP activity** drawer (`toolName`, `summarisedArgs`, `status`, `latencyMs`, `Live`/`Simulated` badge).

---

## Setup & Running Locally

### 1. Environment Variables
Copy `.env.example` to `.env` (or `server/.env`):

```bash
cp .env.example .env
```

| Variable | Default | Description |
|---|---|---|
| `PORT` | `4000` | Express backend port |
| `DINEOUT_MODE` | `simulated` | `simulated` (fictional fixtures) or `live` (stubbed until live schemas & token are configured) |
| `SWIGGY_MCP_URL` | `https://mcp.swiggy.com/dineout` | Swiggy Dineout MCP endpoint |
| `SWIGGY_MCP_ACCESS_TOKEN` | *(empty)* | OAuth 2.1 Bearer token when using live mode |
| `OPENAI_API_KEY` | *(empty)* | Optional LLM key for free-text parsing & explanations; deterministic rule-based fallback runs if omitted |
| `QUIETER_DAYS` | `Mon,Tue,Wed,Thu` | Days eligible for the "Quieter time" rule |
| `QUIETER_BEFORE_HOUR_IST` | `19` | Cutoff hour in IST for the "Quieter time" rule |

### 2. Install & Run

```bash
npm install
npm --prefix server install
npm --prefix client install
npm run dev
```

- Frontend: `http://localhost:5173`
- Demo controls URL: `http://localhost:5173/?demo=1` (or click **Demo controls** in the footer)
- Backend: `http://localhost:4000` (API links in the response)
- Backend health: `http://localhost:4000/api/health`

### 3. Run Happy-Path Smoke Test

```bash
npm run test:smoke
```

---

## Simulated vs Live Mode

- **Simulated mode (`DINEOUT_MODE=simulated`, default)**:
  - Uses fictional venues (*Saffron Courtyard Kitchen*, *Noodle & Clay Bistro*, *Terrace Olive & Ember*, *Monsoon Spice Collective*, *Copper Kettle Social Hall*, *Gardenia Mezze & Grill*).
  - Every simulated card, slot, and confirmation displays a **"Simulated data"** badge.
  - Organiser login at Confirm uses a simulated Swiggy OTP modal (`"Simulated Swiggy login for demo"`).
- **Live mode (`DINEOUT_MODE=live`)**:
  - Guests remain 100% login-free.
  - Organiser confirmation requires OAuth 2.1 PKCE (`https://mcp.swiggy.com/auth/authorize` → `/auth/token`) and an explicit checkbox `"I understand this places a real reservation"`.
  - `LiveDineoutGateway` is currently a clearly marked stub pending exact tool schema verification from `https://mcp.swiggy.com/builders/docs/reference/dineout/`.

---

## Assumptions & Guardrails

1. **Free reservations only**: Slots with `isFree=false` display `"Paid prebook isn't supported in this prototype, finish it in the Swiggy app"` and never call `create_cart`.
2. **Non-idempotent `book_table`**: Confirm button disables immediately and backend guards against duplicate fires. No automatic retries.
3. **Dietary honesty**: If venue metadata does not explicitly confirm a member's dietary need (e.g., `Jain` or `Halal`), it is labelled `"unverified"` rather than assumed.
4. **Demo isolation**: Seeded squad `"Friday Dinner, 8 friends"` carries `isDemo=true` and is excluded from all metrics on the **Test results** screen and CSV export.

---

## Recording the 2:30–3:00 Walkthrough

See [`DEMO_SCRIPT.md`](./DEMO_SCRIPT.md) for the exact timestamped shot list, demo control triggers, and pitch lines.
