# Hong Kong survey • 香港地图预览

The game database is a derivative of © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) distributed under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). [OpenStreetMap France](https://download.openstreetmap.fr/extracts/asia/china/) Hong Kong extract, snapshot 2026-12-27T00:38:02Z. See sources/region.json for the input SHA-256. No user accounts, photos or addresses were requested as game assets.

Elevation uses [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) in Terrarium format, zoom 12. Includes NASA SRTM terrain. See the [Tilezen data sources](https://github.com/tilezen/joerd/blob/master/docs/data-sources.md) and [attribution notes](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). sources/terrain.json records the input tile hashes. Land heights were filtered and quantised. Coastline closures, the waterfront and airport grades, water depth, some building heights and activity stops include game approximations. This is a preview, unsuitable for navigation.

After downloading and extracting the game archive, use Python 3.9+ and run `python3 read.py` to check the survey or `python3 read.py --name 鐘樓 --out clocks.geojson` to export a selection. The same reader can export all the features. Each OSM building part can become its own ring, inner holes are omitted and long ways are split for streaming. See stats.json for measured, floor-derived and heuristic height counts. The rectangular coverage includes water and marginal areas. Storage coordinates are east / south metres about the centre in survey.json.

香港为测试城市能力的预览版。地图保留了真实街路、港湾、建筑轮廓与地形，立面和部分高度由规则生成。不要据此导航。地图数据源、版本、栅格范围、量化方法和统计可在随附文件中核对。
