# Creator verification map

Read [the studio controller](../SKILL.md). Reload, layout and Blender create a disposable Practice Lane district. The language journey creates its own district. Journeys that use a model copy the reviewed Tide House starter. Each proof owns its work directory and leaves the developer’s `.local` alone.

| Feature | Required entries | Observable end state |
| --- | --- | --- |
| [reload](reload.md) | Watched title, invalid private JSON, repair while playing | Previous world remains playable and the light survives a deliberate reload. |
| [layout](layout.md) | Desktop public district and mobile private overlay | Real exported JSON, working entrance at the moved house and original disk layout intact. |
| [language](language.md) | Browser-matched English and Traditional Chinese, manual Simplified Chinese | Layout, accessible labels and trial preview use the intended language. A draft survives switching and reloading. |
| [blender](blender.md) | Trusted edit, successful export and invalid replacement | Visible mesh change, old GLB protected, lamp works after rejection. |

Use `npm run verify:studio -- doctor`, then the chosen feature commands. `npm run test:studio` covers reload, layout and language. Record every `RETAINED` ID. A partial entry set cannot prove the feature. If a fixture is missing, record the cause in the recipe's Gotchas and restore it. Never replace the walk with an assertion on a JSON field. Any shipped result also needs [player proof](../../verify-citypatch/features/README.md).
