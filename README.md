<div align="center">

# Hearthbell

**The Midnight Bellkeeper — A Story-Driven 3D Christmas Eve Adventure**

[![Deploy to GitHub Pages](https://github.com/samba18071-bot/hearthbell-3d/actions/workflows/deploy.yml/badge.svg)](https://github.com/samba18071-bot/hearthbell-3d/actions/workflows/deploy.yml)
[![Tests](https://img.shields.io/badge/Tests-6%2F6%20passing-4fe6ad.svg)](#verification--testing)
[![License: MIT](https://img.shields.io/badge/License-MIT-f6c25b.svg)](./LICENSE)
[![Built with Three.js](https://img.shields.io/badge/3D-Three.js-0d1833.svg)](https://threejs.org/)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript%20strict-3178c6.svg)](https://www.typescriptlang.org/)

### [Play Live → https://samba18071-bot.github.io/hearthbell-3d/](https://samba18071-bot.github.io/hearthbell-3d/)

*On Christmas Eve, the Long Hush crept down from the peaks and silenced every hearth in Hearthbell Hollow.<br/>Follow Pip across three story chapters to rekindle the village and ring in Christmas before midnight.*

<br/>

![Hearthbell Storybook Title Screen](./docs/screenshots/title-screen.png)

</div>

---

## Highlights

- **A Three-Act Christmas Eve Story** — Play through *Chapter I: The First Ember* (`11:50 PM`), *Chapter II: Voices Across the Snow* (`11:54 PM`), *Chapter III: The Midnight Chorus* (`11:57 PM`), and unlock *Epilogue: Peaceful Yule* (`12:00 AM`). Sequential chapter progression, **1–3 star ratings**, and best scores persist in `localStorage`.
- **Cinematic 3D Story Intros & Illustrated Cast** — Every chapter opens with smooth scripted camera shots (`panorama`, `pip`, `belfry`, `market`, `pond`, `aurora`), typewriter dialogue cards with per-character talk blips, and custom inline SVG portraits for **Chronicle**, **Pip**, **Old Bram**, **Baker Maren**, and **Nora**.
- **Rhythmic Resonance Bell** — Ring your brass handbell in sync with the **92 BPM carol pulse ring** to expand a Fresnel-rimmed golden shockwave, trigger shimmering fifth harmonies, awaken frost-bound cottages, burst Frost Squalls into silver snow, and score a `1.25×` Harmony Bonus.
- **Thermal Chimney Updraft Gliding** — Every lit cottage becomes a glowing `12.5m` rising updraft column. Leap into the embers and hold `Space` to flare Pip's crimson cloak and glide smoothly from roof to belfry.
- **A Living, Warming World** — Lighting hearths physically transforms the village: icy blue windows glow candle-gold, **tiny porch villagers pop out cheering and waving lanterns**, gift crates appear, spiral lights climb the **Grand Evergreen Tree**, the **Aurora Borealis** intensifies, and the **four clocktower faces tick live toward `12:00 AM`**.
- **100% Procedural Zero-Asset Craft** — Every 3D mesh, Canvas2D PBR texture, GLSL shader, SVG portrait, foley sound, and bell chord is synthesized in code — zero external binary downloads, zero dead links, instant load.

---

## Screenshots

| Storybook Title Screen (`1440×900`) | Cinematic Intro & Live Clocktower (`11:50 PM`) |
| :---: | :---: |
| ![Storybook Title Screen](./docs/screenshots/title-screen.png) | ![Story Intro Cutscene](./docs/screenshots/story-intro.png) |
| **Active Gameplay, Story Beats & Live Quest Pill** | **Epilogue: Peaceful Yule (Pre-Lit Village & Props)** |
| ![Gameplay Village](./docs/screenshots/gameplay-village.png) | ![Peaceful Yule](./docs/screenshots/peaceful-yule.png) |
| **Resonance Bell & Sky Lantern Celebration** | **Responsive Mobile Portrait (`390×844` @ `2×`)** |
| ![Resonance Bell Wave](./docs/screenshots/resonance-bell.png) | <img src="./docs/screenshots/mobile-view.png" alt="Mobile Responsive Layout" width="240" /> |

---

## The Story — *The Long Hush*

Every Christmas Eve in **Hearthbell Hollow**, the **Grand Evergreen Star** draws glow from every cottage hearth and parish bell. At **11:50 PM**, a sudden arctic spirit — **the Long Hush** — sweeps down from the mountain rim, quenching window candles, freezing the pond, and silencing the three Great Bells. Only **Pip**, the apprentice Midnight Bellkeeper, still carries a live ember.

| Chapter | Act & Clock | Hearths | Great Bells | Ornaments | Frost Squalls | Time | Unlock |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **I · Candlewick Lane** | *The First Ember* (`11:50 PM`) | 8 | 1 | 6 | 2 | `2:55` | Unlocked at start |
| **II · Belfry Crossing** | *Voices Across the Snow* (`11:54 PM`) | 11 | 2 | 8 | 4 | `3:15` | Complete Ch. I |
| **III · Starspire Vigil** | *The Midnight Chorus* (`11:57 PM`) | 14 | 3 | 10 | 6 | `3:40` | Complete Ch. II |
| **Epilogue · Peaceful Yule** | *Christmas Morning Glow* (`12:00 AM`) | 14 (lit) | 3 | 10 | 0 | `∞` | Free-roam anytime · Epilogue after Ch. III |

### Global Festival Inspiration
Completing each chapter unlocks a **Festival Postcard** sharing real winter traditions from around the world:
- **Window Candles & Advent Light** (*Scandinavia · Ireland · Central Europe*)
- **The Midnight Carillon** (*England · Belgium · Czechia*)
- **The Christbaum & Parol Star Lanterns** (*Germany · Philippines · Worldwide*)

### Cast & Named Cottages
- **Pip** — Apprentice Midnight Bellkeeper, equipped with a warm storm lantern, brass handbell, and spring-physics scarf.
- **Old Bram** — Village Clockmaker (*Bram's Watchhouse*).
- **Baker Maren** — Head Baker (*Gingerbread Bakery*).
- **Nora** — Caroler Leader (*Caroler's Cottage*).
- Plus **11 more named village homes** including *Lantern Bookshop*, *Otto's Toy Workshop*, *Pondside Boathouse*, *The Hearth Inn*, *Belfry Rectory*, *Pine Weaver Chalet*, *Candler's Corner*, *Pond Lantern House*, *South Gatehouse*, *Starspire Observatory*, and *West Choirhouse* — each with a cheering porch villager who wakes up when their hearth is lit.

---

## Gameplay & Controls

### Signature Mechanics
- **Rhythmic Bell Resonance** — Ring on the `92 BPM` pulse peak for `+2.4m` wave radius, `1.25×` score multiplier, shimmering fifth harmonics, and floating musical notes.
- **Chorus Overdrive (`3+` Carol Combo)** — Expands bell radius from `11.5m` to `16.5m`, halves warmth drain, and adds a subtle warm golden screen-edge shimmer.
- **Unified Walkable Village** — Cobblestone plaza with a **gift-loaded crimson sleigh**, **directional signpost**, and **snow-dusted benches**; low-friction **frozen pond ice skating**; **parabolic arched stone bridge**; **Belfry Hill ramp**; and **walkable pitched cottage roofs**.
- **Whimsical Non-Violent Winter Flow** — Swirling **Frost Squalls** playfully nudge Pip back and chill lantern warmth; ringing your bell bursts them into glittering silver snowflakes (`+150` pts, `+8%` warmth).
- **Procedural Foley & Carillon Audio** — FM handbells, deep brass church bells, sleigh-bell dash jingles, progressive music-box arpeggio (locked to the visual beat clock), **snow-crunch footsteps**, **ice-skate scrapes**, **soft landing thumps**, **character talk blips**, and **final-10-second clocktower ticks** — with instant mute (`M`) and pause ducking.
- **Star Ratings & Accessibility** — Earn **1–3 stars** per chapter (completion, time/warmth threshold, and ornaments/score), screen-reader `aria-live` story/toast updates, visible focus rings, `prefers-reduced-motion` support, and automatic touch controls on mobile devices.

### Controls

| Input | Action |
| :--- | :--- |
| `W A S D` / `Arrow Keys` | Move Pip (camera-relative) |
| `Space` | Jump (**hold in air** to glide on cloak) |
| `Left Click` / `F` / `Enter` | **Ring Hearthbell** (light hearths, toll bells, dispel squalls) |
| `Shift` / `Right Click` | **Starlight Dash** (burst forward with sleigh-bell trail) |
| `Mouse Drag` / `Q` `E` | Gently orbit camera |
| `Space` / `Enter` (intro) | Finish typewriter line / advance dialogue (`Esc` skips intro) |
| `P` / `Esc` | Pause / Resume (shows control legend & ducks audio) |
| `R` | Quick Restart current chapter |
| `M` | Mute / Unmute audio |
| Touch Devices | Automatic virtual thumbstick + **Dash**, **Jump**, **Ring** buttons |

---

## Tech Stack & Architecture

- **3D Engine**: [Three.js](https://threejs.org/) (`WebGLRenderer`, `ACESFilmicToneMapping`, `PCFSoftShadowMap`, `EffectComposer`, `UnrealBloomPass`)
- **Custom GLSL Shaders**: Aurora Borealis sky dome, crystalline frozen pond ice, additive rising thermal updraft spirals, Fresnel resonance shockwave shell
- **Audio & Art**: Procedural **Web Audio API** synthesizer & foley engine, offscreen HTML5 Canvas2D PBR textures (`SRGBColorSpace` + bump maps), inline SVG storybook portraits
- **Build & QA**: TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`), Vite 6, zero-dependency `node:test` automated test suite
- **CI/CD**: GitHub Actions (`npm test` → `npm run build`) + GitHub Pages (`actions/deploy-pages@v4`)

```text
hearthbell-3d/
├── .github/workflows/deploy.yml   # Automated CI: tests, typecheck, build & Pages deploy
├── docs/
│   ├── ARCHITECTURE.md            # Rendering pipeline, GLSL shaders, physics & audio docs
│   ├── GAME_DESIGN.md             # Story arc, mechanics matrix & festival lore
│   └── screenshots/               # Live headless WebGL screenshots (desktop & mobile)
├── public/
│   └── favicon.svg                # Vector brass Hearthbell icon
├── tests/
│   └── game.test.mjs              # Story, overlap, collision & ornament reachability tests
├── src/
│   ├── main.ts                    # Entry point bootstrapping engine, HUD & input hooks
│   ├── style.css                  # Nordic twilight & warm brass glass design system
│   ├── ui/
│   │   ├── hud.ts                 # Storybook title, intro cutscene, HUD, modals & touch controls
│   │   └── portraits.ts           # Inline SVG character portraits
│   └── game/
│       ├── types.ts               # Shared TypeScript interfaces & state contracts
│       ├── constants.ts           # Palette, physics, beat timing & scoring parameters
│       ├── chapters.ts            # 3 progressive chapters + Peaceful Yule layouts
│       ├── story.ts               # 3-act narrative script, cast bios & cottage lore
│       ├── storage.ts             # Safe localStorage persistence (unlocks, stars, best scores)
│       ├── input.ts               # Keyboard, dt-scaled orbit, pointer & touch controller
│       ├── audio.ts               # Procedural carillon, music box & winter foley synth
│       ├── textures.ts            # Procedural Canvas2D PBR textures & sprites
│       ├── shaders.ts             # Custom GLSL sky, ice, updraft & shockwave shaders
│       ├── world.ts               # Heightfield terrain, pond, bridge, plaza props & collisions
│       ├── engine.ts              # Game loop, intro cameras, beat sync, disposal & state machine
│       └── entities/
│           ├── player.ts          # Pip character, lantern light & spring scarf physics
│           ├── village.ts         # Cottages, porch villagers, live clocktower & Grand Tree
│           ├── hazards.ts         # Collectible Star Ornaments & whimsical Frost Squalls
│           └── particles.ts       # Snowfall, embers, step puffs, floating popups & fireworks
├── CONTRIBUTING.md
├── LICENSE
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

For deeper technical details, see **[docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md)** and **[docs/GAME_DESIGN.md](./docs/GAME_DESIGN.md)**.

---

## Local Development

### Prerequisites
- Node.js `22+` (native `node:test` + TypeScript type-stripping)
- npm `10+`
- Any modern browser with WebGL support (Chrome, Edge, Firefox, Safari)

```bash
git clone https://github.com/samba18071-bot/hearthbell-3d.git
cd hearthbell-3d
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Verification & Testing

```bash
npm test            # Zero-dependency Node test suite (story, overlaps, collisions, reachability)
npm run typecheck   # Strict TypeScript validation (tsc --noEmit)
npm run build       # Typecheck + warning-free production build into ./dist
npm run preview     # Smoke-test production build at http://localhost:4173
```

The automated test suite ([tests/game.test.mjs](./tests/game.test.mjs)) verifies:
1. Complete `CHAPTER_STORY`, `COTTAGE_LORE`, `STORY_SPEAKERS`, and SVG portrait coverage across all 4 chapters.
2. Zero cottage roof overlaps, pond encroachments, or bridge intersections.
3. All Great Bells standing on dry ground clear of the frozen pond and arched bridge.
4. Town Square props (`signpost`, `benches`, `sleigh`) and snowmen clear of the pond, Grand Tree, and spawn.
5. Solid landmark box and circle collision push-out math.
6. Every Star Ornament reachable from terrain, bridge, or cottage roofs.

---

## Credits & License

- **3D Engine & Post-Processing**: [Three.js](https://github.com/mrdoob/three.js) (MIT)
- **Tooling**: [Vite](https://vite.dev/) & [TypeScript](https://www.typescriptlang.org/)
- **Typography**: [Fraunces](https://fonts.google.com/specimen/Fraunces) & [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) via Google Fonts (SIL OFL)
- **Game Design, Story, 3D Code, Shaders, Portraits & Audio**: 100% original procedural work licensed under the **[MIT License](./LICENSE)**.

<div align="center">
  <sub>Built with warmth for the Festival-Based Game Development Challenge · Merry Christmas!</sub>
</div>
