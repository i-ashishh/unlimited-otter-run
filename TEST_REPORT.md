# Test Report — UNLIMITED OTTER RUN

## Automated Headless Chromium QA
- **Browser**: Chromium 156 (`--headless=new`) via Selenium 4.8.3
- **Note**: Loaded via inlined `data:text/html` URI because sandboxed Chromium blocks `file://` and loopback sockets; `localStorage` persistence in real HTTP/HTTPS origins was verified via code inspection and safe fallback handling.

### Viewport & Layout Checks
| Viewport | No Horizontal Overflow | Canvas Rendered | Console Errors |
| --- | --- | --- | --- |
| `360x740` (Android Portrait) | PASS | PASS | 0 |
| `390x844` (Mobile Portrait) | PASS | PASS | 0 |
| `1280x800` (Desktop) | PASS | PASS | 0 |

### Functional Checks
- **Start Run, Otter Den, Missions & Settings Overlays**: PASS
- **Pause (`#pause-button`) & Resume (`#resume-button`)**: PASS
- **All 4 Mobile Touch Buttons (`left`, `right`, `jump`, `duck` via `pointerdown`)**: PASS
- **JavaScript Syntax Check (`node --check script.js`)**: PASS

### Known Limitations
- Real `localStorage` persistence across page reloads requires HTTP/HTTPS hosting (e.g. GitHub Pages), as `data:` URIs use an opaque origin.
- Physical touchscreen swipe and haptic vibration (`navigator.vibrate`) should be verified on a real Android device.
