# Browse Bras Basah stories

## Sub-features

Open the curled book, read and turn its four facing pages, switch between picture and text on a phone, and return to the shelves. The current heading, title and body are available in the accessible location status. Reopening at the same browsing spot starts on its original page.

## How to get to it (user POV)

Open the Singapore atlas and visit the Bras Basah book arcade. Walk into the bookshop until the reading prompt appears. Use E or the touch interaction. On desktop use the arrow keys to turn pages and E or Escape to close. On touch use the Previous, Next, Art, Text and Close book buttons or swipe the book.

## Driving it with Playwright

Preconditions:

Enable Bindery in Singapore. Start each run in a fresh profile. On a touch profile use the standard deck buttons.

Run `npm run verify -- doctor tour01` and `npm run verify -- drive tour01 bindery`. To select an individual entry, use its named command.

Run `npm run verify -- run bindery` from the checkout root. The six entries cover English, simplified Chinese and traditional Chinese on desktop and in a portrait touch context. To isolate a player route use `npm run verify -- run bindery/en-touch` or the entry shown by `npm run verify -- list`.

Check the atlas arrival and shelf, illustration, all four pages, backward turn and walking restoration. Scroll through the paired ARIA snapshots and check that the heading and complete body change with the visible leaf. Reopen after reload and confirm the original shelf page and absence of a bindery save.

- `npm run verify -- drive tour01 bindery/en-keyboard`
- `npm run verify -- drive tour01 bindery/en-touch`
- `npm run verify -- drive tour01 bindery/zh-cn-keyboard`
- `npm run verify -- drive tour01 bindery/zh-cn-touch`
- `npm run verify -- drive tour01 bindery/zh-tw-keyboard`
- `npm run verify -- drive tour01 bindery/zh-tw-touch`

After cleanup run `npm run verify -- evidence tour01 bindery` to verify every retained receipt.

## Gotchas

Page turns animate. Wait for the destination page before documenting a new leaf. Report a blocked shelf or missing accessible page body as a failure. Emulated touch and the browser accessibility tree leave screen reader announcements and physical devices to manual verification.
