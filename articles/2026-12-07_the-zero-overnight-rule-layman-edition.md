# The Zero-Overnight Rule: Why Nigeria Just Told Fintechs to Stop Acting Like Currency Vaults

*Positioning Strategically for Macro Trends Affecting Fintech Products (Plain-English Edition)*

---

If you run a business that sends or receives dollars in Nigeria, or if you build cross-border payment apps, the Central Bank of Nigeria (CBN) just changed the rules of the game.

On **December 2, 2026**, the CBN rolled out two major updates at once:
1. A new **three-tier rulebook for foreign exchange (FX) dealers**, requiring non-bank FX companies to hold **₦10 billion to ₦20 billion** in share capital and banning them from keeping foreign currency overnight.
2. A new circular (`TED/FEM/FPC/PUB/001/007`) that formalizes **B2B remittance aggregators** with annual fees of **₦10 million to ₦20 million** and strict reporting rules.

To make things even tighter, all existing non-bank cross-border approvals expire on **February 28, 2027**. That gives fintechs less than 90 days to adapt.

You do not need a finance degree to understand what just happened. Think of cross-border payments like shipping goods: **there are couriers who move packages, and there are warehouses that store them overnight.**

Until now, many cross-border fintechs tried to be both. With the December 2 rules, the CBN just drew a bright red line: **fintechs can be the fast couriers, but only licensed banks are allowed to be the overnight currency warehouses.**

---

## 1. What Changed on December 2? (In Plain English)

For years, non-bank payment companies operated in a gray area. They helped Nigerian businesses pay suppliers abroad, held dollars or African currencies in their accounts between transactions, and used regional networks like **PAPSS** (the Pan-African Payment and Settlement System) to move money across Africa.

Now, the CBN has sorted every player into three strict buckets:

| Bucket | Who Is In It? | Cash Capital Required | Can They Hold FX Overnight? | Deadline |
| :--- | :--- | :--- | :--- | :--- |
| **Category 1** | **Licensed Banks** (Commercial & Merchant Banks) | ₦50B (Merchant) to ₦200B–₦500B (Commercial) | **Yes** (within CBN limits) | Ongoing banking license |
| **Category 2** | **Large Non-Bank FX Dealers** | **₦20 Billion** | **No (Must be zero at close of day)** | Old approvals expire **Feb 28, 2027** |
| **Category 3** | **Smaller Non-Bank FX Dealers** | **₦10 Billion** | **No (Must be zero at close of day)** | Old approvals expire **Feb 28, 2027** |

Three simple takeaways from this table:
- **No Overnight Dollars for Non-Banks:** By the end of every business day, Category 2 and Category 3 companies must clear out their foreign currency balances. They cannot "sleep" with dollars on their own books.
- **PAPSS Is Now Inside the Fence:** Even payments moving across Africa through PAPSS now fall directly under these same capital and zero-overnight rules.
- **Stricter Remittance Middlemen:** Under Circular `TED/FEM/FPC/PUB/001/007`, companies that bundle inward business transfers from foreign money-transfer firms must pay **₦10 million/year** (while the main settling IMTOs pay **₦20 million/year**), report all inflows through one main IMTO, and get **CBN approval before adding any new foreign partner**.

**Figure 1** shows how money now has to flow between offshore partners, non-bank fintechs, and licensed Category 1 banks:

```mermaid
flowchart TD
    subgraph OFF["Outside Nigeria"]
        FMTO["Foreign Payment Partners<br/>(Must Be CBN-Approved First)"]
        PAPSS_NET["PAPSS Network<br/>(African Cross-Border Payments)"]
    end

    subgraph CAT1["Category 1: Licensed Banks (The Overnight Vaults)"]
        MB["Merchant Banks<br/>16% CBN Reserve Rule | ₦50B Capital<br/>Can Hold FX Overnight"]
        DMB["Commercial Banks<br/>45% CBN Reserve Rule<br/>Can Hold FX Overnight"]
    end

    subgraph NONBANK["Non-Bank Fintechs & Aggregators (Daytime Couriers Only)"]
        CAT2["Category 2 FX Dealer<br/>₦20B Capital | Zero Overnight FX"]
        CAT3["Category 3 FX Dealer<br/>₦10B Capital | Zero Overnight FX"]
        PIMTO["Main Remittance Operator (Principal IMTO)<br/>₦20M/yr Fee | Single Reporting Point"]
        AGG["Remittance Aggregators<br/>₦10M/yr Fee"]
    end

    FMTO -->|"Approved Partner"| AGG
    AGG -->|"Bundles Inflows"| PIMTO
    PIMTO -->|"Reports & Settles"| CAT1

    PAPSS_NET -->|"Direct Bank Clearing"| CAT1
    PAPSS_NET -->|"Daytime Routing Only"| CAT2
    PAPSS_NET -->|"Daytime Routing Only"| CAT3

    CAT2 -. "Must Empty FX to Bank Before Close" .-> MB
    CAT3 -. "Must Empty FX to Bank Before Close" .-> DMB
```
*Figure 1: How the CBN Separated Daytime Fintech Couriers from Overnight Bank Vaults | editable draw.io file: [`diagrams/ys16_fig1_three_tier_fx_topology.drawio`](./diagrams/ys16_fig1_three_tier_fx_topology.drawio)*

---

## 2. Why This Breaks the Old Fintech Business Model (Simple Math)

Imagine an investor gives you **₦20 billion** to open a Category 2 non-bank FX company.

Right now in Nigeria, a completely safe 1-year government Treasury Bill pays **16.99%** (about **20.45%** in true annual return), and the CBN's benchmark interest rate is **23%**. So your investors will want at least a **25% annual profit** (₦5 billion per year) for taking business risk.

Here is the problem:
- Previously, FX fintechs made strong profits because they could hold dollars overnight, match buyers and sellers across 2 or 3 days, and keep the spread.
- Now, they are **not allowed to hold dollars overnight**. They can only earn a tiny daytime brokerage fee (say, **0.30%** net after bank costs and expenses).
- To make **₦5 billion** in profit at a 0.30% fee, that company must process **₦1.67 trillion** (over $1 billion) in **same-day matched trades every single year**.

Very few startups can move ₦1.67 trillion in same-day trades. Meanwhile, a licensed **Merchant Bank** (Category 1) only needs ₦50 billion in capital, gets a much friendlier **16% CBN cash reserve rule** (compared to 45% for regular retail commercial banks), and **is legally allowed to hold foreign currency overnight**, lend money, and issue official capital importation certificates (eCCIs).

In short: **raising ₦10B to ₦20B just to run a daytime-only FX desk does not make sense for most fintechs.**

---

## 3. How Smart Fintechs Survive Before February 28, 2027

If you are building a cross-border fintech, you have a much smarter option than raising ₦20 billion: **stop trying to hold the money on your own balance sheet, and become the software layer on top of a Category 1 bank.**

Here is what that setup looks like in practice:
1. **Use Bank-Owned Ring-Fenced Accounts (FBO Accounts):** Client funds sit inside special accounts at a licensed Category 1 bank (ideally a 16% reserve Merchant Bank). Because the bank holds the money, the bank legally handles overnight FX storage.
2. **Automate the Daily Cutoff (The 3:45 PM Sweep):** Build software that automatically clears any leftover foreign currency into your partner bank before the market closes every afternoon, so your own balance sheet hits zero every single day without human error.
3. **Lock Down Your Partner List:** Under Circular `TED/FEM/FPC/PUB/001/007`, build a strict digital checklist so your system automatically blocks transfers from any foreign partner that has not yet received CBN sign-off.

**Figure 2** shows how this automated daytime workflow operates from morning order to end-of-day bank sweep:

```mermaid
flowchart LR
    A["1. Customer Order<br/>(Send Naira / Pay Abroad)"] --> B["2. Automated Check<br/>Approved Foreign Partner?<br/>Customer Verified?"]
    B --> C["3. Daytime Matching<br/>Match Buyers & Sellers<br/>(8:00 AM – 3:30 PM)"]
    C --> D{"4. 3:45 PM Cutoff<br/>Any FX Left Over?"}
    D -->|"Yes"| E["5a. Auto-Sweep to Bank<br/>Send Leftover FX to<br/>Category 1 Partner Bank"]
    D -->|"No (Zero Left)"| F["5b. Daily Proof Log<br/>Save Zero-Balance Record"]
    E --> F
    F --> G["6. One-Point CBN Report<br/>Sent via Main IMTO / Bank"]
```
*Figure 2: The Daytime Flat-Book Workflow (How Fintechs Stay Compliant Automatically) | editable draw.io file: [`diagrams/ys16_fig2_intraday_flat_book_sweep.drawio`](./diagrams/ys16_fig2_intraday_flat_book_sweep.drawio)*

---

## 4. What This Means for Everyone

- **If you are a Fintech Founder:** Do not rush to raise ₦10B–₦20B in expensive equity unless you already move trillions of Naira in same-day FX. Partner with a Category 1 Merchant Bank for overnight custody and focus on winning customers through better software, invoicing, and speed.
- **If you run a Business that Imports or Exports:** Ask your payment provider one direct question this week: *"Which licensed Category 1 bank holds our funds, and are you ready for the February 28, 2027 CBN deadline?"* You do not want your supplier payments frozen in March 2027.
- **If you run a Merchant Bank:** The CBN just sent hundreds of fintechs to your doorstep. The first Merchant Banks to offer clean APIs and automated end-of-day FX sweeps will capture Nigeria's next wave of cross-border B2B volume.

---

## Simple Glossary

| Term | Plain-English Meaning |
| :--- | :--- |
| **Category 1 Bank** | A full CBN-licensed commercial or merchant bank allowed to hold foreign currency overnight. |
| **Zero Overnight FX** | A rule requiring non-bank FX companies to clear out all foreign currency from their own books before the market closes each day. |
| **CRR (Cash Reserve Rule)** | The slice of customer deposits a bank must lock away at the CBN earning zero interest (45% for regular commercial banks vs. only 16% for Merchant Banks). |
| **FBO Account** | A "For Benefit Of" bank account that keeps customer money legally separate from a fintech's own company cash. |
| **PAPSS** | A pan-African payment system that lets African businesses pay each other in local currencies without routing through US banks. |
| **Principal IMTO** | A main licensed international money transfer company responsible for settling and reporting inflows to the CBN. |
