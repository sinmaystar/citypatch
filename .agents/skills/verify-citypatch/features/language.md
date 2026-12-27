# Play in another language

## Sub-features

- Start each installed city in three profiles. A Hong Kong browser locale selects Traditional Chinese. A Singapore Chinese locale selects Simplified Chinese on a narrow keyboard layout. A French locale falls back to English on portrait touch.
- Change language at the entrance, in the city list and in settings. Open the atlas and Controls, then resume walking. Check translated map labels, control instructions and accessibility names.
- On touch, rotate the open atlas from 320×568 to 740×360 and scroll through the last destination. The title, close and resume controls must stay reachable. Check the sound button clears the round mini-map when walking. The language recipe records hit tests in the atlas effects.
- Change one camera setting, reload and switch cities. The language travels with the player. The camera setting stays in its city.

## How to get to it (user POV)

Open Settings at the entrance, turn off camera shake and close the panel. Use the language selector. Check the name and description on each city card, including previews and unavailable destinations. Use the list’s own language selector. Open settings again and change the language back. Reload, visit another available city and return. Start exploring, use Map and resume.

## Driving it with Playwright

Preconditions:

- Use a fresh production session with the same installed cities in each terminal. Run `npm run verify -- drive tour01 language` for the whole feature.
- For a single route, run one of these commands after replacing `<city-id>` with the city from `npm run verify -- list`.
  - `npm run verify -- drive tour01 language/<city-id>-touch`
  - `npm run verify -- drive tour01 language/<city-id>-desktop`
  - `npm run verify -- drive tour01 language/<city-id>-compact`

Inspect `ready`, `changed-setting`, each `choose-*`, `directory-*` and `other-settings` frame. Compare the displayed language with the city, and check the accessible name of the canvas and the camera toggle. Inspect portrait English buttons, both Chinese scripts, the map footer and the Controls panel at native size. Check Canvas labels visually alongside the accessibility snapshot. The report records the requested browser locale, document language for each frame, visible launch labels and the final preference. After cleanup use `npm run verify -- evidence tour01 language`.

## Gotchas

Changing the language restarts at the same city entrance. Unfinished actions are lost. A single-city build cannot prove cross-city isolation. A detector fallback is a deliberate test, but a missing message warning fails the drive. Localized journeys for specific plugins belong in their own recipes. Browser touch emulation does not check physical device behavior.
