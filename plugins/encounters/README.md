# Encounters

Talk to people on the street, ask for directions, or buy food when the player needs healing. Prompts use the regular interact action. Conversations keep their place for a person during the session. A food purchase spends the configured amount from the city wallet and restores HP up to the player's maximum. The plugin writes no separate save.

## Configure groups and dialogue

A city can address any collection published by its `crowd-actors` scenery layer. Set a unique group `id` and set `source` to its collection ID. Several groups can use the same collection. A higher `priority` wins among eligible groups. Declaration order breaks ties, and the nearest eligible actor wins within each group. Use `closerThan` to compare that actor with the nearest eligible actor in a different group.

Each named rule is a dialogue variant. The first rule whose `match` traits and optional `actorRegion` match an actor chooses its variant. A `match` object requires all listed scalar traits to match exactly. Use an empty object for a fallback rule and put it after specific rules. A missing trait fails that comparison. Position constraints under `actorRegion` apply to the actor. Constraints under `region` apply to the player. Floor bounds, range and facing can limit offers. Distances are in metres and angles are in radians.

Lines cycle unless the rule sets `cycle: false`. A street introduction can use the actor's labelled path or the nearest road. Add a `purchase` to offer healing to an injured player. Translate rule labels and dialogue in the city's encounters locales. Keys use `config.groups.<group-id>.rules.<rule-id>`, so moving a group leaves its catalog keys valid.

Singapore publishes street pedestrians, market visitors and vendors, residents in venues, airport actors, hotel guests, and South Beach Avenue walkers. Its rules match facts the renderer already knows. For example, a market group can select the fruit seller with `"source": "market"` and `"match": {"produce": true}`. The renderer publishes the same collections regardless of which dialogue groups the city configures.

## Actor selection and response

A host with a live crowd provides the reviewed `crowd-actors` layer once. City settings can add dialogue for its existing actors. The player can still see the crowd when encounters is disabled. The layer does not decide availability, dialogue, price, or health.

| Layer API | Contract |
| --- | --- |
| `collections` | Read-only array of stable collection IDs from the host's rendered crowds. |
| `nearby(collection, {x, z}, range)` | Return stable opaque handles for currently rendered actors inside the horizontal range. Each handle keeps its identity within its collection while the actor exists. |
| `handle.read()` | Return a detached sample of world `x`, `y`, `z`, `yaw`, and a detached `traits` record of scalar scene facts. Optional fields are `occupancy` (1 by default), `line` (nonnegative line seed), `reach` (radius in metres), `busy` (boolean), `street` (the path name), and `speechHeight` (metres above the actor's feet). Later reads follow the live pose. |
| `handle.respond({kind: 'speak', seconds, time})` | Request a speaking animation for the supplied duration and game time. Return false for an unsupported request or an actor that has left the collection. The renderer owns the animation and never supplies live model references. |

For a close conversation, `read()` may include `speechHeight` in metres from the actor's feet to just above the head. The plugin places the name and reply at that point in the camera view and announces the whole reply through the live accessibility status. Walking and look controls remain active. The view draws closer while speaking and restores its usual framing when speech ends. The reduced-motion preference keeps the usual framing throughout.

Run `npm run test:plugin -- encounters` for the portable interaction rules. See the [browser verification recipe](verification.md) for the public controls.
