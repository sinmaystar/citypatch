# Xi’an modern landmarks

These sites replace selected shells in the [bundled survey](../sources/README.md). Coordinates use the survey's east and south axes in metres. An anchor is a footprint, not a spawn. First vertices identify the original rings, including duplicates with no names. Site builders install the physical volumes before streaming. The renderer batches the visible shells and details by tile. Run `node test/xian-modern.mjs` to check public approaches and compare rendered heights with collision heights at each distance.

The dimensions below guide the game. They do not establish surveying accuracy, access rights or the current state of construction. Canopies, planting, roof equipment, lighting and facade module sizes are estimates. Photographs and third-party descriptions are references only. No photographs or third-party models are bundled.

## Chang’an South Road

- Shaanxi TV Tower at (−106, 7027) has two overlapping base records. The model uses a single faceted plinth, a tapered shaft, a glazed observation chamber and a segmented aerial. It uses 249 m for the tip. The [secondary height survey](https://github.com/Shad0w23333/xian3d/blob/ff6f9a51898eddcb337280a87924064c40b7c1a8/research/refs/dossiers/core_south.json) also lists 245 m. Compare the [daylight profile](https://github.com/Shad0w23333/xian3d/blob/ff6f9a51898eddcb337280a87924064c40b7c1a8/research/refs/skyline/tvtower1.jpg), [facets and shaft](https://github.com/Shad0w23333/xian3d/blob/ff6f9a51898eddcb337280a87924064c40b7c1a8/research/refs/skyline/tvtower_xian.jpg) and [night lighting](https://github.com/RZY631/Xi-an-Travel-Tips-Website/blob/744b3e63b7006d995de56136abb5659c04ae336f/WebRoot/images/night3.png).
- Shaanxi Natural History Museum has a northern science hall with an approximately 38 m sphere near (−102, 6854). The survey repeats its lower footprint. The southern crescent follows the mapped outline around an open court near (−102, 7178). The [public buildings survey](https://github.com/Shad0w23333/xian3d/blob/ff6f9a51898eddcb337280a87924064c40b7c1a8/research/refs/dossiers/public.json) reports the diameter.

## Jinye Road

The [Gaoxin reference dossier](https://github.com/Shad0w23333/xian3d/blob/ff6f9a51898eddcb337280a87924064c40b7c1a8/research/refs/dossiers/gaoxin.json) is a secondary source for the reported heights and architectural details. Its references include CTBUH and project reports. Locations and orientations here come from the game survey. On nearby glass, the reflected skyline uses simplified bounding volumes around this junction and a procedural background. The reflected sky and lights follow the time and weather.

- Maike Centre and Grand Hyatt Xi’an occupy three overlapping survey records. We keep the survey heights of 216 m and 155.4 m. Other accounts give 161 m or 165 m for the hotel. A two-storey link crosses the court near (−6155, 7397) at about 100 m above grade. The original 216 m extrusion across the block would close the pedestrian passage. The [entrance](https://github.com/ada-yq225/HotelCollections/blob/f2acd4ee73ea21ecde6f86e9d296af2ed8fc1e77/public/hotel-media/grand-hyatt-xian-4.jpg) and [diagonal screen](https://github.com/ada-yq225/HotelCollections/blob/f2acd4ee73ea21ecde6f86e9d296af2ed8fc1e77/public/hotel-media/grand-hyatt-xian-3.jpg) guide the reconstructed corner profiles, canopy and structure. Exact spans, shopfronts and deck thickness are estimates.
- Greenland Centre A and B are 270 m tall. Compare the [2017 corporate report](https://github.com/zhengtxecon/annual_report_text/blob/641cacd5cb1900e1d32b7c1987453dc3bd5b74aa/600606_2017_extracted.md), [design views](https://github.com/Shad0w23333/xian3d/blob/ff6f9a51898eddcb337280a87924064c40b7c1a8/research/refs/skyline/greenland_sheet.jpg) and [overhead view](https://github.com/Shad0w23333/xian3d/blob/ff6f9a51898eddcb337280a87924064c40b7c1a8/research/refs/skyline/sat/greenland.jpg). B shares a survey envelope with its low west wing. A partly overlaps the mall. The chamfer increases from about level 16 and runs up to a sloping crown. Its final depth, mirrored orientation on B and podium heights are estimates.
- Guorui Xi’an Financial Center at (−6005, 7359) is 350 m tall with 75 storeys. The [north elevation](https://github.com/Shad0w23333/xian3d/blob/ff6f9a51898eddcb337280a87924064c40b7c1a8/research/refs/skyline/ifc_guorui.jpg) and [morning skyline](https://github.com/Shad0w23333/xian3d/blob/ff6f9a51898eddcb337280a87924064c40b7c1a8/research/refs/skyline/cbd_morning.jpg) show five pairs of horizontal vents and a recessed neck below the projecting cap. The China Railway tower to the east rises to 230 m at the tips of its corner fins. An alternative height is 238 m. The [overhead image](https://github.com/Shad0w23333/xian3d/blob/ff6f9a51898eddcb337280a87924064c40b7c1a8/research/refs/skyline/sat/cbd_core.jpg) guides roof equipment and helipads. Roofs in that image show substantial parallax, so ground plans take precedence.
- Yongwei Times Center at (−6160, 7602) and Shaanxi Yongli International Financial Center near (−5896, 7496) both use 212 m. The [staggered slabs](https://github.com/Shad0w23333/xian3d/blob/ff6f9a51898eddcb337280a87924064c40b7c1a8/research/refs/skyline/gaoxin_maike.jpg) and [street sign seen from the café](https://github.com/Shad0w23333/xian3d/blob/ff6f9a51898eddcb337280a87924064c40b7c1a8/research/refs/skyline/gaoxin_maike4.jpg) identify Yongwei south of Jinye 1st Road. The division between Yongli’s main tower and its eight-floor wing is inferred. A separate lower building of the same name across the road retains its survey profile.

## Greenland City Gate

The Tangyan Road circle contains four arc-shaped office wings, a central barrel-shaped footprint at (−5466, 7012) and four unlabelled structures. All five main outlines use the survey’s estimate of 72.6 m for 20 storeys. The Gaoxin dossier describes the four wings, their stone end walls, vertical curtain walls and signage, citing this [2023 photograph](https://commons.wikimedia.org/wiki/File:Xi'an_Hi-Tech_Zone_Governors'_Office_Building,_Nov_14_2023.jpg). The dossier estimates 64.2 m. The central building’s facades, roof light, marquees and exact sign locations are conjectural. The four unlabelled footprints have no mapped height. We treat them as lower annexes of 4.6–11.7 m.

## The Ritz-Carlton, Xi’an

The survey gives an unmeasured 20.5 m envelope on Keji 2nd Road. The [daylight view](https://github.com/ada-yq225/HotelCollections/blob/f2acd4ee73ea21ecde6f86e9d296af2ed8fc1e77/public/hotel-media/ritz-carlton-xian-3.jpg) shows the pale podium, projecting returns and offset black frames. The [entrance at night](https://github.com/ada-yq225/HotelCollections/blob/f2acd4ee73ea21ecde6f86e9d296af2ed8fc1e77/public/hotel-media/ritz-carlton-xian-4.jpg) shows about thirteen rows of rooms above the podium and an illuminated ring on a polished base. We reconstruct the corner at (−4581, 3985) with an estimated 88.6 m overall height. The tower position within the survey envelope and details of the forecourt are estimates. The reflecting pedestal uses a local approximation of the ring for the reflected ray.

## Keji 8th Road

The Yanchang Petroleum Research Centre has a single 217 m survey record covering a roughly 236 by 62 m envelope. The Gaoxin dossier cites the [design institute's account](https://www.thepaper.cn/newsDetail_forward_5437062) for the elliptical tower, three glass atria on its eastern side, a 195.45 m main roof and a 217.6 m crown. We place the tower near the west end at (−5229, 5950). Its exact location, axis, roof inclination, courtyard and 36 m side wings are estimates. We did not use an image labelled `yanchang.jpg` in the reference set because it shows the name of another business.

## Software New Town

- The game survey identifies 18 numbered buildings of the phase II research campus, Samsung's research centre and four smaller unlabelled structures. It gives B2 a height of 40.6 m. We model the second outline of A9 as a low extension. The [2026 REIT listing enquiry response, public transcription](https://github.com/wushiyi-fish/REITs-Quartz/blob/d9436b51d746d0bcd57d780ba38ba9d3c447ec18/content/szse/首发/回复意见/平安西安高科产业园.md) includes leases on C1 level 12, C2 level 21 and C3 level 7, and a unit numbered 1102 in B3. Those references establish lower bounds or suggest floor counts. We estimate C1 and C3 at 12 storeys and C2 at 21. Apart from B2 the model assumes 3.78 m per storey plus 2.31 m for the taller lobby and parapet. Facades, entrances, plant rooms, landscape and the heights of the other buildings are inferred.
- Xi’an High-Tech International Conference Centre at (−10444, 4859) follows the mapped parcel just south of Tiangu 6th Road. The Gaoxin dossier cites [Shaanxi construction industry records](https://www.sxjzy.org/h-nd-20609.html) for 23.79 m. It also reports a 114.8 by 92.3 m plan. The survey measures roughly 115 by 121 m. We interpret the larger footprint as the cantilevered roof and use a hall depth of 92.3 m. The slope, porticoes and sunshades are estimates.

## Fengdong Avenue and Fuxing Avenue

China International Silk Road Centre is the construction site in Fengdong. The Gaoxin financial district is elsewhere. This is a reconstruction of the reported 2024–25 construction stage. The [east and west districts dossier](https://github.com/Shad0w23333/xian3d/blob/ff6f9a51898eddcb337280a87924064c40b7c1a8/research/refs/dossiers/east_west.json) quotes a [May 2025 report](https://news.qq.com/rain/a/20250528A084CH00) describing 61 core floors, over 40 levels of steel and 15 of glazing. A [later news transcript](https://github.com/BedtimeNewsStudio/BedtimeNews-Transcripts/blob/860d9be8e406d68bc34a55cd076bdc74ff50a212/contents/ShuiQianXiaoXi/1001-1100/1064.md) also places the structure near 300 m. We use 300 m for the core, 203.3 m for the frame and 73.7 m for the glass. The latter two heights and crane geometry are estimates. The design height was 498 m. The model does not establish the current construction status.

The footprint is uncertain. The dossier gives 108.768209° E, 34.258591° N, a 1,111 m² rectangle among many comparable small buildings in the southern group. [Greenland’s 2021 report, projects 619 and 624](https://github.com/zhengtxecon/annual_report_text/blob/641cacd5cb1900e1d32b7c1987453dc3bd5b74aa/600606_2021_extracted.md) lists the DK3 complex and the DK4 tower separately. DK4 has about 287,096 m² of floor area above ground. We use the isolated 3,139 m² outline with projecting corners at (−16171, 132), roughly 154 m northwest of the dossier point. Its size is more consistent with about 100 planned floors and the site southeast of the junction. The assignment is an inference. The southern rectangles retain their game survey profiles.

The fenced yard, security gate, site huts, hoisting angles and framing pattern are inferred. The steel grid has separate floor and column collisions and the cranes have solid masts and machinery decks. Narrow diagonals, jibs and cables are visual details.

## Future Eye Lake

Xi’an Grand Theatre stands on the western bank in the Silk Road Science City. The [transcribed Sanqin Daily report on the 2018 plan](https://github.com/txtcn/data/blob/01779c64c4bc5e7aac827b0a24de0f37345c5276/mt.sohu.com/三秦都市报网/18527#L145-L147) places the Silk Road International Financial Centre district around Future Eye. We do not place the Fengdong tower here or assume that all proposed towers are complete.

The [venue notes](https://github.com/Shad0w23333/xian3d/blob/ff6f9a51898eddcb337280a87924064c40b7c1a8/research/refs/landmarks2026/venues.json) and [secondary site observations](https://github.com/Shad0w23333/xian3d/blob/ff6f9a51898eddcb337280a87924064c40b7c1a8/research/refs/dossiers/model_log_gaoxin.md) describe eight mountain-like ridges reaching towards the lake. The Gaoxin dossier cites [December 2024 photographs](https://news.qq.com/rain/a/20241226A0A2QL00) for the green and blue glazed masonry, horizontal grey stone courses and scattered square windows, and a [September 2025 report](https://www.sxdaily.com.cn/2025-09/28/content_11349742.html) for the opening. We used the descriptions in the secondary sources.

The 41 survey vertices around (−11034, 13503) define the 40,264 m² platform. The game splits the original 13.2 m envelope into eight folded volumes, 7 to 29 m high. Their plan, slopes, four ramps, signs, recessed entrances and lights are estimates. The public paths pass under the canopies. The doors close off the auditorium interiors. A simplified profile of each hall supplies the moving lake reflections. It omits moving subjects and small architectural details. The physical floor follows the ramp and roof slopes. Camera rays against those surfaces use the upper bound of each section.

## Shidai Guangchang

The eastbound sightline from the Gaoxin SkyShuttle platform crosses the bend above the square. OpenStreetMap way 246285613 is a public square. Its centre was covered by a generated 22.5 m block. The model opens the crossing, follows the oval and places trees on the lawn away from the guideway. The radial walks, benches and lower portions of the white cable frame are estimates. The [platform photograph by Takatsuki225](https://github.com/kirklandwaterbot/metro-memory/blob/b99b6310797eab11522fcab559e68455c85f1939/public/images/asia/china/xian-byd/opengraph-image.jpg) (CC BY 4.0) shows the masts and upper ties behind the train.

In the gaps between masts the photograph shows both broad crowns and
pointed evergreens. Two pines and a plane tree rise above the lower
planting. Their species, positions and heights of about 19–21 m are
estimated. The photo shows lower foliage below the spans. The model
places seven shorter trees and their undergrowth on the western lawns
behind the guideway. This planting follows the oval walk. The trees
leave both the radial paths and the space under the tracks open.

The rounded glazed corner east of the square is Chongli Wanhui Centre.
[Way 1015411628](https://www.openstreetmap.org/way/1015411628) fixes the
wall alignment. [Hotel node 9366819894](https://www.openstreetmap.org/node/9366819894)
agrees with the Hanting lettering. The estimate of 54.24 m to the crown
uses the view over the curve and the apparent size of the windows.
Twelve rows of glazing rise above the shops. Neither the height nor the
number of occupied floors has been surveyed.

In the platform photo the glass corner occupies about 70 of the 420
pixels across the centre at a width of 900 pixels. An 8.2 m setback
along each surveyed wall gives a similar proportion from the platform.
The western elevation has vertical fins at the northern end and paired
storeys framed in pale stone beneath a deeper top tier. The back walls,
entrance off Guodu North Street, gym lettering, roof equipment and
planting are interpretations. The model has no hotel interior.

The sightline across Qiye Yihao Park reaches a pair of red apartment
towers roughly 830 and 890 m away. A 63.5 m placeholder on J12 hid them.
The [industrial park description][park] and the low roof at the left of
the photograph are consistent with low office buildings. The model uses
four or five storeys for this row. The twelve footprints in
[the park](https://www.openstreetmap.org/way/1014212871) include the
stepped plans of [J11](https://www.openstreetmap.org/way/375029988)
and [J12](https://www.openstreetmap.org/way/375029980). The model places
their lobbies on the longest frontage facing the Xifeng service road.
The canopies, windows, paving and 2.07 m plant rooms on the roofs are
estimates. The main roofs reach 16.9 m, or 20.8 m at
[building 1](https://www.openstreetmap.org/way/375029962).

The paint and heights of the two Shengshi Chang’an towers and adjacent
blocks are fitted to the image.
The [area height summary][towers] lists 18, 30 and 31 storeys in this
estate. [A listing at Jinyu Lanyuan][listing] gives 25 storeys. These
are checks on the range for each development. Individual floor counts
and the assignment of numbered buildings to the silhouettes remain
estimates. No surveyed height is overridden.

The platform view shows buff and russet returns around dark window
stacks and narrow pale piers. [Block 38](https://www.openstreetmap.org/way/1015411661)
and [block 39](https://www.openstreetmap.org/way/1015411662) keep the
notches between their wings. Nine other blocks in Shengshi Chang’an
and [Jinyu Lanyuan 8](https://www.openstreetmap.org/way/1015411674) use their
own orientations. Each storey adds about 3.03 m to the main roof, with
0.81 m for the parapet. The window projections, condensers, north
entrances and 2.85 m lift overruns are estimates. The model shortens
the canopies beside the narrow paths at blocks 10 and 17.

These footprints still count when measuring gaps between housing rows.
Otherwise the space occupied by a detailed model would look like an
empty lot. Counting it keeps the neighbouring block 8 at 46.8 m and
the unlabelled courtyard building near (−6517, 10100) at 22.4 m.
Both are estimates from the local street layout.

The routes and plots use the local survey. The game includes no
copies of listings or photographs.

[park]: https://github.com/midouzha/Article-crawler/blob/629bd85f2822d19f59f0ec52ac3bae51be75d3f9/results/经典宣传活动策划案2.txt
[towers]: https://github.com/Shad0w23333/xian3d/blob/ff6f9a51898eddcb337280a87924064c40b7c1a8/research/audit/heights_report.md
[listing]: https://github.com/BigLiuH/Second-hand-housing-information-query-and-prediction-system/blob/a888fb7d0a3eb04713d6716eb2652f953ddc7783/Project2/源代码及数据/西安.csv

## Dadu Hui, Keji Road

The [shopping street photograph][dadu-photo] shows an open south entrance, a
sloping cafe roof, cyan strips between projecting signs, and two apartment
blocks behind the cafe. The [accompanying guide][shopping-guide] places the
complex northwest of the Keji Road and Gaoxin 4th Road junction. The image
has no GPS tag. The [cafe
location](https://www.openstreetmap.org/node/9009899638) and [Duhui Mall
outline](https://www.openstreetmap.org/way/973493159) come from the survey.
Ways 973493160 through 973493169, 989908776, 991636984 and 991636985 locate
the numbered buildings and detached shops.

Look north, slightly east, near (−5019.45, 2523.44) on the plaza. The gap
between buildings 1 and 2 should appear above the cafe. A perspective fit to
these edges gives a cafe ridge near 13 m and a commercial roof near 25 m.
Both are estimates. A long supplementary footprint across the entrance would
hide the shops and block the walk. The reconstruction omits this footprint.
The neighbouring kiosk remains in place. An unnamed outline at (−5007.5,
2352.125) has an estimated roof near 47 m that obscures the gap. We keep its
footprint and give it two storeys like the surrounding pavilions.

[The design account](https://www.sohu.com/a/386048567_120139690) describes
an L-shaped walk between seven towers. The [office
directory](https://www.gaoxindaduhui.cn/) and a [tenant in
7B](https://tangent.com.cn/lxwm) support a high west wing. The office and
hotel roofs near 98 m are estimates based on [reported floor
counts](https://m.fang.com/xiaoqu/xian-3611066000.html). The survey locates
the outer walls. Setbacks above the shops are approximate.

[July 2021 street photographs](https://polong.pixnet.net/blog/posts/11405468935)
show the side lettering on the cafe, a bright phone shop at the corner,
light stone bands across the walk and a Glorious Plaza sign. The [phone
shop location](https://www.openstreetmap.org/node/9009899641) agrees with
the southeast view. The July photographs show violet strips. The model uses
the cyan strips in the first photograph. The sign position and paving
dimensions are estimates.

Window displays have separate counter and back wall depths. The shops are
closed to the player. Finishes, counters, equipment, umbrellas, decorative
lighting, individual storefront widths and most tower heights are estimates.
The signs mix generic names with mapped and photographed tenants. Their
positions and current operation are unverified. Run `node
test/xian-gaoxin.mjs` to check the walk, building collisions, sight lines
and roof heights at each distance. The tower roof lights, staggered stone
courses and reflected shop fronts are approximations. The eastern row of
light boxes ends where the mall returns to the east. The western row
continues farther north.

## T11 Block, Tangyan Road

The [mall at 11 Tangyan Road](https://www.openstreetmap.org/way/988359466)
includes both sides of an east-west street. A recessed western entrance and
the gap between the six towers in ways 988359467 through 988359472 suggest
the axis. A [phone shop](https://www.openstreetmap.org/node/9135694536) and
[restaurant](https://www.openstreetmap.org/node/9135694532) face each other
across the western half. The walk continues under the bridge to Fenglin
Road.

The [leasing profile](https://www.sych100.com/h-nd-88.html?groupId=-1)
locates the six towers between Tangyan and Gaoxin 5th (Fenglin) roads. It
lists three retail floors above ground and one below. Only the three above
ground appear here.

The [2017 opening guide](https://www.sohu.com/a/166868388_351305) places
Kafelaku Coffee in unit L1-60 on the south side of the west plaza.
[A 2018 account](https://m.winshang.com/news649954.html) also lists this
branch. The cafe sign to the right of the sculpture supports a view facing
east. The shop and its parasols represent the photographed period. The
model does not identify the present occupant.

The [night photograph][gallery-photo] has no camera coordinates. It shows
the lettering over a curved gallery, a lit sculpture and seating under
burgundy umbrellas. Look east near (−5260, 3274) or fly to about 8 m above
the paving near (−5247, 3263). The bridge position near towers C and D,
profile, 9 m clearance, sculptural ribs and pattern of light on the paving
are interpretations of that view. The model does not establish when or how
long the display was in place. The coloured light follows the game’s
night cycle. Each metal ribbon has its own landing surface, leaving space
between the tips. The two courts supply 22 pedestrian routes for the
market walkers between 08:00 and 23:00 game time.

The survey gives both A and B 41 levels and 200 m. The [office
directory](https://www.heshengjingguang.cn/) identifies A as the only
41-storey tower. The [property
listing](https://m.fang.com/xiaoqu/xian-3611095130.html) puts building 1 at
about 200 m. The model uses 169.9 m for A and leaves the survey intact. The
[steel contractor](https://www.hxss.com.cn/newsshow/602.html) gives this
structural height. A [2021 case study, page 72][tower-case] gives the same
building height for the completed 41-storey building 1. It lists the site at
13 Tangyan Road. We match A to building 1 by its floor count. The height of
any crown above the roof remains uncertain. B through F use about 100 m
each, following the property listing. The stores have window displays only.

[dadu-photo]: https://github.com/RZY631/Xi-an-Travel-Tips-Website/blob/744b3e63b7006d995de56136abb5659c04ae336f/WebRoot/images/shopping7.jpg
[shopping-guide]: https://github.com/RZY631/Xi-an-Travel-Tips-Website/blob/744b3e63b7006d995de56136abb5659c04ae336f/WebRoot/shopping2.html
[gallery-photo]: https://github.com/RZY631/Xi-an-Travel-Tips-Website/blob/744b3e63b7006d995de56136abb5659c04ae336f/WebRoot/images/shopping9.jpg
[tower-case]: https://24959527.s21i.faiusr.com/61/ABUIABA9GAAgyYiuhQYokMC6ogE.pdf#page=72
