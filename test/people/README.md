# Singapore people diagnostics

The people diagnostics exercise surveyed walking routes, live vehicle and scene state, and the actor meshes used by the game. Browser diagnostics use a fixed clock and may place the player or an inspection camera. Use the [verification controller](../../.agents/skills/verify-citypatch/SKILL.md) for production player journeys.

From the checkout root, run:

```sh
npm run test:singapore -- people
node test/sg-people-traffic.mjs
node test/sg-people-aisles.mjs --strict
npm run simulate -- sg-people-passengers SouthernIslands
npm run simulate -- sg-hunt-play StreetMotion 1024 sidewalkDefaultTurnMotion
npm run simulate -- sg-hunt-play CourtScoop 1024 basketScoopMotionStrict
npm run simulate -- sg-hunt-play PortraitExport 1024 socialPortrait
```

The simulations own their loopback server and browser context. Ferry states and frames are under `test/output/sg-people/SouthernIslands/`. The other browser traces are under `test/output/sg-hunt/<tag>/`.

Replay or inspect the captures separately:

```sh
node test/sg-people-push.mjs StreetMotion --strict
node test/sg-people-start.mjs StreetMotion --strict
node test/sg-people-strike.mjs StreetMotion
node test/sg-people-court-film.mjs StreetMotion --encode --realtime
node test/sg-people-court-film.mjs CourtScoop --encode
node test/sg-people-prints.mjs PortraitExport
```

Film and print export require FFmpeg. The Blender and BVH references and the finished review book use separate reference or capture files from the [people art review](../../design/SG-PEOPLE-REVIEW.md).
