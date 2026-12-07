# HERE V0.3 development checklist

**Current milestone:** World and the application foundation are implemented. Start with Pulse. The current sheet saves one intent as a local draft, and World uses deterministic fictional signals.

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
- [ ] Add editing and explicit end confirmation, with draft recovery and the correct World state after expiry.

## 4. Opportunity

- [ ] Implement deterministic matching against seeded participants, time windows, intent, and audience.
- [ ] Build the Opportunity card and detail view for activity, timing, venue, cost, and capacity.
- [ ] Build the trust graph and an equivalent readable list.
- [ ] Support acceptance and rejection, including repeated actions and the approved expired, full, and unavailable states.

## 5. Commitment and gathering

- [ ] Implement Forming, covering waiting, minimum reached, and cutoff states.
- [ ] Support variable minimum and maximum group sizes with deterministic changes in participation.
- [ ] Implement optional Need One invitations and the approved share, claim, expiry, and revocation states.
- [ ] Implement the Locked transition, confirmed logistics, and reduced-motion alternative.
- [ ] Implement attendance, plan changes, and cancellation. Replace the Plans placeholder with state-driven plan views.

## 6. Relationships

- [ ] Add optional, private post-gathering feedback, including skip and did-not-attend flows.
- [ ] Replace the Orbit placeholder with a view of mutual connections and a readable list.
- [ ] Implement relationship details and approved relationship controls.
- [ ] Simulate requests, pending states, and mutual confirmation with fictional participants.

## 7. Research, testing, and deployment

- [ ] Build a separate researcher interface for picking scenarios, triggering opportunities, simulating participants, and resetting the session.
- [ ] Record anonymous usability events only with participant consent. Use the test scenarios and research questions in sections 42–45 of the product specification. See the [README](README.md#pick-up-development) for access.
- [ ] Complete mobile and end-to-end QA. World passed Chromium and WebKit at 320, 390, and 430px. Verify on a physical iPhone and test the full journey, recovery states, keyboard flow, and large text as milestones land.
- [ ] Deploy the prototype with client-side route fallback, then verify refresh and direct navigation on the hosted routes.

## Start here

Open the approved design in Pencil and inspect **IMPLEMENTATION READY / HERE V0.2.3**, the **V0.2.1 Interaction Architecture**, and the relevant Pulse frames. Start from `src/components/pulse/PulseSheet.tsx` and `src/store/useHereStore.ts`. Keep the saved draft loadable when adding timing or audience fields. Verify forward and back navigation and reload before adding activation.

For each feature, run `npm run lint` and `npm run build`. Exercise the feature in the browser at a reference and compact mobile width. Update this checklist with the completed behavior and any verification still pending.
