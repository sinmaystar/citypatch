# 地面战术

Combat equips the existing avatar with the carbine, rifle, blade and fists. It owns weapon timing, animation input, telegraphing and movement for guards, projectiles, impact effects, offshore objectives, and the training record. The engine provides avatar poses and walking, terrain, rays, focus, audio, stage ownership and plugin save isolation.

## Add it to a city

Enable the plugin in the city and add a site if it has an authored training range. The plugin also supports the weapons and training controls without a station. A configured station needs an origin, activation distance, console, relay targets and guard placements. Target and console coordinates are offsets from the origin. Set site height to the walking surface if the training range is elevated or over water.

The optional reviewed `offshore-training` layer supplies authored render meshes. The plugin installs the collision blocks from the station configuration. Other cities can supply the same layer shape or use the standard relay, fuel drum and console models. Disabling combat removes the weapon actions, stage, destination, collision volumes and event endpoints.

## Interactions between plugins

- `combat.targets` accepts `{origin,range}` and returns public target positions, aim points, health, maximum health, kind and radius. Positions use metres in the current map frame.
- `combat.hit` applies finite, positive damage by target ID with an optional hit position, force and impact style.
- `combat.range` accepts a ray `{origin,direction,range}`.
- `combat.shell` accepts `{origin,direction,tracks}` and returns `{reload,ready,launched}`. Query with an empty object to inspect readiness. Each track pressure plume receives a position and velocity.
- `effects.skyburst` announces a ground explosion by position. Relay and guard damage is settled by combat.

The station can learn the current aircraft's flight mode through the optional `aircraft.telemetry` channel. Standard vehicle contacts update opponents using the body description provided by the physics interface.

## Checks

Run `npm run test:plugin -- combat`. The [player routes](verification.md) use a production build. The module and pose tests can run without installing Singapore.
