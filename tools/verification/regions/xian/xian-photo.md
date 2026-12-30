# Xi’an landmark photography

## Sub-features

Visit a subject from the photo book, aim the camera, earn a first print, reload and download the original. Check the restored print against the full-size JPEG.

## How to get to it (user POV)

Press I to open the photo book. Pick Bell Tower or Yongning Gate and press Visit. Wait until the scene settles. On a software renderer open Map and Settings, enable native resolution and close the panel. Press C and check the landmark in the viewfinder. Shoot with J, close with C, then press I to see the print. Reload, return to the photo book and select the photo to download it.

On touch screens, use Map and Photo Book. Visit Greenland Centre in English or Qujiang Lotus Gallery in Traditional Chinese. Tap Camera and Shoot. Close the camera and open the book again.

## Driving it with Playwright

Preconditions:

- Install Xi’an with photography enabled. Run `npm run verify -- list` to check the edition.
- Start with an empty photo book so the first print can earn a reward.

Use `npm run verify -- run xian-photo` for a fresh session. In an existing session, run `npm run verify -- drive tour01 xian-photo` for all four visits. To repeat an individual visit, use its route below.

- `npm run verify -- drive tour01 xian-photo/bell`
- `npm run verify -- drive tour01 xian-photo/yongning`
- `npm run verify -- drive tour01 xian-photo/en-touch`
- `npm run verify -- drive tour01 xian-photo/zh-tw-touch`

After cleanup, run `npm run verify -- evidence tour01 xian-photo`.

## Gotchas

The first print of a subject earns 90 coins. Use a clean profile for each entry. The small default software canvas also limits the resolution of the original. Check the native setting again after each reload. Inspect the saved JPEG for occlusion, framing and legibility. A high score alone cannot tell whether a branch or a passing bus obscured a subject.
