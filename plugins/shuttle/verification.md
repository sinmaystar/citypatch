# Ride the Xi’an SkyShuttle

## Sub-features

Change direction at Shidai Guangchang, watch the bend from the platform, board through the synchronized doors, sit and photograph the street below. Advance to Fazhan Dadao and leave through the far gate. Find the saved picture after restarting.

## How to get to it (user POV)

Choose Xi’an and open the atlas with M or the map button. Search for **SkyShuttle · Shidai Guangchang · A** and travel to it. Use E to enter. Q changes direction. Return to **Hengye Dadao** and use F for the approach view.

Press Space to board and wait for departure. Space seats or stands you, F turns your head and J takes a picture. Use R to advance to the next stop. When the train reaches **Fazhan Dadao**, use E to get off. Switch to B with R, then press E to reach the street. On touch, tap the matching named controls. Enter again to check the opposite destination before leaving. Reload and open the collection with I or the atlas book tab.

## Driving it with Playwright

Preconditions:

- Install Xi’an with the shuttle plugin and a fresh browser profile for each entry.
- Run `npm run verify -- doctor tour01 xian` for a named session.

Run `npm run verify -- run shuttle` or use `npm run verify -- drive tour01 shuttle` for all six journeys. Compare the platform opening, the view from a seat, both street prompts and the picture in the collection. The saved distance must reflect one stop.

- `npm run verify -- drive tour01 shuttle/zh-cn-keyboard`
- `npm run verify -- drive tour01 shuttle/zh-cn-touch`
- `npm run verify -- drive tour01 shuttle/zh-tw-keyboard`
- `npm run verify -- drive tour01 shuttle/zh-tw-touch`
- `npm run verify -- drive tour01 shuttle/en-keyboard`
- `npm run verify -- drive tour01 shuttle/en-touch`

Use `npm run verify -- evidence tour01 shuttle` after cleanup to check coverage.

## Gotchas

Wait until boarding ends before sitting. While the train is between stops, E takes you to the selected stop to get off. At a platform it returns you to the street. The detailed approach view is at the outbound Shidai Guangchang platform. The final station reverses the next departure automatically.

Run `npm run test:plugins -- xian shuttle` in a committed checkout. Search the atlas for 时代广场, then visit 34.16837739, 108.86249333 at entrance A using the coordinate search. With the plugin disabled the player should stay on foot with no boarding prompt, station pin or saved shuttle progress. Ordinary elevated trains and the physical station belong to the city and remain visible.
