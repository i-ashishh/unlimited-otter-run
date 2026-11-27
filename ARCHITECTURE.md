# Architecture Overview

- `index.html`: Canvas viewport, HUD, mobile touch clusters, and modal overlays (Main Menu, Pause, Game Over, Otter Den, Missions, Settings, How to Play).
- `style.css`: Responsive safe-area layout, customisable touch-cluster order (`standard`, `swapped`, `swipe`), and retro jungle styling.
- `script.js`: Pseudo-3D perspective track renderer, custom otter & cosmetic renderer, 4-biome system, power-up timers, guaranteed-survivable wave generator, deterministic daily seed PRNG, and `localStorage` persistence.
