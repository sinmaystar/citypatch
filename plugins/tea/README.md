# Pour afternoon tea

1. In the Raffles Hotel lobby, approach a tea table and choose **下午茶 · 入座斟茶**.
2. Use A and D or **换茶** to choose a blend. Hold J, the left mouse button or **斟茶**. Release before the last of the pour reaches the target.
3. Press Space or tap **品茶**. Read the score, then choose **离席**.
4. Reopen the lobby after reload. The best score for each blend persists. The first score of at least 92 for a blend awards 45 coins.

## Configure a tea service

Enable the plugin in the city's settings and set `config.seats`. Each row supplies a `table` point at the top of the table, a `position` at the seated avatar's floor level, and the table's `yaw`. Use world metres and radians. Put the seat about 0.78 m along the table's local +Z axis. The cups and kettle use the table's position and yaw.

Use the city's furniture or a model placement for the table and chair. Add a walkable approach under `sites` if players should find the table in the atlas. Author its coordinates and camera facing independently of the seat. The interactive range is about 1.85 m horizontally and 0.67 m vertically from the seat. Tea returns players to the point where they entered.

Set optional `config.venue` to show a location name above the tea selection. Translate it and any site names and labels in the city's tea locale files. The title is the default header without a location name. Singapore's settings include four fitted seats and a separate approach for the original Raffles service.

Run `npm run test:plugin -- tea` to check the pour, taste, score write and seat exit.

See [the production browser recipe](verification.md) for keyboard and touch checks in all three languages.
