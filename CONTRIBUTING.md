# Contributing to CityPatch

A useful first change can be one room that people can walk into, one legible road sign or one improved return from a game to the street. Keep the game playable as you work. The public snapshot has no project-wide licence yet. Read [rights and privacy](RIGHTS.md) before preparing any public contribution.

## First session

Use Git, Node from [.nvmrc](.nvmrc), Python 3.9+ and Chrome with WebGL 2. In the checkout run

```sh
git status --short --branch
node -v
cat .nvmrc
npm ci --ignore-scripts
node test/launch.mjs
npm run studio
```

If the browser probe fails, install Chromium with `npx playwright install chromium` and set `CITYPATCH_BROWSER=chromium` in that shell. The default workspace opens Quayside at a loopback address printed by the studio. Try a front door. Edit the name of the district, observe the reload prompt and revert only your experiment. Stop with Ctrl+C. `npm run dev` builds the full game. Start a separate worktree for parallel work and install dependencies there too. Never point tests at another person's server.

## Decide what to change

- Reproduce the issue from a player or creator entry. Record the city, route, browser, viewport, save preconditions and first wrong behaviour. Keep a small failing case. For a visual issue also record time, weather, view direction and close, far or moving reference frames.
- Describe one observable outcome and its owner. A small fix needs a short plan. For changes crossing the [architecture](docs/architecture.md) include affected inputs, save boundaries, failure cases, a rollback and how success will be demonstrated. [The first decision record](docs/decisions/0001-platform.md) is an example.
- Read [AGENTS.md](AGENTS.md) and the affected entries in the [verification map](.agents/skills/verify-citypatch/features/README.md). A coding agent and a human use the same public interfaces and acceptance rules.

| Kind of contribution | Start with | Check the result |
| --- | --- | --- |
| [District](docs/cities.md) | `npm run city:new -- new-harbour 新港` | `npm run check:cities` and `npm run verify -- run districts/new-harbour` |
| [Blender building](docs/blender.md) | `npm run model:new -- paper-house new-harbour clay` in that district | `npm run model:check -- models/paper-house`, city check, affected district and door routes |
| [Activity](docs/activities.md) | Narrow factory, city opt-in, clear input and exit | Contract tests, interruption, reward, reload and affected journeys |
| [Singapore](Singapore.md) | Regional owner, physical references, baseline | `npm run test:singapore`, production journeys and targeted simulations |
| [Studio](.agents/skills/verify-citypatch-studio/SKILL.md) | Drag, export and walk a draft, recover from broken edits | `npm run test:studio` and, on a reviewed source checkout, `npm run verify:studio -- run blender` |
| [Delivery](docs/hosting.md) | Reproduce a public build in a clean checkout | `npm run check:edge`, `npm run test:studio`, `npm run test:offline` and data download |

## Contribute a plugin

Read [the plugin API](docs/activities.md), [catalog ownership](docs/languages.md), [production journeys](docs/plugin-proof.md) and the [browser skill](.agents/skills/verify-citypatch/SKILL.md). Record the starting commit. A plugin addition fits in one directory and new city-specific JSON settings and labels. If an existing hook is insufficient, describe the missing capability separately. Keep configuration declarative, all rewards and state inside the plugin and every new translation beside its owner.

Use `npm run verify -- list` to inspect automatic discovery. For a new activity run `npm run check:contribution -- <base> <id> <city> [<city> ...]`. Check the whole change, including untracked files, before review and after committing. Review JavaScript before executing it. Always run `npm run check:locales` and `npm run check:cities`. A reusable plugin needs an actual player journey per supported city and locale. Include keyboard and touch, feedback, return to foot, reload, isolated records and an edition in which the controls disappear. Verify language by reading player-visible words separately from selectors used for input.

Use `npm run test:plugin -- <id>` for the package's own tests. It also runs nested test files with a predictable fixture language. For the player route use stable actions, test the language independently and try the same plugin in a second city without clearing the profile. Record what you read, defects observed and changes made in your handoff. Include the final commit and retained evidence ID.

Check the arrival before you move the camera. Test a narrow phone as well as a wide screen. Confirm the name, the prop and a route past it are visible. Aim the camera toward the setting, and test the same spot with neighbouring activities installed. Check the actual contact area of your prop, including any rotation and offset. The standing position can be dry while one corner of a cabinet is in the water.

A key belongs to the current activity. After disabling your plugin, a different activity may own the same shortcut. Check what responded, leave it, and look for a missing entry, controls, writes and network requests from the disabled activity. The [two independent contributions](docs/reviews/contribution.md) have examples of failures and fixes.

## Before review

Open a draft while you iterate. Each update runs the production build and fast checks. Select **Ready for review** when the change is ready for all player journeys. Further pushes to a ready PR repeat that suite. Merge manually after `Quality` passes on the latest revision.

1. Run `npm run check`. This checks the source tree, lints, runs the contract and logic tests and rebuilds the publishable website. Do not share a `dist/` writer. For a quick iteration use `npm run test:contracts` or `npm run test:plugin -- <id>`.
2. Run `npm run verify -- run <feature>` for each changed journey. For a broad change use `npm run verify -- run all`. Use [the controller](.agents/skills/verify-citypatch/SKILL.md) for named interactive sessions. Inspect the action before the result. Verify saved state after reload and open actual downloads. Evidence is inside `test/output/verification/`. Stop owned processes even on failure. Preserve failed traces and identify superseding fixes.
3. For new player-facing work add or extend the recipe and the executable driver together. Use visible labels or stable semantic selectors. Keep distinct entries for keyboard, menu and touch paths. If a journey is blocked report the exact precondition. Keep QA-only simulation separate and call out any unexercised path.
4. Examine visual changes in the browser at native resolution. Check silhouette, material scale, camera clipping, temporal shimmer, moving limbs and contact with the ground. Compare with named references. Verify the art on hardware. Software rendering is useful for interactions and too limited for fidelity sign-off.
5. Review `git status --short`, `git diff --stat`, `git diff --check` and the actual patch including new files. Make small local commits that explain the player outcome. For each new media file include the source and digest in its local `MEDIA.json`. Exclude personal locations, credentials, outputs and copied imagery. The [review template](.github/pull_request_template.md) records results, simulation boundaries and residual risks.

For platform changes run the [installation tests](test/fixtures/README.md) and `npm run test:editions` from a **local commit**. The latter builds empty cities, merges independent contributions and compares plugin editions. To reproduce one CI shard use `npm run test:editions -- --shard 2/5`. A shard covers only part of the suite.

## Review the review

Ask an independent reader to reproduce an entry from the written guide. Compare their commands, diff, proof and cleanup with the expected outcome. If they needed hidden knowledge, fix the guide or command. A deterministic mistake belongs in a narrow test. A repeatable player journey belongs in the skill. A judgement about realism needs reference material and an actual reviewer. See [the retrospective](docs/reviews/platform.md).

## 中文速查

先复现一个玩家或作者能感受到的问题。找到负责的层，做出一个能玩的改动。执行 `npm run check` 并按[验证地图](.agents/skills/verify-citypatch/features/README.md)走实际入口。看截图，检查存档和下载，关闭自己启动的实例。交接时说明通过了什么、证据放在哪里、什么只做了模拟、哪些还未验证。
