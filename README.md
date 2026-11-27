# UNLIMITED OTTER RUN

A mobile-first, retro jungle 3-lane endless runner built with HTML5 Canvas, Web Audio API, and vanilla JavaScript.

## Features
- **3-Lane Runner Engine**: Frame-rate-independent delta-time physics, lane-switching tilt, hang-time jump, ducking, coin combos, and dynamic speed scaling.
- **Mobile-First Touch & Swipe**: Wired `◀` / `▶` / `▲` / `▼` touch buttons with pointer capture & `pointercancel` safety, swipe left/right/up/down, tap-to-jump, customizable button layout, and optional haptic feedback.
- **4 Power-Ups**: Paw Magnet, Forest Shield, Double Paw (2x coins), and Lightning Dash.
- **4 Progressive Biomes**: Emerald Jungle, River Kingdom, Forgotten Ruins, and Moonlit Wilds.
- **Otter Den**: Unlock and equip fur skins, hats, and accessories using earned in-game Paw Coins.
- **4 Game Modes & Offline Daily Seed**: Classic, Time Trial (60s), Zen Run, and Daily Seed (deterministic `YYYY-MM-DD` challenge) plus Missions & Lifetime Stats.

## Launch Locally
Open `index.html` in a modern browser or serve statically:
```bash
python3 -m http.server 8080
```
Then visit `http://localhost:8080`.

## Controls
- **Desktop**: `A`/`D` or `←`/`→` Switch Lanes, `W`/`↑`/`Space` Jump, `S`/`↓` Duck, `P`/`Esc` Pause.
- **Mobile**: On-screen touch buttons or swipe gestures + tap-to-jump.

## Recommended Next Phase
- Add PWA `manifest.json` and Service Worker for offline Android home-screen play.
- Add biome-specific ambient synth loops with separate SFX/BGM volume sliders.
