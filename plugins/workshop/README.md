# Equipment workshop

Open the atlas and choose **Upgrades**, or press U on a keyboard. Earn coins through play, then buy upgrades for the activities installed in your city. The workshop saves each item's level by ID under that city. The next price and each item's maximum level come from the city's stock.

## Configure a shop

1. Enable `cities/<city>/plugins/workshop.json` and set `config.stock`.
2. Add three city catalogs under `cities/<city>/locales/plugins/workshop/`, one each for `en.json`, `zh-CN.json` and `zh-TW.json`.
3. Use `config.stock.<id>.title` and `config.stock.<id>.detail` in each catalog. Use the same title and detail as one catalog in the city settings.
4. Run `npm run check:cities`, `npm run check:locales` and `npm run test:plugin -- workshop`. Use the [player verification recipe](verification.md) for the Singapore fixture. Add a player journey for a new city shop.

For example, a two-level car upgrade can use this stock entry.

```json
{
  "id": "engine-tune",
  "title": "Engine tune",
  "detail": "Improves the top speed of supported vehicles.",
  "appliesTo": ["driving"],
  "prices": [100, 250],
  "bonuses": {"boost": 1}
}
```

`appliesTo` lists the plugin IDs that make the item useful. One enabled ID keeps the item. List `workshop` for an avatar upgrade with an effect in any city that opens a shop. The build removes unavailable rows and their text in all languages. An edition with no stock has no workshop menu.

Keep each `id` stable across edits. A level earns each value in `bonuses` once. Values with the same key add up. Use the bonus names read by the installed activity. For example, the avatar reads `health` as extra maximum HP and driving reads `boost` as a level. Set `healOnPurchase` for an item that should restore the avatar to full health. When an item's activity becomes unavailable, the workshop leaves its saved level dormant and applies no bonus until that item is available again.
