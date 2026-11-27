# Changelog

## v2.0.0 — Next-Generation Studio Upgrade
### Added
- Wired all 4 mobile touch buttons (`◀`, `▶`, `▲`, `▼`) with `pointerdown`, `setPointerCapture`, `pointercancel`, and input debouncing.
- Wired `#pause-button` and added Restart / Main Menu actions in the Pause overlay.
- 4 Power-Ups: Paw Magnet, Forest Shield, Double Paw, and Lightning Dash with custom canvas artwork, HUD chips, and Web Audio SFX.
- 4 Progressive Biomes: Emerald Jungle, River Kingdom, Forgotten Ruins, and Moonlit Wilds.
- Otter Den cosmetic shop with unlockable and equippable Fur Colors, Hats, and Accessories using earned in-game coins.
- Expanded obstacles (`broken_bridge`, `river_gap`, `swinging_branch`, `falling_log`, `rolling_boulder`, `moving_barrier`) with guaranteed survivable lane generation.
- 4 Game Modes (Classic, Time Trial 60s, Zen Run, Daily Seed) and offline Missions tracker.
- Settings screen with Sound toggle, Volume slider, Haptic toggle, Reduced Motion toggle, and Touch Layout selector (`standard`, `swapped`, `swipe`).
- Versioned `localStorage` (`unlimited_otter_run_v2`) with legacy best-score migration.

### Fixed
- Fixed dead `.touch-btn` and `#pause-button` listeners from original source.
- Fixed hardcoded `1/60` delta-time in `drawSpeedLines(dt)`.
