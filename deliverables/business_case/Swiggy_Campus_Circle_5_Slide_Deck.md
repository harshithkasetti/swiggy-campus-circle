# Swiggy Campus Circle — 5-Slide Business Case
**Competition:** Swiggy Food for Thought 2.0 (2026–27)  
**Tagline:** *Eat together. Spend smarter. Order better.*

---

## SLIDE 1 — CAMPUS INSIGHT
**Headline:** College students want to order together, but existing apps are built for solo carts.

- **The Student Problem (Hypotheses to Validate via Primary Research):**
  - Coordinating cravings across 3–6 hostel friends on WhatsApp creates friction and order drop-offs.
  - Individual budgets vary (e.g., ₹80 vs ₹180), making restaurant selection slow.
  - Solo delivery & platform fees feel steep on ₹90–₹140 student meals.
- **Existing Behaviour:** Passing one phone around, messy group chats, or abandoning delivery for local stalls.
- **Primary Research Evidence (Insert Verified Campus Data):**
  - *Survey Sample (n = `[INSERT N]`):* `[Insert %]` order in groups weekly; `[Insert %]` cite fee sensitivity & coordination as top friction.
  - *Key Qualitative Insight:* `[Insert 1 powerful student quote from campus interviews]`

---

## SLIDE 2 — PROPOSED SOLUTION: SWIGGY CAMPUS CIRCLE
**Headline:** A budget-first, room-based group ordering layer inside Swiggy's core ecosystem.

- **Value Proposition:** One shareable room code turns fragmented solo orders into a transparent, budget-aware group order.
- **Core Capabilities:**
  1. **Budget-First Discovery:** Filter by Under ₹50 / ₹100 / ₹150 / ₹200 with upfront estimated fees.
  2. **Group Order Rooms:** Shareable room code (`CC-XXXX`), join timer, and optional group budget cap.
  3. **Individual Budget Bars:** Each friend adds their own items while tracking personal spend vs limit.
  4. **AI Food Assistant:** Catalog-grounded meal & group combo recommendations (via Swiggy MCP).
- **Why It's Different:** Not a generic bill-splitter after checkout—coordination and budget control happen *before* ordering.

---

## SLIDE 3 — USER JOURNEY
**Headline:** From craving to shared cart in under 60 seconds.

1. **Campus Onboarding (30s):** Student selects campus hub, dietary preference, and personal meal budget.
2. **Budget-First Discovery:** Browses nearby campus restaurants filtered by budget & delivery time.
3. **Create Group Room:** Picks a restaurant, sets a 20-min join deadline & optional group cap, gets room code.
4. **Invite Friends:** Shares room code on hostel WhatsApp group; friends join on their own phones.
5. **Individual Selection:** Each student adds dishes with a live personal budget progress bar.
6. **Smart Group Cart & Demo Checkout:** Transparent item-by-item split + shared fee breakdown before checkout.

---

## SLIDE 4 — BUSINESS IMPACT & MODEL
**Headline:** Higher AOV and campus retention for Swiggy; larger consolidated tickets for restaurants.

- **Value Created:**
  - **Students:** Lower per-person fee burden, zero WhatsApp math, budget confidence.
  - **Swiggy:** Potential lift in AOV (3–5x solo meal), higher order frequency per campus, stronger habit retention.
  - **Restaurant Partners:** Larger consolidated group tickets and predictable campus demand spikes.
  - **Delivery Operations:** Potential order consolidation benefits (to be validated with Swiggy fulfilment ops during pilot).
- **Illustrative Projections (Base Scenario — 15 Campuses, 12% Monthly Adoption):**
  - **Monthly Active Students:** ~9,000 | **Monthly Group Orders:** ~22,500
  - **Projected Monthly GOV (at ₹420 AOV):** ~₹94.5 Lakhs
  - **Projected Monthly Contribution (Pre-Fixed Cost):** ~₹6.3 Lakhs *(Editable assumptions; not actual Swiggy data)*

---

## SLIDE 5 — EXECUTION PLAN
**Headline:** 12-week, low-risk campus pilot powered by Swiggy MCP.

- **Phase 1 (Weeks 1–4) — Tech & MCP Wiring:** Connect Group Room service to Swiggy Food MCP (`search_restaurants`, `get_restaurant_menu` via OAuth 2.1 PKCE); instrument analytics.
- **Phase 2 (Weeks 5–8) — 5-Campus Controlled Pilot:** Launch in high-density hostel zones (e.g., Bengaluru, Delhi, Chennai) with student ambassadors.
- **Phase 3 (Weeks 9–12) — Measure & Scale:** Evaluate pilot KPIs before expanding to 35+ campuses.
- **Pilot KPIs:** Group room completion rate, AOV lift vs campus baseline, repeat group orders/month, fee-split satisfaction.
- **Key Risks & Mitigations:**
  - *Friend drop-off before deadline* → Countdown timer + host lock control.
  - *Fulfilment strain on peak hostel hours* → Cap group size & validate batching with ops team.
