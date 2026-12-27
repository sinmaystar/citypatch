# Singapore passenger fleet

> 这是新加坡制作记录。文中的日期、测量值和本地留档对应当时的版本。当前验证方法见[贡献指南](../CONTRIBUTING.md)。

CityPatch uses 35 separately dimensioned vehicle studies. The traffic renderer, dispatchable vehicles and garage use the same mesh library. Five of the bodies expose mounting points for taxi signs. Eligibility and paint schemes are gameplay choices. The operator’s [rental fleet](https://zig.live/drivers/rent-with-zig/?tab=taxi) and [taxi types](https://zig.live/riders/fares/) helped select silhouettes visible on Singapore roads.

## What the models represent

The numbers below are the dimensions **used by the game**, in millimetres. Width excludes mirrors. The reference links cover the model or an adjacent year or trim. A market variant can have different bumpers, wheels, overall height and battery packaging. Only the four principal dimensions were prioritised as hard constraints. The wheel tracks, individual panel breaks, seat coordinates and profiles were drawn from visual references and adjusted to fit a shared adult rig. All vehicles have right-side controls. The meshes are original procedural work, with neutral emblems and a shared legible display system. No manufacturer CAD, original artwork, photographic textures or licensed brand assets were imported.

| Body | L × W × H | Axle spacing | Reference | Shape under review |
|---|---:|---:|---|---|
| Toyota Corolla Altis | 4630 × 1780 × 1435 | 2700 | [Data](<https://i.i-sgcm.com/new_cars/cars/12647/brochures/brochure_20200109114555.pdf#page=14>) · [View](<https://motoristprod.s3.amazonaws.com/uploads/redactor_rails/picture/data/2742/motorist-mreview-toyota-corolla-altis-2020-to-buy-or-not-to-buy.jpg>) | Short deck, swept light bar and lower horizontal intake. |
| Hyundai IONIQ 5 | 4635 × 1890 × 1647 | 3000 | [Data](<https://www.hyundai.com/sg/static/fo-brand/assets/etc/IONIQ5_SG_Brochure_1.pdf#page=21>) · [View](<https://www.businesstimes.com.sg/lifestyle/hyundai-ioniq-5-cat-review-singapore-special>) | Very long wheelbase, faceted flanks and pixel light guides. |
| Toyota Alphard † | 4995 × 1850 × 1935 | 3000 | [Data](<https://global.toyota/pages/global_toyota/your-vehicle/ALPHARD40_1.pdf#page=1>) · [View](<https://www.carzworld.com.sg/cdn/shop/files/IMG_0511.jpg?v=1739336182>) | Sliding-door tracks, stepped side glass and tall slatted nose. |
| Toyota Prius † | 4600 × 1780 × 1430 | 2750 | [Data](<https://toyota.jp/pages/contents/prius/005_p_001/5.0/pdf/spec/prius_spec_202312.pdf#page=1>) · [View](<https://news.nestia.com/detail/All-new-Toyota-Prius-Hybrid-now-available-in-Singapore/12283346>) | Shallow bonnet and continuous wedge into a fastback roof. |
| Hyundai Ioniq Hybrid † | 4470 × 1820 × 1445 | 2700 | [Data](<https://www.dezosmanuals.com/wp-content/uploads/2021/07/2017-Hyundai-Ioniq-HEV.pdf#page=486>) · [View](<https://carchoice.com.sg/certified-pre-owned-cars/pre-owned-hyundai-ioniq-190523>) | Low teardrop liftback and angular hybrid front grille. |
| BYD e6 † | 4695 × 1810 × 1670 | 2800 | [Data](<https://sg.byd.com/wp-content/uploads/2021/11/BYD-e6-Spec-Sheet-Sime-Darby-2th-Nov-2021.pdf#page=2>) · [View](<https://www.carzworld.com.sg/products/byd-e6-electric>) | High eye point, blunt corners and a long utility roof. |
| Toyota Noah † | 4695 × 1730 × 1895 | 2850 | [Data](<https://toyota.jp/pages/contents/noah/004_p_001/4.0/pdf/spec/noah_spec_202311.pdf#page=1>) · [View](<https://www.carousell.sg/p/toyota-noah-new-facelift-1-8-hybrid-r90-1254496165/>) | Upright rear, double waist cuts and deep front glazing. |
| Toyota Camry | 4885 × 1840 × 1445 | 2825 | [Data](<https://i.i-sgcm.com/new_cars/cars/12427/brochures/brochure_20190111102542.pdf#page=12>) · [View](<https://m.sgcarmart.com/used_cars/leasing.php?ID=1313437>) | Long overhangs with a wide lower grille taper. |
| Honda Civic | 4678 × 1802 × 1415 | 2735 | [Data](<https://www.honda.com.sg/images/cars/brochure/civic/Honda-Civic-Catalogue.pdf#page=6>) · [View](<https://www.honda.com.sg/reviews/247-2021-honda-civic-driven-best-11.html>) | Low belt, angular brow and stepped inner tail contour. |
| Mazda 3 | 4660 × 1795 × 1440 | 2725 | [Data](<https://imgcdn.zigwheels.co.th/brochures/17/198/mazda-3-sedan-381644.pdf#page=17>) · [View](<https://www.carzworld.com.sg/products/mazda-3-mild-hybrid-1-5a-classic-2>) | Deep oval grille, narrow lamps and concave shoulder. |
| BMW 320i | 4709 × 1827 × 1435 | 2851 | [Data](<https://www.press.bmwgroup.com/austria/article/attachment/T0300355DE/437538#page=1>) · [View](<https://shaunchng.com/automotive/a-look-at-the-new-bmw-g20-320i-and-review/>) | Twin grille openings and a return in the rear glass. |
| Mercedes-Benz E 200 | 4923 × 1852 × 1468 | 2939 | [Data](<https://static.oneweb.mercedes-benz.com/css-oom-assets/en-om/pdf/mercedes-e-class-saloon-2018-march-w213-audio20-owners-manual-1.pdf#page=441>) · [View](<https://www.carzworld.com.sg/products/mercedes-benz-e-class-e200-exclusive?variant=44129651490995>) | Paired grille bars and a generous rounded shoulder. |
| Tesla Model 3 | 4720 × 1850 × 1440 | 2875 | [Data](<https://www.tesla.com/ownersmanual/model3/en_sg/GUID-FDDB10EF-FFA9-46EB-B8CC-03614AE92B6B.html>) · [View](<https://www.asiaone.com/lifestyle/tesla-model-3-110-review-most-affordable-tesla-comes-without-its-usual-punch>) | Smooth electric nose and sweeping roof, single centre display. |
| BYD Seal | 4800 × 1875 × 1460 | 2920 | [Data](<https://www.byd.com/content/dam/byd-site/sg/product/pdf/BYD%20Seal%20Spec%20Sheet-PREVIEW%20.pdf#page=2>) · [View](<https://www.straitstimes.com/life/motoring/motor-mouth-evs-supercharge-coe-prices>) | Low nose and broken blade-shaped signature lights. |
| Lexus ES 300h | 4975 × 1865 × 1445 | 2870 | [Data](<https://www.lexus.com.sg/content/dam/lexus-v2-Singapore/brochure/es/Lexus_ES_Brochure.pdf#page=26>) · [View](<https://carchoice.com.sg/certified-pre-owned-cars/pre-owned-lexus-es300>) | Spindle-shaped mesh and staggered side surfaces. |
| Honda Fit | 4045 × 1695 × 1525 | 2530 | [Data](<https://www.honda.co.jp/auto-archive/fit/2020/common/pdf/fit_spec_list.pdf#page=1>) · [View](<https://www.honda.com.sg/reviews/220-all-new-jazz-e-hev-review-by-carbuyer.html>) | Tall screen, compact hatch and circular light modules. |
| Volkswagen Golf | 4284 × 1789 × 1491 | 2619 | [Data](<https://www.volkswagen.co.uk/idhub/content/dam/onehub_pkw/importers/gb/downloads/brochures/used-cars/golf-8-%282020---present%29/vw_golf_2020-present_dec_2020.pdf#page=40>) · [View](<https://www.torque.com.sg/news/volkswagen-golf-and-golf-gti-launched-in-singapore/>) | Strong C-pillar, squared hatch and flush grille top. |
| Suzuki Swift | 3840 × 1735 × 1495 | 2450 | [Data](<https://www.suzuki.co.th/upload/file/manual/en/Suzuki_Swift_Model_year_2018-2021.pdf#page=295>) · [View](<https://carchoice.com.sg/certified-pre-owned-cars/pre-owned-suzuki-swift-210111>) | Black upper pillar, high lamps and a short rear overhang. |
| MINI Cooper | 3821 × 1727 × 1414 | 2495 | [Data](<https://www.press.bmwgroup.com/global/article/attachment/T0210182EN/309443#page=1>) · [View](<https://carchoice.com.sg/certified-pre-owned-cars/pre-owned-mini-cooper-200205>) | Short wheelbase, contrasting cap and round headlights. |
| BYD Dolphin | 4290 × 1770 × 1570 | 2700 | [Data](<https://www.byd.com/content/dam/byd-site/sg/product/pdf/BYD%20Dolphin%20Spec%20Sheet%20%28Digital%29.pdf#page=2>) · [View](<https://www.businesstimes.com.sg/lifestyle/byd-dolphin-review-hatch-ev-world>) | Short blunt front, floating roof cut and a long wheelbase. |
| Toyota Sienta | 4260 × 1695 × 1695 | 2750 | [Data](<https://toyota.jp/ucar/catalog/brand-TOYOTA/car-SIENTA/202208/10144761/>) · [View](<https://www.asiaone.com/lifestyle/2022-toyota-sienta-hybrid-review-little-league-mvp>) | Rounded utility doors and low lamps beside vertical rear trim. |
| Nissan Serena e-POWER | 4765 × 1715 × 1870 | 2870 | [Data](<https://www.nissan.com.sg/vehicles/new/serena/specifications.html>) · [View](<https://www.oneshift.com/articles/car-reviews/nissan-serena-e-power-2024-review-sharpened-and-even-more-desirable/>) | Deep multi-level grille, broad side opening and high roof. |
| Honda Vezel e:HEV | 4330 × 1790 × 1580 | 2610 | [Data](<https://www.honda.co.jp/factbook/auto/VEZEL/202104/P29.pdf#page=1>) · [View](<https://www.tts.com.sg/product-inner?id=139>) | Long shoulder and horizontal grille in the painted nose. |
| Toyota RAV4 | 4594 × 1854 × 1701 | 2690 | [Data](<https://media.toyota.ca/content/dam/media-toyota/general/unassigned/20145/2019_Toyota_RAV4___FWD_201904250644.pdf#page=7>) · [View](<https://www.toyota.com.sg/news-and-updates/local-news/rav4-reviews>) | Angular wheel arches and a chunky lower return. |
| Hyundai Kona Hybrid | 4165 × 1800 × 1550 | 2600 | [Data](<https://www.hyundai.news/newsroom/dam/eu/uk/20200115_presskits_update/hyundai_kona_technical_data_dec19.pdf#page=7>) · [View](<https://hyundai.com.sg/local-stories/hyundai-singapore-review-by-TopGear-hyundai%27s-EV-loutionary-wave-321/>) | Separate upper and lower lights on the front fenders. |
| BYD Atto 3 | 4455 × 1875 × 1615 | 2720 | [Data](<https://www.byd.com/content/dam/byd-site/sg/home/atto3-sg.pdf#page=2>) · [View](<https://www.hardwarezone.com.sg/lifestyle/cars/byd-top-selling-car-brand-singapore-2025>) | Deep crease, sloping sail panels and a cropped rear. |
| Tesla Model Y | 4751 × 1921 × 1624 | 2890 | [Data](<https://www.tesla.com/ownersmanual/2020_2024_modely/en_sg/GUID-E47C4A6D-528E-419C-8C57-FD3864644C34.html>) · [View](<https://www.hardwarezone.com.sg/lifestyle/cars/feature-tesla-model-y-compact-suv-review-singapore-price-specs>) | Large fastback glass above a high waist, single display. |
| Subaru Levorg | 4690 × 1780 × 1490 | 2650 | [Data](<https://www.subaru-presse.de/fileadmin/data/Historische_Modelle/Levorg/Assets/2017/Weitere_Assets/TD_Levorg_1_6i_Trend_MY17.pdf#page=1>) · [View](<https://club.shannons.com.au/club/enthusiasts/therealbillsmith/garage/2017-subaru-levorg/>) | Extended roof and central bonnet scoop over the intake. |
| Mazda CX-5 | 4550 × 1840 × 1675 | 2700 | [Data](<https://i.i-sgcm.com/new_cars/cars/12128/brochures/brochure_20180625103544.pdf#page=1>) · [View](<https://www.carguru.sg/products/used-car-mazda-cx-5-2-0-at-premium-eu6-blue-suv-2018-singapore-used-car-mazda-used-car>) | Rounded wheel arches and a long grille shield. |
| Range Rover Evoque | 4371 × 1904 × 1649 | 2681 | [Data](<https://xr793.com/wp-content/uploads/2019/02/2019-Land-Rover-Evoque.pdf#page=88>) · [View](<https://automoto.ua/overview/land-rover-range-rover-evoque-2019-1489.html>) | Shallow glass, high shoulder and a supported roof spoiler. |
| Porsche 911 Carrera | 4519 × 1852 × 1300 | 2450 | [Data](<https://newsroom.porsche.com/dam/jcr%3Ac35a5177-3ee3-43cb-8e9e-f299e3040001/S19_3271.pdf#page=1>) · [View](<https://www.oneshift.com/articles/car-reviews/porsche-911-carrera-review-no-such-thing-as-base/>) | Round rising wings, low centre bonnet and rear-engine profile. |
| Mercedes-AMG GT S | 4546 × 1939 × 1288 | 2630 | [Data](<https://static.oneweb.mercedes-benz.com/css-oom-assets/en-iq/pdf/mercedes-amg-gt-coupe-2017-january-c190-comand-owners-manual-1.pdf#page=289>) · [View](<https://www.topcarrating.com/2018-mercedes-amg-gt-s.php>) | Long power dome, steep cabin setback and wing vents. |
| Lamborghini Huracán EVO | 4520 × 1933 × 1165 | 2620 | [Data](<https://preview.thenewsmarket.com/Previews/lamb/DocumentAssets/529457_v3.pdf#page=4>) · [View](<https://carchoice.com.sg/certified-pre-owned-cars/pre-owned-lamborghini-huracan-191023>) | Low roof, mid-engine shutters and triangular side aperture. |
| Toyota GR86 | 4265 × 1775 × 1310 | 2575 | [Data](<https://www.toyota.com/content/dam/toyota/brochures/pdf/2022/gr86_ebrochure.pdf#page=14>) · [View](<https://www.straitstimes.com/life/motoring/car-review-toyota-gr86-is-a-delightful-driver-s-car>) | Short deck lip, coupe rear quarter and front-fender slot. |
| Nissan GT-R | 4710 × 1895 × 1370 | 2780 | [Data](<https://owners.nissanusa.com/content/techpub/ManualsAndGuides/GTR/2018/2018-GTR-owner-manual.pdf#page=364>) · [View](<https://commons.wikimedia.org/wiki/File%3ANissan_GT-R_in_Singapore.jpg>) | Broad squared tail, four rear lights and supported wing. |

† The game can reuse this body with a roof sign and a taxi livery.

The first three vehicles served as proportion studies. A short conventional sedan, a long-wheelbase EV and a full-height van exposed different issues in glass inclination, tyre clearance and hand reach. The [Alphard rear view](https://www.carzworld.com.sg/cdn/shop/files/IMG_0518_large_2x.jpg?v=1739336162) helped locate the rear glass, full-width black trim and lamp cut. The [local Civic image](https://www.honda.com.sg/images/New_Car_Reviews/Ignition_Labs/All-New_Civic/Edited-02384-1.jpeg) informed the sill, upper lamp and grille height.

Interior studies include the [IONIQ 5 in Singapore](https://www.businesstimes.com.sg/lifestyle/hyundai-ioniq-5-cat-review-singapore-special), the [AMG GT S](https://www.autoweek.com/photos/g1738446/gallery-2017-mercedes-amg-gt-s-interior/) and a [right-hand-drive 911](https://loperaio.co.jp/detail/14031). The game models the horizontal display surround and two-spoke wheel, the bank of radial air vents and the circular boss and split lower spokes respectively. Working speed, gear, route, indicator and reverse-camera graphics come from the game. They are common to multiple vehicles. Secondary switches, front passenger controls and the rear doors are scenery.

## Geometry and runtime contract

The 35 vehicles use independent dimensional drawings and profile curves. Each design combines transverse sections through the bonnet, shoulders, waist, roof and boot with a fitted glasshouse, wheel openings, independent seam traces, lamp internals, mirrors and cabin. Right-hand-drive cabins include physical steering columns, bolsters, centre furniture, belts, dials and door cards. Both front doors rotate about separate hinges. The side window, door card, trim, seals, latch, mirror, pull and cast shadow move with the opening leaf. Steering, brake calipers, tyres and the two wipers have separate local motion.

These are original approximations informed by published photographs and dimensions. Exact trim packages, maker CAD, licensed emblems and every market-specific option are outside the model. Detailed geometry exists only near the camera. Interior shading blends ambient occlusion baked in Blender with the local lighting. Reflections, layered clearcoat, rain, the rear view and the car selector belong to the shared in-game renderer. Tyre and suspension forces are approximations used to animate road motion. The precipitation sweep approximates the double curvature of the windshield.

### Rebuilding

Run from the repository root. The first command republishes all models. The next one renders a selection without overwriting the runtime pack.

```sh
blender --factory-startup -b -noaudio -P art/sg-cars/coach.py -- --final
blender --factory-startup -b -noaudio -P art/sg-cars/coach.py -- --dry --render --angles --tag=study --final altis ioniq5 alphard
python3 art/sg-cars/tolerance.py
```

The editable scene is `art/sg-cars/Roads.blend`. The runtime payload is `art/sg-cars/traffic.gz`. The authoring scripts regenerate `src/models/vehicles/fleet/cars-list.js`. The binary format carries indexed triangles, paint and finish channels, normals, pivot assignments and local positions quantized to 0.1 mm. One source wheel per detail level is replicated at its four attachment points. The mean triangle counts are 1,324 per distant vehicle, 6,262 in the middle distance, 35,215 for a player's vehicle and another 10,775 for its cabin. Each of the 35 cabins stays under 11,800 triangles.

After the city has decoded the bundle, `roadCar(id, lod = 2)` and `cabin(id)` return shared Three.js geometries. Use numeric levels 0 for distant traffic, 1 for mid-distance views and 2 for coachwork. The local origin is centred at the road surface. +X is right, +Y is up and −Z is forward. Geometry is immutable across traffic instances.

| Attribute | Meaning |
| --- | --- |
| `position`, `normal`, `color` | Metric vertex coordinates, normal and linear RGB |
| `treatment.x` from 0 to 7 | Fixed, paint, glazing, brightwork, brake, beam, indicator, plate |
| `treatment.x` from 8 to 13 | Display, cabin mirror, left mirror, right mirror, reversing light, cabin finish |
| `treatment.yz` | UV or material parameters. Exterior channels 3, 4 and 5 use U for metal roughness or lamp emission. The rear plate and central display use V from 1 to 2 |
| `pivot.xyz` | Centre of rotation for a moving part |
| `pivot.w` | 0 fixed, 0.25 caliper, 1 rear wheel, 2 steered wheel, 3 steering wheel, 4 and 5 wipers |
| `door` | Signed front door mask with −1 on the left, +1 on the right and 0 for fixed parts |

`driverRig(seat,id)` computes the pelvis scale, hand and pedal targets from the model's right-hand-drive layout. `wiperRig(spec)` in `src/models/vehicles/fleet/wiper-geometry.js` supplies each curved windscreen and blade sweep to the shader. Cabins expose their two displays where appropriate, with a single-screen layout for simplified dashboards.

### Verification

```sh
node test/sg-cars.mjs
node test/sg-cars-driver.mjs
node test/sg-cars-grip.mjs
node test/sg-cars-wipers.mjs
node test/sg-cars-doors.mjs --strict
node test/sg-cars-thumb.mjs 32
node test/sg-cars-pulls.mjs --dense --strict --axisAll
node test/sg-cars-room.mjs --strict
node test/sg-people-stage.mjs albedo Profile 3072
node test/sg-cars-profiles.mjs
blender --factory-startup -b -noaudio --disable-autoexec -t 3 -P art/sg-cars/coach.py -- --dry --render --pedestrian --tag=TownPrint --final altis
blender --factory-startup -b -noaudio --disable-autoexec -t 3 -P art/sg-cars/coach.py -- --dry --render --doors --crew --tag=KerbPrint --final altis alphard huracan
node test/sg-cars-play.mjs Gallery 1568 all gallery-front,side,back,door
node test/sg-cars-play.mjs Rim 1336 all hands,driver,night-driver,door
node test/sg-people-clearance.mjs
node test/sg-hunt-play.mjs Road 1216 pedestrianValetFleet
node test/sg-hunt-play.mjs Kerb 1216 pedestrianValetDoors
```

The local QA pass covered 140 exterior and 140 cockpit views. It exercised 6,300 driver poses plus 315 detailed palm contacts and 64,750 points on the sweeping blade centre lines. The largest measured rim penetration was about 1.51 mm. A separate angle study used Cycles at 2048 pixels across for eight vehicles including a coupe, a sports car and a high-roof MPV. Further game captures went through turning, braking, opening the driver's door, getting out and moving between cameras.

Door selection uses the pavement point in the chassis frame, independent of the right-hand seat offset. A left-side entry first brings the legs into the passenger footwell and then crosses the centre tunnel in two steps. The mirror on that side follows the hinge. The camera clears nearby roadside objects before tracking the transfer. Boarding still returns control immediately, with a shorter transition if the car is already moving.

The extended door suite sampled 174,438 frames with both sides, entry and exit at 23, 30, 40, 60, 90 and 120 Hz. This includes rapid reversals on selected bodies at 30, 60 and 120 Hz. The sampled foot, pelvis and head paths cleared the centre furniture and roof proxies. The outer ankle stayed on its support target during transfer of the inner foot. Frame-by-frame inspection exposed a kneeling pose at the low sports-car sill. Replanting the outer foot as the latch cleared and using the actual inside pull improved the pose. The tightest measured flexion in the approach was about 126 degrees. These tests use joint and clearance proxies. They cannot rule out every contact between fabric and trim.

The albedo command projects the actual in-game skin shader onto a cylindrical texture for Cycles. The profile command exports the game meshes after joint deformation. The Cycles command reads these poses, including door angle, at three body heights. The neutral studio uses its own illumination and blank display materials. In-game tests exercise live mirrors, plates and dashboard displays.

The pedestrian stress test covers multiple car lengths, both travel directions, 20–120 Hz simulation, pedestrians crossing and a blocked retreat on one side. The hotel route uses ordinary summon, board, drive and leave commands. Separately, the model and shader suites check geometry and finite inputs. They do not establish that every lamp, mirror image, route and road situation matches a real vehicle.

### How to check the handoff

Close studies of the [Corolla Altis switch bank](https://www.qtcar.com.tw/Toyota/2019%E5%B9%B4Toyota-Corolla-Altis), [Alphard door cap](https://gsat.jp/cars/2025-toyota-alphard-plug-in-hybrid-executive-lounge-e-four-4wd) and [Huracán cabin](https://www.autoevolution.com/news/driven-lamborghini-huracan-evo-track-test-artificial-intelligence-136568.html) informed the continuous upper trim, recessed release lever, thumb latch, sprung window rockers, mirror control, stitched bolster and map pocket. The shared controls and neutral emblems are a design choice. The switches are decorative and the windows stay closed.

The moving exterior panel, jamb, casing, rubber, glass and mouldings share one hinge. The body data includes the centre of the outer latch and the axis and centre of the inner pull. A flush metal insert takes fingertip pressure. A raised bar takes a full grip. A tall seat needs another few degrees of opening while the knee passes the inside trim.

The captured hand is the skinned Blender surface. Its remodelled thumb contact was separated into two capped pieces so the fingers can open before reaching around the rail. Separate rotations at the thumb, knuckles and distal joint open that gap without changing models during the handoff. Wrist orientation follows the axis of the rail and the direction of withdrawal. The wrist blends back to the steering tangent after the door follows the pelvis inward. The proximity checks use actual skinned vertices plus cylindrical contact regions, a simple door skin and the main armrest. They omit individual speaker ridges, mirrors, every decorative insert, traffic head pose and every possible contact during unusual reversals.

A fast study pack can be built before committing to a full Blender bake. It writes to the ignored QA directory and uses approximate interior lighting. The study suffix sends the temporary mesh into the real game. Omit that suffix to load the final baked fleet.

```sh
python3 art/sg-cars/coach.py --study
node test/sg-cars-studio.mjs DoorStudy 1200 altis,alphard,huracan inside,controls,pull,h143,p553,p862
node test/sg-cars-play.mjs DriverStudy 1440 gr86,altis,alphard wipestudydetail 1
node test/sg-cars-play.mjs WetStudy 1440 rainnight.altis motorstudy
node test/sg-cars-play.mjs GripStudy 1440 altis entrysidepullstudyoutside 3
node test/sg-cars-profiles.mjs
blender --factory-startup -b -noaudio --disable-autoexec -t 3 -P art/sg-cars/coach.py -- --dry --render --contacts --tag=GraspPrint --final altis alphard huracan
```

The controls close-up in the Cycles contact series hides the occupant to give a clear view of the door moulding. The other four frames use the real hand, shoulder, clothing, hinge and wheel transforms. The game renderer is the authority for interactive lighting and rain.


### Cabin light and wet-night checks

A static first-person hand was rendered through thirteen diagnostic passes. Turning off skin microstructure left the diagonal grid intact. Removing direct shadows eliminated it. One directional shadow texel spans several centimetres of the wrist, which made a rotating five-sample screen-space filter visible throughout the contact area. The current foreground shader takes nine symmetric bilinear taps weighted as a five-texel tent in light space. Pores, short tendons, creases and the less reflective nail borders remain in hand bind space during steering.

`node test/sg-people-optics.mjs` validates normalization and sampling continuity. With the earlier and current lighting photographs, `node test/sg-people-optics.mjs PalmProofB PalmProofD --strict` compares a 293 × 188 patch of the direct diffuse pass. In that controlled crop the root mean square of the discrete luminance Laplacian fell from 40.49 to 1.14. This measurement targets the visible grid in one lighting condition. It does not measure image quality in other scenes.

The final wet-night tests use `node test/sg-cars-play.mjs StormFinal 1840 rainnight.altis,rainnight.alphard,rainnight.huracan motor`. The Altis, Alphard and Huracán each reached a parking bay, stopped and let the driver out without a collision or WebGL error. The player first-person view keeps the hands and wipers visible. The interior controls are visual details.



### Street finish review

Use `npm run verify -- run fleet` to take production captures at 1920 × 1080. The script opens an isolated Chromium profile for each scene and retains full frames and action receipts after cleanup. The six-model review samples the Corolla Altis, IONIQ 5, Alphard, Prius, RAV4 and GR86. The garage shows front and rear three-quarter views. Cecil Street shows ambient traffic receding down the road. From Merlion Park the driver calls each car, approaches, boards, accelerates, brakes, switches to the cockpit and exits.

The revised bonnet sections give the IONIQ 5 a broad clamshell, flatten the Alphard's short bonnet and reduce the reflected ripples in the Altis and Prius. The Altis has a dark mesh intake. The Alphard has dark stepped grille blocks with thinner bright edges. The IONIQ 5 has a distinct five-blade aero wheel and separate rows in each rear pixel lamp. The photo comparisons use the makers' published views. [Toyota Corolla Altis brochure](https://www.toyota.com.sg/showroom/new-models/-/media/1931d6fdb3a8459fbb20e736f4dc14aa.pdf#page=3) · [Hyundai IONIQ 5 Singapore brochure](https://www.hyundai.com/sg/static/fo-brand/assets/etc/IONIQ5_SG_Brochure_R3.pdf#page=3) · [Toyota Alphard exterior photographs](https://global.toyota/en/album/images/39287317/) · [Toyota Prius exterior photographs](https://global.toyota/en/album/images/38225618) · [Toyota GR86 exterior photographs](https://pressroom.toyota.com/album/2022-toyota-gr86/)

The fleet shader uses authored metal roughness. The lamp lens and the emitters carry separate strengths, so an illuminated tail signature stays distinct from its red housing. Lower clearcoat reflectance at ordinary angles leaves more of the paint colour visible. Each pane still uses the driver's interior view treatment. The garage has separate studio lighting, so verify night lighting on the street.
