# Verify 履带驾驶

## Sub-features

Board the parked tank or call the dispatch vehicle. Drive forward and brake, operate the gunner sight, fire and let the cannon reload. Leave and confirm the movement or touch controls return to walking.

## How to get to it (user POV)

Start Singapore and select 坦克 in the atlas. The parked hull at the offshore range is within reach. Use E or 互动 to board. On desktop, 9 calls a tank. On touch, open 载具 and tap the illustrated 坦克 card. The notification and new proximity prompt confirm it arrived. Use W or the stick to move, Space or 制动 to stop, and hold K, the right mouse button or 放大 to look through the optic. Use J, the left mouse button or 开炮 to fire. Wait for 就绪 and then get out.

## Driving it with Playwright

Preconditions:

- Use a fresh production session with Singapore and the tank plugin enabled. Follow the [verification controller](../../.agents/skills/verify-citypatch/SKILL.md) for launch and Doctor. Run `npm run verify -- run tank` for the complete isolated proof.
- Run `npm run verify -- drive tour01 tank` or use a single route below.
- `npm run verify -- drive tour01 tank/keyboard` boards the atlas tank, drives, brakes, zooms, fires, waits for reload and dismounts on keys alone.
- `npm run verify -- drive tour01 tank/pointer` summons with 9, holds the right mouse button to zoom and fires by clicking the canvas.
- `npm run verify -- drive tour01 tank/touch` checks the illustrated dispatch card, stick, brake, scoped fire using two held controls, and removal of tank controls on exit.
- Cancel the first entry and check that the player is back on foot. Compare `mount-cancelled`, `mount-transition` and `boarded`. The ready speed and driving controls should appear once the rider reaches the hatch seat. Set `CITYPATCH_MOTION=1` to retain the actual browser frames.
- Read `effects.speed`, `effects.shell` or `effects.dispatch` where available and inspect the paired frames. Check track contact, the loading gauge and centre of the reticle. After cleanup run `npm run verify -- evidence tour01 tank`.

## Gotchas

Dispatch needs clear dry ground wide enough for a tracked hull. Both sides may be blocked when leaving. Confirm the labelled exit prompt disappears and movement controls return. For a live training objective, use the gunner view to put its etched centre on relay A at the offshore range, fire once, and confirm the relay counter changes. Record this separately from reload feedback. Touch emulation covers browser input events.

Run `npm run test:plugin -- tank plugins/combat/combat.test.mjs test/sg-people-optical.mjs` for deterministic drivetrain, compound collision, muzzle cover, optic transients, reload, combat targets, barrel recovery, delivery and safe exit checks. These tests need no installed city packs. Run `node test/sg-people-contact.mjs` to check the cupola opening and both soles against the footrest mesh.
