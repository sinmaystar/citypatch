# Yongningmen pedestrian passage

Start at Xi’an Metro stop 214 on Line 2. A1 and D1 face the flagstone square. Walk down the steps past the station prompt to reach the public east–west passage. Follow A2 to the west side of the road loop or D2 to the east. At the central junction turn south for the ticket gates. With rail enabled, E enters the station there. Space returns to the hall before a ride. After a ride, Space returns to A1 at street level.

## Field references

| Evidence | Model | Limit |
| --- | --- | --- |
| The [architect’s account](https://www.archdaily.com/zh/874758/xi-an-nan-men-yan-chang-zong-he-ti-sheng-gai-zao-xiang-mu-zhong-guo-jian-zhu-xi-bei-she-ji-yan-jiu-yuan-you-xian-gong-si) places the public crossing beneath the traffic loop. The [opening report](https://www.dailyqd.com/2014-09/07/content_123623.htm) places A1 and D1 at the south end of the central square. | Four stairs serve one passage. The paving above connects to the city wall. | The walk ends at the two outer stair landings. It does not trace the shopping streets or parking garages. |
| [OpenStreetMap way 1411195178](https://www.openstreetmap.org/way/1411195178) connects the diagonal approaches. Ways 1411195172 and 1411195173 lead to the square. | The main line measures 161.32 m between the feet of the side stairs. The model preserves both bends. | Way lengths follow the pinned data. The 6.14 m gallery width, wider central hall, 3.46 m ceiling, floor level and station throat are estimates. |
| The [A1 landing photograph](https://ditu.amap.com/place/BT10014070) shows open stairs and stone rails. The [D2 view](https://ditu.amap.com/place/BT10014072) shows red fascia, a canopy and glazing. | A1 and D1 have stone posts with carved finials. A2 and D2 have a glass cover and red frame. | D1 uses the A1 treatment and A2 uses D2. The side flights are stationary. There is no working lift. |
| [The A2 gallery photograph](https://commons.wikimedia.org/wiki/File:Artwork_at_Exit_A2,_YONGNINGMEN_Station,_Xi%27an_Metro_%28Oct_6,_2023%29.jpg) shows bronze relief panels and narrow lights along the wall. | Original mountain and gate reliefs sit between continuous edge lights. | Panel motifs, spacing and lighting are artistic interpretations. |
| [The Line 2 exit list](https://xa.bendibao.com/ditie/exit_25.shtml) identifies the west and east sections of Huancheng South Road. | Bilingual boards give A2 and D2 road directions. | Wording and sign locations are for play. |

## Source data

`survey.py` selects seven ways from the [pinned core extract](../geo/inputs.json) by © OpenStreetMap contributors, ODbL 1.0. The script converts WGS84 to the same east and south metres as the rest of Xi’an. It fits the central wells to the paving, intersects the side stairs with the two diagonal runs and joins these shapes to an estimated station entrance. All modelling and rendering work offline. No source photographs ship with the city.

Use Python with osmium and Shapely 2 to rebuild. The argument names the folder that holds `xian-core-20261219.osm.pbf`.

```sh
python3 cities/xian/yongning/survey.py /path/to/region-inputs
node test/xian-yongning.mjs
node test/xian-passage.mjs
node test/xian-metro.mjs
```

The walking diagnostic drives the on-foot controller along the survey paths in both directions, samples the rendered stairs and checks a vehicle above. It does not verify physical touchscreen controls or graphics hardware.
