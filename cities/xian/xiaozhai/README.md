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
- [The street test](../../../test/regional/xian-streets.test.mjs) walks
  both ways along 22 paths, samples the rendered structure underfoot and
  checks vehicle lane clearances. [The mall test](../../../test/xian-mall.mjs)
  continues through the door at the northeast corner.
