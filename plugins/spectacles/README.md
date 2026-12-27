# Night shows and lighting rehearsal

Use a spectacles site to wait for a scheduled show or to cycle a theatre's lighting cues. At the lighting desk, the cue sequence repeats until the player switches the lights off, leaves the stage area, or reloads.

The plugin owns the schedule, elapsed phase, cue lifecycle, spatial sound and clock preset. The venue layer receives phase and scenery coordinates to animate local art. The ordinary city clock and permanent landmark geometry run independently.

For a new venue:

1. Add an entry to the city's spectacles configuration and a matching arrival site with floor height. Declare the audience volume, aim point, ordered slots, duration and arrival offset there. A clock that supports setting the hour enables scheduled waiting.
2. For a local effect, bind its scenery receiver by rig name. Set the fades, photo window and sound positions in the same program. A weather menu can show the plugin's preset, derived from one configured slot and offset.
3. For a rehearsal, expose the lighting rig from the scenery layer and label its four cues in order, starting with off. Set the distance at which the desk resets.
4. Declare spectacles in the provider lists for show-dependent journal stops, cover images and camera subjects. The composed edition drops those rows and their translations when the provider is absent.
5. Run `npm run test:plugin -- spectacles` and `node --test test/sg-spectacles-parity.mjs test/regional/spectacles-selection.test.mjs`. Use the [player verification](verification.md) for arrival, input, captured scenery and build evidence.
