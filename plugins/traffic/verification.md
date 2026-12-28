# Take a city bus and hail a taxi

## Sub-features

Wait for a signed bus, board and ring for the next stop. Hail a taxi, board at the door, ride and get off at the kerb. Reload and check the corresponding ride count.

## How to get to it (user POV)

For the bus, travel to Block 91 in Toa Payoh and walk to the Opposite Jackson Square shelter, stop 52221. Use E or the touch interaction to wait. If the bus opens its doors during the tap, you may already be aboard. Interact again only when the boarding prompt appears at the shelter. When the bus is underway, press F or tap **Stop bell**. Get off at the next stop.

For the taxi, travel to Orchard Road and walk along the kerb. Locate the touch interaction before walking. Release the stick and tap it, or press E, as soon as the taxi prompt appears. A moving taxi can pass during the approach. When a queue stops the taxi short, it should hold its position and show a direction to its door. Follow the distance and direction in the prompt. A new hail prompt before boarding fails the test. The report preserves the observed pickup messages. Ride in the passenger seat and request a kerbside stop. The cab looks for an accessible sidewalk and may continue past a crossing before it pulls in.

## Driving it with Playwright

Preconditions:

- Install Singapore and enable the traffic plugin. Start with an empty browser profile.
- Run `npm run verify -- doctor tour01 singapore` for the named session.

Run `npm run verify -- run traffic`. The departure and alighting text, moving cabin, bus bell, and refreshed atlas log are recorded. The bus entries are `bus-en-keyboard`, `bus-zh-cn-touch`, and `bus-zh-tw-keyboard`. The taxi entries are `taxi-en-touch`, `taxi-zh-cn-keyboard`, and `taxi-zh-tw-touch`. Check `boarding-confirmation` for the translated taxi notice and the separate exit control. On a portrait screen the full notice must clear the Map button.

Use `npm run verify -- drive tour01 traffic` to drive all entries in the named session. Use the following commands to run individual entries.

- `npm run verify -- drive tour01 traffic/bus-en-keyboard`
- `npm run verify -- drive tour01 traffic/bus-zh-cn-touch`
- `npm run verify -- drive tour01 traffic/bus-zh-tw-keyboard`
- `npm run verify -- drive tour01 traffic/taxi-en-touch`
- `npm run verify -- drive tour01 traffic/taxi-zh-cn-keyboard`
- `npm run verify -- drive tour01 traffic/taxi-zh-tw-touch`

Set `CITYPATCH_MOTION=1` to keep the taxi approach and the moving bus screen as sequences of browser frames. At the taxi exit, inspect the native `at-kerb` frame for the avatar on the sidewalk next to the stopped taxi. On the portrait bus, inspect the stop request and stop name together on the cabin screen. When the coach has an upper deck, the touch journey records its screen as well.

After cleanup, run `npm run verify -- evidence tour01 traffic` to review whole-feature coverage.

## Gotchas

Allow time for the bus to arrive and pass traffic signals. The taxi journey requests a stop without setting a destination. This route does not verify the airport shuttle, taxi route planning or every bus service.

Run `node --test test/regional/road-body-contact.test.mjs` with traffic and cycling installed to exercise the real physics hand-off on a controlled road. The fixture checks bike dimensions, model renames, collision response and watercraft exclusion. Browser trips provide the separate player evidence.
