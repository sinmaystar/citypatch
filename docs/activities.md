# Compose play · 组合玩法

A player can leave a vehicle, board a ferry, cast from a pier, keep the catch and go home on foot. The city supplies the shoreline, roads, places and routes. Each activity owns its rules, feedback and records. A contributor working on one plugin should be able to finish without editing another package.

## Try a different combination

Start with `npm run check:cities`. Inspect `cities/hong-kong/plugins/` and `cities/singapore/plugins/`. Both use `driving`, `cycling`, `transit`, `flight` and `fishing`. Their routes, runways, water and available scenery vary. `cities/quayside/plugins/` is a smaller set for a district. The Studio watches a single district. A changed survey needs a new build.

In a disposable checkout change `enabled` in a single settings file. Build with `npm run dev`. Check the map, walk to the site, open help, try the old inputs and look at network requests. Restore the file after the experiment. `npm run test:plugins -- hong-kong fishing` runs an independent negative exercise from a **committed** revision in a temporary checkout. See the package's verification recipe for which cities support that exercise.

## Add one package

Choose a stable lowercase ID matching [the manifest](../schema/plugin.schema.json). Check `npm run verify -- list` for occupied names. Start with a single playable route. Use existing packages as small references. `trail` has an immediate action, `tea` owns focus and a local model, `fishing` has a cross-city scene and `transit` accepts route data. Read those files in the installed checkout. A subset installation may omit any of them.

| Owner | Files | Purpose |
| --- | --- | --- |
| `plugins/<id>/` | `plugin.json`, `schema.json`, `index.js` | Declaration, validation of `config` and the factory |
| Same folder | `locales/{en,zh-CN,zh-TW}.json` | Title, instructions, controls, HUD, accessible status, outcomes |
| Same folder | `*.test.mjs`, `README.md`, `verify.mjs`, `verification.md` | Unit tests, author notes and executable production journeys |
| Same folder, as needed | `site.schema.json`, `build.mjs`, model files, sounds, optional `verify-editions.mjs` | Site fields, reviewed build hooks, owned resources and removal proof |
| `cities/<city>/` | `plugins/<id>.json` | Per-city [settings](../schema/plugin-settings.schema.json), sites and parameters |
| Same city, as needed | `locales/plugins/<id>/{en,zh-CN,zh-TW}.json` | Localized place and activity data for this plugin only |

No import list, central dictionary, engine, host loop, city JavaScript, client, common test runner, CI or editor settings need edits. Adding a capability or a new scene adapter is a separate platform change. Ordinary city folders supply data. Never load a script or arbitrary URL from a field in a city.

### Data and discovery

1. Declare `api: 1`, `id` matching the directory, `title`, a semantic `version`, `requires`, `dependencies` and `conflicts`. Each catalog supplies its own `title`. Dependencies are version ranges by package ID. Enable dependencies explicitly in each city. Keep required capabilities minimal. A missing capability, reference, required layer, conflicting package or dependency cycle must fail with the affected file. A disabled reference must still name an installed package. Delete references along with an uninstalled plugin.
2. Write an AJV strict JSON Schema for `config`. Even a plugin with no settings needs a schema. Use `{"type":"object","properties":{},"additionalProperties":false}` for an empty object. The default config is `{}`. Extend per-site fields in `site.schema.json` without overriding the base fields. For relationships that schema cannot express, `build.mjs` can export `check({map,placements,survey,config,sites,layers,courtKinds})`. Use `checkLayout` for spatial checks when available.
3. Each city adds `{"enabled":true}` and any `sites`, `priority` and `config`. A site needs `id`, `name`, `x` and `z` in world metres. Use the city's own projection or inspect the map and nearby stops. Check the ground and sightline in the actual game. Optional `yaw` and `pitch` are radians. Prefer terrain placement. A `raw` arrival needs a verified `y`. Interaction radius defaults to 2.5 m. A higher priority wins a tie. A selected nearby destination has precedence. Do not place an offer over the starting prompt just to make a test easier.
4. Supply the [translations](languages.md) for each displayed local label. Keep place IDs independent of spelling, score and language. The [compiler](../tools/plugins/compiler.mjs) includes only enabled packages and their requested layers. `build.mjs` may provide `assets({config,asset})` to emit owned bytes and get web or offline references. Declare `assets` to read those references. Use a reviewed geometry layer only for existing site-specific art, e.g. a calibrated moving surface. The return value exposes geometry and observations. Rules stay with the plugin.
5. Review [discovery and resolution](../tools/plugins/registry.mjs), [dependency checks](../tools/build/dependencies.mjs) and [context construction](../src/client/plugin-context.js) when diagnosing a failure. Build hooks and plugin JavaScript are trusted reviewed code. Capability checks and Git scope checks do not sandbox malicious code.

### Runtime

Export a synchronous `create(ctx)` from `index.js`. It returns the activity object. An optional asynchronous `prepare` runs earlier with translated configuration and any requested asset references, passing its result as the second argument to `create`. Keep mutable state per instance. Use the player snapshot, independent of its underlying scene. `ctx.sites` and `ctx.config` are immutable.

| Player moment | Contract |
| --- | --- |
| Find the site | Sites automatically add map destinations with ID `plugin-<id>:<site-id>`. Their name appears on the map. With `enter(site)`, approaching the site offers `site.label` or the translated title. Supplying a site height `y` limits its prompt and arrival priority to 1.5 metres above or below it. Omit height for terrain-following sites. Overriding `destinations` or `near` replaces the respective default. For dense groups of destinations, `minScale` limits markers to close views in CSS pixels per metre. `shortLabel` can shorten an unfocused map label. Keep a full, localized `name` for selections. |
| Start | For a custom offer return `{text,fn}` from `near()`. Check `ctx.available` and call `ctx.focus.start(payload)` from the action. Returning `false` from `enter` cancels. For an immediate interaction complete the action directly without claiming focus. |
| Play | `update(dt,input)` runs for the foreground owner. `dt` is seconds. Read `input.taps.has(code)` for edges and `input.keys.has(code)` for holds. `idle(dt)` is for work outside a session. `background(dt)` is for a suspended owner. Keep drawing free of rewards and simulation. |
| Control | Use key codes, e.g. `KeyJ` and `Space`. `buttons` maps codes to localized touch labels. Keep a stable order, concise labels and a usable exit. `KeyE` activates the current offer before update. `KeyV` switches view. Reserve map, pause and UI shortcuts. Return `actions()` for intentional shortcuts outside focus. Use `menus` for panels. Keep pointer gestures scoped to ownership. |
| See and hear | Return localized `status()` for live status and `summary()` for the map. `draw(c,w,h)` receives a 2D canvas in logical HUD units. Retain the normal navigation display via `navigation:true` when appropriate. Frame at multiple aspect ratios. A canvas needs an accessible text counterpart. `ctx.notify` shows a short-lived message. |
| Finish | Call `ctx.focus.end()` or leave the default E exit in place. An override of `near()` must also supply the active exit. Release meshes, audio, poses and camera overrides on every relevant path. `exit(reason)` may refuse an unsafe normal exit. Set `travel:false` while a session must block travel. Once a landing and the activity stack accept the trip, `exit('travel')` releases session resources. Reset, fault and disposal are forced. Use `ctx.focus.signal` for resources tied to a visit. `dispose()` releases instance resources. |
| Save | Declare `save`. Read a clone via `ctx.save.read()`, validate its shape and write a JSON object via `ctx.save.write(record)`. False means persistence failed. Each city and plugin has its own record. Never store translated controls, DOM objects or a whole session. Use `ctx.save.award(coins, completeNextRecord)` for a one-time reward such as a stamp. Only update the stamp, feedback and unlocks on success. Always include the full next record when paying a reward. If it fails, leave the original record eligible and offer a retry. |

Use the [focus stack](../src/engine/focus.js), [hook dispatch](../src/engine/plugins.js) and [client validation](../src/client/plugins.js) as the executable reference. `ctx.time`, `ctx.player`, `ctx.touch`, `ctx.t`, `ctx.settings`, `ctx.stops`, `ctx.balance` and `ctx.spend` are available without attaching a scene. For a persistent purchase, declare `save` and call `ctx.save.purchase(cost, completeNextRecord)`. Apply bonuses, healing and success feedback only after it returns `true`. The city wallet records the receipt and balance change together. If a different tab has changed the same plugin document, a stale write fails. Ask the player to reload and retry. The plugin slot holds both snapshots until the receipt resolves. This handles interrupted writes and sequential stale tabs. Simultaneous writes in two active browser tabs can still race. `spend` alone pays for immediate effects. `ctx.t.number`, `ctx.t.list` and `ctx.t.locale` format results. Atlas markers, footprints and planning tools require `navigation`. For costumed crowd poses, declare a scenery layer with `guest(style, seed, role)` and `cast(pose)`. The renderer can use `frameCast()` to retain poses through several camera views, then clear its batch in `beginFrame()`. For optional integrations, declare `events` and use named, documented payloads. Plan the no-listener case. If a city opts out of an activity, its controls, recommendations and exclusive art must also disappear.

### Opening, drawing and leaving

The landing is where someone stands **before** choosing an action. Place it clear of the model, at the right height and within reach. Seat or mount the visitor only after acquiring focus. Save the standing pose and restore it on exit. A blocked journey keeps the original activity and waypoint. Test with a parked vehicle in the way, then move it and retry. If several activities share a view, use their individual destination IDs.

For a 3D object, declare `stage` and use `ctx.stage.add(object)` and `ctx.stage.remove(object)`. The group is local to this plugin. Read its quality and resolution hints. Keep any WebGL target in the declared render scope. Exposing a renderer or reading the scene through mesh parents breaks isolation.

An optional background label can use `ambientDraw(c,w,h,claim)`. Measure in HUD units, request space with `claim(centerX,centerY,width,height)` and draw only if granted. Hide or reposition crowded labels. Provide a short localized `ambientAnnouncement()` for the live region. Check both orientations and the longest translation.

### Vehicles and build hooks

Place vehicles in `cities/<city>/plugins/<id>.json` alongside `sites` and `config`. For example, `"vehicles": [{"kind":"bike","x":3,"z":12,"yaw":0.7}]`. Leave `id` out to get an owner-scoped ID, or set a unique integer to keep it stable when reordering. Use `site` for an elevated stand in that same declaration. A venue may offer parking for several providers. Disabling or removing the venue removes those vehicles without editing any other declarations. Only enabled providers receive bodies in the compiled map. See the [settings schema](../schema/plugin-settings.schema.json).

For special geometry export synchronous `vehicleKinds` and `collider(row)` from your own `build.mjs`. No top-level await in that module graph. Only enabled build modules execute during an edition build. Whole-repository checks load every installed module. Use `vehiclePath(row.id)` inside a build check to identify the declaring file and array index if a placement fails validation.

The planner runs for every playable map. Export `checkLayout({space,config,sites})` to test the actual interaction against the movement surface. For example, fishing runs the same swept cast as the client, so a dry mountain fails even in a coastal city. The planner checks ordinary standing sites automatically. When travel targets a different point, export `arrival({space,site,config})` returning its coordinates and optional `medium` (`land` or `water`). Share that coordinate calculation with the client. A water arrival needs the water capability, open water at the destination and a valid height. The planner checks bounds and clearance on both media.

Use `layoutVolumes({config,sites})` for solid structures created by your plugin. This needs `physics`. Pass an array of tuples matching the `Space.block` arguments, using the same dimensions and transforms as play. See the station geometry in `plugins/combat/volumes.js` and the mooring approach in `plugins/diving/arrival.js`. These hooks are synchronous and run only from reviewed plugin modules. A city's JSON does not execute code.

### Capabilities

| Need | Read |
| --- | --- |
| Ground, water, roads, survey projection, collision, vehicle placement | [World queries](../src/client/world-queries.js) and [context](../src/client/plugin-context.js) |
| Poses, movement, camera, framing | [Avatar and camera](../src/client/avatar.js). Register custom locomotion via `ctx.avatar.locomotion(frame,{outfit,offsetY})`. The optional vertical offset is in metres. Pose edits commit at the end of the callback. Holding a joint or seat transform after it returns cannot change the actor. Return its token from the owning `movement` hook. A water gait provides a pure `buoyancy(x,z)` predicate and supplies `speed` and `mode` in its `movement` hook while afloat. Use `ctx.water.canFloat(x,z)` to check a proposed landing before leaving a vehicle. A pedestrian without a water gait stops at the bank. Read a joint in `afterPose` to place contact effects. |
| Meshes, rendering, photographs | [Scene operations](../src/client/scene-tools.js). Dispose owned geometry, materials and textures. |
| Court scenery | `ctx.courts.at(x,z,pad,upTo)` queries court dimensions and fixtures. `ctx.courts.deform(part,{uniforms,declarations,transform})` applies a vertex effect to local court scenery. See [court materials](../src/models/courts/scenery.js). |
| Sound and inter-plugin messages | [Sound](../src/client/audio-effects.js) and [events](../src/engine/plugin-events.js) |
| Progress and durable records | [Persistence](../src/engine/progress.js). Progress isolation is independent of the selected language. |

Court deformation uses the `hardware` and `netting` material parts. Work in world metres and restrict the transform to the affected fixture. The netting vertex attribute `lace.x` measures how freely each vertex can move between its support and the loose weave. Use package-specific uniform names and update their values in `beforeRender`. The runtime removes the registration when its owner unloads. The city owns static meshes and collisions, which work when every activity is disabled.

### Damage and danger

Plugins with `physics` share `ctx.physics.damage`. A target owner calls `register({each,receive,alarm,onBlast})` once. Return actors from `each(visit)` with `visit(actor,foot,yaw,parts,type)`. Keep a stable actor identity and immutable arrays of local boxes with `part,x,y,z,width,height,length` in metres. The local front points along negative Z. Use `'pedestrian'` for actors exposed to vehicle strikes. Omit inactive actors. The returned function unregisters the owner, and plugin cleanup also unregisters it.

Clip the shot to scenery with `ctx.physics.trace` and any nearer objective first. Pass the remaining range and a unit direction to `damage.trace(origin,direction,range,padding)`. A contact has a point in `position`, a normal, a part, a distance and an opaque ID for deduplicating a swing. Call its single-use `hit({kind,damage,force,distance})` only for the winning contact. Supply the total distance for a projectile that has crossed several frames. The owner handles `receive(actor,event)` and owns health and presentation. See [fleet damage](../src/gameplay/driving/damage.js) for an example.

When scenery stops a direct shot, call `damage.strike({kind,position,direction,distance,damage,force})` once at the final contact. Pass the total range travelled. The dispatcher applies the same distance falloff as for actors. A `true` result means the surface handles its own marks. Skip static decals there so they cannot hang in the air when the surface moves. Keep sight and camera traces read-only. Explosive rounds use the blast alone.

Use `damage.blast({kind,position,radius,damage,force})` for an explosion. It checks cover and distance once per exposed target and defers bursts beyond eight per simulation step. Reserve `onBlast` for targets with their own geometry that are absent from `each`. Use `damage.alert({kind,position,radius})` for threats such as a missed shot. Owners can listen with `alarm` independently of taking damage.

In an `onBlast` handler, use `blast.sourceAt?.(foot) ?? blast.position` before testing range and cover for each target. Most events have a single origin. A collapsing building can place the impact just above an occupant even when the street beyond the wall is out of range. The dispatcher does this for actors listed by `each`.

### Vehicle contacts

Register a hull with `ctx.vehicles.add({id,kind,position,yaw,speed,spec})` and send the same body shape to `ctx.physics.contact(body,dt)` during motion. Use the registration's live position vector in contact requests, then apply the returned position, yaw and speed to the hull. `kind` describes the model for display. `spec` supplies positive width, length and height, optional sections in `[halfWidth,nose,tail,top]` metres, and a `waterborne` flag for watercraft. A specialized hull can set `impactRetention` between zero and one.

When a ground collision changes the pose or reverses the vehicle before contact dispatch, include `impact: {position, speed}` with the attempted position and pre-rebound speed. The main body retains its resolved position and speed. Receivers use the detached impact data to evaluate bumper overlap and closing speed.

A `contact(body,dt)` hook receives a detached observation. It distinguishes `type: 'pedestrian'` and `type: 'vehicle'`. Vehicle dimensions, sections, `waterborne` and `impactRetention` are on the observation, alongside its pose and speed. A receiving plugin can pass the observation with a proposed pose to `ctx.physics.hullBlocked(observation)`. An opaque collider reference allows the query to exclude the original registration. Nearby vehicle observations expose the same body fields for prediction. Filter by physical properties and medium when applying a road or water rule.

### Render scopes

- A stationary Canvas puzzle can set `backdrop:'still'` on its foreground API. On phones and software rendering the client keeps the painted street under the animated board. Resize, taking a photo, hiding the HUD or leaving the puzzle restores world drawing. Use the default live view when the background carries game information or the camera moves.
- Declare `render` for private scenes, material previews and private target readback. `ctx.render.viewport(element, draw)` clears its preview before copying it to the element. Pass a render target when no element is supplied. `ctx.render.image(target)` reads a target drawn through this plugin's private preview. Use `composite` to draw or overlay a private scene during foreground play.
- Add `world-composite` to `composite` for effects that render the city during the owning activity, such as mirrors and split water views. Use `frame.world(camera, target)` while the hook is running. Add `world-viewport` to `render` for a city backdrop in the plugin's open menu. Call `ctx.render.worldViewport(element, draw)` with an element inside that open menu.
- Declare `media` to save a photo during foreground play or a declared observation platform. Add `world-depth` if the photo needs visibility measurements. Call `ctx['world-depth'].sample({x,y,width,height})` once during a matching capture. Supply a crop centered on normalized coordinates with its origin at the lower left. The returned `{columns, rows, distances}` records metres along the active optical axis. Rows run bottom to top. A sample outside the viewport is `NaN`. Interpret depth and score inside your plugin.

## Mount a model

Use `ctx.avatar.seat(frame, rider)` after acquiring focus. Supply a Three.js transform from your model. The actor follows this frame while remaining inaccessible through the model tree. Store the definition with the mounting hardware and update its contact points when the model animates. Calling `unseat()` or releasing focus releases the mount.

- `contacts` supplies left and right hand positions, oriented grip axes, foot positions and foot-pitch angles in the seat's local frame. The grip axes point along the user's finger curl. Every hand and foot is optional as a pair.
- `posture({pelvis,body,head,breath})` lets the mount fit those joint transforms around its controls. The solver maintains the contact points. `legSplay`, `kneeChamber`, `elbowTuck` and `wristRoll` tune limb shape where the hardware limits clearance.
- `apparel` describes the fit of ordinary clothing. Use `grip` with a palm mesh and skin weights if the contact needs a different finger shape. Use `instrumentLight` for small local light on the seated avatar. `equipment.backClearance` describes clearance behind the rider. `equipment.boostOnCrossing` flags a climb assisted by worn propulsion.
- Omit `transition` for immediate seating. For an animated mount, supply `transition.create()`. It returns `advance(target, input, dt)` and `reset()`. The target exposes position, rotation, quaternion and scale. Input contains the plugin's current seat, rider and approach under `mounted`, plus the player's position, facing, velocity and a suppression flag. Return a frame with `rider` and normalized `progress` while crossing. Use `posture`, `foot`, `hand` or `wrist` on that frame when the path needs more than a transform. The shared [crossing clock](../src/models/mounts/crossing.js) follows a moving seat and handles reversal. In a full checkout, see `plugins/cycling/rig.js` for a saddle crossing and `plugins/driving/rig/door.js` for a door transition.
- Treat a zero-time frame on foot as an arrival. Stop the old crossing. In `reset`, stop external effects such as a moving door. The returned mount handle exposes `crossing` and `cancel()`. Cancellation restores the approach position and facing recorded by `seat()`. Bind the seat before moving the player to the vehicle. Hold propulsion until boarding completes. Keep the interaction available during boarding.
- Register a replacement outfit with `ctx.avatar.outfit(build)`. The factory returns detached meshes keyed by joint. Use `head`, `torso` and the left and right `shoulder`, `forearm`, `thigh`, `shin` and `foot` joints. Build the torso and limbs as a set. A head mesh also replaces the ordinary head. Put the returned token in the rider pose, foreground articulation, held gesture or attachment pose frame. The factory runs on first use. Call `remove()` to release it early. Use `attach` for individual props that belong over the player's clothes.
- Verify boarding, a normal departure, an interrupted entry and steady contact separately. Check active and stopped frames using keyboard and touch. Run `npm run test:singapore -- people` for deterministic joint and rendered sole checks.

## Prove a contribution

- Use `npm run test:plugin -- <id>`, `npm run check:cities`, `npm run check:locales` and `npm run check`. The test command pins the fixture language. A bare Node invocation can inherit the machine's locale. Include failure cases such as repeated rewards, blocked exits and interrupted holds.
- Read [the verification skill](../.agents/skills/verify-citypatch/SKILL.md) and [driver guide](plugin-proof.md). Run `npm run verify -- run <id>`. Inspect action, visible change, exit, reload and adjacent language or city records in the retained proof. An entry should tell a reviewer exactly what was played.
- Record the baseline before editing. Run `npm run check:contribution -- <base> <id> <city> [<city> ...]` from the root before and after committing. Inspect every path and expect `clean: true` after the final commit. The independent merge test exercises this check on both branches.
- Rerun changed paths against the committed version. Keep evidence in `test/output/`. Hand off the revision, scope, commands, observed outcome, unresolved risks and the retained run ID.

## 中文速查

每个玩法有自己的声明、模型、三套词典、场地约束、规则、测试和验证说明。每座城市单独选择启用项，填写本地坐标、参数和地点翻译。先用玩家能抵达的地图入口跑通一个动作，再查键鼠、触屏、取消、存档和停用。新贡献的 Git 范围检查会逐次复查提交，也会检查暂存、未暂存和新文件。不要把浏览器截图和用户住宅资料提交进仓库。
