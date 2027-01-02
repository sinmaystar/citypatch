---
name: verify-citypatch
description: "Verify CityPatch's production browser game through real desktop and touch controls. Use for player-facing work on cities, Blender models, gameplay plugins, translations, travel, saves, attribution, downloads and release previews."
---

# Verify CityPatch

Read [the feature index](features/README.md), then just the relevant recipes. The game is a WebGL 2 app with local saves. The CLI builds and serves it. Blender is an offline authoring surface. This skill proves player journeys. It never needs a deployed account or a logged-in browser.

## Launch

From the Git checkout root use Node from `.nvmrc` (24.12+ in the 24 series or 26), npm and Python 3.9+. Run `npm ci --ignore-scripts` once. Use local Chrome, or run `npx playwright install chromium` and set `CITYPATCH_BROWSER=chromium`. Linux CI also installs browser system libraries via `npx playwright install --with-deps chromium`. Test availability with `node test/launch.mjs`. There is no auth, remote seed, database, map API key or development server prerequisite. The checked-in assets seed a fresh game.

Start with `npm run verify -- list`. Check that each intended city, language and input route is present. Run `npm run check:cities` and `npm run check:locales` when changing settings or translations. A changed city or plugin needs a new production build. Avoid changing files or committing between launch and cleanup.

For a self-contained proof run `npm run verify -- run arrival`. It generates an ID, builds production in an isolated directory, binds a loopback port chosen by the OS, runs Doctor, drives every arrival entry in fresh profiles, closes the browser and server in `finally`, then rereads the proof. Expect `DOCTOR`, one `PASS` per entry, `CLEANUP` and `RETAINED`. Require exit code 0. The same command accepts multiple feature IDs or `all`.

For interactive diagnosis use two terminals in the **same checkout**. A run ID can be created only once. The recipes use `tour01`. Substitute a new unused ID throughout on a repeat.

1. In A run `npm run verify -- launch tour01`. Keep A in the foreground.
2. Wait for `READY tour01 http://127.0.0.1:<port>/`, after the manifest, WebGL canvas and enabled start control have passed. A build log or HTTP 200 alone cannot establish readiness. If launch fails before READY, inspect the error and session record. Do not pick another server.
3. In B run Doctor, then Drive. Always run Cleanup, including after failure. Ctrl+C in A also closes that owner. A foreground session expires after 45 minutes.

On Linux the browser uses a UTF-8 filesystem locale independently of the context language. The launch probe requires WebGL, the default Chinese test context and intact simplified and traditional Chinese filenames. A generic `download` filename is a failure. Keep the failed artefact and check the original suggested name as well as the saved bytes.

## Doctor

Use `npm run verify -- doctor tour01 quayside` for the district. For a contributor city substitute its ID for `quayside`. Run `npm run verify -- doctor tour01` for the configured home before driving and whenever anything looks wrong. It reads the session and current source fingerprint, checks the worktree, HEAD, run-specific response header, URL, production channel and exact release digest, then opens a disposable read-only browser probe. It checks the city identity, enabled actionable button, nonzero canvas and absence of debug hooks, client errors or unexpected requests. It never presses Play or writes into the driver's profile. The JSON line includes the browser version, build, canvas size and software-rendering flag. Inspect `ready.startup` for completed local response bytes and elapsed time through that probe. A fresh Singapore profile has an 80 MiB budget through the enabled start button. Other cities allow 120 MiB. Fetching the separate survey archive during startup fails the check. Timings are diagnostic. Software WebGL runs the same inputs with a reduced drawing buffer, lighter detail and longer watchdogs. Use a hardware-accelerated browser for art reviews. Set `CITYPATCH_SOFTWARE=1` to rehearse the slower fallback. Do not report it as GPU or handheld performance. A stale checkout or occupied port fails closed. Clean up and relaunch after code changes.

## Drive

In B run `npm run verify -- drive tour01 arrival`. When Singapore is installed use `npm run verify -- drive tour01 arrival/singapore-enter` to narrow a diagnosis. Otherwise select a listed entry for your city. Each entry gets an empty browser context. The real Playwright client waits for `#city:enabled`, uses the start button, Enter or a touch tap, then uses M or `#map` to open `#atlas`. A surveyed map includes `#streetQuery`. Use [feature commands](features/README.md) for other journeys. All entry points listed in a recipe are required to claim a feature verified. Every multi-city driver checks each required starting city before its journeys.

For an activity, read its own `plugins/<id>/verification.md`. Its paired `verify.mjs` is discovered at build review time. Use `npm run verify -- run <id>` for the complete plugin, or `<id>/<entry>` to diagnose a single route. Follow the [driver guide](../../../docs/plugin-proof.md) and [language guide](../../../docs/languages.md) for the recipe format. No shared feature list edit is needed.

Use `[data-destination]`, `[data-stop]` or `[data-bind]` to operate controls. Assert the actual localized words in live status, menus and results. Check the accessibility tree and rendered pixels, especially for canvas labels. Use each supported city and language. Inspect compact English and both Chinese touch layouts. Run `npm run verify -- run language` for matching, manual choice, reload and city switching. The controller rejects missing translation warnings. A fallback language never counts as a translated entry.

Between two actions, wait for the specific feedback produced by the first. Match a complete live counter or a selected control. A target of three can contain the text of the third move while the board is still on move two. Check both languages with classifier words and English singular and plural forms. Keep the first frame after travel. Zoom it to inspect the ground, the player's sightline and any notice beside the map buttons.

On a disabled run, a shared shortcut can legitimately enter a different activity. Identify the owner, check its exit and verify the absent plugin has no map entry, controls, saved writes or requests. Repeat the failed route and keep the failed attempt with its source revision.

## Evidence

Each run owns `test/output/verification/<id>/`. Inspect `session.json`, `doctor-<city>.json` and `drives/`. Before opening a browser, each drive records its requested entries. A completed drive includes one readiness probe per starting city and a second check of the running build and checkout after the last journey. In `proof/<feature>/<entry>-<stamp>/` keep `report.json`, numbered PNGs, matching `.aria.txt` snapshots and any downloaded file. The report binds the build and URL to an ordered action trace, post-action frames, requests, client errors and side effects. Open frames at native size. Enlarge moving edges, nearby hands, signs, water, trees and contact shadows when relevant. Compare motion across adjacent views. Pixel variation catches blank frames only. Report visual judgments separately.

For a multi-city plugin, verify exit, ordinary walking and the same profile after reload. Observe an unrelated city or plugin record before and after. Compare visible results with saved values. Distinguish a fresh browser context from a same-profile city switch. Use `npm run test:plugins -- <city> <id>` for registered disabled-edition journeys from a local commit. Inspect the selected assets, suppressed requests, remaining controls and the actual output. These produce separate edition reports.

For a mount, capture approach, the first crossing frame, the engaged contacts and the return to walking. Interrupt the entry and retry when the interaction offers cancellation. Check that a vehicle that starts parked remains stationary during boarding. Review the hand and foot contacts and the change of outfit. Run `npm run test:bare -- <city>` on a local commit to check that walkwear still renders and that the production graph excludes activity rigs and hand meshes. Keep deterministic joint measurements separate from browser proof.

Use production buttons, keyboard and touch input. Never call `qa`, inject saves, advance a clock, set coordinates or use test endpoints for player proof. A simulation can diagnose physics separately. Assert an action and the resulting visible state. Confirm writes by reopening through the UI, reading persisted results or examining the downloaded bytes. A toast alone is insufficient. If relying on a mock, name the existing production boundary and every untested effect. For a dry run inspect actual network, file and Git ref changes and record which external effects were skipped. Never infer safety from a flag name. These local journeys do not establish Cloudflare delivery, physical touchscreen behaviour or Blender source fidelity.

For an activity reached via the map, check the actual standing spot. If travel is rejected, confirm the old session and route survive, clear the obstacle and try again. Recheck busy pins and different floors. Keep installation tests and diagnostic probes separate from these journeys. [Regional fixtures](../../../test/fixtures/README.md) describe when to run `npm run test:installations -- --player`, `npm run test:regional` and package removal checks.

## Cleanup

In B run `npm run verify -- cleanup tour01`, including after failed drives. The owner closes its own server, verifies the port no longer answers with its token and removes only `.scratch`. Each Playwright owner closes its own contexts. Never kill by process name or port. For an interrupted launch inspect A and `session.json`, then run the same cleanup. It can reclaim a marked scratch directory only after confirming the owner and builder have exited and the original server is absent. If uncertain it refuses. Keep the ID and evidence, use a new ID to retry.

After success run `npm run verify -- evidence tour01 arrival` for the complete arrival feature or `npm run verify -- evidence tour01 all` for the entire map. Require `RETAINED` and inspect the files. This rereads drives and verifies the planned entries, Doctors, receipts and file digests. Without a feature argument `npm run verify -- evidence tour01` verifies only what was requested. `PARTIAL` lists other entries in that feature. Failed or interrupted drives retain diagnosis only.

## Helpers

After a feature change, review the driver, recipe and retained proof together. The external `/maintain-verification-skill` workflow is optional. The checks and controllers live in this repository.

The executable is `./tools/verify.mjs`. `./tools/verify.mjs help` prints the commands. `npm run verify -- run map-data` is the package-script equivalent of `./tools/verify.mjs run map-data`. `node test/launch.mjs` probes the selected browser. All other verification modules are imported by the executable. For the separate authoring preview use [the studio controller](../verify-citypatch-studio/SKILL.md) and `npm run test:studio`. It copies the starter to a disposable private directory, saves a broken edit, plays the last good revision, repairs it and reopens. Inspect `test/output/studio/<id>/report.json` and the paired PNG and ARIA files. It does not run Blender. Use `npm run simulate -- sg-passport diagnostic train` only for a separate simulation trace. Do not relabel its outcome as a production journey.

For movement, hold the real control to a visible state change and release it in a finally block. A timer can expire before a software renderer even shows the second step. In fixed-step diagnostics, a completed touch dispatch can also precede the thumb moving on screen. Verify the visible stick before advancing. The regional diagnostics accept either one `args` list or distinct `variants` lists with the same prerequisites. Reproduce the touch commute with `npm run simulate -- sg-passport commute-touch drive phone`. Check the actual distance, parked time, contacts, car exit and saved trip.
