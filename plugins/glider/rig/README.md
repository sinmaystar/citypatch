# Starwing rig

`mountFlightRig(ctx, read)` mounts the pack and its pose binding on the avatar's back. Supply a reader of the plugin's current `thrust`, `gliding`, and `launched` values. Call `afterPose(dt, player)` after the avatar has been posed. The second argument supplies only airborne, seated, and swimming conditions for the fold animation. Call `dispose()` when the plugin unloads to remove the pack, pose binding, and effects.

The attachment pose binding can preserve the airborne pose around kerbs and stop seat transfers during launched movement. Its per-frame contribution can adjust local torso and hand targets, supply leg angles, or hide carried props. The actor still solves ground, vehicle, and foreground tool contacts. The binding releases together with its attachment. Cockpit mask and aircraft seat poses belong to the aircraft rig.

Run `npm run test:plugin -- glider` for animation and attachment lifetime checks. Run `npm run verify -- run glider` for the production launch, glide, and landing journeys. Run `npm run test:plugins -- singapore glider` in a committed checkout to verify a Singapore build with the glider disabled.
