# Language and place names · 语言与地名

The entrance, city chooser and settings let a player use English, 简体中文 or 繁體中文 in the same place. A language change reopens the current city at its entrance. Finish a timed interaction before switching. Committed records remain in the current city. Names on buildings, transit codes and attribution may retain their original spelling.

## Choose the owner

| Surface | Catalog location |
| --- | --- |
| Shared controls, map, menus, settings | `src/engine/locales/` |
| Loading, chooser, errors and downloads | `src/client/locales/` |
| City card, map and placements | `cities/<city>/locales/` |
| Local site and route data for one activity | `cities/<city>/locales/plugins/<id>/` |
| Rules, controls, prompts, HUD, scoring, accessible text | `plugins/<id>/locales/` |
| Layout and authoring tools | `tools/studio/locales/` |

Each directory has `en.json`, `zh-CN.json` and `zh-TW.json`. A catalog is a flat JSON object. Every language has the same keys. A city supplies `title` and `description`, a plugin supplies `title`. A detailed scenery owner can also keep its own nested catalogs. The compiler discovers the city and enabled packages. The chooser receives the other cities' card text, without their gameplay or maps. The site includes all three translations within the selected owners. A generic plugin needs no edit to a platform or city-wide dictionary.

## Write for a player

- Keep IDs, event names, keys, save values, geometry and URLs stable. Branch on data, never on a translated string. Include visible and accessible labels. A translated DOM caption does not translate canvas pixels.
- Use `ctx.t('key', {place, count})` with complete sentences. Pass numbers as numbers. Use `ctx.t.number(value, options)` for precision and `ctx.t.list(names, options)` for a localized list. Choose singular or plural with `count`. A plural value in English has `one` and `other`. Both Chinese locales have `other`. Preserve the same named parameters across languages and forms.
- Keep labels short enough for a phone. Give a touch player an action they can perform on that screen. Give the desktop player the correct key. Check key names separately from translated prose. Use the same term in instructions, buttons and confirmation. Review the natural wording of both Chinese variants.
- Scene signs and model markings can preserve their original lettering. Put `/* on sign */` directly before the inscription in scenery or model code. Translate menus, hints and scores.

### Local labels

In `cities/hong-kong/plugins/fishing.json`, the place with ID `harbour` has a source `name`. Its English label lives at `sites.harbour.name` in `cities/hong-kong/locales/plugins/fishing/en.json`. The other two local files carry the same key. At least one translation must match the source. A route named `outbound` under `config.routes` similarly uses `config.routes.outbound.name`. An object in a list uses its stable ID where available. Unidentified list entries use their numeric index.

Use the display fields in [the field validator](../tools/locales.mjs). An additional display field belongs in `textFields` in the plugin manifest. Translate local prose and labels even when the spelling of a proper noun stays the same across languages. Repeat an invariant spelling explicitly in all three catalogs, including a model name or a short station code. A configuration with no display text can omit the extra catalog. Raw source-survey labels and attribution retain their original text. Card names and descriptions still need all three translations.

### Matching and storage

The [matcher](../src/engine/locale.js) first honors an explicit supported choice. Otherwise it considers the browser's ordered languages. Chinese with Hans selects simplified. Hant, TW, HK and MO select traditional. Other Chinese locales select simplified. Unsupported preferences fall back to English. The shared `citypatch:locale` preference is independent of every city and plugin record. A valid `lang` query can supply a choice for the current page. The picker uses it when local storage cannot persist a selection.

A missing message reports owner, language, key and reason via `[CityPatch i18n]`. The translator tries English and visibly marks a missing English key. Release builds validate the three catalogs first. A fallback can keep the application usable during diagnosis. It never proves that a translation exists.

## Verify

Run `npm run check:locales` and `npm run check:cities`. The locale check compares keys, parameters and plural forms across catalogs. It checks literal calls through translator aliases, including misspelled named arguments. It follows local helpers that forward player text to Canvas or the DOM. Keep stable IDs separate from translations. Keep caught errors in the console and use a catalog message for the player. The city check also resolves data bindings and package settings.

Run `npm run verify -- run language` to change languages at the entrance, in the city list and in settings. Verify keyboard and touch controls, reload and city switching. Check that the global language and each city's settings persist independently. [Language journey](../.agents/skills/verify-citypatch/features/language.md).

Exercise the changed feature in each affected city and all three locales with [its own proof](plugin-proof.md). Drive stable IDs, check the actual text and inspect the PNG and accessibility tree. Inspect the long English variant at phone width, a Traditional Chinese landscape view, and the Simplified Chinese touch controls. The browser controller treats missing-message warnings as errors. Static checks cannot certify translation quality, dynamic text, letter spacing or uncut labels. Review these in context.

## 中文速查

菜单、城市和插件各自维护词典。动态数字、地点、得分通过具名参数传入，避免用文案判断状态。新增地点翻译只写在自己城市的玩法目录。试玩时用稳定标识操作，再检查显示结果、读屏文本和画布。切城和刷新后语言要保持，成绩要留在原城市。缺词回退到英文会触发诊断，不能计作该语言通过。
