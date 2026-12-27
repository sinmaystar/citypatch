# Deliver a Blender edit

## Sub-features

A real house edit reaches WebGL, a broken route blocks the next export, and the previous scene still works after a refresh.

## How to get to it (user POV)

Start from a personal copy of Tide House. Change the plaster finish and add a sun hood in Blender. Export the GLB, inspect the facade, then try to replace it with a version missing a path marker. Return to the street and switch on the lamp.

## Driving it with Blender and Playwright

Preconditions:

- Trust the checkout, `models/tide-house/starter.blend`, `test/studio-edit.py` and `tools/blender/export.py`. Use the actual Blender executable. Run `npm run verify:studio -- run blender`.
- The isolated edit uses Blender's own scene API. The normal `model:export` implementation must emit a different GLB with a new named mesh and twelve additional triangles. Check the ochre wall in `02-revised` against `01-original`.
- The second export must fail specifically for the gap in the numbered `CITYPATCH_PATH` markers. Reread the GLB and require the previous hash. After refresh the same finish must remain visible. Click `#city`, hold W, then press E at `ochre-house`. Inspect `03-restored` and `04-lit` and the three CLI transcripts.
- Verify retained evidence with `npm run verify:studio -- evidence "$ID"`. Record the editor version, original and revised geometry counts, changed pixels and rejection reason.

## Gotchas

Missing Blender, a different starter or an untrusted source leaves this feature unverified. The test edits a working copy, exercises background Blender and checks the game. It does not cover GUI tools, third-party extensions, a physical address, publishing or the aesthetic quality of a new model.

When the Homes plugin is absent, expect an `04-walking` frame after entering the revised preview. The light-switch check requires that package.
