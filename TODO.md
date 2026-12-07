# HERE V0.3 development checklist

**Current milestone:** Gathering recovery, mutual relationship history, and research timing are implemented. Production browser checks run from the repository. Physical iPhone verification and hosted checks remain open.

## 1. Application foundation

- [x] Define semantic Living Orbit design tokens and bundle the approved fonts.
- [x] Build reusable Button, StatusChip, BottomSheet, PersonNode, and AppShell components.
- [x] Wire World, Plans, and Orbit routes and bottom navigation.
- [x] Support 320–430px, visible keyboard focus, reduced motion, safe areas, and large text.

## 2. World

- [x] Render the SVG constellation with trust rings, edges, and a reduced-motion entrance.
- [x] Render fictional person nodes with text labels and an equivalent list view.
- [x] Show seeded availability, the self node, and the forming signal. Derive live World from Pulse state.
- [x] Support node selection, relationship context, a persisted view preference, and opening the Pulse sheet.

## 3. Pulse

- [x] Complete intent selection within the Pulse flow. Save changes as they happen and preserve the selection on Back, close, and reload.
- [x] Add Now, Later today, and Tomorrow with a saved draft, keyboard-accessible duration, and validation for the next 24 hours.
- [x] Let participants choose Friends or Friends and friends of friends. Persist the choice and explain visibility.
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

- [x] Persist late-arrival estimates, show fictional arrival statuses, and close invitations when a plan is cancelled.

## 6. Relationships

- [x] Save optional private feedback after a gathering, with skip and did-not-attend paths.
- [x] Show mutual connections in Orbit, with a constellation and a persisted list alternative.
- [x] Show relationship history and support starting a Pulse, disconnecting, blocking, and saving a private concern.
- [x] Require an explicit request after private feedback and show pending or mutual state after fictional consent.

- [x] Show history from attended gatherings and allow withdrawal before simulated mutual consent.

## 7. Research, testing, and deployment

- [x] Add a separate researcher route for scenario selection, simulated opportunities and participants, time jumps, and reset.
- [x] Record anonymous action names and elapsed time only after participant opt-in. Provide local export, revocation, and a test guide for sections 42–45.
- [x] Verify the full journey in Chromium and WebKit at 320, 390, and 430px. Cover recovery, keyboard flow, reduced motion, and 150% text at 320px.
- [x] Show consented Pulse setup and Opportunity decision timing in researcher controls.
- [x] Run a repeatable Chromium and WebKit suite against the production Pages bundle and its direct-route fallback.
- [ ] Verify on a physical iPhone. Check touch targets, Safari safe areas, and time-away recovery.
- [x] Prepare a manual GitHub Pages workflow and verify the production build and client-side fallback locally.
- [ ] Publish the prototype and verify refresh and direct navigation on the hosted routes. Public deployment is deferred.

## Start here

Use **/research** to drive local simulations. The Pencil handoff and sections 42–45 of the supporting product spec cover the participant journey and research questions.

For each feature, run `npm run lint` and `npm run build`. Exercise the feature in the browser at a reference and compact mobile width. Update this checklist with the completed behavior and any verification still pending.
