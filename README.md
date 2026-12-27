<div align="center">

# Hearthbell

**The Midnight Bellkeeper — An Original 3D Christmas Rooftop Adventure**

[![Deploy to GitHub Pages](https://github.com/samba18071-bot/hearthbell-3d/actions/workflows/deploy.yml/badge.svg)](https://github.com/samba18071-bot/hearthbell-3d/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-f6c25b.svg)](./LICENSE)
[![Built with Three.js](https://img.shields.io/badge/3D-Three.js-0d1833.svg)](https://threejs.org/)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178c6.svg)](https://www.typescriptlang.org/)

### [Play Live Now → https://samba18071-bot.github.io/hearthbell-3d/](https://samba18071-bot.github.io/hearthbell-3d/)

![Hearthbell Title Screen](./docs/screenshots/title-screen.png)

</div>

---

## 1. Project Overview & Objectives

**Hearthbell** was created for the **Round 2 Festival-Based Game Development Challenge** (Team Unstop Igniters Club, SRM University-AP).

The objective was to go beyond conventional holiday reskins and build a **distinctive, original, instantly playable 3D browser game** that runs smoothly with zero downloads, zero external binary asset failures, and rich festive craft.

You play as **Pip, the Midnight Bellkeeper**, racing against the midnight chime across a handcrafted Nordic-Victorian snow village to rekindle frost-bound cottage hearths, ride warm golden chimney updrafts over rooftops, dispel swirling frost squalls, and toll the great parish bells before `12:00 AM`.

---

## 2. Festival Theme, Concept & Originality

### Theme: Christmas Eve (*Global Traditions of Light, Music & Fellowship*)

Rather than recycling generic sleigh-runner or snowball-shooter formulas, Hearthbell celebrates **how cultures around the world welcome light through the longest winter night**:
- **Window Candles & Advent Light** (*Nordic countries, Ireland & Central Europe*) — frost-rimmed cottages awaken with warm candlelit mullioned windows and pine door wreaths.
- **Midnight Carillon & Carol Bell-Ringing** (*England, Belgium & Czechia*) — parish clocktower bells knit snow-covered streets together with harmonized peals.
- **The Christbaum & Rising Lanterns** (*Germany & Southeast Asian Parol star lanterns*) — lighting hearths illuminates spiral garlands up the central Evergreen Tree until the Bethlehem Star blazes bright gold and sky lanterns soar upward.

### What Makes Hearthbell Unique

1. **Rhythmic Resonance Bell Mechanic**: Ring your brass handbell in sync with the **92 BPM carol pulse ring** to expand a Fresnel-rimmed 3D golden shockwave, ignite nearby cottage hearths, trigger harmonic chords, and score a `1.25×` Harmony Bonus.
2. **Thermal Chimney Updraft Gliding**: Every cottage you awaken becomes a glowing **12.5m rising thermal updraft column**. Leap into the embers and hold `Space` to flare Pip's wool cloak and glide gracefully from roof to spire.
3. **Real-Time Village Awakening**: Lighting cottages transforms the entire 3D world — frosty blue twilight warms into amber snow-glow decals, the **Aurora Borealis** intensifies overhead, gift boxes pop onto porches, spiral lights climb the **Grand Evergreen Tree**, and the music-box soundtrack unfolds richer harmonic layers.
4. **Non-Violent Whimsical Winter Flow**: Swirling **Frost Squalls** playfully nudge Pip back and dim lantern warmth — ringing your bell bursts them into glittering silver snowflakes (`+150` pts, `+8%` warmth) instead of harsh combat.
5. **100% Procedural Craft**: Every texture, GLSL shader, 3D mesh, sound effect, and bell chord is synthesized programmatically in code — ensuring instant load times, zero dead links, and crisp visual cohesion.

---

## 3. Screenshots & Live Showcase

| Title Screen (1440×900) | Active Gameplay & Bell Resonance |
| :---: | :---: |
| ![Title Screen](./docs/screenshots/title-screen.png) | ![Gameplay Bell Wave](./docs/screenshots/gameplay-village.png) |
| **Peaceful Yule Mode (Pre-Lit Village)** | **Peak-Beat Harmonic Shockwave** |
| ![Peaceful Yule](./docs/screenshots/peaceful-yule.png) | ![Resonance Bell Pulse](./docs/screenshots/resonance-bell.png) |

<div align="center">
  <img src="./docs/screenshots/mobile-view.png" alt="Mobile Responsive Layout" width="300" />
  <br />
  <em>Responsive mobile portrait layout (390×844) with touch joystick & tactile action controls on touch devices.</em>
</div>

---

## 4. Game Features & Gameplay Mechanics

### Signature Features
- **3 Handcrafted Progressive Chapters + Free-Roam Mode**:
  | Mode | Hearths | Great Bells | Star Ornaments | Frost Squalls | Time |
  | --- | :---: | :---: | :---: | :---: | :---: |
  | **Candlewick Lane** | 8 | 1 | 6 | 2 | `2:55` |
  | **Belfry Crossing** | 11 | 2 | 8 | 4 | `3:15` |
  | **Starspire Vigil** | 14 | 3 | 10 | 6 | `3:40` |
  | **Peaceful Yule** | 14 (pre-lit) | 3 | 10 | 0 | `∞` |
- **Chorus Overdrive (`3+` Carol Combo)**: Widens bell resonance radius from `11.5m` to `16.5m` and halves warmth drain while illuminating Pip's lantern brighter.
- **Unified Walkable Village**: Walk across cobblestone plaza lanes, **skate with low-friction ice momentum** over the frozen pond, climb the **parabolic arched stone bridge**, traverse the **Belfry ramp**, and jump/walk across **pitched cottage roofs**.
- **Diegetic Objectives & Compass**: Unlit cottages display icy-blue floating diamond beacons, paired with a compact rotating compass chevron pointing toward the nearest objective (`Hearth · 15m`).
- **Festival Lore Postcards**: Completing each chapter unlocks an illustrated festive postcard sharing real global Christmas traditions, plus live fireworks celebration.
- **Procedural Web Audio Carillon**: FM handbells, deep brass cathedral bell tolls, sleigh-bell dash jingles, gentle winter wind, and a progressive 92 BPM music-box arpeggio — all with instant mute toggle (`M`).
- **Local Persistence**: High scores, best completion times, and mute preference save safely in `localStorage`.

### Controls

| Input | Action |
| --- | --- |
| `W A S D` / `Arrow Keys` | Move Pip (camera-relative) |
| `Space` | Jump (**hold in air** to glide on cloak) |
| `Left Click` / `F` / `Enter` | **Ring Hearthbell** (light hearths, toll bells, dispel squalls) |
| `Shift` / `Right Click` | **Starlight Dash** (burst forward with sleigh-bell trail) |
| `Mouse Drag` / `Q` `E` | Gently orbit camera |
| `P` / `Esc` | Pause / Resume |
| `R` | Quick Restart |
| `M` | Mute / Unmute Audio |
| Touch Devices | Automatic virtual thumbstick + **Ring**, **Jump**, **Dash** buttons |

---

## 5. Technology Stack & Tools

- **3D Rendering**: [Three.js](https://threejs.org/) (`WebGLRenderer`, `ACESFilmicToneMapping`, `PCFSoftShadowMap`, `EffectComposer`, `UnrealBloomPass`)
- **Custom Shaders**: Hand-written GLSL (`Aurora Borealis` sky dome, crystalline `Frozen Pond` ice, additive `Thermal Updraft` spirals, Fresnel `Resonance Bell` wave)
- **Language & Build**: TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`), [Vite 6](https://vite.dev/)
- **Procedural Audio**: Native **Web Audio API** (zero external audio dependencies)
- **Procedural Textures**: Offscreen HTML5 Canvas2D PBR maps (`SRGBColorSpace` albedo/emissive + linear bump maps)
- **Typography**: `Fraunces` (display serif) & `Plus Jakarta Sans` (UI sans-serif) with clean system fallbacks
- **CI/CD & Hosting**: GitHub Actions + GitHub Pages (`actions/deploy-pages@v4`)

---

## 6. System Architecture & Project Structure

For deeper technical explanations of shaders, collision math, and audio synthesis, see **[docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md)** and **[docs/GAME_DESIGN.md](./docs/GAME_DESIGN.md)**.

```text
hearthbell-3d/
├── .github/workflows/deploy.yml   # Automated CI typecheck, build & GitHub Pages deploy
├── docs/
│   ├── ARCHITECTURE.md            # Rendering pipeline, GLSL shaders, physics & audio docs
│   ├── GAME_DESIGN.md             # Concept, originality matrix & global Christmas lore
│   └── screenshots/               # Live WebGL screenshots (desktop & mobile)
├── public/
│   └── favicon.svg                # Vector brass Hearthbell icon
├── src/
│   ├── main.ts                    # Entry point bootstrapping engine & HUD
│   ├── style.css                  # Nordic twilight & warm brass glass design system
│   ├── ui/
│   │   └── hud.ts                 # Accessible HUD, title, pause, victory postcard & touch controls
│   └── game/
│       ├── types.ts               # Shared TypeScript interfaces & state contracts
│       ├── constants.ts           # Palette, physics, beat timing & scoring parameters
│       ├── chapters.ts            # 3 progressive chapters + Peaceful Yule layouts
│       ├── storage.ts             # Safe localStorage persistence
│       ├── input.ts               # Keyboard, pointer/orbit & touch input controller
│       ├── audio.ts               # Procedural Web Audio carillon & ambient synth
│       ├── textures.ts            # Procedural Canvas2D PBR textures & particle sprites
│       ├── shaders.ts             # Custom GLSL sky, ice, updraft & shockwave shaders
│       ├── world.ts               # Terrain heightfield, pond, bridge, props & collisions
│       ├── engine.ts              # Game loop, camera rig, bloom composer & state machine
│       └── entities/
│           ├── player.ts          # Pip character, lantern light & spring scarf physics
│           ├── village.ts         # Cottages, spire bells & progressive Grand Evergreen Tree
│           ├── hazards.ts         # Collectible Star Ornaments & whimsical Frost Squalls
│           └── particles.ts       # Snowfall, embers, shockwaves, sky lanterns & fireworks
├── CONTRIBUTING.md
├── LICENSE                        # MIT License
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## 7. Installation, Setup & Execution

### Prerequisites
- Node.js `20+` (tested on Node `26.15.0`)
- npm `10+`
- Any modern browser with WebGL support (Chrome, Edge, Firefox, Safari)

### Local Development

```bash
# 1. Clone the repository
git clone https://github.com/samba18071-bot/hearthbell-3d.git
cd hearthbell-3d

# 2. Install dependencies
npm install

# 3. Run the local dev server
npm run dev
```

Open `http://localhost:5173` in your browser.

### Typecheck & Production Build

```bash
npm run typecheck   # Strict TypeScript validation
npm run build       # Typechecks and builds production bundle into ./dist
npm run preview     # Smoke-test production build at http://localhost:4173
```

---

## 8. Credits & References

- **3D Engine & Post-Processing**: [Three.js](https://github.com/mrdoob/three.js) (MIT License)
- **Bundler & Tooling**: [Vite](https://github.com/vitejs/vite) & [TypeScript](https://github.com/microsoft/TypeScript)
- **Typography**: [Fraunces](https://fonts.google.com/specimen/Fraunces) & [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) via Google Fonts (SIL Open Font License)
- **3D Models, Textures, Shaders, Audio & Game Design**: 100% original procedural code authored specifically for **Hearthbell** under the MIT License.
- **Cultural Inspiration**: Nordic & Irish Advent window candles, European midnight parish carillons, German *Christbaum* tree lighting, and Filipino *Parol* star lanterns.

---

## 9. License

This project is released under the **[MIT License](./LICENSE)**.

<div align="center">
  <sub>Built with warmth for the Festival-Based Game Development Challenge · Merry Christmas!</sub>
</div>
