---
name: verify-citypatch-studio
description: "Verify CityPatch's local city authoring CLI, browser layout editor, private overlays and optional Blender export. Use for creator workflows, draft validation, reload, rejected edits and tool changes."
---

# Verify the CityPatch studio

Use the [creator map](features/README.md) to choose a proof. The authoring surface is an ephemeral local server, a WebGL 2 browser, a JSON layout download and an optional Blender process. For the shipping game use the [production controller](../verify-citypatch/SKILL.md) separately. A studio may contain private content.

## Launch

Run from a Git checkout using the Node version in `.nvmrc`, Python 3.9+ and `npm ci --ignore-scripts`. Use installed Chrome or `npx playwright install chromium` with `CITYPATCH_BROWSER=chromium`. Linux runners use `npx playwright install --with-deps chromium`. No account, API key, remote city data, existing service or personal model is required.

The proof is a short-lived CLI. `npm run verify:studio -- run reload` creates a temporary practice district from the reviewed Tide House starter. It opens a unique loopback port and a fresh browser profile. It uses the same studio as `npm run studio -- <district-id>`. Wait for `LAUNCH` followed by `DOCTOR` with the city, URL, enabled start label and build digest. Compilation or HTTP 200 alone is insufficient. Never attach to an existing studio. Each invocation closes its own resources.

## Doctor

Run `npm run verify:studio -- doctor` first or on any startup problem. It provisions a neutral district in a disposable studio. The probe reads its local and served manifests, checks their exact hashes, ownership through the ephemeral server handle, channel, no-store cache headers, city, source revision number of the preview, privacy flag, canvas and usable start control. It does not press Play or change inputs. Each drive repeats the probe against its own instance. If Doctor fails, resolve the fixture, browser or build error before interpreting gameplay results.

## Drive

Use `npm run verify:studio -- run language` to switch languages while retaining a layout draft. Read the [language recipe](features/language.md) and [translation conventions](../../../docs/languages.md). Inspect the editor and game separately. Run `npm run check:locales` and check the actual draft download. Never treat a fallback label as a translated result.

Use `npm run verify:studio -- run reload layout` for watched-file recovery and the public and personal layout paths. Run `npm run verify:studio -- run language` for English, Simplified Chinese and Traditional Chinese on the preview and layout editor. `npm run test:studio` is the CI alias. The browser chooses the real `街区布局` link, edits through the inspector, saves the actual browser download and enters via `从门口试走`. Rehearsals use only temporary input files. A test edits the JSON file as a creator would and observes the actual watch loop. See the recipes for controls and side effects.

For a trusted checkout with Blender installed run `npm run verify:studio -- run blender`. Set `BLENDER` to the executable path if necessary. It starts the real background editor and exporter on a copy, with factory settings and automatic script execution disabled. Review the input file and project scripts first. Never open someone else's untrusted Blender file on their behalf. The Blender run is opt-in and is absent from hosted CI. It does not verify manual mouse modelling or render fidelity.

## Evidence

Each `LAUNCH` prints `test/output/studio/<id>/`. Keep `report.json`, the PNG and ARIA pairs, actual downloaded JSON or Blender transcripts, and `receipt.json`. Inspect before, action, outcome and failure frames at native size. Require an event trace, a gameplay effect, the expected files and absence of browser errors. For the editor check changed transforms, exact public or private row scope and the source left on disk. For Blender compare the GLB digest, visible pixels, geometry and a deliberately broken export. A download toast, a successful build or a launch screenshot proves none of those alone.

Never set the player pose, insert progress, use simulation hooks or call application actions directly. The disposable process substitutes a temporary source tree for a contributor's working files. It never publishes, stages, uploads or overwrites live work. A dry run needs observed file, network and Git effects before making any claim. For real sharing or deployment this surface leaves all external effects unverified.

## Cleanup

The CLI closes its own browser and loopback server, checks the port, then removes only its generated work tree and build. Let it finish even after an expected failure. Require `CLEANUP` followed by `RETAINED` with exit zero for each successful drive. Diagnosis remains for a failed drive and must not be counted. If the process was forcibly stopped, inspect its original terminal and the printed run directory. Do not kill by name or port, reuse the profile or erase evidence.

After cleanup run `npm run verify:studio -- evidence "$ID"` with `ID` set to the printed run ID. Supply all IDs separated by spaces to verify several receipts. This rereads files, their hashes, the required views, Doctor coverage, download scope and cleanup status. Report exact commands, evidence directories, skipped entries, software rendering and remaining uncertainty.

## Helpers

The executable is `./tools/verify-studio.mjs`. Run `./tools/verify-studio.mjs help` to see the CLI. The package script `npm run verify:studio -- run layout` calls the same program. All fixture and probe modules are internal to these commands. `node test/launch.mjs` checks WebGL support. For interactive inspection use `npm run studio -- <city-id>` for any installed district. With only a survey city installed, run `npm run city:new -- my-district "My District"` first. Stop just that foreground owner with Ctrl+C.
