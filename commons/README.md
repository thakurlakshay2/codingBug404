# Commons contract 1.0.0

Shared resources for all reels. Canonical fonts must be placed in `fonts/`: Bricolage Grotesque 600/800 and JetBrains Mono 500/700 WOFF2. **Font binaries are not bundled in this delivery because they were not available in the supplied environment; rendering is blocked until supplied.** Sync canonical files once to `public/commons/fonts/` using the repository's chosen idempotent sync script.

Public APIs: `src/fonts/FontGate.tsx`, `src/components/KineticSubtitle.tsx`. Generic Three.js primitives can be extracted here as later projects reuse them.
