# Road transit

Ride across Xi’an on a simulated section of the 611 or take the fictional Y1 sightseeing line from Beidajie through Yongning Gate to the north plaza of the Giant Wild Goose Pagoda. Both have separate return services. These are game routes. Stop positions, lights and running times are approximate.

Open the map and choose a boarding stop, or walk to its green shelter. Use **E** to wait for a bus and again to board. If a coach is already at the platform, board straight away. Turn the camera to look around. **Space** switches between the windscreen and left window. **F** requests the next stop or cancels that request. At a stop, **E** gets off. While moving, **E** skips ahead to the next platform and gets off there. Touch players have the same actions on the control deck. Stay aboard for another stop by leaving the bell off.

The atlas records completed trips. The current city's save holds the count, most recent route ID, platform IDs and distance in metres. A completed trip also emits `travel.ride` with `mode: 'bus'`, `station` and `metres`. An interrupted ride awards nothing. Taxis and private cars are ambient traffic. Player vehicles belong to their own providers.

## Supply a city

Enable `road-transit` in the city's plugin settings and supply the read-only `urban-roads` scenery layer. Keep the separate `traffic` package disabled in this edition.

- `cell(i,j)` returns the drivable ways in a 64 m cell. `way(index)` returns the same object by survey index. Each way has alternating x and z coordinates in `points`, metric `width`, a total `lanes` count, an optional `usable` count from the right kerb for narrow one-way carriageways, survey `type`, `name`, and flags `oneWay`, `bridge` and `ring`. The first point leads in the legal direction of travel.
- `roadY(way,x,z)` supplies wheel contact heights on that deck. `obstructed(x,z,height)` checks for a structure at street level. `signal(x,z)` reports a surveyed light and `signalPhase(x,z,yaw,time)` returns green, amber or red at game time in seconds. Yaw zero faces north.
- Set `config.name` to the operator name and `prefix` to the local plate prefix. Each directed entry in `lines` needs an independent `id`, a public `number`, a sequence of `ways` and an ordered list of `stops`. A way reference is `[index]` or `[index,firstVertex,lastVertex]`, with either or both optional zero-based endpoints. Both endpoints are included. Give a route enough road before and after its stops for a 10.5 m coach.
- Each platform is a distinct site to the right of the lane. Its `heading` follows the road, `yaw` sets the arrival view, `y` selects the walking surface, `label` names the stop and `name` distinguishes the route and direction on the map. The final stop accepts arrivals only. Keep shelter volumes clear of trees, walls and parked vehicles. Translate names and labels in the city plugin catalogs.

The simulation follows shared street vertices, keeps traffic on the right and checks vehicle bodies on the current deck. Cars outside the neighbourhood are recycled. Local demand and the player's actions determine headways. Three mesh levels share a fleet archive, instanced paint and lights. Beyond them, a low-polygon body keeps the same driver, dimensions, route and brake lights. Coaches have a detailed cabin and a distant exterior. The red and cream Y1 and the teal 611 carry their destinations at the front, rear and kerb side. The layer supplies road observations only.

## Check an installation

Run `npm run test:plugin -- road-transit`, `npm run check:cities` and `npm run check:locales`. In a checkout with Xi’an installed, run `node test/xian-transit.mjs` to check continuous traffic and deck contact on South Street. Follow [the production verification route](verification.md) for keyboard, touch and disabled-build checks.
