# TaxTrace

Built for the AI Engineer case study. All 10 challenges are in here — some screens are polished, some are rough, all of them are clickable and wired to real (fake) data.

---

## Setup

```bash
npm install
npm run dev
```

Runs on `http://localhost:5173`. Pick a role from the start screen to get going.

Want to deploy it? `npm run build` spits out a `dist/` folder you can drag straight onto Netlify Drop.

---

## Honest breakdown — what works vs. what's mocked

**Things that actually do something:**
- The role switcher (top-right corner) — the whole interface reorganizes depending on whether you're a preparer or a client. Navigation, available actions, what you can see in message threads — all of it changes
- The dashboard queue — it's not just sorted randomly. Flagged returns bubble up first, then it falls through a priority order by status. The search and filter chips run against that same list in real time
- Progress phases — every return tracks its own stage independently, and the phase dots update accordingly
- Document viewer field linking — pick a field on the right side and the corresponding box on the W-2 gets highlighted. Works the other direction too; click a box in the document and the field list scrolls to match
- AI flag workflow — you can dismiss a finding (it fades and logs who dismissed it), mark it noted, or act on it. The badge on the tab updates as you clear things out
- The internal/external message split — internal notes have a different background, a lock tag, and the compose area warns you before you send. Client-facing threads look completely different
- Document upload flow — the client can go through the upload modal and the page reflects it immediately without a reload
- Badge counts on tabs are live — not hardcoded, they reflect whatever state you've put things into

**Things that are faked:**
- The W-2 isn't a real PDF. It's an HTML grid that approximates the layout well enough to demonstrate the interaction. Real OCR would give us actual bounding boxes; this uses hardcoded regions instead
- Every extracted value, confidence score, and field-to-document mapping lives in `src/data/mock.js`. No extraction model runs anywhere
- The AI suggestions are static objects in that same file. The UI treats them as if they came from a model, but nothing is called
- Auth is a React context that swaps on role select. No tokens, no sessions, no server
- State resets on refresh. Everything is in memory
- Buttons like "Send reminder" and "Mark ready for review" don't do anything beyond existing. They're there so the interface doesn't feel broken, not to demonstrate those specific flows

---

## Where each challenge lives

| # | Challenge | How to get there |
|---|-----------|-----------------|
| 1 | Source Document Traceability | Log in as Taylor → open Sarah Chen → Documents tab → click View on the W-2 |
| 2 | Client & CPA Collaboration | Taylor → Sarah Chen → Messages tab |
| 3 | Where to Start | Log in as Sarah Chen — the first thing you see is the answer |
| 4 | Getting Lost | Breadcrumbs across the top, Back button on detail screens, hash-based deep links that survive refresh |
| 5 | Role-Aware Experiences | The role picker on load, and the avatar in the top-right to switch mid-session |
| 6 | Return Status & Progress | The phase tracker at the top of any return detail page |
| 7 | Actionable Dashboard | Taylor's default landing screen |
| 8 | Clickable vs. Editable | Field state labels (AI extracted / Verified / Needs review) show up throughout; the action buttons in the document viewer only appear on whichever field you've selected |
| 9 | Complexity Made Navigable | Dashboard filters + search, and the way the field list in the document viewer stays compact until you select something |
| 10 | Trustworthy AI | Taylor → any return → AI Review tab |

---

## Why I made certain calls

**Hash router instead of browser history:** No server behind this, just static files. Browser history routing would 404 on any direct link. Hash routing means `#/returns/r001/document/d001` loads correctly every time.

**HTML W-2 instead of a PDF viewer:** What I was trying to show in Challenge 1 is the two-way link between a field value and where it came from in the document. Embedding a real PDF and implementing that same interaction would have required actual OCR bounding boxes I don't have. The HTML grid is a shortcut that lets the interaction model come through without the infrastructure.

**Three confidence bands:** I settled on green for anything above 90%, amber for 75–89%, and red below 75%. The HSA Box 12a field sits at 81% deliberately — the "W" code on a W-2 is genuinely easy to misread on lower-quality scans, so it felt like the right field to use as the amber example.

**Yellow background on internal notes:** I went back and forth on how subtle to make this. Ended up going obvious. The failure mode I was designing against is a preparer accidentally including an internal comment in something the client sees. A yellow background you can't miss beats a small "internal" label you might skim past.

**How the dashboard orders returns:** Anything with an urgency flag goes to the top and gets an amber left border. Below that, the priority order is: ready to sign → waiting on client → under review → in preparation → awaiting documents. Alphabetical as a tiebreaker. The list re-sorts every render, so filters and search don't break the ordering.
