# Guodu university town

The [Xi’an survey](../sources/README.md) and the 19 December 2026 regional extract use data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0. The coordinates here are metres east and south of the Xi’an origin. Library names and notes missing from the packed survey were cross-checked against the regional ways. The game identifies each replaced building by the first vertex of its packed outline. Recheck those keys after a survey update. The models use original geometry and materials. The reference photographs are not game assets.

## Northwest University

Approach from Beimen Road, cross the lawn at [North Gate Square](https://www.openstreetmap.org/way/338286195), climb either side of the centre stone and continue through the glass doors. The corridor in teaching building 1, to the east, opens to a classroom.

- [Way 338286180](https://www.openstreetmap.org/way/338286180) records seven floors in a footprint of about 160 × 50 m. [Acstar’s library photo](https://commons.wikimedia.org/wiki/File:NWU_Library.JPG) shows a projecting stone frame with eight columns, an open lattice, a recessed blue wall and narrower strips of glazing in two wings. Projecting the mapped width against the picture suggests a column pitch of about 9 m and a stone frame about 38 m tall above the terrace. The stair count and terrace elevation are estimates. The landing stops short of the surveyed service road.
- [Gate node 2385858270](https://www.openstreetmap.org/node/2385858270) is at the intersection. The stone gate stands about 13.5 m back along the approach to keep both turns open. A [university gate photo](https://github.com/snikmas/lumio/blob/247a2a8974ca4a9068b596cb9baa9bf8263ec342/frontend/public/universities/gallery/cn-northwest/f983e11e0af69950bda3e83f.jpg) informs the blue characters on warm granite and the inset pillar panels. The photo alone does not identify the campus. Gate details and guardroom placement are approximations.
- [Way 338286196](https://www.openstreetmap.org/way/338286196) through [338286203](https://www.openstreetmap.org/way/338286203) locate the five-storey teaching blocks. The openings follow both surveyed paths across the ground floors. Brick and stone finishes, planting, the six small anonymous structures omitted from the square, and the treatment of the classroom and library interiors need further site evidence. The local history display is a playable interpretation.

## Checks

Run `node test/xian-guodu.mjs` after registering the district in `districts.js` and its mesh in `render/tiles.js`. The test walks each route in both directions. It also checks the service roads, the obstacles and the rendered contact heights at different detail settings. Use the player route to check changing daylight, shadows, signs and crowd behaviour.
