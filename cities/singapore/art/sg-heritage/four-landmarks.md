# Four Singapore heritage studies

The venue and archive photographs guide the original geometry. The photographs are reference material and no photo pixels are included in the game meshes. The measured plan and remaining reconstruction notes are in [Singapore landmarks](../../../../design/SG-LANDMARKS.md).

| Landmark | Reference and reconstruction |
| --- | --- |
| CHIJMES | The hall has two rows of basket chandeliers by the piers and open space between the vault bosses. The game uses original cut-crystal geometry, per-pier lights and a soft floor highlight. The west entrance has a deep pointed vault, a dark timber doorway, a recessed fanlight, and small quarry tiles. The terracotta plaque on the tower is an approximation of the photographed panel. [Venue photographs](https://chijmes.com.sg/spaces/chijmes-hall/), [Tourism Board exterior](https://www.visitsingapore.com/neighbourhood/featured-neighbourhood/civic-district/) |
| Old Hill Street Police Station | The street windows have projecting louvre lips and inset transoms. The central facade has shorter windows and recessed masonry below their sills. The first four storeys share a paint recipe and the top two intensify in chroma. The generator checks its 927 openings. [MDDI](https://www.mddi.gov.sg/who-we-are/ohsps/), [Singapore Police Force photographs](https://www.police.gov.sg/docs/spf/spf/archived/2021-10-28/spf200/spf200-heritage-trail-pamphlet-a4.pdf#page=3), [Dominik Gehl close facade](https://dominikgehl.com/singapore-old-hill-street-police-station) |
| Raffles Hotel | The raised hipped cap and lower tile skirt give the Beach Road roof two distinct eaves. The Beach Road sashes sit inside stucco openings. The lower porch has a boarded soffit, teak doors, stone treads, and a carpet with inset edging. The driveway uses grey granite setts and the island has textured rounded topiary. Stone dimensions, foliate detail and the extent of the roof vents are estimated from photographs. [Raffles Singapore](https://www.raffles.com/singapore/), [URA restoration record](https://www.ura.gov.sg/-/media/Corporate/Get-Involved/Conserve-Built-Heritage/AHA/2022/Winners/Raffles-Hotel.pdf#page=2) |
| Kranji War Memorial | The clipped hedges have a continuous curved canopy and small folded leaves. The planting is a reconstruction and the grave markers retain abstract lettering. [National Heritage Board photograph](https://www.roots.gov.sg/Collection-Landing/listing/1184843), [National Library Board history and photographs](https://biblioasia.nlb.gov.sg/all-sections/vol-18-issue-2-jul-sep-2022-kranji-war-cemetery/) |

## Export

Run from the repository root with Blender 5. The checked-in Python generators write the game meshes next to the source and save the selected study under `test/output/sg-heritage/`. The `--bare` flag omits optional tree instances from the Cycles study. The browser places those trees separately.

```sh
blender -b -t 4 --factory-startup --python-exit-code 1 -P cities/singapore/art/sg-heritage/chijmes.py -- --bare --bake --views=square,portal,vault
blender -b -t 4 --factory-startup --python-exit-code 1 -P cities/singapore/art/sg-heritage/hill.py -- --bake --views=front
blender -b -t 4 --factory-startup --python-exit-code 1 -P cities/singapore/art/sg-heritage/kranji.py -- --bare --bake --views=north
blender -b -t 4 --factory-startup --python-exit-code 1 -P cities/singapore/art/sg-heritage/raffles.py -- --bare --bake --views=beach,porch,threshold
```

Run the two entrance journeys against a fresh production build.

```sh
CITYPATCH_MOTION=1 npm run verify -- run sg-heritage/chijmes sg-heritage/raffles-hotel
```

The verifier prints a new run ID for each replay. The driver searches the atlas, visits the exterior, and enters first-person mode. It uses the hall or lobby pin to approach the threshold from inside. It backs out and walks back in with keyboard input. The atlas supplies the distances on each side. The driver records the frames, accessibility snapshots, and actions in `test/output/verification/<run-id>/`. Run `npm run verify -- run sg-heritage` to visit all four landmarks.
