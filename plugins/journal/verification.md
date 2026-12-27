# City journal and the airport train

## Sub-features

Open the city journal, preview a stop on the map, and visit the photo book without starting a trip. Start and cancel guidance. Ride the Changi Skytrain, photograph the Rain Vortex from the window, and restore both stamps after reloading.

## How to get to it (user POV)

- Press Shift+M during play.
- Open the map and choose the **行程** tab or the **城市行程** button.
- Open **操作指南** from the map or with F1. Choose **城市行程**.
- Select **城市行程** in **漫游图鉴**. The journal's **图鉴** button returns to that collection.

Open **飞行间隙** and select **樟宜机场三号航站楼**. Select **在地图上看** to preview it, **导航到这里** to mark the route, or **快速抵达** to visit the platform.

## Driving it with Playwright

Preconditions:

Use a fresh Singapore profile with the journal, skytrain, and photography plugins enabled. Allow several minutes for the physical train ride. Run `npm run verify -- doctor tour01`. Run `npm run verify -- drive tour01 journal` or select an entry.

- Run `npm run verify -- drive tour01 journal/atlas` to open **城市行程** from the map. Follow the album link and return to the same selected stop. Preview Terminal 3 and return with zero stamps and no guidance.
- Run `npm run verify -- drive tour01 journal/guide` to repeat the preview through F1 and **操作指南**.
- Run `npm run verify -- drive tour01 journal/touch-guide` to use the touch map's **操作指南** tab and check the album, map, and close buttons.
- Run `npm run verify -- drive tour01 journal/nav` to follow and cancel a route from the map's **行程** tab. The player stays at the waterfront. After reloading, the route shows zero stamps and offers no active guidance to cancel.
- Run `npm run verify -- drive tour01 journal/touch-nav` to repeat following, cancelling, reloading, and closing through touch.
- Run `npm run verify -- drive tour01 journal/shortcut` to open the journal with Shift+M, visit the platform, board with E, and look through the window with F. Press J at the shutter cue and verify a scored Rain Vortex photograph. Leave the train and reopen the route after reloading. The journal must retain both stamps and 40 metres of actual travel.
- Run `npm run verify -- drive tour01 journal/touch-ride` to repeat the full ride and reload with the touch map and the train's boarding, viewing, camera, and exit controls.

Open `effects.before`, `effects.platform`, `effects.ride`, and `effects.restored` in the ride receipts. Check the platform, window, and restored stamps in the recorded frames. After cleanup run `npm run verify -- evidence tour01 journal`.

## Gotchas

The platform, boarding animation, and section shortcuts do not earn travel distance. A generic window photograph does not earn the Rain Vortex stamp. Wait for the actual shutter cue. If the cue is missing, the window is obstructed, or the train cannot board, keep the failing screenshots and action trace.

### Returning after a city changes activities

With the Singapore journal, photography, Skytrain and tea enabled, commit the local candidate and run `npm run test:plugins -- singapore journal`. This builds from the committed tree and replaces the local app on the same origin. It keeps the same browser profile for all three visits. Inspect the initial five-stop list, shortened itinerary, poured tea, one-stop postcard, restored five-stop page and resumed guidance. Only tea should have a stamp on the final page. The postcard button must disappear until the other four stops are earned. Keep the receipt and the JPEG with the report.
