# Reservoir stages and shoreline elevations

Copernicus Digital Elevation Model (DEM) was accessed on 2026-12-26 from [the Registry of Open Data on AWS](https://registry.opendata.aws/copernicus-dem/). This patch uses the edited GLO-30 surface heights over inland water, not the height of nearby trees or roofs. [The product description and licence](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM) explain water flattening in the source.

> produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.

> The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30.

These two notices are required by the [GLO-30 licence, article 5](https://dataspace.copernicus.eu/sites/default/files/media/files/2025-06/copernicus_contributing_mission_data_access_v2_cop_dem_licenses.pdf#page=23). Include them with distributions and derived terrain exports.

Shorelines, street paths and water areas © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), Open Database License 1.0. The source footprint extraction and existing [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) surface model are the same ones used for the city. The simplified contours remain OSM-derived data. The [Deltares SI 4.1 engineering study, p.94](https://www.ecoshape.org/app/uploads/sites/2/2020/08/ProjectSI41FinalReportQuickScan101210-mangroves.pdf#page=100) gives the Upper Peirce model reference at 36 m above mean sea level and the quoted flood-control limit at 36.12 m.

## Reproduce the patch

Keep `cities/singapore/survey.bin.gz`, `test/output/geo/vectors` and `test/output/geo/dem.npz` from the same city bake. Run `test/output/geo/env/bin/python cities/singapore/geo/reservoirs.py` from the game directory. It retrieves the [Copernicus N01E103 elevation tile](https://copernicus-dem-30m.s3.eu-central-1.amazonaws.com/Copernicus_DSM_COG_10_N01_00_E103_00_DEM/Copernicus_DSM_COG_10_N01_00_E103_00_DEM.tif) to `test/output/geo/` if absent and checks SHA-256 `fe2cf9dbc8a06ac328fb6d3d11a3764adac203e91adfae6cb066e07390480417`. Normal builds, Blender terrain export and the running game use the checked-in `cities/singapore/geo/reservoirs.json` offline.

## Measurements

Each median uses texel centres at least 48 m inside the largest OSM polygon of the named reservoir. Heights are metres above mean sea level. The sampled heights describe a static, modelled water surface. They cannot establish operating levels on any particular date. The rendered bed retains simulated bathymetry and is unsuitable for navigation.

| Reservoir | Existing DEM median | Copernicus median | Sample count | Applied reference |
|---|---:|---:|---:|---:|
| MacRitchie | 20.0 | 13.0 | 421 | 13.0 |
| Upper Peirce | 42.3 | 39.0 | 1,768 | 36.0 |
| Lower Peirce | 21.3 | 18.0 | 309 | 18.0 |
| Upper Seletar | 30.1 | 25.5 | 2,030 | 25.5 |
| Bedok | 52.0 | 9.5 | 664 | 9.5 |
| Murai | 22.2 | 21.0 | 1,171 | 21.0 |
| Sarimbun | 7.8 | 5.5 | 331 | 5.5 |
| Poyan | 0.0 | 3.0 | 2,785 | 3.0 |
| Tengeh | 0.4 | 3.0 | 940 | 3.0 |

## Changes

The 8 m dry grid follows a modest grade above each water level before blending into the existing hills within 118 m of the surveyed water. The dry crest between both Peirce reservoirs retains the higher profile. Seventy-nine low-resolution cells joining the Lower Peirce outlet to the downstream river form a dry sill. A separate sparse lookup stores the stage in half metres. The physical mesh and foot queries refine the 15 m edge band on 2 m triangles at run time. The outer wetland strip follows the simplified OSM rings. Coarse terrain and the editable national export keep the 8 m boundary.

Offline tools can import `apply_banks(height.copy(), klass.copy())` using writable arrays, `water_levels()` for the stage in half metres and `lake_surfaces()` for upward-facing Blender triangles in metres. The island, airport, railways and winding roads keep their original feature order. No repack or city data re-export is required. Run the terrain exporter again to include these changes in its base mesh.


### Isolated pond correction

Eighteen small inland OSM water polygons around Mandai, Upper Peirce and MacRitchie fell into a separate connected component at exactly sea level, causing sharp pits. The adjustment assigns each isolated pond the nearby reservoir stage as a proxy. The polygon and neighbouring shore must both pass the distance bounds in `reservoirs.py`. The original eight-connected wet components were intersected before assigning a height. An unbroken connection to the open sea disqualifies the pond. This changed 339 wet cells, with zero changes to the original ocean component. The revised elevation field differs in 4,405 grid samples inside the local rectangle from (-10440,-14480) to (-7112,-6856). This is a static approximation. Small channels and outfalls with tidal connections have not been levelled.

