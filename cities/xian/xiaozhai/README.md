# Xiaozhai crossing

[The Xi’an survey](../sources/README.md) preserves the foot routes and the
four signal nodes at the junction of Chang’an Middle Road and Xiaozhai East
and West Roads. The paths understate the area people walk on. For the deck
edges we also used [the western bridge outline](https://www.openstreetmap.org/way/1419577650),
[the eastern span](https://www.openstreetmap.org/way/1419576394),
[the northern span](https://www.openstreetmap.org/way/1419575938) and the
adjoining corners in the same OSM extract. Map data © [OpenStreetMap
contributors](https://www.openstreetmap.org/copyright), ODbL 1.0.

[The view looking east](https://github.com/Shad0w23333/xian3d/blob/ff6f9a51898eddcb337280a87924064c40b7c1a8/research/refs/buildings/Xiaozhai_Foot_Bridge.jpg)
shows paired flights turning at a common landing, a light fascia, pink
piers, a planted median and the commercial fronts. We compared a camera on
the western span with this view. It is a visual reference only. Shop signs,
traffic and landscaping change over time.

- The walking surface is about 6.1 m wide on the straight east and west
  spans. Its elevation follows the upper entrance to SAGA. We fitted the
  corner radii to the mapped stairs. The intermediate platforms share a
  height at each turn. The step count, soffits, bearing locations and
  handrails are estimates. The feet follow a continuous ramp through the
  step centres.
- Both slip roads retain their original curves. A single asphalt surface
  covers the shared turning area. Signal phases follow the traffic system.
  People on the upper level use the bridge deck, with separate pavement
  routes below. Pedestrian and vehicle counts are simulated.
- The stair at [metro exit F](https://www.openstreetmap.org/node/7813331067)
  sits by the north edge of the [shelter](https://www.openstreetmap.org/way/1419577667).
  We inferred its orientation from the roof. The lamp heights, kerb radii,
  fence lengths and parking density are estimates from the street scene.
  The red awning informed a fictional rose cake stall by exit D.
- [The street test](../../../test/regional/xian-streets.test.mjs) walks
  both ways along 22 paths, samples the rendered structure underfoot and
  checks vehicle lane clearances. [The mall test](../../../test/xian-mall.mjs)
  continues through the door at the northeast corner.

## International Trade Centre

The site southeast of the crossing combines six footprints. The tower
follows [1419576058](https://www.openstreetmap.org/way/1419576058), the concave
office slab behind the outdoor screen. The curved shopfront belongs to
[1419576565](https://www.openstreetmap.org/way/1419576565). Its edge passes
through the nine survey points along the arc. Ways 1419576650, 1419577519,
1419577786 and 1419577329 close the rear and the spaces between the two
curves. All six lack height and storey tags in the source extract.

We aligned a view at approximately (−129.67, 4064.26) in the city’s metre
grid to the east-facing photograph above, using the bridge piers and the
sides of the street. The eye is 1.69 m above the deck, with a 49° vertical
field of view at 4∶3. The screen’s lower edge falls near 22.4 m above the
shopfront datum and the upper edge near 36.6 m. The window bands suggest
a pitch near 3.3 m. The 15 upper floors, roof elevation, plant rooms and
the unseen side are estimates. The rendering shows the exterior. The
market signs follow the photograph and may differ from present tenants.
The poster, lettering and fittings were drawn for CityPatch.

[The exterior test](../../../test/xian-xiaozhai.mjs) compares the wall,
display and roof surfaces to the physical site across the detail levels.
