# Vehicle chooser

The map and touch deck share this optional menu. Enable it with a city JSON file. It stays hidden until another enabled plugin offers a delivery action to a pedestrian. The chooser owns its three catalogs and styles. It does not grant driving controls or save progress.

A supplier includes a card in `actions()` with `group: 'vehicle-delivery'`, `code`, `order`, `label` and `run`. Set `touch: true` to keep a direct button when the menu is missing. A visible menu with `touchGroup` set to the same group replaces these buttons. A lazy `image` getter can render a saved favorite only when the menu opens. `detail` adds a subtitle and `menu` with `menuLabel` can point to another published menu.

The supplier owns its request key, vehicle and artwork. Disabling the chooser removes the shared sheet and its buttons. The owner's desktop key and parked vehicles still work. See [player proof](verification.md).
