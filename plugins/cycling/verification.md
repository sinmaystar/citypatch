# Ride and record mileage

## Sub-features

Find a parked bicycle or motorcycle, call one where dispatch is enabled, pedal or accelerate, turn, brake, and step back onto the street. Reopen the atlas after reload and check mileage. Confirm that the car garage shows its own fleet and cannot call a car while the rider is seated.

## How to get to it (user POV)

Open the map and choose 自行车 or 摩托车. Confirm travel if prompted. At the parking spot, press E or tap 互动. Hold W or push the movement stick forward. Turn with A or D or pull the stick sideways. Hold Space or 刹车 until stopped. Press E or tap 下车 and check that the walking controls return.

In Singapore press 7 to call a bicycle. On touch, open 载具 and tap 摩托车. In Hong Kong the vehicle menu offers the local car fleet. Parked bikes are available through the map.

## Driving it with Playwright

Preconditions:

Use the installed cities with a fresh profile for each entry. Run `npm run verify -- doctor tour01` and repeat with `hong-kong` or `quayside` for those cities. Run `npm run verify -- drive tour01 cycling` or one entry below.

- Run `npm run verify -- drive tour01 cycling/singapore-bike` for the parked bicycle with keys.
- Run `npm run verify -- drive tour01 cycling/singapore-motorcycle` for the parked motorcycle with touch.
- Run `npm run verify -- drive tour01 cycling/singapore-key-call` for the bicycle shortcut.
- Run `npm run verify -- drive tour01 cycling/singapore-touch-call` for the motorcycle dispatch card and its image.
- Run `npm run verify -- drive tour01 cycling/hong-kong-bike` for touch, the city-specific dispatch choices, and browsing the car garage while mounted.
- Run `npm run verify -- drive tour01 cycling/hong-kong-motorcycle` for a keyboard ride on Nathan Road.
- Run `npm run verify -- drive tour01 cycling/xian-wetland` for a rental bike from the Qinhan Wetland Park plaza to the riverside path.
- Run `npm run verify -- drive tour01 cycling/quayside-bike` and `npm run verify -- drive tour01 cycling/quayside-motorcycle` for the district's parked vehicles with keys.

After cleanup run `npm run verify -- evidence tour01 cycling`. The Singapore parking routes cancel their first mount by using the same control again while the mounting status is visible. They then board again. Compare `parked`, `mount-cancelled`, `mount-transition`, `saddle`, `moving`, `corner`, `stopped`, `back-on-foot`, and `restored-mileage`. Check the seat, grips, pedals, wheel motion, and exit clearance at player size. The saddle frame waits for the settled speed display. The transition frame records the approach. Set `CITYPATCH_MOTION=1` to capture actual browser frames from the mount input through the settled speed display.

## Gotchas

At a crowded stop, check the interaction key directly after dismount. The last saddle takes precedence over ordinary nearby activities for up to four seconds. Stepping 1.2 metres away or choosing another destination should restore normal selection. Check the actual walking controls and attempt a second mount. A different attraction appearing immediately after dismount can hide a broken return path.

A call depends on free curb space. Arrival and dispatch leave the cycling save empty. The trip must reach at least 8 km/h and record at least two metres after a normal exit. The other vehicle type stays at zero. The other city and the driving plugin keep their own save slots. Touch emulation covers browser input and screen size. Check physical devices separately.
