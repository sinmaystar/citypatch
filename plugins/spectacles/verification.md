# Singapore night shows

## Sub-features

Wait for the first orchid projection at Jewel or the water show at Marina Bay. Verify the view and take a scored photograph. At the outdoor theatre, cycle every rehearsal cue and check that leaving the area and reloading both reset the desk.

## How to get to it (user POV)

Open the Singapore atlas with **M** or tap **海图**. Search for **星耀樟宜 · 兰花雨**, **滨海湾 · 金沙水幕**, or **滨海户外剧场 · 调光台**. Choose the exact result and select **快速抵达**.

At either audience site, press **E** or tap the interaction to wait for the next show. Press **C** or tap **相机**, then press **J** or tap **快门**. At the lighting desk, press **E** repeatedly to see **海潮**, **落日**, **紫夜**, and **收灯**.

## Driving it with Playwright

Preconditions:

Start with a fresh Singapore profile per entry. Enable both spectacles and photography. For a running verification session, first run `npm run verify -- doctor tour01`.

Run `npm run verify -- drive tour01 spectacles` for all four entries, or select one entry.

- Run `npm run verify -- drive tour01 spectacles/orchid` for Jewel by keyboard.
- Run `npm run verify -- drive tour01 spectacles/bay` for Marina Bay by keyboard.
- Run `npm run verify -- drive tour01 spectacles/desk` for the rehearsal and both reset paths.
- Run `npm run verify -- drive tour01 spectacles/touch` for Jewel using the landscape touch controls.

After cleanup run `npm run verify -- evidence tour01 spectacles`. Check the shot score and time in the report. Compare the waiting, lit, and framed views. In the desk frames, check the coloured beams for each cue and the drop in colour after switch-off. The return and reload frames should both offer **启动灯光彩排**.

From a local commit run `node plugins/spectacles/verify-editions.mjs`. The driver exports an isolated Singapore reference, builds it three ways and cleans up the exported tree. It checks each production module graph and uses the browser to reach the public plaza, Rain Vortex and theatre. The clock preset is available in the reference. The other editions reach the same time using the ordinary slider. Check the build logs, browser requests, matched venue frames and Web Audio pump evidence under `test/output/verification/spectacles-editions-*/`.

## Gotchas

The time slots are local to the venue and advance during play. Use a fresh profile for each route so the game starts before the first show. If a shot fails to score, keep the failed frame and the location and prompt trace. The scripted screen taps cover a browser's touch mode. They do not measure physical touchscreen response.
