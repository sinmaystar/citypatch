# Time and weather

Enable this package for a scene with a writable local clock. The city specifies the zone abbreviation and five local times in decimal hours. Keep these in city data because the daylight cycle depends on local geography. The scene owns rendering and a clock provider. This package owns the menu, shortcuts, translations, persistence and preview.

The panel reads a snapshot, applies a validated patch, then requests a paused frame. Only setup, a live menu or the foreground activity can change the clock. Other activities can read their own `weather` snapshot without gaining permission to edit it. A show can offer extra quick times on `weather.presets`. The panel filters malformed times and works without shows. It commits settings on dismissal. **Reset** restores the values from when it opened.

Run `npm run test:plugin -- climate` and follow [player verification](verification.md).
