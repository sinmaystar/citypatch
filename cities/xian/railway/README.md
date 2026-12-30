# Trains above ground

The [map notes](../sources/README.md#elevated-metro-stops-the-gaoxin-skyshuttle-and-toll-plazas)
describe the regional OpenStreetMap extract, surveyed platforms and entrance
records. Six pairs of routes follow the two running lines. They cover the
Gaoxin SkyShuttle, Line 3, the western and eastern portions of Line 5,
Line 10 and Line 14. A stop on an underground section belongs to the rail
activity. The open-air simulation stops at the tunnel mouths.

## Track geometry

A short transition replaces the corner where successive survey chords
change direction. Nearby tracks are compared in cross-section. The fit
preserves the connections at a turnout, the station axes and the attachments
to underground ways. Each pair shares a grade where possible. The rise
over roads, the shift of individual tracks, pier positions, portal enclosures
and turnout curves are estimates. Portal road flares are encoded as complete
replacement polylines in the lane corrections. An index of −1 before the
first coordinate distinguishes these from individual node adjustments.

Each terminal crossover uses a pair of points on the two mains. At the
two shuttle ends the train passes the last stop before reversing. At
Chuangxingang and Zhaohuiguangchang it changes direction at the platform.
A train that leaves the visible system through a portal returns from below
ground after a gap. The six operating cycles are independent.

## Gaoxin SkyShuttle entrances and the eastern bend

Each of the 18 stops has two street approaches. The A entrance at Yuhuazhai
follows OpenStreetMap node 12124527998 within 2.5 m. Both Ziwei Tianyuan Dushi
approaches use nodes 14152789227–28. Both Shidai Guangchang approaches are
within 1 m of nodes 14156261616–17. Street clearance and canal banks determine
the other 31 locations. The entrance letters at those stops, bridge spans,
shelters and gates are estimates. A small building at the Ziwei entrance
is represented by the new station structure. At Xichao and Tiangu Silu the
opposite access is across the canal.

From the platform at Shidai Guangchang the [train photograph][bus] shows a
continuous bend. The tracks on ways 1205394629 and 1239652834 join the long
chords east of the stop with a curve tangent to the platform. The four
survey points near the curve are within 20 cm of the model in plan.
Run `node test/xian-trains.mjs` to check this, the curve direction, the
stair footprints and 7,488 steps from the street towards the ticket gates.

The photograph also shows a canted car on the curve. In the game the
two wheel paths and bodies share cross slopes derived from local
curvature, capped at 87 mm across the 1.22 m track. This is a visual
estimate at the typical tight-curve speed of 11 m/s. The bank tapers to
zero by the boarding zone and stays level across both crossovers. The
motion tests bound the change in angle and check both sides of each stop.
The collision hull follows the middle of the leaning body. Its roof
surface remains flat across the width.

## Operating assumptions

Six 19 or 19.5 m metro cars occupy 115 m, including couplings. The shuttle
has two 7.5 m cars. The model uses a six-car example throughout Line 10.
A [report before opening][ten] mentions both four and six. Neither that
choice nor the shuttle formation represents an inventory of the fleet.

The speed profile limits lateral acceleration through bends. A forward
traction pass and a backward braking pass pin speed to zero at each stop.
Station dwell is normally 26 seconds for the metro and 21 seconds for the
shuttle. Headways range from roughly 2½ to 4¼ minutes. Speeds, headways,
hours of operation, brake performance and dwell times are game assumptions.
The clock runs continuously. If a player obstructs a track, all trains in
that cycle lose the same time to preserve spacing. The train body follows
the chord between the two bogies. Its collision footprint moves between
survey cells as it passes.

## Visual references

- [SkyShuttle at Shidai Guangchang][bus] by Takatsuki225, CC BY 4.0, shows
  the black wraparound windscreen, white edge strips and centre evacuation
  door. [Line 3 at Xinzhu][metro] by Bob Wehn, CC BY-SA 4.0, shows the
  rounded white cab, lamp stacks and continuous pink band. See the
  [photograph credits][credit].
- The [Ba River crossing][ba] and a [Line 14 photograph][airport] inform the
  wire supports, roof equipment, blue shoulder stripe and headlight shapes.
  Livery for Lines 5 and 10 uses estimated shades of their [line colours][lines].
  Window spacing, door travel, passenger silhouettes, underside fittings
  and lighting are approximations. The photographs serve as references only.

Run `node test/xian-rolling.mjs` for mesh, formation and resource checks.
Run `node test/xian-trains.mjs` for the intercity yards, 102 directional
stops, axle offsets, reversals, train separation, eight portals and an
obstructed departure at two frame rates. `node test/xian-clearance.mjs`
also checks deck grades, paired tracks and road clearances.

[bus]: https://github.com/kirklandwaterbot/metro-memory/blob/b99b6310797eab11522fcab559e68455c85f1939/public/images/asia/china/xian-byd/opengraph-image.jpg
[metro]: https://github.com/kirklandwaterbot/metro-memory/blob/b99b6310797eab11522fcab559e68455c85f1939/public/images/asia/china/xian-metro/opengraph-image.jpg
[credit]: https://github.com/kirklandwaterbot/metro-memory/blob/b99b6310797eab11522fcab559e68455c85f1939/public/images/CREDITS.md
[ba]: https://github.com/Shad0w23333/xian3d/blob/ff6f9a51898eddcb337280a87924064c40b7c1a8/research/refs/traffic/metro3_bahe.jpg
[airport]: https://github.com/Shad0w23333/xian3d/blob/ff6f9a51898eddcb337280a87924064c40b7c1a8/research/refs/traffic/metro14.jpg
[lines]: https://github.com/Shad0w23333/xian3d/blob/ff6f9a51898eddcb337280a87924064c40b7c1a8/research/refs/landmarks2026/metro_notes.md
[ten]: https://github.com/1992513/ntdtv/blob/820fbbbe36d56039d07c2d43e8ee840e611bcb3e/gb/2024/04/19/a103872737.md

## Guideway layer

The public `guideway` layer follows the Gaoxin service in either direction.
Its `outward` and `inward` arrays give station codes, arrival and departure
seconds, metres from the start of the leg, a door side and a platform
waiting position. A positive side means the right side facing forward.
A stop can also specify a suggested viewpoint with a shutter time.
The two legs each use their own clock.

`follow(forward, seconds, cabin)` positions the first duty and returns
the leading coach pose, speed in m/s, chainage, current stop and door
opening fraction. The local axes point forward, up and right. Apply
heading about Y, grade about Z and cant about X, in that order.
The centre of the first door is at `door` along X. The floor is 1.02 m
above the origin. Set `cabin` while displaying a replacement interior.
The city retracts that coach's shell and animates the corresponding
screen leaves at a stop. The trailing car, adjacent trains and scenery
stay in the scene. Call `release()` on exit. This restores street physics
and leaves every train at its new phase. Without a layer consumer all
trains follow their ordinary timetable.

`node test/xian-trains.mjs` checks the two door leaves from both sides
of the line at every station. It also checks the visible formation,
switches, the return to ordinary service and unloading of collision hulls.

### Shidai Guangchang bend

The telephoto view in the SkyShuttle photo register shows a deep plate
girder with an exposed stiffener at close intervals. Its profile follows
the two tracks through the bend. Use the bearing line for the cross
section on both sides, so the beam, pier head and obstacle overhead all
meet. The 1.39 m approach, 2.58 m web and 3.60 m haunch over the roughly
56 m opening are silhouette estimates relative to the coach, not shop
drawings. The web shader integrates the rib shadows at distance.

The corner lights, wiper and service marking follow unit XAGX 119 in
the same photograph. These details recur across the simulated fleet.
The window reflection uses the nearby platform footprint, rail datum,
upright spacing and roof height. It estimates the brightness of the
glass and the braces. The sun angle changes with the month and local
hour. From the platform the stiffener shadows are easier to see around
15:35 in September and 16:10 in October.

The boarding regression looks through the end of the platform towards
this curve and checks 21 sight lines across a wide phone frame. The track
regression checks the underside against the clearance available to road
users below. A high camera outside the platform will miss the roof lip
and can make the rear track look disconnected.
