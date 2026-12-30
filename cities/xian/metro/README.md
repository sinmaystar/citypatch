# Xi’an Metro

The rail plugin serves 247 named stations on Lines 1, 2, 3, 4, 5, 6, 8, 9, 10, 14, 15 and 16. The 285 platform records include 36 interchanges. On Line 8 both directions continue through TV Tower and Dongyilu. The branch endpoints both point to Dongyilu so only the ring service has departures there. Stop codes combine the line number and the two-digit position on the line. They are game identifiers.

Use E by an entrance to enter. Press V to switch directions, R to change platforms at an interchange and E to board. At Xi’an North the transfer sequence is 2 → 4 → 14 → 2. Ride toward Airport West for T5. On board, Space toggles a seat and E gets off at the current stop or skips to the next one while moving. Space on the platform exits the station. After a ride or transfer this takes you to the primary exit. If you just entered through an indoor connection, you return to that entrance. The pedestrian passage beneath the Bell Tower connects to exits C and J.

At Yongningmen, keep walking down the stairs at A1, D1, A2 or D2 to use the [public passage](../yongning/README.md). The south branch at the central junction also has a Line 2 entrance.

At Xiaozhai, the SAGA connection is on the shopping centre’s B2 level. The west entrance wall faces a row of shops beside the paired escalators. The D exit on the street is separate.

The 19 December 2026 regional OSM extract supplies additional numbered exits, especially on Lines 14 and 15. The builder excludes entrances marked closed in that supplement. The builder checks each labelled exit against the closest of the station’s platforms. The longest observed approach within a station complex is about 390 m at Yujiazhai. A 450 m search leaves space for track interpolation. Three source labels more than a kilometre away are omitted pending evidence for corrected positions. They are Qiaozikou A and Changlemen E and F.

## What the survey supports

The horizontal routes follow the pinned map tracks, smoothed to keep each six-car train straight at its stopping position. Platform centres project nearby station points onto the paired tracks. Northern platforms at Xi’an North use the north square. Variations in platform width, grade and building detail are simulated. **All trains use underground scenes**, including sections elevated in reality. Speeds, stopping times, interiors, exit choices and interchanges follow the game model. A listed stop does not imply current public service. This map is unsuitable for live travel directions.

An entrance is placed in clear space near its mapped exit, leaving room for its roof, the street camera and the walking path. Where the survey supplies no usable exit, a site is chosen near the station and marked M. Platform and entrance geometry stay separate so that the rail plugin can be omitted. The street pavilions then have closed shutters.

## Inspect and rebuild

The alignments and entrances are derived from © OpenStreetMap contributors, Geofabrik Shaanxi and Overture Maps via Shad0w23333/xian3d under ODbL 1.0. The pinned sources and checksums are in [geo/inputs.json](../geo/inputs.json). The scripts run offline. Use the same regional input folder as the city survey, with Python, NumPy, SciPy Shapely 2 and osmium, and the repository's Node environment.

```sh
python3 cities/xian/metro/read_metro.py --name 钟楼 --out bell.geojson
python3 cities/xian/metro/bake.py /path/to/region-inputs
node cities/xian/metro/sites.mjs /path/to/region-inputs
node test/xian-metro.mjs
```

The reader uses only the Python standard library. Omit `--name` for all line strings, platforms and entrance reference points in WGS84. It creates a new output file. Regenerate entrances after city collision or placement changes and before the neighbourhood supplement. Keep the fitted exits in the station forecourts clear. The test walks the approaches against the survey collision model, checks grades, stop alignment and door gaps, and drives the rail plugin in both directions between every adjacent pair. For production browser checks see [the Xi’an Metro journeys](../../../tools/verification/regions/xian/xian-metro.md).
