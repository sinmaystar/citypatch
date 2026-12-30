# 浐灞 · Chanba

This district follows the [Xi’an survey and regional terrain](../sources/README.md). Positions are in metres with X east and Z south. Survey credits include © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) and Overture Maps under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The links below identify evidence used for comparison. All custom architecture, signs and planting here are generated locally. No reference photos, external 3D models or third-party game code are included.

## Olympic Sports Centre

The [stadium exterior][ground] shows the open V-shaped supports, stacked louvres and elevated public deck. The [2021 aerial][aerial] shows the pomegranate-flower silhouette, stair, ramp junctions, planted sweeps and paved medallion. The nearby courts and service paths follow the orientation seen in these views and a [satellite reference][satellite]. The three main venues and four small service buildings replace their generic survey blocks. I estimated the service buildings at 4.4–6.8 m to match their appearance in these views. Two would otherwise rise to about 100 m under the city’s generic height estimates. Their regional source heights are 20.2 m and 18.9 m. The curved annex southeast of the basketball arena retains the survey outline and 14.9 m height. The glass ridge, screens, roof equipment and fins are interpretations.

* The main field follows the [Xi’an Daily venue report][venues] with 28 petals and nine oval lanes plus a tenth straight lane. From the entrance plaza walk west up the broad stair through the concourse. The southeast passage below the deck leads to the field. The upper seats are scenery. The service ramps carry foot traffic above the practice grounds.
* The basketball arena has sixteen upward corners above a full-size court. The four-sided display, inner screens and ribbons follow the same report. The physical court aligns with the basketball plugin. Four open approaches lead to the playing floor.
* The aquatics hall includes a 50 m pool, a separate diving basin and an accessible 10 m platform. Walls, depth, waterline and overhead boards share one plan in [pool.js](pool.js). The [venue features report][features] describes the roof and use of the hall. The height used here is 30.15 m. The display positions, seating, diving apparatus and lanes are interpreted for the game.

## Expo Park

The survey anchors Chang’an Tower and the two exhibition halls. The [tower photograph][tower], [evening view][evening] and [Expo Park aerial][expo] informed the silver eaves, divided stair, glass galleries, illuminated finial and outlines of the folded halls. The [venue reference][notes] gives a height of 99 m over thirteen levels. Seven galleries have twelve flights between them in the game. Turn landings occupy the intervening levels. The lift and return stair share doorways at the base and upper gallery. Both the conservatory circuit and the lake edge below the elevated pavilion are accessible. The display levels in that pavilion are scenery.

## Ba River

The [riverfront construction report][river] gives heights of 53.6 m and 37 m for Chang’an Cloud and Chang’an Yue, as well as the walking and cycle paths on the river bank. The cultural centres follow the surveyed massing. The five flared shells, suspended gallery and four-wing academy have open ground-level courts. The [planning notes][culture] give a 32 m clearance for the skybridge. The curled academy roof rises to about 41 m here, an estimate. The interiors above the arcade are scenery.

The [bridge report][span] identifies a 632 m main deck, 56 m width and 123 m towers for the suspension bridge on the former Jiancai North Road alignment. The [installation report][cables] and the stadium aerial guided the paired suspension lines on Yuanshuo Bridge. The approach shoulders match the separate walking and cycleway profiles. The surveyed carriageways retain the city’s generated lanes. Piers and main beams are physical. The cable stays and lights are decorative.

The carriageways of Guangyun Bridge follow [way 52014728](https://www.openstreetmap.org/way/52014728) and [way 148554037](https://www.openstreetmap.org/way/148554037), four lanes each way. The [bridge outline](https://www.openstreetmap.org/way/1229567347) fixes the orientation across the Ba. Approach lengths differ depending on where a bridge is taken to end. The game keeps the approximately 845 m signed as bridge in the survey.

The [Line 3 crossing photograph](https://github.com/Shad0w23333/xian3d/blob/ff6f9a51898eddcb337280a87924064c40b7c1a8/research/refs/traffic/metro3_bahe.jpg) shows the cream haunched metro girders, blue-green parapet, white arches behind the train and Chang’an Tower on the right. The fit uses projected positions of both cabs, the top of the tower and the vanishing direction of the two bridges. The road model uses three successive arch spans of 87.5, 110 and 87.5 m. The central arch rises approximately 27 m. These are image-based estimates. Rib sections, hangers, cross bracing, bearings, pier spacing and the shallow gradient of the metro over water are inferred.

Looking northeast from Baliu West Road, two runs of residential towers break the horizon to the left of the arches. The same 1280 × 960 photograph constrains their height and the gap between them. Projecting the existing footprints from a viewpoint about 10 m above the west bank gives a plausible fit with 17 to 26 storeys for 19 buildings around Xianghuwan. The 3.08 m typical floor, roof allowance and assignment of individual towers within each overlapping row are estimates. Survey heights and raised structures take precedence. The map stop is on the sidewalk below this viewpoint.

The same photograph gives a view along [Baliu West Road](https://www.openstreetmap.org/way/136069118). The centre line and the separate waterside trail come from the survey. The six-lane cross-section of 22.44 m, trees, lights and traffic volumes are estimates. Drivers can pass under the metro in either direction. Run `node test/xian-chanba.mjs` to check both bridges, the service roads and the path. The test samples road clearances and casts rays against the drawn arches at three levels of detail.

The two-kilometre east-bank greenway links the waterfront walks and fishing platforms. The wetland route to the north has about 1.17 km of timber walkways over surveyed islands and water. The [wetland reference][notes] lists a birdwatching tower. Its position, four flights and 11.84 m deck are a game interpretation. Reeds bend in the wind. Egrets are stationary. The fishing platforms remain on the urban banks.

## Maintenance and limits

[layout.js](layout.js) matches reviewed first vertices to replace only specific survey shapes. Recheck these vertices and the road references in [yuanshuo.js](yuanshuo.js) after a survey update. Ground, collision, door clearance and planting reservations are installed before streaming begins. A tile builds a common opaque batch in [view.js](view.js). The tower, conservatory and entry enclosures use separate glass where the structure must remain visible behind it. Water reflections approximate nearby silhouettes and illumination. Moving vehicles and people are omitted from the reflections.

Unpublished heights and intermediate dimensions, interiors, gardens, exact path alignments, elevated access, signage, lighting and visitor movements are visual estimates. They do not establish present-day access or visitor rules. Run `node test/xian-chanba.mjs` in an integrated Xi’an checkout for walking, swimming surface, fishing layout, route clearance and multi-level geometry checks. Play the installed edition separately to verify transport, actions, saves and translations.

[ground]: https://commons.wikimedia.org/wiki/File:%E7%81%9E%E6%A1%A5_%E5%A5%A5%E4%BD%93%E4%B8%AD%E5%BF%83%E5%8D%81%E5%9B%9B%E8%BF%90%E4%B8%BB%E5%9C%BA%E9%A6%86%E5%A4%96_01.jpg
[aerial]: https://commons.wikimedia.org/wiki/File:Xi%27an_Olympic_Sports_Center(Aerial_image).jpg
[satellite]: https://github.com/Shad0w23333/xian3d/blob/ff6f9a51898eddcb337280a87924064c40b7c1a8/research/refs/skyline/sat/aoti.jpg
[venues]: https://www.sohu.com/a/412677796_476881
[features]: https://www.sohu.com/a/432784219_476881
[tower]: https://commons.wikimedia.org/wiki/File:Chang%27an_Tower.jpg
[evening]: https://github.com/Shad0w23333/xian3d/blob/ff6f9a51898eddcb337280a87924064c40b7c1a8/research/refs/skyline/changan_tower_evening.jpg
[expo]: https://commons.wikimedia.org/wiki/File:%E8%A5%BF%E5%AE%89%E4%B8%96%E5%9B%AD%E4%BC%9A%E9%95%BF%E5%AE%89%E5%A1%94.jpg
[notes]: https://github.com/Shad0w23333/xian3d/blob/ff6f9a51898eddcb337280a87924064c40b7c1a8/research/refs/landmarks2026/venues.json
[river]: https://www.sohu.com/a/428016842_476881
[culture]: https://github.com/Shad0w23333/xian3d/blob/ff6f9a51898eddcb337280a87924064c40b7c1a8/research/refs/dossiers/east_west.json
[span]: https://www.sohu.com/a/413205302_476881
[cables]: https://www.sohu.com/a/416358914_476881
