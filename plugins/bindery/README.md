# Book reader

The city supplies the counter's position, angle, dimensions, title and reading zones. Its reviewed `book-art` layer supplies the printed pages and cover art. The plugin draws the curled paper model above the live scene and owns gestures, page turns and close timing. Reading is session-only. Reopening starts at the shelf position.

Run `npm run test:plugin -- bindery` for the simulated controls and entry checks. For visual and input proof, use the repository's production verification procedure. In Singapore visit the ground-floor book arcade in 百胜楼. Approach the shelves until **翻看《百胜楼手记》** appears. Open the book with E or the touch interaction. Turn a page with the arrow keys, wheel or horizontal swipe. In portrait, use the Art button to bring the illustration into view. Use E, Escape or the Close book button to return to the arcade and check that movement resumes.

See [the production browser recipe](verification.md) for keyboard and touch checks in all three languages.
