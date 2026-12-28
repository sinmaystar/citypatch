# CityPatch

**[Play Singapore](https://citypatch.sinmaystar.workers.dev/) · [Hong Kong preview](https://citypatch.sinmaystar.workers.dev/hong-kong/) · [简体中文](README.zh-CN.md)**

Ride the Skytrain past the Rain Vortex at Jewel Changi Airport, cycle through a neighbourhood or walk into a house you made in Blender. CityPatch is a browser game where contributors build cities and share activities across them.

![The Rain Vortex seen from the floor of Forest Valley at Jewel Changi Airport](docs/media/vortex.jpg)

Choose **English**, **简体中文** or **繁體中文** on the title screen or in Settings. Your language follows you between cities. Each city keeps its own progress in your browser.

## Pick a place

| Place | What you can do |
| --- | --- |
| [Singapore](https://citypatch.sinmaystar.workers.dev/) | Start at Merlion Park. Photograph the airport waterfall, drive through the city, take afternoon tea or join a training exercise at sea. Singapore is the main city under development. |
| [Hong Kong](https://citypatch.sinmaystar.workers.dev/hong-kong/) | Walk along Victoria Harbour, fish, ride a ferry, dive for a recorder or fly from Kai Tak. This preview uses real map data and simplified buildings. |
| [Quayside](https://citypatch.sinmaystar.workers.dev/quayside/) | Explore a fictional neighbourhood with a walkable Blender house. Try the light switch, play ball or fish off the breakwater. Use this small district to learn the editor. |
| Beijing and Xi’an | Coming soon. Regional map extracts are available for [import and inspection](docs/surveys.md). |

The game uses estimates, simplified buildings and fictional routes. Please use a real map for navigation.

## Your first five minutes

Use **WASD** to move, drag to look around, press **E** to interact and **M** to open the map. Press **V** to switch views. On a touch screen, use the joystick and action buttons.

- **Catch the train.** In Singapore, press **Shift + M** and choose **Changi Airport Terminal 3** in **Between flights**. Travel there, board with **E** and look out the window with **F**. Press **J** when the waterfall prompt appears.
- **Take a photograph.** Open the Photo Book with **I**. Choose **Lobby chandelier**, then **Visit**. Press **C** to frame the shot and **J** to take it. Select the picture in your album to download it.
- **Walk into Tide House.** In Quayside, walk forward through the doorway and press **E** beside the light. Find the same house in Singapore by searching for `Tide House` on the map. The lights work independently.
- **Go fishing.** In Quayside, visit **Beacon Breakwater**. Press **E** to cast and **K** to switch lures. Watch the fish underwater. Hold **J** when one bites and let go as the line tightens. After netting the fish, press **J** for a photograph and **K** to release it.

![Wave Bloom fountain at Merlion Park](docs/media/wave-bloom.jpg)

Wave Bloom is an original fountain made for the game. Merlion Park is a real place.

![Water and lights over Marina Bay at night](docs/media/show.jpg)

All three pictures were captured with the in-game camera. The [Singapore guide in Chinese](Singapore.md) has more routes, landmarks and notes on how the city was made.

## Run locally

Use the Node.js version in [.nvmrc](.nvmrc), npm, Python 3.9+ and a browser with WebGL 2. Hardware acceleration is recommended. The first install needs an internet connection. Playing locally requires no account, map key or Blender installation.

```sh
npm ci --ignore-scripts
npm run dev
```

Wait for the address printed in the terminal. The default build serves [Singapore](http://127.0.0.1:4179/), [Hong Kong](http://127.0.0.1:4179/hong-kong/) and [Quayside](http://127.0.0.1:4179/quayside/). Stop with **Ctrl+C**. Use `npm start` to serve an existing build.

## Build a neighbourhood

```sh
npm run city:new -- new-harbour "New Harbour"
npm run studio -- new-harbour
```

Studio opens one district at a time. Move houses on the plan, check the entrances on foot and download the layout. The files in `cities/new-harbour/` describe the map, model placements and enabled activities. [citypatch.json](citypatch.json) chooses the featured city.

| I want to… | Start here |
| --- | --- |
| Create a city or import survey data | [City packs](docs/cities.md) · [Survey imports](docs/surveys.md) |
| Build a house I can walk into | [Blender guide](docs/blender.md) · [Starter scene](models/tide-house/starter.blend) · [Studio verification](.agents/skills/verify-citypatch-studio/SKILL.md) |
| Add a game to multiple cities | [Plugin guide](docs/activities.md) · [Translations](docs/languages.md) · [Player verification](docs/plugin-proof.md) |
| Make my first contribution | [Contributing](CONTRIBUTING.md) · [Agent instructions](AGENTS.md) · [Architecture](docs/architecture.md) · [Past failures](docs/reviews/platform.md) |

Keep personal house plans private. Create a local draft with `npm run home:new -- my-house` and keep it under `.local/`.

### Check a change

Run `npm run check` for source checks, tests and a production build. Use `npm run test:regional` for installed cities. To check your new district, install Chromium with `npx playwright install chromium` and run `npm run verify -- run districts/new-harbour`. The [verification guide](.agents/skills/verify-citypatch/SKILL.md) explains how to select a [player journey](.agents/skills/verify-citypatch/features/README.md), inspect screenshots and retain evidence.

The public website is built in `dist/`. See [Cloudflare delivery](docs/hosting.md) for hosting and release checks. A separate Singapore [offline edition](Launch.txt) can be built with `npm run build:offline`.

## Data and rights

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) and other sources listed in the [city data notices](RIGHTS.md). This is a public development preview. The owner has not chosen a repository-wide licence. Check the [rights and attribution guide](RIGHTS.md) before redistributing code, models or data. Report sensitive issues [privately](SECURITY.md).
