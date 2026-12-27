# Explore a newly contributed district

A new map should advertise the places and activities it actually provides. The player can return to the same district with their own view settings and stamps.

## Sub-features

- `district-directory` checks the name, starting street and full destination list for the current pack.
- `district-activities` visits one example of each placed model and enters the first enabled court of each kind. It starts and cancels a first cast if fishing is enabled. It tries the first ride and the first stamp where offered.
- `district-save` checks that the view, any recorded lamp and any stamp are saved in this city alone.

## How to get to it (user POV)

Open the district's public address, for example `/quayside/`. Open 切换城市, expand 当前城市与模型来源 and close with Escape. Select the play button. Change the view with V. Open the map with M and select the street, a home or a court. Walk in with W. E operates a nearby lamp, starts or ends a sport, boards or leaves a bike, or stamps a stop. Refresh, re-enter and check the map.

## Driving it with Playwright

Preconditions:

- At least one public district from `cities/`, an empty browser profile and a fresh production session. The top-level `districts` command discovers **every** public district, including new folders. Each city ID counts as a required entry. Restart after any edits.
- Run `npm run verify -- doctor tour01 quayside`, then `npm run verify -- drive tour01 districts`. For a focused drive use `npm run verify -- drive tour01 districts/quayside` or substitute the public folder name in `npm run verify -- drive tour01 districts/<city-id>`.

Check the model names, authors, sources, licence links and changes in the credits. Read `effects.destinations` with the directory frame. The driver compares each `#places button[data-stop]` with the declared map. Check which courts are playable and that the available vehicles match the activity selection. Compare the street, first-person, door and active play frames. It opens each example of a distinct model by its map button. For an authored `entryCheck.input` of `forward` it walks in with W. A declared `entryCheck.light` also requires the named switch to work and persist when homes are enabled. On reload require `#view[aria-pressed="true"]` after the player selected first person, the first stamp if offered and exactly this city's save key. Inspect `report.json` and `restored` after cleanup.

After all entries and cleanup, check coverage with `npm run verify -- evidence tour01 districts`.

## Gotchas

Only a shipped city page can prove this feature. Studio, private overlays and Singapore's survey page have different contracts. A custom building's street view proves arrival only. For a straight path declare the check in the model manifest. For a turn or custom control add an explicit interior recipe using the building's real controls. This generic drive checks one interactive example per kind. Use the detailed places and activities recipes for neighbours, touch, a full rally, moving vehicles and complete collections. A failed approach, incorrect labels, survey download or inaccessible vehicle is a failure to investigate.
