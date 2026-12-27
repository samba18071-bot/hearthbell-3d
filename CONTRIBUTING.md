# Contributing & Local Development

Thank you for exploring **Hearthbell**!

## Local Setup

```bash
git clone https://github.com/samba18071-bot/hearthbell-3d.git
cd hearthbell-3d
npm install
npm run dev
```

Open `http://localhost:5173` in a modern WebGL2-capable browser.

## Verification Before Pushing

```bash
npm run typecheck   # Strict TypeScript check (tsc --noEmit)
npm run build       # Typecheck + production Vite bundle in ./dist
npm run preview     # Smoke-test built bundle on http://localhost:4173
```

## Code Conventions

- Strict TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`, `noUnusedLocals: true`).
- Zero external binary assets required: keep textures, shaders, and audio procedural so the app loads fast and remains cleanly licensed.
- Keep physics math synchronized with rendering geometry (e.g., always query `getTerrainHeight` / `sampleWalkableSurface` from `src/game/world.ts`).
