# Street food

An optional counter activity. Walk up to a staffed cart, inspect its menu and choose a sample or a full serving. The first sample at each stall awards a stamp and five city coins in Xi’an. Meals cost two to five city coins and restore health when needed. Food names, tastes, opening hours, prices, healing and rewards come from the city settings. These are fictional game vendors, prices and recipes.

## City contract

Each site supplies its approach, yaw facing the seller, radius, displayed hours and two to eight dishes. The crowd layer must provide stable seller handles in `nearby('vendors', site, 3.6)`. The matching seller has `traits.counter` equal to the site ID. The city controls opening hours by adding or removing this handle. Place the serving point 0.89 m in front of the seller and the worktop 0.93 m above street level. Reserve a clear area 0.28 m wide. Approach from the middle to order and stand to the side to talk when conversations are installed.

The city owns the carts and people. This activity adds the atlas locations, menu, serving ware, food, hand, camera and transactions. Food geometry uses the shared procedural Cook tools and the shared steering grip. No external images, sounds or fonts are loaded.

## Progress

The city wallet and the complete `{stamps, orders}` record commit together. Stamps are unique site IDs. Orders are counts keyed by site ID. Taking a sample awards coins. Only a paid serving restores health. No translated names are saved. Cancelling, leaving or reaching closing time before confirmation discards the order. On failure retry or reload to read another tab’s changes.

## Verification

See [the player journeys](verification.md) for counter locations and coverage. Run `npm run test:plugin -- street-food` for blocked payments and stale profiles. After committing the integrated city, `npm run test:plugins -- xian street-food` compares editions with and without the activity. The shared street and vendors remain available to the city.
