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
in a typical 2.4 m setback. At a signal between two service roads,
the 4 m stop setback can leave the two asphalt surfaces overlapping
under the paint. The renderer gives that strip up to 5 mm of relief,
tapering to zero before the next unmarked section. The same distance
fade as the paint keeps the relief off distant tiles.
Midblock stripes span 3.10 m. The east and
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

## Bus and cycle markings

On 南大街 the [2011 southward view from the Bell Tower](https://github.com/Shad0w23333/xian3d/blob/ff6f9a51898eddcb337280a87924064c40b7c1a8/research/refs/sky/05_view_from_belltower.jpg)
shows lettering, short dashes and buses on the service roads.
[Xi’an’s 2023 transport report, p. 60](https://img9.qianzhan.com/policy/202503/07/20250307-a8310c8bda2634b4.pdf#page=66)
identifies 南大街 as a street with bus priority.
The stencils follow the lanes nearest the planted islands on ways
[1248255096](https://www.openstreetmap.org/way/1248255096) and
[1248255097](https://www.openstreetmap.org/way/1248255097).
Their surveyed widths in the game are 6.4 m. The map has no bus tags
on those ways.

North of 南稍门 the [2021 Xi’an Daily report](https://www.cnr.cn/sxpd/c/20210422/t20210422_525467933.shtml)
describes right turns sharing the approach. It also describes white
公交专用 characters and red borders used in the city. The paint ends
before the turn arrows and pedestrian crossings.
[A November 2026 traffic police notice](https://sx.sina.cn/news/xian/2026-11-12/detail-iniymwri1841228.d.html)
identifies a motor lane and a non-motor lane in the east service road
[1248255094](https://www.openstreetmap.org/way/1248255094).
The same arrangement on the west road
[1248255093](https://www.openstreetmap.org/way/1248255093) is inferred.
The model shows ordinary service. It omits temporary works planned from
November 2026 to April 2027 and retains the game's original vehicle paths.

The characters are original stroke paths in a 1.45 × 3.25 m frame.
Their proportions and 5 m spacing use the ranges in
[Zhejiang guidance §6.4.4](https://gat.zj.gov.cn/module/download/downfile.jsp?classid=0&filename=8f37b0e36bce404a9c67c3b353744c60.pdf#page=66).
The bicycle stencil is half a lane wide, following
[GB 51038-2015 §12.16](https://gf.cabr-fire.com/m/article-48727.htm).
The arrows, exact stroke shapes, 52 m stretches of paint, border colour
and placement are visual estimates. They do not establish current traffic
restrictions.

## Bell Tower roundabout

The flared approach pavement covers the four pairs of through roads.
The short guide stripes follow the [surveyed bends](../geo/roundabout.js)
as far as the yellow hatching. The dashes are an estimated 1.43 m long
and 15 cm wide.

### South Street

Two drone views of 南大街 show the entrance flaring towards the ring.
[Liu Xiao, 1 May 2023](https://www.xinhuanet.com/culture/20230509/f0bbc231386e457281c8027fc901a9d2/c.html)
looks past the north stairs towards the avenue.
[Shao Rui, 19 March 2025](https://www.news.cn/photo/20250718/c73f653588c842baaff9d6fe32b232d9/c.html?page=5)
looks across from the west. Using the tower and inner circle for scale
gives widths of roughly 42–44 m and 44–50 m respectively at a point
75 m south of the ring centre. The camera angles, shade and traffic
leave several metres of uncertainty. The model uses an estimated
43 m there.

The [kerbs](../geo/roundabout.js) widen by up to 3.9 m on each side,
estimated from seven sections between 67 and 85 m. The fence and
planters follow the kerbs. The widening ends at 87 m, before the
covered stairs by the hotel and Kaiyuan. It preserves the surveyed
street joins, traffic paths and number of lanes.

For the straight section, the
[Xi’an Municipal Gazetteer, vol. 2, 南大街和南门盘道](https://dfz.shaanxi.gov.cn/zslm/fzzlk/xbsxsxz/xbsxz/xas_16198/201405/P020240923626369225675.pdf)
records a 14 m carriageway, two 7.5 m side roads and two 3.5 m dividers
after the 1981–85 works. That totals 36 m between footways. The
[2009 reconstruction plan](https://news.sina.cn/sa/2009-04-10/detail-ikknscsk4665974.d.html?vt=4)
also gives a 60 m corridor with two 12 m footways. The current survey
in the game gives 34.95 m at the join and divides it differently.
The historic figures give a check on scale only.

On 南大街 the [2011 southward view from the Bell Tower](https://github.com/Shad0w23333/xian3d/blob/ff6f9a51898eddcb337280a87924064c40b7c1a8/research/refs/sky/05_view_from_belltower.jpg)
shows two arrows bending towards the ring and a smaller U-turn beside
the median rail. To estimate the scale, the reference points include
the tips of the two planted dividers, the rail and the pedestrian
entrances. The [two painted wings](apron-markings.js) extend roughly
64 to 75 m south of the ring centre. The inner edges curve back towards
the centreline. Both sets of bars slope in the same direction. The
arrows fit the two [modelled through lanes](https://www.openstreetmap.org/way/28258941).

The 2011 view suggests a wider opening than the newer views. At
the tips, the rail to kerb offsets in the game are about 78% of
those estimated from the older photo. This brings each tip about
4.8 m from the rail. The other ends of the wings follow the outer
circular lane, leaving clearance for the inner turning cars. The
bars repeat at estimated intervals of 1.35 to 1.39 m along the road.
Endpoints, colours and stroke widths are estimates. The photographs
cannot confirm current traffic restrictions.

The south view in [Victor42’s travel journal, 28 May 2026](https://victor42.eth.limo/post/trip-to-xi-an/)
still shows the paired wings, the U-turn beside the rail and white
tapers at the planted dividers. The
[gallery photograph](https://cdn.victor42.work/posts/2026-05/e33bb6acfd1abe3a30beca046a470732.webp)
shows the tips near the ends of the through arrows. Estimates from
the gallery differ by several metres depending on the lens and
camera position, so the aerial views supply the width estimate.

The 2011 view suggests four white chevrons on each side of the road,
spaced about 1.8 m apart. The model fits their 11.8 m taper to the
gap between the through and service lanes.
A white stripe separates the western service lane from the cyclists
in the photograph. The matching stripe east of the median is partly
hidden by a bus. Both follow the modelled service roads.

At the last bend, the edge stripe moves from 46 to 20 cm inside the
kerb to leave room for a turning bus. Short joins carry the stripes
3.27 m beyond the apron to the regular lane paint. These dimensions
are fitted to the model. The game still routes traffic in both lanes
on each service road.

### Surface joins

North and east of the circle, the asphalt under the median fence
extends by 73 cm and 9 cm respectively to meet the roundabout.
Those distances close gaps between model surfaces. The in-game
survey records centrelines in 12.5 cm steps.

### East Street

The [inbound way](https://www.openstreetmap.org/way/28484384) and
[outbound way](https://www.openstreetmap.org/way/969449155) carry
three lanes each. On the original inbound curve, a 10.5 m bus could
swing a corner about 1.76 m over the northern kerb. The
[traffic paths](../transit/east-apron.js) use six intermediate
positions on entry and five on exit. They retain the surveyed joins,
road widths, number of lanes, kerbs and 611 stops. The largest shift
is 2.375 m on entry and 0.375 m on exit. The short guide stripes
follow the adjusted paths and taper towards the straight dividers.
The eastern hatch outlines allow for the inside lane on each bend.
The lower strips of asphalt stop beneath the apron. Without this trim
they would extend behind the kerb by as much as 2.56 m. The longest
chord of a coarse strip needs a further 35 cm inset to stay hidden.

Run `node test/xian-transit.mjs` to check both directions of the 611
at 10 cm intervals. The clearance estimate uses the centre, both
axles and the corners of the bus's rectangular footprint.

### North and West Streets

The [view from the northwest](https://github.com/Zhangyi-cn/toursim/blob/35a004c0256cfa76da8e7d332c029cc7dad5cdb3/tourism-server/static/images/attractions/20250320_e7433cea.jpg)
shows a curved yellow line following the circle on 北大街. The bars
rise in the same direction on either side of a rounded opening.
The tower corners, arches and inner kerb give an estimated scale.
The bars repeat at about 2.15 m along the street and run roughly
68 cm north for every metre east.

The apparent centre of the opening differs by several metres from
the model's median fence. The [paint](apron-markings.js) follows
the fence and leaves room for the inner lanes
[entering](https://www.openstreetmap.org/way/254489534) and
[leaving](https://www.openstreetmap.org/way/28358444) the ring.

The [dusk view from the southwest](https://github.com/RZY631/Xi-an-Travel-Tips-Website/blob/744b3e63b7006d995de56136abb5659c04ae336f/WebRoot/images/spot1.png)
looks down 西大街 towards the tower. Its foreground hatch extends
further north of the fence than south. In this view the bars run
about a metre west for every metre north. The estimated repeat
distance along the street is 2.4 to 2.6 m. The opening has room
for the [inbound lanes](https://www.openstreetmap.org/way/257224672)
and the [outbound lanes](https://www.openstreetmap.org/way/28296475).

Widths, offsets, colour and wear in these views are visual estimates.
