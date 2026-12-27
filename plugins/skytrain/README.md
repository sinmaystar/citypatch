# Verify the airport Skytrain

Enable the plugin in the city settings. Supply a `skytrain` scenery layer with the two transfer portals, route geometry, carriage transforms, and train pose. Put the terminal labels and photography subject in the plugin settings. The plugin adds both terminals to the atlas.

The plugin mixes the cabin rumble and motor from ride speed. Singapore's optional scenery layer registers the train's light receiver on mount. The city supplies the airport structure, terminal lighting and the Rain Vortex ambience in every edition.

1. In a production session select **樟宜机场三号航站楼** in the atlas. Use E or tap the interaction button on level two. Check that the HUD names Terminal 2 and the window shows the guideway.
2. Press Space or **坐下**, then check the lower viewpoint. Walk or move the stick to stand. Press F or **观景** to return to the waterfall window.
3. Let the train travel. Wait for **雨漩涡 · J 拍照** or the corresponding touch cue. Take a photo and check the scored Rain Vortex print. Use the journal player journey (`plugins/journal/verification.md`) to verify the 40 metre stamp and reload.
4. Test Q or **变速**, the left and right arrow keys, and C or **界面**. During a section jump, check that the distance stamp counts the track ridden since boarding.
5. Let the train arrive at Terminal 2, then board in the reverse direction. Use E or **直达** to reach Terminal 3. Check movement and ordinary controls immediately after the fade.
6. Open the collection and download the window photograph. Reload the same profile and open the print again.

Run the plugin, the Singapore train model, and the seat-clearance tests with:

```sh
npm run test:plugin -- skytrain test/sg-build-skytrain.mjs test/sg-cabin.mjs
```

The geometry test checks both directions, the underground station boundary, the window view, seat alignment, and door timing at three frame rates. The plugin test checks travel events, photo persistence, touch labels, and cleanup against SDK doubles. Keep those results separate from production browser proof. Follow the [verification controller](../../.agents/skills/verify-citypatch/SKILL.md) for production proof.

Run `npm run verify -- run skytrain` for the [production player journeys](verification.md).
