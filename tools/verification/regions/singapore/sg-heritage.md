# Heritage landmarks

## Sub-features

- `chijmes`. Visit the square, then walk out of and back through the hall threshold.
- `raffles-hotel`. Visit the exterior, then walk out of and back into the grand lobby.
- `old-hill-street-police-station`. Walk past the exterior in eye-level view.
- `kranji-war-memorial`. Walk near the memorial and visit the cemetery.

## How to get to it (user POV)

Open the English atlas and travel to each landmark. Toggle eye-level view. At CHIJMES and Raffles, take the second atlas stop to the hall or lobby. Turn toward the entrance, walk out, then walk back across the threshold.

## Driving it with Playwright

Preconditions:

- Singapore is installed and selected in this edition.
- Check the available entries with `npm run verify -- list`.

Run the whole feature with `npm run verify -- run sg-heritage`. For an existing `tour01` session, use `npm run verify -- drive tour01 sg-heritage` or select one entry.

- `npm run verify -- drive tour01 sg-heritage/chijmes`
- `npm run verify -- drive tour01 sg-heritage/raffles-hotel`
- `npm run verify -- drive tour01 sg-heritage/old-hill-street-police-station`
- `npm run verify -- drive tour01 sg-heritage/kranji-war-memorial`

After cleanup, run `npm run verify -- evidence tour01 sg-heritage` to check whole-feature coverage for that edition.

## Gotchas

- The threshold routes check changes in real atlas distances and record the observed values. Raffles also checks the lobby name.
- On the software renderer, the driver holds movement keys across rendered frames so a slow paint does not consume the whole walk.
- Set `CITYPATCH_MOTION=1` to record the entrance crossings and the two exterior walks without a crossing.
