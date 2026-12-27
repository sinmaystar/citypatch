# Combat rig

`heroGear().mount(avatar)` attaches the models and blade trail to the standard actor sockets. It also installs the combat articulation provider. Keep the returned detach function and dispose of the gear after detaching. Use `makeOpponent(kind)` for a gunner, brute, boss, or drone. The opponent profiles own their mesh factories, proportions, hit flash and LOD settings. `knockdown.js` uses the exact armour and sole geometry to drive the defeated pose through the rig’s full-body override. The reusable skeleton solves limb contacts for each profile.

`animation.js` owns the weapon stance, optic contact, recoil, reload, sheath transitions, and strike arcs. `contacts.js` measures the tool, forearms, and feet through `avatar.anchor()` for each contact. A same-frame contact can apply an updated pose through `avatar.repose()` without advancing locomotion or the simulation clock.

The actor resolves foot and hand contacts with its own joint solver. The provider reads movement and posture values and receives local transforms for named joints and tool offsets. It receives no scene node, player state, or whole skeleton. The tool and anatomical landmarks return world points from the posed model. A foreground activity can update its own articulation values through `avatar.motion({animation})`.

Run `npm run test:plugin -- combat` for combat poses and contacts. Run `npm run verify -- run combat` for the production player paths.
