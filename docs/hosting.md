# Static delivery and release checks

[Play the public preview](https://citypatch.sinmaystar.workers.dev/) · [Production manifest](https://citypatch.sinmaystar.workers.dev/release.json) · [GitHub Actions](https://github.com/sinmaystar/citypatch/actions)

The preview runs on [Cloudflare Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/). The maintainer deploys a reviewed public build using the Cloudflare CLI. A push to GitHub runs checks. It does not publish to Cloudflare. The optional Actions release job has separate approval requirements. Forks should configure their own Worker name and routes. Use the [rights checklist](../RIGHTS.md) before public distribution.

## What is served

| Command | Destination | Use |
| --- | --- | --- |
| `npm run build`, then `npm start` | `dist/` on 127.0.0.1:4179 | Public multi-city edition. `npm run dev` does both. Set `PORT` to change the local address. |
| `npm run studio -- quayside` | A disposable, watched district on 127.0.0.1:4182 | Fast work on one district. Rebuilds on edits. `--private` includes local overrides. |
| `npm run dev:private` | `test/output/private/` on 127.0.0.1:4181 | Local models and private home plans. Never upload. |
| `npm run verify -- run all` | Per-run public tree on a random loopback port | Browser proof from a fresh profile per entry. Removes scratch, keeps proof. |
| `npm run simulate -- sg-passport rehearsal` | Temporary instrumented build, isolated port | Diagnostic fixed-step tour. Cannot establish real-time input or visuals. |
| `npm run test:loading` | Existing production `dist/` on a disposable port | Desktop and touch fault injection. Delays the main bundle, fails one district request and interrupts a model download. Checks recovery, cancelled travel and shared requests. |
| `npm run test:offline` | Root `index.html` and `Singapore-Data.zip` | Single-file Singapore build, tested without network. Keep the two files together. Too large for this static deployment. |

Only `dist/` is a website candidate. The first playable city in the configured edition owns `/`. Other playable cities use `/<id>/`. Announced cities receive a card only. The default checkout serves Singapore, Hong Kong and Quayside. Use `CITYPATCH_CITIES=hong-kong npm run build` to generate a single-city web edition. [Wrangler configuration](../wrangler.jsonc) uses automatic trailing slashes with no fallback for missing assets. [Headers](../tools/build/headers.txt) make hashed assets immutable and revalidate entry documents. The local Node server is for development. Its handling of redirects, content lengths and byte ranges can differ from the edge.

### Checking phones

Desktop touch emulation tests input. An iPhone user agent also selects smaller WebGL buffers and texture downloads. For an independent check open the production URL in Safari on a simulator or device, start from a fresh tab and wait for the first playable frame. Tap the map, choose a distant indoor destination, travel back and reload. Keep both street frames, the indoor scene, the navigation count and any browser crash log. Identify the OS, browser, device or simulator, and the release in `/release.json`. A simulator has different memory limits from a physical phone.

The compact Singapore build uses a separate surface raster, shared skyline meshes and the nearest monument’s fine geometry. Changi’s collision and floor plan are available immediately. The airport vertex packets arrive on approach or before fast travel. On first arrival check that `model-jewel-*.bin` and `model-airside-*.bin` are absent at Merlion Park, appear once on the way to Jewel and do not repeat on return. The full desktop assets remain in the public build.

A tab that was terminated during startup can recover to a translated prompt. This short-lived check uses session storage when available. It never clears a save. `npm run test:loading` injects a prior interruption locally, checks that the map stays unloaded, and taps Retry. Keep this fault test distinct from an observed browser termination.

### Singapore diagnostics

The [simulation owner](../tools/simulate.mjs) makes a new instrumented pack and closes its own HTTP server. Use the commands below from the project root. Change capture tags on each run. Older art notes may mention private HTML. Full game captures now use this same temporary site. Offline reports and isolated mesh viewers remain separate.

| Question | Example | Inspect |
| --- | --- | --- |
| Is a vehicle's nose or door geometry wrong? | `node test/sg-cars-play.mjs study-a 1280 altis gallery-front,door` | `test/output/sg-cars/study-a/` |
| Does the driver clear the door? | `npm run simulate -- sg-cars-play study-b 1280 altis entry 5` | Frame sequence, door angle and joint positions |
| Can the player walk from T3 through the hotel to the Rain Vortex? | `node test/sg-build-inn.mjs route-a 1248 --atrium` | `test/sg-build-output/inn-route-a/walk.json` and camera pairs |
| Did a landmark disappear? | `npm run simulate -- sg-street-game block-a 1104 featured=0 spot000` | `test/output/sg-street/block-a/` |
| Is the net stable as the fish emerges? | `npm run simulate -- sg-fish-play 1280 bedok,bay,motion` | Default `test/sg-fish-output/`. Set `SG_FISH` to preserve separate takes. |

Only an explicit car motion variant containing `study` uses the local `coach.py --study` mesh and catalogue. Leave it out on a fresh checkout. A diagnostic can move the actor or change the clock. To assess a player path start [a production session](../.agents/skills/verify-citypatch/SKILL.md) instead.

Run `npm run simulate -- sg-landings` to test the collision volume at initial atlas entries, including plugin destinations. The report in `test/output/landings/probes.json` covers the initial scene. Confirm travel, the interaction, its exit and a retry using production controls.

### Integrity and limits

`release.json` records the channel, city pages and per-file digests. Its ID hashes the canonical release record. `manifest.json` enumerates runtime assets and byte sizes. The [checker](../tools/build/check.mjs) enforces an exact inventory, a production channel, hashes, link targets, source attribution and a readable map download. Missing files, unlisted outputs, altered bytes and mixed channel builds must fail. The [site writer](../tools/build/site.mjs) caps files at 25 MiB and count at 20,000 in line with the [Workers limits](https://developers.cloudflare.com/workers/platform/limits/). Recheck these limits and the [static headers rules](https://developers.cloudflare.com/workers/static-assets/headers/) before changing hosts or plans.

The [browser probe](../tools/verification/startup.mjs) records completed same-origin requests, transfer bytes, body bytes and time to a usable title in each fresh localhost profile. Singapore allows 80 MiB through the enabled start button. Other cities allow 120 MiB. The probe checks all local `/assets/` paths for duplicates, including both hash formats. This is a regression guard, not a claim about production throughput. Inspect the resource timeline before raising it. The [Singapore packer](../cities/singapore/mesh-packets.mjs) rearranges Blender records into byte planes before compression. It requires a byte-for-byte round trip through the game decoder during **every** build. Authored meshes and the map source ZIP stay untouched. The on-disk release includes other cities and downloads.

The map archive is built from [an explicit list](../cities/singapore/geo/distribution.json). A source dialogue combines checked binary parts on request. `/survey.html` supplies the manual method. Reproduce the [download from both entry points](../.agents/skills/verify-citypatch/features/map-data.md). City play should never fetch the entire download automatically.

## Rehearse locally

Use the locked Node version, Chrome or installed Playwright Chromium. Run these serially in a clean checkout without changing refs or rebuilding the candidate in another terminal.

```sh
npm ci --ignore-scripts
npm run check
npm run test:regional
npm run test:installations -- --player
npm run test:editions
npm run check:edge
npm run test:studio
npm run verify -- run all
npm run test:offline
npm run simulate -- sg-passport rehearsal
npm run test:junctions
npm run simulate -- sg-commute 117 14 82 23
```

[The local edge check](../tools/cloudflare.mjs) copies just the candidate and configuration to scratch. It starts Wrangler in an isolated home with a restricted environment and no account credentials. Review `test/output/cloudflare/<id>/report.json`, `dry.log`, `dev.log`, Node network traces and browser images. It runs a package dry run followed by `dev --local`. It checks files and refs, tests real redirects, headers, asset bytes and denied paths, then loads each city in Chromium.

This is **not an offline operation**. In local rehearsals Wrangler queried the npm registry, wrote logs and produced a stub worker and source map in scratch. The observer records Node requests and connections. It is not a packet capture of all native subprocesses. The local runtime can answer a Range request with a full 200 response. The check verifies actual bytes for both 200 and 206. No authenticated upload, DNS, production cache, account policy, deployed range behaviour or rollback is tested here.

## GitHub Actions

[CityPatch workflow](../.github/workflows/quality.yml) · [locked setup](../.github/actions/prepare/action.yml) · [Dependabot](../.github/dependabot.yml)

- Every pull request runs the secret scan, repository checks, production build, matrix discovery and regional tests. A draft reports `Draft checks` only. Mark it **Ready for review** to run the full suite on that revision. New commits on a ready PR run the full suite again. Returning to draft cancels superseded work on that PR.
- Ready pull requests, merge queue entries, pushes to main and manual dispatch require `Quality`. A dynamic matrix selects every feature from [the executable map](../tools/verification/features.mjs). [Batches](../tools/verification/matrix.mjs) contain up to three journeys from the same feature. Every entry runs exactly once, with a separate proof directory and the required build release ID. To replay a batch, get its entry list from `node tools/verification/matrix.mjs` and pass the listed `feature/entry` values to `npm run verify -- run`. Three parallel [creator workflows](../.agents/skills/verify-citypatch-studio/features/README.md) test recovery from private edit failures, both layout exports and multilingual walkable drafts. Reproduce one job with `npm run verify:studio -- run reload`, `layout` or `language` as its last argument. All three are required by `Quality`. Running Blender is a separate trusted local check. Evidence is retained for five days. Treat evidence as potentially sensitive even when the game data is public.
- Each composition job runs one of five disjoint partitions. For a local replay of one runner use e.g. `npm run test:editions -- --shard 2/5`. The default command runs all partitions together.
- Main pushes and manual dispatch also run the offline edition, the full Singapore simulation, 32 junctions (2½ minutes of traffic each) and four driving phases. Inspect `test/output/commute/<timestamp>/report.json` for the ground track, nearby queues, stops, impacts and idle credit. To try all eight phase offsets, omit the delays in `npm run simulate -- sg-commute`. The aggregate status `Quality` requires applicable jobs to succeed. Require the GitHub Actions check `Quality` for pull requests into `main`. Enable review for workflow and lockfile changes. Actions use commit pins, read-only contents permissions and no persistent checkout credentials. There is no `pull_request_target` path.
- Manual main runs retain a website candidate for three days. Publishing requires a **manual** main dispatch with `publish` selected and repository variable `CITYPATCH_RELEASE_ENABLED=true`. Keep the variable unset during development. Before enabling, configure the `production` environment with branch restrictions, required reviewers and restricted `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` environment secrets. Verify that environment protection is actually available and active. An environment name alone does not require approval.
- The release job checks out tooling inputs only. It installs the lock with lifecycle hooks disabled, downloads the selected artifact ID, verifies the manifest and checks every byte without running the site. Only its last command receives Cloudflare credentials. Review the exact SHA, release ID, evidence, licence offer, token scope and changes to deployment tools before approving. If any of these differ, stop the release.
- Keep the prior deployed version available for each release. Verify that the public `release.json` matches the approved build. Check the city entrances, asset caching, a bad URL, on-demand download, persistent progress and input on a real device. Record the observed version and rollback target. On a fault disable further releases, restore the reviewed previous deployment through the maintainer's Cloudflare controls and repeat the live checks.

See [GitHub Actions security](https://docs.github.com/en/actions/reference/security/secure-use), [environment protection](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments) and [Cloudflare external CI](https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/).

[线上预览](https://citypatch.sinmaystar.workers.dev/)由维护者使用 Cloudflare 命令行发布，只交付公开构建的 `dist/`。合并检查为 `Quality`。推送代码不会自动发布游戏。上线后需核对公开清单、实际入口和缓存规则，保留可回退的版本。
