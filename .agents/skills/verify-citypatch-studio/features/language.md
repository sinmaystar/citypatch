# Use the workspace in three languages

## Sub-features

Check browser language matching, a manual language choice in the layout and in the game preview, retained valid edits and touch layout. The language and placement fixtures use a newly scaffolded district with a reviewed model.

## How to get to it (user POV)

Open the local district preview. Enter the layout, change the house position and select a different language. Try walking from the edited door, switch the preview language and return to the layout. Open a separate phone profile to check the other Chinese script.

## Driving it with Playwright

Run `npm run verify:studio -- run language`. Use a desktop `en-GB` browser to confirm the preview and layout show English. Edit `#east`, change `#studio-language` to `zh-CN`, and verify actual text, the translated district and house names, the drawing's accessible label and the saved draft. Click `#trial`. Check the translated trial badge, switch back through `#language`, reopen the layout and reload it. The draft coordinate and English labels must survive.

On a fresh 390-pixel touch viewport with `zh-HK`, follow `#studio-plan` and tap `#focus`. Verify Traditional Chinese text and a usable editor with no horizontal overflow. Keep the visible PNGs and matching accessibility snapshots. After cleanup use `npm run verify:studio -- evidence "$ID"` with the printed ID.

## Gotchas

When a fixture adds a public placement directly, include `models.<placement-id>.name` in all three city catalogs. A missing label can block the studio before browser startup. The `model:new --at` command creates the three entries using the chosen model ID as a draft proper name. Check that a new district opens immediately and test translated names separately.

Shared controls and preview links use the engine's locale selection and browser-origin preference. A different loopback port has separate browser storage. Only valid changes survive a language change in the layout. Browser emulation covers touch input and rendered layout. It does not confirm native UI on a physical phone. When adding labels update all catalogs in `tools/studio/locales/` and run the catalog contract with `npm run test:contracts`.
