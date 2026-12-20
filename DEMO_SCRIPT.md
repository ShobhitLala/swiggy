# Demo Walkthrough Script (2:30 – 3:00)

Open `http://localhost:5173/?demo=1` in a 390px mobile viewport (or desktop side-by-side) with the **Demo controls** bar visible at the top.

---

### 0:00 – 0:25 | Problem & Comparison Table (Screen 0)
- **On screen:** Intro screen (`Dineout Squad Concierge`).
- **Show:**
  1. Scroll briefly past the **Messy group chat** vs **With Squad Concierge** cards.
  2. Highlight the **3-column comparison table** (*WhatsApp poll | Single-user AI chat | Squad Concierge*).
- **Say:**
  > "Planning dinner for 8 friends breaks in group chats—not because we can't find restaurants, but because nobody tracks everyone's budget, diet, and schedule together. General AI assistants with Swiggy MCP work great for one person, whereas Squad Concierge owns the multi-person coordination state."
- **Action:** Click **Start a squad** (or **Resume seeded squad: Friday Dinner (8 friends)** if jumping mid-flow).

---

### 0:25 – 0:50 | Create Squad & Zero-Login Guest Join (Screens 1 & 2)
- **Action:** Create a squad (or open the seeded squad `"Friday Dinner, 8 friends"` showing `"5 of 8 responded"`).
- **Show:** Copy invite link → Click **Open guest form**.
- **Action in Guest Form:**
  1. Type name `"Priya"`.
  2. Paste `"something chill, under 800 each, near campus, love asian"` → click **Turn into chips** to show editable constraints.
  3. Click **Submit my preferences (no login)** → click **Back to squad lobby & shortlist**.
- **Say:**
  > "Guests never create an account or log in. One link, 30 seconds, natural language turned into editable chips."

---

### 0:50 – 1:15 | Partial Responses & AI Group-Fit Shortlist (Screens 3, 4 & 5)
- **Action:** In Demo controls, click **Skip ahead timer** (if counting down) → click **Shortlist now**.
- **Show:**
  1. Amber partial-response warning (`"members haven't shared dietary needs · assumed flexible"`).
  2. **Group Summary** showing **WHO sets each limit** (e.g., `"Budget ceiling ₹700/person, set by Riya"`).
  3. Shortlist cards with **"Simulated data"** badge, **per-person (estimate)**, dietary verification badge (`confirmed` vs `unverified`), score breakdown, and grounded **"Why this fits your squad"**.
- **Action:** Click **Vote on shortlist**.

---

### 1:15 – 1:35 | Live Voting, Objections & Lock Choice (Screen 6)
- **Show:** Repeated non-responder dietary warning at top.
- **Action:** Click **Auto-cast votes** in Demo controls → watch live vote bars, **Leading choice** badge, and **Objections** (`Too expensive`, `Dietary issue`, `Too far`) populate instantly.
- **Action:** Click **Lock choice & check slots**.

---

### 1:35 – 1:55 | MCP Activity Drawer & Full-Party Slot Check (Screen 7)
- **Action:** Click **MCP** button in the top right to open the **Swiggy MCP activity** drawer.
- **Show:** `search_restaurants_dineout`, `get_restaurant_details`, and `get_available_slots` with summarised args, latency (`ms`), and **Simulated** badge. Close drawer.
- **Show:** Slots in **IST** for the full party of 8, including the **"Quieter time · our rule, not Swiggy data"** tag (if Mon–Thu before 19:00) and the **Paid prebook** guard if clicked.
- **Action:** Select a free **7:30 PM IST** or **8:00 PM IST** slot.

---

### 1:55 – 2:15 | "#1 Loses Its Slot" → Graceful Slot Fallback (Screen 8)
- **Action:** Before confirming, click **Make #1 lose its slot** in the Demo controls bar.
- **Action:** Click **Log in with Swiggy** (ONLY appears here at Confirm!) → complete the simulated OTP modal → click **Confirm booking**.
- **Show:** Pre-booking `get_available_slots` recheck detects the slot is gone → triggers **Squad notified** banner + parallel fallback panel:
  - **(A)** #1 venue's nearby slots (±30 min)
  - **(B)** #2 voted venue's verified slots
- **Action:** Pick a fallback slot (never auto-booked!).

---

### 2:15 – 2:35 | Final Confirmation & Simulated Merchant Card (Screen 8)
- **Action:** Click **Confirm booking** for the selected fallback slot.
- **Show:**
  1. Confirmed Booking ID + verified status from `get_booking_status`.
  2. **Share with squad** card.
  3. **What the restaurant sees** card (`"Simulated merchant view, illustrative, not an existing Swiggy feature"`).

---

### 2:35 – 2:55 | Validation & Impact Model (Phase 3)
- **Action:** Open **Test results** in top nav (show `n = X squads`, demo session excluded, CSV export) → open **Impact model** (show `"Illustrative projection, not a Swiggy metric"`, blank survey inputs showing `"Enter your survey estimate"`, and separate Direct Cost Saved vs Incremental Revenue columns).
- **Close on pitch line:**
  > "Dineout Squad Concierge turns a messy group-chat decision into one coordinated restaurant choice and a bookable plan."
