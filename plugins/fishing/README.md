# 海岸垂钓

Cast at an authored shore in the city map, or from a stopped boat deck that offers the fishing overlay. Where the city enables open-shore casting, press **5** to equip the rod and face open water from a supported shore or pier. Touch players can interact at a clear shore without selecting a numbered equipment slot.

| While fishing | Keyboard or mouse | Touch |
| --- | --- | --- |
| Cast or cancel | **E** at the interaction, or **J** to cast | Tap 抛竿 or 收竿 |
| Entice | Tap **J** or left click. Swap lures with **K** or right click. | Tap 逗饵 or 换饵 |
| Set the hook | Tap **J** or left click at 咬钩 | Tap 提竿 |
| Reel | Hold **J** or the left mouse button. Release as tension climbs. Use **K** or the right button to lower the rod when the fish surges. | Hold 收线. Use 压竿 during a surge. |
| Land and release | **J** or left click for a picture. **K** or right click to release. **E** returns immediately. | Tap 留影, 放流 or 返回 |

The net holds the catch while you choose whether to take a photo or release it. The first catch of each species earns a bonus. The map collection shows each species' count, best catch and latest printed photo. Catch records and lure selection are private to the city and this plugin.

## Configure a city

Enable `fishing` in the city plugin settings. Add at least one shoreline site with an ID, name, position and yaw aimed across open water. Mark a habitat and depth when you have site-specific sampling data. Suitable habitats are `shore`, `reef`, `estuary`, `pelagic` and `fresh`. If you omit them, the fishing plugin uses the water capability's local metadata and depth. Enable `openShore` if any eligible coast should offer casting. The boat needs to offer the standard `deck` platform and be moving below 1 m/s. No local gameplay code is required.

If the city has a `water-regions` layer, `at(x,z,depth)` can return a localized `name`, `habitat` and stable `zone` ID. Add a matching entry in `config.populations` to override the default relative abundance for its habitat. Provide six numbers from 0 to 100 in the order of the six species profiles in `rules.js`, with at least one positive weight. Unmapped shores use the default mix for the habitat.

A city can define `config.areas` for local fishing conditions. Each area has a name and habitat.
Provide a circle, a closed outline of alternating x and z coordinates in world metres, or their union.
Use its ID in `config.populations` for the species weights. Set `pilings` where the underwater view
should show pier supports. Translate the area name in the city's fishing catalog as
`config.areas.<id>.name`. It also labels saved catch photos when reopened in another language.

An optional reviewed `shore-anglers` layer provides local prop meshes and angler positions. It loads only when the city enables fishing. Keep public pier geometry and water measurements in the city map.

The build and editor share the runtime's cast geometry. A named approach must have room to stand and an unobstructed cast into water. A shoreline search on open-coast maps still checks live collision and water conditions. Print thumbnails remain in the private save while the original is available through the media service.

## Verify

Run `npm run test:plugin -- fishing` for the lifecycle, geometry and collection checks. The suite includes the support mesh contact check on the Blender specimens. These checks exercise SDK inputs and the simulation. Use the project [fishing verification recipe](verification.md) for the production browser proof.

In Singapore visit 勿洛码头垂钓 in the map or equip the rod at an unmarked coast. In Hong Kong visit 维港海旁. Use the same controls in both cities to switch bait, play the fish, photograph the net, release and return to walking. Reload, reopen the map and check the collection and JPEG download. Check touch controls in a fresh profile. In a profile with both cities, catch a fish in one and confirm that the other has its own collection. Test a stopped deck separately where one is available.

## Rod model and motion

The plugin creates the rod on the first successful cast. It sets the tool transform, second hand grip, torso lean and bracing through the avatar gesture capability. The line starts at the animated tool tip, including the flex of the carbon blank. The focus lifecycle clears the gesture on return to walking or to the deck. The plugin releases its material and morph geometry on unload.

Run `npm run test:plugin -- fishing` to exercise the cast, hook, reel, landing, release and seated deck poses. The test checks the line anchor and flex against the pre-refactor animation. When the Hong Kong pack is installed, the same suite checks the Victoria Harbour sites against the surveyed geometry. Use the browser recipe above for player proof.
