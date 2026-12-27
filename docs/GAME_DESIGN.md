# Hearthbell — Game Design Document

## Core Pitch

**Hearthbell** is a story-driven 3D Christmas Eve adventure where you play as **Pip, the apprentice Midnight Bellkeeper**, racing against the midnight chime across **Hearthbell Hollow** to rekindle frost-bound cottage hearths, awaken porch villagers, ride golden chimney updrafts, and harmonize the three Great Bells before the **Long Hush** silences the valley.

## Narrative Arc — *The Long Hush*

1. **Chapter I · Candlewick Lane (*The First Ember*, `11:50 PM`)** — Old Bram sends Pip out with the village's last live ember to awaken 8 inner cottages and toll the **Midnight Belfry**.
2. **Chapter II · Belfry Crossing (*Voices Across the Snow*, `11:54 PM`)** — Baker Maren and Nora warn that the outer ridge stays dark. Pip rekindles 11 cottages and links the **Market Arch Bell** with the **Midnight Belfry**.
3. **Chapter III · Starspire Vigil (*The Midnight Chorus*, `11:57 PM`)** — With three minutes left before midnight, Pip braves the peak blizzard to light all 14 cottages and unite **all three Great Bells** (Market Arch, Pond Chapel, Midnight Belfry) to crown the Grand Evergreen Star.
4. **Epilogue · Peaceful Yule (`12:00 AM`)** — Free-roam celebration across the glowing village with zero timer or frost chill, plus fireworks and soaring sky lanterns.

## Cast & Character Portraits

All speakers have handcrafted inline SVG portraits in `src/ui/portraits.ts`, unique per-character dialogue talk blips, and matching 3D representations in the village:
- **Chronicle** — Storybook narrator star-lantern medallion.
- **Pip** — Apprentice Bellkeeper (player character with spring-physics scarf & storm lantern).
- **Old Bram** — Village Clockmaker (*Bram's Watchhouse*).
- **Baker Maren** — Head Baker (*Gingerbread Bakery*).
- **Nora** — Caroler Leader (*Caroler's Cottage*).

## Core Gameplay Loop

1. **Watch the Intro & Read the Quest**: Each chapter begins with a skippable 3D cinematic intro with typewriter dialogue cards. During play, the HUD Quest Pill and rotating compass chevron guide Pip toward the nearest unlit hearth or Great Bell.
2. **Navigate & Glide**: Run over cobblestone lanes (featuring a village signpost, snow-dusted benches, and crimson gift sleigh), skate with momentum across the frozen pond, cross the arched lantern bridge, climb the Belfry ramp, or leap across pitched cottage roofs.
3. **Ring on the 92 BPM Beat (`Click` / `F` / `Enter` / Touch `Ring`)**:
   - Emits an expanding 3D golden shockwave around Pip and triggers a harmonized FM bell chord.
   - Ringing near the beat peak grants `+2.4m` radius, `1.25×` score multiplier, shimmering fifth interval, and floating musical note particles.
   - Maintaining `3+` Carol Combos triggers **Chorus Overdrive** (`16.5m` radius, half warmth drain, subtle golden edge vignette).
4. **Ride Thermal Updrafts**: Every awakened cottage turns its chimney into a `12.5m` warm updraft column and pops out a cheering villager. Hold `Space` in midair to glide from roof to spire while replenishing warmth.
5. **Dispel Frost Squalls**: Swirling snow eddies gently push Pip back and dim warmth; ringing nearby bursts them into silver snowflakes (`+150` pts, `+8%` warmth).
6. **Toll the Great Bells Before `12:00 AM`**: The four clocktower faces tick live toward midnight while final-10-second brass ticks heighten urgency. Completing a chapter awards **1–3 stars**, saves high scores, unlocks the next chapter, and displays both a **story outro** and a **Festival Postcard** celebrating real global winter traditions.

## Chapters & Modes

| Chapter | Hearths | Great Bells | Ornaments | Frost Squalls | Time Limit |
| --- | :---: | :---: | :---: | :---: | :---: |
| **I · Candlewick Lane** | 8 | 1 | 6 | 2 | `2:55` |
| **II · Belfry Crossing** | 11 | 2 | 8 | 4 | `3:15` |
| **III · Starspire Vigil** | 14 | 3 | 10 | 6 | `3:40` |
| **Epilogue · Peaceful Yule** | 14 (pre-lit) | 3 | 10 | 0 | `∞` |

## Accessibility & Inclusive Design

- **Zero Pointer-Lock Friction**: Playable smoothly with trackpads, mice, keyboards, or mobile touchscreens.
- **Audio Optional**: Visual beat pulse ring, floating score popups, frost vignette, and dialogue text keep timing and story 100% readable muted.
- **Reduced Motion & Screen Readers**: Respects `prefers-reduced-motion: reduce` (skips typewriter and transitions) and uses `aria-live="polite"` on story banners and toasts.
- **Keyboard Focus & Modal Flow**: Visible focus rings, HUD buttons blur on click so `Enter`/`Space` never re-trigger them, and Victory/Dimmed modals support `Enter`/`Space`/`R` shortcuts.
