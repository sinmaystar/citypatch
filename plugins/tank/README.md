# 履带驾驶

Board a parked tank from the atlas or summon one with `9` or the dispatch card. The dedicated hull can turn in place. Use W/S to accelerate and reverse, A/D to steer, Shift to boost, Space to brake and E to dismount. Hold K or the right mouse button to zoom, then fire with J or the left mouse button. Touch uses the movement stick and the labelled controls.

Enable `tank` in the city plugin settings. Add a `tank` placement to the `vehicles` array in `cities/<city>/plugins/tank.json`, or enable `config.dispatch` for open-ground delivery. The plugin supplies the rig, compound footprint, controls, dispatch art, optics and vehicle sound. Every city uses the same placement, loading and control path. Dispatch checks local ground, nearby vehicles and headroom. The tank, current position and reload are session state. Combat manages its own objective progress.

The `combat` dependency resolves sight distances, charges and launches shells, and handles impacts against scenery and its simulated opponents. The tank provides the sight ray, model-derived muzzle and track effects through scoped event queries. Physics contacts allow other packages to react to the vehicle footprint without inspecting the tank instance.

See [Verification](verification.md) for real input and deterministic tests.
