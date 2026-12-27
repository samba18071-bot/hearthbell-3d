# Hearthbell — Game Design Document

## Core Pitch

**Hearthbell** is an original 3D Christmas Eve adventure where you play as **Pip, the Midnight Bellkeeper**, gliding across the snowy rooftops of a miniature Nordic-Victorian village to rekindle frost-bound hearths and toll the great parish bells before midnight.

Rather than recycling sleigh-runner or snowball-shooter templates, Hearthbell builds a distinctive **cozy-exploration + rhythm-resonance + real-time world-lighting** experience.

## Why It Is Original

| Conventional Holiday Game | Hearthbell's Original Approach |
| --- | --- |
| Dodge obstacles & grab red boxes | **Harmonic Resonance Bell**: Ring on the 92 BPM carol pulse to expand golden shockwaves that awaken cottages, illuminate windows, spawn gift crates, and dispel chilly frost eddies |
| Flat static winter backdrop | **Living Lighting Transformation**: Every lit cottage adds warm light onto the snow, sends up a spiral chimney updraft, lights the next tier of fairy bulbs on the central Evergreen Tree, and intensifies the Aurora Borealis |
| Standard ground walking | **Thermal Chimney Updraft Gliding**: Igniting hearths turns their chimneys into buoyant golden updraft vents so Pip can launch skyward on a fluttering crimson scarf-kite across rooftops and into the Clocktower Belfry |
| Generic jingle loop | **Interactive Procedural Carillon**: Every bell ring, hearth ignition, and ornament pickup dynamically plays synthesized handbell harmonies, rising in key with your combo streak |
| Generic holiday skin | **Global Christmas Eve Lore**: Completing chapters unlocks festive postcards celebrating real winter traditions — Nordic & Irish window candles, European midnight carillons, the German Christbaum, and Filipino star-shaped Parol lanterns |

## Gameplay Loop & Signature Mechanics

1. **Observe**: Unlit cottages emit subtle icy-blue floating diamond beacons above their chimneys; a compact diegetic compass chevron in the HUD gently points toward the nearest objective.
2. **Navigate & Glide**: Run over cobblestone lanes, skate across the low-friction frozen pond, cross the arched lantern bridge, climb the Belfry steps, or leap onto cottage roofs.
3. **Ring on the Beat (`Click` / `F` / `Enter` / Touch `Ring`)**:
   - Emits an expanding 3D golden shockwave around Pip.
   - Ringing near the peak of the **92 BPM pulse ring** grants a **Harmony Bonus** (`+2.4m` wave radius, `1.25×` score multiplier, shimmering fifth bell tone, and floating musical note particles!).
   - Maintaining **3+ Carol Combos** activates **Chorus Overdrive**, widening the bell wave from `11.5m` to `16.5m` and cutting blizzard warmth drain in half.
4. **Ride Thermal Updrafts**: Every awakened cottage erupts with a warm rising updraft column (`12.5m` tall). Jumping inside and holding `Space` spreads Pip's cloak to glide gracefully from roof to spire while replenishing Lantern Warmth.
5. **Handle Frost Squalls**: Whimsical swirling blue snow eddies patrol outer lanes. Lingering inside nudges Pip back and dims warmth slightly — **ringing your bell near a squall bursts it into silver snowflakes for `+150` points and `+8%` warmth**.
6. **Toll the Great Bells**: Reach and ring the **Clocktower Belfry**, **Market Arch**, and **Pond Chapel** bells. Once every hearth and great bell shines, the **Town Square Bethlehem Star** blazes bright gold, sky lanterns float upward, and fireworks burst across the aurora!

## Chapters & Modes

| Mode | Goal | Frost Squalls | Time Limit | Focus |
| --- | --- | --- | --- | --- |
| **Candlewick Lane** | 8 Hearths · 1 Great Bell · 6 Ornaments | 2 | 2:55 | Gentle rooftop discovery & thermal updraft intro |
| **Belfry Crossing** | 11 Hearths · 2 Great Bells · 8 Ornaments | 4 | 3:15 | Outer chalet chaining & Market Arch ascent |
| **Starspire Vigil** | 14 Hearths · 3 Great Bells · 10 Ornaments | 6 | 3:40 | Full midnight village gale & grand finale |
| **Peaceful Yule** | Free-Roam | 0 | None | Cozy endless twilight, fireworks & music exploration |

## Accessibility & Inclusive Design

- **Zero Pointer-Lock Friction**: Playable smoothly with laptop trackpads, mice, keyboards, or mobile touchscreens.
- **Audio Optional**: The visual rhythm pulse ring makes beat-timing 100% readable even when muted.
- **Reduced Motion**: Respects `prefers-reduced-motion: reduce` CSS preferences.
- **Keyboard Focus & Screen Labels**: Visible brass focus rings and ARIA labels across all interactive buttons.
