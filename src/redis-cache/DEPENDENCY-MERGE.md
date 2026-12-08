# Dependency merge and font gate

Merge, do not replace, these dependencies: `remotion`, `@remotion/cli`, `@remotion/three`, `react`, `react-dom`, `three`, `@react-three/fiber`, `@react-three/drei`. Align versions to the host repository before installation.

## Fonts — BLOCKED
The SOP requires local Bricolage Grotesque 600/800 and JetBrains Mono 500/700 binaries, a font-loading gate and visual evidence. The current environment did not provide verified local font binaries, and this ZIP therefore does not claim font compliance. Add the licensed WOFF2/TTF files under `commons/fonts/`, serve them from the host repository's `public/fonts/`, and gate render on `document.fonts.load()` completion. Never silently fall back to Arial/system fonts.
