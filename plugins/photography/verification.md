# City photography

## Sub-features

Mark a viewpoint on the map, travel to it, frame the hotel chandelier, and earn the first photograph reward. Reopen the photo book after a reload and download the original JPEG. Photograph the Rain Vortex from Forest Valley and use the walking prompt to wait for the evening show. Take scenery photographs from parked vehicles in Singapore and Hong Kong.

## How to get to it (user POV)

Press I during play, or open the touch map and choose **图鉴**. Find **大堂吊灯** in **新加坡摄影簿**. Choose **导航** to mark the viewpoint on the map. Return to the photo book and select **去取景** to visit the lobby.

Press C or tap **相机** to open the viewfinder. Wait for the subject caption, then press J or tap **快门**. Use C or **收起** to return to walking. The touch viewfinder can open **摄影簿** directly. Closing the photo book in that case returns you to the camera. After you earn a scored photo, open the photo book and click **原图** to download it.

At a parked vehicle, press E or tap the boarding control. Wait for the seat and for zero speed. Open the camera, take a photo and close it. At the Singapore berth the Esplanade fills the viewfinder. Expect a scored landmark and 90 coins there. The other stops yield a scenery photo. Verify the vehicle controls come back, dismount, reload and check the picture in the photo book.

For the waterfall, search **星耀樟宜** on the map and select the Forest Valley arrival. Open the camera and look for the subject cue at the edge. Hold K or **变焦** and check that the cue asks for more room around the subject. Release zoom to fit the lip and receiving basin, then click the view or tap **快门**. Close the camera and use the **19:30 看雨漩涡灯光秀** prompt.

## Driving it with Playwright

Preconditions:

Use a fresh city profile with local storage, IndexedDB, and JPEG downloads available. Run `npm run verify -- doctor tour01`. Run `npm run verify -- drive tour01 photography` or select an entry.

- Run `npm run verify -- drive tour01 photography/car` in singapore (zh-CN, touch) at `ride-2` with `driving`.
- Run `npm run verify -- drive tour01 photography/saddle` in singapore (en, keyboard) at `ride-1` with `cycling`.
- Run `npm run verify -- drive tour01 photography/deck` in singapore (zh-TW, touch) at `boat-3` with `boating`.
- Run `npm run verify -- drive tour01 photography/turret` in singapore (zh-CN, keyboard) at `tank-4` with `tank`.
- Run `npm run verify -- drive tour01 photography/kowloon` in hong-kong (en, touch) at `ride-2` with `driving`.
- Run `npm run verify -- drive tour01 photography/kowloon-landscape` for the same English route in a 568 × 320 touch viewport. Check that the prompt, movement stick, driving buttons and map remain usable.
- Run `npm run verify -- drive tour01 photography/harbour` in hong-kong (zh-TW, keyboard) at `ride-0` with `cycling`.
- Run `npm run verify -- drive tour01 photography/keyboard` for I, C, and J at 1248 × 740.
- Run `npm run verify -- drive tour01 photography/touch` for the map's **图鉴** tab, **相机**, and **快门** in a 393 × 852 touch viewport.
- Run `npm run verify -- drive tour01 photography/finder` for the **摄影簿** shortcut and its return to the live viewfinder in an 852 × 393 touch viewport.
- Run `npm run verify -- drive tour01 photography/jewel-mouse` at 1248 × 740 and `npm run verify -- drive tour01 photography/jewel-touch` at 852 × 393. Check the live zoom cue and JPEG record, walking controls after exit, and the show from the clickable walking prompt. Inspect `waterfall-in-frame` for a clear lip and basin, and `standing-restored` for unobstructed walking controls.

The three chandelier entries check that navigation leaves you at the waterfront and selects the chandelier on the map. **去取景** takes you to the hotel. The shutter earns a positive score and 90 coins. The score, balance, and photo survive a reload. Inspect the downloaded `chandelier.jpg` and `effects.download`. The full-size JPEG must match the image in the restored photo book.

After cleanup run `npm run verify -- evidence tour01 photography`.

From a local commit, run `npm run test:plugins -- singapore photography`. The disabled edition visits the Rain Vortex through the atlas with keyboard and touch. Check that the waterfall still renders, camera controls and destinations are absent, and the network does not request photography code or exclusive portrait art.

## Gotchas

Software WebGL may draw a smaller live preview. The original JPEG must match the viewport dimensions. A lobby obstruction can block the depth sample even when part of the chandelier is visible. Inspect the viewfinder, the exposure, and the actual JPEG. When Skytrain is installed, use the journey in `plugins/skytrain/verification.md` to compare the window view with a photo taken in the valley. Record both scores and inspect the visible subject in each frame. The viewfinder guides stay outside the saved image.

On a landscape screen, hold **收起** until walking controls have replaced the camera, then release. The map must stay closed until you tap it separately. Check the retained `walking-restored` frame and `releasedAfterReflow` in the finder receipt.
