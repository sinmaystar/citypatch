# How a city reaches the player

Start with the change a player will see. Use the [city guide](cities.md) to move a house, [Blender](blender.md) to add a door, or [a plugin](activities.md) to make the doorbell ring. Five placements can share a single model and remember five different light settings. Without the interaction, the rooms and their collision surfaces still exist.

```mermaid
flowchart TD
  C[City metadata, survey or district, placements] --> B[Validate the edition]
  G[Blender, GLB and markers] --> B
  D[City plugin settings and sites] --> B
  P[Reviewed plugin directories] --> B
  B --> R[Chooser and city routes]
  R --> S[Selected scene and nearby geometry]
  R --> L[Enabled plugin modules and assets]
  S --> X[Player, input and focus]
  L --> X
  X --> A[City profile]
  X --> F[Separate plugin records in this city]
```

## Choose an edition

[Discovery](../tools/installation.mjs) reads public folders under `cities`. The first playable pack is home at `/`. Other playable packs have a route at `/<id>/`. The [edition file](../citypatch.json) sets the preferred home. Removing that city allows another playable pack to become home. Set `CITYPATCH_CITIES` to an ordered comma-separated list to build a subset. A coming-soon pack appears in the chooser and has no play route. Its data still passes the [city checks](../tools/cities.mjs).

A city chooses a small district or a projected survey. Both use the [same package builder](../tools/build/packs.mjs). Any survey can supply real roads, elevation, waterways, footprints, streamable tiles and the source archive. The chooser needs only metadata. Selecting a different city navigates to a new document. The old world, input handlers and WebGL context go away together.

The standard scene needs data files. A detailed city may also have reviewed scenery code listed in `scenery`. That code supplies rendering, local spatial queries and art layers. The first detailed pack has hand-built airport interiors and lighting. Its scene subclasses the [shared player](../src/client/player.js) for positioning, movement presentation and world rendering. Every scene uses the same gameplay loader and focus lifecycle. A downloaded map, Studio base or new city folder cannot select a script. Adding a renderer to the allowlist is an executable-code change.

See [destructible streets and buildings](destruction.md) for the survey damage lifecycle, collision queries and renderer hooks.

## Compose a session

1. The [plugin registry](../tools/plugins/registry.mjs) reads reviewed directories under `plugins`. It validates package versions, capabilities, configuration, sites, dependencies, conflicts and required scenery layers. Cities opt in with one JSON file per plugin under `cities/<city>/plugins`.
2. [Compilation](../tools/plugins/compiler.mjs) selects enabled modules and art layers for the current route. The [dependency check](../tools/build/dependencies.mjs) inspects resolved imports, including dynamic imports and re-exports. It rejects disabled gameplay, imports from another plugin or city and direct access to client code from a plugin.
3. The [client](../src/client/plugins.js) prepares resources, builds each plugin's [context](../src/client/plugin-context.js) and calls its factory once. The [engine](../src/engine/plugins.js) collects prompts, actions, atlas entries, camera and drawing hooks. An interaction either completes immediately or acquires [focus](../src/engine/focus.js). A supporting platform may accept an overlay. In that case the underlying activity stays mounted and stops consuming foreground input. An exit can be refused, for example when both doors are blocked. Travel, death, errors and teardown have explicit cleanup paths.
4. The [save service](../src/engine/progress.js) stores the player profile in `citypatch:city:<city>:v2`. Each plugin with save access gets its own `:plugin:<id>` suffix. Read and write JSON through the plugin context. There is no migration from the earlier prototype. A failed parse preserves the original data. Failed writes leave a temporary in-memory session and surface a warning. Keep public IDs stable when translating labels.
5. [Release checks](../tools/build/check.mjs) inspect the built site. The [verification skill](../.agents/skills/verify-citypatch/SKILL.md) starts a production copy and drives public controls. [Simulations](../tools/simulate.mjs) can set up a camera or advance a fixed clock to diagnose a failure. Report that evidence separately.

Placement and gameplay have distinct owners. A city file can opt in to an activity and place a fleet, supply routes or identify a site. Only enabled hooks enter the build. The scene supplies dimensions and observations. Foreground input, overlays, touch labels, destinations and save records come from the same package in every city. For independent installation and physical removal checks see [regional fixtures](../test/fixtures/README.md).

## Translate at the owning boundary

The shell chooses a language independently of the selected city. The city page receives localized chooser cards, its own map fields and the enabled packages. The compiler injects each package’s three catalogs into its entry module. `ctx.t` looks up messages in that package. The [language guide](languages.md) covers interpolation, plural forms, fallback warnings and local place names. [Production drivers](plugin-proof.md) use action identifiers and inspect rendered language separately.

## Stream walkable places

[Placement metadata](../src/models/places.js) supplies entrances, collision and indoor zones before the mesh downloads. Arrival promotes missing nearby models in [the shared queue](../src/engine/place-assets.js). A pending request can serve many placements. The queue bounds concurrent requests and retains a budget of inactive models. The total cost also includes visible meshes, decoded texture pixels and GPU allocations. Cancelling a trip invalidates its completion callback even if its download succeeds.

## Change boundaries

| Layer | Owns | Review concern |
| --- | --- | --- |
| [Engine](../src/engine) | Time, collision, survey data, input ownership and persistence | Keep city and gameplay identifiers out of decisions |
| [Models](../src/models) | Shared meshes, animation rigs, materials and placement transforms | Keep state and scoring in the owning plugin |
| [Plugins](../plugins) | Rules, player controls, vehicles, camera, feedback, records, fixtures | Explicit capabilities, no broad access to a world or another plugin |
| [Client](../src/client) | Input devices, navigation, menus, shared HUD and asset preparation | Render contributions without branching on package names |
| [Cities](../cities) | Maps, placement data, enabling files, local coordinates and optional reviewed scenery | A new gameplay contribution needs only settings and necessary site data here |

See [the original decision](decisions/0001-platform.md) and [the first review](reviews/platform.md) for historical constraints. The current contracts and build output determine what ships.

## 贡献者速查

修改地点、车位或测绘数据，先看[城市清单](cities.md)和[地图导入](surveys.md)。修改门窗、比例和碰撞体，先看[模型指南](blender.md)。新增玩法时读[插件接口](activities.md)，把规则、操作、存档和验收放进同一个插件目录。每座城市只提交自己的启用文件和场地数据。用[玩家验证](../.agents/skills/verify-citypatch/SKILL.md)检查操作和画面。[发布说明](hosting.md)列出了离线版与静态站点的边界。
