# Ride the city railway

## Sub-features

Find Raffles Place Station, take the train, sit and stand, get off at the next station, and exit to the street. Reload and read the ride count. At Promenade, switch from the Circle Line’s short run to the loop and ride to Bayfront.

## How to get to it (user POV)

Open the atlas and select **Raffles Place Station**. Choose **Fast travel**. Use E or the interaction control to enter the station, then use it again to wait or board. Use Space or **Sit** to take a seat. Stand before taking the next stop. Use Space or **Exit** on the platform to return to the street.

## Driving it with Playwright

Preconditions:

- Install Singapore and enable the rail plugin. Start with an empty browser profile.
- Run `npm run verify -- doctor tour01 singapore` for the named session.

Run `npm run verify -- run rail`. The driver covers `en-keyboard`, `en-touch`, `zh-cn-keyboard`, `zh-cn-touch`, `zh-tw-keyboard`, and `zh-tw-touch`. Inspect the entrance, platform, carriage, seat, street and reopened atlas frames. Confirm the East West Line departure board and accessible status name City Hall and show the current arrival estimate in the selected language. The `en-circle` entry switches from a short run via Esplanade to the loop via Bayfront. It waits for the train to dock at Bayfront in real time. Check the recorded distance and arrival station against the log.

Use `npm run verify -- drive tour01 rail` to drive all entries in the named session. Use the following commands to run individual entries.

- `npm run verify -- drive tour01 rail/en-circle`
- `npm run verify -- drive tour01 rail/en-keyboard`
- `npm run verify -- drive tour01 rail/en-touch`
- `npm run verify -- drive tour01 rail/zh-cn-keyboard`
- `npm run verify -- drive tour01 rail/zh-cn-touch`
- `npm run verify -- drive tour01 rail/zh-tw-keyboard`
- `npm run verify -- drive tour01 rail/zh-tw-touch`

After cleanup, run `npm run verify -- evidence tour01 rail` to review whole-feature coverage.

From a local commit run `npm run test:plugins -- singapore rail`. In the disabled build, visit the public Raffles Place entrance. Check that its name and streetscape survive. Inspect the screenshots, network records and build graph for removal of service boards, trains and route controls.

## Gotchas

The get-off control can take the rider to the next station before the train arrives. The log counts the distance physically traveled before using that control. This journey does not cover every line, branch, or transfer.
