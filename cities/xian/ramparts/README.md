# Yongning Gate and the moat

The map and photo book place the player on the granite approach at X −63, Z 1028. Face north. Follow the open aisle through the ticket checks, cross the timber bridge and pass under the outer gate. There is no through tunnel under the arrow tower. At the screen wall turn towards either covered passage to reach the inner court or the climb to the parapet.

## Sources and scale

The [core extract](../geo/inputs.json) is © OpenStreetMap contributors, ODbL 1.0, dated 19 December 2026. All coordinates below are local east and south metres in the [city projection](../sources/region.json).

| Ground evidence | Treatment |
| --- | --- |
| [Drawbridge 369790057](https://www.openstreetmap.org/way/369790057) runs from (−63.44, 999.45) to (−63.16, 984.79). [Path 447563411](https://www.openstreetmap.org/way/447563411) continues to (−62.75, 975.45). | The bridge follows the gate axis at X −63. The timber stretch covers the 14.66 m over water. A stone landing joins it to the portal at Z 975.25. |
| [Ticket shop 5662337022](https://www.openstreetmap.org/node/5662337022) lies at (−79.79, 1010.42). | Its northing sets the row of checks across the approach. The handrails, awning and clearance for a bicycle are estimates. |
| [Moat 369790055](https://www.openstreetmap.org/way/369790055) and [park 548956664](https://www.openstreetmap.org/way/548956664) share the waterline. | The north wall and the lawn terrace follow the bends at the water. The sloping stonework covers the coarse shore mesh. The crest and slope are estimated, with extra width beside the checks. The city uses an estimated water level 2.65 m below street grade. |
| [West road bridge 1411195212](https://www.openstreetmap.org/way/1411195212) is 25.14 m across and [east bridge 1411195211](https://www.openstreetmap.org/way/1411195211) is 25.35 m. | The deck edges follow those outlines. The 9.8 m carriageways and both footway routes keep their survey coordinates. A 4.1 m east shoulder leaves at least 1.3 m clear to the western walking line. |
| The daylight view shows the light stone facing, dark opening and red flowers along the street. | The arch curve, headroom, flowers, railings and night lighting are estimates. A 12 m transition connects the pavements to the existing paths at the edge of the water. |

## Visual checks

The [daylight view from the south](https://github.com/66SHUN66/china-anime-pilgrimage-map/blob/bc04a2e405992c28894214f9617f4e4a3f4b1248/assets/img/bld_xian_real.jpg) shows both sides of the moat. Compare the gate, the angled stone banks and the open lawns. Start at X −69, Z 1141, about 70 m above the square. Face 1.7° east of north and tilt down 17.6°. At 850 × 469 use a 64.6° horizontal field of view. The viewpoint comes from a perspective fit to the gate and two sets of road arches. The fit cannot establish exact dimensions or a capture date.

The [visitor's account](https://github.com/GZ-Metal-Cell/GZ-Metal-Cell.github.io/blob/2359da215bbe735eaab04b166031f323db418784/copy-text/_posts/Diary-%E6%AF%95%E4%B8%9A%E6%9C%80%E5%90%8E%E7%96%AF%E7%8B%82%E4%B9%8B%E8%A5%BF%E4%BA%AC%E8%A5%BF%E4%BA%AC%EF%BC%81%EF%BC%88%E8%A5%BF%E5%AE%89%E5%9F%8E%E7%AF%87%EF%BC%89.txt) shows the ticket checks, chains, outer gate and four rows of arrow openings at street level. The [evening view](https://github.com/RZY631/Xi-an-Travel-Tips-Website/blob/744b3e63b7006d995de56136abb5659c04ae336f/WebRoot/images/night4.png) shows a special event. The temporary stands, stage and beams do not appear in the permanent square.

Run `node test/xian-ramparts.mjs` for the wall circuit, bridge, tunnel clearances, visitors and ray checks. Run `node test/xian-yongning.mjs` to check the [underground passage](../yongning/README.md) and its stairs. These are simulations. The production camera journey is `npm run verify -- run xian-photo/yongning`.
