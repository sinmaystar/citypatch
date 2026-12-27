# 0001 · Cities as content packs

Decision for the first community release. The original island campaign remains in the maintainer’s local history at `baseline/pre-platform` (`fe4d216`). The public snapshot starts after its retirement. No remotes or accounts are required.

## What we measured before changing anything

A fresh worktree built a 242.98 MiB standalone file and a 189.35 MiB web game. The inspector reported 534 linked JavaScript modules under one flat source directory. The entry point imported the Singapore loader, street network, cars, menu and renderer together. A position within 265 m of the origin silently selected an older island campaign. Its enemies, terrain, collectibles and harbour were built even for a visit to the airport.

The traffic simulator constructed both racquet sports and afternoon tea. Map coordinates, props and completion logic lived in the same files. The browser tests driving these flows often shared a hard-coded test port, changed the simulation clock, or called internal methods. Helpful for physics diagnosis, those paths can pass when a player cannot reach a feature. The default regression suite was largely about the old campaign. A launch from a clean checkout required reconstructing an untracked download with a separate Python command. There was no CI, provenance gate, contributor guide, agent control or hosting contract.

A production JavaScript asset measured 29,773,130 bytes. A map download measured 37,386,879 bytes. Both exceeded the [Cloudflare Workers static asset limit](https://developers.cloudflare.com/workers/platform/limits/). Development captures, caches, original masters and delivery bundles substantially exceeded the runtime size. They stay out of Git. Preserve attribution and an accessible map download on a clean build.

## Decisions

1. Select a city explicitly. Select its map, place its models and opt into activities separately. A new district and an imported home must work without editing the launcher, bundler or Singapore internals. A new city must have its own progress. Carry over Singapore progress from the pre-platform build without granting it to other cities.
2. Isolate regional code. A neighbourhood test must load without fetching the island dataset. A shared activity must run on both a Singapore venue and a new map. Keep jurisdiction-specific routes, local cuisine, named monuments and calibration where the data lives. Do not pretend every bus network, interior or water show is interchangeable.
3. Author at metre scale. Static Blender exports, placement transforms and walkable space have separate checks. Exercise the public doorway with real input. Private home plans, photos, exact addresses and personal details stay local unless the contributor chooses a safe public example.
4. Retire the old island campaign from the current game. Preserve city driving, air and sea access, wildlife, fishing, sport, photography and station missions. Do not expose dead menu entries. Keep the original tag for comparing behaviour.
5. Make small checks repeatable and expensive checks explicit. Require evidence from production for user journeys, simulate many ticks for dynamics, and reserve frame-by-frame comparisons against references for visual review. Verify a clean build, its asset graph and the actual static preview before release. Publishing is a separate maintainer decision.

## Source studies and their effect

| Evidence | Choice for CityPatch |
| --- | --- |
| [OpenAI engineering retrospective](https://openai.com/index/harness-engineering/) | Boot per worktree, keep run evidence outside source, enforce dependency direction mechanically. |
| [OpenClaw repository guide](https://github.com/openclaw/openclaw/blob/main/AGENTS.md) and [Zed rules review](https://github.com/zed-industries/zed/blob/main/AGENTS.md) | A short entry point routes a task to the owning code and verification map. Only repeatable, reviewed mistakes become general rules. |
| [GitHub Spec Kit](https://github.com/github/spec-kit) | Capture a player's observable goal, a short implementation plan and acceptance scenarios before large edits. Avoid mandatory paperwork for small fixes. |
| [Three.js rendered tests](https://github.com/mrdoob/three.js/blob/dev/test/e2e/puppeteer.js) and [React Three Fiber contribution notes](https://github.com/pmndrs/react-three-fiber/blob/master/CONTRIBUTING.md) | Keep references and results distinct. A changed snapshot needs inspection. Do not silently update golden files in CI. |
| [glTF 2.0](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html), [Blender exporter](https://github.com/KhronosGroup/glTF-Blender-IO) and [Three.js GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html) | Self-contained GLB, bounded metadata, a runtime geometry check and a Blender round trip. Do not run embedded scripts in submitted projects. |
| [GitHub Actions secure use](https://docs.github.com/en/actions/reference/security/secure-use), [environment controls](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments) and [Playwright CI](https://playwright.dev/docs/ci-intro) | Secretless tests on contributor code. Reviewable pinned dependencies. A separate controlled release path. |
| [Cloudflare static assets](https://developers.cloudflare.com/workers/static-assets/) and [response headers](https://developers.cloudflare.com/workers/static-assets/headers/) | Host a bounded static tree. Cache content-addressed files. Avoid deploying a checkout, debug hooks or private models. |

The verification playbook follows the project-local output format of cstack's `create-verification-skill`. Its first reader should be able to work from a clean checkout without the original conversation or cstack installed.

## Acceptance

A fresh contributor can install, start, diagnose, test and stop a disposable build in parallel with another checkout. They can add an enterable home and choose activities via data, prove visible results and persistence, and see an actionable failure if their change breaks a contract. An independent agent must attempt a real contribution with only repository instructions. Review its diff, evidence and cleanup before adopting changes.
