# Player proof owned by a plugin

Start with [the browser skill](../.agents/skills/verify-citypatch/SKILL.md). Install once, probe the browser, then use `npm run verify -- list`. Discovery pairs `plugins/<id>/verify.mjs` with `plugins/<id>/verification.md`. The CLI, feature map and CI read the same package. No change to a shared test file, workflow or central list is needed.

## Describe the journey

Write a recipe in the plugin directory, beside the driver. Use the four exact headings below. The [contract](../test/contracts/verification-skill.test.mjs) checks those headings and the correspondence between entry IDs and literal commands. Start from an installed recipe such as `plugins/rail/verification.md` and replace its commands, preconditions and results with your own.

| Heading | Include |
| --- | --- |
| `## Sub-features` | What the player sees, can change and can carry to the next visit |
| `## How to get to it (user POV)` | Real city, entry, map destination and action. Give keyboard and touch routes. Name the result and how to leave. |
| `## Driving it with Playwright` | Put a blank line, then the literal line `Preconditions:`. State required city, installed plugins, data and profile. Include the whole-feature command and a literal command for every entry. Include the post-cleanup evidence command. |
| `## Gotchas` | Explain why an entry may block and which results require manual inspection or a separate diagnostic. Preserve unmet requirements. |

For example the whole-feature command for rail is `npm run verify -- drive tour01 rail`. One literal entry is `npm run verify -- drive tour01 rail/en-touch`. The evidence command is `npm run verify -- evidence tour01 rail`. The published recipe lists every entry in the exported order. Use `tour01` in the recipe, then pick a fresh ID in a real run. The one-shot command `npm run verify -- run rail` handles lifetime automatically.

## Write the driver

Export a default object with `entries`, keyed by short lowercase slugs. Each entry specifies `city`, `locale`, `mobile` and an asynchronous `drive(ui)`. A shared city can be a group default. `mobile` defaults to false and `locale` to `zh-CN`. Specify `browserLocale` if testing a regional match. Optional `viewport` takes width and height. An entry may declare other cities it visits via `needs` or additional installed activities via `needsPlugins`. A requirement must describe a genuine dependency. Declare one independently runnable journey for every promised city and locale. Entries for uninstalled cities are filtered. Compare `list` with the intended matrix before claiming coverage.

Use imports relative to the plugin directory. The controller owns the server, browser, profile and evidence, and arrives on the requested city's ready screen. Do not start another server in a driver.

| Operation | Stable path |
| --- | --- |
| Enter | `enter(ui)` from `../../tools/verification/enter.mjs` starts via the enabled control. `enter(ui,true)` exercises Enter. |
| Travel | `goTo(ui,id,'atlas')` from `../../tools/verification/places.mjs` opens the real map, takes a frame, chooses a destination and confirms travel when needed. Use `plugin-<id>:<site-id>` for default site destinations. |
| Act | `ui.press('e')` or `ui.click('#deck [data-bind="KeyE"]')`. Mobile uses a touchscreen tap. For fixed deck buttons it checks visibility, enabled state and the actual hit target, then taps the centre. Other controls use locator actionability checks. Observe a prompt before acting. For a sustained control see `hold` in `../../tools/verification/hold.mjs`. |
| Observe | `state(ui.p,expectedText)` from `places.mjs` watches the accessible live status. Use `ui.show`, `ui.hide` and assertions on visible labels, scores and effects. Verify meaning and language separately from the control used to act. For a transient cue, confirm the preceding state is different, then arm the observer alongside the input using `await Promise.all([state(ui.p,cue),ui.press('q')])`. |
| Record | `ui.snap('result')` writes a native screenshot and accessibility snapshot. Capture the entry, the player's action, the resulting change and the exit. Put small measured values in `ui.report.effects`. |
| Reopen | Use `ui.action('reload',()=>ui.p.reload({waitUntil:'domcontentloaded'}))`, wait for `#city:enabled` and enter again. `saved(ui.p,city,id)` from `../../tools/verification/progress.mjs` reads a plugin record. Check the visible best or unlocked content too. |

Keep the same browser context when proving persistence. A new entry always starts empty. To demonstrate isolation, play and save in one city, switch cities within the same profile, verify the other record and play there, then check the first city again. Use the live city chooser or its links. For timing use visible state transitions. Verify that exiting restores ordinary movement and removes stale touch controls, even after a hold. Don't fabricate a pass by setting browser state, injecting a QA hook, removing a failing assertion or omitting an intended entry.

For default site offers put a clear **standing** position within the interaction radius. Approach the site from the map and check a prompt before entering. A “blocked” message may mean the player would arrive inside a chair or below a mezzanine. Keep the rejection and fix the position. At exit record a step, a fresh prompt or a new map action that requires restored control.

For multi-step play use an observable acknowledgement between key presses. Two inputs can land in the same animation frame. Waiting for a substring like `3 步` can also match the target before the third move. In a list of status fields separated by a middle dot, use the complete field including boundaries, or compare the full result and current selection. On touch check the verb changes as a prop is lifted or put down. For isolation, finish with different scores in each city, reload, then revisit both in the same browser profile.

## Check what a player receives

Use `npm run check` and run the production skill from a stable tree. Review `test/output/verification/<run>/proof/<id>/<entry>-<attempt>/`. `report.json` records inputs, selected language, build identity, effects, network and errors. Open the PNGs and `.aria.txt` files. Check what happened between frames. A passing contrast test cannot establish readable text or natural motion. Re-run the complete feature after a fix. A stale or partial attempt is diagnostic evidence.

When the package has exclusive assets or complex controls, add `verify-editions.mjs` and declare `editions` in the group in `verify.mjs`. Follow the installed swimming or combat example. Use [the disabled-edition helper](../tools/verification/disabled.mjs) to build and compare an actual committed edition in isolation. Name the positive module inputs, exercise remaining player paths, inspect disabled controls and assert that exclusive files were never requested. Run `npm run test:plugins -- <city> <id>` **after a local commit**. The full composition job discovers these checks.

Inspect Git separately. The [contribution audit](../tools/plugins/contribution.mjs) considers every commit since the base, index, working tree and non-ignored new files. It deliberately does not evaluate plugin source. Review ignored outputs and proof paths yourself. This command proves scope only. The [browser skill](../.agents/skills/verify-citypatch/SKILL.md) is what proves play.
