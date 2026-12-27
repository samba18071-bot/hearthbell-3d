# Hearthbell — System Architecture

This document outlines the technical architecture, rendering pipeline, physics solver, procedural audio engine, and module layout of **Hearthbell**.

## High-Level Module Graph

```mermaid
flowchart TD
    Main["src/main.ts (Bootstrap)"] --> Engine["src/game/engine.ts (HearthbellEngine)"]
    Main --> Hud["src/ui/hud.ts (HearthbellHud)"]
    Engine --> World["src/game/world.ts (Terrain, Pond, Bridge, Collisions)"]
    Engine --> Village["src/game/entities/village.ts (Cottages, Bells, Tree)"]
    Engine --> Player["src/game/entities/player.ts (Pip & Scarf Physics)"]
    Engine --> Hazards["src/game/entities/hazards.ts (Ornaments & Squalls)"]
    Engine --> Particles["src/game/entities/particles.ts (Snow, Waves, Fireworks)"]
    Engine --> Audio["src/game/audio.ts (Procedural Web Audio Synth)"]
    Engine --> Input["src/game/input.ts (Keyboard, Pointer, Touch)"]
    Engine --> Storage["src/game/storage.ts (localStorage Save)"]
    World --> Shaders["src/game/shaders.ts (GLSL Materials)"]
    Village --> Shaders
    Particles --> Shaders
    World --> Textures["src/game/textures.ts (Procedural Canvas2D PBR)"]
    Village --> Textures
```

## Rendering Pipeline

- **Renderer**: `THREE.WebGLRenderer` with `ACESFilmicToneMapping` (exposure `1.12`), `PCFSoftShadowMap` (`1024×1024` directional moonlight shadow map), and capped DPR (`<= 2`) for crisp yet smooth 60 FPS across laptops and mobile GPUs.
- **Post-Processing**: `EffectComposer` → `RenderPass` → `UnrealBloomPass` (tuned at strength `0.36–0.58`, radius `0.55`, threshold `0.86`) so lantern flames, fairy lights, the Bethlehem Star, and resonance waves glow softly without washing out snowy surfaces.
- **Zero External Binary Assets**: All textures (snow drifts/bump, cobblestone albedo/bump, half-timber plaster, brickwork, gingerbread icing, slate siding, roof shingles, candy-cane stripes, Roman-numeral clock face, lit/unlit mullioned windows, glow/snow/note sprites) are deterministically synthesized at startup on offscreen `<canvas>` elements inside `src/game/textures.ts`.

## Custom GLSL Shaders (`src/game/shaders.ts`)

1. **Aurora Borealis Sky Dome** (`createAuroraSkyMaterial`): Deep indigo twilight gradient, moon halo disc, hash-grid twinkling stars, and dual layered fBM northern-lights curtains in emerald, teal, and rose whose brightness and horizon warmth scale smoothly with village progress (`uProgress`).
2. **Frozen Pond Surface** (`createFrozenIceMaterial`): Subsurface crystalline ice streaks, Voronoi-like fracture lines, dynamic aurora tint reflection, warm hearth bounce, and feathered snow shoreline.
3. **Thermal Updraft Columns** (`createUpdraftMaterial`): Additive double-spiral shader rising from ignited chimneys to clearly telegraph vertical gliding vents from across the village.
4. **Resonance Bell Wave** (`createResonanceWaveMaterial`): Expanding Fresnel-rimmed additive harmonic sphere shell with animated vertical pulse bands.

## Physics & Unified Heightfield (`src/game/world.ts`)

A single deterministic mathematical function `getTerrainHeight(x, z)` drives:
- Terrain vertex positions and vertex-color biome blending
- Placement of every cottage, market stall, snowman, pine tree, bell arch, and bridge abutment (guaranteeing zero floating/sunken props)
- Player grounding & sloped Belfry ramp traversal

`sampleWalkableSurface()` layers three walkable domains cleanly:
1. Underlying snow terrain heightmap
2. Flat frozen ice pond (`onIce` triggers low-friction gliding momentum)
3. Parabolic arched stone bridge deck (`getBridgeDeckHeight`)
4. Rotated pitched cottage gable roofs (`BoxCollider` local-space transform) so Pip can physically land, walk, and jump across snowy roofs

Horizontal wall collision (`resolveWallCollisions`) operates in each cottage's local rotated frame when below `eaveY`, allowing effortless rooftop landings from above.

## Procedural Web Audio Engine (`src/game/audio.ts`)

No downloaded MP3/WAV files are required — eliminating copyright risks and load latency:
- **Handbell / Celesta FM Synth**: Harmonic partials `(1.0, 2.0, 2.76, 4.07)` mapped to a D-major/Lydian carol scale that climbs with the player's combo. Beat-synced rings add a shimmering fifth interval.
- **Cathedral Bell Toll**: Deep resonant brass partials `(0.5, 1.0, 1.2, 1.5, 2.0, 2.4, 3.0)` with staggered exponential decays.
- **Progressive Ambient Score**: Bandpass-filtered pink-noise winter wind (softens as the village warms), gentle D3+A3 twilight pad, and a 92 BPM music-box lullaby arpeggio that unlocks upper sparkle harmonies once 45% of the village is lit.

## State Machine & Persistence

`GamePhase` transitions deterministically across `loading → title → playing ⇄ paused → victory | dimmed`. Local high scores, best clear times, and mute preferences persist safely in `localStorage` (`hearthbell_3d_save_v1`) with graceful fallback when storage is unavailable.

## Deployment Architecture

Vite bundles with `base: './'` for seamless hosting under subpaths (GitHub Pages) or root domains. Pushing to `main` triggers `.github/workflows/deploy.yml`, which runs `npm ci`, strict `tsc --noEmit && vite build`, and publishes `./dist` via `actions/deploy-pages@v4`.
