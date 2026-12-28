# Start a city walk

A new player can enter on desktop or a handheld screen and bring up the atlas from the live street.

## Sub-features

- `arrival-button` uses the start control on desktop.
- `arrival-enter` starts by keyboard from an unfocused title.
- `arrival-touch` uses a mobile layout and the touch toolbar.

## How to get to it (user POV)

- Select `Explore` on the title screen.
- Press Enter on the title while focus is outside a link or button.
- Tap `Explore` on a phone, then tap the map control.

## Driving it with Playwright

Preconditions:

- Doctor passed on a new `tour01` owner. All profiles start empty. Replace `<city-id>` with the ID from `npm run verify -- list`. Use `npm run verify -- drive tour01 arrival` for all three entries per playable city.

- **Start by button.** Run `npm run verify -- drive tour01 arrival/<city-id>-button`. Click `#city:enabled`, wait for the title to close and press M. Check the starting location, atlas and, for surveys, the map search field.
- **Start by keyboard.** Run `npm run verify -- drive tour01 arrival/<city-id>-enter`. Enter from the ready title, then M. Verify that the city appears without an initial click.
- **Tap to start.** Run `npm run verify -- drive tour01 arrival/<city-id>-touch`. At 393 × 852 tap the start control, then `[data-bind="KeyM"]`. Verify that the touch overlay gives way to the atlas.
- **Proof.** After cleanup run `npm run verify -- evidence tour01 arrival`. Compare `ready`, `street` and `atlas` PNG and ARIA pairs plus the actions in each report. Check for a visible character, legible location and unblocked controls.

## Gotchas

- On a fresh visit compare the loading and ready states. Language and city controls must stay put. Check both orientations, long translated labels, keyboard focus and tap targets. If the city declares responsive title art, inspect `identity.startup.covers` in the journey report for a single matching request. Use `npm run test:loading` for stalled loading and retry, separate from the player proof.
- A static title image does not prove a playable city. The enabled start control, a nonblank rendered world and a usable atlas are all required.
- Keep mobile input, memory and fault tests separate. Run `npm run test:loading` after the production build to exercise the interrupted-start prompt and deliberate retry. Keep the translated alert frame and the recovered map. This is fault injection.
- For an iOS startup change also follow the [phone checks](../../../../docs/hosting.md#checking-phones) in Safari. Record the app and OS version, the matching release, the street, the destination and the return trip. Check for unexpected top-level navigation. Label viewport emulation, simulator runs and physical-device runs separately. Do not infer a real phone memory limit from a host process sample.
