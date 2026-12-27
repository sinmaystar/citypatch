# Place a home and try the door

## Sub-features

Use both the public district layout and a private replacement on a phone viewport. Test collision rejection, a valid edit, export, walk-through and the unmodified disk version.

## How to get to it (user POV)

From the title choose `街区布局`. Select the eastern end house, choose `看户型` and drag it into its neighbour. Restore the original, move and rotate it, download the file, then choose `从门口试走`. Enter the house and turn the light on.

## Driving it with Playwright

Preconditions:

- The temporary practice district has an `islander` slot beside a second Tide House. Run `npm run verify:studio -- run layout` for both profiles.
- Use `#studio-plan`, `#selection`, `#focus` and the actual drawing bounds. The overlap must show `#check[data-error=true]` and disable `#save` and `#trial`. Reset and enter X 12.85, Z 0.1 and 1.5 degrees. On desktop use ArrowRight to add five centimetres.
- Validate the browser download against the schema and collision checks. Require a full public placement list in the desktop case and only the single private override in the phone case. Other rows must remain unchanged.
- Walk from the moved door with W or the touch stick. Activate E or the touch action. Expect `关灯`. Reopening the bare studio URL must show the original start. Reread the receipt with `npm run verify:studio -- evidence "$ID"` and inspect both JSON files, plan, overlap, door and lit views.

## Gotchas

Draft walking depends on tab-local session storage. A changed revision requires reopening the layout. Export creates a download and leaves the checkout untouched. Mobile emulation does not verify a physical phone.

When the Homes plugin is absent, expect `08-walking` frames after entering the trial. The light-switch checks require that package.
