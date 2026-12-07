# HERE V0.3 development checklist

**Current milestone:** The participant journey runs from World through mutual Orbit. Continue with researcher controls, QA, and deployment.

## 1. Application foundation

- [x] Define semantic Living Orbit design tokens and bundle the approved fonts.
- [x] Build reusable Button, StatusChip, BottomSheet, PersonNode, and AppShell components.
- [x] Wire World, Plans, and Orbit routes and bottom navigation. Plans and Orbit are placeholders.
- [x] Support 320–430px, visible keyboard focus, reduced motion, safe areas, and large text.

## 2. World

- [x] Render the SVG constellation with trust rings, edges, and a reduced-motion entrance.
- [x] Render fictional person nodes with text labels and an equivalent list view.
- [x] Represent seeded availability, the idle self node, and a forming signal. Derive live World from Pulse state in milestone 3.
- [x] Support node selection, relationship context, a persisted view preference, and opening the Pulse sheet.

## 3. Pulse

- [x] Complete intent selection within the Pulse flow. Save changes as they happen and preserve the selection on Back, close, and reload.
- [x] Add Now, Later today, and Tomorrow with a saved draft, keyboard-accessible duration, and validation for the next 24 hours.
- [x] Add Friends and Friends and friends of friends, persist the choice, and explain visibility.
- [x] Start or schedule a local Pulse, show its remaining time in World, and reconcile start and expiry after reload or time away.
- [x] Edit, discard, pause, resume, and explicitly end a Pulse. Recover edits after reload and carry them into a new draft if the current Pulse expires.

## 4. Opportunity

- [x] Match deterministically against seeded participants, compatible intents, overlapping windows, and the chosen audience.
- [x] Show a reviewable Opportunity card and details for activity, timing, public venue, cost, and capacity.
- [x] Show the Opportunity trust path as a graph and as a readable relationship list.
- [x] Accept or decline once, persist the commitment or private decision, and show expired, full, and unavailable states.

## 5. Commitment and gathering

- [x] Open a persisted Forming plan after acceptance and show waiting, minimum reached, and cutoff outcomes.
- [x] Use per-activity minimum and maximum sizes and simulate timed arrivals and departures.
- [x] Create, copy, preview, claim, expire, and revoke one optional invitation in the local simulation.
- [x] Lock at capacity or at a viable cutoff, freeze the confirmed roster, and reveal logistics with reduced-motion support.
- [x] Show saved plans by status and support attendance, changed instructions, and cancellation with recovery after refresh.

## 6. Relationships

- [x] Save optional private feedback after a gathering, with skip and did-not-attend paths.
- [x] Show mutual connections in Orbit, with a constellation and a persisted list alternative.
- [x] Show relationship history and support starting a Pulse, disconnecting, blocking, and saving a private concern.
- [x] Require an explicit request after private feedback and show pending or mutual state after fictional consent.

## 7. Research, testing, and deployment

- [ ] Build a separate researcher interface for picking scenarios, triggering opportunities, simulating participants, and resetting the session.
- [ ] Record anonymous usability events only with participant consent. Use the test scenarios and research questions in sections 42–45 of the product specification. See the [README](README.md#pick-up-development) for access.
- [ ] Complete mobile and end-to-end QA. World passed Chromium and WebKit at 320, 390, and 430px. Verify on a physical iPhone and test the full journey, recovery states, keyboard flow, and large text as milestones land.
- [ ] Deploy the prototype with client-side route fallback, then verify refresh and direct navigation on the hosted routes.

## Start here

Open the approved design in Pencil and inspect **IMPLEMENTATION READY / HERE V0.2.3**, the **V0.2.1 Interaction Architecture**, and the Opportunity and recovery frames. Start with deterministic matching from the active Pulse and seeded people. Verify audience, time, and intent before connecting acceptance to a commitment.

For each feature, run `npm run lint` and `npm run build`. Exercise the feature in the browser at a reference and compact mobile width. Update this checklist with the completed behavior and any verification still pending.
