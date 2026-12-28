# Street façades

## Sub-features

- `cecil-street`. Walk toward the façades at Cecil Street.
- `cecil-ride`. Call, mount, ride, brake and dismount a bicycle at Cecil Street.
- `amoy-street`. Walk along Amoy Street from a coordinate entered in the atlas.
- `amoy-ride`. Ride and dismount a bicycle at the Amoy Street coordinate.
- `joo-chiat-road`. Walk beside the Joo Chiat Road façades with a keyboard.
- `joo-chiat-touch`. Drag the movement stick along Joo Chiat Road in landscape touch mode.

## How to get to it (user POV)

Open the atlas in English and travel to each street. For Amoy Street, enter `1.2804895, 103.8468845`. Toggle eye-level view on the desktop. On a bicycle route, press 7 to call the bicycle and E to mount. Accelerate, brake and press E to dismount.

## Driving it with Playwright

Preconditions:

- Singapore is installed and selected in this edition.
- Check the available entries with `npm run verify -- list`.

Run the whole feature with `npm run verify -- run sg-facade`. For an existing `tour01` session, use `npm run verify -- drive tour01 sg-facade` or select one entry.

- `npm run verify -- drive tour01 sg-facade/cecil-street`
- `npm run verify -- drive tour01 sg-facade/cecil-ride`
- `npm run verify -- drive tour01 sg-facade/amoy-street`
- `npm run verify -- drive tour01 sg-facade/amoy-ride`
- `npm run verify -- drive tour01 sg-facade/joo-chiat-road`
- `npm run verify -- drive tour01 sg-facade/joo-chiat-touch`

After cleanup, run `npm run verify -- evidence tour01 sg-facade` to check whole-feature coverage for that edition.

## Gotchas

- The ride routes require the cycling plugin. After reaching 8 km/h, keep accelerating for 1.85 seconds of painted frames. Brake to zero, dismount and check that the Singapore save shows one completed ride of at least two metres.
- Use `CITYPATCH_MOTION=1` to capture approaches. Compare awnings, doors and adjacent façades across the frames.
