# CityPatch verification map

Use this directory as the maintained source for player-facing verification. Start with [the controller](../SKILL.md). Each row is independent. The map intentionally covers a subset of play.

## Baseline preconditions

- A fresh production build from this Git checkout. No accounts, tokens, Blender installation, previous progress or downloads required.
- A WebGL 2 capable browser and writable local scratch. Headless Chrome and Playwright Chromium are supported.
- For a named session start `npm run verify -- launch tour01`, then `npm run verify -- doctor tour01` in another terminal. The OS chooses a loopback port. Never reuse a running dev server. The owner expires after 45 minutes.
- The Playwright driver creates each profile. No save, opener, browser extension or ambient login is shared. Reserve a new run ID on every repeat.

## Driving conventions

- Use the literal commands in each recipe. Replace `tour01` consistently with the ID printed by your launch. Commands named `drive` use the live session. Replaying the same command creates another fresh entry folder.
- For a single terminal use `npm run verify -- run <feature>`. It performs launch, Doctor, all entries, cleanup and proof retention. The feature ID or `feature/entry` after `run` replaces the placeholder.
- Use stable action attributes for input. Check translated labels, ARIA names and canvas separately. Only inspect persisted data after visible actions. Do not change storage or inject time. Reload means the same profile. A new entry means a fresh profile.
- Run `npm run verify -- list` to see the installed routes. The map includes plugin-local recipes at `plugins/<id>/verification.md`. Each reviewed package may provide `verify.mjs` and its own recipe. They are discovered together. Start with the package's user-visible entries. Add one independent browser path per entry. Leave this index, shared runner and CI unchanged when contributing a new plugin.

## Features

| Feature | Required entries | Outcome |
| --- | --- | --- |
| [language](language.md) | every playable city, desktop, compact keyboard and portrait touch | Switch languages via three menus. Check settings, reload, accessibility names, map controls and the guide. |
| [selection](selection.md) | every playable city | Read the configured edition, preview and upcoming status. Check map isolation. |
| [geography](geography.md) | every standard survey | Walk, zoom, reach authored places and download the matching map. |
| [atlas-platform](atlas-platform.md) | Hong Kong and Singapore in all three languages | Follow surveyed roads, see contributed aircraft pins and read the placement's lamp hint. |
| [arrival](arrival.md) | button, Enter and touch in every playable city | Start on the street and open the atlas. |
| [map-data](map-data.md) | title and atlas in each playable survey | Read attribution and receive a valid, independently readable archive. |
| [districts](districts.md) | Every public district ID, including `quayside` | Check the declared map, enabled activities and reload in each contribution. |

## Plugin journeys

`npm run verify -- list` prints the installed entries from each package. Read the matching `plugins/<id>/verification.md`, then run its whole feature. Keep English, Simplified Chinese and Traditional Chinese cases distinct. Check feedback, exit, re-entry and isolated records in each participating city. [Driver conventions](../../../../docs/plugin-proof.md) explain the live control helpers, state observations, ownership and recipe checks.

## Regional scenery journeys

Run `npm run verify -- list` to find the scenery journeys in your edition. The list prints each recipe path. For example, run `CITYPATCH_MOTION=1 npm run verify -- run jewel-gallery` to capture the L1 approach and B2 walk in Jewel.

Place a reviewed `<feature>.mjs` and `<feature>.md` in `tools/verification/regions/<city-id>/`. The folder identifies the starting city. The module exports `{entries}` by default, with a `drive(ui)` per entry. Set `needsPlugins` on the group or entry for any optional gameplay it exercises. Import optional plugin code only inside a journey that declares the dependency. The CLI and CI use the same list. Gameplay contributors keep using the owning plugin's recipe.

## Proof and gaps

Run every listed entry before calling the whole feature verified. Report feature/entry, exact command, build ID, observed state, side effects, evidence path and cleanup. Mark omitted entries unverified. Record failed preconditions, stand-ins and untested effects. A blocked route stays blocked until it can actually be played. No screenshot-only, simulation-only or final-state-only pass.

Close with `npm run verify -- cleanup tour01` on success or failure. After successful drives pass the claimed feature IDs to `npm run verify -- evidence tour01 arrival`, replacing `arrival` as appropriate. Use `all` for full coverage. Read the trace and images that survived teardown. Receipt checks on a partial run do not cover the other entries.
