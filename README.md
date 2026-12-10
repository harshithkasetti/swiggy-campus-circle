# Swiggy Campus Circle

> **"Eat together. Spend smarter. Order better."**  
> **Submission for Swiggy Food for Thought 2.0 (2026–27)**

**Swiggy Campus Circle** is a budget-first group food discovery and ordering extension for Swiggy's core ecosystem, built for Indian college students living in hostels, PGs, and campus housing.

---

## 1. The Problem
College students frequently want to order food together—during late-night study sessions, hostel dinners, or club meetings—but current food-delivery flows are designed for solo carts:
1. **Coordination Tax:** Collecting items over WhatsApp or passing one phone around delays checkout and causes drop-offs.
2. **Budget Mismatch:** Friends have different meal budgets (e.g., ₹80 vs ₹180), making single-restaurant selection slow.
3. **Fee Sticker Shock:** Solo delivery and platform fees feel steep on ₹90–₹140 student meals.
4. **Post-Order Split Friction:** One student pays upfront and chases friends on UPI afterward.

---

## 2. The Solution: Swiggy Campus Circle
Instead of splitting bills *after* checkout, **Campus Circle** brings coordination and budget control *before* ordering:

| Capability | What It Does for Students |
| :--- | :--- |
| **30-Second Campus Onboarding** | Captures college, hostel/campus zone, dietary preference, and personal meal budget—plus 1-click **Demo Mode** for judges. |
| **Budget-First Food Discovery** | Filters campus meals by **Under ₹50 / ₹100 / ₹150 / ₹200 / Custom**, Veg-only, rating, and delivery time, showing upfront estimated fees. |
| **Group Order Rooms (`CC-XXXX`)** | Host picks a restaurant, sets a join deadline and optional group budget cap, and shares a room code. |
| **Personal Budget Progress Bars** | Each friend adds their own items and sees live spend vs. personal budget (`Selected ₹129 • Remaining ₹21`). |
| **Smart Group Cart** | Shows every member's items, individual subtotals, split delivery/platform fees, and enforces the configured group budget cap. |
| **Catalog-Grounded AI Assistant** | Answers queries like *"Suggest food for 5 friends with a total budget of ₹600"* using the restaurant/menu catalog as its source of truth. |
| **Simulated Checkout & Confirmation** | Generates a demo confirmation (`DEMO-SWG-XXXXXX`) with transparent per-person shares. |
| **Proposed Student Rewards** | Illustrative Campus Circle points & hostel challenges (clearly labeled as proposed concepts, not existing Swiggy benefits). |

---

## 3. End-to-End User Journey
```text
Campus Onboarding (30s)
   └─▶ Home Dashboard (Active Rooms + Affordable Meals)
         └─▶ Budget-First Discovery (Under ₹50/₹100/₹150 + Upfront Fees)
               └─▶ Create or Join Group Room (e.g., CC-HOST)
                     └─▶ Individual Selection + Personal Budget Bar
                           └─▶ Smart Group Cart (Split Fees + Cap Guard)
                                 └─▶ Simulated Demo Checkout (DEMO-SWG-XXXXXX)
```

---

## 4. Swiggy Ecosystem & MCP Integration
Swiggy exposes its commerce infrastructure via the **Swiggy Builders Club MCP Platform** (`https://mcp.swiggy.com/food`) using **JSON-RPC 2.0 over Streamable HTTP** and **OAuth 2.1 PKCE** authentication.

- **Clean Adapter Isolation:** [`backend/services/mcp_adapter.py`](backend/services/mcp_adapter.py) (`SwiggyMCPAdapter`) targets documented tools (`search_restaurants`, `get_restaurant_menu`).
- **Honest Demo Fallback:** When `SWIGGY_MCP_TOKEN` is not configured, the adapter serves curated campus demo data and tags every response with `data_source: "demo_fallback"`.
- **No Fake Live Claims:** The UI explicitly displays `Demo Data` vs `MCP Live`, never exposes secrets in the frontend, and clearly labels simulated checkouts.

See [`docs/MCP_INTEGRATION.md`](docs/MCP_INTEGRATION.md) for wiring a live OAuth token.

---

## 5. Business Impact & Projections
Campus Circle creates value across Swiggy's four-sided marketplace:
- **Students:** Lower per-person fee burden, zero WhatsApp math, upfront budget confidence.
- **Swiggy:** Higher Average Order Value (3–5x solo meal), increased orders per campus, and viral room-invite retention.
- **Restaurant Partners:** Larger consolidated group tickets and predictable campus demand.
- **Delivery Operations:** Potential order consolidation benefits *(to be empirically validated with Swiggy's fulfilment model during a controlled pilot)*.

### Interactive Business Impact Calculator (In-App)
The **Rewards & Impact** tab includes an editable calculator with **Conservative / Base / Optimistic** presets:
- **Base Scenario (15 Campuses, 12% Monthly Adoption, ₹420 Group AOV):**
  - ~9,000 Monthly Active Students | ~22,500 Monthly Group Orders | ~₹94.5 Lakhs Projected Monthly GOV
  - *All outputs are illustrative projections, not actual Swiggy financial data.*

---

## 6. Deliverables Included in This Repository
- **5-Slide Business Pitch Deck:** [`deliverables/business_case/Swiggy_Campus_Circle_5_Slide_Deck.pptx`](deliverables/business_case/Swiggy_Campus_Circle_5_Slide_Deck.pptx) (and [Markdown version](deliverables/business_case/Swiggy_Campus_Circle_5_Slide_Deck.md))
- **Business Case Assumptions:** [`deliverables/business_case/business_case_assumptions.md`](deliverables/business_case/business_case_assumptions.md)
- **2.5-Min Video Walkthrough Script:** [`deliverables/demo_script/video_walkthrough_script.md`](deliverables/demo_script/video_walkthrough_script.md)
- **Campus Primary Research Kit (Zero Fabricated Data):** [`research/`](research/) — Survey questions, 1:1 interview guide, observation checklist, CSV analysis template, and editable findings template.
- **API & MCP Docs:** [`docs/API.md`](docs/API.md) and [`docs/MCP_INTEGRATION.md`](docs/MCP_INTEGRATION.md)

---

## 7. Tech Stack
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS v4, Lucide Icons
- **Backend:** Python FastAPI, Uvicorn, Pydantic v2, JSON file persistence (`backend/data/store.json`)
- **AI & MCP:** Catalog-grounded deterministic recommendation engine + `SwiggyMCPAdapter`

---

## 8. Quick Start (Run Locally)

### 1. Clone & Configure
```bash
git clone <YOUR_GITHUB_REPO_URL>
cd swiggy-campus-circle
cp .env.example .env
```

### 2. Start Backend (FastAPI)
```bash
cd backend
python -m pip install -r requirements.txt
python main.py
```
Backend runs at `http://127.0.0.1:8000`.

### 3. Start Frontend (React + Vite)
In a second terminal from the project root:
```bash
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

### Judge Quick-Test Tips
- Click **"Explore Instantly in Demo Mode"** on the landing page to skip onboarding.
- Open **Group Order** and join pre-seeded room **`CC-HOST`** (*Hostel Block 4 Dinner*) or create a new room with simulated friends enabled.
- Open **AI Assistant** and click any sample prompt to test budget-aware group recommendations.
