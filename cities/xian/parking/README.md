# Surface parking in Xi’an

The parking map uses © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)
under the ODbL. See the [survey notes](../sources/README.md) and
[checksums](../geo/inputs.json) for both extracts. Geometry is in city metres.
Keep the source way IDs when regenerating.

## What the rows mean

The December 2026 extracts give a few individual spaces and many lot outlines.
The generation pass accepts 636 OSM ways. The Guodu entrance adds one more
way at runtime. Some ways belong to the same car park.

| Method | Evidence | Usable game positions in the first fit |
| --- | --- | ---: |
| 0 | Individual space, trimmed inside its boundary if the road is wider in the game | 13 |
| 1 | Estimated rows alongside mapped parking aisles | 5,386 |
| 2 | Estimated rows on the dominant axis of a mapped lot | 120,354 |
| 3 | Subdivision of a long mapped parking strip | 408 |
| 4 | Existing Guodu forecourt paint, fitted separately to a photograph | 50 |

These counts describe potential positions. Most have no surveyed bay or
reliable capacity tag. They cannot establish the real number of spaces, the
position of a particular car or legal access. The generator skips covered,
underground and explicitly restricted lots. It never moves a road or building
to fit a vehicle. Gaps include entrances, unmodelled lots, uneven ground,
conflicts with other mapped features and clearance for gameplay sites.
Road access to every interior row has not been traced.

## Rebuilding

Use the survey Python environment and the two PBFs in the same directory.
Rebuild infill first. From the repository root, with DATA set to that directory,
run

```sh
python3 cities/xian/geo/parking.py "$DATA"
node cities/xian/geo/parking.mjs "$DATA" --check
node test/xian-parking.mjs
```

Omit `--check` to replace `rows.json` and `courts.json` and then check both. The first
pass fits candidate rows inside the polygons. The second checks the assembled
city and clips rows at walls, reservations, roads, water, slopes and other
spaces. It honours numeric capacity limits. The two playable cars at the
Bell Tower Hotel and the campus start inside designated bays. Their poses
are checked against the newly fitted spaces before writing either file.
The six-metre clearance used for other vehicle starts would cut a gap
in the row around the car itself.

Each record starts with the OSM way ID and method, followed by rows. A row
stores the first centre in millimetres east and south, yaw in microradians,
count, and optional width and depth in millimetres. Defaults are 2640 and 5320.
A 6.04 m drive aisle separates estimated facing rows. Row transforms generate
the paint, parked vehicles and borrowing positions. The driving plugin loads a
local sample. The cars, occupancy and registration numbers are fictional.

The second file keeps the perimeter of each accepted lot in eighths of a
metre. In the initial fit the 607 outlines cover about 4.21 square kilometres
in total, counting each outline separately. 21 ways specify asphalt, 46
concrete and one stone. One simply says paved. Plain grey pavement is an
estimate for that way and the remaining 538. Individual spaces outside these
outlines do not imply a larger paved area. Stops, joints and wear are inferred.
The unpacked ground surface follows the outlines across 256 m tiles. Both
levels of detail are checked against the area of each original ring.

## The Bell Tower Hotel yard

[Way 401414290](https://www.openstreetmap.org/way/401414290) supplies the
parking outline. [Node 10820054905](https://www.openstreetmap.org/node/10820054905)
marks a bus platform at its southwest edge. Its tags do not name a route.
An [archived opening notice](https://github.com/haowg/sentiments_annotation/blob/d14683a658421d7b98413df4f14057058d61418d/datas/n_xbj.tsv)
places the airport coach ticket room in the hotel car park. A [local travel
report](https://github.com/txtcn/data/blob/01779c64c4bc5e7aac827b0a24de0f37345c5276/mt.sohu.com/听陕西/18526)
lists the hotel, Xishaomen and the airport in that order.

The game reconstructs that service as a historical scene. The ticket room
uses the nearest footprint, [way 1290155661](https://www.openstreetmap.org/way/1290155661).
The adjoining service building follows [way 1290155467](https://www.openstreetmap.org/way/1290155467).
Both ways are simply tagged as buildings. Their assignment, heights, windows,
doorway, furniture, signs and staff are inferred. The public counter is
scenery. There is no live airport schedule or ticket sale here.

[Way 401414291](https://www.openstreetmap.org/way/401414291) follows the
drive between the yard and South Street. It has no width or one-way tag
in the snapshot. The core survey uses its 4.5 m service-road default.
The two-way arrows, exit line, drainage grates, manhole and tree wells are
modelled details. Their positions are inferred from the drive geometry.
