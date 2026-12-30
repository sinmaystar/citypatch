# SkyShuttle

A first-person, two-way ride on an elevated guideway. City data provides the calling pattern, doors, camera anchor, track cant and the active vehicle transform. The activity manages the passenger, seat and doorway motion, coach detail, speed controls, destination selection, window photo and safe exit to a street entrance.

## Install

Enable the plugin for a city that implements the `guideway` layer. Provide station codes and localized names in `config.stations`. Place two ground sites per station using the code followed by `-a` or `-b`. Both exits are required, including at the terminals. The two directions use the same codes in reverse order. See [the ride recipe](verification.md) for the first journey and release checks.

## Controls

| Key | Platform | On board |
| --- | --- | --- |
| E | Return to street | Get off here when stopped or advance and get off |
| Space | Board | Sit or stand |
| Q | Opposite service | Cycle cruising speed through 1×, 3× and 6× |
| R | Switch street exit | Advance to selected stop and stay on board |
| F | Approach lens where available | Cycle forward and side views |
| G | | Cycle through remaining stops |
| WASD | | Stand and walk inside the coach |
| J | Save picture | Save picture |
| C | Hide panel | Hide panel |

Stand up to step back into the aisle. When standing during a skip, the passenger reaches the door on the platform side during the transition. Remaining seated preserves the seat and window view through the skip.

The arrival lens, tap to board, express advance and the choice of exit are game conveniences. A visit is timed relative to an approaching service. Times are simulated. The coach proportions follow the city vehicle, with a reconstructed seating plan, signage, colours, ceiling and fittings. The two game exits do not assert real exit letters. An interrupted ride always releases the clock and screen doors. A completed ride of more than one metre records a trip. The latest picture replaces the previous window print.
