# Seated views

Walk up to a bench and choose **Sit and enjoy the view**. Drag to look around, or swipe on touch. Press Space or tap **View** to change direction. Press E or tap **Stand** to leave the bench.

In Singapore, find **Jewel Forest Valley Benches** in the map or walk up to a bench on Henderson Waves. Jewel's B2 promenade has eleven public pebble seats.

Each city supplies a `seated-views` layer with a `seats` array. Each entry defines the floor point beneath the seat in `position`, the clear walking point in `stand`, the seat surface's `height` above its floor, and its world `yaw` in radians. Supply at least two `views` with relative `yaw` and `pitch` angles. The first view opens by default. Override it with `initialView` if needed. The interaction range is 1.15 m from the stand point by default. Set `reach` for a wider approach.

Use standard city plugin sites and city translations for any map entries. The seating session does not write progress. Run `npm run test:plugin -- overlook` and follow [the browser recipe](verification.md).
