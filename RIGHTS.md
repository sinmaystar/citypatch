# Rights and attribution

CityPatch is a public development preview. **The project owner has not selected a repository-wide code, art or contribution licence.** Public visibility allows inspection. It does not grant a general right to redistribute or relicense the original work. See [GitHub’s explanation of repositories without a licence](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository). The terms for the separately credited inputs below continue to apply.

CityPatch 目前公开源代码，项目权利人尚未选定代码、美术和贡献的统一许可证。地图数据库、第三方组件和素材分别适用各自条款。请勿把整个仓库标成 MIT、CC0 或 ODbL。

## Map databases

The game includes processed geographic databases derived from © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Those databases are available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). See the [OSMF attribution guidelines](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines). Keep the rendered attribution and access to the corresponding machine-readable database. The licence for a database does not apply to all game code, sounds or artwork.

| Pack | Data and attribution |
| --- | --- |
| [Singapore](cities/singapore/geo/SOURCES.md) | OSM, Mapzen terrain, Open Buildings, ESA WorldCover, Copernicus and HDB. The pack lists transformations and source links. See its [distribution manifest](cities/singapore/geo/distribution.json) for the data and readers. |
| [Hong Kong](cities/hong-kong/sources/README.md) | OSM, Mapzen terrain, original extract and tile records. The preview includes a downloadable database and reader. |
| [Xi’an](cities/xian/sources/README.md) | Playable preview. OSM, Mapzen terrain, NASA SRTM and Black Marble VJ146A4, and additional OSM geography via Geofabrik and Overture Maps. Source hashes and readers accompany the download. |
| [Beijing](cities/beijing/sources/README.md) | Imported survey excerpt with provenance records. The city is announced on the title page. No playable edition is shipped. |

Contains information from the Housing & Development Board, Singapore, accessed via [data.gov.sg](https://data.gov.sg/) under the [Singapore Open Data Licence](https://data.gov.sg/open-data-licence). Use the original provider for additional rights. No provider endorses the game. The measured data, added geometry and fictional activities are unsuitable for navigation.

The [Open Buildings temporal data](https://developers.google.com/earth-engine/datasets/catalog/GOOGLE_Research_open-buildings-temporal_v1) are used under the ODbL option. [ESA WorldCover](https://esa-worldcover.org/en/data-access) is credited under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The [Copernicus DEM notice](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM) and the modification statements are in the Singapore data package and in the game. The [Mapzen terrain sources](https://registry.opendata.aws/terrain-tiles/) include NASA SRTM. The separate source terms remain in force.

In a playable survey city, open the source panel and use the map download. The static site assembles the data archive from local parts. The offline edition needs its accompanying ZIP. Verify the released bytes with `npm run verify -- run map-data`. Keep each city’s archive aligned with the selected layers.

## Models, imagery and sound

Merlion Park is a geographic name. **Wave Bloom** is an original, fictional fountain at that location. The public source, screenshots and game use it for both the plaza and the miniature fountain. The [Singapore Tourism Board usage guidance](https://www.stb.gov.sg/about-stb/stb-brand-assets/) does not give us a clear basis to redistribute an extractable 3D replica. We have excluded the replica and its generator. No sponsorship or endorsement is implied.

公开版鱼尾狮公园内的两座喷泉都是为游戏设计的虚构作品。保留真实地名，未随包分发原雕像的三维复刻、生成器或截图。

- [Source records and references](art/SOURCES.md) identify the materials, editable generators and transformations. Scans from [Poly Haven](https://polyhaven.com/license) and the [Blender Studio base meshes](https://projects.blender.org/blender/blender/commit/4c4293010c2e21122b54681cd22556b727efbb11) are CC0. This covers those source assets. Original characters, rigging, code and assembled scenes retain their own rights.
- The [Singapore title artwork](cities/singapore/design/MEDIA.json) was generated with OpenAI GPT Image. It depicts a fictional stop beside Marina Bay after rain. Screenshots in the README come from the in-game camera. Documentation links to architectural and gameplay references for observation. Street View, tourism photographs and third-party map tiles are excluded from the distribution. Real place names, brands and building likenesses identify their subjects. No trademark licence or sponsorship is implied.
- The instrumental theme and four edited effects were created with OpenAI Sound in the project workspace. The [theme record](art/MEDIA.json) and [effect records](art/sounds/MEDIA.json) distinguish project masters from encodes. Review the applicable [terms](https://openai.com/policies/terms-of-use/) or [services agreement](https://openai.com/policies/services-agreement/) when contributing generated material. Provenance alone cannot establish exclusivity or clear third-party rights.
- [Community models](schema/model.schema.json) declare creator, source, changes and rights in `model.json`. The [example residence](models/tide-house/model.json) is fictional. `original` records a claim of origin. Keep real floor plans, family images and private addresses under `.local/`. Review the [Blender privacy procedure](docs/blender.md) before exporting anything for public use.
- Web and offline city pages include the [full runtime notices](THIRD_PARTY_NOTICES.txt) for Three.js, Earcut and fflate in the credits panel. The release check compares the bundled text and installed versions. See [the locked dependencies](package-lock.json) for the exact versions. Development tools carry their own terms. Distribute any additional bundled library with its required notices.

## Adding a public asset

Keep a `MEDIA.json` array beside a new image, sound, clip, font or standalone mesh. Put the file name, SHA-256, public source or generation record, credit, terms and changes in the same package. [A single render](cities/singapore/art/sg-resort/MEDIA.json) and [CC0 material records](art/surfaces/MEDIA.json) are examples. Community GLBs use their model manifest. Use `shasum -a 256 filename` to compute a digest. Avoid expiring links, personal paths, tokens, raw generation records, embedded GPS tags and private captures.

`npm run check:repo` rejects missing and stale records, unexpected private files and machine-specific paths. It cannot establish ownership. Review the original licence, attribution, transformations, permission for public distribution, rendered credits and actual packaged bytes before merging. Keep rights decisions visible to the reviewer. When the terms are unclear, leave the asset out of a release until the rights holder resolves the question.

The maintainer’s older local history contains experiments outside the public review scope. Publish only reviewed commits and release artifacts. Never mirror a private checkout. See [security](SECURITY.md) and [delivery](docs/hosting.md).
