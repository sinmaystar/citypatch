# Import a city-scale survey

A survey supplies a projection, raster terrain and vector data in metres. It uses the same model catalogue, interaction priorities and per-city progress as a hand-authored district. A city can opt into a reviewed presentation in the application configuration. No code in a new city directory is executed during discovery. The standard renderer works without a presentation.

## First look

Run `npm run check:cities` from the repository root. For a prebuilt map you need only the normal project prerequisites. Example using an installed survey:

```sh
python3 tools/survey/read.py --folder cities/hong-kong
python3 tools/survey/read.py --folder cities/hong-kong --name 鐘樓 --out clocks.geojson
CITYPATCH_CITIES=hong-kong npm run dev
```

The GeoJSON exporter creates a new file. Choose a location outside source control for inspection. In the game press M, try the local spelling `尖沙咀鐘樓`, and inspect arrival. Wheel, drag, zoom buttons and 定位 control the chart. Map pins focus the corresponding destination in the list. The same exported archive on the city information panel includes a standalone reader. Map search uses a label index, not an address service. Duplicate names can resolve to a single location. A nearby clear point can be some distance from the named object.

## Create the inputs

1. Create `cities/<id>`. In `city.json` set `schema` to 1, use a unique lower-case slug, give the city a title, name, description, author and source, and set `preset` to `survey`. Set `status` to `coming-soon` for a checked import that has no game route. Supply `map.json` with a named spawn (x, z, yaw and pitch). Put `[]` in `models.json`. Omit the `plugins/` folder until the city opens. See [the map schema](../schema/survey-map.schema.json).
2. Obtain an appropriately licensed OSM PBF for the region. Our three standard surveys use [OSM France extracts](https://download.openstreetmap.fr/extracts/asia/china/) and [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/). Rolling links can change. Save the snapshot locally and record the hash, data timestamp, extract extent, credit, licence and adaptations. Never commit raw masters or personal location history. Write `sources/README.md` for recipients of the database, including any local approximations and upstream attribution. Check the [rights inventory](../RIGHTS.md).
3. Supply `sources/region.json`. Use [an inland example](../cities/xian/sources/region.json) or [a coastal example](../cities/hong-kong/sources/region.json) if installed. The origin is WGS84 longitude then latitude, `east` and `north` are local metres per degree. X increases east, Z increases south. The grid corner must be a multiple of 512 metres. Width and height count 8 m cells, multiples of 64 up to 8192, currently at most 65.536 km on either side. Use encoding `uplands`. Avoid high latitudes and choose a smaller area when projection distortion matters. `terrainZoom` controls source tiles. `source` is the HTTPS PBF location, `pbfSHA256` the digest, `timestamp` the data timestamp. `checkpoints` are [map label, longitude, latitude] reference triples for the same snapshot. Set `inland` only when the entire window is inland. For a coast, review unclosed chains and supply `shoreClosures` outside the land or the crop in local metres. The compiler reports any missing endpoints. A `terraces` entry may set an approximate street or runway grade in metres with a feathered margin. It changes the underlying terrain, so inspect the whole transition.
4. To rebake only, use a separate Python environment. The [pinned optional packages](../tools/survey/requirements.txt) were exercised with CPython 3.14. Run the importer locally with reviewed inputs. No content script or upstream processing pipeline runs in a public game build.

```sh
python3.14 -m venv .cache/survey/env
.cache/survey/env/bin/python -m pip install -r tools/survey/requirements.txt
.cache/survey/env/bin/python tools/survey/bake.py cities/hong-kong .cache/survey/hk.osm.pbf --fetch
npm run check:cities
```

Use the matching local file for the example or substitute your folder and PBF. Omit `--fetch` to require an existing terrain cache. The importer verifies the source hash and any previous tile inventory. To update the source deliberately, preserve the previous snapshot, review changes and update `region.json` and tile inventory before regenerating. Review `stats.json`, `survey.json`, `survey.bin.gz` and `sources/terrain.json` as a unit. All four are checked in. Intermediates and extracted ferry paths stay in `.cache/survey`. Data and map ZIP are only published for playable cities. One city is required for a game build. For an edition of future cities only, use `CITYPATCH_CITIES=beijing,xian npm run check:cities`.

## Release a preview

A survey can offer up to 128 named arrival points in `map.json`. Choose a small set of distinct stops for each area and write the name and directions in each city catalog. Test the whole list on a narrow screen. The district format still has a limit of 36. Ordinary streets and buildings with survey names also appear in search.

Choose a safe spawn. Set `status` to `preview`, add a small selection of real stops and opt-in activities and test them. Recheck approaches after changing ground levels. Replace only a named original under a model anchor via `replaces`. The match must be unique. A parcel already claimed by authored scenery needs an edit to that model. Replacing a name in the survey cannot remove a second model. The building remains in the original survey for attribution. The game removes its geometry and collision before placing the replacement. Place the model at the actual local floor height, preserving its entrance path. Survey coordinates are absolute metres. No Blender file is executed on the client.

The standard terrain handles these checks by default. A reviewed renderer with custom slabs must also export `layoutSurface(bytes, description)` from its bundle. Return the movement surface used in play with loaded survey `data` and an optional `reserved(footprint)`. Share public decks, walkable interiors and collision installers with the live renderer. Supply the actual height of a raised site. The planner rejects a marker more than 28 cm away from a supporting floor. A water arrival requires a free water column and runtime buoyancy support. Exercise the actual player routes too. The planner cannot see scenery introduced only by a later streaming tile or a moving actor.

For example, run `npm run verify -- run selection geography/hong-kong` with the package installed. Inspect the retained frames and the delivered data. Review mobile, nearby and distant surfaces. The camera must clear the doorway and the road. Check buildings with open canopies from below and compare the hillshade and coastline to the source. Finally make a second edition with only this package installed.

## Fidelity and limits

The game loads one compressed database and builds a spatial index. It streams and evicts render geometry by distance and loads nearby Blender assets on demand. It does not fetch remote map tiles during play. The source pack has a 25 MiB compressed cap and 192 MiB decompression limit. These are bounded local surveys. Land cover and relief are filtered and quantised, inland water is mapped separately from the open sea, and the fallback renderer approximates materials, bridges, lanes and heights. Way segments are split, holes in building outlines can be lost, and building parts can overlap. Counts describe stored features, not unique real buildings. Data timestamps and hash checks identify a snapshot. Neither CI nor playtesting certifies geographic accuracy or navigability.
