# Use the city atlas and directions

## Sub-features

- See the parked aircraft on the atlas and nearby HUD minimap in both cities.
- In Hong Kong choose a surveyed road route, see the next turn in the car, drive, brake, step out, clear the route and reload.
- In Singapore find the contributed lamp hint for Tide House and travel to its entrance. Mark the National Library ground floor from Level 16 and keep the pin until the lift reaches the ground floor.

## How to get to it (user POV)

In Hong Kong, start exploring and open the map. Choose **Kai Tak Runway · Flight preview**. Identify the parked aircraft on the minimap or centre the full map on your location. Next choose **Hyundai IONIQ 5** and get in. Open the map and use **Navigate** beside **Kowloon Clock Tower**. Read the turn at Salisbury Road, then accelerate, brake to a stop and get out. Reopen the map and clear the route.

In Singapore, open the atlas and search for **South Cape Carrier**. Choose **Fast travel** and look at the minimap on the flight deck. Reopen the atlas and find the carrier. Search for **Tide House**, read the fictional-addition tag and lamp hint, and travel to the house.

## Driving it with Playwright

Preconditions:

- Use a fresh local production session from this checkout. Hong Kong needs Flight and Driving. Singapore needs Flight and Homes. Doctor must pass for every requested city.
- Run `npm run verify -- run atlas-platform` for all installed entries. For an already-launched session use `npm run verify -- drive tour01 atlas-platform`.
- Run `npm run verify -- drive tour01 atlas-platform/hong-kong-en-keyboard` for English and keyboard.
- Run `npm run verify -- drive tour01 atlas-platform/hong-kong-zh-cn-touch` for Simplified Chinese and portrait touch.
- Run `npm run verify -- drive tour01 atlas-platform/hong-kong-zh-tw-touch` for Traditional Chinese and landscape touch.
- Run `npm run verify -- drive tour01 atlas-platform/singapore-level-guide` with Lifts enabled. Verify that the HUD reports the lower floor and that the pin clears after taking the lift down.
- Run `npm run verify -- drive tour01 atlas-platform/singapore-en-keyboard` for English and keyboard.
- Run `npm run verify -- drive tour01 atlas-platform/singapore-zh-cn-touch` for Simplified Chinese and portrait touch.
- Run `npm run verify -- drive tour01 atlas-platform/singapore-zh-tw-touch` for Traditional Chinese and landscape touch.
- After cleanup run `npm run verify -- evidence tour01 atlas-platform`. Inspect the aircraft marker on the full map and HUD. In Hong Kong compare the road line on the atlas with the dashboard's next turn and read back the saved mileage. In Singapore read the localized placement tag and lamp hint. Inspect the arrival at the building.

## Gotchas

The Hong Kong proof covers the first road cue, driving and exit. It checks the saved travel distance and the empty Singapore driving slot in that browser profile. Use the Homes verification for the Singapore lamp switch and its save.

Run `npm run test:bare -- hong-kong` from a local commit to check the same atlas and walking help with all activities disabled and other cities physically absent. Compare the desktop and touch map screenshots. Check that route marking works and the interaction hint disappears. Touch emulation does not establish physical-device performance.
