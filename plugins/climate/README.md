# Time and weather

Enable this package for a scene with a writable local clock. The city specifies the zone abbreviation and five local times in decimal hours. Keep these in city data because the daylight cycle depends on local geography. The scene owns rendering and a clock provider. This package owns the menu, shortcuts, translations, persistence and preview.

The panel reads a snapshot, applies a validated patch, then requests a paused frame. Only setup, a live menu or the foreground activity can change the clock. Other activities can read their own `weather` snapshot without gaining permission to edit it. A show can offer extra quick times on `weather.presets`. The panel filters malformed times and works without shows. It commits settings on dismissal. **Reset** restores the values from when it opened.

Run `npm run test:plugin -- climate` and follow [player verification](verification.md).

Clocks may offer `months` and a current `month` (integers 1 through 12). The menu only draws the sunlight selector on those clocks. The clock can return a seasonal `moments` table to replace the five local shortcuts. Longitude, dates, solar altitude and sky appearance remain part of the scene. Changing the month preserves civil time and weather. Older saves without a month use local defaults.
