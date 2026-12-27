# The Zero-Overnight Rule: How the CBN Ended Balance-Sheet FX Fintech

*Positioning Strategically for Macro Trends Affecting Fintech Products*

---

Earlier in *The Yield Stack*, I wrote about the split between wholesale bank custody and B2B fintech rails: first looking at why large projects and institutional clearing still depend on licensed **Merchant Banks** ([*The Investment Banking Infrastructure Blind Spot*](https://www.linkedin.com/pulse/investment-banking-infrastructure-blind-spot-why-project-olatunji-hlgle)), and then mapping how cross-border fintechs sequence their licenses and sponsor banks ([*Strategic Implementation Roadmap for Fintechs in Cross-Border Trade*](https://www.linkedin.com/pulse/strategic-implementation-roadmap-fintechs-trade-joshua-olatunji-mmame)).

On December 2, 2026, the Central Bank of Nigeria (CBN) settled that debate for good.

First came November's **₦15 billion** capital requirement for stablecoin operators. Then on December 2, the CBN rolled out a **three-tier FX dealer framework** alongside Circular `TED/FEM/FPC/PUB/001/007` for B2B remittance aggregators. Non-bank FX dealers now need **₦10 billion to ₦20 billion** in minimum share capital, and they are banned from holding any foreign currency overnight. Legacy non-bank cross-border approvals expire on **February 28, 2027**. That leaves operators 83 days from today to rewire how they settle money.

A lot of people are treating this as a fundraising problem. It isn't. If you look at the balance-sheet rules, the CBN just broke payment routing apart from currency warehousing.

Fintechs can still own the customer interface, aggregate B2B orders, and run compliance checks. They just can't hold an open FX book overnight anymore, park cross-border float on their own balance sheet, or run Pan-African Payment and Settlement System (PAPSS) corridors outside bank-grade capital rules.

---

## 1. Two Directives Dropped on the Same Day

You have to read both December 2 rules together, because one closes the wholesale FX dealing side and the other closes the inward B2B remittance side.

### The Three-Tier FX Dealer Framework (Effective December 2, 2026)

Instead of patchwork approvals for non-bank FX players, the CBN split the market into three strict categories:

| Tier | Entity Class | Minimum Share Capital | Overnight FX Position | PAPSS & Cross-Border Scope | Transition / Sunset Rule |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Category 1** | **Authorized Dealer Banks** (Commercial & Merchant Banks) | CBN Bank Recapitalization Floors (e.g., ₦50B Merchant; ₦200B–₦500B DMB) | **Permitted** (within CBN Net Open Position limits) | Full wholesale FX custody, trade settlement, eCCI issuance, and PAPSS clearing | Continuous banking license |
| **Category 2** | **Non-Bank FX Dealers (Upper Tier)** | **₦20 Billion** | **Strictly Prohibited (Zero Overnight)** | Intraday FX dealing and PAPSS-routed flows under CBN tiering | Existing approvals expire **Feb 28, 2027** |
| **Category 3** | **Non-Bank FX Dealers (Base Tier)** | **₦10 Billion** | **Strictly Prohibited (Zero Overnight)** | Restricted intraday FX dealing and PAPSS-routed flows under CBN tiering | Existing approvals expire **Feb 28, 2027** |

The headline number is the ₦10B to ₦20B equity floor, yet the real bite is the **zero-overnight rule**. Both Category 2 and Category 3 dealers have to close out every dollar, euro, pound, or African currency position before the market shuts each afternoon. You cannot sleep with FX on a non-bank balance sheet.

Just as big: transactions routed through Afreximbank's **PAPSS** are now explicitly covered by this tiering. For the past two years, several B2B startups treated PAPSS as a lighter regional rail. That loophole is gone. And with existing non-bank cross-border approvals lapsing on **February 28, 2027**, any desk that hasn't either raised the equity or moved onto a Category 1 bank's custody rails risks a hard stop in Q1.

### Circular `TED/FEM/FPC/PUB/001/007` (B2B Remittance Aggregators)

The same day, the CBN formalized how **Remittance Aggregators** and **Sub-Agents** route inward B2B flows from foreign Money Transfer Operators (MTOs) through **Principal International Money Transfer Operators (Principal IMTOs)**.

Principal IMTOs now pay a **₦20 million** annual renewal fee, while Remittance Aggregators and Sub-Agents pay **₦10 million** a year. More importantly, the settling Principal IMTO is now the single reporting point to the CBN for all aggregated inflows, so multi-hop reporting gaps disappear. And if an aggregator wants to connect a new offshore MTO partner, a commercial API contract is no longer enough; you need prior CBN sign-off before going live.

**Figure 1** shows how the post-December 2 hierarchy actually connects on the ground:

```mermaid
flowchart TD
    subgraph OFF["Offshore Counterparties & Corridors"]
        FMTO["Foreign MTOs & B2B Senders<br/>(Prior CBN Approval Required)"]
        PAPSS_NET["Afreximbank PAPSS<br/>Pan-African Local-Currency Clearing"]
    end

    subgraph CAT1["Category 1: Authorized Dealer Banks (Balance-Sheet Custodians)"]
        MB["Merchant Banks<br/>16% CRR | ₦50B Capital<br/>Overnight FX Permitted"]
        DMB["Commercial Banks (DMBs)<br/>45% CRR | ₦200B–₦500B Capital<br/>Overnight FX Permitted"]
    end

    subgraph NONBANK["Non-Bank Tiered Dealers & Aggregators (Flat Intraday Books Only)"]
        CAT2["Category 2 FX Dealer<br/>₦20B Capital | Zero Overnight FX"]
        CAT3["Category 3 FX Dealer<br/>₦10B Capital | Zero Overnight FX"]
        PIMTO["Principal IMTO<br/>₦20M Annual Renewal<br/>Single-Point CBN Reporting"]
        AGG["Remittance Aggregators & Sub-Agents<br/>₦10M Annual Renewal"]
    end

    FMTO -->|"Approved Corridor"| AGG
    AGG -->|"Aggregated B2B Inflows"| PIMTO
    PIMTO -->|"Single-Point Settlement & Reporting"| CAT1

    PAPSS_NET -->|"Explicitly Governed Under 3-Tier Regime"| CAT1
    PAPSS_NET -->|"Intraday Routing Only"| CAT2
    PAPSS_NET -->|"Intraday Routing Only"| CAT3

    CAT2 -. "Mandatory EOD Sweep (Zero Overnight)" .-> MB
    CAT3 -. "Mandatory EOD Sweep (Zero Overnight)" .-> DMB
```
*Figure 1: Post-December 2 CBN Three-Tier FX Dealer & B2B Remittance Aggregator Topology | editable draw.io file: [`diagrams/ys16_fig1_three_tier_fx_topology.drawio`](./diagrams/ys16_fig1_three_tier_fx_topology.drawio)*

---

## 2. Why Zero-Overnight Breaks the Equity Math

Raising **₦10 billion** or **₦20 billion** sounds doable if you only look at headline VC rounds. Once you pair that capital lockup with a zero-overnight FX ban, the return on equity falls apart.

Look at what risk-free Naira pays right now after the November 23–24 MPC hold:
- **CBN Monetary Policy Rate (MPR):** **23.00%**
- **Standing Deposit Facility (SDF) Floor:** **20.00%**
- **364-Day Nigerian Treasury Bill Stop Rate (Dec 2, 2026):** **16.99%** (~20.45% true annual yield)

If backers put **₦20 billion** into a Category 2 FX dealer, they won't settle for T-bill returns. They will want **25% to 35% ROE**, which means **₦5 billion to ₦7 billion** in annual net profit.

Before December 2, cross-border fintechs made real money in three ways: a 25–75 bps intraday conversion spread, overnight float netting (holding USD or GHS or KES across T+1 to T+3 windows so they could match buyers and sellers internally instead of paying bank spreads twice), and yield earned on idle settlement pools.

Banning overnight FX wipes out that second engine completely. Without overnight inventory, a Category 2 or Category 3 desk is just an intraday agency broker.

Run the numbers. Say a Category 2 dealer clears a clean **30 bps (0.30%) net margin** after Category 1 liquidity spreads, compliance, and ops costs. To make **₦5.0 billion** in net profit (a bare-minimum 25% ROE), it has to clear **₦1.67 trillion** (well over $1 billion) in **same-day matched** FX volume every year, with zero overnight inventory cushion.

Now compare that to a licensed **Merchant Bank** (Category 1). Yes, the equity floor is **₦50 billion**, yet the bank runs on a **16% CRR** (commercial banks sit at 45%), legally holds overnight Net Open Positions inside CBN limits, issues electronic Certificates of Capital Importation (eCCIs), custodies corporate escrow, and earns direct interest on trade-finance credit lines.

| Structural Dimension | Category 2 Non-Bank FX Dealer | Category 1 Merchant Bank (e.g., 16% CRR) | B2B Fintech on Cat-1 Sponsor API (Asset-Light) |
| :--- | :--- | :--- | :--- |
| **Minimum Share Capital** | **₦20 Billion** | **₦50 Billion** | **₦10M–₦100M** (Operating / Aggregator Tech Co.) |
| **Overnight FX Warehousing** | **Prohibited (0% NOP)** | **Permitted (CBN NOP Limits)** | **Delegated to Cat-1 Custodian** |
| **Bidirectional Netting Across T+1** | **Broken** (Forced EOD flatten) | **Intact** (Balance-sheet inventory) | **Executed inside Cat-1 FBO Ledger** |
| **PAPSS Settlement Role** | Intraday routing node | Direct settlement & liquidity custodian | API orchestration + KYC/KYB compliance layer |
| **Primary Economic Moat** | High-volume intraday brokerage | Wholesale custody, 16% CRR carry, eCCIs, FX NOP | Vertical software lock-in (ERP, TMS, Escrow SDKs) |
| **ROE Risk Profile (Dec 2026)** | **Capital-heavy, spread-compressed** | **High balance-sheet balance** | **High capital efficiency (SaaS + bps take-rate)** |

That math is blunt. Category 2 and Category 3 licenses only make sense for huge trading houses or conglomerates that already move ₦1T+ in predictable same-day flows. For a venture-backed B2B fintech, raising ₦10B–₦20B just to run a flat daytime book is a trap.

---

## 3. Rewiring the Stack Before February 28, 2027

If you're a CTO or treasury lead staring at that **February 28, 2027** cutoff, your job over the next 83 days isn't to chase a massive equity round. It's to move overnight currency custody off your own books and enforce hard daily flat-book rules in code.

**Figure 2** lays out the intraday workflow you need under the new rules:

```mermaid
flowchart LR
    A["1. B2B Trade Order<br/>(NGN ↔ USD / PAPSS Corridor)"] --> B["2. Pre-Trade Compliance Gate<br/>Approved Foreign MTO Check<br/>KYB + Sanctions + Limits"]
    B --> C["3. Intraday Matching Engine<br/>Real-Time Bid/Ask Netting<br/>(08:00–15:30 WAT Window)"]
    C --> D{"4. EOD Cutoff Check<br/>(15:45 WAT Hard Invariant)"}
    D -->|"Residual FX > 0"| E["5a. Automated EOD Sweep<br/>Auto-Hedge / Dump to Cat-1 Bank<br/>(16% CRR Merchant / DMB Desk)"]
    D -->|"Net Position = 0"| F["5b. Flat-Book Attestation<br/>Signed Ledger Snapshot (0 FX NOP)"]
    E --> F
    F --> G["6. Single-Point CBN Reporting<br/>Principal IMTO / Cat-1 Bank Feed<br/>(Circular TED/FEM/FPC/PUB/001/007)"]
```
*Figure 2: Deterministic Intraday Flat-Book Settlement & Automated EOD Sweep Architecture | editable draw.io file: [`diagrams/ys16_fig2_intraday_flat_book_sweep.drawio`](./diagrams/ys16_fig2_intraday_flat_book_sweep.drawio)*

Four concrete engineering changes will keep your desk out of trouble once the cutoff hits.

First, stop trusting manual ops to close your FX book before 4:00 PM. Build a hard cutoff into your matching engine: at **15:30 WAT**, pause new unhedged quotes; at **15:45 WAT**, fire an automated RFQ or sweep to your Category 1 bank desk (ideally a 16% CRR Merchant Bank) to clear every leftover dollar down to `0.00`. Log a signed end-of-day balance snapshot automatically so you always have audit proof.

Second, get client float out of company-owned omnibus accounts and into **Category 1 "For Benefit Of" (FBO) virtual accounts**. Once the cash sits in a ring-fenced FBO account at an Authorized Dealer Bank, the bank carries the overnight FX custody legally while your software still runs the customer ledger and payouts.

Third, lock down foreign MTO onboarding in code. Under Circular `TED/FEM/FPC/PUB/001/007`, every new offshore MTO needs prior CBN approval. Maintain a strict whitelist table tied to CBN approval IDs so any webhook or transfer from an unapproved partner fails closed before it ever touches your Principal IMTO's single-point report.

Fourth, treat PAPSS as a Category 1 bank integration rather than a standalone wallet pool. Route your B2B API, KYB, and invoicing on top of a participating Category 1 bank instead of trying to hold bilateral African local-currency pools on a non-bank balance sheet.

---

## 4. Who Actually Won on December 2

Put the last six weeks of CBN moves side by side and the pattern is obvious:
- **November 2026:** ₦15 billion capital wall for stablecoin operators, raising the floor on synthetic-dollar rails.
- **November 23–24, 2026:** MPR held at **23.00%**, keeping **Merchant Bank CRR at 16.0%** while commercial banks stay pinned at **45.0%**.
- **December 2, 2026:** **₦10B–₦20B** capital floors and **zero overnight FX** for non-bank dealers, **PAPSS** folded into the tiering, and **₦10M–₦20M** annual fees with single-point Principal IMTO reporting for B2B aggregators.

Nigeria's market is splitting into two clear halves for 2027.

On one side sit **Category 1 Authorized Dealer Banks**, with **16% CRR Merchant Banks** holding the cleanest wholesale edge. They own overnight FX inventory, PAPSS wholesale liquidity, eCCI issuance, and institutional escrow. On the other side sit **asset-light B2B fintechs** that win through sticky vertical software (ERP hooks, TMS webhooks, 3-way invoice matching, KYB workflows) wired directly into Category 1 bank vaults.

The middle ground, lightly capitalized fintechs sleeping on overnight cross-border FX books, shuts down on **February 28, 2027**.

---

## Actionable Takeaways

- **Cross-Border Fintech Founders & CTOs:** Check your books against the **February 28, 2027** deadline this week. Don't burn equity raising ₦10B–₦20B unless your same-day matched volume clears ₦1T+ a year. Move float into Category 1 Merchant Bank FBO accounts, ship automated 15:45 WAT flat-book sweeps, and put a hard CBN-approval whitelist in front of every foreign MTO integration.
- **Category 1 Merchant Banks & Treasury Desks:** December 2 just sent an entire generation of cross-border fintechs and Principal IMTOs looking for an overnight custodian. Package your 16% CRR advantage into clean FBO virtual-account APIs and an automated end-of-day liquidity sweep desk.
- **Corporate CFOs & Trade Teams:** Ask your non-bank FX vendors one direct question this week: *"Which Category 1 bank holds our float, and how are you surviving the February 28, 2027 cutoff?"* Move trapped corridor balances away from undercapitalized middlemen before Q1 settlement jams start.

---

## Glossary of Terms

| Term / Acronym | Full Meaning & Context |
| :--- | :--- |
| **Authorized Dealer Bank (Category 1)** | A CBN-licensed commercial or merchant bank authorized to deal in FX, hold overnight Net Open Positions within regulatory limits, and issue eCCIs. |
| **Circular `TED/FEM/FPC/PUB/001/007`** | CBN circular issued December 2, 2026 formalizing B2B Remittance Aggregator and Sub-Agent licensing, ₦10M/₦20M annual renewal fees, single-point Principal IMTO reporting, and prior CBN approval for foreign MTO onboarding. |
| **CRR (Cash Reserve Requirement)** | Share of deposits sterilized at the CBN at zero return: **45.0%** for Deposit Money Banks (commercial banks) vs. **16.0%** for Merchant Banks. |
| **eCCI** | Electronic Certificate of Capital Importation; statutory proof of legal FX inflow issued by Authorized Dealer Banks, required for future dividend/capital repatriation. |
| **FBO Account** | "For Benefit Of" ring-fenced custodial account held at a Category 1 bank, legally separating client funds from a fintech's operating balance sheet. |
| **NOP (Net Open Position)** | The net difference between an institution's foreign-currency assets and liabilities; now legally capped at **zero overnight** for Category 2 and Category 3 non-bank FX dealers. |
| **PAPSS** | Pan-African Payment and Settlement System (backed by Afreximbank) for cross-border African local-currency clearing; explicitly brought under the CBN's three-tier FX framework on Dec 2, 2026. |
| **Principal IMTO** | CBN-licensed International Money Transfer Operator responsible for single-point inflow settlement and regulatory reporting for B2B remittance aggregators (₦20M annual renewal). |

---

## LinkedIn Distribution Pack (Ready to Post)

### Suggested LinkedIn Post Hook
> On December 2, the CBN drew a hard line across Nigerian cross-border fintech.
>
> Between November's ₦15B stablecoin capital wall and December 2's three-tier FX dealer framework (₦10B to ₦20B minimum share capital, a strict ban on overnight FX positions, and PAPSS folded directly into the tiering), balance-sheet FX fintech is over.
>
> Existing non-bank cross-border approvals expire on **February 28, 2027**.
>
> Run the ROE math and you see why this isn't just a fundraising hurdle:
> - With MPR at 23% and 364-day T-bills at 16.99% (~20.45% true yield), locking ₦20B into a Category 2 license that cannot hold overnight FX forces you to clear **₦1.67 trillion+** in same-day matched volume just to hit a 25% ROE.
> - Meanwhile, Category 1 Merchant Banks sit at a 16% CRR (vs. 45% for commercial banks) and can legally hold overnight FX positions, issue eCCIs, and clear PAPSS liquidity.
>
> In this week's edition of *The Yield Stack*, **The Zero-Overnight Rule**, I break down:
> 1. How the 3-tier FX framework and Circular `TED/FEM/FPC/PUB/001/007` (₦10M–₦20M B2B remittance aggregator tiers) lock together
> 2. Why zero-overnight breaks venture-backed FX fintech unit economics
> 3. The intraday flat-book & Category 1 FBO custody architecture CTOs need before February 28, 2027
>
> Full breakdown and architecture diagrams in the comments 👇

### 3 Thought-Provoking Discussion Questions
1. With existing non-bank cross-border approvals expiring on February 28, 2027, how many Nigerian FX fintechs will actually raise ₦10B–₦20B to run flat intraday books versus moving onto Category 1 Merchant Bank FBO rails?
2. Does bringing PAPSS explicitly under the CBN's three-tier FX dealer framework slow down AfCFTA SME adoption, or does bank-grade counterparty resilience finally unlock institutional corporate volume?
3. If Category 1 banks now hold the legal monopoly on overnight FX warehousing, why haven't more 16% CRR Merchant Banks launched developer-grade FBO and EOD liquidity-sweep APIs for B2B fintechs?
