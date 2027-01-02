# Road traffic

Drive or walk alongside the local traffic. Wait beneath a shelter, hail a taxi from the kerb, board when prompted and look around the cabin. A double-decker offers an upper-deck view with Space or the matching touch button. For a signed bus, F or the touch bell requests the next stop. For a taxi, put a waypoint on the atlas before boarding. The car follows locally connected roads and brakes at the destination. Use E or 互动 to request a kerbside exit. Scheduled shuttles stop only at their authored bays.

## Install and configure

Enable `traffic` through the city’s normal plugin selection. The `street-network` layer supplies the signed graph, signs, stop geometry and vehicle art. A seat, side of the road, a label or an airport route belongs to the city data. Hailing, route selection, traffic flow, stop requests and alighting belong to the plugin.

- `services` holds signed route directions and stop indices. Use `way(index)`, `stop(index)` or `waysInCell(i,j)` to look up a surveyed way, named bus stop or the ways in a 64 m cell. `street(x,z,radius)`, `signals(x,z)`, `stopPoints(x,z)` and `platforms(x,z)` return read-only observations. Within a street network, the same way, stop and graph node keep their identity across lookups.
- Pass a way from that network to `roadY(way,x,z)`, `kerb(position,way)` or a lane query. Road height includes changes to the road bed. `treesNear(x,z,radius)` tests for foliage by position.
- When a street has obstructions, a city may supply `laneBlocked(way,pose,width,length,height)`. A pose gives the vehicle centre `x,y,z` and forward direction `fx,fz`. Drivers check the upcoming lane, brake before the first blocked footprint and wait for the lane to clear.
- An optional `laneHazards(left,top,right,bottom)` can rule out hazards across the entire swept path. The rectangle includes the outer corners on bends. Return false only when no point in the rectangle needs `laneBlocked`. A positive result still checks individual poses and their heights.
- `topology().spans(way)` looks up a way's forward and reverse edges. A node's `next` lists its raw adjacency. `outgoing(edge)` includes surveyed repairs where an intersection joins partway along a way. `linked(edge)`, `marked(edge)` and `restricted(history,kind,edge,next)` use the original directed topology. `route(from,to,{kind,approach,before})` returns an immutable path and the full edges needed to continue past a stop. For `approach` and `before`, use edges returned by that graph. Copy the edge list before consuming it as a vehicle queue.
- `crossingIndicator(button)` accepts a button from `signals()`. Call it without a button to clear the indicator. `assets` provides immutable model data, traffic-owned commercial geometry, shader bindings and a guest factory. The lighting adapter reads live weather and window planes through copies. It binds shared city textures for sky, ground grain and road occlusion. Treat those textures as renderer-owned assets.
- Set special registrations and livery text in `config`. A `shuttle` describes bays, signed platform names, road spans and lane offsets. Each leg starts at its corresponding bay and ends near the next; the final leg returns to the first bay. Use `arrival` for an atlas entry that stands safely beside the bay.

Traffic uses the standard avatar, camera, stage, sound, weather, navigation, physics, vehicles, events and save APIs. NPC body observations use `bodies(x,z,radius)` and are detached from the simulation. Terrain and live vehicle contact are resolved through physics. Situational figures are passed to the stage. The vehicle renderer does not manage player cars or parking. Completed rides save bus and taxi counts and travelled metres in the plugin record for the active city. Shared journey events carry the transport mode and physical distance.

## Verification

Use the [verification controller](../../.agents/skills/verify-citypatch/SKILL.md) for production evidence. For a manual keyboard pass, start Singapore, open the map and find a bus shelter or the T2 Arrival shuttle entry. Stand beneath the canopy, wait for a real bus, board, switch decks if offered, ring before the next stop and confirm the walking controls and camera after alighting. Ride past a few blocks and reopen the game to inspect trip progress. Repeat with the touch interaction and bell. For taxis, mark a connected road on the map, hail from a nearby safe kerb, board when the doors are reachable, and wait for the car to stop at the destination. Disabled builds should leave no prompts, controls, map destinations, traffic code or traffic fleet request.

The following are simulation checks. They do not establish input, rendering, or asset loading in a browser.

```sh
npm run test:plugin -- traffic
node test/sg-street-services.mjs
node test/sg-street-busstops.mjs
node test/sg-street-airport.mjs
node test/sg-street-taxi.mjs
node test/sg-street-flow.mjs
node test/sg-street-driver.mjs
node test/sg-street-contact.mjs
npm run test:junctions
```

Run `npm run verify -- run traffic` for the [production player journeys](verification.md).
