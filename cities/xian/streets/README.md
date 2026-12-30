# Lane paint

The [Xi’an survey](../sources/README.md) supplies street centrelines,
widths, one-way flags and crossing points. [Traffic lanes](../transit/signals.js)
determine how many lanes can be used where two carriageways overlap.
These are visual estimates. The game has no complete lane-by-lane record
of permitted turns.

[The approach plan](guides.js) follows connected exits, including the far
side of a divided street. It ignores other decks and streets pointing the
wrong way. The inside lane can take a left, the outside lane a right.
A left on a road with at least three usable lanes gets its own arrow.
The two rows sit about 7 and 27 m before the stop line, provided a full
stencil fits and leaves pedestrian crossings clear. The straight stencil
has a 3.6 m shaft and a triangular 0.90 m by 2.40 m head.
The 45-degree turn branches are estimates. The areas of a straight,
combined and turn-only arrow are approximately 2.16, 3.74 and 2.70 m².
The dimensions and paint areas use the
[Jiangmen road drawings, p. 16](https://www.jiangmen.gov.cn/attachment/0/360/360228/3403861.pdf#page=16)
and [Anyang specifications, p. 32](https://zhumadian.zfcg.henan.gov.cn/cmsweb81e27e/nas/webfile2024/anyang/rootfiles/2026/03/06/98bc5459709747a68668475233c542a9.pdf#page=32)
as Chinese traffic-marking references. They do not document the widths
of Xi’an streets.

Each asphalt vertex carries distances in centimetres to the forward and
reverse stops and the nearest pedestrian crossing. Distances follow the
whole way through bends and tile boundaries. A fourth value selects
the stencil. The road material uses those coordinates on its original
triangles, so the aggregate, scars, wet finish and lighting continue
through the paint. Tiles without markings share the same shader with
zero distances and an empty stencil.

[Pedestrian landings](landings.js) and vehicle stopping positions retain
their existing dimensions. At a signal, 2.08 m of the zebra fits between
the 0.31 m clear strip beyond the bar and the start of the crossing street
in a typical 2.4 m setback. Midblock stripes span 3.10 m. The east and
west approaches at [Xiaozhai](../xiaozhai/README.md) continue across the
shared asphalt under the bridge. The two horizontal signal bearings set
the direction and distance of those markings.

Run `node test/xian-road-paint.mjs` to check the markings on sloping
asphalt, in both travel directions and across a tile seam.

## Local crossings and U-turn queues

At 西七路 and 北新街 the four approaches share a survey vertex.
[Xi’an’s March 2023 report](https://i.ifeng.com/c/8NqR5fKlWj8)
identifies the diagonal crossing and special school-hour lights.
The two diagonal stripes use the same coordinates on every overlapping
road surface. Their width and spacing fit the four 9.8 m streets.

Three inside lanes use numbered positions for simultaneous U-turns.

| Approach | Basis |
| --- | --- |
| 长安中路 southbound at 小寨十字 | [Xi’an traffic police, March 2022](https://k.sina.com.cn/article_2085699127_v7c513e3701901mkkz.html) describe two numbered positions in the north approach and changes to left turns under the bridge. [A March 2025 update](https://www.xixinews.com/m/view.php?aid=54649) describes three positions. |
| 太华南路 northbound at 含元路 | [February 2024 report](https://sn.ifeng.com/c/8WxRse5BnJA) describes five positions and small crosshatched gaps on the south approach to the T-junction. |
| 太白北路 northbound at 友谊西路 | [Sanqin, June 2024](https://finance.sina.com.cn/jjxw/2024-06-16/doc-inaywspm0843852.shtml) describes five positions on the south approach at 边家村 and a left-turn lane beside them. |

The 8 m spacing, glyph proportions, paint colours and extent of the
hatching are estimates. At 边家村 a 4 m gap between positions one and
two leaves the mapped pedestrian crossing clear. The game retains the
surveyed carriageways, vehicle routes and signal cycle. It depicts a
single lane arrangement. It does not simulate the variable lane-control
system, simultaneous U-turn manoeuvres or school-hour signal overrides.
