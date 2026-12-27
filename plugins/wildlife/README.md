# Wildlife tracking

Enable `wildlife` in a city's plugin settings to add hoofprints, sambar deer, boars, and a wildlife record. Animals appear in surveyed forest or in the optional `config.habitats` zones. Use `config.exclusions` for public gardens, ports, and other areas to keep clear. Either list accepts circles with `x`, `z`, and `radius`, or rectangles with `west`, `east`, `north`, and `south` in world metres. Each `site` adds a map destination and sets the introductory herd direction using its yaw.

The optional reviewed `habitat` geometry layer can supply `treesNear(x,z,radius)` and `protectedGround(x,z)` predicates for surveyed trees and structures. An ordinary city can configure habitat and exclusions in JSON.

## Check the player flow

Open **林间追踪** at **武吉知马** in Singapore. Press E or tap the nearby interaction to identify a hoofprint. The track card shows the animal, distance, and alert state. Walk away from the forest to clear the herd and its tracks.

With photography enabled, press C or use the camera control. Frame an animal, then press J or tap the shutter. Look for the species and score in the confirmation. Open the photo gallery and check the image. Reload and open the gallery again. Photographing the same species again can improve the record without paying the first-photo reward twice.

With combat enabled, close the camera, select **狙击枪** with 2 or the equipment controls, and aim at an animal. Press J or use the fire control to add a simulated tracking tag. Look for **追踪标记**, a visible tag, and a gold dot on the local atlas. The animal flees and its tracking record survives a reload. Use E or tap the exit control to put the equipment away.

Run `npm run test:plugin -- wildlife` for the plugin contract. Run `node --test test/sg-hunt.mjs test/sg-hunt-motion.mjs test/sg-street-mandai.mjs` for the Singapore survey, animal gait, and protected walkway checks. These headless checks cover rules, geometry, and persistence. Use the repository's production verification skill for real browser inputs and retained images.

## Composition

Wildlife owns its habitat checks, simulation, progress, overlays, and asset files. The journal can read its plain `record()` projection. Photography queries `wildlife.photo` for a subject ID, caption, name, and score, and owns the captured image. Wildlife reads the optional `camera.active` and `camera.viewfinder` signals. Combat publishes `combat.shot` and a read-only `combat.optic` query. The events service gathers target candidates from `targets.trace`, combat selects the nearest visible candidate, and `targets.hit` confirms the interaction by target ID.
