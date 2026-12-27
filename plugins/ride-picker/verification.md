# Request a vehicle

## Sub-features

Find available deliveries, inspect the selected car, dismiss the chooser and return to walking.

## How to get to it (user POV)

On foot, open the map and select **Request a vehicle**. Touch players can also tap **Ride** on the main deck. Open the car picker from the heading, or select a card to request delivery. The car, boat or aircraft provider chooses the delivery location. With this chooser disabled, a touch player uses each available provider’s own button to request delivery. Check that the chooser is gone and a car can still arrive.

## Driving it with Playwright

Preconditions:

Singapore and Hong Kong need a car supplier and an enabled picker. Use a fresh production session, then run `npm run verify -- doctor tour01` and `npm run verify -- drive tour01 ride-picker`. The Singapore entry opens from the map on desktop. Hong Kong opens from the touch deck. Inspect the heading, accessible request, loaded artwork and return to the walking controls. Check preserved evidence with `npm run verify -- evidence tour01 ride-picker` after cleanup.

- Run `npm run verify -- drive tour01 ride-picker/english` for the Singapore atlas and the desktop heading.
- Run `npm run verify -- drive tour01 ride-picker/compact` for a 320 px Hong Kong viewport in Simplified Chinese.
- Run `npm run verify -- drive tour01 ride-picker/traditional` for Traditional Chinese touch labels and dismissal.

## Gotchas

Another active task can temporarily hide offers. Run `npm run test:plugins -- hong-kong ride-picker` from a committed checkout to check that the dialog, touch entry, stylesheet and its own code disappear. Provider-owned keyboard actions remain available. Run `driving/garage-compact` and `cycling/singapore-touch-call` for delivery and boarding. This chooser does not write its own save.
