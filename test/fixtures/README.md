# Regional test fixtures

Use these declarations for reviewed tests that need an installed city or its configured gameplay. Put city-independent contracts in `test/contracts/`. A plugin's unit tests belong in its own package. The test runners discover those tests without a regional declaration.

Keep the declaration in `test/fixtures/<city-id>.json`. Each top-level key names a suite. Each suite maps paths under `test/` to options.

- Use `contracts` or `logic` for tests that run in `npm test`.
- Use a named group such as `mobility` for extended deterministic regression tests. Run `npm run test:regional -- --city <city-id>` or pass a group name.
- Use `diagnostics` for a direct script. Set `args` for command arguments and `env` for environment strings. Set `simulation` to `true` for a script supported by `tools/simulate.mjs`.

Use `"plugins": ["plugin-id"]` in the options when a test requires enabled gameplay. A missing city or disabled plugin produces an `OMIT` line. The runner checks the script path and declaration even when it omits the test. The underlying test still checks the actual data and behavior when selected. Put package-independent assertions in their own test when only part of a fixture needs a plugin. City folders supply data. The runners read their settings as JSON and execute reviewed scripts selected here.

Run `npm run test:installations` after committing a local candidate. The command checks out that commit into two disposable directories. One keeps only Hong Kong and the packages declared there. The other removes rail, spectacles and fishing and verifies the configuration errors produced by dangling settings. After clearing the direct references it reruns `npm run check`, regional regressions and the production graph inspection. CI runs the same command. Add `-- --player` with a local Chromium available to drive arrival using a desktop click and touch input on each production build. Reports are under `test/output/installations/`. The existing `npm run test:portable` runs the full player journey map, loading recovery and offline checks for one physically installed city.
