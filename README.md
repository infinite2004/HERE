# HERE V0.3

HERE turns individual availability into shared real-world opportunities. The intended journey is World → Pulse → Opportunity → Commitment → Gathering → Relationship.

The local prototype runs from World and Pulse through opportunities, gathering logistics, private feedback, and mutual Orbit connections. The [development checklist](TODO.md) records what is implemented and what remains.

## Run locally

Use Node.js 24 LTS and npm.

```sh
git clone https://github.com/infinite2004/HERE.git
cd HERE
npm ci
npm run dev
```

Open the localhost URL printed by Vite. For an iPhone on the same Wi‑Fi network, run `npm run dev -- --host 0.0.0.0` and open the Mac’s LAN URL in Safari.

```sh
npm run lint
npm run build
```

Try selecting Maya or Jonah in World, switching to the list, and starting a Pulse through **I’m open**. Reload to recover your draft or live Pulse. While live, you can edit, pause, resume, or end it. To reset the prototype, remove the `here-world-v1` Local Storage entry for the preview origin and reload.

## Pick up development

1. Read [AGENTS.md](AGENTS.md) and check the [development checklist](TODO.md). The checklist tracks mobile QA and deployment.
2. Get the approved Pen design and supporting specs from the project maintainer. Place `HERE_V0.2.3..pen` in `design/` and `HERE_V0_Pen_Design_Spec.md` and `HERE_Visual_System_Afterglow.md` in `docs/`. These files are shared separately. The prototype runs with the checked-in code and dependencies.
3. Open the design in Pencil. Use the V0.2.3 implementation handoff for canonical tokens and screen contracts, V0.2.1 for interactions, and V0.2.2 for recovery states. Inspect the relevant numbered frame for visual reference.
4. Implement and verify one vertical feature at a time. Include browser checks and update the checklist when the feature is ready.

## Run a usability session

Open `/research` for fictional scenario controls and a simulated clock. The participant can enable anonymous action timing via **Research privacy** in World. The researcher can download the log locally. Turning recording off clears it, and resetting the session clears all prototype data.

Use sections 42–45 of the product spec for the Friday evening prompt, interview questions, and observation checklist. Give the prompt before explaining the interface. Note how long Pulse creation and commitment take, and ask the participant to explain the audience, trust path, optional invitation, and locked plan in their own words.

## Browser verification

```sh
npx playwright install chromium webkit
npm run test:e2e
```

The suite builds the Pages bundle and serves it on a temporary local port. It exercises the commitment and gathering flow through mutual Orbit in Chromium and WebKit at 320, 390, and 430 px. It also checks late-arrival recovery, cancelled invitations, consent and export, keyboard navigation, and direct-route refresh through the Pages fallback. The **Verify HERE** GitHub workflow runs the same suite on pushes to `main` and pull requests.

## Deployment

Run `npm run build:pages` to generate the release files locally. The GitHub Pages workflow is manual. It builds for the Pages base path and includes a client-side fallback for direct links and refreshes. GitHub Pages serves these fallback documents with HTTP 404 while the app renders the requested route. Public deployment is deferred.

| Path | What lives there |
| --- | --- |
| `src/App.tsx`, `src/components/AppShell.tsx` | Routes, shell, and bottom navigation |
| `src/screens/World.tsx`, `src/components/constellation/` | World screen, person selection, and list alternative |
| `src/components/pulse/PulseSheet.tsx` | Pulse creation and editing flow |
| `src/store/useHereStore.ts`, `src/data/world.ts` | Zustand state, local persistence, and fictional seed data |
| `src/components/ui/`, `src/index.css` | Shared controls, semantic tokens, and responsive styles |
