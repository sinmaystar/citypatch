# Launch and glide with the Starwing

## Sub-features

Boost off the ground, open the glider, land and recover ordinary sprint controls.

## How to get to it (user POV)

Start in Singapore and visit the Symphony Stage. In the open, hold Space or **Boost** to climb. Release it and hold Shift or **Glide**. The wings open and carry you forward as you descend. Release the glide control to land.

## Driving it with Playwright

Preconditions:
- Use a fresh production session with Singapore installed. Check `npm run verify -- doctor tour01`.
Run `npm run verify -- drive tour01 glider`. The `npm run verify -- drive tour01 glider/english` and `npm run verify -- drive tour01 glider/simplified` entries use keyboard input. The `npm run verify -- drive tour01 glider/traditional` entry holds the touch controls through Chromium. Compare the launch, climb, open wings and grounded frames. Check the boost and glide announcements and the ordinary sprint label after landing. For a named session run `npm run verify -- evidence tour01 glider` after cleanup.

## Gotchas

A tap of Space is a jump. Hold it to boost, then release it before opening the wing. Glider flight is temporary and does not store a record. The recipe does not cover physical touch or longer cross-city flight.

Run `npm run test:plugins -- singapore glider` to check a committed build with the wing removed. Hold the jump control past the launch threshold on keyboard and touch. In the enabled build try opening the landmark camera in the air. Its control should only return after landing. Inspect the walking controls and the bundle and network lists.
