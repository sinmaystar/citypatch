# Ginwa Plaza west of Yongning Gate

The [mapped hotel](https://www.openstreetmap.org/way/1284310797) at [18 West Huancheng South Road](https://hotel.cncn.com/hotel-381581) is one continuous footprint. Its first survey vertex is (−425.125, 1066.25). The ordinary block in this build stood 22.5 m high. The [hotel description](https://baike.so.com/doc/306891-324909.html) reports 21 floors. Multiplying that count by 3.6 m would give 75.6 m. It gives little information about the roof shapes or the height difference between the two towers.

## Reading the photographs

In the [view west from the city wall](https://github.com/ada-yq225/HotelCollections/blob/f2acd4ee73ea21ecde6f86e9d296af2ed8fc1e77/public/hotel-media/w-xian-5.jpg), the name runs down the left tower and a line of lights flares out above the rounded right tower. At 2048 × 1365 the lettering starts near (304, 504) and ends at (307, 615). The rounded tower spans columns 564 to 706 and its two aerials end near (628, 319) and (640, 325). The [daylight photograph of a sentry](https://github.com/GZ-Metal-Cell/GZ-Metal-Cell.github.io/blob/2359da215bbe735eaab04b166031f323db418784/posts/Diary-%E6%AF%95%E4%B8%9A%E6%9C%80%E5%90%8E%E7%96%AF%E7%8B%82%E4%B9%8B%E8%A5%BF%E4%BA%AC%E8%A5%BF%E4%BA%AC%EF%BC%81%EF%BC%88%E8%A5%BF%E5%AE%89%E5%9F%8E%E7%AF%87%EF%BC%89/121531.webp) independently shows the eastern barrel roof above its neighbour. The photograph dimensions are 1280 × 960 and the visible end of the barrel peaks near (262, 454). The capture dates and lenses are unknown.

The [sentry camera positions](../ramparts/README.md#the-first-three-sentries-west-of-south-street) come from the wall. The hotel fit used these cameras, the footprint boundary, window bands, signs and the two roof outlines. The bright strips at columns 369–403 in the evening view run from row 497 to 655 in 13 bands roughly 13 pixels apart. At columns 592–611 the western stack has 15 bands between rows 448 and 669, about 16 pixels apart. Several lower floors are hidden by the wall. Those counts refer to visible bands.

| Height above the local datum | Eastern wing | Western drum |
| --- | ---: | ---: |
| Shared podium | 16.95 m | 16.95 m |
| Top of windows | 56.04 m | 70.56 m |
| Typical spacing | 3.01 m | 3.57 m |
| Roof crown | 63.11 m | 82.56 m |
| Aerial tips | | 98.29 m and 99.68 m |

The fitted barrel gave 3.68 pixels root mean square error per coordinate in the evening photograph and 8.39 in the second, with a crown at 63.35 m. The model rounds the profile to a semicircle. A second pose that held the existing arch and sentry geometry fixed lowered the fitted crown to 61.41 m. For the rounded tower the residual was 2.67 pixels. The second pose moved its centre about 7.2 m north and lowered the crown to 79.86 m. These are perspective estimates. The room layout, podium cladding, entrance and less visible roof details are inferred.

The [southeast night view](https://github.com/RZY631/Xi-an-Travel-Tips-Website/blob/744b3e63b7006d995de56136abb5659c04ae336f/WebRoot/images/night4.png) shows both aerials at the far left, around column 22 and row 182 at 1437 × 986. With a pinhole camera fitted to 31 wall and square points, the model places the aerials around (−49, 178). Letting the lens apply a radial factor of `1 − 0.3501r²` and including the tower gives (23, 187), leaving the right edge of the crown about 12 pixels short. Here `r` is measured in focal lengths. The wall and square error rises from 8.54 to 9.78 pixels per coordinate. The two fits constrain height more closely than east–west placement. The model keeps the location from the wall view.

The wall-facing lights change strength along the west curve and toward the podium. Compare the rectangle (323, 506) to (405, 637) over the east façade and (618, 479) to (689, 622) over the west at 2048 × 1365. The 97th percentiles by RGB channel are `#dec4b7` and `#cab6a5`. In an October clear-weather frame at 18.34 h, scaled to 900 × 600, the same rectangles gave `#d4beb5` and `#c5b2aa`. At this resolution a mullion can fill a pixel. The photographs have no common exposure calibration.

Try the view from (−92.46, 824.16), 425.18 m above datum, yaw −107.30°, pitch −0.14° and vertical field of view 49.91°. This camera stands beside the western railing of the gatehouse apron. It is closer to the edge than the fitted camera, so the near wall stays out of the frame.

Each entrance canopy has an underside 4.46 m above the podium datum. The projections of 1.88 and 2.93 m and the overhead equipment are estimates. Both entrances are closed. The exterior walk stays open.

Run `node test/xian-ginwa.mjs` to check the approach, five viewing distances, the two curved roofs and the narrow mast collisions. Run `node test/xian-modern.mjs` for the other landmarks using the shared materials.
