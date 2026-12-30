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
