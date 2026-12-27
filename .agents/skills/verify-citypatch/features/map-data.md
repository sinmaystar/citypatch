# Attribution and map downloads

## Sub-features

- Reach data credits from the entrance and the atlas of every playable survey.
- Download the actual source archive, check file inventory, hashes and ZIP integrity, then return to the original view.

## How to get to it (user POV)

At the title, open the map sources or the city list. Read the licence and select the map download. Close the dialog, enter the city and open Map. Open the sources or city list there and download again.

## Driving it with Playwright

Preconditions:

- Use a production session with loopback Web Crypto, browser downloads and Python 3. Keep space for two archives per survey. Run `npm run verify -- drive tour01 map-data` for the full feature.
- For a targeted run substitute a city ID from `npm run verify -- list` in `npm run verify -- drive tour01 map-data/<city-id>-title` or `npm run verify -- drive tour01 map-data/<city-id>-atlas`.

Inspect the credits, including authors and licences where models are installed. Compare `licences`, `downloaded` and `returned`. The browser receives no numbered source parts until it asks for them. Check the download digest, request order and ZIP contents against the city’s own survey. Look for the returned title or the still-open atlas. After cleanup use `npm run verify -- evidence tour01 map-data`. Inspect the actual ZIP in each evidence directory.

## Gotchas

Test and private builds do not prove a public release. Without Web Crypto the link to the independent parts page remains available. Verify that separately by reassembling its links in order. A disabled future city has no public route or download.
