# CityPatch · start here

CityPatch is a local browser game and a toolkit for making places. Players choose English, 简体中文 or 繁體中文 in any city. The same contribution path serves people and agents. Start with [Contributing](CONTRIBUTING.md) and the guides relevant to the change. No chat history, external agent skill or account is required.

## Establish the baseline

- Run `git status --short --branch` and record `git rev-parse HEAD`. Preserve other edits, existing evidence and player data. Use a separate checkout when another writer is active.
- Install Node from [.nvmrc](.nvmrc), Python 3.9+ and `npm ci --ignore-scripts`. Run `node test/launch.mjs`. With bundled Chromium use `npx playwright install chromium` and `export CITYPATCH_BROWSER=chromium`. The [player verification skill](.agents/skills/verify-citypatch/SKILL.md) describes browser choice, ownership, readiness and teardown.
- Describe an observable outcome, a starting state and what would disprove success. Reproduce a bug before changing it. Keep an end-to-end route playable while iterating. Read the [feature map](.agents/skills/verify-citypatch/features/README.md) and affected recipes before editing a user path.

## Find the owner

| Change | Where to work |
| --- | --- |
| New activity or local interaction | [Plugin guide](docs/activities.md) and [verification](.agents/skills/verify-citypatch/SKILL.md). Own `plugins/<id>/`, an enabling JSON per city and each site's optional city translations. |
| Language | [Translation guide](docs/languages.md). Use the owner's catalogs, stable IDs and formatted parameters. Missing translation warnings fail play verification. |
| New block, route, placement or survey | [City packs](docs/cities.md) and [survey import](docs/surveys.md). The edition selects home and each pack declares its release status. Preserve attribution and downloaded data. |
| Walkable Blender home | [Blender](docs/blender.md) and the [Studio verification skill](.agents/skills/verify-citypatch-studio/SKILL.md). Keep personal work in `.local/`. |
| Shared platform | [Architecture](docs/architecture.md), `src/engine/`, `src/models/` and `src/client/`. Use capabilities and typed contributions. Every city is optional. |
| Singapore landmarks | [Singapore](Singapore.md) and `cities/singapore/`. The presentation owns scenery, geometry and spatial queries. Gameplay belongs in plugins, including local experiences. |
| Build or hosting | [Delivery](docs/hosting.md), `tools/build/` and [.github/workflows/quality.yml](.github/workflows/quality.yml). Review [rights and privacy](RIGHTS.md) before public distribution. |

## Keep contributions independent

A new plugin brings its own code, art with local `MEDIA.json` provenance, three catalogs, tests, README, `verify.mjs` and `verification.md`. Discovery, map offers, touch controls, prompts, UI, saves and CI are shared services. Use them via the published hooks. No central list, host callback, city runtime edit, shared test change or game object is needed. Each city opts in through data. If a capability is genuinely missing, identify the boundary and propose it separately. Never introduce a private adapter or old-name lookup.

Choose visibility and geometry appropriate to the setting. Use `npm run check:cities` and `npm run check:locales`. For a new package, check its actual scope with `npm run check:contribution -- <base> <id> <city> [<city> ...]`. This reads Git without importing plugin code. Review untrusted changes before running build hooks, tests or Blender scripts.

Keep the coordinates of a new landing and the footprint of its model separate. Check both against the floor and compare both in the first frame after travel. For consecutive actions, wait for a visible state change specific to the action, including in translated text. See the [independent contribution review](docs/reviews/contribution.md).

## Finish with evidence

1. Run the focused test, e.g. `npm run test:plugin -- rail`. For regional work use `npm run test:regional -- --city <id>` and the [fixture guide](test/fixtures/README.md). Use `npm run test:studio` for authoring. Run `npm run check` before handoff. For platform changes test a committed checkout with `npm run test:installations -- --player` and `npm run test:editions`. It rebuilds `dist/`. Keep one writer per checkout.
2. Find the installed routes with `npm run verify -- list`. Drive the affected production feature with `npm run verify -- run <feature>`. New cross-city play needs separate entries for each enabled city and language, keyboard and touch where applicable. Check the visible result, exit to walking, reload, unchanged unrelated progress and the on-screen translations. Prove city isolation within one profile. Separate fresh profiles alone cannot show that one city leaves another intact. Keep a disabled-edition check for optional art and code. Update only the owning recipe and driver together.
3. Inspect frames at native resolution and zoom. Compare named references, motion, collisions, occlusion and adjacent views. Record viewport, lighting, browser and limitations. Use `CITYPATCH_MOTION=1` for journeys that record motion. A fixed-step simulation is useful diagnostic evidence. Keep it separate. Never use QA globals, injected saves or clock jumps for player proof.
4. Always clean up sessions you own. Preserve successful and failed proofs. Verify `RETAINED`, inspect the files under `test/output/` and review the diff, new files and `git diff --check`. Commit locally when requested. Verify the committed source and report the revision, actions, outcomes, evidence paths and omissions. Never publish or deploy as part of local verification.

When a review exposes a repeatable mistake, add an executable check or an observable player journey. [Past failures](docs/reviews/platform.md) explain why these checks exist.
