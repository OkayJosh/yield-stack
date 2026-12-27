# The Sovereign Inversion: When Treasury Bills Out-Yield OMO Paper

*Positioning Strategically for Macro Trends Affecting Fintech Products*

---

If you are building your Q1 2027 funding plan off the Central Bank's headline rate cut alone, the numbers from the first week of December will not line up with what you have on your spreadsheet.

In an earlier edition of *The Yield Stack*, we looked at how the Central Bank of Nigeria's (CBN) **23.00% Monetary Policy Rate (MPR)** and **45.0% commercial bank Cash Reserve Requirement (CRR)** create a heavy funding drag on corporate balance sheets ([*Why Wanting to Build Like Dangote Can Bankrupt You on Commercial Bank Escrow Terms*](https://www.linkedin.com/pulse/why-wanting-like-dangote-bankrupt-you-commercial-bank-joshua-olatunji-d9r0e)). That pressure has not gone away. Actually, the short end of the Naira yield curve just got more complicated to price.

Look at what happened across two auctions separated by less than 24 hours.

On **December 1, 2026**, the CBN came into the market and mopped up **₦2.28 trillion** through an Open Market Operations (OMO) auction, clearing **168-day OMO bills at 18.14%** and **322-day OMO bills at 16.70%**. The next day, on **December 2**, the Debt Management Office (DMO) offered **₦850 billion** in Nigerian Treasury Bills (NTBs). Because domestic borrowing needs are heavy, it allotted **₦1.39 trillion (164% of its original offer)** and pushed stop rates higher across every tenor for the second auction in a row:
- **91-day NTB:** **16.29%**
- **182-day NTB:** **16.35%**
- **364-day NTB:** **16.99%** (+39 bps)

Look closely at that one-year point. **For the first time since September's rate cut, 364-day sovereign Treasury Bills (16.99%) cleared 29 basis points above 322-day CBN OMO bills (16.70%).**

At the same time, this happened right ahead of an estimated **₦12.26 trillion wave of OMO maturities** hitting Nigerian banks across December 2026.

Normally, OMO bills sit *above* Treasury bills. That makes sense because OMO is the central bank's liquidity-mopping tool, priced high enough to pull excess Naira out of bank vaults and keep foreign portfolio investors engaged. When regular government Treasury bills clear *above* OMO paper right in front of a ₦12 trillion wave of incoming maturities, it tells you something very plain about what is working on the ground: **government fiscal borrowing is now setting the pricing floor at the short end of the curve, ahead of monetary policy.**

---

## 1. Anatomy of the Inversion: Fiscal Supply vs. Monetary Transmission

You can think of the December 1 to 2 inversion from the lens of two institutions pulling on the same domestic liquidity pool for very different reasons:

| Instrument / Benchmark | Issuer / Authority | Early-Dec 2026 Rate / Level | Structural Role | Market Signal |
| :--- | :--- | :--- | :--- | :--- |
| **Monetary Policy Rate (MPR)** | CBN (Nov 23–24 MPC Hold) | **23.00%** | Policy anchor (+50/-300 bps corridor; **20.00% SDF floor**) | Disinflation anchor (Oct 2026 inflation ~14.06%; ~9% real policy rate) |
| **168-Day OMO Bill** | CBN (Dec 1 Auction; ₦2.28T total) | **18.14%** | Short-term liquidity mop-up ahead of ₦12.26T Dec maturities | CBN paying up at the 6-month point to contain excess Naira cash |
| **322-Day OMO Bill** | CBN (Dec 1 Auction) | **16.70%** | 1-year monetary sterilization benchmark | Signals CBN expects lower policy rates across 2027 |
| **91-Day / 182-Day NTB** | DMO (Dec 2 Auction; ₦1.39T allotted) | **16.29% / 16.35%** | Federal Government short-term fiscal funding | Second consecutive auction of rising stop rates |
| **364-Day NTB** | DMO (Dec 2 Auction; 164% of offer) | **16.99%** (+39 bps) | Sovereign 1-year fiscal benchmark | **Inverted +29 bps above 322-day OMO**: fiscal supply overpowering easing |

So why did the DMO have to pay **16.99%** (29 bps above the CBN's own 322-day OMO paper) to get **₦1.39 trillion** away? In essence, it comes down to three forces acting together on the ground.

First is the fact that Nigeria had issued **zero Eurobonds year-to-date through November 2026**. Because no external sovereign bond closed all year, the entire 2026 federal deficit landed on domestic NTB and FGN Bond auctions. Allotting **164% of an ₦850 billion offer** shows that the Treasury cannot afford to turn away domestic bids right now.

Second is the **₦12.26 trillion December liquidity paradox**. You would normally expect ₦12.26 trillion in maturing OMO bills to flood bank balance sheets with Naira and pull yields lower. Institutional trading desks, however, are looking at both sides of the ledger. They know the CBN will keep sweeping that cash back out, just as it did with the ₦2.28 trillion mop-up on December 1, while the DMO still has to over-allot Treasury bills to close the fiscal year. Because buyers see that supply coming, they ask for a higher rate on 364-day NTBs before they commit.

Third is the **gap in bank balance-sheet structure (45% DMB CRR vs. 16% Merchant Bank CRR)**. Commercial banks are still holding a **45.0% CRR** on deposits (and 75.0% on non-TSA public sector funds). Once the DMO puts risk-free 364-day paper on the table at **16.99%** (which works out to roughly **20.45% true annualized yield** on a discount-to-yield basis), a commercial bank ALCO desk has very little incentive to underwrite mid-market corporate credit at tight spreads.

**Figure 1** maps how domestic fiscal supply is currently overriding CBN monetary transmission and lifting the corporate funding floor:

```mermaid
flowchart TD
    subgraph POLICY["Monetary Policy Layer (CBN)"]
        MPR["MPR Held at 23.00%<br/>SDF Floor: 20.00% | Oct CPI: 14.06%"]
        OMO["Dec 1 OMO Mop-Up: ₦2.28T<br/>168d: 18.14% | 322d: 16.70%<br/>(Ahead of ₦12.26T Dec Maturities)"]
    end

    subgraph FISCAL["Fiscal Deficit Layer (DMO)"]
        ZERO["Zero 2026 Eurobonds YTD<br/>Full Deficit Absorbed Domestically"]
        NTB["Dec 2 NTB Auction: ₦1.39T Allotted<br/>(164% of ₦850B Offer)<br/>364d Stop Rate: 16.99% (+39 bps)"]
    end

    subgraph IMPACT["Market Structure & Corporate Funding Impact"]
        INV["Sovereign Yield Inversion<br/>364d NTB (16.99%) > 322d OMO (16.70%)<br/>+29 bps Fiscal Supply Premium"]
        CP["Q1 2027 Corporate CP & Credit Floor<br/>Steeper Commercial Paper Spreads<br/>Higher Working-Capital Carry for Fintechs & Corporates"]
    end

    MPR --> OMO
    ZERO --> NTB
    OMO --> INV
    NTB --> INV
    INV --> CP
```
*Figure 1: Fiscal Dominance on the Short End (How DMO Over-Allotment Inverted 364-Day NTBs Above OMO Yields) | editable draw.io file: [`diagrams/ys17_fig1_sovereign_inversion_transmission.drawio`](./diagrams/ys17_fig1_sovereign_inversion_transmission.drawio)*

---

## 2. What This Means for Q1 2027 Commercial Paper and Fintech Treasury Desks

You might reasonably ask why a 29-basis-point flip between two government bills matters if you are running a B2B fintech, a procurement company, or a manufacturing plant.

The math here is straightforward: **the 364-day NTB stop rate sets the real floor for Nigeria's Commercial Paper (CP) and working-capital market.**

When a Tier-1 corporate or a licensed lending fintech goes out to raise 180-day or 270-day Commercial Paper, pension funds and asset managers anchor their pricing to the comparable NTB true yield and add a credit spread on top:

- **364-Day NTB Stop Rate (Discount):** **16.99%**
- **Implied 364-Day NTB True Yield:** **~20.45%** (`0.1699 / (1 - 0.1699 * 364/365)`)
- **Tier-1 Blue-Chip Corporate CP Spread (+250 to +400 bps):** **~23.0% to 24.5% implied yield**
- **Mid-Market / Fintech Credit-Book CP Spread (+500 to +750 bps):** **~25.5% to 28.0%+ implied yield**

So if you went into Q1 2027 assuming that September's 350 bps MPR cut and December's ₦12.26 trillion OMO maturities would bring your Naira borrowing costs cleanly down into the mid-teens, you need to revisit that model.

Looking at how this lands on Q1 2027 balance sheets, three things stand out right away.

1. **Higher Commercial Paper Rollover Costs:** Any firm rolling maturing 2026 CPs in January or February 2027 walks straight into a market priced off ~20.45% risk-free. Buyers will widen your spread fast unless you bring a top credit rating or self-liquidating collateral to the table.
2. **Working-Capital Velocity Matters More Than Ever:** At ~26% to 30% all-in Naira cost (roughly 0.07% to 0.082% a day), slow stock and 30-day paper invoices bleed cash. That is why speed wins. As we broke down in [*The Velocity Engine*](./2026-11-27_the-velocity-engine-dangote-downstream-financing.md), cutting a 15-day trade cycle down to 10 days with programmable escrow and automated 3-way matching lifts your return on equity without adding a single extra Naira of debt.
3. **Merchant Banks Still Hold the Wholesale Cost Edge:** Commercial banks lock up **45.0%** of deposits in zero-return CRR. Merchant banks lock up **16.0%**. That gap is why merchant banks can run wholesale CP warehousing, standby underwriting, and escrow-backed credit lines at a much cleaner cost of funds.

---

## 3. The External Pressure Valve: Eurobonds and Multilateral Capital Stacks

Can Abuja ease the pressure on the domestic NTB market before Q1 2027 pricing gets locked in?

Two external developments landed during that exact same December 1 to 7 window, and together they show where the relief has to come from.

### Pressure Valve 1: Nigeria's Planned December/January Eurobond Return
On December 2 to 3, Finance Minister **Taiwo Oyedele** signaled that Nigeria could return to international debt markets as early as **December 2026 or January 2027** with **5- to 10-year Eurobonds** targeting **7.5% to 8.0% yields**, inside the National Assembly's approved **$7.7 billion** external borrowing plan.

If the Eurobond clears near **7.5% to 8.0%**, fresh dollars land in the Federal Government's funding stack and CBN reserves. That takes the heat off the DMO to keep over-allotting domestic NTB auctions at 164% of offer, giving 364-day NTB rates room to drop back below OMO in Q1 2027.

If external markets stall or ask for wider pricing, though, the DMO stays stuck in the domestic Naira market. Over-allotments keep coming, and the 364-day yield curve stays high into H1 2027 even as inflation cools (~14.06%).

### Pressure Valve 2: Multilateral Trade Guarantees & Blended Capital Stacks (AfDB's $600M+ Wave)
In the same week (December 1 to 7), the **African Development Bank (AfDB)** Group approved **over $600 million** in blended infrastructure and trade facilities across the continent:
- **$250 million:** Green Mobility Financing Facility for Africa
- **$135.6 million:** Ethiopia private-sector transformation
- **$116 million:** Angolan power-grid expansion
- **$84 million+:** Djibouti and South Sudan power links
- **$20 million Trade Finance Guarantee (Mozambique's BCI):** Structured to support **up to $120 million in SME trade flows (a 6x balance-sheet multiplier)**.

Look closely at that **$20M-to-$120M (6x) AfDB guarantee structure**. When domestic Treasury bills are clearing above OMO paper, funding capital expenditure or cross-border trade with 100% on-balance-sheet Naira debt is the most expensive path you can take. Pairing multilateral risk guarantees (AfDB, Afreximbank, IFC) with local-currency settlement rails lowers your blended cost of capital and shifts sovereign crowding-out risk off your own balance sheet.

**Figure 2** lays out the two Q1 2027 paths corporate treasurers need to plan around depending on whether that Eurobond valve opens:

```mermaid
flowchart LR
    NOW["Early Dec 2026 Baseline<br/>364d NTB: 16.99% (> 322d OMO 16.70%)<br/>₦12.26T Dec OMO Maturities"] --> VALVE{"Dec/Jan Eurobond Print<br/>($7.7B Plan | 7.5%–8.0% Target)"}

    VALVE -->|"Scenario A: Successful Print"| A1["DMO Reduces Domestic NTB Over-Allotment"]
    A1 --> A2["364d NTB Normalizes Below OMO<br/>Q1 2027 Corporate CP Curve Eases"]

    VALVE -->|"Scenario B: Delayed / Wide Pricing"| B1["DMO Continues 150%+ NTB Over-Allotment"]
    B1 --> B2["Persistent Sovereign Crowding-Out<br/>Steeper Q1 2027 CP Floor (~23%–28%+)"]

    B2 --> HEDGE["Corporate & Fintech Treasury Hedge:<br/>1. Shorten CP Tenors (90d–180d)<br/>2. Blend Multilateral Trade Guarantees (6x AfDB Model)<br/>3. Automate Idle-Float Sweeps into 20% SDF / 17% NTB"]
```
*Figure 2: Q1 2027 Corporate Funding Scenarios & External Capital Stack Relief Valve | editable draw.io file: [`diagrams/ys17_fig2_eurobond_relief_valve_scenarios.drawio`](./diagrams/ys17_fig2_eurobond_relief_valve_scenarios.drawio)*

---

## Actionable Takeaways

So when you weave these pieces together, three practical decisions stand out as you plan for Q1 2027:

- **For Corporate CFOs & Treasurers:** Stop building your Q1 2027 working-capital budget off MPR headlines alone. Watch the **364-day NTB vs. 322-day OMO spread** and the **Dec/Jan Eurobond bookbuild**. If you have to issue Commercial Paper before that Eurobond clears, keep your tenors short (**90 to 180 days**) so you are not locked into peak crowding-out yields if the curve eases in Q2 2027.
- **For Fintech Treasury & Escrow Architects:** With 364-day NTBs at **16.99% discount (~20.45% true yield)** and the CBN SDF floor at **20.00%**, **automated idle-float treasury sweeps** are now a core margin driver. Every Naira sitting idle in a 0%-yield commercial settlement account costs you roughly 20% a year in foregone return. Build programmable treasury vaults that sweep verified idle float automatically without compromising T+0 payout liquidity.
- **For Merchant Banks & Project Finance Arrangers:** Pair your **16% CRR** balance-sheet advantage with multilateral risk-sharing guarantees (like the AfDB's **6x multiplier** trade-guarantee model). That is how you structure blended funding for corporate borrowers that actually works on the ground and beats raw domestic CP spreads.

---

## Glossary of Terms

| Term / Acronym | Full Meaning & Context |
| :--- | :--- |
| **Commercial Paper (CP)** | Short-term unsecured corporate debt (typically 90 to 270 days) priced at a credit spread over comparable sovereign NTB yields. |
| **DMO (Debt Management Office)** | Federal Government agency responsible for issuing Nigerian Treasury Bills (NTBs), FGN Bonds, and sovereign Eurobonds to fund the fiscal deficit. |
| **Fiscal Crowding-Out** | Market condition where heavy government borrowing absorbs domestic banking liquidity, pushing sovereign yields higher and raising borrowing costs for private businesses. |
| **NTB (Nigerian Treasury Bill)** | Short-term Federal Government debt (91-, 182-, and 364-day tenors) issued at a discount; on Dec 2, 2026, 364-day NTBs cleared at **16.99%** (~20.45% true yield). |
| **OMO (Open Market Operations)** | Short-term bills issued by the CBN (not the DMO) purely to absorb excess banking-system liquidity; on Dec 1, 2026, 322-day OMO cleared at **16.70%**. |
| **SDF (Standing Deposit Facility)** | CBN overnight deposit window where banks park excess liquidity; currently anchored at **20.00%** (MPR 23.00% minus 300 bps). |
| **Sovereign Inversion (NTB > OMO)** | Unusual yield-curve alignment where DMO Treasury Bills clear at a higher stop rate than comparable-tenor CBN OMO bills (+29 bps on Dec 1–2, 2026). |

---

## LinkedIn Distribution Pack (Ready to Post)

### Suggested LinkedIn Post Hook
> If you built your Q1 2027 funding plan off the CBN's headline rate cut alone, the first week of December just changed your math.
>
> On December 1, the CBN mopped up ₦2.28 trillion in OMO bills, clearing 322-day paper at **16.70%**.
>
> Less than 24 hours later, the DMO allotted ₦1.39 trillion in Treasury Bills (164% of its ₦850B offer), pushing the 364-day NTB stop rate up 39 bps to **16.99%**.
>
> For the first time since September's rate cut, **364-day Treasury Bills cleared 29 basis points above 322-day OMO bills**, right ahead of **₦12.26 trillion** in December OMO maturities.
>
> When you look at what this actually means on the ground:
> - With zero Eurobonds issued year-to-date in 2026, federal fiscal borrowing is now setting the floor on the short end of the curve, ahead of monetary policy.
> - At 16.99% discount (~20.45% true yield), corporates rolling Commercial Paper in Q1 2027 face a steeper pricing floor unless Abuja's Dec/Jan Eurobond clears near 7.5% to 8.0%.
> - For fintechs holding idle settlement float, leaving Naira in a 0% commercial account now carries roughly a 20% annualized opportunity cost.
>
> In this edition of *The Yield Stack*, **The Sovereign Inversion**, I walk through the DMO vs. CBN yield math, the two Q1 2027 CP scenarios, and how multilateral guarantees (like the AfDB's 6x trade-finance facility) take the pressure off domestic balance sheets.
>
> Full breakdown and scenario map in the comments.

### 3 Thought-Provoking Discussion Questions
1. With 364-day NTBs sitting 29 bps above 322-day OMO bills despite ₦12.26 trillion in December maturities, are you locking in 270-day Commercial Paper now or staying short at 90 to 180 days to see if the Dec/Jan Eurobond clears cleanly?
2. When risk-free 364-day NTBs yield ~20.45% annualized and commercial banks carry a 45% CRR, what collateral structure (outside real estate) actually convinces a bank to lend to mid-market corporates below 28%?
3. Why aren't more Nigerian Merchant Banks and B2B trade fintechs pairing 16% CRR balance sheets with 6x multilateral trade guarantees (like AfDB's $20M BCI deal) to work around domestic sovereign crowding-out?
