# Choose a city and see what is available

## Sub-features

- The edition opens its configured home. The title identifies previews and future destinations.
- The dialogue distinguishes the current city, other playable cities, previews and upcoming places without a play link.
- A cold start makes one active survey request on a survey route, zero on a district. The map archive remains on demand.

## How to get to it (user POV)

Open the website, read the status line under the play button and select it. In an edition with no upcoming cities or previews, open 切换城市 or 城市资料 instead. Look for 所在城市, 预览 and 敬请期待. Close with Escape and start exploring. Repeat from each available city address.

## Driving it with Playwright

Preconditions:

- Start a production session in the intended edition. Keep the same `CITYPATCH_CITIES` in each terminal, or leave it unset in both. No existing save is required.
- Run `npm run verify -- drive tour01 selection`. For one starting page use `npm run verify -- drive tour01 selection/<city-id>` after replacing the placeholder, for example `npm run verify -- drive tour01 selection/singapore`.

Compare `ready` with `catalogue`. The driver clicks the visible title control and compares the visible names, badges and links to the installed manifests in order. The current row is marked as the current page. Upcoming rows are disabled, with no link or download. Check `identity.maps`, `requests` and `effects.directory` in the report, then inspect `arrival`. The list must not start a second map transfer. After cleanup check `npm run verify -- evidence tour01 selection`.

## Gotchas

Every playable city in the edition is an entry. A future city appears in the list only, without a browser journey. A direct URL tests its own page. Test switching and progress with the cross-city recipes. This check cannot prove every tile is geographically correct. Review a compact phone title separately if changing the layout.
