# HERE development

HERE turns individual availability into shared real-world opportunities. The core journey is World → Pulse → Opportunity → Commitment → Gathering → Relationship.

- Inspect the relevant approved frames in `design/` with Pencil before implementing or modifying a screen. Use the V0.2.3 handoff for semantic tokens, screen contracts and motion. Use the numbered screens as visual references and the V0.2.1 and V0.2.2 sections for interaction and recovery details. Consult `docs/` for supporting specifications and report unresolved requirements.
- Preserve Living Orbit. Use reusable components and semantic tokens. Support widths from 320–430px, keyboard navigation, visible focus, adequate contrast, 44px touch targets and reduced motion.
- Use React, TypeScript, Vite, Tailwind CSS, Motion, Zustand, React Router, SVG and Local Storage. Build one vertical feature at a time, run the build and lint checks, and verify the result in a browser.
- Use fictional participants and deterministic social simulation. Keep app state functional and persist relevant state locally. Keep feedback private and require mutual consent for Orbit connections.
- Keep researcher controls separate and label simulated behavior. Log anonymous usability events only with participant consent.
- Exclude social feeds, likes, followers, public ratings, dating-style swiping, AI chatbots, payments, live GPS tracking and elaborate profiles. The first milestone also excludes authentication and external services.
