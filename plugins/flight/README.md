# 战机飞行

Choose **Free flight** on the title screen, or open the atlas and choose the flight deck. Approach an aircraft and use **E** or tap **Use** to board. Singapore has three aircraft and the South Cape carrier. Hong Kong has one VTOL at the Kai Tak preview pad. Xi’an has three aircraft at Xianyang Airport.

Every flight starts in free flight. Open the map with **M** and choose **Navigate** beside a destination to follow its marker. Press **L** over flat, open ground to land nearby. Once parked, press **E** to explore on foot. The aircraft stays there until you board it again, recall it or reset the scene.

Press **X** or tap **Patrol** to enable enemies and weapons. Press **X** again or tap **Free** to end combat. Returning to base, landing or completing the patrol also ends it.

| In the aircraft | Keyboard and mouse | Touch |
| --- | --- | --- |
| Launch and turn | **W** and **A/D** | Use **起飞** and the stick |
| Climb, descend and boost | **Space**, **S** and **Shift** | Use **拉升**, pull the stick back and hold **加力** |
| View and change aircraft | **C** and **R** | Tap **机舱** and **换机** |
| Track and fire on patrol | Hold **K** or the right button for missiles. Hold **J** or the left button for the cannon. | Hold **导弹** or **机炮** |
| Counter an incoming missile | **Q** while the warning is active | Tap **干扰** while the warning is active |
| Start or end a patrol | **X** | Tap **休战** or **巡防** |
| Drop ordnance on patrol where enabled | **G** or **B**. Hold to follow the impact. | Tap **投放** or hold to follow the impact. |
| Return or take back control | **E** | Tap **返航** or **接管** |
| Land in an open area or eject | **L** or **F** | Tap **就地降落** or **弹出** |
| Leave the parked aircraft | **E** | Tap **离机** |

In external view, hold the drop control to follow one bomb down to the street. Steering stays live. Release to resume the chase view. The camera also returns on its own about two seconds after impact. A short tap leaves the horizon in view. The cockpit always faces forward.

When on foot, use **Y** or the vehicle dispatch menu to call a VTOL. Wait for it to land and walk to it. Calling requires flat ground clear of vehicles and obstructions. The first patrol pays for its initial four kills. The atlas shows the kills, completed patrols, and best completion time for the current city.

## Configure a city

- Create city settings for `flight`. Set `config.base` to the reference point, heading and dimensions. The runway, return path, and exit offset use this heading.
- Add one to three `config.home` entries on flat ground. Pick `runway`, `interceptor`, or `vtol` for each model. Give each aircraft a distinct name.
- Add a `sites` entry where a visitor can reach a cockpit on foot. Enable `dispatch` if the fleet includes a VTOL. Enable `patrol` to offer air combat. The `ordnance` option adds payloads only during a patrol.
- Set `ceiling` in world metres above the map datum for a mountain region. Leave it unset for the 1,600 m limit.
- Use `noFieldLanding` for explicit exclusions around structures. Coordinates in these rectangles use the base frame. Local X points back along the runway. Local Z points to its left.
- To use a detailed carrier, a reviewed local layer can provide the deck model, static collision volumes, and art handles. A land pad uses the surveyed ground directly.

The aircraft and Blender cockpit export live in `models/`. To regenerate the cockpit, run `blender --factory-startup -b --disable-autoexec -P test/sg-people-jet.py` from the repository root.

The same mounted pose drives the avatar on the deck and runway. The aircraft binds animated cockpit controls and a coaming crossing through [the mounted rider contract](../../docs/activities.md#mount-a-model). The plugin advances the locally timed boarding sample and attaches the regulator and harness to the avatar's head and back sockets.

The `combat.targets` event query returns visible or obstructed actors within a requested radius. Each descriptor has an ID, position, aim point, health, kind, and radius. Aircraft check line of sight before emitting `combat.hit`. Bombs use the shared damage system to resolve one blast on impact. The receiving plugin owns damage and campaign progression. A city without ground actors still supports free flight and patrol. Aircraft progress uses the flight plugin save for the current city.

## Verify

Run `npm run test:plugin -- flight` for focus, flight, interception, patrol, and save tests. Run `node plugins/flight/survey-check.mjs singapore hong-kong` to replay a patrol on both installed surveys. These runs simulate input.

For browser proof, use a clean production profile and record the build ID, browser viewport, city, and input type. For each available city, open its atlas, select the flight destination, and board with **E** or the touch interaction. Record the boarding shot, readable cockpit instruments, and the controls after launch. Fly over the shoreline, change heading using the stick or **A/D**, and return using the interaction. Dismount, walk away, and confirm the controls revert. Test the title shortcut in a separate fresh session. Verify a patrol record after reload, then switch cities to inspect that city's independent record. Use the [verification controller](../../.agents/skills/verify-citypatch/SKILL.md) for build isolation, real input, and evidence cleanup.

In a city with flight disabled, check the title, atlas, dispatch, and active controls. Confirm the browser requests neither flight code nor the dispatch picture, turbine sample, or bolt sample. Clean up the local server and preserve evidence under `test/output/`.
