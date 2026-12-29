# Museums south of the city wall

The [city survey](../sources/README.md) supplies metre coordinates, roads, ground heights, water and footprints. X points east and Z south. Geographic data include © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) and Overture Maps, under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The first vertices in `layout.js` identify building parts replaced by the two campuses. Recheck them on a survey update.

| Location | X, Z metres | Walk |
| --- | --- | --- |
| Shaanxi History Museum | 699.19, 4045.79 | From East Xiaozhai Road, walk around the reflecting pool, cross the service lane, pass through both doors of the entrance hall and climb the main stairs. |
| Shunling lion | 699.19, 3907.97 | Continue past the stone lion to either side of the mural. The two wings and north gallery share the entrance floor. |
| Xi’an Museum | −598, 2452.63 | Follow the east steps to the central hall, the Chang’an floor map and the pagoda model. |
| West entrance | −745.10, 2369 | Enter from Zhuque Street. The south bank of the lake leads to the east square and to the existing paths around Jianfu Temple and the Small Wild Goose Pagoda. |

## Interpretation

The façades, heights, roof profiles, stair counts, planted courts and stonework are visual estimates. The main doors remain open for exploration. Gallery halls occupy one connected visitor level per museum. The models omit basements, upstairs galleries, secure rooms and the real ticketing process. The paths and hours used for simulated visitors are estimates.

The exhibits, cases, lion, murals, signs and floor inlays are original geometry and procedural materials. The layout is a selection of recognisable forms from Shaanxi and Xi’an. Object dimensions and the places where objects appear are illustrative. The game makes no claim that a particular artefact is currently on display. The Chang’an map simplifies individual wards to preserve legibility from eye level.

The reflecting pool at the History Museum has a submerged bed, separate stone coping, a front rail and three planted edges. The city queries `museums.water(x,z)` inside the basin and keeps its ordinary shoreline levels elsewhere. The local depth and railing dimensions are visual estimates. The water material traces a simplified reflection of the stone, inscription and entrance.

The installation, collision and floor queries run without a renderer. `cover.js` supplies the roof profiles for both collision and drawing. `view.js` batches masonry and room fixtures by tile, with a separate pass for the case glass and contact shadows. Only the nearest detail level includes gallery contents, raised barrel tiles and moulded eave ends on the public approach roofs. Run `node test/xian-museums.mjs` to check both approaches in the complete city, the pool perimeter, all four door openings, circuits of all 33 cases and the lion, sight lines, visitor paths and agreement between the rendered meshes and the playable surface.

## References

These public views informed the proportions and materials. The project includes no photographs, downloaded models or third-party rendering code from these references.

- [History Museum pool and entrance hall](https://github.com/RZY631/Xi-an-Travel-Tips-Website/blob/744b3e63b7006d995de56136abb5659c04ae336f/WebRoot/images/museum1.png)
- [Entrance hall and east wing at an angle](https://github.com/removeif/blog_image/blob/c1c04e7f0ea491d7c213bb6422738fc776ca1555/img/2019/20191231164810.png)
- [Main hall, trees and stair balustrades beyond the entrance](https://github.com/youngbeom-shin/youngbeom.github.io/blob/ac0f19acb2d02a8cd4eff66d514fa2e760aef8cc/content/images/2023/07/IMG_7676.jpg)
- [West and east bays, winged horse, steps and walking lion](https://github.com/GZ-Metal-Cell/GZ-Metal-Cell.github.io/tree/2359da215bbe735eaab04b166031f323db418784/posts/Diary-毕业最后疯狂之西京西京！（陕历博篇）)
- [Xi’an Museum entrance, drum and stepped corner roofs](https://github.com/RZY631/Xi-an-Travel-Tips-Website/blob/744b3e63b7006d995de56136abb5659c04ae336f/WebRoot/images/museum5.png)
- [Visitor account of the city plan, painted cavalry and Han roof tiles](https://github.com/greenzorro/victor42.eth/blob/04bbd4559aee38283bd0964a907ee9569342c639/content/post/苟且与远方/西安初夏休闲6天5夜.md)
