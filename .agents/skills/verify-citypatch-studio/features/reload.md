# Recover a working preview

## Sub-features

A valid edit refreshes the title. A rejected overlay shows a compact alert with a repair dialog. The last valid preview stays playable, including an open draft. A repaired version waits for the creator to reload while playing.

## How to get to it (user POV)

Open the private preview at the Blossom home. Save a district title edit, start a walk and save an invalid local placement. Open the repair details to find the file and error, then close the dialog. Approach and turn on the lamp with the alert still visible. Fix and save the placement. Choose to reload, re-enter, and check that the lamp is still on.

## Driving it with Playwright

Preconditions:

- A fresh practice district with the `blossom` slot and the reviewed starter. Run `npm run verify:studio -- run reload`.
- Confirm `漫游南亭` after the title edit, then click `#city`. When the file becomes invalid, open `#studio-change`. Check that the alert and dialog describe the lost edit, identify the file and explain how to retry. Check English, Simplified Chinese and Traditional Chinese on desktop, compact and touch layouts.
- Close the details with Escape or tap **Back to preview**. Hold W or drag the touch stick to the lamp. Press E or tap the interaction button. Check that the visible alert overlaps none of the gameplay controls. Open and close the map. On the trial walk, also reload while the edit is invalid and confirm the draft still opens.
- Save the repaired file. Click or tap the reload notice and re-enter. The renamed placement must offer **Light off** or its translation, since the lamp is already on.
- Inspect the `diagnosis`, `repair`, `still-playable`, `ready` and `retained` screenshots and accessibility snapshots for each locale and viewport. Reread the receipt with `npm run verify:studio -- evidence "$ID"`.

## Gotchas

The malformed edit is deliberate and must be rejected. A broken initial copy has no last good build and fails the journey. Use the temporary owner even if an interactive editor is already watching the same city.

The repair dialog localizes the explanation and next step. The technical error comes from the file validator. A new valid build replaces the old draft revision, so reload opens the repaired disk layout.

The Homes plugin supplies the lamp. When the package is absent, the proof confirms that the old preview remains playable and reopens with the repaired placement. The report records that it omitted the light-switch check.
