# Preview the time and the sky

## Sub-features

Change local time, preview daylight, restore the initial settings and hold the clock during rain. Check dismiss, return to play and reload.

## How to get to it (user POV)

In Singapore press **N** while walking, or open the map and select **Weather**. Compare dusk with the starting point. Choose **Reset**, **Rain**, **Noon**, then **Paused** and **Resume**. Reopen after a refresh. Check the rain, the paused time and the current language.

In Xi’an select December and press **Sunset**. **Reset** brings back the September settings. Compare the sunset shortcut in September and June. Pause on a clear June evening and resume walking. Reload and check both month and civil time. Try **Dawn** and inspect shadows and camera exposure on return to the roundabout.

## Driving it with Playwright

Preconditions:

Enable climate in a clock-capable Singapore checkout. Use a new production session. Run `npm run verify -- doctor tour01 singapore` and `npm run verify -- drive tour01 climate`. Check the whole feature with `npm run verify -- evidence tour01 climate` after cleanup.

- `npm run verify -- drive tour01 climate/english` checks the keyboard shortcut and Escape.
- `npm run verify -- drive tour01 climate/compact` checks the English panel at 320 × 568.
- `npm run verify -- drive tour01 climate/simplified` checks touch entry from the map at 393 px. Here the visible time scale caption is hidden. Check the localized combobox name in the accessibility snapshot both on first open and after reload.
- `npm run verify -- drive tour01 climate/traditional` checks Traditional Chinese after a reload.
- With Xi’an installed, run `npm run verify -- doctor tour01 xian` and `npm run verify -- drive tour01 climate/xian-sun` for the keyboard route. Other city clocks without a calendar keep the time scale selector alone.
- `npm run verify -- drive tour01 climate/xian-touch` checks the five solar time shortcuts, reset and restored month in Traditional Chinese.
- `npm run verify -- drive tour01 climate/xian-compact` repeats the calendar checks in English at 320 px.

## Gotchas

The presets use decimal hours. Noon here displays 13:03. A frozen clock is intentional. The driver selects the native speed option with Playwright and uses normal buttons for the other changes. Compare the sky above the dialog in the opened, twilight and rain frames. Run `npm run test:plugins -- singapore climate` from a clean commit to check absence of the shortcut, control, code and save while ambient light still works.
